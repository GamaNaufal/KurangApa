import type { ProgressRepository } from "@/lib/repositories/types";
import type {
  LearningStatus,
  SaveAnalysisInput,
  SavedAnalysis,
} from "@/lib/types";

const ANALYSES_KEY = "kurangapa:saved-analyses:v1";
const PROGRESS_KEY = "kurangapa:learning-progress:v1";

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readJson<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors silently in guest mode.
  }
}

function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `ka-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

export class LocalProgressRepository implements ProgressRepository {
  async listSavedAnalyses(): Promise<SavedAnalysis[]> {
    const list = readJson<SavedAnalysis[]>(ANALYSES_KEY, []);
    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async saveAnalysis(input: SaveAnalysisInput): Promise<SavedAnalysis> {
    const plannedSkills =
      input.plannedSkills && input.plannedSkills.length > 0
        ? input.plannedSkills
        : undefined;
    const entry: SavedAnalysis = {
      id: input.id ?? generateId(),
      snapshotVersionTag: input.snapshotVersionTag,
      roleSlug: input.roleSlug,
      experienceLevel: input.experienceLevel,
      inputSource: input.inputSource,
      userSkills: Array.from(new Set(input.userSkills)).sort(),
      matchScore: input.matchScore,
      topMissingSkillNames: (
        plannedSkills
          ? plannedSkills.map((p) => p.skillName)
          : input.topMissingSkillNames
      ).slice(0, 3),
      ...(plannedSkills ? { plannedSkills } : {}),
      createdAt: new Date().toISOString(),
    };
    const existing = await this.listSavedAnalyses();
    const next = [entry, ...existing.filter((item) => item.id !== entry.id)].slice(0, 50);
    writeJson(ANALYSES_KEY, next);
    return entry;
  }

  async deleteAnalysis(id: string): Promise<void> {
    const existing = await this.listSavedAnalyses();
    writeJson(
      ANALYSES_KEY,
      existing.filter((item) => item.id !== id)
    );
  }

  async getLearningProgress(): Promise<Record<string, LearningStatus>> {
    return readJson<Record<string, LearningStatus>>(PROGRESS_KEY, {});
  }

  async setSkillProgress(skillId: string, status: LearningStatus): Promise<void> {
    const current = await this.getLearningProgress();
    const next = { ...current, [skillId]: status };
    writeJson(PROGRESS_KEY, next);
  }

  clearAll(): void {
    if (!canUseStorage()) return;
    try {
      window.localStorage.removeItem(ANALYSES_KEY);
      window.localStorage.removeItem(PROGRESS_KEY);
    } catch {
      // Ignore storage errors silently in guest mode.
    }
  }
}
