import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import LearnProgramPage from "@/app/learn/[id]/page";
import { LocalProgressRepository } from "@/lib/repositories/local-progress-repo";

describe("Program Belajar page (/learn/[id])", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test("shows not-found state when plan id does not exist", async () => {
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
      screen.getByRole("link", { name: /Kembali ke Riwayat/i })
    ).toHaveAttribute("href", "/history");
  });

  test("renders program modules, updates progress to 100%, and builds analyzer recheck link with newly learned skills", async () => {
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
      topMissingSkillNames: ["SQL", "Python"],
      plannedSkills: [
        { skillId: "sql", skillName: "SQL", stage: 1 },
        { skillId: "python", skillName: "Python", stage: 2 },
      ],
    });
    await repo.setSkillProgress("sql", "in_progress");
    await repo.setSkillProgress("python", "in_progress");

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
    expect(screen.getByText("MODUL 1")).toBeInTheDocument();
    expect(screen.getByText("MODUL 2")).toBeInTheDocument();

    // Mark both modules as Sudah Dikuasai
    const sqlGroup = screen.getByRole("group", { name: /Status belajar SQL/i });
    fireEvent.click(
      within(sqlGroup).getByRole("button", { name: /Sudah Dikuasai/i })
    );
    const pythonGroup = screen.getByRole("group", {
      name: /Status belajar Python/i,
    });
    fireEvent.click(
      within(pythonGroup).getByRole("button", { name: /Sudah Dikuasai/i })
    );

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
      expect.stringContaining("skills=excel%2Cpython%2Csql")
    );
  });
});
