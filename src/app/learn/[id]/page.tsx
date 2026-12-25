import React from "react";
import type { Metadata } from "next";
import { LearnProgramClient } from "@/components/learn/LearnProgramClient";
import { PageHeaderBanner } from "@/components/shared/PageHeaderBanner";
import { getMarketRepository } from "@/lib/repositories";

export const metadata: Metadata = {
  title: "Program Belajar",
  description:
    "Selesaikan materi gratis dan kuis singkat untuk setiap skill di program belajarmu.",
};

interface LearnProgramPageProps {
  params: Promise<{ id: string }>;
}

export default async function LearnProgramPage({
  params,
}: LearnProgramPageProps) {
  const { id } = await params;
  const repo = getMarketRepository();
  const [roles, skills] = await Promise.all([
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
        description="Selesaikan materi dan kuis di setiap modul untuk menguasai skill yang dibutuhkan posisi targetmu."
      />

      <div className="mx-auto max-w-[1160px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <LearnProgramClient
          analysisId={id}
          roles={roles}
          skills={skills}
          resourcesBySkill={resourcesBySkill}
        />
      </div>
    </div>
  );
}
