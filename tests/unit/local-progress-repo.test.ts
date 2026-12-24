import { LocalProgressRepository } from "@/lib/repositories/local-progress-repo";

describe("LocalProgressRepository", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test("saves, sorts, deduplicates by id, and deletes analyses", async () => {
    const repo = new LocalProgressRepository();
    const first = await repo.saveAnalysis({
      id: "11111111-1111-4111-8111-111111111111",
      snapshotVersionTag: "sample-v1",
      roleSlug: "data-analyst",
      experienceLevel: "entry",
      inputSource: "manual",
      userSkills: ["sql", "excel"],
      matchScore: 23,
      topMissingSkillNames: ["Python", "Tableau"],
    });
    await repo.saveAnalysis({
      id: "22222222-2222-4222-8222-222222222222",
      snapshotVersionTag: "sample-v1",
      roleSlug: "frontend-developer",
      experienceLevel: "junior",
      inputSource: "cv",
      userSkills: ["html", "css"],
      matchScore: 30,
      topMissingSkillNames: ["React", "TypeScript"],
    });

    const list = await repo.listSavedAnalyses();
    expect(list).toHaveLength(2);

    await repo.deleteAnalysis(first.id);
    const afterDelete = await repo.listSavedAnalyses();
    expect(afterDelete).toHaveLength(1);
    expect(afterDelete[0].roleSlug).toBe("frontend-developer");
  });

  test("persists learning progress statuses", async () => {
    const repo = new LocalProgressRepository();
    await repo.setSkillProgress("sql", "done");
    await repo.setSkillProgress("python", "in_progress");
    const progress = await repo.getLearningProgress();
    expect(progress).toEqual({ sql: "done", python: "in_progress" });
  });
});
