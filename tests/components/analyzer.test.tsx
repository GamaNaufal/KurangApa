import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { vi } from "vitest";
import AnalyzerPage from "@/app/analyzer/page";
import { LocalProgressRepository } from "@/lib/repositories/local-progress-repo";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

describe("Analyzer page (/analyzer)", () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockPush.mockClear();
  });

  test("follows sequential flow: input skills, select missing skills, and launch Program Belajar", async () => {
    const jsx = await AnalyzerPage({
      searchParams: Promise.resolve({ role: "data-analyst", level: "entry" }),
    });
    render(jsx);

    expect(
      screen.getByRole("heading", { name: /CV & Skill-Gap Analyzer/i })
    ).toBeInTheDocument();

    expect(document.getElementById("analyzer-input-panel")).toBeVisible();
    expect(document.getElementById("analyzer-results-panel")).not.toBeVisible();

    // Search synonym "Statistika" -> adds Statistika Dasar (in Data Analyst Entry benchmark)
    const searchInput = screen.getByLabelText(/Tambah Skill Manual/i);
    fireEvent.change(searchInput, { target: { value: "Statistika" } });
    fireEvent.click(screen.getByRole("option", { name: /Statistika Dasar/i }));

    // Proceed to Step 2
    fireEvent.click(
      screen.getByRole("button", { name: /Lihat Hasil & Pilih Belajar/i })
    );

    await waitFor(() => {
      expect(document.getElementById("analyzer-results-panel")).toBeVisible();
      const scoreText = screen.getByTestId("match-score-value").textContent;
      expect(Number.parseInt(scoreText ?? "0", 10)).toBeGreaterThan(0);
    });

    // Stage 1 checkboxes are checked by default; unchecking SQL decrements count
    const sqlCheckbox = screen.getByRole("checkbox", {
      name: /Masukkan SQL ke program belajar/i,
    });
    expect(sqlCheckbox).toBeChecked();

    const planButton = screen.getByRole("button", {
      name: /Mulai Program Belajar \(\d+\)/i,
    });
    const initialCount = Number.parseInt(
      planButton.textContent?.match(/\d+/)?.[0] ?? "0",
      10
    );
    expect(initialCount).toBeGreaterThan(1);

    fireEvent.click(sqlCheckbox);
    expect(
      screen.getByRole("button", {
        name: new RegExp(`Mulai Program Belajar \\(${initialCount - 1}\\)`),
      })
    ).toBeInTheDocument();

    // Start learning program -> saves plannedSkills and navigates directly to /learn/<id>
    fireEvent.click(
      screen.getByRole("button", { name: /Mulai Program Belajar/i })
    );

    await waitFor(async () => {
      expect(mockPush).toHaveBeenCalledTimes(1);
      const repo = new LocalProgressRepository();
      const saved = await repo.listSavedAnalyses();
      expect(saved).toHaveLength(1);
      expect(saved[0].plannedSkills?.length).toBe(initialCount - 1);
      expect(
        saved[0].plannedSkills?.some((item) => item.skillId === "sql")
      ).toBe(false);
      expect(mockPush).toHaveBeenCalledWith(
        `/learn/${encodeURIComponent(saved[0].id)}`
      );
    });
  });

  test("opens directly on results step when navigated with saved skills and historical version", async () => {
    const jsx = await AnalyzerPage({
      searchParams: Promise.resolve({
        role: "frontend-developer",
        level: "junior",
        skills: "html,css",
        savedScore: "42",
        savedVersion: "old-snapshot-2025",
      }),
    });
    render(jsx);

    expect(document.getElementById("analyzer-results-panel")).toBeVisible();
    expect(screen.getByText(/Dihitung ulang dengan data terbaru/i)).toBeInTheDocument();
    expect(screen.getByText(/42%/)).toBeInTheDocument();
  });

  test("rejects oversized (>4 MB) CV file on client without calling server", async () => {
    const jsx = await AnalyzerPage({
      searchParams: Promise.resolve({}),
    });
    render(jsx);

    const fileInput = document.getElementById("cv-file-input") as HTMLInputElement;
    const bigFile = new File([new Uint8Array(4 * 1024 * 1024 + 10)], "cv.pdf", {
      type: "application/pdf",
    });
    fireEvent.change(fileInput, { target: { files: [bigFile] } });

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/4 MB/i);
    });
  });

  test("switches cleanly between input and results steps while preserving selected skills", async () => {
    const jsx = await AnalyzerPage({
      searchParams: Promise.resolve({ role: "data-analyst", level: "entry" }),
    });
    render(jsx);

    const inputPanel = document.getElementById("analyzer-input-panel");
    const resultsPanel = document.getElementById("analyzer-results-panel");
    expect(inputPanel).toBeVisible();
    expect(resultsPanel).not.toBeVisible();

    fireEvent.click(
      screen.getByRole("button", { name: /Lihat Hasil & Pilih Belajar/i })
    );
    expect(inputPanel).not.toBeVisible();
    expect(resultsPanel).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: /1\s*Masukkan Skill/i }));
    expect(inputPanel).toBeVisible();
    expect(resultsPanel).not.toBeVisible();
  });
});
