import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { LOW_SAMPLE_THRESHOLD, selectBenchmarkSkills } from "@/lib/analyzer";
import type { MarketRepository } from "@/lib/repositories/types";
import { getSupabaseConfig } from "@/lib/supabase/config";
import type {
  DatasetSnapshotMeta,
  ExperienceComparisonPoint,
  ExperienceLevel,
  LearningResource,
  ResourceLanguage,
  ResourceLevel,
  RoleBenchmark,
  RoleSlug,
  RoleSummary,
  SkillCategory,
  SkillCohortMetrics,
  SkillDefinition,
  SkillMetric,
  WorkMode,
  WorkModeStat,
} from "@/lib/types";

const SPECIFIC_LEVELS: Exclude<ExperienceLevel, "all">[] = [
  "entry",
  "junior",
  "mid",
  "senior",
];

const WORK_MODE_ORDER: WorkMode[] = [
  "remote",
  "hybrid",
  "onsite",
  "unspecified",
];

interface SnapshotRow {
  id: string;
  version_tag: string;
  source_name: string;
  snapshot_date: string;
  raw_job_count: number;
  role_filtered_dropped_count: number;
  duplicate_dropped_count: number;
  zero_skill_dropped_count: number;
  clean_job_count: number;
  is_sample: boolean;
  notes: string;
}

interface RoleRow {
  slug: string;
  name: string;
  short_description: string;
  display_order: number;
}

interface SkillRow {
  id: string;
  name: string;
  category: string;
  aliases: unknown;
  match_pattern: string | null;
  is_foundational: boolean;
}

interface JoinedSkillInfo {
  name: string;
  category: string;
  is_foundational: boolean;
}

interface MetricRow {
  role_slug: string | null;
  experience_level: string;
  skill_id: string;
  posting_count: number;
  cohort_total: number;
  demand_rate: number | string;
  tfidf_weight: number | string;
  tfidf_norm: number | string;
  importance_score: number | string;
  skills?: JoinedSkillInfo | JoinedSkillInfo[] | null;
}

interface WorkModeRow {
  role_slug: string | null;
  experience_level: string;
  work_mode: string;
  posting_count: number;
  share_rate: number | string;
}

interface LearningResourceRow {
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
}

function unwrapJoinedSkill(
  joined: JoinedSkillInfo | JoinedSkillInfo[] | null | undefined
): JoinedSkillInfo | null {
  if (!joined) return null;
  return Array.isArray(joined) ? joined[0] ?? null : joined;
}

function compareMetrics(a: SkillMetric, b: SkillMetric): number {
  return (
    b.importanceScore - a.importanceScore ||
    b.demandRate - a.demandRate ||
    a.skillId.localeCompare(b.skillId)
  );
}

