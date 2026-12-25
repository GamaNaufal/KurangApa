"use client";

import React from "react";
import Link from "next/link";
import { getQuizForSkill } from "@/data/skill-quizzes";
import {
  LEARNING_STATUS_LABEL,
  PRIORITY_STAGE_META,
  SKILL_CATEGORY_LABEL,
  formatPercent,
} from "@/lib/constants";
import type {
  LearningResource,
  LearningStatus,
  PriorityStage,
  SkillGapResult,
} from "@/lib/types";
import type { SkillVerificationRecord } from "@/lib/verification-store";

interface PriorityRoadmapProps {
  result: SkillGapResult;
  resourcesBySkill: Record<string, LearningResource[]>;
  progress: Record<string, LearningStatus>;
  verifications: Record<string, SkillVerificationRecord>;
  selectedPlanSkillIds: string[];
  roleName: string;
  projectedScore: number;
  onTogglePlanSkill: (skillId: string) => void;
  onSelectDefaultPlan: () => void;
  onSelectAllMissing: () => void;
  onStatusChange: (skillId: string, status: LearningStatus) => void;
  onStartQuiz: (skillId: string) => void;
  onRecheckInput: () => void;
}

const STAGE_ORDER: PriorityStage[] = [1, 2, 3];
const STATUS_ORDER: LearningStatus[] = ["todo", "in_progress", "done"];

