"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AuthPanel } from "@/components/auth/AuthPanel";
import { useSupabaseAuth } from "@/components/auth/useSupabaseAuth";
import { SkillQuizModal } from "@/components/analyzer/SkillQuizModal";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { EmptyState, ErrorState, LoadingSkeleton } from "@/components/shared/StateViews";
import { getQuizForSkill } from "@/data/skill-quizzes";
import {
  EXPERIENCE_LEVEL_LABEL,
  LEARNING_STATUS_LABEL,
  PRIORITY_STAGE_META,
} from "@/lib/constants";
import {
  loadSkillVerifications,
  saveSkillVerification,
  type SkillVerificationRecord,
} from "@/lib/verification-store";
import type {
  LearningStatus,
  PlannedSkillItem,
  RoleSummary,
  SavedAnalysis,
  SkillDefinition,
} from "@/lib/types";

interface HistoryClientProps {
  roles: RoleSummary[];
  skills: SkillDefinition[];
  activeVersionTag: string;
  initialOpenId?: string;
}

function resolveAnalysisPlanSkills(
  item: SavedAnalysis,
  skillIdByLowerName: Map<string, SkillDefinition>
): PlannedSkillItem[] {
  if (item.plannedSkills && item.plannedSkills.length > 0) {
    return [...item.plannedSkills].sort((a, b) => a.stage - b.stage);
  }
  const matched: PlannedSkillItem[] = [];
  for (const rawName of item.topMissingSkillNames) {
    const found = skillIdByLowerName.get(rawName.trim().toLowerCase());
    if (found) {
      matched.push({ skillId: found.id, skillName: found.name, stage: 1 });
    }
  }
  return matched;
}