function createPublicMarketClient(): SupabaseClient {
  const config = getSupabaseConfig();
  if (!config) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL atau NEXT_PUBLIC_SUPABASE_ANON_KEY belum dikonfigurasi."
    );
  }
  return createClient(config.url, config.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

const SNAPSHOT_CACHE_TTL_MS =
  process.env.NODE_ENV === "production" ? 60_000 : 5_000;

export class SupabaseMarketRepository implements MarketRepository {
  private readonly client: SupabaseClient;
  private readonly snapshotTtlMs: number;
  private activeSnapshotPromise: Promise<{
    id: string;
    metadata: DatasetSnapshotMeta;
  }> | null = null;
  private activeSnapshotExpiresAt = 0;
  private skillLookupCache: Promise<Map<string, SkillDefinition>> | null = null;

  constructor(client?: SupabaseClient, snapshotTtlMs = SNAPSHOT_CACHE_TTL_MS) {
    this.client = client ?? createPublicMarketClient();
    this.snapshotTtlMs = snapshotTtlMs;
  }

  private getActiveSnapshot(): Promise<{
    id: string;
    metadata: DatasetSnapshotMeta;
  }> {
    const now = Date.now();
    if (!this.activeSnapshotPromise || now >= this.activeSnapshotExpiresAt) {
      this.activeSnapshotExpiresAt = now + this.snapshotTtlMs;
      this.activeSnapshotPromise = (async () => {
        const { data, error } = await this.client
          .from("dataset_snapshots")
          .select(
            "id, version_tag, source_name, snapshot_date, raw_job_count, role_filtered_dropped_count, duplicate_dropped_count, zero_skill_dropped_count, clean_job_count, is_sample, notes"
          )
          .eq("is_active", true)
          .single();

        if (error || !data) {
          this.activeSnapshotPromise = null;
          this.activeSnapshotExpiresAt = 0;
          throw new Error(
            `Gagal memuat metadata snapshot aktif dari Supabase: ${error?.message ?? "data kosong"}`
          );
        }

        const row = data as SnapshotRow;
        return {
          id: row.id,
          metadata: {
            versionTag: row.version_tag,
            sourceName: row.source_name,
            snapshotDate: row.snapshot_date,
            rawJobCount: Number(row.raw_job_count),
            roleFilteredDroppedCount: Number(row.role_filtered_dropped_count ?? 0),
            duplicateDroppedCount: Number(row.duplicate_dropped_count ?? 0),
            zeroSkillDroppedCount: Number(row.zero_skill_dropped_count ?? 0),
            cleanJobCount: Number(row.clean_job_count),
            isSample: Boolean(row.is_sample),
            notes: row.notes ?? "",
          },
        };
      })();
    }
    return this.activeSnapshotPromise;
  }

  private getSkillLookup(): Promise<Map<string, SkillDefinition>> {
    if (!this.skillLookupCache) {
      this.skillLookupCache = this.getSkills()
        .then((list) => new Map(list.map((s) => [s.id, s])))
        .catch((err) => {
          this.skillLookupCache = null;
          throw err;
        });
    }
    return this.skillLookupCache;
  }

  async getSnapshotMetadata(): Promise<DatasetSnapshotMeta> {
    const active = await this.getActiveSnapshot();
    return active.metadata;
  }

  async getRoles(): Promise<RoleSummary[]> {
    const active = await this.getActiveSnapshot();
    const [{ data: roleRows, error: roleErr }, { data: wmRows, error: wmErr }] =
      await Promise.all([
        this.client
          .from("roles")
          .select("slug, name, short_description, display_order")
          .order("display_order", { ascending: true }),
        this.client
          .from("role_work_mode_stats")
          .select("role_slug, posting_count")
          .eq("snapshot_id", active.id)
          .eq("experience_level", "all")
          .not("role_slug", "is", null),
      ]);

    if (roleErr || !roleRows) {
      throw new Error(`Gagal memuat daftar profesi: ${roleErr?.message ?? "data kosong"}`);
    }
    if (wmErr) {
      throw new Error(`Gagal memuat jumlah lowongan per profesi: ${wmErr.message}`);
    }

    const countByRole = new Map<string, number>();
    for (const row of (wmRows ?? []) as Array<{
      role_slug: string | null;
      posting_count: number;
    }>) {
      if (!row.role_slug) continue;
      countByRole.set(
        row.role_slug,
        (countByRole.get(row.role_slug) ?? 0) + Number(row.posting_count)
      );
    }

    return (roleRows as RoleRow[]).map((r) => ({
      slug: r.slug as RoleSlug,
      name: r.name,
      shortDescription: r.short_description,
      displayOrder: Number(r.display_order),
      jobCount: countByRole.get(r.slug) ?? 0,
    }));
  }

  async getSkills(): Promise<SkillDefinition[]> {
    const { data, error } = await this.client
      .from("skills")
      .select("id, name, category, aliases, match_pattern, is_foundational")
      .order("id", { ascending: true });

    if (error || !data) {
      throw new Error(`Gagal memuat daftar skill: ${error?.message ?? "data kosong"}`);
    }

    return (data as SkillRow[]).map((s) => ({
      id: s.id,
      name: s.name,
      category: s.category as SkillCategory,
      aliases: Array.isArray(s.aliases) ? s.aliases.map(String) : [],
      ...(s.match_pattern ? { matchPattern: s.match_pattern } : {}),
      isFoundational: Boolean(s.is_foundational),
    }));
  }

  async getMarketSkillMetrics(
    role: RoleSlug | "all",
    level: ExperienceLevel
  ): Promise<SkillCohortMetrics> {
    const active = await this.getActiveSnapshot();
    let query = this.client
      .from("role_skill_metrics")
      .select(
        "role_slug, experience_level, skill_id, posting_count, cohort_total, demand_rate, tfidf_weight, tfidf_norm, importance_score, skills(name, category, is_foundational)"
      )
      .eq("snapshot_id", active.id)
      .eq("experience_level", level);

    query =
      role === "all"
        ? query.is("role_slug", null)
        : query.eq("role_slug", role);

    const { data, error } = await query;
    if (error) {
      throw new Error(`Gagal memuat metrik skill: ${error.message}`);
    }

    const rows = (data ?? []) as MetricRow[];
    let skillLookup: Map<string, SkillDefinition> | null = null;
    if (rows.some((r) => !unwrapJoinedSkill(r.skills))) {
      skillLookup = await this.getSkillLookup();
    }

    const metrics: SkillMetric[] = rows
      .map((r) => {
        const joined = unwrapJoinedSkill(r.skills);
        const fallback = skillLookup?.get(r.skill_id);
        return {
          skillId: r.skill_id,
          skillName: joined?.name ?? fallback?.name ?? r.skill_id,
          category: (joined?.category ?? fallback?.category ?? "soft_skill") as SkillCategory,
          isFoundational: Boolean(
            joined?.is_foundational ?? fallback?.isFoundational ?? false
          ),
          postingCount: Number(r.posting_count),
          cohortTotal: Number(r.cohort_total),
          demandRate: Number(r.demand_rate),
          tfidfWeight: Number(r.tfidf_weight),
          tfidfNorm: Number(r.tfidf_norm),
          importanceScore: Number(r.importance_score),
        };
      })
      .sort(compareMetrics);

    let cohortTotal = metrics[0]?.cohortTotal ?? 0;
    if (metrics.length === 0) {
      const wm = await this.getWorkModeStats(role, level);
      cohortTotal = wm.reduce((acc, item) => acc + item.postingCount, 0);
    }

    return {
      roleSlug: role,
      experienceLevel: level,
      cohortTotal,
      isLowSample: cohortTotal < LOW_SAMPLE_THRESHOLD,
      metrics,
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
    const active = await this.getActiveSnapshot();
    let query = this.client
      .from("role_work_mode_stats")
      .select("role_slug, experience_level, work_mode, posting_count, share_rate")
      .eq("snapshot_id", active.id)
      .eq("experience_level", level);

    query =
      role === "all"
        ? query.is("role_slug", null)
        : query.eq("role_slug", role);

    const { data, error } = await query;
    if (error) {
      throw new Error(`Gagal memuat statistik sistem kerja: ${error.message}`);
    }

    const byMode = new Map<WorkMode, WorkModeStat>();
    for (const row of (data ?? []) as WorkModeRow[]) {
      const mode = row.work_mode as WorkMode;
      byMode.set(mode, {
        workMode: mode,
        postingCount: Number(row.posting_count),
        shareRate: Number(row.share_rate),
      });
    }

    return WORK_MODE_ORDER.map(
      (mode) =>
        byMode.get(mode) ?? {
          workMode: mode,
          postingCount: 0,
          shareRate: 0,
        }
    );
  }

  async getExperienceComparison(
    role: RoleSlug | "all"
  ): Promise<ExperienceComparisonPoint[]> {
    const overall = await this.getMarketSkillMetrics(role, "all");
    if (overall.metrics.length === 0) return [];

    const topSkills = overall.metrics.slice(0, 8);
    const topIds = topSkills.map((s) => s.skillId);
    const active = await this.getActiveSnapshot();

    let metricsQuery = this.client
      .from("role_skill_metrics")
      .select(
        "experience_level, skill_id, cohort_total, demand_rate, tfidf_norm, importance_score"
      )
      .eq("snapshot_id", active.id)
      .in("experience_level", SPECIFIC_LEVELS)
      .in("skill_id", topIds);

    let wmQuery = this.client
      .from("role_work_mode_stats")
      .select("experience_level, posting_count")
      .eq("snapshot_id", active.id)
      .in("experience_level", SPECIFIC_LEVELS);

    if (role === "all") {
      metricsQuery = metricsQuery.is("role_slug", null);
      wmQuery = wmQuery.is("role_slug", null);
    } else {
      metricsQuery = metricsQuery.eq("role_slug", role);
      wmQuery = wmQuery.eq("role_slug", role);
    }

    const [{ data: levelRows, error: levelErr }, { data: wmRows, error: wmErr }] =
      await Promise.all([metricsQuery, wmQuery]);

    if (levelErr) {
      throw new Error(`Gagal memuat perbandingan level: ${levelErr.message}`);
    }
    if (wmErr) {
      throw new Error(`Gagal memuat total kohort per level: ${wmErr.message}`);
    }

    const cohortTotalByLevel = new Map<string, number>();
    for (const row of (wmRows ?? []) as Array<{
      experience_level: string;
      posting_count: number;
    }>) {
      cohortTotalByLevel.set(
        row.experience_level,
        (cohortTotalByLevel.get(row.experience_level) ?? 0) +
          Number(row.posting_count)
      );
    }

    const metricByKey = new Map<
      string,
      {
        cohortTotal: number;
        demandRate: number;
        tfidfNorm: number;
        importanceScore: number;
      }
    >();
    for (const row of (levelRows ?? []) as Array<{
      experience_level: string;
      skill_id: string;
      cohort_total: number;
      demand_rate: number | string;
      tfidf_norm: number | string;
      importance_score: number | string;
    }>) {
      metricByKey.set(`${row.experience_level}__${row.skill_id}`, {
        cohortTotal: Number(row.cohort_total),
        demandRate: Number(row.demand_rate),
        tfidfNorm: Number(row.tfidf_norm),
        importanceScore: Number(row.importance_score),
      });
    }

    return topSkills.map((sk) => ({
      skillId: sk.skillId,
      skillName: sk.skillName,
      category: sk.category,
      levels: SPECIFIC_LEVELS.map((lvl) => {
        const found = metricByKey.get(`${lvl}__${sk.skillId}`);
        return {
          experienceLevel: lvl,
          cohortTotal: found?.cohortTotal ?? cohortTotalByLevel.get(lvl) ?? 0,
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
    const uniqueIds = Array.from(new Set(skillIds.filter(Boolean)));
    const result: Record<string, LearningResource[]> = {};
    for (const id of uniqueIds) {
      result[id] = [];
    }
    if (uniqueIds.length === 0) return result;

    const { data, error } = await this.client
      .from("learning_resources")
      .select(
        "id, skill_id, title, provider, url, language, estimated_hours, level, is_free, display_order"
      )
      .in("skill_id", uniqueIds)
      .order("display_order", { ascending: true });

    if (error) {
      throw new Error(`Gagal memuat referensi belajar: ${error.message}`);
    }

    for (const row of (data ?? []) as LearningResourceRow[]) {
      if (!result[row.skill_id]) result[row.skill_id] = [];
      result[row.skill_id].push({
        id: row.id,
        skillId: row.skill_id,
        title: row.title,
        provider: row.provider,
        url: row.url,
        language: row.language as ResourceLanguage,
        estimatedHours: Number(row.estimated_hours),
        level: row.level as ResourceLevel,
        isFree: Boolean(row.is_free),
        displayOrder: Number(row.display_order),
      });
    }

    return result;
  }
}
