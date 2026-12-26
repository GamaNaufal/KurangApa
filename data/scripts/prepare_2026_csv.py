"""Combine 2026 public ATS tech job datasets into KurangApa's standard
data/raw/jobs_raw.csv schema for offline aggregation via build_dataset.py.

Sources (raw postings stay strictly local and gitignored):
1. wferewrgg/ats-jobs-tech-companies-2026-12 (CC-BY-4.0, collected 2026-12-18)
2. minmaxxxer/job-postings-with-salaries-2026-10 (research-use aggregation, 2026-09..2026-10)
"""

from __future__ import annotations

import argparse
import csv
import glob
import re
from pathlib import Path

csv.field_size_limit(10_000_000)

ENTRY_TITLE_RE = re.compile(
    r"\b(intern|internship|entry[\s-]?level|new\s+grad(?:uate)?|early\s+career|0\s*[-–to]+\s*1\s*(?:yrs?|years?))\b",
    re.IGNORECASE,
)
SENIOR_TITLE_RE = re.compile(
    r"\b(senior|sr\.?|staff|principal|lead|head|director|vp|manager|architect)\b",
    re.IGNORECASE,
)
JUNIOR_TITLE_RE = re.compile(r"\b(junior|jr\.?|associate)\b", re.IGNORECASE)
MID_TITLE_RE = re.compile(r"\b(mid[\s-]?level|level\s*ii|\bii\b)\b", re.IGNORECASE)

YEARS_EXP_RE = re.compile(
    r"\b(\d+)\s*\+?\s*(?:[-–to]+\s*\d+\s*)?(?:years?|yrs?)\s+(?:of\s+)?(?:relevant\s+|professional\s+|industry\s+|hands[- ]on\s+)?experience",
    re.IGNORECASE,
)


def infer_experience(raw_level: str, title: str, description: str) -> str:
    raw = (raw_level or "").strip()
    lower = raw.lower()
    if lower in ("entry", "entry level", "internship"):
        return "Entry Level"
    if lower in ("junior", "associate"):
        return "Associate"
    if lower in ("mid", "mid-level"):
        return "Mid-level"
    if lower in ("senior", "mid-senior level", "director", "executive"):
        if SENIOR_TITLE_RE.search(title or ""):
            return "Senior"
        return "Mid-level"

    t = title or ""
    if ENTRY_TITLE_RE.search(t):
        return "Entry Level"
    if SENIOR_TITLE_RE.search(t):
        return "Senior"
    if JUNIOR_TITLE_RE.search(t):
        return "Associate"
    if MID_TITLE_RE.search(t):
        return "Mid-level"

    match = YEARS_EXP_RE.search(description or "")
    if match:
        years = int(match.group(1))
        if years <= 1:
            return "Entry Level"
        if years == 2:
            return "Associate"
        if years <= 4:
            return "Mid-level"
        if years <= 20:
            return "Senior"
    return ""


def normalize_work_mode(workplace_type: str, remote_flag: str = "", location: str = "") -> str:
    wp = (workplace_type or "").strip().lower()
    if "hybrid" in wp:
        return "Hybrid"
    if "remote" in wp:
        return "Remote"
    if "on-site" in wp or "onsite" in wp:
        return "On-site"
    if (remote_flag or "").strip().lower() in ("true", "1"):
        return "Remote"
    loc = (location or "").strip().lower()
    if "hybrid" in loc:
        return "Hybrid"
    if "remote" in loc:
        return "Remote"
    return ""


def convert(ats_dir: Path, salaries_csv: Path, output_csv: Path) -> tuple[int, int]:
    output_csv.parent.mkdir(parents=True, exist_ok=True)
    fieldnames = [
        "job_id",
        "title",
        "company",
        "location",
        "experience_raw",
        "work_mode_raw",
        "posted_date",
        "source_name",
        "description",
    ]

    ats_count = 0
    oct_count = 0
    with output_csv.open("w", encoding="utf-8", newline="") as fout:
        writer = csv.DictWriter(fout, fieldnames=fieldnames)
        writer.writeheader()

        # 1. December 2026 tech company ATS dataset (keep rows published or updated in 2026)
        for path_str in sorted(glob.glob(str(ats_dir / "jobs-*.csv"))):
            with Path(path_str).open("r", encoding="utf-8", errors="replace", newline="") as fin:
                for row in csv.DictReader(fin):
                    pub = (row.get("publishedAt") or "").strip()[:10]
                    upd = (row.get("updatedAt") or "").strip()[:10]
                    effective_date = pub if pub.startswith("2026-") else upd
                    if not effective_date.startswith("2026-"):
                        continue
                    title = (row.get("title") or "").strip()
                    desc = (row.get("description") or "").strip()
                    if not title or not desc:
                        continue
                    writer.writerow(
                        {
                            "job_id": f"ats26-{row.get('ats', '')}-{row.get('id', '')}",
                            "title": title,
                            "company": (row.get("company") or "").strip(),
                            "location": (row.get("location") or "").strip(),
                            "experience_raw": infer_experience(
                                row.get("experienceLevel") or "", title, desc
                            ),
                            "work_mode_raw": normalize_work_mode(
                                row.get("workplaceType") or "",
                                row.get("remote") or "",
                                row.get("location") or "",
                            ),
                            "posted_date": effective_date,
                            "source_name": "ATS Tech Companies (Dec 2026, CC-BY-4.0)",
                            "description": desc,
                        }
                    )
                    ats_count += 1

        # 2. October 2026 multi-ATS dataset (all rows 2026-09 to 2026-10)
        with salaries_csv.open("r", encoding="utf-8", errors="replace", newline="") as fin:
            for row in csv.DictReader(fin):
                pub = (row.get("posted_at") or "").strip()[:10]
                if not pub.startswith("2026-"):
                    continue
                title = (row.get("title") or "").strip()
                desc = (row.get("description") or "").strip()
                if not title or not desc:
                    continue
                writer.writerow(
                    {
                        "job_id": f"oct26-{row.get('job_id', '')}",
                        "title": title,
                        "company": (row.get("company") or "").strip(),
                        "location": (row.get("location") or "").strip(),
                        "experience_raw": infer_experience(
                            row.get("seniority") or "", title, desc
                        ),
                        "work_mode_raw": normalize_work_mode(
                            row.get("workplace_type") or "",
                            "",
                            row.get("location") or "",
                        ),
                        "posted_date": pub,
                        "source_name": "Multi-ATS Job Postings (Oct 2026, research-use)",
                        "description": desc,
                    }
                )
                oct_count += 1

    return ats_count, oct_count


def main() -> None:
    parser = argparse.ArgumentParser(description="Prepare combined 2026 job postings CSV.")
    parser.add_argument("--ats-dir", type=Path, required=True)
    parser.add_argument("--salaries-csv", type=Path, required=True)
    parser.add_argument(
        "--output",
        type=Path,
        default=Path(__file__).resolve().parent.parent / "raw" / "jobs_raw.csv",
    )
    args = parser.parse_args()
    a, b = convert(args.ats_dir, args.salaries_csv, args.output)
    print(f"Combined 2026 rows: ats_dec={a}, multi_ats_oct={b}, total={a + b} -> {args.output}")


if __name__ == "__main__":
    main()
