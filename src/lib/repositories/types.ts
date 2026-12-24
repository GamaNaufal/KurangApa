import type {
  DatasetSnapshotMeta,
  ExperienceComparisonPoint,
  ExperienceLevel,
  LearningResource,
  LearningStatus,
  RoleBenchmark,
  RoleSlug,
  RoleSummary,
  SaveAnalysisInput,
  SavedAnalysis,
  SkillCohortMetrics,
  SkillDefinition,
  WorkModeStat,
} from "@/lib/types";

export interface MarketRepository {
  getSnapshotMetadata(): Promise<DatasetSnapshotMeta>;
  getRoles(): Promise<RoleSummary[]>;
  getSkills(): Promise<SkillDefinition[]>;
  getMarketSkillMetrics(
    role: RoleSlug | "all",
    level: ExperienceLevel
  ): Promise<SkillCohortMetrics>;
  getRoleBenchmark(
    role: RoleSlug,
    level: ExperienceLevel
  ): Promise<RoleBenchmark>;
  getWorkModeStats(
    role: RoleSlug | "all",
    level: ExperienceLevel
  ): Promise<WorkModeStat[]>;
  getExperienceComparison(
    role: RoleSlug | "all"
  ): Promise<ExperienceComparisonPoint[]>;
  getLearningResources(
    skillIds: string[]
  ): Promise<Record<string, LearningResource[]>>;
}

export interface ProgressRepository {
  listSavedAnalyses(): Promise<SavedAnalysis[]>;
  saveAnalysis(input: SaveAnalysisInput): Promise<SavedAnalysis>;
  deleteAnalysis(id: string): Promise<void>;
  getLearningProgress(): Promise<Record<string, LearningStatus>>;
  setSkillProgress(skillId: string, status: LearningStatus): Promise<void>;
}
