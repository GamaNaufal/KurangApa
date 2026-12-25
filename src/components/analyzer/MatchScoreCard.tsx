"use client";

import React from "react";
import { LowSampleBadge } from "@/components/shared/StateViews";
import { EXPERIENCE_LEVEL_LABEL } from "@/lib/constants";
import type { SkillGapResult } from "@/lib/types";

interface MatchScoreCardProps {
  result: SkillGapResult;
  roleName: string;
  selectedPlanCount: number;
  saving: boolean;
  saveFeedback: string | null;
  isEmptyInput?: boolean;
  onTakePlan: () => void;
  historicalBanner?: {
    savedScore: number;
    savedVersion: string;
  } | null;
}

export function MatchScoreCard({
  result,
  roleName,
  selectedPlanCount,
  saving,
  saveFeedback,
  isEmptyInput = false,
  onTakePlan,
  historicalBanner,
}: MatchScoreCardProps) {
  const hasMissingSkills = result.missingSkills.length > 0;

  return (
    <section
      aria-label="Hasil skor kecocokan"
      className="surface-card-elevated p-5 sm:p-7 space-y-5"
    >
      {historicalBanner && (
        <div
          role="status"
          className="rounded-[14px] border border-[#cad8ec] bg-[var(--color-series-tfidf-bg)] px-4 py-2.5 text-xs leading-relaxed text-[var(--color-series-tfidf)]"
        >
          Dihitung ulang dengan data terbaru. Skor sebelumnya:{" "}
          <span className="font-mono font-semibold tabular-nums">
            {historicalBanner.savedScore}%
          </span>
          .
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-medium text-[var(--color-ink-muted)]">
              Skor kecocokan untuk {roleName} (
              {EXPERIENCE_LEVEL_LABEL[result.experienceLevel]})
            </p>
            {result.isLowSample && <LowSampleBadge count={result.cohortTotal} />}
          </div>
          <div className="flex flex-wrap items-baseline gap-3">
            <p
              data-testid="match-score-value"
              className="font-mono text-[clamp(2.75rem,5vw,3.75rem)] font-semibold leading-none tracking-[-0.04em] text-[var(--color-ink)] tabular-nums"
            >
              {result.matchScore}%
            </p>
            <p className="text-sm text-[var(--color-ink-secondary)]">
              <span className="font-mono font-semibold text-[var(--color-ink)] tabular-nums">
                {result.matchedCount}
              </span>{" "}
              dari{" "}
              <span className="font-mono font-semibold text-[var(--color-ink)] tabular-nums">
                {result.benchmarkCount}
              </span>{" "}
              skill utama terpenuhi
            </p>
          </div>
        </div>

        {hasMissingSkills && (
          <button
            type="button"
            onClick={onTakePlan}
            disabled={saving || selectedPlanCount === 0}
            className="btn-primary shrink-0 self-start"
          >
            {saving
              ? "Menyiapkan..."
              : selectedPlanCount > 0
                ? `Mulai Program Belajar (${selectedPlanCount})`
                : "Pilih Minimal 1 Skill"}
          </button>
        )}
      </div>

      <div className="space-y-2">
        <div className="relative h-3 w-full overflow-hidden rounded-full bg-[var(--color-surface-recessed)]">
          <div
            className="relative h-full rounded-full bg-[var(--color-accent)] transition-[width] duration-300"
            style={{ width: `${result.matchScore}%` }}
          />
        </div>
        {hasMissingSkills && selectedPlanCount > 0 && (
          <p className="text-xs text-[var(--color-ink-muted)]">
            {selectedPlanCount} skill sudah dipilih di bawah. Kamu bisa menambah
            atau mengurangi pilihan sebelum menekan{" "}
            <strong className="font-medium text-[var(--color-ink)]">
              Mulai Program Belajar
            </strong>
            .
          </p>
        )}
      </div>

      {isEmptyInput && (
        <div
          role="status"
          className="rounded-[14px] border border-[#f2d7a4] bg-[var(--color-status-progress-bg)] px-4 py-2.5 text-xs leading-relaxed text-[var(--color-status-progress-ink)]"
        >
          Kamu belum memasukkan skill apa pun. Daftar di bawah menampilkan
          seluruh skill utama posisi ini agar kamu bisa mulai belajar dari nol,
          atau kembali ke langkah <strong>1 Masukkan Skill</strong>.
        </div>
      )}

      {saveFeedback && (
        <div
          role="alert"
          className="rounded-[12px] border border-[#f3cbbd] bg-[var(--color-accent-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--color-accent-soft-ink)]"
        >
          {saveFeedback}
        </div>
      )}

      {result.usedSmallCohortFallback && (
        <p className="text-xs leading-relaxed text-[var(--color-status-progress-ink)]">
          Catatan: jumlah lowongan untuk pilihan ini masih sedikit, sehingga
          daftar skill diambil dari hingga 10 skill paling relevan yang tersedia.
        </p>
      )}
    </section>
  );
}
