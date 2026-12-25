import {
  mergeProgressRecords,
  syncLocalProgressToSupabase,
} from "@/lib/progress-sync";
import type { ProgressRepository } from "@/lib/repositories/types";
import type {
  LearningStatus,
  SaveAnalysisInput,
  SavedAnalysis,
} from "@/lib/types";

function makeMemoryRepo(
  initialAnalyses: SavedAnalysis[] = [],
  initialProgress: Record<string, LearningStatus> = {},
  options?: { failSaveAnalysis?: boolean }
): ProgressRepository & {
  clearAll: () => void;
  cleared: () => boolean;
} {
  let analyses = [...initialAnalyses];
  let progress: Record<string, LearningStatus> = { ...initialProgress };
  let wasCleared = false;

  return {
    async listSavedAnalyses() {
      return [...analyses];
    },
    async saveAnalysis(input: SaveAnalysisInput) {
      if (options?.failSaveAnalysis) {
        throw new Error("Simulated remote write failure");
      }
      const entry: SavedAnalysis = {
        id: input.id ?? "00000000-0000-4000-8000-000000000001",
        snapshotVersionTag: input.snapshotVersionTag,
        roleSlug: input.roleSlug,
        experienceLevel: input.experienceLevel,
        inputSource: input.inputSource,
        userSkills: input.userSkills,
        matchScore: input.matchScore,
        topMissingSkillNames: input.topMissingSkillNames,
        ...(input.plannedSkills ? { plannedSkills: input.plannedSkills } : {}),
        createdAt: new Date().toISOString(),
      };
      analyses = [entry, ...analyses.filter((a) => a.id !== entry.id)];
      return entry;
    },
    async deleteAnalysis(id: string) {
      analyses = analyses.filter((a) => a.id !== id);
    },
    async getLearningProgress() {
      return { ...progress };
    },
    async setSkillProgress(skillId: string, status: LearningStatus) {
      progress[skillId] = status;
    },
    clearAll() {
      analyses = [];
      progress = {};
      wasCleared = true;
    },
    cleared() {
      return wasCleared;
    },
  };
}

describe("progress-sync", () => {
  test("mergeProgressRecords preserves highest completion status (done > in_progress > todo)", () => {
    const merged = mergeProgressRecords(
      {
        sql: "done",
        python: "todo",
        git: "in_progress",
        excel: "in_progress",
      },
      {
        sql: "in_progress",
        python: "done",
        git: "todo",
        figma: "done",
      }
    );

    expect(merged).toEqual({
      sql: "done",
      python: "done",
      git: "in_progress",
      excel: "in_progress",
      figma: "done",
    });
  });

  test("syncLocalProgressToSupabase merges progress, upserts analyses with valid UUIDs, and clears local cache on success", async () => {
    const local = makeMemoryRepo(
      [
        {
          id: "legacy-non-uuid-id",
          snapshotVersionTag: "old-sample-v0",
          roleSlug: "data-analyst",
          experienceLevel: "entry",
          inputSource: "manual",
          userSkills: ["sql"],
          matchScore: 22,
          topMissingSkillNames: ["Python", "Excel"],
          plannedSkills: [
            { skillId: "python", skillName: "Python", stage: 1 },
            { skillId: "excel", skillName: "Excel", stage: 1 },
          ],
          createdAt: "2026-12-20T00:00:00.000Z",
        },
      ],
      { sql: "done", python: "in_progress" }
    );
    const remote = makeMemoryRepo([], { sql: "todo", git: "done" });

    const res = await syncLocalProgressToSupabase({
      localRepo: local,
      remoteRepo: remote,
    });

    expect(res.syncedProgressCount).toBe(2);
    expect(res.syncedAnalysesCount).toBe(1);
    expect(local.cleared()).toBe(true);

    const remoteProgress = await remote.getLearningProgress();
    expect(remoteProgress).toEqual({
      sql: "done",
      python: "in_progress",
      git: "done",
    });

    const remoteAnalyses = await remote.listSavedAnalyses();
    expect(remoteAnalyses).toHaveLength(1);
    expect(remoteAnalyses[0].id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );
    expect(remoteAnalyses[0].snapshotVersionTag).toBe("old-sample-v0");
    expect(remoteAnalyses[0].plannedSkills).toEqual([
      { skillId: "python", skillName: "Python", stage: 1 },
      { skillId: "excel", skillName: "Excel", stage: 1 },
    ]);
  });

  test("keeps local cache intact when remote analysis sync fails", async () => {
    const local = makeMemoryRepo(
      [
        {
          id: "11111111-1111-4111-8111-111111111111",
          snapshotVersionTag: "sample-v1",
          roleSlug: "frontend-developer",
          experienceLevel: "junior",
          inputSource: "cv",
          userSkills: ["react"],
          matchScore: 40,
          topMissingSkillNames: ["TypeScript"],
          createdAt: "2026-12-22T00:00:00.000Z",
        },
      ],
      { react: "done" }
    );
    const failingRemote = makeMemoryRepo([], {}, { failSaveAnalysis: true });

    await expect(
      syncLocalProgressToSupabase({
        localRepo: local,
        remoteRepo: failingRemote,
      })
    ).rejects.toThrow(/Simulated remote write failure/);

    expect(local.cleared()).toBe(false);
    expect(await local.listSavedAnalyses()).toHaveLength(1);
  });
});
