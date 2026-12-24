import React from "react";
import type { Metadata } from "next";
import { AnalyzerClient } from "@/components/analyzer/AnalyzerClient";
import { PageHeaderBanner } from "@/components/shared/PageHeaderBanner";
import { getMarketRepository } from "@/lib/repositories";
import type { ExperienceLevel, InputSource, RoleSlug } from "@/lib/types";

export const metadata: Metadata = {
  title: "CV & Skill-Gap Analyzer",
  description:
    "Hitung skor kecocokan CV atau daftar skill terhadap target profesi dan dapatkan urutan prioritas belajar gratis berbasis data.",
};

const VALID_LEVELS = new Set<ExperienceLevel>([
  "all",
  "entry",
  "junior",
  "mid",
  "senior",
]);

interface AnalyzerPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstParam(
  value: string | string[] | undefined
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AnalyzerPage({
  searchParams,
}: AnalyzerPageProps) {
  const params = await searchParams;
  const repo = getMarketRepository();
  const [metadataSnap, roles, allSkills] = await Promise.all([
    repo.getSnapshotMetadata(),
    repo.getRoles(),
    repo.getSkills(),
  ]);

  const roleSet = new Set(roles.map((r) => r.slug));
  const rawRole = firstParam(params.role) as RoleSlug | undefined;
  const initialRole: RoleSlug =
    rawRole && roleSet.has(rawRole) ? rawRole : roles[0]?.slug ?? "data-analyst";

  const rawLevel = firstParam(params.level) as ExperienceLevel | undefined;
  const initialLevel: ExperienceLevel =
    rawLevel && VALID_LEVELS.has(rawLevel) ? rawLevel : "entry";

  const skillSet = new Set(allSkills.map((s) => s.id));
  const rawSkills = firstParam(params.skills);
  const initialUserSkills = rawSkills
    ? Array.from(
        new Set(
          rawSkills
            .split(",")
            .map((s) => s.trim())
            .filter((s) => skillSet.has(s))
        )
      ).sort()
    : [];

  const rawSource = firstParam(params.source);
  const initialInputSource: InputSource = rawSource === "cv" ? "cv" : "manual";

  const savedVersion = firstParam(params.savedVersion);
  const savedScoreRaw = firstParam(params.savedScore);
  const savedScore = savedScoreRaw ? Number(savedScoreRaw) : NaN;
  const historicalBanner =
    savedVersion && Number.isFinite(savedScore)
      ? { savedVersion, savedScore }
      : null;

  const initialBenchmark = await repo.getRoleBenchmark(
    initialRole,
    initialLevel
  );
  const initialResources = await repo.getLearningResources(
    initialBenchmark.skills.map((s) => s.skillId)
  );

  return (
    <div className="w-full overflow-x-clip">
      <PageHeaderBanner
        imageSrc="/images/banner-analyzer.jpg"
        imagePosition="center 68%"
        title="CV & Skill-Gap Analyzer"
        description="Masukkan daftar skill atau unggah CV untuk menghitung kecocokan terhadap lowongan kerja dan menyusun urutan prioritas belajar."
        badge={
          <>
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[var(--color-status-done)]"
            />
            <span>Tanpa login</span>
            <span aria-hidden="true" className="text-[var(--color-zinc-300)]">
              ·
            </span>
            <span className="text-[var(--color-ink-muted)]">
              CV tidak disimpan
            </span>
          </>
        }
      />

      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <AnalyzerClient
          metadata={metadataSnap}
          roles={roles}
          allSkills={allSkills}
          initialRole={initialRole}
          initialLevel={initialLevel}
          initialBenchmark={initialBenchmark}
          initialResources={initialResources}
          initialUserSkills={initialUserSkills}
          initialInputSource={initialInputSource}
          historicalBanner={historicalBanner}
        />
      </div>
    </div>
  );
}