export function HistoryClient({
  roles,
  skills,
  activeVersionTag,
  initialOpenId,
}: HistoryClientProps) {
  const { authEnabled, loading: authLoading, user, progressRepo, syncMessage, signOut } =
    useSupabaseAuth();
  const [analyses, setAnalyses] = useState<SavedAnalysis[]>([]);
  const [progress, setProgress] = useState<Record<string, LearningStatus>>({});
  const [verifications, setVerifications] = useState<
    Record<string, SkillVerificationRecord>
  >({});
  const [activeQuizSkillId, setActiveQuizSkillId] = useState<string | null>(
    null
  );
  const [selectedAnalysisId, setSelectedAnalysisId] = useState<string | null>(
    initialOpenId ?? null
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
        setAnalyses(savedList);
        setProgress(savedProgress);
        setVerifications(savedVerifications);
        setLoaded(true);
      })
      .catch(() => {
        if (!active) return;
        setError("Gagal memuat riwayat analisis dan progres belajar.");
        setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [authLoading, progressRepo, syncMessage, reloadTick, user?.id]);

  async function handleDelete(id: string) {
    await progressRepo.deleteAnalysis(id);
    setAnalyses((prev) => prev.filter((item) => item.id !== id));
    setSelectedAnalysisId((prev) => (prev === id ? null : prev));
  }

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

  const selectedAnalysis = useMemo(
    () => analyses.find((item) => item.id === selectedAnalysisId) ?? null,
    [analyses, selectedAnalysisId]
  );

  const selectedPlanSkills = useMemo(
    () =>
      selectedAnalysis
        ? resolveAnalysisPlanSkills(selectedAnalysis, skillIdByLowerName)
        : [],
    [selectedAnalysis, skillIdByLowerName]
  );

  const doneCount = selectedPlanSkills.filter(
    (s) => progress[s.skillId] === "done"
  ).length;
  const inProgressCount = selectedPlanSkills.filter(
    (s) => progress[s.skillId] === "in_progress"
  ).length;
  const verifiedCount = selectedPlanSkills.filter(
    (s) => verifications[s.skillId]?.passed
  ).length;

  if (authLoading || !loaded) {
    return (
      <LoadingSkeleton
        label={
          user
            ? "Memuat riwayat analisis dari akun..."
            : "Memuat riwayat analisis lokal..."
        }
      />
    );
  }

  return (
    <div className="space-y-8">
      <AuthPanel
        user={user}
        authEnabled={authEnabled}
        syncMessage={syncMessage}
        onSignOut={signOut}
      />

      {error && (
        <ErrorState
          title="Gagal memuat riwayat"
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
            selectedAnalysis
              ? "grid grid-cols-1 gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-start"
              : "grid grid-cols-1 gap-6"
          }
        >
          <section
            aria-label="Daftar analisis tersimpan"
            className="stage-panel p-4 sm:p-6 space-y-4"
          >
          <div className="flex flex-wrap items-start justify-between gap-3 px-1">
            <div className="space-y-1">
              <h2 className="text-lg font-medium text-[var(--color-ink)]">
                Riwayat Analisis ({analyses.length})
              </h2>
              {analyses.length > 0 && !selectedAnalysis && (
                <p className="text-xs text-[var(--color-ink-muted)]">
                  Klik salah satu riwayat analisis untuk melihat progres belajar.
                </p>
              )}
            </div>
            {analyses.length > 0 && (
              <Link href="/analyzer" className="btn-secondary">
                Analisis Baru
              </Link>
            )}
          </div>

          {analyses.length === 0 ? (
            <EmptyState
              title="Belum ada rencana belajar yang diambil"
              description="Jalankan analisis skill atau CV, centang skill yang ingin dipelajari, lalu tekan Ambil Rencana Belajar untuk memantau progresnya di sini."
              action={
                <Link href="/analyzer" className="btn-primary">
                  Buka Analyzer
                </Link>
              }
            />
          ) : (
            <ul className="space-y-3">
              {analyses.map((item) => {
                const roleName =
                  roleNameMap.get(item.roleSlug) ?? item.roleSlug;
                const reopenParams = new URLSearchParams({
                  role: item.roleSlug,
                  level: item.experienceLevel,
                  source: item.inputSource,
                  savedScore: String(item.matchScore),
                  savedVersion: item.snapshotVersionTag,
                });
                if (item.userSkills.length > 0) {
                  reopenParams.set("skills", item.userSkills.join(","));
                }
                const isOutdated = item.snapshotVersionTag !== activeVersionTag;
                const isSelected = selectedAnalysis?.id === item.id;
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
                        setSelectedAnalysisId((prev) =>
                          prev === item.id ? null : item.id
                        )
                      }
                      aria-expanded={isSelected}
                      aria-controls="progres-belajar-panel"
                      className="block w-full space-y-3 p-5 pb-3 text-left transition-colors duration-200 hover:bg-[var(--color-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-accent)]"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <h3 className="text-base font-semibold text-[var(--color-ink)]">
                            {roleName}
                          </h3>
                          <p className="text-xs text-[var(--color-ink-muted)]">
                            {EXPERIENCE_LEVEL_LABEL[item.experienceLevel]} · Input{" "}
                            {item.inputSource === "cv" ? "CV" : "Manual"} ·{" "}
                            {new Intl.DateTimeFormat("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            }).format(new Date(item.createdAt))}
                          </p>
                        </div>

                        <div className="text-right">
                          <span className="font-mono text-2xl font-semibold text-[var(--color-ink)] tabular-nums">
                            {item.matchScore}%
                          </span>
                          <span className="block text-[11px] text-[var(--color-ink-muted)]">
                            Skor awal · {item.userSkills.length} skill dikuasai
                          </span>
                          <span
                            className={`mt-1 block text-[11px] font-medium ${
                              isSelected
                                ? "text-[var(--color-accent-soft-ink)]"
                                : "text-[var(--color-ink-secondary)]"
                            }`}
                          >
                            {isSelected ? "Progres terbuka" : "Lihat progres"}
                          </span>
                        </div>
                      </div>

                      {planSkills.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="text-[var(--color-ink-secondary)]">
                              Progres rencana belajar
                            </span>
                            <span className="font-mono font-semibold text-[var(--color-ink)] tabular-nums">
                              {planDoneCount}/{planSkills.length} skill selesai
                            </span>
                          </div>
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
                        </div>
                      )}

                      {item.topMissingSkillNames.length > 0 && (
                        <p className="text-xs text-[var(--color-ink-secondary)]">
                          Fokus utama:{" "}
                          <span className="font-medium text-[var(--color-ink)]">
                            {item.topMissingSkillNames.join(", ")}
                          </span>
                        </p>
                      )}

                      {isOutdated && (
                        <p className="text-[11px] text-[var(--color-status-progress-ink)]">
                          Data lowongan sudah diperbarui. Membuka ulang akan
                          menghitung ulang skormu dengan data terbaru.
                        </p>
                      )}
                    </button>

                    <div className="flex flex-wrap gap-2 px-5 pb-5 pt-2">
                      <Link
                        href={`/analyzer?${reopenParams.toString()}`}
                        className="btn-primary"
                      >
                        Buka Ulang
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

        {selectedAnalysis && (
          <section
            id="progres-belajar-panel"
            key={selectedAnalysis.id}
            aria-label="Ringkasan progres belajar"
            className="ka-page-enter surface-card-elevated p-5 sm:p-6 space-y-5 lg:sticky lg:top-20"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h2 className="text-lg font-medium text-[var(--color-ink)]">
                  Progres Belajar
                </h2>
                <p className="text-xs font-medium text-[var(--color-ink-secondary)]">
                  {roleNameMap.get(selectedAnalysis.roleSlug) ??
                    selectedAnalysis.roleSlug}{" "}
                  · {EXPERIENCE_LEVEL_LABEL[selectedAnalysis.experienceLevel]}
                </p>
                <p className="text-xs text-[var(--color-ink-muted)]">
                  Daftar skill khusus rencana ini. Status & lencana tetap
                  sinkron jika skill muncul di profesi lain.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAnalysisId(null)}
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
                Dikuasai
              </p>
            </div>
            <div className="rounded-[16px] border border-[#f2d7a4] bg-[var(--color-status-progress-bg)] p-3.5">
              <p className="font-mono text-2xl font-semibold text-[var(--color-status-progress-ink)] tabular-nums">
                {inProgressCount}
              </p>
              <p className="mt-1 text-[11px] font-medium text-[var(--color-status-progress-ink)]">
                Dipelajari
              </p>
            </div>
          </div>

          {selectedPlanSkills.length === 0 ? (
            <p className="rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4 text-xs leading-relaxed text-[var(--color-ink-muted)]">
              Riwayat lama ini belum menyimpan daftar skill rencana belajar.
              Klik <strong>Buka Ulang</strong> lalu tekan{" "}
              <strong>Ambil Rencana Belajar</strong> untuk memantau progresnya
              di sini.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--color-border)]">
              {selectedPlanSkills.map((planItem) => {
                const skillId = planItem.skillId;
                const status = progress[skillId] ?? "todo";
                const verification = verifications[skillId];
                const hasQuiz = Boolean(getQuizForSkill(skillId));
                const stageMeta = PRIORITY_STAGE_META[planItem.stage];
                return (
                <li
                  key={skillId}
                  className="flex flex-wrap items-center justify-between gap-2 py-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-[var(--color-ink)]">
                        {skillNameMap.get(skillId) ?? planItem.skillName}
                      </p>
                      <span
                        className={`rounded-[8px] border px-2 py-0.5 text-[10px] font-medium ${stageMeta.badgeClass}`}
                      >
                        Tahap {planItem.stage}
                      </span>
                      {verification?.passed && (
                        <span className="rounded-[8px] border border-[#b9e0cc] bg-[var(--color-status-done-bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--color-status-done-ink)]">
                          Terverifikasi {verification.bestScore}%
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--color-ink-muted)]">
                      {verification?.passed
                        ? "Lulus uji pemahaman"
                        : status === "done"
                          ? "Dikuasai (mandiri)"
                          : LEARNING_STATUS_LABEL[status]}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {hasQuiz && (
                      <button
                        type="button"
                        onClick={() => setActiveQuizSkillId(skillId)}
                        className={
                          verification?.passed
                            ? "btn-secondary min-h-[38px] px-3 text-xs"
                            : "btn-accent min-h-[38px] px-3 text-xs"
                        }
                      >
                        {verification?.passed ? "Ulangi Kuis" : "Uji Skill"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        void handleStatusChange(
                          skillId,
                          status === "done" ? "in_progress" : "done"
                        )
                      }
                      className="btn-secondary min-h-[38px] px-3 text-xs"
                    >
                      {status === "done" ? "Ubah ke Dipelajari" : "Tandai Dikuasai"}
                    </button>
                  </div>
                </li>
                );
              })}
            </ul>
          )}
          </section>
        )}
        </div>
      </RevealOnScroll>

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
