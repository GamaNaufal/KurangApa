"""Deterministic generator for data/sample/jobs_sample.csv.

Produces ~360 structured development-sample job postings across the 7 KurangApa
target roles, 4 experience levels (plus unspecified), 4 work modes (including
unspecified), realistic Indonesian/English descriptions, intentional duplicates,
zero-skill postings, and out-of-scope postings to exercise pipeline cleaning.
Uses generic synthetic company labels so it is never mistaken for scraped live data.
"""

from __future__ import annotations

import csv
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
OUT_PATH = ROOT / "data" / "sample" / "jobs_sample.csv"

CITIES = [
    "Jakarta Selatan",
    "Jakarta Pusat",
    "Jakarta Barat",
    "Bandung",
    "Yogyakarta",
    "Surabaya",
    "Semarang",
    "Tangerang",
    "Depok",
    "Bekasi",
]

WORK_MODE_VARIANTS = {
    "remote": ["Remote", "WFH", "Full Remote", "Kerja jarak jauh"],
    "hybrid": ["Hybrid", "Hibrida", "WFO/WFH Hybrid"],
    "onsite": ["On-site", "Onsite", "WFO", "Di kantor"],
    "unspecified": [""],
}

EXP_VARIANTS = {
    "entry": [
        "Fresh graduate / 0-1 tahun",
        "Entry level (0 - 1 tahun pengalaman)",
        "Magang / Internship terbuka untuk mahasiswa tingkat akhir",
    ],
    "junior": [
        "1-2 tahun pengalaman",
        "1-3 tahun",
        "Minimal 2 tahun pengalaman di posisi terkait",
    ],
    "mid": [
        "3-5 tahun pengalaman",
        "Minimal 3 tahun",
        "3-4 tahun pengalaman relevan",
    ],
    "senior": [
        "5+ tahun pengalaman",
        "Minimal 6 tahun",
        "Senior level, 5-8 tahun pengalaman",
    ],
    "unspecified": [""],
}

