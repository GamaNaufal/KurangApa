import rawSnapshot from "@/data/market-snapshot.json";
import { LOW_SAMPLE_THRESHOLD, selectBenchmarkSkills } from "@/lib/analyzer";
import type { MarketRepository } from "@/lib/repositories/types";
import type {
  DatasetSnapshotMeta,
  ExperienceComparisonPoint,
  ExperienceLevel,
  LearningResource,
  MarketSnapshotBundle,
  RoleBenchmark,
  RoleSlug,
  RoleSummary,
  SkillCohortMetrics,
  SkillDefinition,
  WorkModeStat,
} from "@/lib/types";

const snapshot = rawSnapshot as unknown as MarketSnapshotBundle;

const SPECIFIC_LEVELS: Exclude<ExperienceLevel, "all">[] = [
  "entry",
  "junior",
  "mid",
  "senior",
];

function cohortKey(role: RoleSlug | "all", level: ExperienceLevel): string {
  return `${role}__${level}`;
}

export class JsonMarketRepository implements MarketRepository {
  async getSnapshotMetadata(): Promise<DatasetSnapshotMeta> {
    return snapshot.metadata;
  }

  async getRoles(): Promise<RoleSummary[]> {
    return [...snapshot.roles].sort((a, b) => a.displayOrder - b.displayOrder);
  }

  async getSkills(): Promise<SkillDefinition[]> {
    return snapshot.skills;
  }

  async getMarketSkillMetrics(
    role: RoleSlug | "all",
    level: ExperienceLevel
  ): Promise<SkillCohortMetrics> {
    const cohort = snapshot.cohorts[cohortKey(role, level)];
    const cohortTotal = cohort?.cohortTotal ?? 0;
    return {
      roleSlug: role,
      experienceLevel: level,
      cohortTotal,
      isLowSample: cohortTotal < LOW_SAMPLE_THRESHOLD,
      metrics: cohort?.metrics ?? [],
    };
  }

  async getRoleBenchmark(
    role: RoleSlug,
    level: ExperienceLevel
  ): Promise<RoleBenchmark> {
    const cohortMetrics = await this.getMarketSkillMetrics(role, level);
    const { skills, usedSmallCohortFallback } = selectBenchmarkSkills(
      cohortMetrics.metrics
    );
    return {
      roleSlug: role,
      experienceLevel: level,
      cohortTotal: cohortMetrics.cohortTotal,
      isLowSample: cohortMetrics.isLowSample,
      usedSmallCohortFallback,
      skills,
    };
  }

  async getWorkModeStats(
    role: RoleSlug | "all",
    level: ExperienceLevel
  ): Promise<WorkModeStat[]> {
    const cohort = snapshot.cohorts[cohortKey(role, level)];
    if (!cohort) {
      return [
        { workMode: "remote", postingCount: 0, shareRate: 0 },
        { workMode: "hybrid", postingCount: 0, shareRate: 0 },
        { workMode: "onsite", postingCount: 0, shareRate: 0 },
        { workMode: "unspecified", postingCount: 0, shareRate: 0 },
      ];
    }
    return cohort.workModes;
  }

  async getExperienceComparison(
    role: RoleSlug | "all"
  ): Promise<ExperienceComparisonPoint[]> {
    const overall = snapshot.cohorts[cohortKey(role, "all")];
    if (!overall || overall.metrics.length === 0) return [];

    // Pick top 8 skills overall for this role so cross-level comparison stays scannable.
    const topSkills = overall.metrics.slice(0, 8);
    const levelCohorts = SPECIFIC_LEVELS.map((lvl) => ({
      level: lvl,
      cohort: snapshot.cohorts[cohortKey(role, lvl)],
    }));

    return topSkills.map((sk) => ({
      skillId: sk.skillId,
      skillName: sk.skillName,
      category: sk.category,
      levels: levelCohorts.map(({ level, cohort }) => {
        const found = cohort?.metrics.find((m) => m.skillId === sk.skillId);
        return {
          experienceLevel: level,
          cohortTotal: cohort?.cohortTotal ?? 0,
          demandRate: found?.demandRate ?? 0,
          tfidfNorm: found?.tfidfNorm ?? 0,
          importanceScore: found?.importanceScore ?? 0,
        };
      }),
    }));
  }

  async getLearningResources(
    skillIds: string[]
  ): Promise<Record<string, LearningResource[]>> {
    const result: Record<string, LearningResource[]> = {};
    for (const id of skillIds) {
      result[id] = snapshot.learningResources[id] ?? [];
    }
    return result;
  }
}
