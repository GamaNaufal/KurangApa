"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AuthPanel } from "@/components/auth/AuthPanel";
import { useSupabaseAuth } from "@/components/auth/useSupabaseAuth";
import { SkillQuizModal } from "@/components/analyzer/SkillQuizModal";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { EmptyState, ErrorState, LoadingSkeleton } from "@/components/shared/StateViews";
import { getQuizForSkill } from "@/data/skill-quizzes";
import { EXPERIENCE_LEVEL_LABEL, LEARNING_STATUS_LABEL } from "@/lib/constants";
import {
  loadSkillVerifications,
  saveSkillVerification,
  type SkillVerificationRecord,
} from "@/lib/verification-store";
import type {
  LearningStatus,
  RoleSummary,
  SavedAnalysis,
  SkillDefinition,
} from "@/lib/types";

interface HistoryClientProps {
  roles: RoleSummary[];
  skills: SkillDefinition[];
  activeVersionTag: string;
}

export function HistoryClient({
  roles,
  skills,
  activeVersionTag,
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

  const trackedSkills = useMemo(
    () =>
      Object.entries(progress)
        .filter(([, status]) => status !== "todo")
        .sort((a, b) => (a[1] === "done" ? -1 : b[1] === "done" ? 1 : 0)),
    [progress]
  );

  const doneCount = trackedSkills.filter(([, st]) => st === "done").length;
  const inProgressCount = trackedSkills.filter(
    ([, st]) => st === "in_progress"
  ).length;
  const verifiedCount = Object.values(verifications).filter(
    (v) => v.passed
  ).length;
  const selectedAnalysis = useMemo(
    () => analyses.find((item) => item.id === selectedAnalysisId) ?? null,
    [analyses, selectedAnalysisId]
  );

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
              title="Belum ada analisis yang disimpan"
              description="Jalankan analisis skill atau CV lalu tekan tombol Simpan Hasil Analisis agar bisa dibandingkan kembali nanti."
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
                            {item.userSkills.length} skill dicatat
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

                      {item.topMissingSkillNames.length > 0 && (
                        <p className="text-xs text-[var(--color-ink-secondary)]">
                          Prioritas utama saat itu:{" "}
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
                  Progres skill berlaku lintas profesi.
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

          {trackedSkills.length === 0 ? (
            <p className="rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4 text-xs leading-relaxed text-[var(--color-ink-muted)]">
              Belum ada progres belajar tercatat. Tandai skill pada halaman
              Analyzer untuk memantau perkembanganmu di sini.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--color-border)]">
              {trackedSkills.map(([skillId, status]) => {
                const verification = verifications[skillId];
                const hasQuiz = Boolean(getQuizForSkill(skillId));
                return (
                <li
                  key={skillId}
                  className="flex flex-wrap items-center justify-between gap-2 py-3"
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-[var(--color-ink)]">
                        {skillNameMap.get(skillId) ?? skillId}
                      </p>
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
