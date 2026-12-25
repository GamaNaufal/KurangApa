import React from "react";
import Link from "next/link";
import { CountUpNumber } from "@/components/landing/CountUpNumber";
import { HeroBackdrop } from "@/components/landing/HeroBackdrop";
import {
  InteractiveRoleStage,
  type RoleStageData,
} from "@/components/landing/InteractiveRoleStage";
import { MiniGapSimulator } from "@/components/landing/MiniGapSimulator";
import { QuickStartBox } from "@/components/landing/QuickStartBox";
import { SkillMarquee } from "@/components/landing/SkillMarquee";
import { DatasetNotice } from "@/components/shared/DatasetNotice";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { ScrollParallax } from "@/components/shared/ScrollParallax";
import { formatPercent, formatSnapshotDate } from "@/lib/constants";
import { getMarketRepository } from "@/lib/repositories";

const WORKFLOW_INDEX = [
  {
    num: "01",
    title: "Masukkan skill atau unggah CV",
    detail:
      "Mulai dari langkah input fokus: pilih profesi dan level, ketik skill yang kamu kuasai (misalnya Postgres otomatis terbaca PostgreSQL), atau unggah CV PDF/DOCX maks. 4 MB. File tidak disimpan.",
    href: "/analyzer",
    cta: "Mulai Input",
  },
  {
    num: "02",
    title: "Lihat skor & prioritas belajar",
    detail:
      "Setelah menekan Lihat Hasil & Rekomendasi, profilmu dibandingkan dengan 20 skill teratas profesi tujuan dan disusun ke 3 tahap belajar (Wajib, Penguat, Tambahan) lengkap dengan tautan gratis.",
    href: "#mini-simulator",
    cta: "Coba Simulasi",
  },
  {
    num: "03",
    title: "Uji pemahaman & raih Target Siap Lamar",
    detail:
      "Selesaikan kuis singkat 3 soal untuk meraih lencana Terverifikasi, pantau simulasi kenaikan skormu hingga Finish Line Tahap 1, lalu simpan riwayat atau sinkronkan lewat email di halaman Riwayat.",
    href: "/history",
    cta: "Lihat Riwayat",
  },
] as const;

