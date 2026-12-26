import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseDataSourceEnabled } from "@/lib/supabase/config";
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

export function mergeCompletedMaterials(
  local: Record<string, boolean>,
  remote: Record<string, boolean>
): Record<string, boolean> {
  const merged: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(remote)) {
    if (v) merged[k] = true;
  }
  for (const [k, v] of Object.entries(local)) {
    if (v) merged[k] = true;
  }
  return merged;
}

export async function loadSyncedMaterials(
  userId?: string | null
): Promise<Record<string, boolean>> {
  const local = loadCompletedMaterials();
  if (!userId || !isSupabaseDataSourceEnabled()) {
    return local;
  }

  try {
    const supabase = createSupabaseBrowserClient();
    const { data, error } = await supabase
      .from("material_progress")
      .select("skill_id")
      .eq("user_id", userId);
    if (error || !data) {
      return local;
    }

    const remote: Record<string, boolean> = {};
    for (const row of data as Array<{ skill_id: string }>) {
      remote[row.skill_id] = true;
    }
    const merged = mergeCompletedMaterials(local, remote);
    if (canUseStorage()) {
      try {
        window.localStorage.setItem(MATERIALS_READ_KEY, JSON.stringify(merged));
      } catch {
        // Ignore storage errors silently.
      }
    }
    return merged;
  } catch {
    return local;
  }
}

export async function saveSyncedMaterial(
  skillId: string,
  completed: boolean,
  userId?: string | null
): Promise<Record<string, boolean>> {
  const local = saveCompletedMaterial(skillId, completed);
  if (!userId || !isSupabaseDataSourceEnabled()) {
    return local;
  }

  try {
    const supabase = createSupabaseBrowserClient();
    if (completed) {
      await supabase.from("material_progress").upsert(
        {
          user_id: userId,
          skill_id: skillId,
          completed_at: new Date().toISOString(),
        },
        { onConflict: "user_id,skill_id" }
      );
    } else {
      await supabase
        .from("material_progress")
        .delete()
        .eq("user_id", userId)
        .eq("skill_id", skillId);
    }
  } catch {
    // Local copy already persisted; safe even before migration 0004 is applied.
  }

  return local;
}

export async function syncLocalMaterialsToSupabase(
  userId: string
): Promise<number> {
  if (!userId || !isSupabaseDataSourceEnabled()) return 0;
  const local = loadCompletedMaterials();
  const localSkillIds = Object.keys(local).filter((id) => local[id]);
  if (localSkillIds.length === 0) return 0;

  try {
    const supabase = createSupabaseBrowserClient();
    const { data, error: readErr } = await supabase
      .from("material_progress")
      .select("skill_id")
      .eq("user_id", userId);
    if (readErr) return 0;

    const remoteSet = new Set(
      ((data ?? []) as Array<{ skill_id: string }>).map((r) => r.skill_id)
    );
    let synced = 0;
    for (const skillId of localSkillIds) {
      if (remoteSet.has(skillId)) continue;
      const { error: upsertErr } = await supabase
        .from("material_progress")
        .upsert(
          {
            user_id: userId,
            skill_id: skillId,
            completed_at: new Date().toISOString(),
          },
          { onConflict: "user_id,skill_id" }
        );
      if (!upsertErr) synced += 1;
    }
    return synced;
  } catch {
    return 0;
  }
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
