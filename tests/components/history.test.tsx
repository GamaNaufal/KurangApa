import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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
});
