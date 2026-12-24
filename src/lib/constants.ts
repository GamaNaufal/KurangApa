import type {
  ExperienceLevel,
  LearningStatus,
  PriorityStage,
  SkillCategory,
  WorkMode,
} from "@/lib/types";

export const EXPERIENCE_LEVEL_OPTIONS: Array<{
  value: ExperienceLevel;
  label: string;
  shortLabel: string;
}> = [
  { value: "all", label: "Semua Level", shortLabel: "Semua" },
  { value: "entry", label: "Entry / Fresh Grad (0-1 thn)", shortLabel: "Entry" },
  { value: "junior", label: "Junior (1-3 thn)", shortLabel: "Junior" },
  { value: "mid", label: "Mid-Level (3-5 thn)", shortLabel: "Mid" },
  { value: "senior", label: "Senior (5+ thn)", shortLabel: "Senior" },
];

export const EXPERIENCE_LEVEL_LABEL: Record<ExperienceLevel, string> = {
  all: "Semua Level",
  entry: "Entry / Fresh Grad",
  junior: "Junior",
  mid: "Mid-Level",
  senior: "Senior",
};

export const WORK_MODE_META: Record<
  WorkMode,
  { label: string; color: string }
> = {
  remote: { label: "Remote", color: "#C83713" },
  hybrid: { label: "Hybrid", color: "#2B4C7E" },
  onsite: { label: "On-site", color: "#09090B" },
  unspecified: { label: "Tidak disebutkan", color: "#71717A" },
};

export const SKILL_CATEGORY_LABEL: Record<SkillCategory, string> = {
  language: "Bahasa Pemrograman",
  framework: "Framework & Web",
  database: "Basis Data",
  data_tool: "Data & Analitik",
  design_tool: "Desain Produk",
  cloud_devops: "Cloud & Infrastruktur",
  testing: "Pengujian & QA",
  product_method: "Produk & Metodologi",
  soft_skill: "Soft Skill",
};

export const PRIORITY_STAGE_META: Record<
  PriorityStage,
  {
    label: string;
    shortLabel: string;
    description: string;
    badgeClass: string;
  }
> = {
  1: {
    label: "Tahap 1: Wajib Dikuasai Dulu",
    shortLabel: "Tahap 1: Wajib",
    description:
      "Skill dengan permintaan paling tinggi (>= 40% lowongan) atau fondasi utama yang paling berdampak pada skor kecocokan.",
    badgeClass:
      "bg-[var(--color-accent-soft)] text-[var(--color-accent-soft-ink)] border-[#f3cbbd]",
  },
  2: {
    label: "Tahap 2: Penguat Daya Saing",
    shortLabel: "Tahap 2: Penguat",
    description:
      "Skill pembeda yang diminta di 20% sampai 39% lowongan dan membantu lamaranmu menonjol dibanding pelamar lain.",
    badgeClass:
      "bg-[var(--color-series-tfidf-bg)] text-[var(--color-series-tfidf)] border-[#cad8ec]",
  },
  3: {
    label: "Tahap 3: Nilai Tambah",
    shortLabel: "Tahap 3: Tambahan",
    description:
      "Skill pelengkap untuk memperluas peluang kerja atau bersiap naik ke level pengalaman berikutnya.",
    badgeClass:
      "bg-[var(--color-surface-recessed)] text-[var(--color-ink-secondary)] border-[var(--color-border)]",
  },
};

export const LEARNING_STATUS_LABEL: Record<LearningStatus, string> = {
  todo: "Belum Mulai",
  in_progress: "Sedang Dipelajari",
  done: "Sudah Dikuasai",
};

export function formatSnapshotDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

export function formatPercent(rate: number, digits = 0): string {
  return `${(rate * 100).toFixed(digits)}%`;
}
