import type {
  AnalyzeInput,
  MissingSkillItem,
  PriorityStage,
  SkillGapResult,
  SkillMetric,
} from "@/lib/types";

export const DEMAND_WEIGHT = 0.65;
export const TFIDF_WEIGHT_FACTOR = 0.35;
export const BENCHMARK_MIN_DEMAND = 0.08;
export const BENCHMARK_MAX_SKILLS = 20;
export const BENCHMARK_SMALL_COHORT_TRIGGER = 5;
export const BENCHMARK_SMALL_COHORT_MAX = 10;
export const LOW_SAMPLE_THRESHOLD = 10;

function round6(value: number): number {
  return Math.round(value * 1_000_000) / 1_000_000;
}

function compareMetricDesc(a: SkillMetric, b: SkillMetric): number {
  if (b.importanceScore !== a.importanceScore) {
    return b.importanceScore - a.importanceScore;
  }
  if (b.demandRate !== a.demandRate) {
    return b.demandRate - a.demandRate;
  }
  return a.skillId.localeCompare(b.skillId);
}

function comparePriorityDesc(
  a: { priorityScore: number; demandRate: number; skillId: string },
  b: { priorityScore: number; demandRate: number; skillId: string }
): number {
  if (b.priorityScore !== a.priorityScore) {
    return b.priorityScore - a.priorityScore;
  }
  if (b.demandRate !== a.demandRate) {
    return b.demandRate - a.demandRate;
  }
  return a.skillId.localeCompare(b.skillId);
}

export function selectBenchmarkSkills(metrics: SkillMetric[]): {
  skills: SkillMetric[];
  usedSmallCohortFallback: boolean;
} {
  const filtered = metrics
    .filter((m) => m.demandRate >= BENCHMARK_MIN_DEMAND)
    .sort(compareMetricDesc);

  if (filtered.length >= BENCHMARK_SMALL_COHORT_TRIGGER) {
    return {
      skills: filtered.slice(0, BENCHMARK_MAX_SKILLS),
      usedSmallCohortFallback: false,
    };
  }

  const fallback = metrics
    .filter((m) => m.postingCount > 0)
    .sort(compareMetricDesc)
    .slice(0, BENCHMARK_SMALL_COHORT_MAX);

  return {
    skills: fallback,
    usedSmallCohortFallback: true,
  };
}

function buildPriorityReason(metric: SkillMetric, stage: PriorityStage): string {
  const pct = Math.round(metric.demandRate * 100);
  if (stage === 1) {
    if (metric.demandRate >= 0.4) {
      return `Muncul di ${pct}% lowongan posisi ini dan menjadi syarat utama.`;
    }
    return `Skill dasar yang membantu memahami skill lain (${pct}% lowongan).`;
  }
  if (stage === 2) {
    return `Diminta di ${pct}% lowongan dan membantu profilmu menonjol.`;
  }
  return `Nilai tambah yang muncul di ${pct}% lowongan posisi ini.`;
}

export function analyzeSkillGap(input: AnalyzeInput): SkillGapResult {
  const { benchmark, userSkillIds, snapshotVersionTag } = input;
  const userSet = new Set(userSkillIds);
  const totalImportance = benchmark.skills.reduce(
    (acc, m) => acc + m.importanceScore,
    0
  );

  const matchedSkills = benchmark.skills.filter((m) => userSet.has(m.skillId));
  const missingRaw = benchmark.skills.filter((m) => !userSet.has(m.skillId));
  const matchedImportance = matchedSkills.reduce(
    (acc, m) => acc + m.importanceScore,
    0
  );

  const matchScore =
    totalImportance > 0 ? Math.round((matchedImportance / totalImportance) * 100) : 0;

  const scoredMissing = missingRaw
    .map((m) => ({
      ...m,
      priorityScore: round6(m.importanceScore * (m.isFoundational ? 1.15 : 1.0)),
    }))
    .sort(comparePriorityDesc);

  const stage1Base = scoredMissing.filter((m) => m.demandRate >= 0.4);
  const stage1Ids = new Set(stage1Base.map((m) => m.skillId));
  const stage1 = [...stage1Base];

  if (stage1.length < 3) {
    for (const item of scoredMissing) {
      if (stage1.length >= 3) break;
      if (!stage1Ids.has(item.skillId) && item.isFoundational) {
        stage1.push(item);
        stage1Ids.add(item.skillId);
      }
    }
  }
  if (stage1.length < 3) {
    for (const item of scoredMissing) {
      if (stage1.length >= 3) break;
      if (!stage1Ids.has(item.skillId)) {
        stage1.push(item);
        stage1Ids.add(item.skillId);
      }
    }
  }

  const remaining = scoredMissing.filter((m) => !stage1Ids.has(m.skillId));
  const stage2 = remaining.filter((m) => m.demandRate >= 0.2).slice(0, 5);
  const stage2Ids = new Set(stage2.map((m) => m.skillId));
  const stage3 = remaining.filter((m) => !stage2Ids.has(m.skillId));

  const formatStage = (
    items: typeof scoredMissing,
    stage: PriorityStage
  ): MissingSkillItem[] =>
    [...items].sort(comparePriorityDesc).map((m) => ({
      ...m,
      stage,
      reason: buildPriorityReason(m, stage),
    }));

  const s1 = formatStage(stage1, 1);
  const s2 = formatStage(stage2, 2);
  const s3 = formatStage(stage3, 3);

  return {
    roleSlug: benchmark.roleSlug,
    experienceLevel: benchmark.experienceLevel,
    snapshotVersionTag,
    cohortTotal: benchmark.cohortTotal,
    isLowSample: benchmark.isLowSample,
    usedSmallCohortFallback: benchmark.usedSmallCohortFallback,
    matchScore,
    matchedCount: matchedSkills.length,
    benchmarkCount: benchmark.skills.length,
    totalBenchmarkImportance: round6(totalImportance),
    matchedImportance: round6(matchedImportance),
    matchedSkills,
    missingSkills: [...s1, ...s2, ...s3],
    stages: {
      1: s1,
      2: s2,
      3: s3,
    },
  };
}

export function simulateProjectedScore(
  result: SkillGapResult,
  completedSkillIds: string[]
): number {
  if (result.totalBenchmarkImportance <= 0) return 0;
  const doneSet = new Set(completedSkillIds);
  const bonus = result.missingSkills
    .filter((m) => doneSet.has(m.skillId))
    .reduce((acc, m) => acc + m.importanceScore, 0);
  return Math.min(
    100,
    Math.round(((result.matchedImportance + bonus) / result.totalBenchmarkImportance) * 100)
  );
}
