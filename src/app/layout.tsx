import type { Metadata } from "next";
import { DM_Sans, IBM_Plex_Mono } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { PageTransition } from "@/components/shared/PageTransition";
import { SmoothScrollProvider } from "@/components/shared/SmoothScrollProvider";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "KurangApa. Cek kurangnya skill-mu sebelum ditolak HRD",
    template: "%s | KurangApa.",
  },
  description:
    "Lihat skill yang paling dicari perusahaan, cek kecocokan CV, dan dapatkan panduan belajar gratis sebelum melamar kerja.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${dmSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[var(--color-canvas)] text-[var(--color-ink-secondary)] font-sans">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[14px] focus:bg-[var(--color-cta-bg)] focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-white"
        >
          Langsung ke konten utama
        </a>
        <noscript>
          <style>{`.ka-reveal{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <SmoothScrollProvider>
          <Navbar />
          <main id="main-content" className="flex-1 w-full">
            <PageTransition>{children}</PageTransition>
          </main>
          <Footer />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
