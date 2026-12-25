import React from "react";
import type { Metadata } from "next";
import { LearnHubClient } from "@/components/learn/LearnHubClient";
import { PageHeaderBanner } from "@/components/shared/PageHeaderBanner";
import { getMarketRepository } from "@/lib/repositories";

export const metadata: Metadata = {
  title: "Program Belajar",
  description:
    "Pantau progres program belajar yang sedang kamu jalani untuk setiap posisi target.",
};

export default async function LearnHubPage() {
  const repo = getMarketRepository();
  const [roles, skills] = await Promise.all([
    repo.getRoles(),
    repo.getSkills(),
  ]);

  return (
    <div className="w-full overflow-x-clip">
      <PageHeaderBanner
        imageSrc="/images/banner-history.jpg"
        imagePosition="center 58%"
        title="Program Belajar"
        description="Selesaikan materi dan kuis di setiap program belajar untuk menutup celah skill-mu."
      />

      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <LearnHubClient roles={roles} skills={skills} />
      </div>
    </div>
  );
}
