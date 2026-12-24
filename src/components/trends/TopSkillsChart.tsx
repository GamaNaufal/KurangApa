"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatPercent } from "@/lib/constants";
import type { SkillMetric } from "@/lib/types";

interface TopSkillsChartProps {
  metrics: SkillMetric[];
  cohortLabel: string;
  view: "demand" | "tfidf";
  onViewChange: (view: "demand" | "tfidf") => void;
}

export function TopSkillsChart({
  metrics,
  cohortLabel,
  view,
  onViewChange,
}: TopSkillsChartProps) {

  const sorted = [...metrics]
    .sort((a, b) =>
      view === "demand"
        ? b.demandRate - a.demandRate || b.importanceScore - a.importanceScore
        : b.tfidfNorm - a.tfidfNorm || b.importanceScore - a.importanceScore
    )
    .slice(0, 12);

  const chartData = sorted.map((m) => ({
    name: m.skillName,
    value:
      view === "demand"
        ? Math.round(m.demandRate * 1000) / 10
        : Math.round(m.tfidfNorm * 100) / 100,
    demandPct: formatPercent(m.demandRate, 1),
    tfidfNorm: m.tfidfNorm.toFixed(2),
    postingCount: m.postingCount,
    cohortTotal: m.cohortTotal,
  }));

  const chartHeight = Math.max(300, chartData.length * 36 + 40);

  return (
    <article className="surface-card-elevated p-5 sm:p-7 flex flex-col gap-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-medium tracking-[-0.015em] text-[var(--color-ink)]">
            Skill apa yang paling sering diminta lowongan?
          </h2>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
            {view === "demand"
              ? `12 skill yang paling sering muncul pada ${cohortLabel}`
              : `12 skill kunci yang membedakan ${cohortLabel} dibanding posisi lain`}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Pilih metrik grafik skill"
          className="relative grid grid-cols-2 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface-recessed)] p-1 self-start shrink-0"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-[10px] bg-[var(--color-surface)] shadow-[0_1px_2px_rgba(9,9,11,0.08)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              transform:
                view === "tfidf"
                  ? "translate3d(100%, 0, 0)"
                  : "translate3d(0%, 0, 0)",
            }}
          />
          <button
            type="button"
            role="tab"
            aria-selected={view === "demand"}
            onClick={() => onViewChange("demand")}
            className={`relative z-10 min-h-[36px] rounded-[10px] px-3 text-xs font-medium whitespace-nowrap transition-colors duration-200 sm:text-sm ${
              view === "demand"
                ? "text-[var(--color-ink)]"
                : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
            }`}
          >
            Sering Dicari
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === "tfidf"}
            onClick={() => onViewChange("tfidf")}
            className={`relative z-10 min-h-[36px] rounded-[10px] px-3 text-xs font-medium whitespace-nowrap transition-colors duration-200 sm:text-sm ${
              view === "tfidf"
                ? "text-[var(--color-ink)]"
                : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
            }`}
          >
            Skill Kunci
          </button>
        </div>
      </div>

      <div style={{ width: "100%", height: chartHeight }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 4, right: 24, bottom: 4, left: 8 }}
          >
            <CartesianGrid
              stroke="#E4E4E7"
              strokeDasharray="3 3"
              horizontal={false}
            />
            <XAxis
              type="number"
              domain={view === "demand" ? [0, 100] : [0, 1]}
              tick={{ fill: "#52525B", fontSize: 12 }}
              tickFormatter={(val: number) =>
                view === "demand" ? `${val}%` : val.toFixed(1)
              }
              axisLine={{ stroke: "#E4E4E7" }}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={132}
              tick={{ fill: "#09090B", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "rgba(244, 244, 245, 0.75)" }}
              contentStyle={{
                backgroundColor: "#FFFFFF",
                borderColor: "#E4E4E7",
                borderRadius: "14px",
                fontSize: "13px",
                color: "#09090B",
              }}
              formatter={(_val, _name, item) => {
                const payload = item?.payload as (typeof chartData)[number] | undefined;
                if (!payload) return ["", ""];
                return view === "demand"
                  ? [
                      `${payload.demandPct} (${payload.postingCount}/${payload.cohortTotal} lowongan)`,
                      "Sering dicari",
                    ]
                  : [`Skor ${payload.tfidfNorm} (skala 0-1)`, "Skill kunci"];
              }}
            />
            <Bar
              dataKey="value"
              radius={[0, 8, 8, 0]}
              barSize={20}
              isAnimationActive={false}
            >
              {chartData.map((entry, idx) => (
                <Cell
                  key={entry.name}
                  fill={
                    view === "demand"
                      ? idx < 3
                        ? "#C83713"
                        : "#09090B"
                      : idx < 3
                        ? "#2B4C7E"
                        : "#3F3F46"
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <details className="group border-t border-[var(--color-border)] pt-3">
        <summary className="inline-flex min-h-[40px] list-none items-center gap-1.5 text-xs font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] [&::-webkit-details-marker]:hidden">
          <svg
            viewBox="0 0 16 16"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="shrink-0 transition-transform duration-150 group-open:rotate-180"
          >
            <polyline points="4 6 8 10 12 6" />
          </svg>
          <span>Lihat ringkasan tabel angka (aksesibel pembaca layar)</span>
        </summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[360px] text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-[var(--color-ink-muted)]">
                <th className="py-2 pr-3 font-medium">Skill</th>
                <th className="py-2 px-3 font-medium text-right">Sering Dicari</th>
                <th className="py-2 px-3 font-medium text-right">Skill Kunci</th>
                <th className="py-2 pl-3 font-medium text-right">Jumlah</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {sorted.map((m) => (
                <tr key={m.skillId}>
                  <td className="py-2 pr-3 font-medium text-[var(--color-ink)]">
                    {m.skillName}
                  </td>
                  <td className="py-2 px-3 text-right font-mono tabular-nums">
                    {formatPercent(m.demandRate, 1)}
                  </td>
                  <td className="py-2 px-3 text-right font-mono tabular-nums">
                    {m.tfidfNorm.toFixed(2)}
                  </td>
                  <td className="py-2 pl-3 text-right font-mono tabular-nums text-[var(--color-ink-muted)]">
                    {m.postingCount}/{m.cohortTotal}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </article>
  );
}