export default async function HomePage() {
  const repo = getMarketRepository();
  const [metadata, roles, globalMetrics, daEntryBenchmark] = await Promise.all([
    repo.getSnapshotMetadata(),
    repo.getRoles(),
    repo.getMarketSkillMetrics("all", "all"),
    repo.getRoleBenchmark("data-analyst", "entry"),
  ]);

  const roleStageList: RoleStageData[] = await Promise.all(
    roles.map(async (role) => {
      const m = await repo.getMarketSkillMetrics(role.slug, "entry");
      return {
        slug: role.slug,
        name: role.name,
        shortDescription: role.shortDescription,
        cohortTotal: m.cohortTotal,
        topSkills: m.metrics.slice(0, 5),
      };
    })
  );

  const topThreeGlobal = globalMetrics.metrics.slice(0, 3);
  const marqueeSkills = globalMetrics.metrics.slice(0, 12).map((m) => ({
    skillId: m.skillId,
    skillName: m.skillName,
    demandRate: m.demandRate,
  }));

  return (
    <div className="w-full overflow-x-clip">
      {/* Section 1: Full-Frame Editorial Photo Hero */}
      <section className="relative mx-auto max-w-[1440px] px-3 pt-1 sm:px-5 sm:pt-2">
        <div className="relative flex min-h-[500px] items-center rounded-[28px] border border-[var(--color-border)]/80 bg-[#DDE6F0] shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] sm:min-h-[540px] lg:min-h-[580px] lg:rounded-[36px]">
          <HeroBackdrop />

          <div className="relative z-20 mx-auto w-full max-w-[780px] px-4 pb-12 pt-24 text-center sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <ScrollParallax mode="hero" distance={540} shiftY={-34} fadeTo={0.35}>
              <h1
                className="ka-hero-stagger mx-auto max-w-[16ch] text-[clamp(2.25rem,5vw,4.25rem)] font-medium leading-[1.07] tracking-[-0.032em] text-[var(--color-ink)] drop-shadow-[0_1px_18px_rgba(255,255,255,0.72)]"
                style={{ animationDelay: "0ms" }}
              >
                Cek kurangnya skill-mu
                <span className="text-[#3F3F46]">
                  {" "}
                  sebelum ditolak HRD.
                </span>
              </h1>
              <p
                className="ka-hero-stagger mx-auto mt-5 max-w-[54ch] text-[clamp(1rem,1.35vw,1.125rem)] font-medium leading-[1.55] tracking-[-0.01em] text-[#18181B] drop-shadow-[0_1px_14px_rgba(255,255,255,0.85)]"
                style={{ animationDelay: "90ms" }}
              >
                Bandingkan daftar skill atau isi CV-mu dengan data lowongan kerja
                nyata. Ketahui skor kecocokan, skill yang masih kurang, dan urutan
                belajar paling berdampak untuk fresh graduate dan career switcher.
              </p>
            </ScrollParallax>

            <div
              className="ka-hero-stagger relative z-30 mt-8 sm:mt-10"
              style={{ animationDelay: "160ms" }}
            >
              <QuickStartBox roles={roles} />
            </div>

            <div
              className="ka-hero-stagger relative z-10 mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm text-[var(--color-ink-secondary)]"
              style={{ animationDelay: "220ms" }}
            >
              <Link
                href="/trends"
                className="inline-flex min-h-[40px] items-center rounded-full border border-white/60 bg-white/85 px-4 font-medium text-[var(--color-ink)] underline decoration-[var(--color-zinc-300)] underline-offset-4 shadow-[0_2px_10px_rgba(9,9,11,0.06)] backdrop-blur-md transition-colors hover:bg-white hover:decoration-[var(--color-ink)]"
              >
                Atau jelajahi tren pasar kerja dulu
              </Link>
              <span className="inline-flex min-h-[40px] items-center rounded-full border border-white/60 bg-white/80 px-4 text-[var(--color-ink-secondary)] shadow-[0_2px_10px_rgba(9,9,11,0.05)] backdrop-blur-md">
                Tanpa login, file CV tidak disimpan
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Elevated Real-Data Metrics Strip below Hero (zero image overlap) */}
      <RevealOnScroll className="relative z-10 mt-6 sm:mt-8">
        <ScrollParallax mode="range" shiftY={16} scaleEdge={0.985}>
          <section
            aria-label="Ringkasan data lowongan aktif"
            className="mx-auto max-w-[1160px] px-4 pb-10 sm:px-6 sm:pb-12 lg:px-8"
          >
          <div className="surface-card-elevated overflow-hidden">
            <div className="grid grid-cols-1 divide-y divide-[var(--color-border)] md:grid-cols-3 md:divide-x md:divide-y-0">
              <div className="group relative p-6 transition-colors duration-200 hover:bg-[var(--color-surface-subtle)] sm:p-8">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px] scale-x-0 bg-[var(--color-accent)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] origin-left group-hover:scale-x-100"
                />
                <p className="text-xs font-medium text-[var(--color-ink-muted)]">
                  Lowongan yang dianalisis
                </p>
                <p className="mt-2 font-mono text-[clamp(2rem,3vw,2.75rem)] font-semibold leading-none tracking-[-0.035em] text-[var(--color-ink)]">
                  <CountUpNumber value={metadata.cleanJobCount} />
                </p>
                <p className="mt-2 text-xs text-[var(--color-ink-muted)]">
                  Data diperbarui {formatSnapshotDate(metadata.snapshotDate)}
                </p>
              </div>

              <div className="group relative p-6 transition-colors duration-200 hover:bg-[var(--color-surface-subtle)] sm:p-8">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px] scale-x-0 bg-[var(--color-accent)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] origin-left group-hover:scale-x-100"
                />
                <p className="text-xs font-medium text-[var(--color-ink-muted)]">
                  Profesi digital terpetakan
                </p>
                <p className="mt-2 font-mono text-[clamp(2rem,3vw,2.75rem)] font-semibold leading-none tracking-[-0.035em] text-[var(--color-ink)]">
                  <CountUpNumber value={roles.length} durationMs={650} />
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                  Data Analyst, Frontend, Backend, Fullstack, UI/UX, QA, dan
                  Product Manager
                </p>
              </div>

              <div className="group relative p-6 transition-colors duration-200 hover:bg-[var(--color-surface-subtle)] sm:p-8">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px] scale-x-0 bg-[var(--color-accent)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] origin-left group-hover:scale-x-100"
                />
                <p className="text-xs font-medium text-[var(--color-ink-muted)]">
                  Tiga skill paling sering muncul
                </p>
                <ul className="mt-3 space-y-2">
                  {topThreeGlobal.map((item) => (
                    <li
                      key={item.skillId}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <span className="font-medium text-[var(--color-ink)] truncate">
                        {item.skillName}
                      </span>
                      <span className="font-mono text-xs font-semibold text-[var(--color-accent)] tabular-nums shrink-0">
                        {formatPercent(item.demandRate, 1)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <DatasetNotice metadata={metadata} compact />
          </div>
          </section>
        </ScrollParallax>
      </RevealOnScroll>

      {/* Section 3: Smooth Real-Skill Ticker Marquee (pause on hover + button) */}
      <RevealOnScroll delayMs={40}>
        <SkillMarquee items={marqueeSkills} />
      </RevealOnScroll>

      {/* Section 4: Interactive Recessed #F4F4F5 Role & Skill Preview Stage */}
      <RevealOnScroll delayMs={60}>
        <section className="mx-auto max-w-[1440px] px-3 pb-16 sm:px-5 sm:pb-24">
          <div className="stage-panel px-5 py-10 sm:px-10 sm:py-14 lg:px-14 lg:py-16">
            <InteractiveRoleStage roles={roleStageList} />
          </div>
        </section>
      </RevealOnScroll>

      {/* Section 5: Interactive 5-Second Mini Skill-Gap Simulator */}
      <RevealOnScroll delayMs={60}>
        <section
          id="mini-simulator"
          className="scroll-mt-24 mx-auto max-w-[1280px] px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8"
        >
          <MiniGapSimulator
            benchmark={daEntryBenchmark}
            roleName="Data Analyst"
            versionTag={metadata.versionTag}
          />
        </section>
      </RevealOnScroll>

      {/* Section 6: Editorial Hairline-Ruled Workflow Index */}
      <RevealOnScroll delayMs={60}>
        <section className="mx-auto max-w-[1160px] px-4 pb-10 sm:px-6 sm:pb-14 lg:px-8">
          <ScrollParallax mode="range" shiftY={14}>
            <div className="mb-8 flex flex-col gap-3 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
              <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-medium leading-[1.15] tracking-[-0.025em] text-[var(--color-ink)]">
                Alur diagnostik dalam tiga tahap.
              </h2>
              <Link
                href="/analyzer"
                className="btn-primary self-start sm:self-auto"
              >
                Cek Skill-mu Sekarang
              </Link>
            </div>
          </ScrollParallax>

          <ol className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
            {WORKFLOW_INDEX.map((step) => (
              <li
                key={step.num}
                className="group grid grid-cols-1 gap-4 rounded-[12px] px-2 py-7 transition-colors duration-200 hover:bg-[var(--color-surface-subtle)] sm:grid-cols-[72px_1fr_auto] sm:items-start sm:gap-6 sm:px-4 sm:py-9"
              >
                <span className="font-mono text-sm font-semibold text-[var(--color-accent)] tabular-nums transition-transform duration-200 group-hover:translate-x-1">
                  {step.num}
                </span>
                <div className="space-y-1.5">
                  <h3 className="text-xl font-medium tracking-[-0.015em] text-[var(--color-ink)]">
                    {step.title}
                  </h3>
                  <p className="max-w-[60ch] text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                    {step.detail}
                  </p>
                </div>
                <Link
                  href={step.href}
                  className="btn-secondary self-start shrink-0"
                >
                  {step.cta}
                </Link>
              </li>
            ))}
          </ol>
        </section>
      </RevealOnScroll>
    </div>
  );
}
