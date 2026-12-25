import React from "react";
import type { Metadata } from "next";
import { LearnProgramClient } from "@/components/learn/LearnProgramClient";
import { PageHeaderBanner } from "@/components/shared/PageHeaderBanner";
import { getMarketRepository } from "@/lib/repositories";

export const metadata: Metadata = {
  title: "Program Belajar",
  description:
    "Pelajari materi gratis secara bertahap dan uji pemahamanmu sesuai rencana belajar yang diambil.",
};

interface LearnProgramPageProps {
  params: Promise<{ id: string }>;
}

export default async function LearnProgramPage({
  params,
}: LearnProgramPageProps) {
  const { id } = await params;
  const repo = getMarketRepository();
  const [meta, roles, skills] = await Promise.all([
    repo.getSnapshotMetadata(),
    repo.getRoles(),
    repo.getSkills(),
  ]);
  const resourcesBySkill = await repo.getLearningResources(
    skills.map((s) => s.id)
  );

  return (
    <div className="w-full overflow-x-clip">
      <PageHeaderBanner
        imageSrc="/images/banner-history.jpg"
        imagePosition="center 58%"
        title="Program Belajar"
        description="Pelajari materi gratis sesuai urutan prioritas, tandai progresmu, dan uji pemahaman lewat kuis singkat."
        badge={
          <>
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[var(--color-accent)]"
            />
            <span>Belajar terarah per lowongan</span>
          </>
        }
      />

      <div className="mx-auto max-w-[1160px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <LearnProgramClient
          analysisId={id}
          roles={roles}
          skills={skills}
          resourcesBySkill={resourcesBySkill}
          activeVersionTag={meta.versionTag}
        />
      </div>
    </div>
  );
}