ROLE_PROFILES = {
    "data-analyst": {
        "titles": {
            "entry": ["Junior Data Analyst", "Data Analyst Intern", "Associate Data Analyst"],
            "junior": ["Data Analyst", "BI Analyst", "Marketing Analyst"],
            "mid": ["Data Analyst", "Product Analyst", "Business Intelligence Analyst"],
            "senior": ["Senior Data Analyst", "Senior BI Analyst", "Lead Product Analyst"],
            "unspecified": ["Data Analyst", "Data Analytics Specialist"],
        },
        "core": [
            ("SQL", 0.90), ("Microsoft Excel", 0.78), ("Data Cleaning & EDA", 0.72),
            ("Data Visualization", 0.70), ("Statistics", 0.56), ("Python", 0.62),
            ("Communication", 0.50), ("Problem Solving", 0.44),
        ],
        "level_extras": {
            "entry": [("Looker Studio", 0.45), ("Tableau", 0.35), ("Google Analytics", 0.30), ("Pandas", 0.32), ("PostgreSQL", 0.25)],
            "junior": [("Tableau", 0.52), ("Power BI", 0.44), ("Pandas", 0.48), ("BigQuery", 0.32), ("PostgreSQL", 0.30), ("Google Analytics", 0.28), ("R", 0.16)],
            "mid": [("Tableau", 0.58), ("Power BI", 0.46), ("BigQuery", 0.48), ("A/B Testing", 0.44), ("ETL", 0.40), ("dbt", 0.24), ("NumPy", 0.28), ("MySQL", 0.24), ("KPI & OKR", 0.32), ("R", 0.18)],
            "senior": [("BigQuery", 0.60), ("ETL", 0.58), ("dbt", 0.46), ("Airflow", 0.38), ("A/B Testing", 0.52), ("Machine Learning", 0.38), ("Stakeholder Management", 0.52), ("Tableau", 0.50), ("KPI & OKR", 0.42), ("GCP", 0.30)],
            "unspecified": [("Tableau", 0.40), ("Power BI", 0.35), ("Pandas", 0.35), ("Looker Studio", 0.28)],
        },
        "work_weights": [0.22, 0.40, 0.22, 0.16],
    },
    "frontend-developer": {
        "titles": {
            "entry": ["Junior Frontend Developer", "Frontend Web Developer Intern", "Web Developer"],
            "junior": ["Frontend Developer", "React Developer", "Front-End Engineer"],
            "mid": ["Frontend Developer", "Next.js Developer", "Senior UI Developer"],
            "senior": ["Senior Frontend Developer", "Senior React Developer", "Lead Front-End Engineer"],
            "unspecified": ["Frontend Developer", "Front-End Web Developer"],
        },
        "core": [
            ("HTML", 0.86), ("CSS", 0.86), ("JavaScript", 0.92), ("Git", 0.78),
            ("Responsive Design", 0.72), ("REST API", 0.64), ("React.js", 0.76),
            ("Collaboration", 0.42),
        ],
        "level_extras": {
            "entry": [("Tailwind CSS", 0.50), ("Figma", 0.34), ("TypeScript", 0.34), ("Vue.js", 0.24)],
            "junior": [("TypeScript", 0.58), ("Tailwind CSS", 0.56), ("Next.js", 0.44), ("Redux", 0.32), ("Figma", 0.30), ("Vue.js", 0.26)],
            "mid": [("TypeScript", 0.78), ("Next.js", 0.56), ("Tailwind CSS", 0.54), ("Redux", 0.46), ("Jest", 0.44), ("Web Performance", 0.42), ("Accessibility", 0.32), ("GraphQL", 0.26), ("Angular", 0.14)],
            "senior": [("TypeScript", 0.88), ("Next.js", 0.66), ("Web Performance", 0.64), ("Jest", 0.58), ("Accessibility", 0.48), ("CI/CD", 0.48), ("System Design", 0.42), ("GraphQL", 0.36), ("Playwright", 0.34), ("Web Security", 0.32)],
            "unspecified": [("TypeScript", 0.50), ("Tailwind CSS", 0.44), ("Next.js", 0.34), ("Vue.js", 0.22)],
        },
        "work_weights": [0.30, 0.38, 0.16, 0.16],
    },
    "backend-developer": {
        "titles": {
            "entry": ["Junior Backend Developer", "Backend Developer Intern", "Junior API Developer"],
            "junior": ["Backend Developer", "Node.js Developer", "Golang Developer"],
            "mid": ["Backend Developer", "API Engineer", "Software Engineer - Backend"],
            "senior": ["Senior Backend Developer", "Senior Golang Developer", "Senior Python Developer"],
            "unspecified": ["Backend Developer", "Laravel Developer"],
        },
        "core": [
            ("SQL", 0.84), ("REST API", 0.90), ("Git", 0.82), ("PostgreSQL", 0.66),
            ("Problem Solving", 0.46), ("Linux", 0.46),
        ],
        "level_extras": {
            "entry": [("Node.js", 0.48), ("MySQL", 0.48), ("Python", 0.36), ("PHP", 0.32), ("Laravel", 0.28), ("Express.js", 0.34), ("Postman", 0.36)],
            "junior": [("Node.js", 0.48), ("Go", 0.36), ("MySQL", 0.42), ("Redis", 0.34), ("Docker", 0.44), ("Authentication", 0.40), ("FastAPI", 0.22), ("Laravel", 0.24), ("Express.js", 0.30), ("TypeScript", 0.28)],
            "mid": [("Go", 0.48), ("Node.js", 0.46), ("Docker", 0.68), ("Redis", 0.56), ("CI/CD", 0.48), ("AWS", 0.42), ("Microservices", 0.46), ("MongoDB", 0.28), ("Authentication", 0.52), ("Unit Testing", 0.44), ("Spring Boot", 0.20), ("Java", 0.22), ("NestJS", 0.22), ("C#", 0.14), (".NET", 0.14)],
            "senior": [("Docker", 0.82), ("Microservices", 0.72), ("System Design", 0.74), ("Redis", 0.66), ("AWS", 0.62), ("CI/CD", 0.64), ("Go", 0.56), ("GCP", 0.36), ("GraphQL", 0.28), ("Authentication", 0.60), ("Unit Testing", 0.52), ("Java", 0.28), ("Spring Boot", 0.24), ("C++", 0.12)],
            "unspecified": [("Node.js", 0.42), ("MySQL", 0.38), ("Docker", 0.38), ("Go", 0.30), ("PHP", 0.24)],
        },
        "work_weights": [0.28, 0.36, 0.20, 0.16],
    },
    "fullstack-developer": {
        "titles": {
            "entry": ["Junior Fullstack Developer", "Junior Software Engineer", "Full-Stack Developer Intern"],
            "junior": ["Fullstack Developer", "Software Engineer", "Web Engineer"],
            "mid": ["Fullstack Developer", "Software Developer", "Full-Stack Engineer"],
            "senior": ["Senior Fullstack Developer", "Senior Software Engineer", "Lead Web Engineer"],
            "unspecified": ["Fullstack Developer", "Software Engineer"],
        },
        "core": [
            ("JavaScript", 0.88), ("SQL", 0.78), ("Git", 0.84), ("REST API", 0.80),
            ("React.js", 0.72), ("Node.js", 0.68), ("HTML", 0.58), ("CSS", 0.54),
        ],
        "level_extras": {
            "entry": [("MySQL", 0.46), ("Tailwind CSS", 0.44), ("PostgreSQL", 0.38), ("Express.js", 0.36), ("PHP", 0.26), ("Laravel", 0.24), ("Firebase", 0.24)],
            "junior": [("TypeScript", 0.62), ("Next.js", 0.48), ("PostgreSQL", 0.56), ("Tailwind CSS", 0.46), ("Docker", 0.34), ("Prisma", 0.26), ("Supabase", 0.22), ("Express.js", 0.34)],
            "mid": [("TypeScript", 0.78), ("Next.js", 0.60), ("PostgreSQL", 0.66), ("Docker", 0.54), ("CI/CD", 0.48), ("Redis", 0.38), ("Jest", 0.42), ("Authentication", 0.48), ("Prisma", 0.30), ("AWS", 0.32), ("MongoDB", 0.24), ("NestJS", 0.20)],
            "senior": [("TypeScript", 0.86), ("Next.js", 0.64), ("Docker", 0.74), ("CI/CD", 0.68), ("System Design", 0.66), ("AWS", 0.56), ("Redis", 0.50), ("Microservices", 0.44), ("Authentication", 0.58), ("Jest", 0.50), ("Web Performance", 0.44), ("PostgreSQL", 0.72)],
            "unspecified": [("TypeScript", 0.54), ("PostgreSQL", 0.48), ("Next.js", 0.42), ("Docker", 0.34)],
        },
        "work_weights": [0.28, 0.38, 0.18, 0.16],
    },
    "ui-ux-designer": {
        "titles": {
            "entry": ["Junior UI/UX Designer", "UI/UX Design Intern", "Associate Product Designer"],
            "junior": ["UI/UX Designer", "UX Designer", "Product Designer"],
            "mid": ["Product Designer", "UI/UX Designer", "UX Researcher"],
            "senior": ["Senior Product Designer", "Senior UI/UX Designer", "Lead Interaction Designer"],
            "unspecified": ["UI/UX Designer", "Product Designer"],
        },
        "core": [
            ("Figma", 0.94), ("Wireframing", 0.78), ("Prototyping", 0.82),
            ("User Research", 0.68), ("Visual Design", 0.64), ("Communication", 0.54),
            ("Collaboration", 0.50),
        ],
        "level_extras": {
            "entry": [("Information Architecture", 0.42), ("Responsive Design", 0.36), ("Usability Testing", 0.38), ("Journey Mapping", 0.28)],
            "junior": [("Usability Testing", 0.58), ("Information Architecture", 0.52), ("Design System", 0.42), ("Journey Mapping", 0.40), ("Interaction Design", 0.38), ("Responsive Design", 0.40)],
            "mid": [("Design System", 0.68), ("Usability Testing", 0.68), ("Interaction Design", 0.54), ("Information Architecture", 0.56), ("UX Writing", 0.36), ("Accessibility", 0.38), ("A/B Testing", 0.30), ("Journey Mapping", 0.46), ("Agile", 0.34)],
            "senior": [("Design System", 0.84), ("Stakeholder Management", 0.66), ("Usability Testing", 0.72), ("Accessibility", 0.54), ("A/B Testing", 0.46), ("KPI & OKR", 0.44), ("UX Writing", 0.44), ("Interaction Design", 0.58), ("Product Discovery", 0.48), ("HTML", 0.22), ("CSS", 0.22)],
            "unspecified": [("Usability Testing", 0.46), ("Design System", 0.38), ("Journey Mapping", 0.30), ("Information Architecture", 0.36)],
        },
        "work_weights": [0.26, 0.38, 0.18, 0.18],
    },
    "qa-engineer": {
        "titles": {
            "entry": ["Junior QA Engineer", "Quality Assurance Intern", "Software Tester"],
            "junior": ["QA Engineer", "QA Analyst", "Quality Assurance Engineer"],
            "mid": ["QA Automation Engineer", "QA Engineer", "SDET"],
            "senior": ["Senior QA Engineer", "Lead Test Engineer", "Senior SDET"],
            "unspecified": ["QA Engineer", "Quality Assurance"],
        },
        "core": [
            ("Manual Testing", 0.84), ("Bug Tracking & Jira", 0.78),
            ("API Testing", 0.72), ("Problem Solving", 0.48), ("Git", 0.54),
        ],
        "level_extras": {
            "entry": [("SQL", 0.36), ("Agile", 0.40), ("Test Cases", 0.50), ("Communication", 0.44)],
            "junior": [("SQL", 0.48), ("Postman", 0.60), ("Test Automation", 0.46), ("Agile", 0.52), ("Cypress", 0.28), ("Selenium", 0.30), ("JavaScript", 0.28)],
            "mid": [("Test Automation", 0.76), ("Playwright", 0.44), ("Cypress", 0.42), ("Selenium", 0.40), ("CI/CD", 0.50), ("SQL", 0.56), ("JavaScript", 0.46), ("Python", 0.32), ("Performance Testing", 0.36), ("BDD / Cucumber", 0.28), ("Unit Testing", 0.34)],
            "senior": [("Test Automation", 0.88), ("Playwright", 0.56), ("CI/CD", 0.72), ("Performance Testing", 0.60), ("Docker", 0.48), ("TypeScript", 0.44), ("Web Security", 0.42), ("API Testing", 0.78), ("Stakeholder Management", 0.40), ("SQL", 0.60), ("BDD / Cucumber", 0.36)],
            "unspecified": [("SQL", 0.38), ("Postman", 0.46), ("Test Automation", 0.36), ("Agile", 0.36)],
        },
        "work_weights": [0.22, 0.36, 0.24, 0.18],
    },
    "product-manager": {
        "titles": {
            "entry": ["Associate Product Manager", "Product Management Intern", "Junior Product Manager"],
            "junior": ["Product Manager", "Associate Product Manager", "Product Owner"],
            "mid": ["Product Manager", "Product Owner", "Technical Product Manager"],
            "senior": ["Senior Product Manager", "Lead Product Manager", "Group Product Manager"],
            "unspecified": ["Product Manager", "Product Owner"],
        },
        "core": [
            ("PRD & User Stories", 0.84), ("Agile & Scrum", 0.82), ("Product Roadmapping", 0.78),
            ("Stakeholder Management", 0.76), ("Product Metrics & OKR", 0.74),
            ("Communication", 0.66),
        ],
        "level_extras": {
            "entry": [("User Research", 0.44), ("Figma", 0.34), ("Jira", 0.48), ("Excel", 0.42), ("Market Research", 0.42)],
            "junior": [("User Research", 0.54), ("Jira", 0.56), ("Google Analytics", 0.44), ("SQL", 0.36), ("Market Research", 0.48), ("Product Discovery", 0.40), ("Figma", 0.34)],
            "mid": [("SQL", 0.54), ("A/B Testing", 0.52), ("Google Analytics", 0.56), ("Product Discovery", 0.62), ("Market Research", 0.56), ("Go-to-Market", 0.46), ("Data Visualization", 0.36), ("User Research", 0.58), ("Jira", 0.50)],
            "senior": [("Go-to-Market", 0.66), ("Product Discovery", 0.72), ("A/B Testing", 0.60), ("SQL", 0.56), ("Data Visualization", 0.44), ("Google Analytics", 0.58), ("Market Research", 0.62), ("Tableau", 0.32), ("Problem Solving", 0.62)],
            "unspecified": [("User Research", 0.42), ("Jira", 0.46), ("Market Research", 0.38), ("SQL", 0.30)],
        },
        "work_weights": [0.18, 0.48, 0.18, 0.16],
    },
}

