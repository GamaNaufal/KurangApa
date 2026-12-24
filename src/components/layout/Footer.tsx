import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/layout/BrandLogo";

export function Footer() {
  return (
    <footer className="mx-auto w-full max-w-[1440px] px-3 pb-4 pt-12 sm:px-5 sm:pt-16">
      <div className="stage-panel px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="max-w-sm space-y-4">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center rounded-[12px]"
              aria-label="KurangApa Beranda"
            >
              <BrandLogo variant="light" size="md" />
            </Link>
            <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
              Cek kurangnya skill-mu sebelum ditolak HRD. Lihat skill yang
              paling dicari, cek kecocokan CV, dan ikuti urutan belajar gratis.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-[var(--color-ink)]">
              Navigasi Produk
            </h2>
            <ul className="space-y-1 text-sm">
              <li>
                <Link
                  href="/trends"
                  className="inline-flex min-h-[40px] items-center text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] hover:underline underline-offset-4"
                >
                  Tren Pasar Kerja
                </Link>
              </li>
              <li>
                <Link
                  href="/analyzer"
                  className="inline-flex min-h-[40px] items-center text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] hover:underline underline-offset-4"
                >
                  CV & Skill-Gap Analyzer
                </Link>
              </li>
              <li>
                <Link
                  href="/history"
                  className="inline-flex min-h-[40px] items-center text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] hover:underline underline-offset-4"
                >
                  Riwayat Analisis & Progres
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-[var(--color-ink)]">
              Transparansi & Privasi
            </h2>
            <ul className="space-y-1 text-sm">
              <li>
                <Link
                  href="/methodology"
                  className="inline-flex min-h-[40px] items-center text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] hover:underline underline-offset-4"
                >
                  Cara Kerja Penilaian
                </Link>
              </li>
              <li className="pt-1 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                File CV PDF atau DOCX hanya dibaca sementara untuk mencari daftar
                skill dan tidak pernah disimpan.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[var(--color-border)] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[var(--color-ink-muted)]">
            KurangApa. Cek kurangnya skill-mu sebelum ditolak HRD.
          </p>
          <p
            aria-hidden="true"
            className="text-3xl font-semibold tracking-[-0.04em] text-[var(--color-zinc-300)] select-none sm:text-5xl"
          >
            KurangApa<span className="text-[var(--color-accent)]">.</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
