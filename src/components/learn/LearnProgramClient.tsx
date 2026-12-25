"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { SkillQuizModal } from "@/components/analyzer/SkillQuizModal";
import { useSupabaseAuth } from "@/components/auth/useSupabaseAuth";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from "@/components/shared/StateViews";
import { getQuizForSkill } from "@/data/skill-quizzes";
import {
  EXPERIENCE_LEVEL_LABEL,
  LEARNING_STATUS_LABEL,
  PRIORITY_STAGE_META,
  SKILL_CATEGORY_LABEL,
} from "@/lib/constants";
import {
  buildAnalyzerRecheckHref,
  resolveAnalysisPlanSkills,
} from "@/lib/learning-plan";
import {
  loadSkillVerifications,
  saveSkillVerification,
  type SkillVerificationRecord,
} from "@/lib/verification-store";
import type {
  LearningResource,
  LearningStatus,
  PriorityStage,
  RoleSummary,
  SavedAnalysis,
  SkillDefinition,
} from "@/lib/types";

interface LearnProgramClientProps {
  analysisId: string;
  roles: RoleSummary[];
  skills: SkillDefinition[];
  resourcesBySkill: Record<string, LearningResource[]>;
  activeVersionTag: string;
}

const STAGE_ORDER: PriorityStage[] = [1, 2, 3];
const STATUS_ORDER: LearningStatus[] = ["todo", "in_progress", "done"];

