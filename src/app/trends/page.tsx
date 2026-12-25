import React from "react";
import type { Metadata } from "next";
import { PageHeaderBanner } from "@/components/shared/PageHeaderBanner";
import { TrendsClient } from "@/components/trends/TrendsClient";
import { getMarketRepository } from "@/lib/repositories";

export const metadata: Metadata = {
  title: "Tren Pasar Kerja",
  description:
    "Lihat skill yang paling dicari, sebaran sistem kerja remote/hybrid/on-site, dan perbedaan kebutuhan tiap level pengalaman.",
};

export default async function TrendsPage() {
  const repo = getMarketRepository();
  const [metadataSnap, roles, initialMetrics, initialWorkModes, initialComparison] =
    await Promise.all([
      repo.getSnapshotMetadata(),
      repo.getRoles(),
      repo.getMarketSkillMetrics("all", "all"),
      repo.getWorkModeStats("all", "all"),
      repo.getExperienceComparison("all"),
    ]);

  return (
    <div className="w-full overflow-x-clip">
      <PageHeaderBanner
        imageSrc="/images/banner-trends.jpg"
        imagePosition="center 62%"
        title="Dashboard Tren Pasar Kerja"
        description="Pantau skill yang paling sering diminta, skill kunci tiap profesi, sistem kerja, dan perubahan kebutuhan dari Entry hingga Senior."
      />

      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <TrendsClient
          metadata={metadataSnap}
          roles={roles}
          initialMetrics={initialMetrics}
          initialWorkModes={initialWorkModes}
          initialComparison={initialComparison}
        />
      </div>
    </div>
  );
}
