const VALID_CATEGORIES = new Set([
  "language",
  "framework",
  "database",
  "data_tool",
  "design_tool",
  "cloud_devops",
  "testing",
  "product_method",
  "soft_skill",
]);

const VALID_LEVELS = new Set(["all", "entry", "junior", "mid", "senior"]);
const VALID_WORK_MODES = new Set(["remote", "hybrid", "onsite", "unspecified"]);
const VALID_LANGUAGES = new Set(["id", "en"]);
const VALID_RESOURCE_LEVELS = new Set(["beginner", "intermediate"]);

function assertUnitRange(value, label) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 1) {
    throw new Error(`Invalid ${label}: expected number in [0, 1], got ${value}`);
  }
}

/**
 * Transform a MarketSnapshotBundle JSON object into normalized snake_case rows
 * matching supabase/migrations/0001_initial_schema.sql.
 *
 * @param {Record<string, any>} bundle
 * @param {{ isActive?: boolean }} [options]
 */
export function buildSeedPayload(bundle, options = {}) {
  const isActive = options.isActive ?? true;

  if (!bundle || typeof bundle !== "object") {
    throw new Error("Snapshot bundle must be an object");
  }
  const { metadata, roles, skills, cohorts, learningResources } = bundle;
  if (!metadata || !Array.isArray(roles) || !Array.isArray(skills) || !cohorts) {
    throw new Error("Snapshot bundle missing required metadata, roles, skills, or cohorts");
  }

  const snapshot = {
    version_tag: String(metadata.versionTag),
    source_name: String(metadata.sourceName),
    snapshot_date: String(metadata.snapshotDate),
    raw_job_count: Number(metadata.rawJobCount),
    role_filtered_dropped_count: Number(metadata.roleFilteredDroppedCount ?? 0),
    duplicate_dropped_count: Number(metadata.duplicateDroppedCount ?? 0),
    zero_skill_dropped_count: Number(metadata.zeroSkillDroppedCount ?? 0),
    clean_job_count: Number(metadata.cleanJobCount),
    is_sample: Boolean(metadata.isSample),
    is_active: Boolean(isActive),
    notes: String(metadata.notes ?? ""),
  };

  if (!snapshot.version_tag || !snapshot.source_name || !snapshot.snapshot_date) {
    throw new Error("Snapshot metadata missing versionTag, sourceName, or snapshotDate");
  }

  const roleRows = roles.map((r) => ({
    slug: String(r.slug),
    name: String(r.name),
    short_description: String(r.shortDescription),
    display_order: Number(r.displayOrder),
  }));
  const roleSlugs = new Set(roleRows.map((r) => r.slug));

  const skillRows = skills.map((s) => {
    if (!VALID_CATEGORIES.has(s.category)) {
      throw new Error(`Invalid skill category "${s.category}" for skill "${s.id}"`);
    }
    return {
      id: String(s.id),
      name: String(s.name),
      category: s.category,
      aliases: Array.isArray(s.aliases) ? s.aliases.map(String) : [],
      match_pattern: s.matchPattern ? String(s.matchPattern) : null,
      is_foundational: Boolean(s.isFoundational),
    };
  });
  const skillIds = new Set(skillRows.map((s) => s.id));

  const resourceRows = [];
  if (learningResources && typeof learningResources === "object") {
    for (const [skillIdKey, items] of Object.entries(learningResources)) {
      if (!Array.isArray(items)) continue;
      for (const item of items) {
        const skillId = String(item.skillId ?? skillIdKey);
        if (!skillIds.has(skillId)) {
          throw new Error(`Learning resource "${item.id}" references unknown skill "${skillId}"`);
        }
        if (!VALID_LANGUAGES.has(item.language)) {
          throw new Error(`Invalid language "${item.language}" on resource "${item.id}"`);
        }
        if (!VALID_RESOURCE_LEVELS.has(item.level)) {
          throw new Error(`Invalid level "${item.level}" on resource "${item.id}"`);
        }
        if (!item.isFree) {
          throw new Error(`Learning resource "${item.id}" must be free (isFree=true)`);
        }
        if (typeof item.url !== "string" || !/^https?:\/\//.test(item.url)) {
          throw new Error(`Learning resource "${item.id}" has invalid URL "${item.url}"`);
        }
        if (!Number.isInteger(item.estimatedHours) || item.estimatedHours <= 0) {
          throw new Error(`Learning resource "${item.id}" has invalid estimatedHours`);
        }

        resourceRows.push({
          id: String(item.id),
          skill_id: skillId,
          title: String(item.title),
          provider: String(item.provider),
          url: item.url,
          language: item.language,
          estimated_hours: item.estimatedHours,
          level: item.level,
          is_free: true,
          display_order: Number(item.displayOrder ?? 1),
        });
      }
    }
  }

  const metricRows = [];
  const workModeRows = [];

  for (const [cohortKey, cohort] of Object.entries(cohorts)) {
    const rawRole = cohort.roleSlug;
    const roleSlug = rawRole === "all" || rawRole === null ? null : String(rawRole);
    if (roleSlug !== null && !roleSlugs.has(roleSlug)) {
      throw new Error(`Cohort "${cohortKey}" references unknown role "${roleSlug}"`);
    }
    if (!VALID_LEVELS.has(cohort.experienceLevel)) {
      throw new Error(`Cohort "${cohortKey}" has invalid experienceLevel "${cohort.experienceLevel}"`);
    }

    for (const m of cohort.metrics ?? []) {
      const skillId = String(m.skillId);
      if (!skillIds.has(skillId)) {
        throw new Error(`Metric in "${cohortKey}" references unknown skill "${skillId}"`);
      }
      if (m.postingCount <= 0 || m.cohortTotal <= 0 || m.postingCount > m.cohortTotal) {
        throw new Error(`Invalid counts in "${cohortKey}" for skill "${skillId}"`);
      }
      assertUnitRange(m.demandRate, `demandRate (${cohortKey}/${skillId})`);
      assertUnitRange(m.tfidfNorm, `tfidfNorm (${cohortKey}/${skillId})`);
      assertUnitRange(m.importanceScore, `importanceScore (${cohortKey}/${skillId})`);

      metricRows.push({
        role_slug: roleSlug,
        experience_level: cohort.experienceLevel,
        skill_id: skillId,
        posting_count: Number(m.postingCount),
        cohort_total: Number(m.cohortTotal),
        demand_rate: Number(m.demandRate),
        tfidf_weight: Number(m.tfidfWeight),
        tfidf_norm: Number(m.tfidfNorm),
        importance_score: Number(m.importanceScore),
      });
    }

    for (const w of cohort.workModes ?? []) {
      if (!VALID_WORK_MODES.has(w.workMode)) {
        throw new Error(`Invalid workMode "${w.workMode}" in cohort "${cohortKey}"`);
      }
      if (w.postingCount < 0) {
        throw new Error(`Negative workMode count in cohort "${cohortKey}"`);
      }
      assertUnitRange(w.shareRate, `shareRate (${cohortKey}/${w.workMode})`);

      workModeRows.push({
        role_slug: roleSlug,
        experience_level: cohort.experienceLevel,
        work_mode: w.workMode,
        posting_count: Number(w.postingCount),
        share_rate: Number(w.shareRate),
      });
    }
  }

  return {
    snapshot,
    roles: roleRows,
    skills: skillRows,
    learningResources: resourceRows,
    roleSkillMetrics: metricRows,
    roleWorkModeStats: workModeRows,
  };
}
