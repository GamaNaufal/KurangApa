import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import AnalyzerPage from "@/app/analyzer/page";

describe("Analyzer page (/analyzer)", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test("adds skill via bilingual alias search, simulates projected score lift, and saves analysis", async () => {
    const jsx = await AnalyzerPage({
      searchParams: Promise.resolve({ role: "data-analyst", level: "entry" }),
    });
    render(jsx);

    expect(
      screen.getByRole("heading", { name: /CV & Skill-Gap Analyzer/i })
    ).toBeInTheDocument();
    expect(screen.getByTestId("match-score-value")).toHaveTextContent("0%");

    // Open input panel (hidden by default) before searching skills
    fireEvent.click(
      screen.getByRole("button", { name: /Tampilkan Panel Input/i })
    );

    // Search synonym "Postgres" -> adds PostgreSQL
    const searchInput = screen.getByLabelText(/Tambah Skill Manual/i);
    fireEvent.change(searchInput, { target: { value: "Postgres" } });
    fireEvent.click(screen.getByRole("option", { name: /PostgreSQL/i }));

    await waitFor(() => {
      const scoreText = screen.getByTestId("match-score-value").textContent;
      expect(Number.parseInt(scoreText ?? "0", 10)).toBeGreaterThan(0);
    });

    // Mark SQL (top missing skill) as Sudah Dikuasai -> projected score increases
    const sqlGroup = screen.getByRole("group", { name: /Status belajar SQL/i });
    fireEvent.click(within(sqlGroup).getByRole("button", { name: /Sudah Dikuasai/i }));

    await waitFor(() => {
      expect(screen.getByTestId("projected-score-banner")).toBeInTheDocument();
    });

    // Save analysis to localStorage
    fireEvent.click(screen.getByRole("button", { name: /Simpan Hasil Analisis/i }));
    await waitFor(() => {
      expect(
        screen.getByText(/tersimpan di browser perangkat ini/i)
      ).toBeInTheDocument();
    });
  });

  test("shows historical recalculation banner when opened with outdated snapshot version", async () => {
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

    expect(screen.getByText(/Dihitung ulang dengan data terbaru/i)).toBeInTheDocument();
    expect(screen.getByText(/42%/)).toBeInTheDocument();
  });

  test("rejects oversized (>4 MB) CV file on client without calling server", async () => {
    const jsx = await AnalyzerPage({
      searchParams: Promise.resolve({}),
    });
    render(jsx);

    fireEvent.click(
      screen.getByRole("button", { name: /Tampilkan Panel Input/i })
    );

    const fileInput = document.getElementById("cv-file-input") as HTMLInputElement;
    const bigFile = new File([new Uint8Array(4 * 1024 * 1024 + 10)], "cv.pdf", {
      type: "application/pdf",
    });
    fireEvent.change(fileInput, { target: { files: [bigFile] } });

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/4 MB/i);
    });
  });

  test("toggles left input panel hidden and visible cleanly", async () => {
    const jsx = await AnalyzerPage({
      searchParams: Promise.resolve({ role: "data-analyst", level: "entry" }),
    });
    render(jsx);

    const panel = document.getElementById("analyzer-input-panel");
    expect(panel).not.toBeVisible();

    fireEvent.click(
      screen.getByRole("button", { name: /Tampilkan Panel Input/i })
    );
    expect(panel).toBeVisible();
    expect(
      screen.getByRole("button", { name: /Sembunyikan Panel Input/i })
    ).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(
      screen.getByRole("button", { name: /Sembunyikan Panel Input/i })
    );
    expect(panel).not.toBeVisible();
  });
});
