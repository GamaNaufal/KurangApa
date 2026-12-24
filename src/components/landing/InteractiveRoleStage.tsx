"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ScrollParallax } from "@/components/shared/ScrollParallax";
import { formatPercent } from "@/lib/constants";
import type { RoleSlug, SkillMetric } from "@/lib/types";

export interface RoleStageData {
  slug: RoleSlug;
  name: string;
  shortDescription: string;
  cohortTotal: number;
  topSkills: SkillMetric[];
}

interface InteractiveRoleStageProps {
  roles: RoleStageData[];
}

export function InteractiveRoleStage({ roles }: InteractiveRoleStageProps) {
  const [activeSlug, setActiveSlug] = useState<RoleSlug>(
    roles[0]?.slug ?? "data-analyst"
  );
  const activeRole = roles.find((r) => r.slug === activeSlug) ?? roles[0];

  if (!activeRole) return null;

  return (
    <div className="mx-auto grid max-w-[1160px] grid-cols-1 items-start gap-10 lg:grid-cols-[0.86fr_1.14fr] lg:gap-12">
      <ScrollParallax mode="range" shiftY={12} className="space-y-6">
        <div className="space-y-4">
          <h2 className="text-[clamp(1.75rem,3.2vw,2.75rem)] font-medium leading-[1.14] tracking-[-0.025em] text-[var(--color-ink)]">
            Bukan sekadar hitung kata kunci.
            <span className="text-[var(--color-ink-display-muted)]">
              {" "}
              Diukur dari yang paling dicari dan paling jadi kunci.
            </span>
          </h2>
          <p className="max-w-[46ch] text-[0.9375rem] leading-[1.6] text-[var(--color-ink-secondary)]">
            Pilih profesi di bawah untuk langsung melihat 5 skill teratasnya.
            Penilaian menggabungkan seberapa sering skill diminta (65%) dan
            peran skill itu sebagai kunci posisi pilihanmu (35%).
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Pilih profesi untuk pratinjau skill"
          className="flex flex-wrap gap-2"
        >
          {roles.map((r) => {
            const selected = r.slug === activeRole.slug;
            return (
              <button
                key={r.slug}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveSlug(r.slug)}
                className={`min-h-[40px] rounded-[12px] border px-3.5 text-xs font-medium transition-all duration-200 sm:text-sm ${
                  selected
                    ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-white shadow-[0_6px_16px_-6px_rgba(9,9,11,0.35)]"
                    : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-ink)]"
                }`}
              >
                {r.name}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href={`/analyzer?role=${encodeURIComponent(activeRole.slug)}&level=entry`}
            className="btn-primary"
          >
            Cek {activeRole.name}
          </Link>
          <Link href="/methodology" className="btn-secondary">
            Lihat Cara Kerja
          </Link>
        </div>
      </ScrollParallax>

      <ScrollParallax mode="range" shiftY={30} scaleEdge={0.975}>
        <div className="surface-card p-6 sm:p-8 shadow-[0_24px_48px_-32px_rgba(9,9,11,0.14)]">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--color-border)] pb-4">
          <div key={activeRole.slug} className="ka-fade-in">
            <h3 className="text-base font-semibold text-[var(--color-ink)]">
              {activeRole.name}
            </h3>
            <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
              5 skill teratas dari{" "}
              <span className="font-mono font-medium text-[var(--color-ink)] tabular-nums">
                {activeRole.cohortTotal}
              </span>{" "}
              lowongan
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-[var(--color-ink-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-[2px] bg-[var(--color-accent)]"
              />
              Sering dicari
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-[2px] bg-[var(--color-series-tfidf)]"
              />
              Skill kunci
            </span>
          </div>
        </div>

        <div key={`${activeRole.slug}-bars`} className="mt-5 space-y-4 ka-fade-in">
          {activeRole.topSkills.map((skill) => (
            <div key={skill.skillId} className="space-y-1.5">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-medium text-[var(--color-ink)]">
                  {skill.skillName}
                </span>
                <span className="shrink-0 whitespace-nowrap font-mono text-xs text-[var(--color-ink-muted)] tabular-nums">
                  Skor {skill.importanceScore.toFixed(2)}
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--color-surface-recessed)]">
                    <div
                      className="h-full rounded-full bg-[var(--color-accent)] ka-bar-fill"
                      style={{ width: `${Math.round(skill.demandRate * 100)}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-[11px] text-[var(--color-ink-secondary)] tabular-nums">
                    {formatPercent(skill.demandRate)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--color-surface-recessed)]">
                    <div
                      className="h-full rounded-full bg-[var(--color-series-tfidf)] ka-bar-fill"
                      style={{ width: `${Math.round(skill.tfidfNorm * 100)}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-[11px] text-[var(--color-ink-secondary)] tabular-nums">
                    {skill.tfidfNorm.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      </ScrollParallax>
    </div>
  );
}
