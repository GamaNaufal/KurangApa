import fs from "node:fs";
import path from "node:path";
import { QUIZ_PASS_PERCENT, SKILL_QUIZZES } from "@/data/skill-quizzes";
import { mergeVerificationRecord } from "@/lib/verification-store";

describe("skill-quizzes bank and verification merge", () => {
  test("every quiz references a valid skill ID and has 3 complete Indonesian questions", () => {
    const snapshot = JSON.parse(
      fs.readFileSync(
        path.resolve(process.cwd(), "src/data/market-snapshot.json"),
        "utf8"
      )
    );
    const validSkillIds = new Set<string>(
      snapshot.skills.map((s: { id: string }) => s.id)
    );

    const quizEntries = Object.values(SKILL_QUIZZES);
    expect(quizEntries.length).toBeGreaterThanOrEqual(15);
    expect(QUIZ_PASS_PERCENT).toBe(67);

    for (const quiz of quizEntries) {
      expect(validSkillIds.has(quiz.skillId)).toBe(true);
      expect(quiz.questions).toHaveLength(3);
      for (const q of quiz.questions) {
        expect(q.options).toHaveLength(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThanOrEqual(3);
        expect(q.prompt.trim().length).toBeGreaterThan(10);
        expect(q.explanation.trim().length).toBeGreaterThan(10);
        expect(q.prompt).not.toContain("—");
        expect(q.explanation).not.toContain("—");
      }
    }
  });

  test("mergeVerificationRecord preserves highest score and sticky passed status", () => {
    const first = {
      skillId: "sql",
      bestScore: 100,
      correctCount: 3,
      totalQuestions: 3,
      passed: true,
      verifiedAt: "2026-12-25T10:00:00.000Z",
    };
    const weakerRetry = {
      skillId: "sql",
      bestScore: 33,
      correctCount: 1,
      totalQuestions: 3,
      passed: false,
      verifiedAt: "2026-12-26T10:00:00.000Z",
    };

    const merged = mergeVerificationRecord(first, weakerRetry);
    expect(merged.bestScore).toBe(100);
    expect(merged.correctCount).toBe(3);
    expect(merged.passed).toBe(true);
  });
});