LEVEL_DISTRIBUTION = (
    ["entry"] * 12
    + ["junior"] * 16
    + ["mid"] * 14
    + ["senior"] * 6
    + ["unspecified"] * 4
)


def main() -> None:
    rng = random.Random(20261222)
    rows: list[dict[str, str]] = []
    job_idx = 1

    work_modes = ["remote", "hybrid", "onsite", "unspecified"]
    intro_templates = [
        "Kami mencari kandidat yang dapat bergabung bersama tim produk digital. Kualifikasi utama meliputi: {skills}.",
        "<p>Tanggung jawab mencakup kolaborasi harian dan pengembangan produk. Pengalaman dengan {skills} sangat dibutuhkan.</p>",
        "Kualifikasi: familiar dengan {skills}. Diutamakan kandidat yang cepat belajar dan komunikatif.",
        "Syarat teknis dan kerja: {skills}. Kirim portofolio atau proyek relevan saat melamar.",
    ]

    for role_slug, profile in ROLE_PROFILES.items():
        for level in LEVEL_DISTRIBUTION:
            title = rng.choice(profile["titles"][level])
            city = rng.choice(CITIES)
            wm_key = rng.choices(work_modes, weights=profile["work_weights"], k=1)[0]
            wm_raw = rng.choice(WORK_MODE_VARIANTS[wm_key])
            exp_raw = rng.choice(EXP_VARIANTS[level])

            chosen: list[str] = []
            for label, prob in profile["core"]:
                if rng.random() < prob:
                    chosen.append(label)
            for label, prob in profile["level_extras"][level]:
                if rng.random() < prob:
                    chosen.append(label)
            if not chosen:
                chosen.append(profile["core"][0][0])

            # Avoid duplicate phrases inside the same description
            seen = set()
            unique_skills = []
            for s in chosen:
                if s not in seen:
                    seen.add(s)
                    unique_skills.append(s)
            rng.shuffle(unique_skills)

            desc = rng.choice(intro_templates).format(skills=", ".join(unique_skills))
            day = rng.randint(1, 21)
            posted = f"2026-12-{day:02d}"

            rows.append({
                "job_id": f"SAMPLE-{job_idx:04d}",
                "title": title,
                "company": f"Perusahaan Sampel {(job_idx % 28) + 1:02d}",
                "location": city,
                "work_mode_raw": wm_raw,
                "experience_raw": exp_raw,
                "description": desc,
                "posted_date": posted,
                "source_name": "Dataset Sampel Pengembangan KurangApa",
            })
            job_idx += 1

    # Add realistic messy rows to test cleaning, dedup, role filter, and zero-skill drop
    # 1) 12 exact duplicate rows
    for dup_src in rng.sample(rows[:200], 12):
        dup = dict(dup_src)
        dup["job_id"] = f"SAMPLE-{job_idx:04d}"
        rows.append(dup)
        job_idx += 1

    # 2) 8 zero-skill rows inside target roles
    for z_title in [
        "Data Analyst",
        "Frontend Developer",
        "Backend Developer",
        "UI/UX Designer",
        "QA Engineer",
        "Product Manager",
        "Fullstack Developer",
        "Junior Data Analyst",
    ]:
        rows.append({
            "job_id": f"SAMPLE-{job_idx:04d}",
            "title": z_title,
            "company": f"Perusahaan Sampel {(job_idx % 12) + 1:02d}",
            "location": rng.choice(CITIES),
            "work_mode_raw": "",
            "experience_raw": "",
            "description": "Kandidat teliti, jujur, disiplin, dan siap bekerja sesuai target perusahaan.",
            "posted_date": "2026-12-10",
            "source_name": "Dataset Sampel Pengembangan KurangApa",
        })
        job_idx += 1

    # 3) 10 out-of-scope non-tech rows
    for non_tech in [
        "Staff Administrasi Gudang",
        "Sales Executive Area Jawa Barat",
        "Akuntan Pajak",
        "Barista & Crew Outlet",
        "HR Generalist",
        "Digital Marketing Copywriter",
        "Kurir Logistik",
        "Customer Service Officer",
        "Purchasing Staff",
        "Graphic Designer Percetakan",
    ]:
        rows.append({
            "job_id": f"SAMPLE-{job_idx:04d}",
            "title": non_tech,
            "company": f"Perusahaan Sampel {(job_idx % 10) + 1:02d}",
            "location": rng.choice(CITIES),
            "work_mode_raw": "On-site",
            "experience_raw": "1-2 tahun",
            "description": "Menangani operasional harian sesuai SOP perusahaan.",
            "posted_date": "2026-12-12",
            "source_name": "Dataset Sampel Pengembangan KurangApa",
        })
        job_idx += 1

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    fieldnames = [
        "job_id",
        "title",
        "company",
        "location",
        "work_mode_raw",
        "experience_raw",
        "description",
        "posted_date",
        "source_name",
    ]
    with OUT_PATH.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)

    print(f"Wrote {len(rows)} rows to {OUT_PATH}")


if __name__ == "__main__":
    main()
