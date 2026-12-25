import type { ProgressRepository } from "@/lib/repositories/types";
import type { LearningStatus, SavedAnalysis } from "@/lib/types";

const STATUS_RANK: Record<LearningStatus, number> = {
  todo: 0,
  in_progress: 1,
  done: 2,
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function ensureUuid(candidate: string): string {
  if (UUID_REGEX.test(candidate)) return candidate;
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return candidate;
}

/**
 * Merge local and remote learning progress using highest-completion precedence:
 * done > in_progress > todo.
 */
export function mergeProgressRecords(
  local: Record<string, LearningStatus>,
  remote: Record<string, LearningStatus>
): Record<string, LearningStatus> {
  const merged: Record<string, LearningStatus> = { ...remote };
  for (const [skillId, localStatus] of Object.entries(local)) {
    const remoteStatus = remote[skillId];
    if (!remoteStatus || STATUS_RANK[localStatus] > STATUS_RANK[remoteStatus]) {
      merged[skillId] = localStatus;
    }
  }
  return merged;
}

export interface SyncResult {
  syncedProgressCount: number;
  syncedAnalysesCount: number;
}

export interface SyncLocalProgressOptions {
  localRepo: ProgressRepository & { clearAll?: () => void };
  remoteRepo: ProgressRepository;
}

/**
 * Idempotently merges guest localStorage progress and saved analyses into an
 * authenticated user's Supabase repository. Local cache is cleared ONLY after
 * both progress and analyses writes succeed without error.
 */
export async function syncLocalProgressToSupabase({
  localRepo,
  remoteRepo,
}: SyncLocalProgressOptions): Promise<SyncResult> {
  const [localProgress, localAnalyses] = await Promise.all([
    localRepo.getLearningProgress(),
    localRepo.listSavedAnalyses(),
  ]);

  const hasLocalProgress = Object.keys(localProgress).length > 0;
  const hasLocalAnalyses = localAnalyses.length > 0;

  if (!hasLocalProgress && !hasLocalAnalyses) {
    return { syncedProgressCount: 0, syncedAnalysesCount: 0 };
  }

  let syncedProgressCount = 0;
  if (hasLocalProgress) {
    const remoteProgress = await remoteRepo.getLearningProgress();
    const merged = mergeProgressRecords(localProgress, remoteProgress);

    for (const [skillId, status] of Object.entries(merged)) {
      if (remoteProgress[skillId] !== status) {
        await remoteRepo.setSkillProgress(skillId, status);
        syncedProgressCount += 1;
      }
    }
  }

  let syncedAnalysesCount = 0;
  if (hasLocalAnalyses) {
    for (const item of localAnalyses) {
      await upsertAnalysis(remoteRepo, item);
      syncedAnalysesCount += 1;
    }
  }

  // Clear local guest cache strictly after both progress and analyses succeeded.
  localRepo.clearAll?.();

  return { syncedProgressCount, syncedAnalysesCount };
}

async function upsertAnalysis(
  remoteRepo: ProgressRepository,
  item: SavedAnalysis
): Promise<void> {
  await remoteRepo.saveAnalysis({
    id: ensureUuid(item.id),
    snapshotVersionTag: item.snapshotVersionTag,
    roleSlug: item.roleSlug,
    experienceLevel: item.experienceLevel,
    inputSource: item.inputSource,
    userSkills: item.userSkills,
    matchScore: item.matchScore,
    topMissingSkillNames: item.topMissingSkillNames,
    ...(item.plannedSkills ? { plannedSkills: item.plannedSkills } : {}),
  });
}
