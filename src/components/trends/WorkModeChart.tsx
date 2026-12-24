import React from "react";
import { WORK_MODE_META, formatPercent } from "@/lib/constants";
import type { WorkModeStat } from "@/lib/types";

interface WorkModeChartProps {
  stats: WorkModeStat[];
  cohortTotal: number;
}

const KNOWN_MODES = ["remote", "hybrid", "onsite"] as const;

export function WorkModeChart({ stats, cohortTotal }: WorkModeChartProps) {
  const byMode = new Map(stats.map((s) => [s.workMode, s.postingCount]));
  const knownTotal = KNOWN_MODES.reduce(
    (acc, key) => acc + (byMode.get(key) ?? 0),
    0
  );
  const unspecifiedCount = byMode.get("unspecified") ?? 0;

  return (
    <article className="surface-card-elevated p-5 sm:p-7 space-y-5">
      <div>
        <h2 className="text-xl font-medium tracking-[-0.015em] text-[var(--color-ink)]">
          Bagaimana sebaran sistem kerja?
        </h2>
        <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
          Proporsi Remote, Hybrid, dan On-site pada lowongan yang mencantumkan
          sistem kerja.
        </p>
      </div>

      {knownTotal === 0 ? (
        <div className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-5 text-sm text-[var(--color-ink-muted)]">
          Tidak ada lowongan pada filter ini yang mencantumkan keterangan sistem
          kerja secara eksplisit.
        </div>
      ) : (
        <>
          <div
            className="flex h-5 w-full overflow-hidden rounded-full bg-[var(--color-surface-recessed)]"
            role="img"
            aria-label={KNOWN_MODES.map((key) => {
              const count = byMode.get(key) ?? 0;
              return `${WORK_MODE_META[key].label} ${formatPercent(
                count / knownTotal,
                0
              )}`;
            }).join(", ")}
          >
            {KNOWN_MODES.map((key) => {
              const count = byMode.get(key) ?? 0;
              if (count === 0) return null;
              const pct = (count / knownTotal) * 100;
              return (
                <div
                  key={key}
                  style={{
                    width: `${pct}%`,
                    backgroundColor: WORK_MODE_META[key].color,
                  }}
                  title={`${WORK_MODE_META[key].label}: ${count} (${pct.toFixed(1)}%)`}
                />
              );
            })}
          </div>

          <ul className="space-y-3">
            {KNOWN_MODES.map((key) => {
              const count = byMode.get(key) ?? 0;
              const share = count / knownTotal;
              return (
                <li
                  key={key}
                  className="flex items-center justify-between gap-3 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-4 py-3 transition-colors duration-200 hover:bg-[var(--color-surface)]"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-3 w-3 rounded-[4px] shrink-0"
                      style={{ backgroundColor: WORK_MODE_META[key].color }}
                    />
                    <span className="text-sm font-medium text-[var(--color-ink)]">
                      {WORK_MODE_META[key].label}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-xs text-[var(--color-ink-muted)] tabular-nums">
                      {count} lowongan
                    </span>
                    <span className="w-12 text-right font-mono text-sm font-semibold text-[var(--color-ink)] tabular-nums">
                      {formatPercent(share, 1)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <p className="border-t border-[var(--color-border)] pt-3.5 text-xs leading-relaxed text-[var(--color-ink-muted)]">
        Cakupan data: sistem kerja tercantum pada{" "}
        <span className="font-mono font-semibold text-[var(--color-ink)] tabular-nums">
          {knownTotal}
        </span>{" "}
        dari{" "}
        <span className="font-mono font-semibold text-[var(--color-ink)] tabular-nums">
          {cohortTotal}
        </span>{" "}
        lowongan ({unspecifiedCount} lowongan tidak menyebutkan sistem kerja).
      </p>
    </article>
  );
}
