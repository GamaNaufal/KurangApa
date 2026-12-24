"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CustomSelect } from "@/components/shared/CustomSelect";
import { DatasetNotice } from "@/components/shared/DatasetNotice";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { ScrollParallax } from "@/components/shared/ScrollParallax";
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  LowSampleBadge,
} from "@/components/shared/StateViews";
import { LevelComparisonChart } from "@/components/trends/LevelComparisonChart";
import { TopSkillsChart } from "@/components/trends/TopSkillsChart";
import { WorkModeChart } from "@/components/trends/WorkModeChart";
import {
  EXPERIENCE_LEVEL_LABEL,
  EXPERIENCE_LEVEL_OPTIONS,
} from "@/lib/constants";
import { getMarketRepository } from "@/lib/repositories";
import type {
  DatasetSnapshotMeta,
  ExperienceComparisonPoint,
  ExperienceLevel,
  RoleSlug,
  RoleSummary,
  SkillCohortMetrics,
  WorkModeStat,
} from "@/lib/types";

interface TrendsClientProps {
  metadata: DatasetSnapshotMeta;
  roles: RoleSummary[];
  initialMetrics: SkillCohortMetrics;
  initialWorkModes: WorkModeStat[];
  initialComparison: ExperienceComparisonPoint[];
}

export function TrendsClient({
  metadata,
  roles,
  initialMetrics,
  initialWorkModes,
  initialComparison,
}: TrendsClientProps) {
  const [role, setRole] = useState<RoleSlug | "all">("all");
  const [level, setLevel] = useState<ExperienceLevel>("all");
  const [metrics, setMetrics] = useState<SkillCohortMetrics>(initialMetrics);
  const [workModes, setWorkModes] = useState<WorkModeStat[]>(initialWorkModes);
  const [comparison, setComparison] =
    useState<ExperienceComparisonPoint[]>(initialComparison);
  const [metricView, setMetricView] = useState<"demand" | "tfidf">("demand");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (role === "all" && level === "all" && reloadTick === 0) return;
    let active = true;
    const repo = getMarketRepository();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [nextMetrics, nextWorkModes, nextComp] = await Promise.all([
          repo.getMarketSkillMetrics(role, level),
          repo.getWorkModeStats(role, level),
          repo.getExperienceComparison(role),
        ]);
        if (!active) return;
        setMetrics(nextMetrics);
        setWorkModes(nextWorkModes);
        setComparison(nextComp);
      } catch {
        if (!active) return;
        setError("Gagal memuat data tren pasar untuk filter ini.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [role, level, reloadTick]);

  const roleLabel =
    role === "all"
      ? "Semua Profesi"
      : roles.find((r) => r.slug === role)?.name ?? role;
  const analyzerRole = role === "all" ? roles[0]?.slug ?? "data-analyst" : role;
  const analyzerLevel = level === "all" ? "entry" : level;

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <DatasetNotice metadata={metadata} compact />

        <div className="surface-card-elevated relative z-20 p-4 sm:p-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:flex-wrap flex-1">
            <div className="w-full sm:w-64">
              <label
                htmlFor="trends-role-filter"
                className="mb-1.5 block text-xs font-medium text-[var(--color-ink-muted)]"
              >
                Filter Profesi
              </label>
              <CustomSelect
                id="trends-role-filter"
                value={role}
                onChange={(val) => setRole(val as RoleSlug | "all")}
                options={[
                  { value: "all", label: "Semua Profesi" },
                  ...roles.map((r) => ({ value: r.slug, label: r.name })),
                ]}
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[var(--color-ink-muted)]">
                Level Pengalaman
              </span>
              <div
                className="flex flex-wrap gap-1.5"
                role="group"
                aria-label="Filter level pengalaman"
              >
                {EXPERIENCE_LEVEL_OPTIONS.map((opt) => {
                  const selected = level === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setLevel(opt.value)}
                      className={`min-h-[44px] rounded-[12px] border px-3.5 text-xs font-medium transition-colors sm:text-sm ${
                        selected
                          ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-white"
                          : "border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-ink-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-ink)]"
                      }`}
                    >
                      {opt.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <Link
            href={`/analyzer?role=${encodeURIComponent(analyzerRole)}&level=${encodeURIComponent(analyzerLevel)}`}
            className="btn-primary shrink-0 self-start lg:self-end"
          >
            Cek Kecocokan untuk Peran Ini
          </Link>
        </div>
      </div>

      {error ? (
        <ErrorState
          title="Gagal memuat tren pasar"
          description={error}
          onRetry={() => setReloadTick((t) => t + 1)}
        />
      ) : loading ? (
        <LoadingSkeleton label="Memuat grafik tren pasar kerja..." />
      ) : metrics.cohortTotal === 0 ? (
        <EmptyState
          title="Tidak ada lowongan pada kombinasi filter ini"
          description="Coba pilih level pengalaman Semua atau pindah ke profesi lain untuk melihat distribusi skill."
          action={
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setRole("all");
                setLevel("all");
              }}
            >
              Reset Filter
            </button>
          }
        />
      ) : (
        <div className="space-y-6 ka-fade-in">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.45fr_1fr] lg:items-start">
            <TopSkillsChart
              metrics={metrics.metrics}
              cohortLabel={`${roleLabel} · ${EXPERIENCE_LEVEL_LABEL[level]}`}
              view={metricView}
              onViewChange={setMetricView}
            />

            <div className="space-y-6">
              <div className="group relative overflow-hidden surface-card-elevated p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 transition-colors duration-200 hover:bg-[var(--color-surface-subtle)]">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-[var(--color-accent)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                />
                <div>
                  <p className="text-xs font-medium text-[var(--color-ink-muted)]">
                    Jumlah lowongan pada filter ini
                  </p>
                  <p className="mt-1 font-mono text-3xl font-semibold text-[var(--color-ink)] tabular-nums">
                    {metrics.cohortTotal}
                    <span className="ml-2 font-sans text-sm font-normal text-[var(--color-ink-muted)]">
                      lowongan
                    </span>
                  </p>
                </div>
                {metrics.isLowSample && (
                  <LowSampleBadge count={metrics.cohortTotal} />
                )}
              </div>

              <WorkModeChart
                stats={workModes}
                cohortTotal={metrics.cohortTotal}
              />
            </div>
          </div>

          <RevealOnScroll delayMs={40}>
            <section className="stage-panel p-4 sm:p-6 lg:p-8">
              <ScrollParallax mode="range" shiftY={16} scaleEdge={0.988}>
                <LevelComparisonChart points={comparison} roleLabel={roleLabel} />
              </ScrollParallax>
            </section>
          </RevealOnScroll>
        </div>
      )}
    </div>
  );
}
