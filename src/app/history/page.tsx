import React from "react";
import type { Metadata } from "next";
import { HistoryClient } from "@/components/history/HistoryClient";
import { PageHeaderBanner } from "@/components/shared/PageHeaderBanner";
import { getMarketRepository } from "@/lib/repositories";

export const metadata: Metadata = {
  title: "Riwayat Analisis & Progres",
  description:
    "Lihat kembali hasil analisis celah skill yang tersimpan dan pantau progres belajar lintas profesi.",
};

export default async function HistoryPage(props: {
  searchParams?: Promise<{ open?: string | string[] }>;
} = {}) {
  const params = props.searchParams ? await props.searchParams : {};
  const initialOpenId =
    typeof params.open === "string" ? params.open : undefined;
  const repo = getMarketRepository();
  const [meta, roles, skills] = await Promise.all([
    repo.getSnapshotMetadata(),
    repo.getRoles(),
    repo.getSkills(),
  ]);

  return (
    <div className="w-full overflow-x-clip">
      <PageHeaderBanner
        imageSrc="/images/banner-history.jpg"
        imagePosition="center 58%"
        title="Riwayat Analisis & Progres Belajar"
        description="Pantau rencana belajar yang kamu ambil untuk setiap profesi dan buka ulang analisis kapan saja."
        badge={
          <>
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[var(--color-accent)]"
            />
            <span>Tersimpan di perangkat ini</span>
          </>
        }
      />

      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <HistoryClient
          roles={roles}
          skills={skills}
          activeVersionTag={meta.versionTag}
          initialOpenId={initialOpenId}
        />
      </div>
    </div>
  );
}
