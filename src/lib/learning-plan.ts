import type {
  PlannedSkillItem,
  SavedAnalysis,
  SkillDefinition,
} from "@/lib/types";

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
