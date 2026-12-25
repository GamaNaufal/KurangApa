"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSupabaseAuth } from "@/components/auth/useSupabaseAuth";
import { CvDropzone } from "@/components/analyzer/CvDropzone";
import { MatchScoreCard } from "@/components/analyzer/MatchScoreCard";
import { PriorityRoadmap } from "@/components/analyzer/PriorityRoadmap";
import { SkillQuizModal } from "@/components/analyzer/SkillQuizModal";
import { SkillSelector } from "@/components/analyzer/SkillSelector";
import { getQuizForSkill } from "@/data/skill-quizzes";
import { CustomSelect } from "@/components/shared/CustomSelect";
import { DatasetNotice } from "@/components/shared/DatasetNotice";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { ErrorState, LoadingSkeleton } from "@/components/shared/StateViews";
import { analyzeSkillGap, simulateProjectedScore } from "@/lib/analyzer";
import { EXPERIENCE_LEVEL_OPTIONS } from "@/lib/constants";
import { getMarketRepository } from "@/lib/repositories";
import {
  loadSkillVerifications,
  mergeVerificationRecord,
  saveSkillVerification,
  type SkillVerificationRecord,
} from "@/lib/verification-store";
import type {
  DatasetSnapshotMeta,
  ExperienceLevel,
  InputSource,
  LearningResource,
  LearningStatus,
  PlannedSkillItem,
  RoleBenchmark,
  RoleSlug,
  RoleSummary,
  SkillDefinition,
} from "@/lib/types";

interface AnalyzerClientProps {
  metadata: DatasetSnapshotMeta;
  roles: RoleSummary[];
  allSkills: SkillDefinition[];
  initialRole: RoleSlug;
  initialLevel: ExperienceLevel;
  initialBenchmark: RoleBenchmark;
  initialResources: Record<string, LearningResource[]>;
  initialUserSkills: string[];
  initialInputSource: InputSource;
  historicalBanner?: {
    savedScore: number;
    savedVersion: string;
  } | null;
}

