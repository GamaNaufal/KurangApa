"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CvDropzone } from "@/components/analyzer/CvDropzone";
import { MatchScoreCard } from "@/components/analyzer/MatchScoreCard";
import { PriorityRoadmap } from "@/components/analyzer/PriorityRoadmap";
import { SkillSelector } from "@/components/analyzer/SkillSelector";
import { CustomSelect } from "@/components/shared/CustomSelect";
import { DatasetNotice } from "@/components/shared/DatasetNotice";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { ErrorState, LoadingSkeleton } from "@/components/shared/StateViews";
import { analyzeSkillGap, simulateProjectedScore } from "@/lib/analyzer";
import { EXPERIENCE_LEVEL_OPTIONS } from "@/lib/constants";
import {
  getLocalProgressRepository,
  getMarketRepository,
} from "@/lib/repositories";
import type {
  DatasetSnapshotMeta,
  ExperienceLevel,
  InputSource,
  LearningResource,
  LearningStatus,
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cvWarnings, setCvWarnings] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [showInputPanel, setShowInputPanel] = useState(false);

  useEffect(() => {
    void getLocalProgressRepository()
      .getLearningProgress()
      .then((saved) => setLearningProgress(saved));
  }, []);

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
    await getLocalProgressRepository().setSkillProgress(skillId, status);
  }

  async function handleSaveAnalysis() {
    setSaving(true);
    setSaveFeedback(null);
    try {
      await getLocalProgressRepository().saveAnalysis({
        snapshotVersionTag: metadata.versionTag,
        roleSlug: role,
        experienceLevel: level,
        inputSource,
        userSkills: userSkillIds,
        matchScore: result.matchScore,
        topMissingSkillNames: result.missingSkills
          .slice(0, 3)
          .map((m) => m.skillName),
      });
      setSaveFeedback(
        "Hasil analisis tersimpan di browser perangkat ini. Lihat di halaman Riwayat."
      );
    } finally {
      setSaving(false);
    }
  }

  const showHistoricalNotice =
    historicalBanner && historicalBanner.savedVersion !== metadata.versionTag
      ? historicalBanner
      : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            aria-expanded={showInputPanel}
            aria-controls="analyzer-input-panel"
            onClick={() => setShowInputPanel((prev) => !prev)}
            className="btn-secondary min-h-[40px] px-3.5 text-xs sm:text-sm"
          >
            <svg
              viewBox="0 0 20 20"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect x="2.5" y="3.5" width="15" height="13" rx="2.5" />
              <line x1="7.5" y1="3.5" x2="7.5" y2="16.5" />
              {showInputPanel ? (
                <polyline points="12.5 8 10.2 10 12.5 12" />
              ) : (
                <polyline points="10.8 8 13 10 10.8 12" />
              )}
            </svg>
            <span>
              {showInputPanel
                ? "Sembunyikan Panel Input"
                : "Tampilkan Panel Input"}
            </span>
          </button>

          {!showInputPanel && (
            <span className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-3.5 text-xs font-medium text-[var(--color-ink-secondary)]">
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
        </div>

        <DatasetNotice metadata={metadata} compact />
      </div>

      <div
        className={`grid grid-cols-1 gap-6 lg:items-start ${
          showInputPanel ? "lg:grid-cols-[0.95fr_1.25fr]" : "lg:grid-cols-1"
        }`}
      >
        {/* Left Column: Input Stage (collapsible so results can expand full-width) */}
        <aside
          id="analyzer-input-panel"
          data-lenis-prevent
          hidden={!showInputPanel}
          className={`stage-panel ka-subtle-scroll p-4 sm:p-6 space-y-5 lg:sticky lg:top-20 lg:max-h-[calc(100vh-5.75rem)] lg:overflow-y-auto ka-fade-in ${
            showInputPanel ? "" : "hidden"
          }`}
        >
          <div className="surface-card-elevated p-5 space-y-4">
            <h2 className="text-base font-semibold text-[var(--color-ink)]">
              1. Target Profesi & Level
            </h2>
            <div className="grid grid-cols-1 gap-3">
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

          <div className="surface-card-elevated p-5 space-y-4">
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

          <div className="surface-card-elevated p-5 space-y-4">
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
        </aside>

        {/* Right Column: Diagnostics & Staged Learning Roadmap */}
        <div className="space-y-8 min-w-0">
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
                saving={saving}
                saveFeedback={saveFeedback}
                onSave={() => void handleSaveAnalysis()}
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
                      Belum ada skill yang cocok dengan posisi ini. Buka Panel
                      Input untuk menambahkan skill atau mengunggah CV.
                    </p>
                  ) : (
                    <ul className="flex flex-wrap gap-2">
                      {result.matchedSkills.map((sk) => (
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
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </RevealOnScroll>

              <RevealOnScroll delayMs={60}>
                <PriorityRoadmap
                  result={result}
                  resourcesBySkill={resourcesBySkill}
                  progress={learningProgress}
                  onStatusChange={(skillId, status) =>
                    void handleStatusChange(skillId, status)
                  }
                />
              </RevealOnScroll>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
