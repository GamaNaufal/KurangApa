import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import LearnProgramPage from "@/app/learn/[id]/page";
import { LocalProgressRepository } from "@/lib/repositories/local-progress-repo";

describe("Program Belajar detail page (/learn/[id])", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test("shows not-found state when program id does not exist", async () => {
    const jsx = await LearnProgramPage({
      params: Promise.resolve({ id: "missing-plan-id" }),
    });
    render(jsx);

    await waitFor(() => {
      expect(
        screen.getByText(/Program belajar tidak ditemukan/i)
      ).toBeInTheDocument();
    });
    expect(
      screen.getByRole("link", { name: /Semua Program Belajar/i })
    ).toHaveAttribute("href", "/learn");
  });

  test("requires completing material before quiz, completes SQL quiz + quizless module to 100%", async () => {
    const repo = new LocalProgressRepository();
    const id = "dddd4444-4444-4444-8444-444444444444";
    await repo.saveAnalysis({
      id,
      snapshotVersionTag: "sample-2026-12-22-v1",
      roleSlug: "data-analyst",
      experienceLevel: "entry",
      inputSource: "manual",
      userSkills: ["excel"],
      matchScore: 15,
      topMissingSkillNames: ["SQL", "Tableau"],
      plannedSkills: [
        { skillId: "sql", skillName: "SQL", stage: 1 },
        { skillId: "tableau", skillName: "Tableau", stage: 2 },
      ],
    });
    await repo.setSkillProgress("sql", "in_progress");
    await repo.setSkillProgress("tableau", "in_progress");

    const jsx = await LearnProgramPage({
      params: Promise.resolve({ id }),
    });
    render(jsx);

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: /Program Belajar Data Analyst/i })
      ).toBeInTheDocument();
    });

    expect(screen.getByTestId("program-completion-percent")).toHaveTextContent(
      "0%"
    );

    // Quiz button is locked until material is marked done
    const sqlQuizBtn = screen.getByRole("button", {
      name: /Kerjakan Kuis SQL/i,
    });
    expect(sqlQuizBtn).toBeDisabled();

    // Mark SQL material done -> quiz unlocks
    fireEvent.click(
      screen.getByRole("checkbox", { name: /Tandai materi SQL selesai/i })
    );
    expect(sqlQuizBtn).not.toBeDisabled();

    // Complete SQL 3-question quiz (rendered in document.body portal so it centers in viewport)
    fireEvent.click(sqlQuizBtn);
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(dialog.parentElement?.parentElement).toBe(document.body);
    fireEvent.click(screen.getByRole("button", { name: /HAVING/i }));
    fireEvent.click(screen.getByRole("button", { name: /Soal Berikutnya/i }));
    fireEvent.click(screen.getByRole("button", { name: /LEFT JOIN/i }));
    fireEvent.click(screen.getByRole("button", { name: /Soal Berikutnya/i }));
    fireEvent.click(
      screen.getByRole("button", { name: /COUNT\(DISTINCT email\)/i })
    );
    fireEvent.click(screen.getByRole("button", { name: /Lihat Skor Kuis/i }));
    await waitFor(() => {
      expect(screen.getByText(/Selamat, skill terverifikasi!/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /Selesai & Lanjut/i }));

    await waitFor(() => {
      expect(screen.getByText(/Terverifikasi 100%/i)).toBeInTheDocument();
      expect(
        screen.getByTestId("program-completion-percent")
      ).toHaveTextContent("50%");
    });

    // Complete quizless Tableau module (material + complete button)
    const tableauCompleteBtn = screen.getByRole("button", {
      name: /Selesaikan Modul Tableau/i,
    });
    expect(tableauCompleteBtn).toBeDisabled();
    fireEvent.click(
      screen.getByRole("checkbox", { name: /Tandai materi Tableau selesai/i })
    );
    expect(tableauCompleteBtn).not.toBeDisabled();
    fireEvent.click(tableauCompleteBtn);

    await waitFor(() => {
      expect(
        screen.getByTestId("program-completion-percent")
      ).toHaveTextContent("100%");
      expect(
        screen.getByText(/Program Belajar Data Analyst Selesai!/i)
      ).toBeInTheDocument();
    });

    const recheckLink = screen.getByRole("link", {
      name: /Cek Ulang Skor di Analyzer/i,
    });
    expect(recheckLink).toHaveAttribute(
      "href",
      expect.stringContaining("skills=excel%2Csql%2Ctableau")
    );
  });
});
