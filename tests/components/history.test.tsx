import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import HistoryPage from "@/app/history/page";
import { LocalProgressRepository } from "@/lib/repositories/local-progress-repo";

describe("History page (/history)", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test("shows empty state when no analyses exist", async () => {
    const jsx = await HistoryPage();
    render(jsx);
    await waitFor(() => {
      expect(
        screen.getByText(/Belum ada rencana belajar yang diambil/i)
      ).toBeInTheDocument();
    });
  });

  test("renders saved analysis with reopen link and deletes entry", async () => {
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

    const jsx = await HistoryPage();
    render(jsx);

    await waitFor(() => {
      expect(screen.getByText(/23%/)).toBeInTheDocument();
      expect(screen.getByText(/1\/2 skill selesai/i)).toBeInTheDocument();
    });

    const reopenLink = screen.getByRole("link", { name: /Buka Ulang/i });
    expect(reopenLink).toHaveAttribute(
      "href",
      expect.stringContaining("/analyzer?role=data-analyst&level=entry")
    );

    fireEvent.click(screen.getByRole("button", { name: /^Hapus$/i }));
    await waitFor(() => {
      expect(
        screen.getByText(/Belum ada rencana belajar yang diambil/i)
      ).toBeInTheDocument();
    });
  });

  test("keeps Progres Belajar hidden until a saved analysis is clicked and filters strictly to that plan", async () => {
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

    const jsx = await HistoryPage();
    render(jsx);

    await waitFor(() => {
      expect(screen.getByText(/42%/)).toBeInTheDocument();
    });

    expect(
      screen.queryByRole("region", { name: /Ringkasan progres belajar/i })
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/Klik salah satu riwayat analisis untuk melihat progres belajar/i)
    ).toBeInTheDocument();

    const analysisCardButton = screen.getByRole("button", {
      name: /Data Analyst.*42%/i,
    });
    fireEvent.click(analysisCardButton);

    const progressPanel = screen.getByRole("region", {
      name: /Ringkasan progres belajar/i,
    });
    expect(
      within(progressPanel).getByRole("heading", { name: /^Progres Belajar$/i })
    ).toBeInTheDocument();
    expect(within(progressPanel).getByText("Terverifikasi")).toBeInTheDocument();
    expect(within(progressPanel).getByText("Dikuasai")).toBeInTheDocument();
    expect(within(progressPanel).getByText("Dipelajari")).toBeInTheDocument();
    // Shows only skills from this Data Analyst plan (not unrelated React)
    expect(within(progressPanel).getByText("Python")).toBeInTheDocument();
    expect(within(progressPanel).getByText("Tableau")).toBeInTheDocument();
    expect(within(progressPanel).queryByText("React")).not.toBeInTheDocument();
    expect(analysisCardButton).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(
      within(progressPanel).getByRole("button", {
        name: /Tutup panel progres belajar/i,
      })
    );
    expect(
      screen.queryByRole("region", { name: /Ringkasan progres belajar/i })
    ).not.toBeInTheDocument();
    expect(analysisCardButton).toHaveAttribute("aria-expanded", "false");

    // Deleting an open analysis also closes the panel cleanly
    fireEvent.click(analysisCardButton);
    expect(
      screen.getByRole("region", { name: /Ringkasan progres belajar/i })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Hapus$/i }));
    await waitFor(() => {
      expect(
        screen.getByText(/Belum ada rencana belajar yang diambil/i)
      ).toBeInTheDocument();
    });
    expect(
      screen.queryByRole("region", { name: /Ringkasan progres belajar/i })
    ).not.toBeInTheDocument();
  });

  test("auto-opens the learning plan panel when navigated with ?open=<id>", async () => {
    const repo = new LocalProgressRepository();
    await repo.saveAnalysis({
      id: "cccc3333-3333-4333-8333-333333333333",
      snapshotVersionTag: "sample-2026-12-22-v1",
      roleSlug: "frontend-developer",
      experienceLevel: "junior",
      inputSource: "manual",
      userSkills: ["html"],
      matchScore: 20,
      topMissingSkillNames: ["JavaScript"],
      plannedSkills: [
        { skillId: "javascript", skillName: "JavaScript", stage: 1 },
      ],
    });

    const jsx = await HistoryPage({
      searchParams: Promise.resolve({
        open: "cccc3333-3333-4333-8333-333333333333",
      }),
    });
    render(jsx);

    await waitFor(() => {
      const panel = screen.getByRole("region", {
        name: /Ringkasan progres belajar/i,
      });
      expect(within(panel).getByText("JavaScript")).toBeInTheDocument();
    });
  });
});
