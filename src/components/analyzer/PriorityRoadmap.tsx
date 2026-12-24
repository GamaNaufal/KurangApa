"use client";

import React from "react";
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

interface PriorityRoadmapProps {
  result: SkillGapResult;
  resourcesBySkill: Record<string, LearningResource[]>;
  progress: Record<string, LearningStatus>;
  onStatusChange: (skillId: string, status: LearningStatus) => void;
}

const STAGE_ORDER: PriorityStage[] = [1, 2, 3];
const STATUS_ORDER: LearningStatus[] = ["todo", "in_progress", "done"];

export function PriorityRoadmap({
  result,
  resourcesBySkill,
  progress,
  onStatusChange,
}: PriorityRoadmapProps) {
  if (result.missingSkills.length === 0) {
    return (
      <div className="rounded-[24px] border border-[#b9e0cc] bg-[var(--color-status-done-bg)] p-6 sm:p-8 text-[var(--color-status-done-ink)] space-y-2">
        <h2 className="text-xl font-medium text-[var(--color-status-done-ink)]">
          Seluruh skill utama sudah terpenuhi
        </h2>
        <p className="text-sm leading-relaxed">
          Profil skill kamu sudah mencakup seluruh skill utama untuk target
          profesi dan level ini. Coba naikkan target level pengalaman untuk
          melihat celah skill menuju jenjang berikutnya.
        </p>
      </div>
    );
  }

  return (
    <section aria-label="Rekomendasi prioritas belajar" className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-medium tracking-[-0.015em] text-[var(--color-ink)] sm:text-2xl">
          Rekomendasi Prioritas Belajar
        </h2>
        <p className="text-sm text-[var(--color-ink-muted)]">
          Diurutkan dari skill yang paling sering diminta industri dan paling
          besar mengangkat skor kecocokanmu.
        </p>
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

                return (
                  <article
                    key={item.skillId}
                    className={`surface-card p-5 space-y-4 transition-colors ${
                      status === "done" ? "bg-[var(--color-surface-subtle)]" : ""
                    }`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-base font-semibold text-[var(--color-ink)]">
                            {item.skillName}
                          </h4>
                          <span className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-ink-muted)]">
                            {SKILL_CATEGORY_LABEL[item.category]}
                          </span>
                          <span className="font-mono text-xs font-semibold text-[var(--color-accent)] tabular-nums">
                            {formatPercent(item.demandRate, 0)} lowongan
                          </span>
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
                  </article>
                );
              })}
            </div>
          </div>
        );
      })}
    </section>
  );
}
