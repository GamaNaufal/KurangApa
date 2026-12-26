import { render, screen } from "@testing-library/react";
import HomePage from "@/app/page";
import { Navbar, NAV_ITEMS } from "@/components/layout/Navbar";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: pushMock }),
}));

describe("Navbar and Landing page", () => {
  test("exposes all 4 real navigation routes in Navbar with sliding pill", () => {
    render(<Navbar />);
    const validRoutes = ["/trends", "/analyzer", "/methodology", "/learn"];
    expect(NAV_ITEMS.map((i) => i.href)).toEqual(validRoutes);
    for (const item of NAV_ITEMS) {
      expect(screen.getAllByRole("link", { name: item.label })[0]).toHaveAttribute(
        "href",
        item.href
      );
    }
    expect(screen.getByTestId("desktop-sliding-pill")).toBeInTheDocument();
  });

  test("renders honest dataset metrics, marquee, interactive role stage, and simulator on Landing Page", async () => {
    const jsx = await HomePage();
    render(jsx);
    expect(
      screen.getByRole("heading", { level: 1 })
    ).toHaveTextContent(/Cek kurangnya skill-mu/i);
    expect(screen.getAllByText(/1\.?603/).length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText(/diperbarui 18 Desember 2026/i).length
    ).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText(/Menggunakan data contoh/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/jobs_raw\.csv/i)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Mulai Analisis/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Jeda/i })).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Frontend Developer/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Lanjut dengan Skill Ini/i })).toBeInTheDocument();
  });
});