export function AnalyzerClient({
  metadata,
  roles,
  allSkills,
  initialRole,
  initialLevel,
  initialBenchmark,
  initialResources,
  initialUserSkills,
  initialInputSource,
  historicalBanner,
}: AnalyzerClientProps) {
  const router = useRouter();
  const { user, progressRepo } = useSupabaseAuth();
  const [role, setRole] = useState<RoleSlug>(initialRole);
  const [level, setLevel] = useState<ExperienceLevel>(initialLevel);
  const [benchmark, setBenchmark] = useState<RoleBenchmark>(initialBenchmark);
  const [resourcesBySkill, setResourcesBySkill] =
    useState<Record<string, LearningResource[]>>(initialResources);
  const [userSkillIds, setUserSkillIds] = useState<string[]>(initialUserSkills);
  const [inputSource, setInputSource] =
    useState<InputSource>(initialInputSource);
  const [learningProgress, setLearningProgress] = useState<
    Record<string, LearningStatus>
  >({});
  const [verifications, setVerifications] = useState<
    Record<string, SkillVerificationRecord>
  >({});
  const [activeQuizSkillId, setActiveQuizSkillId] = useState<string | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cvWarnings, setCvWarnings] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [planSelection, setPlanSelection] = useState<{
    signature: string;
    skillIds: string[];
  }>({
    signature: "",
    skillIds: [],
  });
  const [step, setStep] = useState<"input" | "results">(
    initialUserSkills.length > 0 || Boolean(historicalBanner)
      ? "results"
      : "input"
  );

  useEffect(() => {
    let active = true;
    void Promise.all([
      progressRepo.getLearningProgress(),
      loadSkillVerifications(user?.id),
    ])
      .then(([saved, savedVerifications]) => {
        if (!active) return;
        // Preserve any updates the user made while the initial load was in flight.
        setLearningProgress((prev) => ({ ...saved, ...prev }));
        setVerifications((prev) => {
          const merged: Record<string, SkillVerificationRecord> = {
            ...savedVerifications,
          };
          for (const [skillId, rec] of Object.entries(prev)) {
            merged[skillId] = mergeVerificationRecord(merged[skillId], rec);
          }
          return merged;
        });
      })
      .catch(() => {
        // Keep existing state if remote read temporarily fails.
      });
    return () => {
      active = false;
    };
  }, [progressRepo, user?.id]);

  useEffect(() => {
    if (role === initialRole && level === initialLevel) return;
    let active = true;
    const repo = getMarketRepository();

    async function refresh() {
      setLoading(true);
      setError(null);
      try {
        const nextBench = await repo.getRoleBenchmark(role, level);
        const nextResources = await repo.getLearningResources(
          nextBench.skills.map((s) => s.skillId)
        );
        if (!active) return;
        setBenchmark(nextBench);
        setResourcesBySkill(nextResources);
        setSaveFeedback(null);
      } catch {
        if (!active) return;
        setError("Gagal memuat daftar skill untuk profesi yang dipilih.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void refresh();
    return () => {
      active = false;
    };
  }, [role, level, initialRole, initialLevel]);

  const result = useMemo(
    () =>
      analyzeSkillGap({
        benchmark,
        userSkillIds,
        snapshotVersionTag: metadata.versionTag,
      }),
    [benchmark, userSkillIds, metadata.versionTag]
  );

  const completedMissingIds = useMemo(
    () =>
      result.missingSkills
        .filter((m) => learningProgress[m.skillId] === "done")
        .map((m) => m.skillId),
    [result.missingSkills, learningProgress]
  );

  const projectedScore = useMemo(
    () => simulateProjectedScore(result, completedMissingIds),
    [result, completedMissingIds]
  );

  const roleName = roles.find((r) => r.slug === role)?.name ?? role;

  const planSignature = `${role}|${level}|${metadata.versionTag}|${userSkillIds.join(",")}`;
  const defaultPlanSkillIds = useMemo(() => {
    const primary =
      result.stages[1].length > 0
        ? result.stages[1]
        : result.stages[2].length > 0
          ? result.stages[2]
          : result.stages[3];
    return primary.map((item) => item.skillId);
  }, [result.stages]);

  const validMissingIds = useMemo(
    () => new Set(result.missingSkills.map((item) => item.skillId)),
    [result.missingSkills]
  );

  const selectedPlanSkillIds = useMemo(() => {
    if (planSelection.signature === planSignature) {
      return planSelection.skillIds.filter((id) => validMissingIds.has(id));
    }
    return defaultPlanSkillIds;
  }, [planSelection, planSignature, validMissingIds, defaultPlanSkillIds]);

  function handleTogglePlanSkill(skillId: string) {
    setSaveFeedback(null);
    setPlanSelection((prev) => {
      const base =
        prev.signature === planSignature
          ? prev.skillIds.filter((id) => validMissingIds.has(id))
          : defaultPlanSkillIds;
      const next = base.includes(skillId)
        ? base.filter((id) => id !== skillId)
        : [...base, skillId];
      return { signature: planSignature, skillIds: next };
    });
  }

  function handleSelectDefaultPlan() {
    setSaveFeedback(null);
    setPlanSelection({
      signature: planSignature,
      skillIds: defaultPlanSkillIds,
    });
  }

  function handleSelectAllMissing() {
    setSaveFeedback(null);
    setPlanSelection({
      signature: planSignature,
      skillIds: result.missingSkills.map((item) => item.skillId),
    });
  }

  function handleAddSkill(skillId: string) {
    setSaveFeedback(null);
    setUserSkillIds((prev) =>
      prev.includes(skillId) ? prev : [...prev, skillId].sort()
    );
  }

  function handleRemoveSkill(skillId: string) {
    setSaveFeedback(null);
    setUserSkillIds((prev) => prev.filter((id) => id !== skillId));
  }

  function handleSkillsFromCv(payload: {
    skills: string[];
    warnings: string[];
  }) {
    setInputSource("cv");
    setSaveFeedback(null);
    setCvWarnings(payload.warnings);
    setUserSkillIds((prev) =>
      Array.from(new Set([...prev, ...payload.skills])).sort()
    );
  }

  async function handleStatusChange(skillId: string, status: LearningStatus) {
    setLearningProgress((prev) => ({ ...prev, [skillId]: status }));
    await progressRepo.setSkillProgress(skillId, status);
  }

  async function handleQuizFinished(record: SkillVerificationRecord) {
    const saved = await saveSkillVerification(record, user?.id);
    setVerifications((prev) => ({ ...prev, [record.skillId]: saved }));
    if (record.passed) {
      await handleStatusChange(record.skillId, "done");
    }
  }

  async function handleTakeLearningPlan() {
    const selectedSet = new Set(selectedPlanSkillIds);
    const plannedSkills: PlannedSkillItem[] = result.missingSkills
      .filter((item) => selectedSet.has(item.skillId))
      .map((item) => ({
        skillId: item.skillId,
        skillName: item.skillName,
        stage: item.stage,
      }));

    if (plannedSkills.length === 0) {
      setSaveFeedback("Pilih minimal 1 skill untuk mulai rencana belajar.");
      return;
    }

    setSaving(true);
    setSaveFeedback(null);
    try {
      const saved = await progressRepo.saveAnalysis({
        snapshotVersionTag: metadata.versionTag,
        roleSlug: role,
        experienceLevel: level,
        inputSource,
        userSkills: userSkillIds,
        matchScore: result.matchScore,
        topMissingSkillNames: plannedSkills.slice(0, 3).map((m) => m.skillName),
        plannedSkills,
      });

      const skillsToStart = plannedSkills.filter(
        (item) => (learningProgress[item.skillId] ?? "todo") === "todo"
      );
      if (skillsToStart.length > 0) {
        await Promise.all(
          skillsToStart.map((item) =>
            progressRepo.setSkillProgress(item.skillId, "in_progress")
          )
        );
        setLearningProgress((prev) => {
          const next = { ...prev };
          for (const item of skillsToStart) {
            if ((next[item.skillId] ?? "todo") === "todo") {
              next[item.skillId] = "in_progress";
            }
          }
          return next;
        });
      }

      router.push(`/history?open=${encodeURIComponent(saved.id)}`);
    } catch {
      setSaveFeedback(
        "Gagal menyimpan rencana belajar saat ini. Silakan coba lagi."
      );
    } finally {
      setSaving(false);
    }
  }

  const showHistoricalNotice =
    historicalBanner && historicalBanner.savedVersion !== metadata.versionTag
      ? historicalBanner
      : null;

  function goToStep(nextStep: "input" | "results") {
    setStep(nextStep);
    if (typeof window !== "undefined" && typeof window.scrollTo === "function") {
      try {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch {
        // Ignore in jsdom environments where scrollTo is not implemented.
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Minimal 2-step progress indicator + dataset note */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Tahapan analisis" className="flex items-center gap-2">
          <button
            type="button"
            aria-current={step === "input" ? "step" : undefined}
            onClick={() => goToStep("input")}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 text-xs font-medium transition-colors sm:text-sm ${
              step === "input"
                ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-white"
                : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-ink)]"
            }`}
          >
            <span className="font-mono text-[11px] opacity-80">1</span>
            <span>Masukkan Skill</span>
          </button>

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
            className="text-[var(--color-zinc-300)] shrink-0"
          >
            <polyline points="6 3.5 10.5 8 6 12.5" />
          </svg>

          <button
            type="button"
            aria-current={step === "results" ? "step" : undefined}
            onClick={() => goToStep("results")}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 text-xs font-medium transition-colors sm:text-sm ${
              step === "results"
                ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-white"
                : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-ink)]"
            }`}
          >
            <span className="font-mono text-[11px] opacity-80">2</span>
            <span>Hasil & Rekomendasi</span>
          </button>

          {step === "results" && (
            <span className="hidden sm:inline-flex min-h-[38px] items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-3.5 text-xs font-medium text-[var(--color-ink-secondary)]">
              <span className="font-semibold text-[var(--color-ink)]">
                {roleName}
              </span>
              <span aria-hidden="true" className="text-[var(--color-zinc-300)]">
                ·
              </span>
              <span className="font-mono font-semibold text-[var(--color-ink)] tabular-nums">
                {userSkillIds.length}
              </span>
              <span>skill</span>
            </span>
          )}
        </nav>

        <DatasetNotice metadata={metadata} compact />
      </div>

      {/* Step 1: Focused Full-Width Input Stage */}
      <section
        id="analyzer-input-panel"
        hidden={step !== "input"}
        aria-label="Langkah 1: Masukkan profesi, CV, dan skill"
        className={`stage-panel p-4 sm:p-6 lg:p-8 space-y-5 ka-fade-in ${
          step === "input" ? "" : "hidden"
        }`}
      >
        <div className="surface-card-elevated p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-semibold text-[var(--color-ink)]">
            1. Target Profesi & Level
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="analyzer-role-select"
                className="mb-1.5 block text-xs font-medium text-[var(--color-ink-muted)]"
              >
                Profesi Target
              </label>
              <CustomSelect
                id="analyzer-role-select"
                value={role}
                onChange={(val) => setRole(val as RoleSlug)}
                options={roles.map((r) => ({ value: r.slug, label: r.name }))}
              />
            </div>

            <div>
              <label
                htmlFor="analyzer-level-select"
                className="mb-1.5 block text-xs font-medium text-[var(--color-ink-muted)]"
              >
                Level Pengalaman
              </label>
              <CustomSelect
                id="analyzer-level-select"
                value={level}
                onChange={(val) => setLevel(val as ExperienceLevel)}
                options={EXPERIENCE_LEVEL_OPTIONS.map((opt) => ({
                  value: opt.value,
                  label: opt.label,
                }))}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start">
          <div className="surface-card-elevated p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-semibold text-[var(--color-ink)]">
              2. Unggah CV (Opsional)
            </h2>
            <CvDropzone onSkillsExtracted={handleSkillsFromCv} />
            {cvWarnings.length > 0 && (
              <div className="rounded-[12px] border border-[#f2d7a4] bg-[var(--color-status-progress-bg)] px-3.5 py-2.5 text-xs text-[var(--color-status-progress-ink)]">
                {cvWarnings.join(" ")}
              </div>
            )}
          </div>

          <div className="surface-card-elevated p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-semibold text-[var(--color-ink)]">
              3. Sunting Daftar Skill
            </h2>
            <SkillSelector
              allSkills={allSkills}
              selectedSkillIds={userSkillIds}
              suggestedSkillIds={benchmark.skills.map((s) => s.skillId)}
              onAddSkill={handleAddSkill}
              onRemoveSkill={handleRemoveSkill}
              onClearAll={() => {
                setUserSkillIds([]);
                setInputSource("manual");
                setSaveFeedback(null);
              }}
            />
          </div>
        </div>

        <div className="surface-card-elevated flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-[var(--color-ink)]">
              {roleName} ·{" "}
              <span className="font-mono tabular-nums">
                {userSkillIds.length}
              </span>{" "}
              skill dipilih
            </p>
            <p className="text-xs text-[var(--color-ink-muted)]">
              {userSkillIds.length === 0
                ? "Kamu bisa langsung lanjut untuk melihat skill dasar yang paling dibutuhkan profesi ini."
                : "Klik tombol di kanan untuk melihat skor kecocokan dan urutan belajar."}
            </p>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={() => goToStep("results")}
            className="btn-primary shrink-0"
          >
            Lihat Hasil & Rekomendasi
          </button>
        </div>
      </section>

      {/* Step 2: Full-Width Diagnostics & Staged Learning Roadmap */}
      <section
        id="analyzer-results-panel"
        hidden={step !== "results"}
        aria-label="Langkah 2: Hasil skor dan rekomendasi belajar"
        className={`space-y-8 min-w-0 ka-fade-in ${
          step === "results" ? "" : "hidden"
        }`}
      >
        {error ? (
          <ErrorState
            title="Gagal memuat daftar skill"
            description={error}
          />
        ) : loading ? (
          <LoadingSkeleton label="Menghitung ulang skor kecocokan..." />
        ) : (
          <>
            <MatchScoreCard
              result={result}
              roleName={roleName}
              projectedScore={projectedScore}
              completedMissingCount={completedMissingIds.length}
              selectedPlanCount={selectedPlanSkillIds.length}
              saving={saving}
              saveFeedback={saveFeedback}
              isEmptyInput={userSkillIds.length === 0}
              onTakePlan={() => void handleTakeLearningPlan()}
              historicalBanner={showHistoricalNotice}
            />

            <RevealOnScroll delayMs={40}>
              <section
                aria-label="Ringkasan skill yang sudah dikuasai"
                className="surface-card-elevated p-5 sm:p-6 space-y-3"
              >
                <h2 className="text-base font-semibold text-[var(--color-ink)]">
                  Skill Utama yang Sudah Cocok ({result.matchedCount})
                </h2>
                {result.matchedSkills.length === 0 ? (
                  <p className="text-sm text-[var(--color-ink-muted)]">
                    Belum ada skill yang cocok dengan posisi ini. Kembali ke
                    langkah <strong>1 Masukkan Skill</strong> untuk menambahkan
                    skill atau mengunggah CV.
                  </p>
                ) : (
                  <ul className="flex flex-wrap gap-2">
                    {result.matchedSkills.map((sk) => {
                      const hasQuiz = Boolean(getQuizForSkill(sk.skillId));
                      const verif = verifications[sk.skillId];
                      return (
                        <li
                          key={sk.skillId}
                          className="inline-flex items-center gap-1.5 rounded-[12px] border border-[#b9e0cc] bg-[var(--color-status-done-bg)] px-3 py-1.5 text-xs font-medium text-[var(--color-status-done-ink)]"
                        >
                          <svg
                            viewBox="0 0 16 16"
                            width="12"
                            height="12"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <polyline points="3.5 8.5 6.5 11.5 12.5 5" />
                          </svg>
                          <span>{sk.skillName}</span>
                          {hasQuiz && (
                            <button
                              type="button"
                              onClick={() => setActiveQuizSkillId(sk.skillId)}
                              className="ml-1 rounded-[7px] border border-[#96cfaf] bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-[var(--color-status-done-ink)] transition-colors hover:bg-white"
                            >
                              {verif?.passed
                                ? `Terverifikasi ${verif.bestScore}%`
                                : "Uji"}
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            </RevealOnScroll>

            <RevealOnScroll delayMs={60}>
              <PriorityRoadmap
                result={result}
                resourcesBySkill={resourcesBySkill}
                progress={learningProgress}
                verifications={verifications}
                selectedPlanSkillIds={selectedPlanSkillIds}
                roleName={roleName}
                projectedScore={projectedScore}
                onTogglePlanSkill={handleTogglePlanSkill}
                onSelectDefaultPlan={handleSelectDefaultPlan}
                onSelectAllMissing={handleSelectAllMissing}
                onStatusChange={(skillId, status) =>
                  void handleStatusChange(skillId, status)
                }
                onStartQuiz={(skillId) => setActiveQuizSkillId(skillId)}
                onRecheckInput={() => goToStep("input")}
              />
            </RevealOnScroll>
          </>
        )}
      </section>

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
