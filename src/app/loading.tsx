import { Spinner } from "@/components/shared/StateViews";

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat halaman"
      className="mx-auto flex min-h-[55vh] max-w-[1280px] flex-col items-center justify-center gap-3.5 px-4 py-16 text-center ka-fade-in"
    >
      <Spinner size="lg" />
      <p className="text-sm font-medium text-[var(--color-ink-muted)]">
        Memuat halaman...
      </p>
    </div>
  );
}
