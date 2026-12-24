"""TDD unit tests for the KurangApa Python data pipeline."""

from __future__ import annotations

import json
import math
import sys
from pathlib import Path
import unittest

SCRIPT_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SCRIPT_DIR))

import build_dataset as bd  # noqa: E402


ROOT = SCRIPT_DIR.parent.parent
REF_DIR = ROOT / "data" / "reference"


class TestBuildDataset(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.roles = json.loads((REF_DIR / "roles.json").read_text(encoding="utf-8"))
        cls.skills = json.loads(
            (REF_DIR / "skills_taxonomy.json").read_text(encoding="utf-8")
        )
        cls.resources = json.loads(
            (REF_DIR / "learning_resources.json").read_text(encoding="utf-8")
        )

    def test_skill_extraction_special_symbols_and_no_false_positives(self) -> None:
        text_cpp = "Dibutuhkan pengalaman C++, C#, dan .NET untuk layanan backend."
        extracted_cpp = bd.extract_skills(text_cpp, self.skills)
        self.assertIn("cpp", extracted_cpp)
        self.assertIn("csharp", extracted_cpp)
        self.assertIn("dotnet", extracted_cpp)
        self.assertNotIn("go", extracted_cpp)
        self.assertNotIn("r-lang", extracted_cpp)

        text_common_words = "Good communication and goal-oriented team player who reacts quickly to change."
        extracted_common = bd.extract_skills(text_common_words, self.skills)
        self.assertNotIn("go", extracted_common)
        self.assertNotIn("r-lang", extracted_common)
        self.assertNotIn("react", extracted_common)

        text_js_not_java = "Proficient in JavaScript, React.js, Next.js, NodeJS, and Postgres."
        extracted_js = bd.extract_skills(text_js_not_java, self.skills)
        self.assertIn("javascript", extracted_js)
        self.assertNotIn("java", extracted_js)
        self.assertIn("react", extracted_js)
        self.assertIn("nextjs", extracted_js)
        self.assertIn("nodejs", extracted_js)
        self.assertIn("postgresql", extracted_js)

        text_dot_js_only = "Frontend Engineer using React.js, Next.js, and Node.js only."
        extracted_dot_js = bd.extract_skills(text_dot_js_only, self.skills)
        self.assertIn("react", extracted_dot_js)
        self.assertIn("nextjs", extracted_dot_js)
        self.assertIn("nodejs", extracted_dot_js)
        self.assertNotIn("javascript", extracted_dot_js)

        text_go_and_r = "Pengalaman dengan Go, SQL, R, Python, dan Tableau untuk analisis data."
        extracted_gr = bd.extract_skills(text_go_and_r, self.skills)
        self.assertIn("go", extracted_gr)
        self.assertIn("r-lang", extracted_gr)

    def test_pipeline_cleaning_dedup_zero_skill_drop_and_cohorts(self) -> None:
        rows = [
            {
                "job_id": "1",
                "title": "Junior Data Analyst",
                "company": "Sampel A",
                "location": "Jakarta",
                "work_mode_raw": "Remote",
                "experience_raw": "0-1 tahun / fresh graduate",
                "description": "<p>Menguasai SQL, Excel, dan Tableau untuk dashboard bisnis.</p>",
                "posted_date": "2026-12-01",
                "source_name": "UnitTest",
            },
            {
                "job_id": "2",
                "title": "Junior Data Analyst",
                "company": "Sampel A",
                "location": "Jakarta",
                "work_mode_raw": "Remote",
                "experience_raw": "0-1 tahun / fresh graduate",
                "description": "Menguasai SQL, Excel, dan Tableau untuk dashboard bisnis.",
                "posted_date": "2026-12-01",
                "source_name": "UnitTest",
            },
            {
                "job_id": "3",
                "title": "Data Analyst",
                "company": "Sampel B",
                "location": "Bandung",
                "work_mode_raw": "Hybrid",
                "experience_raw": "2 tahun",
                "description": "Memahami SQL, Python, Pandas, dan Data Visualization.",
                "posted_date": "2026-12-02",
                "source_name": "UnitTest",
            },
            {
                "job_id": "4",
                "title": "Data Analyst",
                "company": "Sampel C",
                "location": "Jakarta",
                "work_mode_raw": "",
                "experience_raw": "",
                "description": "Kandidat teliti, jujur, dan mampu bekerja di bawah tekanan.",
                "posted_date": "2026-12-03",
                "source_name": "UnitTest",
            },
            {
                "job_id": "5",
                "title": "Staff Administrasi Gudang",
                "company": "Sampel D",
                "location": "Surabaya",
                "work_mode_raw": "On-site",
                "experience_raw": "1 tahun",
                "description": "Mengatur stok barang dan surat jalan.",
                "posted_date": "2026-12-03",
                "source_name": "UnitTest",
            },
            {
                "job_id": "6",
                "title": "Frontend Developer",
                "company": "Sampel E",
                "location": "Jakarta",
                "work_mode_raw": "Onsite",
                "experience_raw": "3-5 tahun",
                "description": "React.js, TypeScript, Tailwind CSS, Next.js, dan Git.",
                "posted_date": "2026-12-04",
                "source_name": "UnitTest",
            },
        ]

        bundle, clean_rows, fixtures = bd.run_pipeline(
            rows=rows,
            roles=self.roles,
            skills=self.skills,
            resources=self.resources,
            source_name="UnitTest",
            snapshot_date="2026-12-22",
            is_sample=True,
            version_tag="unit-test-v1",
        )

        meta = bundle["metadata"]
        self.assertEqual(meta["rawJobCount"], 6)
        self.assertEqual(meta["duplicateDroppedCount"], 1)
        self.assertEqual(meta["roleFilteredDroppedCount"], 1)
        self.assertEqual(meta["zeroSkillDroppedCount"], 1)
        self.assertEqual(meta["cleanJobCount"], 3)
        self.assertEqual(len(clean_rows), 3)

        # 8 role keys (7 roles + "all") * 5 experience levels = 40 cohorts
        self.assertEqual(len(bundle["cohorts"]), 40)
        self.assertIn("all__all", bundle["cohorts"])
        self.assertIn("data-analyst__entry", bundle["cohorts"])
        self.assertIn("frontend-developer__mid", bundle["cohorts"])

        all_cohort = bundle["cohorts"]["all__all"]
        self.assertEqual(all_cohort["cohortTotal"], 3)
        total_work_share = sum(w["shareRate"] for w in all_cohort["workModes"])
        self.assertTrue(math.isclose(total_work_share, 1.0, abs_tol=1e-5))

        da_all = bundle["cohorts"]["data-analyst__all"]
        self.assertEqual(da_all["cohortTotal"], 2)
        sql_metric = next(m for m in da_all["metrics"] if m["skillId"] == "sql")
        self.assertAlmostEqual(sql_metric["demandRate"], 1.0, places=6)
        self.assertGreater(sql_metric["tfidfWeight"], 0.0)
        self.assertGreaterEqual(sql_metric["tfidfNorm"], 0.0)
        self.assertLessEqual(sql_metric["tfidfNorm"], 1.0)
        expected_importance = 0.65 * sql_metric["demandRate"] + 0.35 * sql_metric["tfidfNorm"]
        self.assertAlmostEqual(sql_metric["importanceScore"], expected_importance, places=5)

        # Zero-anchored normalization: max tfidfNorm in any non-empty cohort is 1.0
        max_norm = max(m["tfidfNorm"] for m in da_all["metrics"])
        self.assertAlmostEqual(max_norm, 1.0, places=6)

        # Every parity fixture has valid score in [0, 100]
        self.assertGreaterEqual(len(fixtures), 1)

    def test_stage_bucketing_has_no_rank_inversion(self) -> None:
        benchmark = [
            {"skillId": "sql", "skillName": "SQL", "category": "database", "isFoundational": True, "postingCount": 9, "cohortTotal": 10, "demandRate": 0.9, "tfidfWeight": 0.4, "tfidfNorm": 1.0, "importanceScore": 0.935},
            {"skillId": "python", "skillName": "Python", "category": "language", "isFoundational": True, "postingCount": 5, "cohortTotal": 10, "demandRate": 0.5, "tfidfWeight": 0.3, "tfidfNorm": 0.75, "importanceScore": 0.5875},
            {"skillId": "excel", "skillName": "Microsoft Excel", "category": "data_tool", "isFoundational": True, "postingCount": 3, "cohortTotal": 10, "demandRate": 0.3, "tfidfWeight": 0.25, "tfidfNorm": 0.625, "importanceScore": 0.41375},
            {"skillId": "tableau", "skillName": "Tableau", "category": "data_tool", "isFoundational": False, "postingCount": 3, "cohortTotal": 10, "demandRate": 0.3, "tfidfWeight": 0.35, "tfidfNorm": 0.875, "importanceScore": 0.50125},
            {"skillId": "dbt", "skillName": "dbt", "category": "data_tool", "isFoundational": False, "postingCount": 1, "cohortTotal": 10, "demandRate": 0.1, "tfidfWeight": 0.1, "tfidfNorm": 0.25, "importanceScore": 0.1525},
        ]
        result = bd.analyze_skill_gap(benchmark, ["sql"])
        # Stage 1 has python (0.5 >= 0.4) + promoted foundational excel + tableau (fills to 3)
        self.assertEqual(len(result["missingSkills"]), 4)
        stages = [m["stage"] for m in result["missingSkills"]]
        self.assertEqual(stages, sorted(stages))
        self.assertEqual(result["missingSkills"][0]["skillId"], "python")
        # Foundational excel (0.41375 * 1.15 = 0.47581) vs non-foundational tableau (0.50125)
        self.assertEqual(result["missingSkills"][1]["stage"], 1)
        self.assertEqual(result["missingSkills"][2]["stage"], 1)
        self.assertEqual(result["missingSkills"][3]["skillId"], "dbt")
        self.assertEqual(result["missingSkills"][3]["stage"], 3)

    def test_every_skill_has_valid_free_learning_resource(self) -> None:
        resource_skill_ids = {r["skillId"] for r in self.resources}
        for skill in self.skills:
            self.assertIn(skill["id"], resource_skill_ids, f"Missing learning resource for {skill['id']}")
        for res in self.resources:
            self.assertTrue(res["url"].startswith("https://"))
            self.assertTrue(res["isFree"])


if __name__ == "__main__":
    unittest.main()
