import fs from "node:fs";
import path from "node:path";
import { analyzeSkillGap, simulateProjectedScore } from "@/lib/analyzer";
import { JsonMarketRepository } from "@/lib/repositories/json-market-repo";
import { extractSkillsFromText } from "@/lib/skill-extractor";
import type { ExperienceLevel, RoleSlug } from "@/lib/types";

interface ParityFixture {
  name: string;
  roleSlug: RoleSlug;
  experienceLevel: ExperienceLevel;
  cvText: string;
  expectedSkillIds: string[];
  expectedBenchmarkIds: string[];
  expectedUsedSmallCohortFallback: boolean;
  expectedMatchScore: number;
  expectedMissingOrder: Array<{ skillId: string; stage: 1 | 2 | 3 }>;
}

const fixturesPath = path.resolve(
  __dirname,
  "../../data/processed/parity-fixtures.json"
);
const fixtures: ParityFixture[] = JSON.parse(
  fs.readFileSync(fixturesPath, "utf-8")
);

describe("Python <-> TypeScript parity fixtures", () => {
  const repo = new JsonMarketRepository();

  for (const fx of fixtures) {
    test(`matches Python pipeline exactly for fixture: ${fx.name}`, async () => {
      const skills = await repo.getSkills();
      const meta = await repo.getSnapshotMetadata();
      const extracted = extractSkillsFromText(fx.cvText, skills);
      expect(extracted.skillIds).toEqual(fx.expectedSkillIds);

      const benchmark = await repo.getRoleBenchmark(
        fx.roleSlug,
        fx.experienceLevel
      );
      expect(benchmark.usedSmallCohortFallback).toBe(
        fx.expectedUsedSmallCohortFallback
      );
      expect(benchmark.skills.map((s) => s.skillId)).toEqual(
        fx.expectedBenchmarkIds
      );

      const result = analyzeSkillGap({
        benchmark,
        userSkillIds: extracted.skillIds,
        snapshotVersionTag: meta.versionTag,
      });
      expect(result.matchScore).toBe(fx.expectedMatchScore);
      expect(
        result.missingSkills.map((m) => ({
          skillId: m.skillId,
          stage: m.stage,
        }))
      ).toEqual(fx.expectedMissingOrder);

      // Verify zero rank inversion across stages
      const stages = result.missingSkills.map((m) => m.stage);
      expect(stages).toEqual([...stages].sort((a, b) => a - b));
    });
  }
});

describe("skill-extractor edge cases", () => {
  const repo = new JsonMarketRepository();

  test("detects C++, C#, .NET, React.js, Postgres without Go/R/React false positives", async () => {
    const skills = await repo.getSkills();
    const res = extractSkillsFromText(
      "Good communication, goal-oriented, reacts quickly. Knows C++, C#, .NET, React.js, Postgres, NodeJS.",
      skills
    );
    expect(res.skillIds).toContain("cpp");
    expect(res.skillIds).toContain("csharp");
    expect(res.skillIds).toContain("dotnet");
    expect(res.skillIds).toContain("react");
    expect(res.skillIds).toContain("postgresql");
    expect(res.skillIds).toContain("nodejs");
    expect(res.skillIds).not.toContain("go");
    expect(res.skillIds).not.toContain("r-lang");
  });

  test("returns empty for blank input", async () => {
    const skills = await repo.getSkills();
    expect(extractSkillsFromText("   ", skills).skillIds).toEqual([]);
  });
});

describe("analyzer scoring and simulation", () => {
  const repo = new JsonMarketRepository();

  test("returns 100% when all benchmark skills are satisfied and simulates incremental lift", async () => {
    const meta = await repo.getSnapshotMetadata();
    const bench = await repo.getRoleBenchmark("data-analyst", "entry");
    const full = analyzeSkillGap({
      benchmark: bench,
      userSkillIds: bench.skills.map((s) => s.skillId),
      snapshotVersionTag: meta.versionTag,
    });
    expect(full.matchScore).toBe(100);
    expect(full.missingSkills).toHaveLength(0);

    const partial = analyzeSkillGap({
      benchmark: bench,
      userSkillIds: [],
      snapshotVersionTag: meta.versionTag,
    });
    expect(partial.matchScore).toBe(0);
    const firstTwo = partial.missingSkills.slice(0, 2).map((m) => m.skillId);
    const projected = simulateProjectedScore(partial, firstTwo);
    expect(projected).toBeGreaterThan(partial.matchScore);
    expect(projected).toBeLessThanOrEqual(100);
  });

  test("marks cohorts with fewer than 10 postings as low sample", async () => {
    const metrics = await repo.getMarketSkillMetrics("ui-ux-designer", "entry");
    expect(metrics.cohortTotal).toBeLessThan(10);
    expect(metrics.isLowSample).toBe(true);
  });

  test("supports role = all across global metrics, work mode stats, and experience comparison", async () => {
    const allMetrics = await repo.getMarketSkillMetrics("all", "all");
    expect(allMetrics.cohortTotal).toBeGreaterThan(300);
    expect(allMetrics.metrics.length).toBeGreaterThan(20);

    const wm = await repo.getWorkModeStats("all", "all");
    expect(wm).toHaveLength(4);
    const sum = wm.reduce((acc, w) => acc + w.shareRate, 0);
    expect(Math.abs(sum - 1)).toBeLessThan(0.0001);

    const exp = await repo.getExperienceComparison("all");
    expect(exp.length).toBeGreaterThan(0);
    expect(exp[0].levels).toHaveLength(4);
  });
});
