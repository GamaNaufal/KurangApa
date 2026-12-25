import type {
  PlannedSkillItem,
  SavedAnalysis,
  SkillDefinition,
} from "@/lib/types";

const MATERIALS_READ_KEY = "kurangapa:materials-read:v1";

function canUseStorage(): boolean {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
}

export function loadCompletedMaterials(): Record<string, boolean> {
  if (!canUseStorage()) return {};
  try {
    const raw = window.localStorage.getItem(MATERIALS_READ_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return {};
    const result: Record<string, boolean> = {};
    for (const [key, val] of Object.entries(
      parsed as Record<string, unknown>
    )) {
      if (val === true) result[key] = true;
    }
    return result;
  } catch {
    return {};
  }
}

export function saveCompletedMaterial(
  skillId: string,
  completed: boolean
): Record<string, boolean> {
  const current = loadCompletedMaterials();
  const next = { ...current };
  if (completed) {
    next[skillId] = true;
  } else {
    delete next[skillId];
  }
  if (canUseStorage()) {
    try {
      window.localStorage.setItem(MATERIALS_READ_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors silently.
    }
  }
  return next;
}

export function resolveAnalysisPlanSkills(
  item: SavedAnalysis,
  skillIdByLowerName: Map<string, SkillDefinition>
): PlannedSkillItem[] {
  if (item.plannedSkills && item.plannedSkills.length > 0) {
    return [...item.plannedSkills].sort((a, b) => a.stage - b.stage);
  }
  const matched: PlannedSkillItem[] = [];
  for (const rawName of item.topMissingSkillNames) {
    const found = skillIdByLowerName.get(rawName.trim().toLowerCase());
    if (found) {
      matched.push({ skillId: found.id, skillName: found.name, stage: 1 });
    }
  }
  return matched;
}

export function buildAnalyzerRecheckHref(
  item: SavedAnalysis,
  additionalSkillIds: string[] = []
): string {
  const mergedSkills = Array.from(
    new Set([...item.userSkills, ...additionalSkillIds])
  ).sort();
  const params = new URLSearchParams({
    role: item.roleSlug,
    level: item.experienceLevel,
    source: item.inputSource,
    savedScore: String(item.matchScore),
    savedVersion: item.snapshotVersionTag,
  });
  if (mergedSkills.length > 0) {
    params.set("skills", mergedSkills.join(","));
  }
  return `/analyzer?${params.toString()}`;
}
