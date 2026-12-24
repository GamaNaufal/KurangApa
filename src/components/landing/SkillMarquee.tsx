import React from "react";
import { formatPercent } from "@/lib/constants";

interface MarqueeSkillItem {
  skillId: string;
  skillName: string;
  demandRate: number;
}

interface SkillMarqueeProps {
  items: MarqueeSkillItem[];
}

export function SkillMarquee({ items }: SkillMarqueeProps) {
  if (items.length === 0) return null;

  const track = (keyPrefix: string, ariaHidden?: boolean) => (
    <div
      aria-hidden={ariaHidden}
      className="flex shrink-0 items-center gap-3 pr-3"
    >
      {items.map((item, idx) => (
        <div
          key={`${keyPrefix}-${item.skillId}`}
          className="inline-flex shrink-0 items-center gap-2.5 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 shadow-[0_1px_2px_rgba(9,9,11,0.03)]"
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${
              idx < 3
                ? "bg-[var(--color-accent)]"
                : "bg-[var(--color-zinc-300)]"
            }`}
          />
          <span className="whitespace-nowrap text-sm font-medium text-[var(--color-ink)]">
            {item.skillName}
          </span>
          <span className="whitespace-nowrap font-mono text-xs font-semibold text-[var(--color-ink-muted)] tabular-nums">
            {formatPercent(item.demandRate, 0)}
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <section
      aria-label="Skill yang paling sering muncul di lowongan"
      className="mx-auto max-w-[1440px] px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8"
    >
      <p className="mb-3 px-1 text-xs font-medium text-[var(--color-ink-muted)]">
        Paling sering muncul di seluruh lowongan saat ini
      </p>

      <div className="ka-marquee-shell relative overflow-hidden py-1">
        <div className="ka-marquee-track flex w-max">
          {track("a")}
          {track("b", true)}
        </div>
      </div>
    </section>
  );
}