export function LearnProgramClient({
  analysisId,
  roles,
  skills,
  resourcesBySkill,
  activeVersionTag,
}: LearnProgramClientProps) {
  const { loading: authLoading, user, progressRepo } = useSupabaseAuth();
  const [analysis, setAnalysis] = useState<SavedAnalysis | null>(null);
  const [progress, setProgress] = useState<Record<string, LearningStatus>>({});
  const [verifications, setVerifications] = useState<
    Record<string, SkillVerificationRecord>
  >({});
  const [activeQuizSkillId, setActiveQuizSkillId] = useState<string | null>(
    null
  );
  const [stageFilter, setStageFilter] = useState<"all" | PriorityStage>("all");
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const roleNameMap = useMemo(
    () => new Map(roles.map((r) => [r.slug, r.name])),
    [roles]
  );
  const skillById = useMemo(
    () => new Map(skills.map((s) => [s.id, s])),
    [skills]
  );
  const skillIdByLowerName = useMemo(
    () => new Map(skills.map((s) => [s.name.toLowerCase(), s])),
    [skills]
  );

  useEffect(() => {
    if (authLoading) return;
    let active = true;
    void Promise.all([
      progressRepo.listSavedAnalyses(),
      progressRepo.getLearningProgress(),
      loadSkillVerifications(user?.id),
    ])
      .then(([savedList, savedProgress, savedVerifications]) => {
        if (!active) return;
        const found = savedList.find((item) => item.id === analysisId) ?? null;
        setError(null);
        setAnalysis(found);
        setProgress(savedProgress);
        setVerifications(savedVerifications);
        setLoaded(true);
      })
      .catch(() => {
        if (!active) return;
        setError("Gagal memuat data program belajar.");
        setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [analysisId, authLoading, progressRepo, reloadTick, user?.id]);

  async function handleStatusChange(skillId: string, status: LearningStatus) {
    setProgress((prev) => ({ ...prev, [skillId]: status }));
    await progressRepo.setSkillProgress(skillId, status);
  }

  async function handleQuizFinished(record: SkillVerificationRecord) {
    const saved = await saveSkillVerification(record, user?.id);
    setVerifications((prev) => ({ ...prev, [record.skillId]: saved }));
    if (record.passed) {
      await handleStatusChange(record.skillId, "done");
    }
  }

  const planSkills = useMemo(
    () =>
      analysis ? resolveAnalysisPlanSkills(analysis, skillIdByLowerName) : [],
    [analysis, skillIdByLowerName]
  );

  const availableStages = useMemo(
    () =>
      STAGE_ORDER.filter((stage) =>
        planSkills.some((item) => item.stage === stage)
      ),
    [planSkills]
  );

  const visibleStages = useMemo(
    () =>
      stageFilter === "all"
        ? availableStages
        : availableStages.filter((stage) => stage === stageFilter),
    [availableStages, stageFilter]
  );

  if (authLoading || !loaded) {
    return <LoadingSkeleton label="Memuat program belajar..." />;
  }

  if (error) {
    return (
      <ErrorState
        title="Gagal memuat program belajar"
        description={error}
        onRetry={() => {
          setError(null);
          setReloadTick((t) => t + 1);
        }}
      />
    );
  }

  if (!analysis) {
    return (
      <EmptyState
        title="Program belajar tidak ditemukan"
        description="Rencana belajar ini mungkin sudah dihapus atau tersimpan di akun lain. Kembali ke Riwayat untuk memilih program yang tersedia."
        action={
          <div className="flex flex-wrap justify-center gap-2.5">
            <Link href="/history" className="btn-primary">
              Kembali ke Riwayat
            </Link>
            <Link href="/analyzer" className="btn-secondary">
              Buka Analyzer
            </Link>
          </div>
        }
      />
    );
  }

  const roleName = roleNameMap.get(analysis.roleSlug) ?? analysis.roleSlug;
  const completedSkillIds = planSkills
    .filter((item) => progress[item.skillId] === "done")
    .map((item) => item.skillId);
  const doneCount = completedSkillIds.length;
  const inProgressCount = planSkills.filter(
    (item) => progress[item.skillId] === "in_progress"
  ).length;
  const verifiedCount = planSkills.filter(
    (item) => verifications[item.skillId]?.passed
  ).length;
  const completionPercent =
    planSkills.length > 0
      ? Math.round((doneCount / planSkills.length) * 100)
      : 0;
  const isComplete = planSkills.length > 0 && doneCount === planSkills.length;
  const remainingCount = Math.max(0, planSkills.length - doneCount);
  const isOutdated = analysis.snapshotVersionTag !== activeVersionTag;
  const recheckHref = buildAnalyzerRecheckHref(analysis, completedSkillIds);

  const moduleIndexBySkill = new Map(
    planSkills.map((item, idx) => [item.skillId, idx + 1])
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/history"
          className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-xs font-medium text-[var(--color-ink-secondary)] transition-colors hover:border-[var(--color-border-strong)] hover:text-[var(--color-ink)] sm:text-sm"
        >
          <span aria-hidden="true">←</span>
          <span>Kembali ke Riwayat</span>
        </Link>

        <span className="inline-flex min-h-[36px] items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-3.5 text-xs font-medium text-[var(--color-ink-secondary)]">
          <span className="font-semibold text-[var(--color-ink)]">
            {roleName}
          </span>
          <span aria-hidden="true" className="text-[var(--color-zinc-300)]">
            ·
          </span>
          <span>{EXPERIENCE_LEVEL_LABEL[analysis.experienceLevel]}</span>
        </span>
      </div>

      {/* Program Overview Card */}
      <RevealOnScroll>
        <section
          aria-label="Ringkasan program belajar"
          className="surface-card-elevated p-5 sm:p-7 space-y-5"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1.5">
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-[var(--color-ink)] sm:text-2xl">
                Program Belajar {roleName}
              </h2>
              <p className="text-xs text-[var(--color-ink-muted)] sm:text-sm">
                {EXPERIENCE_LEVEL_LABEL[analysis.experienceLevel]} · Dimulai{" "}
                {new Intl.DateTimeFormat("id-ID", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                }).format(new Date(analysis.createdAt))}{" "}
                · Skor awal{" "}
                <span className="font-mono font-semibold text-[var(--color-ink)] tabular-nums">
                  {analysis.matchScore}%
                </span>
              </p>
            </div>

            <div className="text-left sm:text-right shrink-0">
              <p
                data-testid="program-completion-percent"
                className="font-mono text-3xl font-semibold leading-none text-[var(--color-ink)] tabular-nums"
              >
                {completionPercent}%
              </p>
              <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
                <span className="font-mono font-semibold text-[var(--color-ink)] tabular-nums">
                  {doneCount}/{planSkills.length}
                </span>{" "}
                skill selesai
              </p>
            </div>
          </div>

          <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--color-surface-recessed)]">
            <div
              className={`h-full rounded-full transition-[width] duration-300 ${
                isComplete
                  ? "bg-[var(--color-status-done)]"
                  : "bg-[var(--color-accent)]"
              }`}
              style={{ width: `${completionPercent}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-[16px] border border-[#b9e0cc] bg-[var(--color-status-done-bg)] p-3.5 sm:p-4">
              <p className="font-mono text-2xl font-semibold text-[var(--color-status-done-ink)] tabular-nums">
                {verifiedCount}
              </p>
              <p className="mt-1 text-xs font-medium text-[var(--color-status-done-ink)]">
                Terverifikasi
              </p>
            </div>
            <div className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-3.5 sm:p-4">
              <p className="font-mono text-2xl font-semibold text-[var(--color-ink)] tabular-nums">
                {doneCount}
              </p>
              <p className="mt-1 text-xs font-medium text-[var(--color-ink-secondary)]">
                Dikuasai
              </p>
            </div>
            <div className="rounded-[16px] border border-[#f2d7a4] bg-[var(--color-status-progress-bg)] p-3.5 sm:p-4">
              <p className="font-mono text-2xl font-semibold text-[var(--color-status-progress-ink)] tabular-nums">
                {inProgressCount}
              </p>
              <p className="mt-1 text-xs font-medium text-[var(--color-status-progress-ink)]">
                Dipelajari
              </p>
            </div>
          </div>

          {isOutdated && (
            <p className="text-xs text-[var(--color-status-progress-ink)]">
              Data lowongan sudah diperbarui sejak rencana ini dibuat. Kamu bisa
              cek ulang kecocokan dengan data terbaru setelah menyelesaikan
              materi.
            </p>
          )}
        </section>
      </RevealOnScroll>

      {/* Curriculum Section */}
      {planSkills.length === 0 ? (
        <section className="surface-card-elevated p-6 sm:p-8 space-y-4">
          <h3 className="text-lg font-semibold text-[var(--color-ink)]">
            Daftar modul belum tersedia untuk riwayat lama ini
          </h3>
          <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed">
            Riwayat ini disimpan sebelum fitur daftar modul belajar tersedia.
            Buka di Analyzer untuk memilih skill yang ingin kamu pelajari.
          </p>
          <Link href={recheckHref} className="btn-primary">
            Susun Program di Analyzer
          </Link>
        </section>
      ) : (
        <section aria-label="Kurikulum program belajar" className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h3 className="text-lg font-semibold text-[var(--color-ink)] sm:text-xl">
                Modul Belajar ({planSkills.length} skill)
              </h3>
              <p className="text-xs text-[var(--color-ink-muted)] sm:text-sm">
                Buka referensi gratis di tiap modul, tandai progresmu, lalu
                kerjakan kuis singkat untuk mendapat lencana Terverifikasi.
              </p>
            </div>

            {availableStages.length > 1 && (
              <div
                role="group"
                aria-label="Filter tahap belajar"
                className="flex flex-wrap gap-1.5"
              >
                <button
                  type="button"
                  aria-pressed={stageFilter === "all"}
                  onClick={() => setStageFilter("all")}
                  className={`min-h-[36px] rounded-full border px-3 text-xs font-medium transition-colors ${
                    stageFilter === "all"
                      ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-white"
                      : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-secondary)] hover:border-[var(--color-border-strong)]"
                  }`}
                >
                  Semua
                </button>
                {availableStages.map((stage) => (
                  <button
                    key={stage}
                    type="button"
                    aria-pressed={stageFilter === stage}
                    onClick={() => setStageFilter(stage)}
                    className={`min-h-[36px] rounded-full border px-3 text-xs font-medium transition-colors ${
                      stageFilter === stage
                        ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-white"
                        : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-secondary)] hover:border-[var(--color-border-strong)]"
                    }`}
                  >
                    Tahap {stage}
                  </button>
                ))}
              </div>
            )}
          </div>

          {visibleStages.map((stage) => {
            const stageItems = planSkills.filter(
              (item) => item.stage === stage
            );
            const meta = PRIORITY_STAGE_META[stage];

            return (
              <div key={stage} className="space-y-3">
                <div className="flex flex-col gap-1 border-b border-[var(--color-border)] pb-3 sm:flex-row sm:items-baseline sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h4 className="text-base font-semibold text-[var(--color-ink)]">
                      {meta.label}
                    </h4>
                    <span
                      className={`inline-flex rounded-[10px] border px-2.5 py-0.5 text-xs font-medium ${meta.badgeClass}`}
                    >
                      {stageItems.length} modul
                    </span>
                  </div>
                  <p className="text-xs text-[var(--color-ink-muted)] max-w-md">
                    {meta.description}
                  </p>
                </div>

                <div className="space-y-3">
                  {stageItems.map((planItem) => {
                    const skillDef = skillById.get(planItem.skillId);
                    const skillName = skillDef?.name ?? planItem.skillName;
                    const status = progress[planItem.skillId] ?? "todo";
                    const resources = resourcesBySkill[planItem.skillId] ?? [];
                    const quiz = getQuizForSkill(planItem.skillId);
                    const verification = verifications[planItem.skillId];
                    const moduleNumber =
                      moduleIndexBySkill.get(planItem.skillId) ?? 1;

                    return (
                      <article
                        key={planItem.skillId}
                        className={`surface-card p-5 space-y-4 transition-colors ${
                          status === "done"
                            ? "bg-[var(--color-surface-subtle)]"
                            : ""
                        }`}
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[11px] font-semibold text-[var(--color-ink-muted)]">
                                MODUL {moduleNumber}
                              </span>
                              <h5 className="text-base font-semibold text-[var(--color-ink)]">
                                {skillName}
                              </h5>
                              {skillDef && (
                                <span className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-ink-muted)]">
                                  {SKILL_CATEGORY_LABEL[skillDef.category]}
                                </span>
                              )}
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
                          </div>

                          <div
                            className="grid grid-cols-3 gap-1.5 sm:inline-flex sm:flex-wrap sm:shrink-0"
                            role="group"
                            aria-label={`Status belajar ${skillName}`}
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
                                  onClick={() =>
                                    void handleStatusChange(planItem.skillId, s)
                                  }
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

                        {resources.length > 0 ? (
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
                                    <span>
                                      {res.language === "id" ? "ID" : "EN"}
                                    </span>
                                  </div>
                                </a>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-3.5 py-2.5 text-xs text-[var(--color-ink-muted)]">
                            Belum ada tautan kursus terkurasi untuk modul ini.
                            Kamu tetap bisa belajar mandiri lalu menandai status
                            di atas.
                          </p>
                        )}

                        {quiz && (
                          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-3.5">
                            <p className="text-xs text-[var(--color-ink-muted)]">
                              {verification?.passed
                                ? "Lulus uji pemahaman singkat. Kamu bisa mengulang kuis kapan saja."
                                : "Sudah selesai mempelajari materinya? Buktikan pemahamanmu lewat kuis singkat 3 soal."}
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                setActiveQuizSkillId(planItem.skillId)
                              }
                              className={
                                verification?.passed
                                  ? "btn-secondary min-h-[38px] px-3.5 text-xs"
                                  : "btn-accent min-h-[38px] px-3.5 text-xs"
                              }
                            >
                              {verification?.passed
                                ? "Ulangi Kuis"
                                : `Uji Skill ${skillName} (3 soal)`}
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

          {/* Program Finish Line */}
          <div
            data-testid="program-finish-card"
            className={`rounded-[24px] border p-6 sm:p-7 space-y-4 ${
              isComplete
                ? "border-[#b9e0cc] bg-[var(--color-status-done-bg)] text-[var(--color-status-done-ink)]"
                : "border-[var(--color-border)] bg-[var(--color-surface-recessed)] text-[var(--color-ink)]"
            }`}
          >
            <div className="space-y-1.5">
              <h3 className="text-lg font-semibold">
                {isComplete
                  ? `Program Belajar ${roleName} Selesai!`
                  : "Target Penyelesaian Program"}
              </h3>
              <p
                className={`text-sm leading-relaxed max-w-2xl ${
                  isComplete
                    ? "text-[var(--color-status-done-ink)]"
                    : "text-[var(--color-ink-secondary)]"
                }`}
              >
                {isComplete
                  ? `Seluruh ${planSkills.length} modul pada program ini sudah kamu kuasai. Cek ulang profilmu di Analyzer untuk melihat peningkatan skor kecocokan terbaru.`
                  : `Tersisa ${remainingCount} modul lagi untuk menuntaskan program belajar ${roleName}. Setelah ada skill baru yang dikuasai, kamu bisa langsung cek ulang skor kecocokanmu di Analyzer.`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link href={recheckHref} className="btn-primary">
                Cek Ulang Skor di Analyzer
              </Link>
              <Link href="/history" className="btn-secondary">
                Kembali ke Riwayat
              </Link>
            </div>
          </div>
        </section>
      )}

      {activeQuizSkillId && getQuizForSkill(activeQuizSkillId) && (
        <SkillQuizModal
          quiz={getQuizForSkill(activeQuizSkillId)!}
          onClose={() => setActiveQuizSkillId(null)}
          onFinished={(record) => void handleQuizFinished(record)}
        />
      )}
    </div>
  );
}
