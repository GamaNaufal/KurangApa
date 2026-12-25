export type RoleSlug =
  | "data-analyst"
  | "frontend-developer"
  | "backend-developer"
  | "fullstack-developer"
  | "ui-ux-designer"
  | "qa-engineer"
  | "product-manager";

export type ExperienceLevel = "all" | "entry" | "junior" | "mid" | "senior";

export type WorkMode = "remote" | "hybrid" | "onsite" | "unspecified";

export type LearningStatus = "todo" | "in_progress" | "done";

export type SkillCategory =
  | "language"
  | "framework"
  | "database"
  | "data_tool"
  | "design_tool"
  | "cloud_devops"
  | "testing"
  | "product_method"
  | "soft_skill";

export type ResourceLanguage = "id" | "en";

export type ResourceLevel = "beginner" | "intermediate";

export type InputSource = "manual" | "cv";

export type PriorityStage = 1 | 2 | 3;

export interface DatasetSnapshotMeta {
  versionTag: string;
  sourceName: string;
  snapshotDate: string;
  rawJobCount: number;
  roleFilteredDroppedCount: number;
  duplicateDroppedCount: number;
  zeroSkillDroppedCount: number;
  cleanJobCount: number;
  isSample: boolean;
  notes: string;
}

export interface RoleSummary {
  slug: RoleSlug;
  name: string;
  shortDescription: string;
  displayOrder: number;
  jobCount: number;
}

export interface SkillDefinition {
  id: string;
  name: string;
  category: SkillCategory;
  aliases: string[];
  matchPattern?: string;
  isFoundational: boolean;
}

export interface SkillMetric {
  skillId: string;
  skillName: string;
  category: SkillCategory;
  isFoundational: boolean;
  postingCount: number;
  cohortTotal: number;
  demandRate: number;
  tfidfWeight: number;
  tfidfNorm: number;
  importanceScore: number;
}

export interface SkillCohortMetrics {
  roleSlug: RoleSlug | "all";
  experienceLevel: ExperienceLevel;
  cohortTotal: number;
  isLowSample: boolean;
  metrics: SkillMetric[];
}

export interface RoleBenchmark {
  roleSlug: RoleSlug;
  experienceLevel: ExperienceLevel;
  cohortTotal: number;
  isLowSample: boolean;
  usedSmallCohortFallback: boolean;
  skills: SkillMetric[];
}

export interface WorkModeStat {
  workMode: WorkMode;
  postingCount: number;
  shareRate: number;
}

export interface ExperienceLevelSkillValue {
  experienceLevel: Exclude<ExperienceLevel, "all">;
  cohortTotal: number;
  demandRate: number;
  tfidfNorm: number;
  importanceScore: number;
}

export interface ExperienceComparisonPoint {
  skillId: string;
  skillName: string;
  category: SkillCategory;
  levels: ExperienceLevelSkillValue[];
}

export interface LearningResource {
  id: string;
  skillId: string;
  title: string;
  provider: string;
  url: string;
  language: ResourceLanguage;
  estimatedHours: number;
  level: ResourceLevel;
  isFree: boolean;
  displayOrder: number;
}

export interface SkillExtractionResult {
  skillIds: string[];
  matchedTerms: Record<string, string[]>;
}

export interface MissingSkillItem {
  skillId: string;
  skillName: string;
  category: SkillCategory;
  isFoundational: boolean;
  postingCount: number;
  cohortTotal: number;
  demandRate: number;
  tfidfWeight: number;
  tfidfNorm: number;
  importanceScore: number;
  priorityScore: number;
  stage: PriorityStage;
  reason: string;
}

export interface SkillGapResult {
  roleSlug: RoleSlug;
  experienceLevel: ExperienceLevel;
  snapshotVersionTag: string;
  cohortTotal: number;
  isLowSample: boolean;
  usedSmallCohortFallback: boolean;
  matchScore: number;
  matchedCount: number;
  benchmarkCount: number;
  totalBenchmarkImportance: number;
  matchedImportance: number;
  matchedSkills: SkillMetric[];
  missingSkills: MissingSkillItem[];
  stages: Record<PriorityStage, MissingSkillItem[]>;
}

export interface PlannedSkillItem {
  skillId: string;
  skillName: string;
  stage: PriorityStage;
}

export interface SavedAnalysis {
  id: string;
  snapshotVersionTag: string;
  roleSlug: RoleSlug;
  experienceLevel: ExperienceLevel;
  inputSource: InputSource;
  userSkills: string[];
  matchScore: number;
  topMissingSkillNames: string[];
  plannedSkills?: PlannedSkillItem[];
  createdAt: string;
}

export interface SaveAnalysisInput {
  id?: string;
  snapshotVersionTag: string;
  roleSlug: RoleSlug;
  experienceLevel: ExperienceLevel;
  inputSource: InputSource;
  userSkills: string[];
  matchScore: number;
  topMissingSkillNames: string[];
  plannedSkills?: PlannedSkillItem[];
}

export interface MarketSnapshotBundle {
  metadata: DatasetSnapshotMeta;
  roles: RoleSummary[];
  skills: SkillDefinition[];
  cohorts: Record<string, {
    roleSlug: RoleSlug | "all";
    experienceLevel: ExperienceLevel;
    cohortTotal: number;
    metrics: SkillMetric[];
    workModes: WorkModeStat[];
  }>;
  learningResources: Record<string, LearningResource[]>;
}

export interface AnalyzeInput {
  benchmark: RoleBenchmark;
  userSkillIds: string[];
  snapshotVersionTag: string;
}
