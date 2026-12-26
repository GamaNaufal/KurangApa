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
  PRIORITY_STAGE_META,
} from "@/lib/constants";
import {
  buildAnalyzerRecheckHref,
  loadSyncedMaterials,
  mergeCompletedMaterials,
  resolveAnalysisPlanSkills,
  saveSyncedMaterial,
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
}

const STAGE_ORDER: PriorityStage[] = [1, 2, 3];

export function LearnProgramClient({
  analysisId,
  roles,
  skills,
  resourcesBySkill,
}: LearnProgramClientProps) {
  const { loading: authLoading, user, progressRepo } = useSupabaseAuth();
  const [analysis, setAnalysis] = useState<SavedAnalysis | null>(null);
  const [progress, setProgress] = useState<Record<string, LearningStatus>>({});
  const [materialsRead, setMaterialsRead] = useState<Record<string, boolean>>(
    {}
  );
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
      loadSyncedMaterials(user?.id),
    ])
      .then(([savedList, savedProgress, savedVerifications, savedMaterials]) => {
        if (!active) return;
        const found = savedList.find((item) => item.id === analysisId) ?? null;
        setError(null);
        setAnalysis(found);
        setProgress((prev) => ({ ...savedProgress, ...prev }));
        setVerifications((prev) => ({ ...savedVerifications, ...prev }));
        setMaterialsRead((prev) => mergeCompletedMaterials(prev, savedMaterials));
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

  function handleMarkMaterial(skillId: string, completed: boolean) {
    setMaterialsRead((prev) => {
      const next = { ...prev };
      if (completed) next[skillId] = true;
      else delete next[skillId];
      return next;
    });
    void saveSyncedMaterial(skillId, completed, user?.id);
    if (completed && (progress[skillId] ?? "todo") === "todo") {
      setProgress((prev) => ({ ...prev, [skillId]: "in_progress" }));
      void progressRepo.setSkillProgress(skillId, "in_progress");
    }
  }

  async function handleCompleteQuizlessModule(skillId: string) {
    handleMarkMaterial(skillId, true);
    setProgress((prev) => ({ ...prev, [skillId]: "done" }));
    await progressRepo.setSkillProgress(skillId, "done");
  }

  async function handleQuizFinished(record: SkillVerificationRecord) {
    const saved = await saveSkillVerification(record, user?.id);
    setVerifications((prev) => ({ ...prev, [record.skillId]: saved }));
    if (record.passed) {
      setMaterialsRead((prev) => ({ ...prev, [record.skillId]: true }));
      void saveSyncedMaterial(record.skillId, true, user?.id);
      setProgress((prev) => ({ ...prev, [record.skillId]: "done" }));
      await progressRepo.setSkillProgress(record.skillId, "done");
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
        description="Program belajar ini mungkin sudah dihapus atau tersimpan di akun lain."
        action={
          <div className="flex flex-wrap justify-center gap-2.5">
            <Link href="/learn" className="btn-primary">
              Semua Program Belajar
            </Link>
            <Link href="/analyzer" className="btn-secondary">
              Cek Skill & CV
            </Link>
          </div>
        }
      />
    );
  }

  const roleName = roleNameMap.get(analysis.roleSlug) ?? analysis.roleSlug;
  const isModuleCompleted = (skillId: string): boolean => {
    const hasQuiz = Boolean(getQuizForSkill(skillId));
    if (hasQuiz) {
      return Boolean(verifications[skillId]?.passed) || progress[skillId] === "done";
    }
    return progress[skillId] === "done";
  };

  const completedSkillIds = planSkills
    .filter((item) => isModuleCompleted(item.skillId))
    .map((item) => item.skillId);
  const doneCount = completedSkillIds.length;
  const remainingCount = Math.max(0, planSkills.length - doneCount);
  const verifiedCount = planSkills.filter(
    (item) => verifications[item.skillId]?.passed
  ).length;
  const completionPercent =
    planSkills.length > 0
      ? Math.round((doneCount / planSkills.length) * 100)
      : 0;
  const isComplete = planSkills.length > 0 && doneCount === planSkills.length;
  const recheckHref = buildAnalyzerRecheckHref(analysis, completedSkillIds);

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/learn"
          className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-xs font-medium text-[var(--color-ink-secondary)] transition-colors hover:border-[var(--color-border-strong)] hover:text-[var(--color-ink)] sm:text-sm"
        >
          <span aria-hidden="true">←</span>
          <span>Semua Program Belajar</span>
        </Link>
      </div>

      {/* Program Overview Card */}
      <RevealOnScroll>
        <section
          aria-label="Ringkasan program belajar"
          className="surface-card-elevated p-5 sm:p-7 space-y-5"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-[var(--color-ink)] sm:text-2xl">
                Program Belajar {roleName}
              </h2>
              <p className="text-sm text-[var(--color-ink-muted)]">
                {EXPERIENCE_LEVEL_LABEL[analysis.experienceLevel]}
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
                modul selesai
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
                Selesai
              </p>
            </div>
            <div className="rounded-[16px] border border-[#f2d7a4] bg-[var(--color-status-progress-bg)] p-3.5 sm:p-4">
              <p className="font-mono text-2xl font-semibold text-[var(--color-status-progress-ink)] tabular-nums">
                {remainingCount}
              </p>
              <p className="mt-1 text-xs font-medium text-[var(--color-status-progress-ink)]">
                Tersisa
              </p>
            </div>
          </div>
        </section>
      </RevealOnScroll>

      {/* Curriculum Section */}
      {planSkills.length === 0 ? (
        <section className="surface-card-elevated p-6 sm:p-8 space-y-4">
          <h3 className="text-lg font-semibold text-[var(--color-ink)]">
            Belum ada modul di program ini
          </h3>
          <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed">
            Buka Cek Skill & CV untuk memilih skill yang ingin kamu pelajari.
          </p>
          <Link href={recheckHref} className="btn-primary">
            Pilih Skill di Analyzer
          </Link>
        </section>
      ) : (
        <section aria-label="Kurikulum program belajar" className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h3 className="text-lg font-semibold text-[var(--color-ink)] sm:text-xl">
                Materi & Kuis
              </h3>
              <p className="text-xs text-[var(--color-ink-muted)] sm:text-sm">
                Pelajari materi di setiap modul, lalu selesaikan kuisnya untuk
                menuntaskan modul tersebut.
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
                <div className="border-b border-[var(--color-border)] pb-2.5">
                  <h4 className="text-base font-semibold text-[var(--color-ink)]">
                    {meta.label}
                  </h4>
                </div>

                <div className="space-y-4">
                  {stageItems.map((planItem) => {
                    const skillDef = skillById.get(planItem.skillId);
                    const skillName = skillDef?.name ?? planItem.skillName;
                    const resources = resourcesBySkill[planItem.skillId] ?? [];
                    const quiz = getQuizForSkill(planItem.skillId);
                    const verification = verifications[planItem.skillId];
                    const moduleDone = isModuleCompleted(planItem.skillId);
                    const materialDone =
                      Boolean(materialsRead[planItem.skillId]) || moduleDone;

                    return (
                      <article
                        key={planItem.skillId}
                        className={`surface-card p-5 space-y-4 transition-colors ${
                          moduleDone ? "bg-[var(--color-surface-subtle)]" : ""
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h5 className="text-base font-semibold text-[var(--color-ink)]">
                            {skillName}
                          </h5>
                          {(verification?.passed || moduleDone || materialDone) && (
                            <span
                              className={`text-xs font-semibold ${
                                moduleDone
                                  ? "text-[var(--color-status-done-ink)]"
                                  : "text-[var(--color-status-progress-ink)]"
                              }`}
                            >
                              {verification?.passed
                                ? `Terverifikasi ${verification.bestScore}%`
                                : moduleDone
                                  ? "Selesai"
                                  : "Materi selesai · lanjut kuis"}
                            </span>
                          )}
                        </div>

                        {/* Step 1: Learning Materials */}
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-ink-secondary)]">
                              <span
                                aria-hidden="true"
                                className={`inline-flex h-5 w-5 items-center justify-center rounded-full font-mono text-[11px] ${
                                  materialDone
                                    ? "bg-[var(--color-status-done)] text-white"
                                    : "bg-[var(--color-surface-recessed)] text-[var(--color-ink)]"
                                }`}
                              >
                                {materialDone ? "✓" : "1"}
                              </span>
                              <span>Pelajari Materi</span>
                            </p>
                            <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--color-ink)] cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={materialDone}
                                disabled={moduleDone}
                                onChange={(e) =>
                                  handleMarkMaterial(
                                    planItem.skillId,
                                    e.target.checked
                                  )
                                }
                                aria-label={`Tandai materi ${skillName} selesai`}
                                className="h-4 w-4 accent-[#116d4b]"
                              />
                              <span>
                                {materialDone
                                  ? "Materi sudah dipelajari"
                                  : "Tandai materi selesai"}
                              </span>
                            </label>
                          </div>

                          {resources.length > 0 ? (
                            <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                              {resources.map((res) => (
                                <li key={res.id}>
                                  <a
                                    href={res.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() =>
                                      handleMarkMaterial(planItem.skillId, true)
                                    }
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
                                    <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-[var(--color-ink-muted)]">
                                      <span>{res.provider}</span>
                                      <span aria-hidden="true">·</span>
                                      <span className="font-mono tabular-nums">
                                        ~{res.estimatedHours} jam
                                      </span>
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
                              Pelajari materi mandiri untuk {skillName}, lalu
                              centang &ldquo;Tandai materi selesai&rdquo;.
                            </p>
                          )}
                        </div>

                        {/* Step 2: Quiz or Module Completion */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-3.5">
                          {quiz ? (
                            <>
                              <p className="inline-flex items-center gap-2 text-xs text-[var(--color-ink-muted)]">
                                <span
                                  aria-hidden="true"
                                  className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold ${
                                    moduleDone
                                      ? "bg-[var(--color-status-done)] text-white"
                                      : "bg-[var(--color-surface-recessed)] text-[var(--color-ink)]"
                                  }`}
                                >
                                  {moduleDone ? "✓" : "2"}
                                </span>
                                <span>
                                  {verification?.passed
                                    ? "Kuis lulus. Kamu bisa mengulang kapan saja."
                                    : materialDone
                                      ? "Selesaikan kuis 3 soal (minimal 2 benar) untuk menuntaskan modul ini."
                                      : "Selesaikan materi di atas terlebih dulu untuk membuka kuis."}
                                </span>
                              </p>
                              <button
                                type="button"
                                disabled={!materialDone}
                                onClick={() =>
                                  setActiveQuizSkillId(planItem.skillId)
                                }
                                className={
                                  verification?.passed
                                    ? "btn-secondary min-h-[38px] px-3.5 text-xs"
                                    : "btn-accent min-h-[38px] px-3.5 text-xs disabled:opacity-45"
                                }
                              >
                                {verification?.passed
                                  ? "Ulangi Kuis"
                                  : `Kerjakan Kuis ${skillName}`}
                              </button>
                            </>
                          ) : (
                            <>
                              <p className="inline-flex items-center gap-2 text-xs text-[var(--color-ink-muted)]">
                                <span
                                  aria-hidden="true"
                                  className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold ${
                                    moduleDone
                                      ? "bg-[var(--color-status-done)] text-white"
                                      : "bg-[var(--color-surface-recessed)] text-[var(--color-ink)]"
                                  }`}
                                >
                                  {moduleDone ? "✓" : "2"}
                                </span>
                                <span>
                                  {moduleDone
                                    ? "Modul sudah ditandai selesai."
                                    : materialDone
                                      ? "Modul ini belum memiliki kuis; tekan tombol di kanan untuk menuntaskan modul."
                                      : "Selesaikan materi di atas terlebih dulu untuk menuntaskan modul."}
                                </span>
                              </p>
                              <button
                                type="button"
                                disabled={!materialDone || moduleDone}
                                onClick={() =>
                                  void handleCompleteQuizlessModule(
                                    planItem.skillId
                                  )
                                }
                                className="btn-secondary min-h-[38px] px-3.5 text-xs"
                              >
                                {moduleDone
                                  ? "Modul Selesai"
                                  : `Selesaikan Modul ${skillName}`}
                              </button>
                            </>
                          )}
                        </div>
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
                  ? `Seluruh ${planSkills.length} modul sudah kamu tuntaskan. Cek ulang profilmu di Analyzer untuk melihat peningkatan skor kecocokan.`
                  : `Selesaikan ${remainingCount} modul lagi untuk menuntaskan program belajar ${roleName}.`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link href={recheckHref} className="btn-primary">
                Cek Ulang Skor di Analyzer
              </Link>
              <Link href="/learn" className="btn-secondary">
                Semua Program Belajar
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