export function PriorityRoadmap({
  result,
  resourcesBySkill,
  progress,
  verifications,
  selectedPlanSkillIds,
  roleName,
  projectedScore,
  onTogglePlanSkill,
  onSelectDefaultPlan,
  onSelectAllMissing,
  onStatusChange,
  onStartQuiz,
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
            level lebih tinggi untuk tantangan berikutnya.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={onRecheckInput} className="btn-primary">
            Ubah Target Level
          </button>
          <Link href="/history" className="btn-secondary">
            Lihat Riwayat & Lencana
          </Link>
        </div>
      </div>
    );
  }

  const stage1Items = result.stages[1];
  const stage1Done = stage1Items.filter(
    (item) => progress[item.skillId] === "done"
  ).length;
  const stage1Complete = stage1Items.length > 0 && stage1Done === stage1Items.length;
  const verifiedMissingCount = result.missingSkills.filter(
    (item) => verifications[item.skillId]?.passed
  ).length;
  const availableQuizCount = result.missingSkills.filter((item) =>
    Boolean(getQuizForSkill(item.skillId))
  ).length;

  const selectedPlanSet = new Set(selectedPlanSkillIds);
  const allMissingSelected =
    result.missingSkills.length > 0 &&
    selectedPlanSet.size === result.missingSkills.length;

  return (
    <section aria-label="Rekomendasi prioritas belajar" className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-xl font-medium tracking-[-0.015em] text-[var(--color-ink)] sm:text-2xl">
            Rekomendasi Prioritas Belajar
          </h2>
          <p className="text-sm text-[var(--color-ink-muted)]">
            Centang skill yang ingin dipelajari (bawaan: Tahap 1), lalu klik{" "}
            <strong className="font-medium text-[var(--color-ink)]">
              Ambil Rencana Belajar
            </strong>{" "}
            di atas untuk memantau progresnya di Riwayat.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="font-mono text-xs font-medium text-[var(--color-ink-secondary)] tabular-nums">
            {selectedPlanSet.size}/{result.missingSkills.length} dipilih
          </span>
          <button
            type="button"
            onClick={allMissingSelected ? onSelectDefaultPlan : onSelectAllMissing}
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
            <div className="flex flex-col gap-1 border-b border-[var(--color-border)] pb-3 sm:flex-row sm:items-baseline sm:justify-between">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-base font-semibold text-[var(--color-ink)]">
                  {meta.label}
                </h3>
                <span
                  className={`inline-flex rounded-[10px] border px-2.5 py-0.5 text-xs font-medium ${meta.badgeClass}`}
                >
                  {items.length} skill
                </span>
              </div>
              <p className="text-xs text-[var(--color-ink-muted)] max-w-md">
                {meta.description}
              </p>
            </div>

            <div className="space-y-3">
              {items.map((item) => {
                const status = progress[item.skillId] ?? "todo";
                const resources = resourcesBySkill[item.skillId] ?? [];
                const quiz = getQuizForSkill(item.skillId);
                const verification = verifications[item.skillId];
                const isPlanned = selectedPlanSet.has(item.skillId);

                return (
                  <article
                    key={item.skillId}
                    className={`surface-card p-5 space-y-4 transition-colors ${
                      status === "done" ? "bg-[var(--color-surface-subtle)]" : ""
                    }`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <label
                            className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-[10px] border px-2.5 text-[11px] font-medium transition-colors cursor-pointer select-none ${
                              isPlanned
                                ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent-soft-ink)]"
                                : "border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-ink-muted)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-ink)]"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isPlanned}
                              onChange={() => onTogglePlanSkill(item.skillId)}
                              aria-label={`Masukkan ${item.skillName} ke rencana belajar`}
                              className="h-3.5 w-3.5 accent-[#c83713]"
                            />
                            <span>{isPlanned ? "Masuk rencana" : "Pilih"}</span>
                          </label>
                          <h4 className="text-base font-semibold text-[var(--color-ink)]">
                            {item.skillName}
                          </h4>
                          <span className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-ink-muted)]">
                            {SKILL_CATEGORY_LABEL[item.category]}
                          </span>
                          <span className="font-mono text-xs font-semibold text-[var(--color-accent)] tabular-nums">
                            {formatPercent(item.demandRate, 0)} lowongan
                          </span>
                          {verification?.passed && (
                            <span className="inline-flex items-center gap-1 rounded-[8px] border border-[#b9e0cc] bg-[var(--color-status-done-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-status-done-ink)]">
                              <svg
                                viewBox="0 0 12 12"
                                width="10"
                                height="10"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <polyline points="2.5 6.2 5 8.7 9.5 3.5" />
                              </svg>
                              Terverifikasi {verification.bestScore}%
                            </span>
                          )}
                        </div>
                        <p className="text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                          {item.reason}
                        </p>
                      </div>

                      <div
                        className="grid grid-cols-3 gap-1.5 sm:inline-flex sm:flex-wrap sm:shrink-0"
                        role="group"
                        aria-label={`Status belajar ${item.skillName}`}
                      >
                        {STATUS_ORDER.map((s) => {
                          const active = status === s;
                          const activeClass =
                            s === "done"
                              ? "border-[var(--color-status-done)] bg-[var(--color-status-done-bg)] text-[var(--color-status-done-ink)]"
                              : s === "in_progress"
                                ? "border-[var(--color-status-progress)] bg-[var(--color-status-progress-bg)] text-[var(--color-status-progress-ink)]"
                                : "border-[var(--color-ink)] bg-[var(--color-ink)] text-white";

                          return (
                            <button
                              key={s}
                              type="button"
                              aria-pressed={active}
                              onClick={() => onStatusChange(item.skillId, s)}
                              className={`min-h-[40px] rounded-[12px] border px-2 text-center text-[11px] font-medium leading-tight transition-colors sm:px-2.5 sm:text-xs ${
                                active
                                  ? activeClass
                                  : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-muted)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-ink)]"
                              }`}
                            >
                              {LEARNING_STATUS_LABEL[s]}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {resources.length > 0 && (
                      <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {resources.map((res) => (
                          <li key={res.id}>
                            <a
                              href={res.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex min-h-[56px] flex-col justify-between gap-1 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-3.5 transition-colors hover:border-[var(--color-ink)] hover:bg-[var(--color-surface)]"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-sm font-medium text-[var(--color-ink)]">
                                  {res.title}
                                </span>
                                <span
                                  aria-hidden="true"
                                  className="shrink-0 text-xs text-[var(--color-ink-muted)]"
                                >
                                  ↗
                                </span>
                                <span className="sr-only">
                                  (buka di tab baru)
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-[var(--color-ink-muted)]">
                                <span>{res.provider}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">
                                  ~{res.estimatedHours} jam
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>Gratis</span>
                                <span aria-hidden="true">·</span>
                                <span>{res.language === "id" ? "ID" : "EN"}</span>
                              </div>
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                    {quiz && (
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-3.5">
                        <p className="text-xs text-[var(--color-ink-muted)]">
                          {verification?.passed
                            ? "Lulus uji pemahaman singkat. Kamu bisa mengulang kuis kapan saja untuk mempertajam ingatan."
                            : "Sudah selesai membaca materinya? Buktikan pemahamanmu lewat kuis singkat 3 soal."}
                        </p>
                        <button
                          type="button"
                          onClick={() => onStartQuiz(item.skillId)}
                          className={
                            verification?.passed
                              ? "btn-secondary min-h-[38px] px-3.5 text-xs"
                              : "btn-accent min-h-[38px] px-3.5 text-xs"
                          }
                        >
                          {verification?.passed
                            ? "Ulangi Kuis"
                            : `Uji Skill ${item.skillName} (3 soal)`}
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Finish Line Completion Summary */}
      <div
        data-testid="finish-line-card"
        className={`rounded-[24px] border p-6 sm:p-7 space-y-4 ${
          stage1Complete
            ? "border-[#b9e0cc] bg-[var(--color-status-done-bg)] text-[var(--color-status-done-ink)]"
            : "border-[var(--color-border)] bg-[var(--color-surface-recessed)] text-[var(--color-ink)]"
        }`}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <h3 className="text-lg font-semibold">
              {stage1Complete
                ? `Target Awal ${roleName} Siap Lamar!`
                : "Target Penyelesaian (Finish Line)"}
            </h3>
            <p
              className={`text-sm leading-relaxed max-w-2xl ${
                stage1Complete
                  ? "text-[var(--color-status-done-ink)]"
                  : "text-[var(--color-ink-secondary)]"
              }`}
            >
              {stage1Complete
                ? `Seluruh ${stage1Items.length} skill wajib Tahap 1 sudah kamu kuasai dengan proyeksi skor kecocokan ${projectedScore}%. Langkah selanjutnya: perbarui CV-mu lalu cek ulang kecocokannya.`
                : `Selesaikan dan verifikasi skill Tahap 1 (${stage1Done}/${stage1Items.length} selesai) supaya skor proyeksimu naik maksimal sebelum melamar. ${
                    availableQuizCount > 0
                      ? `${verifiedMissingCount} dari ${availableQuizCount} skill berkuis di daftar ini sudah terverifikasi.`
                      : ""
                  }`}
            </p>
          </div>
          <span className="font-mono text-2xl font-semibold tabular-nums shrink-0">
            {projectedScore}%
          </span>
        </div>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <button type="button" onClick={onRecheckInput} className="btn-primary">
            Cek Ulang dengan CV Terbaru
          </button>
          <Link href="/history" className="btn-secondary">
            Lihat Riwayat & Lencana
          </Link>
        </div>
      </div>
    </section>
  );
}
