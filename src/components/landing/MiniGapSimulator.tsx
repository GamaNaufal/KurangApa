"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ScrollParallax } from "@/components/shared/ScrollParallax";
import { analyzeSkillGap } from "@/lib/analyzer";
import type { RoleBenchmark } from "@/lib/types";

interface MiniGapSimulatorProps {
  benchmark: RoleBenchmark;
  roleName: string;
  versionTag: string;
}

export function MiniGapSimulator({
  benchmark,
  roleName,
  versionTag,
}: MiniGapSimulatorProps) {
  const sampleSkills = useMemo(
    () => benchmark.skills.slice(0, 6),
    [benchmark.skills]
  );

  // Pre-select the first 2 skills so the live gauge starts visibly alive.
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    sampleSkills.slice(0, 2).map((s) => s.skillId)
  );

  const result = useMemo(
    () =>
      analyzeSkillGap({
        benchmark,
        userSkillIds: selectedIds,
        snapshotVersionTag: versionTag,
      }),
    [benchmark, selectedIds, versionTag]
  );

  function toggleSkill(skillId: string) {
    setSelectedIds((prev) =>
      prev.includes(skillId)
        ? prev.filter((id) => id !== skillId)
        : [...prev, skillId]
    );
  }

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - result.matchScore / 100);
  const topMissing = result.missingSkills[0];
  const analyzerHref = `/analyzer?role=${encodeURIComponent(
    benchmark.roleSlug
  )}&level=${encodeURIComponent(benchmark.experienceLevel)}${
    selectedIds.length > 0 ? `&skills=${encodeURIComponent(selectedIds.join(","))}` : ""
  }`;

  return (
    <div className="mx-auto grid max-w-[1160px] grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
      <ScrollParallax mode="range" shiftY={10} className="space-y-5">
        <h2 className="text-[clamp(1.75rem,3.2vw,2.6rem)] font-medium leading-[1.15] tracking-[-0.025em] text-[var(--color-ink)]">
          Coba simulasinya langsung.
          <span className="text-[var(--color-ink-display-muted)]">
            {" "}
            Tanpa perlu unggah CV dulu.
          </span>
        </h2>
        <p className="max-w-[50ch] text-[0.9375rem] leading-[1.6] text-[var(--color-ink-secondary)]">
          Ketuk skill yang sudah kamu kuasai untuk posisi{" "}
          <strong className="font-semibold text-[var(--color-ink)]">
            {roleName} (Entry)
          </strong>
          . Lihat sendiri bagaimana skor kecocokanmu langsung bergerak secara
          nyata.
        </p>

        <div className="flex flex-wrap gap-2.5 pt-1" role="group" aria-label="Pilih contoh skill">
          {sampleSkills.map((sk) => {
            const active = selectedIds.includes(sk.skillId);
            return (
              <button
                key={sk.skillId}
                type="button"
                aria-pressed={active}
                onClick={() => toggleSkill(sk.skillId)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-[14px] border px-4 text-sm font-medium transition-all duration-200 ${
                  active
                    ? "border-[var(--color-status-done)] bg-[var(--color-status-done-bg)] text-[var(--color-status-done-ink)] shadow-[0_6px_14px_-8px_rgba(17,109,75,0.4)]"
                    : "border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-ink-secondary)] hover:border-[var(--color-ink)] hover:text-[var(--color-ink)]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-4 w-4 items-center justify-center rounded-[5px] border transition-colors ${
                    active
                      ? "border-[var(--color-status-done)] bg-[var(--color-status-done)] text-white"
                      : "border-[var(--color-border-strong)] bg-white"
                  }`}
                >
                  {active && (
                    <svg
                      viewBox="0 0 12 12"
                      width="10"
                      height="10"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="2.5 6.2 5 8.7 9.5 3.5" />
                    </svg>
                  )}
                </span>
                <span>{sk.skillName}</span>
              </button>
            );
          })}
        </div>

        <div className="pt-2">
          <Link href={analyzerHref} className="btn-primary">
            Lanjut dengan Skill Ini
          </Link>
        </div>
      </ScrollParallax>

      <ScrollParallax mode="range" shiftY={28} scaleEdge={0.965}>
        <div className="surface-card-elevated p-7 sm:p-9 flex flex-col items-center text-center gap-5">
        <div className="relative h-36 w-36 sm:h-40 sm:w-40">
          <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="#ECECEE"
              strokeWidth="12"
            />
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={result.matchScore >= 50 ? "#116D4B" : "#C83713"}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeOffset}
              style={{
                transition:
                  "stroke-dashoffset 520ms cubic-bezier(0.22, 1, 0.36, 1), stroke 300ms ease",
              }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-4xl font-semibold leading-none tracking-[-0.04em] text-[var(--color-ink)] tabular-nums">
              {result.matchScore}%
            </span>
            <span className="mt-1 text-[11px] font-medium text-[var(--color-ink-muted)]">
              Kecocokan
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-sm font-medium text-[var(--color-ink)]">
            <span className="font-mono font-semibold tabular-nums">
              {result.matchedCount}
            </span>{" "}
            dari{" "}
            <span className="font-mono font-semibold tabular-nums">
              {result.benchmarkCount}
            </span>{" "}
            skill utama terpenuhi
          </p>
          {topMissing ? (
            <p className="text-xs leading-relaxed text-[var(--color-ink-muted)] max-w-[36ch]">
              Prioritas berikutnya:{" "}
              <strong className="font-semibold text-[var(--color-accent)]">
                pelajari {topMissing.skillName}
              </strong>
              .
            </p>
          ) : (
            <p className="text-xs font-medium text-[var(--color-status-done-ink)]">
              Seluruh skill utama pada contoh ini sudah tercakup.
            </p>
          )}
        </div>
      </div>
      </ScrollParallax>
    </div>
  );
}
