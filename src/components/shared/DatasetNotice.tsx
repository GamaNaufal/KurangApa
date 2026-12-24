import React from "react";
import type { DatasetSnapshotMeta } from "@/lib/types";
import { formatSnapshotDate } from "@/lib/constants";

interface DatasetNoticeProps {
  metadata: DatasetSnapshotMeta;
  compact?: boolean;
}

export function DatasetNotice({ metadata, compact = false }: DatasetNoticeProps) {
  return (
    <p
      className={`text-[var(--color-ink-muted)] ${
        compact ? "text-xs" : "text-xs sm:text-sm"
      }`}
    >
      {metadata.isSample ? "Menggunakan data contoh " : "Berdasarkan "}
      <span className="font-mono font-medium text-[var(--color-ink)] tabular-nums">
        {metadata.cleanJobCount}
      </span>{" "}
      lowongan kerja (diperbarui {formatSnapshotDate(metadata.snapshotDate)}).
    </p>
  );
}
