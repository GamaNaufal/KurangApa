import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { DatasetNotice } from "@/components/shared/DatasetNotice";
import { PageHeaderBanner } from "@/components/shared/PageHeaderBanner";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { ScrollParallax } from "@/components/shared/ScrollParallax";
import { formatSnapshotDate } from "@/lib/constants";
import { getMarketRepository } from "@/lib/repositories";

export const metadata: Metadata = {
  title: "Cara Kerja Penilaian",
  description:
    "Penjelasan sederhana bagaimana KurangApa menyaring lowongan kerja, mengenali skill di CV, menghitung skor kecocokan, dan menjaga privasimu.",
};

export default async function MethodologyPage() {
  const repo = getMarketRepository();
  const [meta, roles, skills] = await Promise.all([
    repo.getSnapshotMetadata(),
    repo.getRoles(),
    repo.getSkills(),
  ]);

  const cleaningSteps = [
    {
      label: "Total lowongan awal",
      value: meta.rawJobCount,
      note: "Data lowongan yang dikumpulkan sebelum disaring",
    },
    {
      label: "Lowongan ganda dihapus",
      value: meta.duplicateDroppedCount,
      note: "Menghindari iklan yang sama terhitung lebih dari sekali",
    },
    {
      label: "Di luar 7 profesi yang dibahas",
      value: meta.roleFilteredDroppedCount,
      note: "Fokus pada profesi digital yang tersedia di KurangApa",
    },
    {
      label: "Lowongan tanpa daftar skill jelas",
      value: meta.zeroSkillDroppedCount,
      note: "Dikeluarkan agar persentase kebutuhan skill tetap akurat",
    },
    {
      label: "Lowongan yang dipakai untuk analisis",
      value: meta.cleanJobCount,
      note: `Diperbarui ${formatSnapshotDate(meta.snapshotDate)}`,
    },
  ];

  return (
    <div className="w-full overflow-x-clip">
      <PageHeaderBanner
        imageSrc="/images/banner-methodology.jpg"
        imagePosition="center 46%"
        title="Cara Kerja Penilaian"
        description="Supaya kamu yakin dengan hasil skormu, berikut penjelasan sederhana tentang cara KurangApa mengolah data lowongan dan menilai kecocokan skill."
        badge={
          <>
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[var(--color-series-tfidf)]"
            />
            <span className="font-mono font-semibold tabular-nums">
              {skills.length}
            </span>
            <span className="text-[var(--color-ink-muted)]">skill</span>
            <span aria-hidden="true" className="text-[var(--color-zinc-300)]">
              ·
            </span>
            <span className="font-mono font-semibold tabular-nums">
              {roles.length}
            </span>
            <span className="text-[var(--color-ink-muted)]">profesi</span>
          </>
        }
      />

      <div className="mx-auto max-w-[1120px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-10">
        <DatasetNotice metadata={meta} compact />

        <RevealOnScroll>
          <section className="stage-panel p-5 sm:p-8 space-y-5">
            <div className="space-y-1">
              <span className="font-mono text-xs font-semibold text-[var(--color-accent)] tabular-nums">
                01
              </span>
              <h2 className="text-xl font-medium tracking-[-0.015em] text-[var(--color-ink)] sm:text-2xl">
                Penyaringan data lowongan
              </h2>
              <p className="text-sm text-[var(--color-ink-secondary)]">
                Tidak semua iklan lowongan langsung dipakai. Data yang ganda atau
                tidak menyebutkan skill teknis disaring dulu supaya hasil grafik
                tetap bersih.
              </p>
            </div>

            <ScrollParallax mode="range" shiftY={14} scaleEdge={0.988}>
              <ol className="divide-y divide-[var(--color-border)] rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] px-5 shadow-[var(--shadow-elevated-card)] sm:px-6">
                {cleaningSteps.map((step, idx) => (
                  <li
                    key={step.label}
                    className="-mx-2 flex flex-col gap-2 rounded-[12px] px-2 py-4 transition-colors duration-200 hover:bg-[var(--color-surface-subtle)] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p
                        className={`text-sm ${
                          idx === cleaningSteps.length - 1
                            ? "font-semibold text-[var(--color-ink)]"
                            : "font-medium text-[var(--color-ink)]"
                        }`}
                      >
                        {step.label}
                      </p>
                      <p className="text-xs text-[var(--color-ink-muted)]">
                        {step.note}
                      </p>
                    </div>
                    <span
                      className={`font-mono text-2xl font-semibold tabular-nums ${
                        idx === cleaningSteps.length - 1
                          ? "text-[var(--color-accent)]"
                          : "text-[var(--color-ink)]"
                      }`}
                    >
                      {step.value}
                    </span>
                  </li>
                ))}
              </ol>
            </ScrollParallax>
          </section>
        </RevealOnScroll>

        <RevealOnScroll delayMs={40}>
          <section className="max-w-[820px] space-y-3 border-t border-[var(--color-border)] pt-8">
            <span className="font-mono text-xs font-semibold text-[var(--color-accent)] tabular-nums">
              02
            </span>
            <h2 className="text-xl font-medium tracking-[-0.015em] text-[var(--color-ink)] sm:text-2xl">
              Mengenali berbagai penulisan skill
            </h2>
            <p className="text-[0.9375rem] leading-[1.65] text-[var(--color-ink-secondary)]">
              KurangApa mengenali{" "}
              <span className="font-mono font-semibold text-[var(--color-ink)] tabular-nums">
                {skills.length}
              </span>{" "}
              skill pada{" "}
              <span className="font-mono font-semibold text-[var(--color-ink)] tabular-nums">
                {roles.length}
              </span>{" "}
              profesi. Berbagai gaya penulisan digabung jadi satu agar kamu tidak
              kehilangan poin, misalnya <em className="pr-0.5">&ldquo;Postgres&rdquo;</em>{" "}
              tetap terbaca sebagai <strong>PostgreSQL</strong>, dan{" "}
              <em className="pr-0.5">&ldquo;uji kebergunaan&rdquo;</em> terbaca sebagai{" "}
              <strong>Usability Testing</strong>. Satu skill juga hanya dihitung
              sekali per lowongan supaya iklan yang mengulang kata tidak mengubah
              hasil.
            </p>
          </section>
        </RevealOnScroll>

        <RevealOnScroll delayMs={50}>
          <section className="max-w-[820px] space-y-4 border-t border-[var(--color-border)] pt-8">
            <div className="space-y-1">
              <span className="font-mono text-xs font-semibold text-[var(--color-accent)] tabular-nums">
                03
              </span>
              <h2 className="text-xl font-medium tracking-[-0.015em] text-[var(--color-ink)] sm:text-2xl">
                Bagaimana skor kecocokan dihitung?
              </h2>
            </div>
            <ScrollParallax mode="range" shiftY={12} scaleEdge={0.988}>
              <div className="surface-card-elevated p-5 sm:p-7 space-y-4">
                <p className="text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                  Setiap skill utama pada profesi pilihanmu dinilai berdasarkan dua
                  hal:
                </p>
                <ul className="space-y-2.5 text-sm leading-relaxed text-[var(--color-ink-secondary)] list-disc pl-5">
                  <li>
                    <strong>Seberapa sering dicari:</strong> makin banyak
                    lowongan yang meminta skill tersebut, makin besar perannya
                    dalam hasil penilaian.
                  </li>
                  <li>
                    <strong>Kekhasan untuk profesi:</strong> skill yang menjadi
                    ciri utama satu bidang diprioritaskan dibanding skill umum
                    yang muncul di hampir semua pekerjaan.
                  </li>
                </ul>
                <p className="text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                  Skormu menunjukkan seberapa lengkap skill utama yang sudah
                  kamu miliki untuk posisi dan level yang kamu pilih.
                </p>
              </div>
            </ScrollParallax>
          </section>
        </RevealOnScroll>

        <RevealOnScroll delayMs={60}>
          <section className="max-w-[820px] space-y-4 border-t border-[var(--color-border)] pt-8">
            <span className="font-mono text-xs font-semibold text-[var(--color-accent)] tabular-nums">
              04
            </span>
            <h2 className="text-xl font-medium tracking-[-0.015em] text-[var(--color-ink)] sm:text-2xl">
              Batasan hasil & privasi CV
            </h2>
            <ul className="space-y-2.5 text-sm leading-relaxed text-[var(--color-ink-secondary)] list-disc pl-5">
              <li>
                Skor ini membantu memetakan kesiapan belajarmu, bukan jaminan lolos
                wawancara atau seleksi perusahaan.
              </li>
              <li>
                Jika jumlah lowongan pada suatu pilihan masih kurang dari 10, sistem
                menampilkan tanda <strong>Data terbatas</strong> agar kamu bisa
                membacanya lebih hati-hati.
              </li>
              <li>
                CV PDF atau DOCX yang kamu unggah (maksimal 4 MB) hanya dibaca
                sementara untuk mendeteksi daftar skill dan tidak pernah disimpan.
              </li>
              <li>
                Penanda <strong>Sudah Dikuasai</strong> bersifat evaluasi
                mandiri, sedangkan lencana <strong>Terverifikasi</strong> hanya
                diberikan setelah lulus kuis pemahaman singkat 3 soal (minimal
                67%).
              </li>
            </ul>

            <div className="flex flex-wrap gap-3 pt-3">
              <Link href="/analyzer" className="btn-primary">
                Cek Skill & CV Saya
              </Link>
              <Link href="/trends" className="btn-secondary">
                Buka Dashboard Tren
              </Link>
            </div>
          </section>
        </RevealOnScroll>
      </div>
    </div>
  );
}
