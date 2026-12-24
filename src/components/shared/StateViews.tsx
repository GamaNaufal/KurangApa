import React from "react";

export function Spinner({
  size = "md",
  className = "",
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const dimension = size === "sm" ? 18 : size === "lg" ? 36 : 26;
  return (
    <svg
      viewBox="0 0 24 24"
      width={dimension}
      height={dimension}
      fill="none"
      aria-hidden="true"
      className={`ka-spinner shrink-0 ${className}`}
    >
      <circle
        cx="12"
        cy="12"
        r="9.5"
        stroke="var(--color-border)"
        strokeWidth="2.5"
      />
      <path
        d="M12 2.5a9.5 9.5 0 0 1 9.5 9.5"
        stroke="var(--color-accent)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function LoadingSkeleton({ label = "Memuat data..." }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="surface-card flex min-h-[168px] flex-col items-center justify-center gap-3 p-8 text-center ka-fade-in"
    >
      <Spinner size="md" />
      <p className="text-sm font-medium text-[var(--color-ink-muted)]">{label}</p>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="surface-card p-8 text-center space-y-3">
      <div
        aria-hidden="true"
        className="mx-auto flex h-11 w-11 items-center justify-center rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface-recessed)] text-[var(--color-ink-muted)]"
      >
        <svg
          viewBox="0 0 20 20"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        >
          <rect x="3" y="4" width="14" height="12" rx="2" />
          <line x1="6.5" y1="9" x2="13.5" y2="9" />
          <line x1="6.5" y1="12.5" x2="10.5" y2="12.5" />
        </svg>
      </div>
      <h3 className="text-lg font-medium text-[var(--color-ink)]">{title}</h3>
      <p className="mx-auto max-w-md text-sm leading-relaxed text-[var(--color-ink-muted)]">
        {description}
      </p>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

interface ErrorStateProps {
  title: string;
  description: string;
  onRetry?: () => void;
}

export function ErrorState({ title, description, onRetry }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="rounded-[20px] border border-[#f3cbbd] bg-[var(--color-accent-soft)] p-6 space-y-3 text-[var(--color-accent-soft-ink)]"
    >
      <div className="flex items-start gap-3">
        <svg
          viewBox="0 0 20 20"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="mt-0.5 shrink-0"
        >
          <circle cx="10" cy="10" r="7.5" />
          <line x1="10" y1="6.5" x2="10" y2="10.5" />
          <circle cx="10" cy="13.5" r="0.6" fill="currentColor" />
        </svg>
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-[var(--color-accent-soft-ink)]">
            {title}
          </h3>
          <p className="text-sm leading-relaxed">{description}</p>
        </div>
      </div>
      {onRetry && (
        <div className="pt-1">
          <button type="button" onClick={onRetry} className="btn-secondary">
            Coba Lagi
          </button>
        </div>
      )}
    </div>
  );
}

export function LowSampleBadge({ count }: { count: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#f2d7a4] bg-[var(--color-status-progress-bg)] px-2.5 py-1 text-xs font-medium text-[var(--color-status-progress-ink)]">
      <svg
        viewBox="0 0 20 20"
        width="13"
        height="13"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        aria-hidden="true"
      >
        <path d="M10 3.2 2.8 16h14.4L10 3.2Z" />
        <line x1="10" y1="8.2" x2="10" y2="11.6" />
      </svg>
      <span>
        Data terbatas (<span className="font-mono tabular-nums">{count}</span> lowongan)
      </span>
    </span>
  );
}
