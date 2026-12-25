"""Convert public MIT-licensed xanderios/linkedin-job-postings CSV into KurangApa's
standard data/raw/jobs_raw.csv schema for build_dataset.py.
"""

from __future__ import annotations

import argparse
import csv
import datetime
import re
from pathlib import Path

csv.field_size_limit(10_000_000)

SENIOR_HINT_RE = re.compile(
    r"\b(senior|sr\.?|lead|principal|staff|head|director|vp|architect|5\s*\+|5\s*[-–to]+\s*\d+\s*(?:years?|yrs?)|[6-9]\s*\+?\s*(?:years?|yrs?))\b",
    re.IGNORECASE,
)
HYBRID_HINT_RE = re.compile(r"\bhybrid\b", re.IGNORECASE)
ONSITE_HINT_RE = re.compile(r"\b(on[\s-]?site|in[\s-]?office)\b", re.IGNORECASE)


def map_experience(formatted: str, title: str, description: str) -> str:
    raw = (formatted or "").strip()
    lower = raw.lower()
    if lower in ("entry level", "internship"):
        return "Entry Level"
    if lower == "associate":
        return "Associate"
    if lower in ("director", "executive"):
        return "Senior"
    if lower == "mid-senior level":
        if SENIOR_HINT_RE.search(title or "") or SENIOR_HINT_RE.search(
            (description or "")[:1200]
        ):
            return "Senior"
        return "Mid-level"
    return raw


def map_work_mode(remote_allowed: str, description: str) -> str:
    if (remote_allowed or "").strip() in ("1", "1.0", "true", "True"):
        return "Remote"
    desc = description or ""
    if HYBRID_HINT_RE.search(desc):
        return "Hybrid"
    if ONSITE_HINT_RE.search(desc):
        return "On-site"
    return ""


def map_posted_date(listed_time: str, original_listed_time: str) -> str:
    raw = (listed_time or original_listed_time or "").strip()
    if not raw:
        return ""
    try:
        dt = datetime.datetime.fromtimestamp(
            float(raw) / 1000.0, datetime.timezone.utc
        )
        return dt.strftime("%Y-%m-%d")
    except (ValueError, OSError, OverflowError):
        return ""


def convert(source_csv: Path, output_csv: Path) -> int:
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

    count = 0
    with (
        source_csv.open("r", encoding="utf-8", errors="replace", newline="") as fin,
        output_csv.open("w", encoding="utf-8", newline="") as fout,
    ):
        reader = csv.DictReader(fin)
        writer = csv.DictWriter(fout, fieldnames=fieldnames)
        writer.writeheader()

        for row in reader:
            title = (row.get("title") or "").strip()
            desc = (row.get("description") or "").strip()
            skills_desc = (row.get("skills_desc") or "").strip()
            full_desc = f"{desc}\n{skills_desc}".strip() if skills_desc else desc

            writer.writerow(
                {
                    "job_id": (row.get("job_id") or "").strip(),
                    "title": title,
                    "company": (row.get("company_id") or "").strip(),
                    "location": (row.get("location") or "").strip(),
                    "experience_raw": map_experience(
                        row.get("formatted_experience_level") or "",
                        title,
                        full_desc,
                    ),
                    "work_mode_raw": map_work_mode(
                        row.get("remote_allowed") or "",
                        full_desc,
                    ),
                    "posted_date": map_posted_date(
                        row.get("listed_time") or "",
                        row.get("original_listed_time") or "",
                    ),
                    "source_name": "LinkedIn Job Postings (MIT, Hugging Face)",
                    "description": full_desc,
                }
            )
            count += 1
    return count


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Convert LinkedIn job postings CSV to KurangApa raw schema."
    )
    parser.add_argument("--input", type=Path, required=True)
    parser.add_argument(
        "--output",
        type=Path,
        default=Path(__file__).resolve().parent.parent / "raw" / "jobs_raw.csv",
    )
    args = parser.parse_args()
    total = convert(args.input, args.output)
    print(f"Converted {total} rows -> {args.output}")


if __name__ == "__main__":
    main()
