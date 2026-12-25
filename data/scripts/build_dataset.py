"""Offline cleaning, skill extraction, TF-IDF scoring, and JSON export pipeline for KurangApa.

Produces deterministic artifacts for Phase 1 (Next.js JSON repository) and Phase 2
(Supabase PostgreSQL seeding), plus parity fixtures shared with Vitest.
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import html
import json
import math
import re
import shutil
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any

csv.field_size_limit(10_000_000)

ROOT = Path(__file__).resolve().parent.parent.parent
REF_DIR = ROOT / "data" / "reference"
PROCESSED_DIR = ROOT / "data" / "processed"
SRC_DATA_DIR = ROOT / "src" / "data"
SAMPLE_CSV = ROOT / "data" / "sample" / "jobs_sample.csv"

EXPERIENCE_LEVELS = ["all", "entry", "junior", "mid", "senior"]
WORK_MODES = ["remote", "hybrid", "onsite", "unspecified"]
DEMAND_WEIGHT = 0.65
TFIDF_WEIGHT_FACTOR = 0.35
LOW_SAMPLE_THRESHOLD = 10
BENCHMARK_MIN_DEMAND = 0.08
BENCHMARK_MAX_SKILLS = 20
BENCHMARK_SMALL_COHORT_TRIGGER = 5
BENCHMARK_SMALL_COHORT_MAX = 10

TAG_RE = re.compile(r"<[^>]+>")
WS_RE = re.compile(r"\s+")

EXP_ENTRY_RE = re.compile(
    r"\b(fresh\s*grad(?:uate)?|entry[\s-]?level|magang|internship|intern|lulusan\s+baru|0\s*[-–to]+\s*1\s*(?:tahun|thn|yr|year)|tanpa\s+pengalaman)\b",
    re.IGNORECASE,
)
EXP_SENIOR_RE = re.compile(
    r"\b(senior|lead|principal|staff|head|group\s+product|5\s*\+|5\s*[-–to]+\s*\d+\s*(?:tahun|thn|yr|year)|[6-9]\s*\+?\s*(?:tahun|thn|yr|year)|min(?:imal)?\s*[5-9]\s*(?:tahun|thn|yr|year))\b",
    re.IGNORECASE,
)
EXP_MID_RE = re.compile(
    r"\b(mid[\s-]?level|middle|3\s*[-–to]+\s*[45]\s*(?:tahun|thn|yr|year)|min(?:imal)?\s*[34]\s*(?:tahun|thn|yr|year)|3\s*\+\s*(?:tahun|thn|yr|year))\b",
    re.IGNORECASE,
)
EXP_JUNIOR_RE = re.compile(
    r"\b(junior|associate|1\s*[-–to]+\s*[23]\s*(?:tahun|thn|yr|year)|min(?:imal)?\s*[12]\s*(?:tahun|thn|yr|year)|2\s*(?:tahun|thn|yr|year))\b",
    re.IGNORECASE,
)

WM_HYBRID_RE = re.compile(r"\b(hybrid|hibrida|wfo\s*/\s*wfh|wfh\s*/\s*wfo)\b", re.IGNORECASE)
WM_REMOTE_RE = re.compile(r"\b(remote|wfh|work\s+from\s+home|jarak\s+jauh|anywhere)\b", re.IGNORECASE)
WM_ONSITE_RE = re.compile(r"\b(on[\s-]?site|wfo|work\s+from\s+office|di\s+kantor)\b", re.IGNORECASE)


def clean_text(raw: str) -> str:
    if not raw:
        return ""
    text = html.unescape(str(raw))
    text = TAG_RE.sub(" ", text)
    text = WS_RE.sub(" ", text).strip()
    return text


def normalize_for_dedup(raw: str) -> str:
    return clean_text(raw).lower()


def classify_role(title: str, roles: list[dict[str, Any]]) -> str | None:
    title_clean = clean_text(title)
    for role in roles:
        for pat in role["titlePatterns"]:
            if re.search(pat, title_clean, flags=re.IGNORECASE):
                return str(role["slug"])
    return None


def normalize_experience(exp_raw: str, title: str) -> str:
    raw = clean_text(exp_raw)
    t = clean_text(title)
    # Check explicit range/raw string first, then title hints.
    for source in (raw, t):
        if not source:
            continue
        if EXP_ENTRY_RE.search(source):
            return "entry"
        if EXP_SENIOR_RE.search(source):
            return "senior"
        if EXP_MID_RE.search(source):
            return "mid"
        if EXP_JUNIOR_RE.search(source):
            return "junior"
    return "unspecified"


def normalize_work_mode(work_mode_raw: str, location: str = "", description: str = "") -> str:
    for source in (clean_text(work_mode_raw), clean_text(location)):
        if not source:
            continue
        if WM_HYBRID_RE.search(source):
            return "hybrid"
        if WM_REMOTE_RE.search(source):
            return "remote"
        if WM_ONSITE_RE.search(source):
            return "onsite"
    # Do not over-infer from generic description words unless raw/location is explicit.
    _ = description
    return "unspecified"


def _compile_skill_regex(skill: dict[str, Any]) -> re.Pattern[str]:
    if "matchPattern" in skill and skill["matchPattern"]:
        flags = 0 if skill.get("caseSensitive") else re.IGNORECASE
        return re.compile(str(skill["matchPattern"]), flags=flags)
    aliases = sorted(skill.get("aliases", []), key=len, reverse=True)
    escaped = [re.escape(a).replace(r"\ ", r"\s+") for a in aliases if a.strip()]
    pattern = r"(?<![a-zA-Z0-9])(" + "|".join(escaped) + r")(?![a-zA-Z0-9])"
    return re.compile(pattern, flags=re.IGNORECASE)


def extract_skills(text: str, skills: list[dict[str, Any]]) -> list[str]:
    cleaned = clean_text(text)
    if not cleaned:
        return []
    found: list[str] = []
    for skill in skills:
        regex = _compile_skill_regex(skill)
        if regex.search(cleaned):
            found.append(str(skill["id"]))
    return sorted(set(found))


def compute_tfidf_matrix(docs: list[list[str]]) -> list[dict[str, float]]:
    """Exact match to scikit-learn TfidfVectorizer(binary=True, smooth_idf=True, norm='l2')."""
    n_docs = len(docs)
    if n_docs == 0:
        return []
    df: Counter[str] = Counter()
    for doc in docs:
        for tok in set(doc):
            df[tok] += 1
    idf = {tok: math.log((1.0 + n_docs) / (1.0 + count)) + 1.0 for tok, count in df.items()}

    rows: list[dict[str, float]] = []
    for doc in docs:
        unique_tokens = set(doc)
        if not unique_tokens:
            rows.append({})
            continue
        raw_weights = {tok: idf[tok] for tok in unique_tokens}
        norm = math.sqrt(sum(w * w for w in raw_weights.values()))
        rows.append({tok: (w / norm if norm > 0 else 0.0) for tok, w in raw_weights.items()})
    return rows


def select_benchmark_skills(metrics: list[dict[str, Any]]) -> tuple[list[dict[str, Any]], bool]:
    def sort_key(m: dict[str, Any]) -> tuple[float, float, str]:
        return (-float(m["importanceScore"]), -float(m["demandRate"]), str(m["skillId"]))

    filtered = [m for m in metrics if float(m["demandRate"]) >= BENCHMARK_MIN_DEMAND]
    filtered.sort(key=sort_key)
    if len(filtered) >= BENCHMARK_SMALL_COHORT_TRIGGER:
        return filtered[:BENCHMARK_MAX_SKILLS], False

    fallback = [m for m in metrics if int(m["postingCount"]) > 0]
    fallback.sort(key=sort_key)
    return fallback[:BENCHMARK_SMALL_COHORT_MAX], True


def analyze_skill_gap(benchmark: list[dict[str, Any]], user_skill_ids: list[str]) -> dict[str, Any]:
    user_set = set(user_skill_ids)
    total_imp = sum(float(m["importanceScore"]) for m in benchmark)
    matched = [m for m in benchmark if m["skillId"] in user_set]
    missing_raw = [m for m in benchmark if m["skillId"] not in user_set]
    matched_imp = sum(float(m["importanceScore"]) for m in matched)
    match_score = round((matched_imp / total_imp) * 100) if total_imp > 0 else 0

    def priority_score_of(m: dict[str, Any]) -> float:
        factor = 1.15 if m["isFoundational"] else 1.0
        return round(float(m["importanceScore"]) * factor, 6)

    scored_missing = [
        {**m, "priorityScore": priority_score_of(m)}
        for m in missing_raw
    ]
    scored_missing.sort(
        key=lambda m: (-float(m["priorityScore"]), -float(m["demandRate"]), str(m["skillId"]))
    )

    stage1 = [m for m in scored_missing if float(m["demandRate"]) >= 0.40]
    stage1_ids = {m["skillId"] for m in stage1}

    # Fill Stage 1 up to 3 items from remaining foundational skills first, then highest priority.
    if len(stage1) < 3:
        remain_found = [
            m for m in scored_missing if m["skillId"] not in stage1_ids and m["isFoundational"]
        ]
        for item in remain_found:
            if len(stage1) >= 3:
                break
            stage1.append(item)
            stage1_ids.add(item["skillId"])
    if len(stage1) < 3:
        remain_any = [m for m in scored_missing if m["skillId"] not in stage1_ids]
        for item in remain_any:
            if len(stage1) >= 3:
                break
            stage1.append(item)
            stage1_ids.add(item["skillId"])

    remaining = [m for m in scored_missing if m["skillId"] not in stage1_ids]
    stage2 = [m for m in remaining if float(m["demandRate"]) >= 0.20][:5]
    stage2_ids = {m["skillId"] for m in stage2}
    stage3 = [m for m in remaining if m["skillId"] not in stage2_ids]

    def order_stage(items: list[dict[str, Any]], stage: int) -> list[dict[str, Any]]:
        ordered = sorted(
            items,
            key=lambda m: (-float(m["priorityScore"]), -float(m["demandRate"]), str(m["skillId"])),
        )
        return [{**m, "stage": stage} for m in ordered]

    all_missing = order_stage(stage1, 1) + order_stage(stage2, 2) + order_stage(stage3, 3)

    return {
        "matchScore": match_score,
        "matchedCount": len(matched),
        "benchmarkCount": len(benchmark),
        "missingSkills": all_missing,
    }


def _round6(val: float) -> float:
    return round(val, 6)


def run_pipeline(
    rows: list[dict[str, str]],
    roles: list[dict[str, Any]],
    skills: list[dict[str, Any]],
    resources: list[dict[str, Any]],
    source_name: str,
    snapshot_date: str,
    is_sample: bool,
    version_tag: str,
) -> tuple[dict[str, Any], list[dict[str, Any]], list[dict[str, Any]]]:
    skill_by_id = {s["id"]: s for s in skills}
    raw_count = len(rows)
    seen_hashes: set[tuple[str, str, str, str]] = set()

    duplicate_dropped = 0
    role_filtered_dropped = 0
    zero_skill_dropped = 0
    clean_rows: list[dict[str, Any]] = []

    for row in rows:
        title = clean_text(row.get("title", ""))
        description = clean_text(row.get("description", ""))
        if not title or not description:
            role_filtered_dropped += 1
            continue

        company = clean_text(row.get("company", ""))
        location = clean_text(row.get("location", ""))
        desc_hash = hashlib.sha1(normalize_for_dedup(description).encode("utf-8")).hexdigest()[:16]
        dedup_key = (
            title.lower(),
            company.lower(),
            location.lower(),
            desc_hash,
        )
        if dedup_key in seen_hashes:
            duplicate_dropped += 1
            continue
        seen_hashes.add(dedup_key)

        role_slug = classify_role(title, roles)
        if role_slug is None:
            role_filtered_dropped += 1
            continue

        extracted = extract_skills(f"{title}. {description}", skills)
        if not extracted:
            zero_skill_dropped += 1
            continue

        exp_level = normalize_experience(row.get("experience_raw", ""), title)
        work_mode = normalize_work_mode(row.get("work_mode_raw", ""), location, description)

        clean_rows.append({
            "job_id": clean_text(row.get("job_id", "")),
            "title": title,
            "company": company,
            "location": location,
            "role_slug": role_slug,
            "experience_level": exp_level,
            "work_mode": work_mode,
            "posted_date": clean_text(row.get("posted_date", "")),
            "source_name": clean_text(row.get("source_name", "")) or source_name,
            "extracted_skills": extracted,
        })

    # Compute exact TF-IDF across the full clean corpus
    docs = [r["extracted_skills"] for r in clean_rows]
    tfidf_rows = compute_tfidf_matrix(docs)

    role_keys = ["all"] + [str(r["slug"]) for r in roles]
    cohorts: dict[str, dict[str, Any]] = {}
    role_job_counts: Counter[str] = Counter(r["role_slug"] for r in clean_rows)

    for rk in role_keys:
        for lvl in EXPERIENCE_LEVELS:
            indices = [
                i
                for i, r in enumerate(clean_rows)
                if (rk == "all" or r["role_slug"] == rk)
                and (lvl == "all" or r["experience_level"] == lvl)
            ]
            cohort_total = len(indices)

            skill_counts: Counter[str] = Counter()
            skill_tfidf_sums: dict[str, float] = defaultdict(float)
            wm_counts: Counter[str] = Counter()

            for idx in indices:
                r = clean_rows[idx]
                wm_counts[r["work_mode"]] += 1
                row_tfidf = tfidf_rows[idx]
                for sid in r["extracted_skills"]:
                    skill_counts[sid] += 1
                    skill_tfidf_sums[sid] += row_tfidf.get(sid, 0.0)

            raw_means: dict[str, float] = {}
            if cohort_total > 0:
                for sid in skill_counts:
                    raw_means[sid] = skill_tfidf_sums[sid] / cohort_total
            max_tfidf = max(raw_means.values(), default=0.0)

            metrics: list[dict[str, Any]] = []
            for sid, posting_count in skill_counts.items():
                sk = skill_by_id[sid]
                demand_rate = posting_count / cohort_total
                tfidf_weight = raw_means[sid]
                tfidf_norm = (tfidf_weight / max_tfidf) if max_tfidf > 0 else 0.0
                importance_score = DEMAND_WEIGHT * demand_rate + TFIDF_WEIGHT_FACTOR * tfidf_norm
                metrics.append({
                    "skillId": sid,
                    "skillName": sk["name"],
                    "category": sk["category"],
                    "isFoundational": bool(sk["isFoundational"]),
                    "postingCount": posting_count,
                    "cohortTotal": cohort_total,
                    "demandRate": _round6(demand_rate),
                    "tfidfWeight": _round6(tfidf_weight),
                    "tfidfNorm": _round6(tfidf_norm),
                    "importanceScore": _round6(importance_score),
                })

            metrics.sort(
                key=lambda m: (-m["importanceScore"], -m["demandRate"], m["skillId"])
            )

            work_modes = [
                {
                    "workMode": wm,
                    "postingCount": wm_counts[wm],
                    "shareRate": _round6(wm_counts[wm] / cohort_total) if cohort_total > 0 else 0.0,
                }
                for wm in WORK_MODES
            ]

            cohorts[f"{rk}__{lvl}"] = {
                "roleSlug": rk,
                "experienceLevel": lvl,
                "cohortTotal": cohort_total,
                "metrics": metrics,
                "workModes": work_modes,
            }

    resources_by_skill: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for res in resources:
        resources_by_skill[str(res["skillId"])].append(res)
    for sid in resources_by_skill:
        resources_by_skill[sid].sort(key=lambda r: int(r["displayOrder"]))

    notes = (
        "Dataset sampel pengembangan sintetis terstruktur untuk menguji pipeline cleaning, TF-IDF, dan UI Fase 1. "
        "Ganti dengan data/raw/jobs_raw.csv dari dataset lowongan kerja publik Indonesia untuk data pasar aktual."
        if is_sample
        else f"Diproses dari dataset publik {source_name} menggunakan pipeline pembersihan dan TF-IDF KurangApa."
    )

    bundle = {
        "metadata": {
            "versionTag": version_tag,
            "sourceName": source_name,
            "snapshotDate": snapshot_date,
            "rawJobCount": raw_count,
            "roleFilteredDroppedCount": role_filtered_dropped,
            "duplicateDroppedCount": duplicate_dropped,
            "zeroSkillDroppedCount": zero_skill_dropped,
            "cleanJobCount": len(clean_rows),
            "isSample": is_sample,
            "notes": notes,
        },
        "roles": [
            {
                "slug": r["slug"],
                "name": r["name"],
                "shortDescription": r["shortDescription"],
                "displayOrder": r["displayOrder"],
                "jobCount": role_job_counts[r["slug"]],
            }
            for r in roles
        ],
        "skills": [
            {
                "id": s["id"],
                "name": s["name"],
                "category": s["category"],
                "aliases": s["aliases"],
                **({"matchPattern": s["matchPattern"]} if s.get("matchPattern") else {}),
                **({"caseSensitive": True} if s.get("caseSensitive") else {}),
                "isFoundational": bool(s["isFoundational"]),
            }
            for s in skills
        ],
        "cohorts": cohorts,
        "learningResources": dict(resources_by_skill),
    }

    # Build deterministic parity fixtures for pytest <-> Vitest cross-check
    fixture_specs = [
        {
            "name": "data-analyst-entry-cv",
            "roleSlug": "data-analyst",
            "experienceLevel": "entry",
            "cvText": "Pengalaman proyek menggunakan SQL, Microsoft Excel (Pivot Table), dan Google Sheets untuk laporan.",
        },
        {
            "name": "frontend-junior-aliases",
            "roleSlug": "frontend-developer",
            "experienceLevel": "junior",
            "cvText": "Menguasai HTML5, CSS3, JavaScript, React.js, TailwindCSS, dan GitHub. Good team player.",
        },
        {
            "name": "backend-mid-symbols",
            "roleSlug": "backend-developer",
            "experienceLevel": "mid",
            "cvText": "Backend API Engineer: Go, NodeJS, Postgres, Docker, RESTful API, C++, C#, dan .NET.",
        },
        {
            "name": "uiux-entry-basic",
            "roleSlug": "ui-ux-designer",
            "experienceLevel": "entry",
            "cvText": "Terbiasa membuat wireframe, prototype di Figma, dan wawancara pengguna dasar.",
        },
        {
            "name": "qa-senior-empty",
            "roleSlug": "qa-engineer",
            "experienceLevel": "senior",
            "cvText": "Kandidat disiplin dan teliti tanpa kata kunci teknis.",
        },
    ]

    parity_fixtures: list[dict[str, Any]] = []
    for spec in fixture_specs:
        extracted_ids = extract_skills(spec["cvText"], skills)
        cohort = cohorts[f"{spec['roleSlug']}__{spec['experienceLevel']}"]
        bench, used_fallback = select_benchmark_skills(cohort["metrics"])
        analysis = analyze_skill_gap(bench, extracted_ids)
        parity_fixtures.append({
            "name": spec["name"],
            "roleSlug": spec["roleSlug"],
            "experienceLevel": spec["experienceLevel"],
            "cvText": spec["cvText"],
            "expectedSkillIds": extracted_ids,
            "expectedBenchmarkIds": [m["skillId"] for m in bench],
            "expectedUsedSmallCohortFallback": used_fallback,
            "expectedMatchScore": analysis["matchScore"],
            "expectedMissingOrder": [
                {"skillId": m["skillId"], "stage": m["stage"]}
                for m in analysis["missingSkills"]
            ],
        })

    return bundle, clean_rows, parity_fixtures


def write_outputs(
    bundle: dict[str, Any],
    clean_rows: list[dict[str, Any]],
    parity_fixtures: list[dict[str, Any]],
) -> None:
    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
    SRC_DATA_DIR.mkdir(parents=True, exist_ok=True)

    snapshot_path = PROCESSED_DIR / "market-snapshot.json"
    snapshot_path.write_text(json.dumps(bundle, ensure_ascii=False, indent=2), encoding="utf-8")
    shutil.copyfile(snapshot_path, SRC_DATA_DIR / "market-snapshot.json")

    fixtures_path = PROCESSED_DIR / "parity-fixtures.json"
    fixtures_path.write_text(json.dumps(parity_fixtures, ensure_ascii=False, indent=2), encoding="utf-8")

    clean_csv_path = PROCESSED_DIR / "jobs_clean.csv"
    fieldnames = [
        "job_id",
        "title",
        "company",
        "location",
        "role_slug",
        "experience_level",
        "work_mode",
        "posted_date",
        "source_name",
        "extracted_skills",
    ]
    with clean_csv_path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for r in clean_rows:
            writer.writerow({**r, "extracted_skills": ";".join(r["extracted_skills"])})


def main() -> None:
    parser = argparse.ArgumentParser(description="Build KurangApa dataset snapshot artifacts.")
    parser.add_argument("--input", type=Path, default=None, help="Path to real raw CSV dataset.")
    parser.add_argument("--sample", action="store_true", help="Use data/sample/jobs_sample.csv.")
    parser.add_argument("--source-name", type=str, default=None)
    parser.add_argument("--snapshot-date", type=str, default="2026-12-22")
    parser.add_argument("--version-tag", type=str, default=None)
    args = parser.parse_args()

    use_sample = args.sample or args.input is None
    csv_path = SAMPLE_CSV if use_sample else args.input
    if not csv_path.exists():
        raise FileNotFoundError(f"Input CSV not found: {csv_path}")

    source_name = args.source_name or (
        "Dataset Sampel Pengembangan KurangApa" if use_sample else csv_path.stem
    )
    version_tag = args.version_tag or (
        f"sample-{args.snapshot_date}-v1" if use_sample else f"live-{args.snapshot_date}-v1"
    )

    roles = json.loads((REF_DIR / "roles.json").read_text(encoding="utf-8"))
    skills = json.loads((REF_DIR / "skills_taxonomy.json").read_text(encoding="utf-8"))
    resources = json.loads((REF_DIR / "learning_resources.json").read_text(encoding="utf-8"))

    with csv_path.open("r", encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f))

    bundle, clean_rows, fixtures = run_pipeline(
        rows=rows,
        roles=roles,
        skills=skills,
        resources=resources,
        source_name=source_name,
        snapshot_date=args.snapshot_date,
        is_sample=use_sample,
        version_tag=version_tag,
    )
    write_outputs(bundle, clean_rows, fixtures)

    m = bundle["metadata"]
    print(
        f"Built snapshot {m['versionTag']} | raw={m['rawJobCount']} "
        f"dup_drop={m['duplicateDroppedCount']} role_drop={m['roleFilteredDroppedCount']} "
        f"zero_skill_drop={m['zeroSkillDroppedCount']} clean={m['cleanJobCount']} "
        f"cohorts={len(bundle['cohorts'])} fixtures={len(fixtures)}"
    )


if __name__ == "__main__":
    main()
