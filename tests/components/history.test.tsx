import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import LearnHubPage from "@/app/learn/page";
import { LocalProgressRepository } from "@/lib/repositories/local-progress-repo";

describe("Program Belajar hub (/learn)", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test("shows empty state when no learning programs exist", async () => {
    const jsx = await LearnHubPage();
    render(jsx);
    await waitFor(() => {
      expect(
        screen.getByText(/Belum ada program belajar/i)
      ).toBeInTheDocument();
    });
  });

  test("renders learning program with progress link and deletes entry", async () => {
    const repo = new LocalProgressRepository();
    await repo.saveAnalysis({
      id: "aaaa1111-1111-4111-8111-111111111111",
      snapshotVersionTag: "sample-2026-12-22-v1",
      roleSlug: "data-analyst",
      experienceLevel: "entry",
      inputSource: "manual",
      userSkills: ["sql", "excel"],
      matchScore: 23,
      topMissingSkillNames: ["Python", "Tableau"],
      plannedSkills: [
        { skillId: "python", skillName: "Python", stage: 1 },
        { skillId: "tableau", skillName: "Tableau", stage: 2 },
      ],
    });
    await repo.setSkillProgress("python", "done");
    await repo.setSkillProgress("react", "done");

    const jsx = await LearnHubPage();
    render(jsx);

    await waitFor(() => {
      expect(screen.getByText(/50%/)).toBeInTheDocument();
      expect(screen.getByText(/1\/2 modul selesai/i)).toBeInTheDocument();
    });

    const learnLink = screen.getByRole("link", { name: /Lanjut Belajar/i });
    expect(learnLink).toHaveAttribute(
      "href",
      "/learn/aaaa1111-1111-4111-8111-111111111111"
    );

    fireEvent.click(screen.getByRole("button", { name: /^Hapus$/i }));
    await waitFor(() => {
      expect(
        screen.getByText(/Belum ada program belajar/i)
      ).toBeInTheDocument();
    });
  });

  test("keeps Progres Belajar hidden until a program card is clicked and filters strictly to that program", async () => {
    const repo = new LocalProgressRepository();
    await repo.saveAnalysis({
      id: "bbbb2222-2222-4222-8222-222222222222",
      snapshotVersionTag: "sample-2026-12-22-v1",
      roleSlug: "data-analyst",
      experienceLevel: "entry",
      inputSource: "manual",
      userSkills: ["sql", "excel"],
      matchScore: 42,
      topMissingSkillNames: ["Python", "Tableau"],
      plannedSkills: [
        { skillId: "python", skillName: "Python", stage: 1 },
        { skillId: "tableau", skillName: "Tableau", stage: 2 },
      ],
    });
    await repo.setSkillProgress("python", "done");
    await repo.setSkillProgress("react", "done");

    const jsx = await LearnHubPage();
    render(jsx);

    await waitFor(() => {
      expect(screen.getByText(/50%/)).toBeInTheDocument();
    });

    expect(
      screen.queryByRole("region", { name: /Ringkasan progres belajar/i })
    ).not.toBeInTheDocument();

    const programCardButton = screen.getByRole("button", {
      name: /Data Analyst.*50%/i,
    });
    fireEvent.click(programCardButton);

    const progressPanel = screen.getByRole("region", {
      name: /Ringkasan progres belajar/i,
    });
    expect(
      within(progressPanel).getByRole("heading", { name: /^Progres Belajar$/i })
    ).toBeInTheDocument();
    expect(within(progressPanel).getByText("Terverifikasi")).toBeInTheDocument();
    expect(within(progressPanel).getAllByText("Selesai").length).toBeGreaterThanOrEqual(2);
    expect(within(progressPanel).getByText("Tersisa")).toBeInTheDocument();
    expect(within(progressPanel).getByText("Python")).toBeInTheDocument();
    expect(within(progressPanel).getByText("Tableau")).toBeInTheDocument();
    expect(within(progressPanel).queryByText("React")).not.toBeInTheDocument();
    expect(programCardButton).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(
      within(progressPanel).getByRole("button", {
        name: /Tutup panel progres belajar/i,
      })
    );
    expect(
      screen.queryByRole("region", { name: /Ringkasan progres belajar/i })
    ).not.toBeInTheDocument();
    expect(programCardButton).toHaveAttribute("aria-expanded", "false");
  });
});
