"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AuthPanel } from "@/components/auth/AuthPanel";
import { useSupabaseAuth } from "@/components/auth/useSupabaseAuth";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from "@/components/shared/StateViews";
import { EXPERIENCE_LEVEL_LABEL } from "@/lib/constants";
import { resolveAnalysisPlanSkills } from "@/lib/learning-plan";
import {
  loadSkillVerifications,
  type SkillVerificationRecord,
} from "@/lib/verification-store";
import type {
  LearningStatus,
  RoleSummary,
  SavedAnalysis,
  SkillDefinition,
} from "@/lib/types";

interface LearnHubClientProps {
  roles: RoleSummary[];
  skills: SkillDefinition[];
}

export function LearnHubClient({ roles, skills }: LearnHubClientProps) {
  const {
    authEnabled,
    loading: authLoading,
    user,
    progressRepo,
    syncMessage,
    signOut,
  } = useSupabaseAuth();
  const [programs, setPrograms] = useState<SavedAnalysis[]>([]);
  const [progress, setProgress] = useState<Record<string, LearningStatus>>({});
  const [verifications, setVerifications] = useState<
    Record<string, SkillVerificationRecord>
  >({});
  const [selectedProgramId, setSelectedProgramId] = useState<string | null>(
    null
  );
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const roleNameMap = useMemo(
    () => new Map(roles.map((r) => [r.slug, r.name])),
    [roles]
  );
  const skillNameMap = useMemo(
    () => new Map(skills.map((s) => [s.id, s.name])),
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
        setError(null);
        setPrograms(savedList);
        setProgress(savedProgress);
        setVerifications(savedVerifications);
        setLoaded(true);
      })
      .catch(() => {
        if (!active) return;
        setError("Gagal memuat daftar program belajar.");
        setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [authLoading, progressRepo, syncMessage, reloadTick, user?.id]);

  async function handleDelete(id: string) {
    await progressRepo.deleteAnalysis(id);
    setPrograms((prev) => prev.filter((item) => item.id !== id));
    setSelectedProgramId((prev) => (prev === id ? null : prev));
  }

  const selectedProgram = useMemo(
    () => programs.find((item) => item.id === selectedProgramId) ?? null,
    [programs, selectedProgramId]
  );

  const selectedPlanSkills = useMemo(
    () =>
      selectedProgram
        ? resolveAnalysisPlanSkills(selectedProgram, skillIdByLowerName)
        : [],
    [selectedProgram, skillIdByLowerName]
  );

  const doneCount = selectedPlanSkills.filter(
    (s) => progress[s.skillId] === "done"
  ).length;
  const inProgressCount = selectedPlanSkills.filter(
    (s) => progress[s.skillId] !== "done"
  ).length;
  const verifiedCount = selectedPlanSkills.filter(
    (s) => verifications[s.skillId]?.passed
  ).length;

  if (authLoading || !loaded) {
    return (
      <LoadingSkeleton
        label={
          user
            ? "Memuat program belajar dari akun..."
            : "Memuat program belajar..."
        }
      />
    );
  }

  return (
    <div className="space-y-8">
      {error && (
        <ErrorState
          title="Gagal memuat program belajar"
          description={error}
          onRetry={() => {
            setError(null);
            setReloadTick((t) => t + 1);
          }}
        />
      )}

      <RevealOnScroll>
        <div
          className={
            selectedProgram
              ? "grid grid-cols-1 gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-start"
              : "grid grid-cols-1 gap-6"
          }
        >
          <section
            aria-label="Daftar program belajar"
            className="stage-panel p-4 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <div className="space-y-0.5">
                <h2 className="text-lg font-medium text-[var(--color-ink)]">
                  Program Belajar ({programs.length})
                </h2>
                {programs.length > 0 && !selectedProgram && (
                  <p className="text-xs text-[var(--color-ink-muted)]">
                    Klik kartu program untuk melihat ringkasan progres, atau
                    langsung mulai belajar.
                  </p>
                )}
              </div>
              {programs.length > 0 && (
                <Link href="/analyzer" className="btn-secondary">
                  Buat Program Baru
                </Link>
              )}
            </div>

            {programs.length === 0 ? (
              <EmptyState
                title="Belum ada program belajar"
                description="Cek skill atau unggah CV-mu dulu, lalu pilih skill yang ingin dipelajari untuk memulai program belajar."
                action={
                  <Link href="/analyzer" className="btn-primary">
                    Cek Skill & CV
                  </Link>
                }
              />
            ) : (
              <ul className="space-y-3">
                {programs.map((item) => {
                  const roleName =
                    roleNameMap.get(item.roleSlug) ?? item.roleSlug;
                  const isSelected = selectedProgram?.id === item.id;
                  const planSkills = resolveAnalysisPlanSkills(
                    item,
                    skillIdByLowerName
                  );
                  const planDoneCount = planSkills.filter(
                    (s) => progress[s.skillId] === "done"
                  ).length;
                  const planPercent =
                    planSkills.length > 0
                      ? Math.round((planDoneCount / planSkills.length) * 100)
                      : 0;
                  const learnCtaLabel =
                    planSkills.length > 0 && planDoneCount === planSkills.length
                      ? "Lihat Program"
                      : planDoneCount > 0
                        ? "Lanjut Belajar"
                        : "Mulai Belajar";

                  return (
                    <li
                      key={item.id}
                      style={
                        isSelected
                          ? {
                              borderColor: "var(--color-ink)",
                              backgroundColor: "var(--color-surface-subtle)",
                            }
                          : undefined
                      }
                      className="group relative overflow-hidden surface-card-elevated transition-colors duration-200"
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[var(--color-accent)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isSelected
                            ? "scale-x-100"
                            : "scale-x-0 group-hover:scale-x-100"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedProgramId((prev) =>
                            prev === item.id ? null : item.id
                          )
                        }
                        aria-expanded={isSelected}
                        aria-controls="progres-program-panel"
                        className="block w-full space-y-3 p-5 pb-3 text-left transition-colors duration-200 hover:bg-[var(--color-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-accent)]"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-1">
                            <h3 className="text-base font-semibold text-[var(--color-ink)]">
                              {roleName}
                            </h3>
                            <p className="text-xs text-[var(--color-ink-muted)]">
                              {EXPERIENCE_LEVEL_LABEL[item.experienceLevel]}
                            </p>
                          </div>

                          <div className="text-right">
                            <span className="font-mono text-2xl font-semibold text-[var(--color-ink)] tabular-nums">
                              {planPercent}%
                            </span>
                            <span className="block text-xs text-[var(--color-ink-muted)]">
                              {planDoneCount}/{planSkills.length} modul selesai
                            </span>
                          </div>
                        </div>

                        {planSkills.length > 0 && (
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-recessed)]">
                            <div
                              className={`h-full rounded-full transition-[width] duration-300 ${
                                planPercent === 100
                                  ? "bg-[var(--color-status-done)]"
                                  : "bg-[var(--color-accent)]"
                              }`}
                              style={{ width: `${planPercent}%` }}
                            />
                          </div>
                        )}
                      </button>

                      <div className="flex flex-wrap gap-2 px-5 pb-5 pt-2">
                        <Link
                          href={`/learn/${encodeURIComponent(item.id)}`}
                          className="btn-primary"
                        >
                          {learnCtaLabel}
                        </Link>
                        <button
                          type="button"
                          onClick={() => void handleDelete(item.id)}
                          className="btn-secondary text-[var(--color-accent-soft-ink)]"
                        >
                          Hapus
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {selectedProgram && (
            <section
              id="progres-program-panel"
              key={selectedProgram.id}
              aria-label="Ringkasan progres belajar"
              className="ka-page-enter surface-card-elevated p-5 sm:p-6 space-y-5 lg:sticky lg:top-20"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <h2 className="text-lg font-medium text-[var(--color-ink)]">
                    Progres Belajar
                  </h2>
                  <p className="text-xs font-medium text-[var(--color-ink-secondary)]">
                    {roleNameMap.get(selectedProgram.roleSlug) ??
                      selectedProgram.roleSlug}{" "}
                    · {EXPERIENCE_LEVEL_LABEL[selectedProgram.experienceLevel]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProgramId(null)}
                  aria-label="Tutup panel progres belajar"
                  className="btn-secondary min-h-[38px] shrink-0 px-3 text-xs"
                >
                  Tutup
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-[16px] border border-[#b9e0cc] bg-[var(--color-status-done-bg)] p-3.5">
                  <p className="font-mono text-2xl font-semibold text-[var(--color-status-done-ink)] tabular-nums">
                    {verifiedCount}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-[var(--color-status-done-ink)]">
                    Terverifikasi
                  </p>
                </div>
                <div className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-3.5">
                  <p className="font-mono text-2xl font-semibold text-[var(--color-ink)] tabular-nums">
                    {doneCount}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-[var(--color-ink-secondary)]">
                    Selesai
                  </p>
                </div>
                <div className="rounded-[16px] border border-[#f2d7a4] bg-[var(--color-status-progress-bg)] p-3.5">
                  <p className="font-mono text-2xl font-semibold text-[var(--color-status-progress-ink)] tabular-nums">
                    {inProgressCount}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-[var(--color-status-progress-ink)]">
                    Tersisa
                  </p>
                </div>
              </div>

              {selectedPlanSkills.length === 0 ? (
                <p className="rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                  Belum ada daftar modul di program ini. Buat program baru dari
                  halaman Cek Skill & CV.
                </p>
              ) : (
                <ul className="divide-y divide-[var(--color-border)]">
                  {selectedPlanSkills.map((planItem) => {
                    const status = progress[planItem.skillId] ?? "todo";
                    const verification = verifications[planItem.skillId];
                    const isDone = status === "done";
                    return (
                      <li
                        key={planItem.skillId}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <p className="text-sm font-medium text-[var(--color-ink)]">
                          {skillNameMap.get(planItem.skillId) ??
                            planItem.skillName}
                        </p>
                        <span
                          className={`text-xs font-medium ${
                            isDone
                              ? "text-[var(--color-status-done-ink)]"
                              : "text-[var(--color-ink-muted)]"
                          }`}
                        >
                          {verification?.passed
                            ? `Terverifikasi ${verification.bestScore}%`
                            : isDone
                              ? "Selesai"
                              : "Belum selesai"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          )}
        </div>
      </RevealOnScroll>

      <AuthPanel
        user={user}
        authEnabled={authEnabled}
        syncMessage={syncMessage}
        redirectNext="/learn"
        onSignOut={signOut}
      />
    </div>
  );
}
