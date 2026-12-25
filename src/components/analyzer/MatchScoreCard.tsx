"use client";

import React from "react";
import Link from "next/link";
import { LowSampleBadge } from "@/components/shared/StateViews";
import { EXPERIENCE_LEVEL_LABEL } from "@/lib/constants";
import type { SkillGapResult } from "@/lib/types";

interface MatchScoreCardProps {
  result: SkillGapResult;
  roleName: string;
  projectedScore: number;
  completedMissingCount: number;
  saving: boolean;
  saveFeedback: string | null;
  saveSuccess?: boolean;
  isEmptyInput?: boolean;
  showSyncHint?: boolean;
  onSave: () => void;
  historicalBanner?: {
    savedScore: number;
    savedVersion: string;
  } | null;
}

export function MatchScoreCard({
  result,
  roleName,
  projectedScore,
  completedMissingCount,
  saving,
  saveFeedback,
  saveSuccess = false,
  isEmptyInput = false,
  showSyncHint = false,
  onSave,
  historicalBanner,
}: MatchScoreCardProps) {
  const scoreLift = projectedScore - result.matchScore;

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
          Dihitung ulang dengan data terbaru. Skor saat kamu menyimpan analisis
          sebelumnya:{" "}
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
              Skor kecocokan untuk {roleName} ({EXPERIENCE_LEVEL_LABEL[result.experienceLevel]})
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

        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="btn-primary shrink-0 self-start"
        >
          {saving ? "Menyimpan..." : "Simpan Hasil Analisis"}
        </button>
      </div>

      <div className="space-y-2">
        <div className="relative h-3.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-recessed)]">
          {scoreLift > 0 && (
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-[#9ad5b7] transition-[width] duration-300"
              style={{ width: `${projectedScore}%` }}
            />
          )}
          <div
            className="relative h-full rounded-full bg-[var(--color-accent)] transition-[width] duration-300"
            style={{ width: `${result.matchScore}%` }}
          />
        </div>

        {scoreLift > 0 ? (
          <div
            role="status"
            data-testid="projected-score-banner"
            className="inline-flex flex-wrap items-center gap-1.5 rounded-[12px] border border-[#b9e0cc] bg-[var(--color-status-done-bg)] px-3 py-1.5 text-xs font-medium text-[var(--color-status-done-ink)]"
          >
            <span>
              Simulasi progres: setelah menandai{" "}
              <span className="font-mono font-semibold tabular-nums">
                {completedMissingCount}
              </span>{" "}
              skill sebagai dikuasai, skor naik menjadi{" "}
              <span className="font-mono font-semibold tabular-nums">
                {projectedScore}%
              </span>{" "}
              (+{scoreLift} poin).
            </span>
          </div>
        ) : (
          <p className="text-xs text-[var(--color-ink-muted)]">
            Tandai skill di peta prioritas belajar sebagai &ldquo;Sudah Dikuasai&rdquo;
            untuk melihat simulasi kenaikan skor secara langsung.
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
          atau kembali ke langkah <strong>1 Masukkan Skill</strong> untuk
          mengisi profilmu.
        </div>
      )}

      {saveFeedback && (
        <div
          role="status"
          className={`flex flex-wrap items-center justify-between gap-2 rounded-[12px] border px-3.5 py-2.5 text-xs font-medium ${
            saveSuccess
              ? "border-[#b9e0cc] bg-[var(--color-status-done-bg)] text-[var(--color-status-done-ink)]"
              : "border-[#f3cbbd] bg-[var(--color-accent-soft)] text-[var(--color-accent-soft-ink)]"
          }`}
        >
          <span>
            {saveFeedback}
            {saveSuccess && showSyncHint && " Masuk lewat email di Riwayat jika ingin sinkron lintas perangkat."}
          </span>
          {saveSuccess && (
            <Link
              href="/history"
              className="font-semibold underline underline-offset-4 hover:text-[var(--color-ink)] shrink-0"
            >
              Buka Riwayat
            </Link>
          )}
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
