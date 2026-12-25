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
        screen.getByText(/Belum ada analisis yang disimpan/i)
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
    });
    await repo.setSkillProgress("sql", "done");

    const jsx = await HistoryPage();
    render(jsx);

    await waitFor(() => {
      expect(screen.getByText(/23%/)).toBeInTheDocument();
    });

    const reopenLink = screen.getByRole("link", { name: /Buka Ulang/i });
    expect(reopenLink).toHaveAttribute(
      "href",
      expect.stringContaining("/analyzer?role=data-analyst&level=entry")
    );

    fireEvent.click(screen.getByRole("button", { name: /^Hapus$/i }));
    await waitFor(() => {
      expect(
        screen.getByText(/Belum ada analisis yang disimpan/i)
      ).toBeInTheDocument();
    });
  });

  test("keeps Progres Belajar hidden until a saved analysis is clicked and closes cleanly", async () => {
    const repo = new LocalProgressRepository();
    await repo.saveAnalysis({
      id: "bbbb2222-2222-4222-8222-222222222222",
      snapshotVersionTag: "sample-2026-12-22-v1",
      roleSlug: "data-analyst",
      experienceLevel: "entry",
      inputSource: "manual",
      userSkills: ["sql", "excel"],
      matchScore: 42,
      topMissingSkillNames: ["Python"],
    });
    await repo.setSkillProgress("sql", "done");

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
    expect(
      within(progressPanel).getByText(/Progres skill berlaku lintas profesi/i)
    ).toBeInTheDocument();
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
        screen.getByText(/Belum ada analisis yang disimpan/i)
      ).toBeInTheDocument();
    });
    expect(
      screen.queryByRole("region", { name: /Ringkasan progres belajar/i })
    ).not.toBeInTheDocument();
  });
});
