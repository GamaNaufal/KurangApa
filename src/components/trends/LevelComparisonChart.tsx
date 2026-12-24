import React from "react";
import { EXPERIENCE_LEVEL_LABEL, formatPercent } from "@/lib/constants";
import type { ExperienceComparisonPoint } from "@/lib/types";

interface LevelComparisonChartProps {
  points: ExperienceComparisonPoint[];
  roleLabel: string;
}

const LEVELS = ["entry", "junior", "mid", "senior"] as const;

export function LevelComparisonChart({
  points,
  roleLabel,
}: LevelComparisonChartProps) {
  return (
    <div className="surface-card-elevated p-5 sm:p-8 space-y-6">
      <div>
        <h2 className="text-xl font-medium tracking-[-0.015em] text-[var(--color-ink)] sm:text-2xl">
          Skill apa yang membedakan level Entry hingga Senior?
        </h2>
        <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
          Persentase permintaan lowongan per level pengalaman untuk {roleLabel}.
          Cocok untuk memprioritaskan bekal awal dibanding skill lanjutan.
        </p>
        <p className="mt-1.5 text-xs font-medium text-[var(--color-ink-muted)] sm:hidden">
          Geser tabel ke samping untuk melihat semua level.
        </p>
      </div>

      {points.length === 0 ? (
        <p className="text-sm text-[var(--color-ink-muted)]">
          Belum ada data perbandingan lintas level untuk profesi ini.
        </p>
      ) : (
        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full min-w-[540px] border-separate border-spacing-y-2 text-left text-sm">
            <thead>
              <tr className="text-xs font-medium text-[var(--color-ink-muted)]">
                <th className="pb-2 pr-4">Skill Inti</th>
                {LEVELS.map((lvl) => {
                  const n =
                    points[0]?.levels.find((l) => l.experienceLevel === lvl)
                      ?.cohortTotal ?? 0;
                  return (
                    <th key={lvl} className="pb-2 px-2 text-center">
                      <span className="block text-[var(--color-ink)]">
                        {EXPERIENCE_LEVEL_LABEL[lvl]}
                      </span>
                      <span className="font-mono text-[11px] font-normal tabular-nums">
                        {n} lowongan
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {points.map((point) => (
                <tr key={point.skillId}>
                  <td className="py-2 pr-4 font-medium text-[var(--color-ink)]">
                    {point.skillName}
                  </td>
                  {LEVELS.map((lvl) => {
                    const entry = point.levels.find(
                      (l) => l.experienceLevel === lvl
                    );
                    const rate = entry?.demandRate ?? 0;
                    const cellStyle =
                      rate >= 0.7
                        ? "bg-[var(--color-accent)] text-white"
                        : rate >= 0.45
                          ? "bg-[var(--color-ink)] text-white"
                          : rate >= 0.2
                            ? "bg-[var(--color-series-tfidf-bg)] text-[var(--color-series-tfidf)] border border-[#cad8ec]"
                            : "bg-[var(--color-surface-recessed)] text-[var(--color-ink-muted)]";

                    return (
                      <td key={lvl} className="px-1.5 py-1 text-center">
                        <div
                          className={`mx-auto flex h-10 max-w-[116px] items-center justify-center rounded-[12px] font-mono text-xs font-semibold tabular-nums ${cellStyle}`}
                        >
                          {formatPercent(rate, 0)}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--color-border)] pt-4 text-xs text-[var(--color-ink-muted)]">
        <span className="font-medium text-[var(--color-ink)]">Keterangan intensitas:</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[3px] bg-[var(--color-accent)]" aria-hidden="true" />
          &gt;= 70% (Wajib)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[3px] bg-[var(--color-ink)]" aria-hidden="true" />
          45-69% (Tinggi)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[3px] border border-[#cad8ec] bg-[var(--color-series-tfidf-bg)]" aria-hidden="true" />
          20-44% (Menengah)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[3px] bg-[var(--color-surface-recessed)]" aria-hidden="true" />
          &lt; 20% (Jarang)
        </span>
      </div>
    </div>
  );
}
