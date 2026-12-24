import React from "react";

interface BrandLogoProps {
  variant?: "dark" | "light";
  size?: "sm" | "md";
}

export function BrandLogo({ variant = "dark", size = "md" }: BrandLogoProps) {
  const iconPx = size === "sm" ? 30 : 32;
  const textClass =
    size === "sm"
      ? "text-[1.125rem] font-semibold tracking-[-0.03em] text-[var(--color-ink)]"
      : "text-[1.1875rem] font-semibold tracking-[-0.03em] text-[var(--color-ink)]";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {variant === "dark" ? (
        <svg
          viewBox="0 0 32 32"
          width={iconPx}
          height={iconPx}
          aria-hidden="true"
          className="shrink-0"
        >
          <rect width="32" height="32" rx="8.5" fill="#09090B" />
          <rect x="9" y="7" width="4" height="18" rx="2" fill="#FFFFFF" />
          <line
            x1="11.8"
            y1="15.6"
            x2="21.3"
            y2="23"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <line
            x1="17.5"
            y1="12.6"
            x2="21.3"
            y2="9"
            stroke="#FF6B47"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <svg
          viewBox="0 0 32 32"
          width={iconPx}
          height={iconPx}
          aria-hidden="true"
          className="shrink-0"
        >
          <rect
            x="0.5"
            y="0.5"
            width="31"
            height="31"
            rx="8"
            fill="#FFFFFF"
            stroke="#E4E4E7"
            strokeWidth="1"
          />
          <rect x="9" y="7" width="4" height="18" rx="2" fill="#09090B" />
          <line
            x1="11.8"
            y1="15.6"
            x2="21.3"
            y2="23"
            stroke="#09090B"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <line
            x1="17.5"
            y1="12.6"
            x2="21.3"
            y2="9"
            stroke="#C83713"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
      )}
      <span className={textClass}>
        KurangApa
        <span className="text-[var(--color-accent)]">.</span>
      </span>
    </span>
  );
}
