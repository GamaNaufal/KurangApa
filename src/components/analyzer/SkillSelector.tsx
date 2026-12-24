"use client";

import React, { useMemo, useState } from "react";
import type { SkillDefinition } from "@/lib/types";

interface SkillSelectorProps {
  allSkills: SkillDefinition[];
  selectedSkillIds: string[];
  suggestedSkillIds: string[];
  onAddSkill: (skillId: string) => void;
  onRemoveSkill: (skillId: string) => void;
  onClearAll: () => void;
}

export function SkillSelector({
  allSkills,
  selectedSkillIds,
  suggestedSkillIds,
  onAddSkill,
  onRemoveSkill,
  onClearAll,
}: SkillSelectorProps) {
  const [query, setQuery] = useState("");
  const skillById = useMemo(
    () => new Map(allSkills.map((s) => [s.id, s])),
    [allSkills]
  );
  const selectedSet = useMemo(
    () => new Set(selectedSkillIds),
    [selectedSkillIds]
  );

  const suggestions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];
    return allSkills
      .filter((s) => {
        if (selectedSet.has(s.id)) return false;
        if (s.name.toLowerCase().includes(trimmed)) return true;
        if (s.id.toLowerCase().includes(trimmed)) return true;
        return s.aliases.some((alias) => alias.toLowerCase().includes(trimmed));
      })
      .slice(0, 8);
  }, [allSkills, query, selectedSet]);

  const quickAddSkills = useMemo(
    () =>
      suggestedSkillIds
        .filter((id) => !selectedSet.has(id))
        .slice(0, 6)
        .map((id) => skillById.get(id))
        .filter((s): s is SkillDefinition => Boolean(s)),
    [suggestedSkillIds, selectedSet, skillById]
  );

  function handleSelectSuggestion(skillId: string) {
    onAddSkill(skillId);
    setQuery("");
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label
          htmlFor="skill-search-input"
          className="block text-xs font-medium text-[var(--color-ink-muted)]"
        >
          Tambah Skill Manual
        </label>
        <div className="field-frame px-3.5">
          <input
            id="skill-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && suggestions.length > 0) {
                e.preventDefault();
                handleSelectSuggestion(suggestions[0].id);
              }
            }}
            placeholder="Ketik skill, misalnya SQL, Postgres, React, Figma..."
            autoComplete="off"
            className="h-11 w-full bg-transparent text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:outline-none"
          />
        </div>

        {query.trim().length > 0 && (
          <div
            role="listbox"
            aria-label="Hasil pencarian skill"
            className="rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5"
          >
            {suggestions.length === 0 ? (
              <p className="px-3 py-2.5 text-xs text-[var(--color-ink-muted)]">
                Skill tidak ditemukan di kamus KurangApa. Coba istilah umum lain
                seperti SQL, Python, React, atau Jira.
              </p>
            ) : (
              suggestions.map((skill) => (
                <button
                  key={skill.id}
                  type="button"
                  role="option"
                  aria-selected={false}
                  onClick={() => handleSelectSuggestion(skill.id)}
                  className="flex min-h-[44px] w-full items-center justify-between rounded-[12px] px-3 text-left text-sm text-[var(--color-ink)] hover:bg-[var(--color-surface-recessed)]"
                >
                  <span className="font-medium">{skill.name}</span>
                  <span className="text-xs text-[var(--color-ink-muted)]">
                    Tambah
                  </span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {quickAddSkills.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-[var(--color-ink-muted)]">
            Tambah cepat skill populer profesi ini:
          </p>
          <div className="flex flex-wrap gap-2">
            {quickAddSkills.map((sk) => (
              <button
                key={sk.id}
                type="button"
                onClick={() => onAddSkill(sk.id)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-ink-secondary)] hover:border-[var(--color-ink)] hover:text-[var(--color-ink)]"
              >
                <span aria-hidden="true">+</span>
                <span>{sk.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-[var(--color-ink-muted)]">
            Skill yang dipilih (
            <span className="font-mono font-semibold text-[var(--color-ink)] tabular-nums">
              {selectedSkillIds.length}
            </span>
            )
          </p>
          {selectedSkillIds.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="min-h-[36px] px-2 text-xs font-medium text-[var(--color-accent)] hover:underline underline-offset-4"
            >
              Hapus semua
            </button>
          )}
        </div>

        {selectedSkillIds.length === 0 ? (
          <p className="rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-3.5 py-3 text-xs text-[var(--color-ink-muted)]">
            Belum ada skill dipilih. Tambahkan lewat pencarian di atas, klik
            tambah cepat, atau unggah CV.
          </p>
        ) : (
          <ul className="flex flex-wrap gap-2" aria-label="Daftar skill terpilih">
            {selectedSkillIds.map((id) => {
              const name = skillById.get(id)?.name ?? id;
              return (
                <li
                  key={id}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-[12px] border border-[var(--color-ink)] bg-[var(--color-ink)] pl-3 pr-1 text-xs font-medium text-white"
                >
                  <span>{name}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveSkill(id)}
                    aria-label={`Hapus ${name}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-white/80 hover:bg-white/15 hover:text-white"
                  >
                    <svg
                      viewBox="0 0 16 16"
                      width="12"
                      height="12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <line x1="4" y1="4" x2="12" y2="12" />
                      <line x1="12" y1="4" x2="4" y2="12" />
                    </svg>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
