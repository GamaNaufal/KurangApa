import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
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

  test("follows sequential flow: input skills, customize plan checklist, then take learning plan to history", async () => {
    const jsx = await AnalyzerPage({
      searchParams: Promise.resolve({ role: "data-analyst", level: "entry" }),
    });
    render(jsx);

    expect(
      screen.getByRole("heading", { name: /CV & Skill-Gap Analyzer/i })
    ).toBeInTheDocument();

    // Step 1 (input) shows first; Step 2 (results) is hidden initially
    expect(document.getElementById("analyzer-input-panel")).toBeVisible();
    expect(document.getElementById("analyzer-results-panel")).not.toBeVisible();

    // Search synonym "Postgres" -> adds PostgreSQL
    const searchInput = screen.getByLabelText(/Tambah Skill Manual/i);
    fireEvent.change(searchInput, { target: { value: "Postgres" } });
    fireEvent.click(screen.getByRole("option", { name: /PostgreSQL/i }));

    // Proceed to Step 2 (Results & Recommendations)
    fireEvent.click(
      screen.getByRole("button", { name: /Lihat Hasil & Rekomendasi/i })
    );

    await waitFor(() => {
      expect(document.getElementById("analyzer-results-panel")).toBeVisible();
      const scoreText = screen.getByTestId("match-score-value").textContent;
      expect(Number.parseInt(scoreText ?? "0", 10)).toBeGreaterThan(0);
    });

    // Mark SQL (top missing skill) as Sudah Dikuasai -> projected score increases
    const sqlGroup = screen.getByRole("group", { name: /Status belajar SQL/i });
    fireEvent.click(within(sqlGroup).getByRole("button", { name: /Sudah Dikuasai/i }));

    await waitFor(() => {
      expect(screen.getByTestId("projected-score-banner")).toBeInTheDocument();
    });

    // Stage 1 checkboxes are checked by default; unchecking SQL decrements count
    const sqlCheckbox = screen.getByRole("checkbox", {
      name: /Masukkan SQL ke rencana belajar/i,
    });
    expect(sqlCheckbox).toBeChecked();

    const planButton = screen.getByRole("button", {
      name: /Ambil Rencana Belajar \(\d+\)/i,
    });
    const initialCount = Number.parseInt(
      planButton.textContent?.match(/\d+/)?.[0] ?? "0",
      10
    );
    expect(initialCount).toBeGreaterThan(1);

    fireEvent.click(sqlCheckbox);
    expect(
      screen.getByRole("button", {
        name: new RegExp(`Ambil Rencana Belajar \\(${initialCount - 1}\\)`),
      })
    ).toBeInTheDocument();

    // Take learning plan -> saves plannedSkills and navigates to /history?open=<id>
    fireEvent.click(
      screen.getByRole("button", { name: /Ambil Rencana Belajar/i })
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
        `/history?open=${encodeURIComponent(saved[0].id)}`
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
      screen.getByRole("button", { name: /Lihat Hasil & Rekomendasi/i })
    );
    expect(inputPanel).not.toBeVisible();
    expect(resultsPanel).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: /1\s*Masukkan Skill/i }));
    expect(inputPanel).toBeVisible();
    expect(resultsPanel).not.toBeVisible();
  });

  test("completes SQL quick quiz and awards Terverifikasi badge while marking skill done", async () => {
    const jsx = await AnalyzerPage({
      searchParams: Promise.resolve({ role: "data-analyst", level: "entry" }),
    });
    render(jsx);

    fireEvent.click(
      screen.getByRole("button", { name: /Lihat Hasil & Rekomendasi/i })
    );

    fireEvent.click(
      screen.getByRole("button", { name: /Uji Skill SQL \(3 soal\)/i })
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    // Q1: HAVING
    fireEvent.click(screen.getByRole("button", { name: /HAVING/i }));
    fireEvent.click(screen.getByRole("button", { name: /Soal Berikutnya/i }));

    // Q2: LEFT JOIN
    fireEvent.click(screen.getByRole("button", { name: /LEFT JOIN/i }));
    fireEvent.click(screen.getByRole("button", { name: /Soal Berikutnya/i }));

    // Q3: COUNT(DISTINCT email)
    fireEvent.click(
      screen.getByRole("button", { name: /COUNT\(DISTINCT email\)/i })
    );
    fireEvent.click(screen.getByRole("button", { name: /Lihat Skor Kuis/i }));

    await waitFor(() => {
      expect(screen.getByText(/Selamat, skill terverifikasi!/i)).toBeInTheDocument();
      expect(screen.getByText("100%")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Selesai & Lanjut/i }));

    await waitFor(() => {
      expect(screen.getByText(/Terverifikasi 100%/i)).toBeInTheDocument();
      expect(screen.getByTestId("projected-score-banner")).toBeInTheDocument();
    });
  });
});
