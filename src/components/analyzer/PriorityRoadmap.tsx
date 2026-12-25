"use client";

import React from "react";
import Link from "next/link";
import { PRIORITY_STAGE_META, formatPercent } from "@/lib/constants";
import type { PriorityStage, SkillGapResult } from "@/lib/types";

interface PriorityRoadmapProps {
  result: SkillGapResult;
  selectedPlanSkillIds: string[];
  roleName: string;
  onTogglePlanSkill: (skillId: string) => void;
  onSelectDefaultPlan: () => void;
  onSelectAllMissing: () => void;
  onRecheckInput: () => void;
}

const STAGE_ORDER: PriorityStage[] = [1, 2, 3];

export function PriorityRoadmap({
  result,
  selectedPlanSkillIds,
  roleName,
  onTogglePlanSkill,
  onSelectDefaultPlan,
  onSelectAllMissing,
  onRecheckInput,
}: PriorityRoadmapProps) {
  if (result.missingSkills.length === 0) {
    return (
      <div className="rounded-[24px] border border-[#b9e0cc] bg-[var(--color-status-done-bg)] p-6 sm:p-8 text-[var(--color-status-done-ink)] space-y-4">
        <div className="space-y-2">
          <h2 className="text-xl font-medium text-[var(--color-status-done-ink)]">
            Seluruh skill utama sudah terpenuhi
          </h2>
          <p className="text-sm leading-relaxed">
            Profil skill kamu sudah mencakup seluruh skill utama untuk posisi{" "}
            <strong>{roleName}</strong> pada level ini. Kamu bisa mencoba target
            level lebih tinggi.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={onRecheckInput} className="btn-primary">
            Ubah Target Level
          </button>
          <Link href="/learn" className="btn-secondary">
            Buka Program Belajar
          </Link>
        </div>
      </div>
    );
  }

  const selectedPlanSet = new Set(selectedPlanSkillIds);
  const allMissingSelected =
    result.missingSkills.length > 0 &&
    selectedPlanSet.size === result.missingSkills.length;

  return (
    <section aria-label="Skill yang masih kurang" className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-xl font-medium tracking-[-0.015em] text-[var(--color-ink)] sm:text-2xl">
            Skill yang Masih Kurang
          </h2>
          <p className="text-sm text-[var(--color-ink-muted)]">
            Pilih skill yang ingin dipelajari, lalu tekan{" "}
            <strong className="font-medium text-[var(--color-ink)]">
              Mulai Program Belajar
            </strong>{" "}
            untuk masuk ke materi dan kuisnya.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="font-mono text-xs font-medium text-[var(--color-ink-secondary)] tabular-nums">
            {selectedPlanSet.size}/{result.missingSkills.length} dipilih
          </span>
          <button
            type="button"
            onClick={
              allMissingSelected ? onSelectDefaultPlan : onSelectAllMissing
            }
            className="text-xs font-semibold text-[var(--color-ink)] underline underline-offset-4 transition-colors hover:text-[var(--color-accent)]"
          >
            {allMissingSelected ? "Hanya Tahap 1" : "Pilih Semua"}
          </button>
        </div>
      </div>

      {STAGE_ORDER.map((stage) => {
        const items = result.stages[stage];
        if (items.length === 0) return null;
        const meta = PRIORITY_STAGE_META[stage];

        return (
          <div key={stage} className="space-y-3">
            <div className="flex flex-col gap-1 border-b border-[var(--color-border)] pb-2.5 sm:flex-row sm:items-baseline sm:justify-between">
              <h3 className="text-base font-semibold text-[var(--color-ink)]">
                {meta.label}
              </h3>
              <p className="text-xs text-[var(--color-ink-muted)] max-w-md">
                {meta.description}
              </p>
            </div>

            <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {items.map((item) => {
                const isPlanned = selectedPlanSet.has(item.skillId);

                return (
                  <li key={item.skillId}>
                    <label
                      style={
                        isPlanned
                          ? {
                              borderColor: "var(--color-ink)",
                              backgroundColor: "var(--color-surface-subtle)",
                            }
                          : undefined
                      }
                      className="surface-card flex h-full cursor-pointer items-start gap-3.5 p-4 transition-colors hover:bg-[var(--color-surface-subtle)]"
                    >
                      <input
                        type="checkbox"
                        checked={isPlanned}
                        onChange={() => onTogglePlanSkill(item.skillId)}
                        aria-label={`Masukkan ${item.skillName} ke program belajar`}
                        className="mt-1 h-4 w-4 shrink-0 accent-[#c83713]"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="text-sm font-semibold text-[var(--color-ink)] sm:text-base">
                            {item.skillName}
                          </span>
                          <span className="font-mono text-xs font-semibold text-[var(--color-accent)] tabular-nums">
                            {formatPercent(item.demandRate, 0)} lowongan
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                          {item.reason}
                        </p>
                      </div>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
