import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseDataSourceEnabled } from "@/lib/supabase/config";

export interface SkillVerificationRecord {
  skillId: string;
  bestScore: number;
  correctCount: number;
  totalQuestions: number;
  passed: boolean;
  verifiedAt: string;
}

const VERIFICATIONS_KEY = "kurangapa:skill-verifications:v1";

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readLocalVerifications(): Record<string, SkillVerificationRecord> {
  if (!canUseStorage()) return {};
  try {
    const raw = window.localStorage.getItem(VERIFICATIONS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, SkillVerificationRecord>;
  } catch {
    return {};
  }
}

function writeLocalVerifications(
  map: Record<string, SkillVerificationRecord>
): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(VERIFICATIONS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors silently in guest mode.
  }
}

export function mergeVerificationRecord(
  existing: SkillVerificationRecord | undefined,
  next: SkillVerificationRecord
): SkillVerificationRecord {
  if (!existing) return next;
  const keepBest =
    next.bestScore > existing.bestScore ||
    (next.bestScore === existing.bestScore && next.passed && !existing.passed);
  return {
    skillId: next.skillId,
    bestScore: Math.max(existing.bestScore, next.bestScore),
    correctCount: keepBest ? next.correctCount : existing.correctCount,
    totalQuestions: keepBest ? next.totalQuestions : existing.totalQuestions,
    passed: existing.passed || next.passed,
    verifiedAt: next.passed ? next.verifiedAt : existing.verifiedAt,
  };
}

export async function loadSkillVerifications(
  userId?: string | null
): Promise<Record<string, SkillVerificationRecord>> {
  const local = readLocalVerifications();
  if (!userId || !isSupabaseDataSourceEnabled()) {
    return local;
  }

  try {
    const supabase = createSupabaseBrowserClient();
    const { data, error } = await supabase
      .from("skill_verifications")
      .select(
        "skill_id, best_score, correct_count, total_questions, passed, verified_at"
      )
      .eq("user_id", userId);

    if (error || !data) {
      return local;
    }

    const merged: Record<string, SkillVerificationRecord> = { ...local };
    for (const row of data as Array<{
      skill_id: string;
      best_score: number;
      correct_count: number;
      total_questions: number;
      passed: boolean;
      verified_at: string;
    }>) {
      const remoteRecord: SkillVerificationRecord = {
        skillId: row.skill_id,
        bestScore: Number(row.best_score),
        correctCount: Number(row.correct_count),
        totalQuestions: Number(row.total_questions),
        passed: Boolean(row.passed),
        verifiedAt: row.verified_at,
      };
      merged[row.skill_id] = mergeVerificationRecord(
        merged[row.skill_id],
        remoteRecord
      );
    }
    return merged;
  } catch {
    return local;
  }
}

export async function saveSkillVerification(
  record: SkillVerificationRecord,
  userId?: string | null
): Promise<SkillVerificationRecord> {
  const local = readLocalVerifications();
  const merged = mergeVerificationRecord(local[record.skillId], record);
  local[record.skillId] = merged;
  writeLocalVerifications(local);

  if (userId && isSupabaseDataSourceEnabled()) {
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.from("skill_verifications").upsert(
        {
          user_id: userId,
          skill_id: merged.skillId,
          best_score: merged.bestScore,
          correct_count: merged.correctCount,
          total_questions: merged.totalQuestions,
          passed: merged.passed,
          verified_at: merged.verifiedAt,
        },
        { onConflict: "user_id,skill_id" }
      );
    } catch {
      // Local copy already persisted; safe even before migration 0003 is applied.
    }
  }

  return merged;
}
