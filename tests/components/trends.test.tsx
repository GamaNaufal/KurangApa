import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import TrendsPage from "@/app/trends/page";

describe("Trends dashboard (/trends)", () => {
  test("updates cohort, warns when n < 10, switches metric tab, and updates Analyzer link", async () => {
    const jsx = await TrendsPage();
    render(jsx);

    expect(
      screen.getByRole("heading", { name: /Dashboard Tren Pasar Kerja/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Cakupan data:/i)).toBeInTheDocument();

    // Switch metric tab to Skill Kunci
    const uniqueTab = screen.getByRole("tab", { name: /Skill Kunci/i });
    fireEvent.click(uniqueTab);
    expect(uniqueTab).toHaveAttribute("aria-selected", "true");

    // Filter to UI/UX Designer + Entry (8 < 10 -> limited data badge appears)
    fireEvent.click(screen.getByRole("combobox", { name: /Filter Profesi/i }));
    fireEvent.click(screen.getByRole("option", { name: /UI\/UX Designer/i }));
    fireEvent.click(screen.getByRole("button", { name: /^Entry$/i }));

    await waitFor(() => {
      expect(screen.getByText(/Data terbatas/i)).toBeInTheDocument();
    });

    // Regression check: active Skill Kunci tab stays selected after filter changes
    expect(screen.getByRole("tab", { name: /Skill Kunci/i })).toHaveAttribute(
      "aria-selected",
      "true"
    );

    const ctaLink = screen.getByRole("link", {
      name: /Cek Kecocokan untuk Peran Ini/i,
    });
    expect(ctaLink).toHaveAttribute(
      "href",
      "/analyzer?role=ui-ux-designer&level=entry"
    );
  });
});
