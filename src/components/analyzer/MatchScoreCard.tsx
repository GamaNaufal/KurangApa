"use client";

import React from "react";
import Link from "next/link";
import { LowSampleBadge } from "@/components/shared/StateViews";
import { EXPERIENCE_LEVEL_LABEL, formatPercent } from "@/lib/constants";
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
  onEditInput?: () => void;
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
  onEditInput,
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
          className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#f2d7a4] bg-[var(--color-status-progress-bg)] px-4 py-2.5 text-xs leading-relaxed text-[var(--color-status-progress-ink)]"
        >
          <span>
            Kamu belum memasukkan skill apa pun. Daftar di bawah menampilkan
            seluruh skill utama posisi ini agar kamu bisa mulai belajar dari nol.
          </span>
          {onEditInput && (
            <button
              type="button"
              onClick={onEditInput}
              className="font-semibold underline underline-offset-4 hover:text-[var(--color-ink)] shrink-0"
            >
              Isi Skill / CV
            </button>
          )}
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

      <details className="group border-t border-[var(--color-border)] pt-3">
        <summary className="inline-flex min-h-[40px] list-none items-center gap-1.5 text-xs font-semibold text-[var(--color-ink)] hover:text-[var(--color-accent)] [&::-webkit-details-marker]:hidden">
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
          <span>Cara skor ini dihitung</span>
        </summary>
        <div className="mt-3 space-y-3 text-xs text-[var(--color-ink-secondary)]">
          <p className="leading-relaxed">
            Setiap skill diberi nilai gabungan dari{" "}
            <strong>seberapa sering diminta di lowongan (65%)</strong> dan{" "}
            <strong>seberapa besar perannya sebagai skill kunci profesi ini (35%)</strong>.
            Total nilai skill yang sudah kamu kuasai (
            <span className="font-mono tabular-nums">
              {result.matchedImportance.toFixed(2)}
            </span>
            ) dibagi total nilai semua skill utama (
            <span className="font-mono tabular-nums">
              {result.totalBenchmarkImportance.toFixed(2)}
            </span>
            ), lalu dijadikan persen.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[460px] text-left">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-[var(--color-ink-muted)]">
                  <th className="py-2 pr-3 font-medium">Skill Utama</th>
                  <th className="py-2 px-2 font-medium text-right">Sering Dicari</th>
                  <th className="py-2 px-2 font-medium text-right">Skill Kunci</th>
                  <th className="py-2 px-2 font-medium text-right">Nilai Akhir</th>
                  <th className="py-2 pl-2 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {[...result.matchedSkills, ...result.missingSkills]
                  .sort((a, b) => b.importanceScore - a.importanceScore)
                  .map((sk) => {
                    const isMatched = result.matchedSkills.some(
                      (m) => m.skillId === sk.skillId
                    );
                    return (
                      <tr key={sk.skillId}>
                        <td className="py-1.5 pr-3 font-medium text-[var(--color-ink)]">
                          {sk.skillName}
                        </td>
                        <td className="py-1.5 px-2 text-right font-mono tabular-nums">
                          {formatPercent(sk.demandRate, 1)}
                        </td>
                        <td className="py-1.5 px-2 text-right font-mono tabular-nums">
                          {sk.tfidfNorm.toFixed(3)}
                        </td>
                        <td className="py-1.5 px-2 text-right font-mono tabular-nums">
                          {sk.importanceScore.toFixed(3)}
                        </td>
                        <td className="py-1.5 pl-2 text-right font-medium">
                          {isMatched ? (
                            <span className="text-[var(--color-status-done-ink)]">
                              Cocok
                            </span>
                          ) : (
                            <span className="text-[var(--color-accent-soft-ink)]">
                              Kurang
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      </details>
    </section>
  );
}
