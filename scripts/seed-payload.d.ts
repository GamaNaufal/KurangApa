export interface SeedSnapshotRow {
  version_tag: string;
  source_name: string;
  snapshot_date: string;
  raw_job_count: number;
  role_filtered_dropped_count: number;
  duplicate_dropped_count: number;
  zero_skill_dropped_count: number;
  clean_job_count: number;
  is_sample: boolean;
  is_active: boolean;
  notes: string;
}

export interface SeedPayload {
  snapshot: SeedSnapshotRow;
  roles: Array<{
    slug: string;
    name: string;
    short_description: string;
    display_order: number;
  }>;
  skills: Array<{
    id: string;
    name: string;
    category: string;
    aliases: string[];
    match_pattern: string | null;
    is_foundational: boolean;
  }>;
  learningResources: Array<{
    id: string;
    skill_id: string;
    title: string;
    provider: string;
    url: string;
    language: string;
    estimated_hours: number;
    level: string;
    is_free: boolean;
    display_order: number;
  }>;
  roleSkillMetrics: Array<{
    role_slug: string | null;
    experience_level: string;
    skill_id: string;
    posting_count: number;
    cohort_total: number;
    demand_rate: number;
    tfidf_weight: number;
    tfidf_norm: number;
    importance_score: number;
  }>;
  roleWorkModeStats: Array<{
    role_slug: string | null;
    experience_level: string;
    work_mode: string;
    posting_count: number;
    share_rate: number;
  }>;
}

export function buildSeedPayload(
  bundle: unknown,
  options?: { isActive?: boolean }
): SeedPayload;
