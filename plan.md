# KurangApa: Rencana Proyek & Arsitektur (`plan.md`)

> **Nama Aplikasi:** KurangApa
> **Tagline:** *"Cek kurangnya skill-mu sebelum ditolak HRD."*
> **Status:** Draf v1.0, menunggu persetujuan pemilik proyek sebelum menyusun `design.md` dan memulai implementasi
> **Tanggal:** 22 Desember 2026
> **Lokasi Proyek:** `D:\PROJEK\KurangApa`
> **Acuan Desain UI:** `design.md` (disusun di langkah berikutnya setelah `plan.md` disetujui, dengan referensi ritme visual dari `https://www.awesomic.com/` serta filter kualitas `antislop` + `ui-ux-pro-max`)

---

## Ringkasan Eksekutif

**Goal:** Membangun **KurangApa**, aplikasi web berbasis data yang membandingkan daftar skill atau isi CV pencari kerja (*fresh graduate* dan *career switcher*) terhadap data lowongan kerja aktual untuk menampilkan tren pasar, skor kecocokan berbasis TF-IDF, daftar *missing skills*, dan urutan prioritas belajar beserta tautan sumber gratis.

**Architecture:** Menggunakan **Opsi A (Next.js App Router + Adaptor Data JSON ke Supabase + Pipeline Python Offline)**. Proses Data Analysis (*cleaning*, EDA, normalisasi sinonim skill, pembobotan TF-IDF) berjalan offline di Python dan mengekspor artefak JSON terstruktur. Fase 1 membangun seluruh antarmuka dan mesin analisis deterministik di Next.js memakai adaptor JSON serta *parsing* CV *stateless* di memori (`/api/parse-cv`). Fase 2 menambahkan PostgreSQL + RLS + Supabase Auth opsional lalu menukar adaptor data ke Supabase tanpa merombak komponen UI.

**Tech Stack:**
- **Frontend & Route Handlers:** Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS v4, Recharts (visualisasi interaktif), `unpdf` (ekstraksi teks PDF di memori), `mammoth` (ekstraksi teks DOCX di memori)
- **Data Analysis Pipeline:** Python 3.11+, Pandas, NumPy, scikit-learn (`TfidfVectorizer`), Jupyter Notebook
- **Backend (Fase 2):** Supabase (PostgreSQL, Row Level Security, Supabase Auth opsional via `@supabase/ssr` & `@supabase/supabase-js`)
- **Testing & Quality:** Vitest, Testing Library (`@testing-library/react`), `pytest`, ESLint, `tsc --noEmit`

**Lingkungan Lokal Terverifikasi (22 Desember 2026):**
- Node.js `v24.11.0`, npm `11.6.1`, Python `3.11.9`, Git `2.50.0` (Windows).

---

## Global Constraints

Aturan lintas fase berikut wajib dipatuhi pada setiap tugas implementasi:

1. **Bahasa Antarmuka:** Bahasa Indonesia yang lugas, alami, dan profesional (istilah teknis yang lazim seperti *skill*, *remote*, *hybrid*, *on-site*, *fresh graduate*, *career switcher*, dan *TF-IDF* dipertahankan apa adanya).
2. **Larangan Data Palsu:** Dilarang menampilkan angka statistik fiktif (misalnya "10K+ pengguna" atau "95% diterima kerja") atau testimoni karangan. Seluruh angka di UI berasal dari artefak dataset yang diproses dan menampilkan metadata sumber, tanggal *snapshot*, serta jumlah sampel (`n`).
3. **Privasi CV Tanpa Simpan File:** File CV (PDF/DOCX) hanya dibaca di memori server pada `/api/parse-cv` untuk mengekstrak teks dan mencocokkan skill, lalu segera dibuang. File mentah CV tidak pernah ditulis ke disk atau disimpan ke Supabase Storage.
4. **Akses Guest-First:** Seluruh fitur utama (Dashboard Tren, Analyzer CV/Skill, Rekomendasi Prioritas Belajar, Metodologi) dapat digunakan penuh tanpa login. Login Supabase di Fase 2 bersifat opsional untuk menyimpan riwayat analisis dan menyinkronkan *checklist* belajar lintas perangkat.
5. **Kepatuhan Antislop & Aksesibilitas:** Tanpa karakter *em dash* (`—`) di teks antarmuka, responsif penuh sejak mobile (tanpa *horizontal overflow*, target sentuh minimal `44px`), kontras minimal WCAG AA (`4.5:1` teks normal, `3:1` teks besar), navigasi penuh lewat keyboard, dan setiap tampilan berbasis data wajib menyediakan status *loading*, *empty*, serta *error*.
6. **Ketahanan Kontrak Data Fase 1 ke Fase 2:** Komponen UI dilarang mengimpor file JSON langsung; seluruh pembacaan data wajib melewati antarmuka `MarketRepository` dan `ProgressRepository`.
7. **Prinsip Ringkas (YAGNI):** Tidak menambah fitur di luar ruang lingkup inti tanpa persetujuan (tidak ada panel admin CMS, chat AI, scraping live, notifikasi email, atau sistem rekomendasi lowongan harian).

---

## Review Focus

Lima kelas input atau kondisi kegagalan paling berisiko yang wajib ditangani dan diuji secara eksplisit:

1. **PDF Hasil Scan (Berbasis Gambar Tanpa Lapisan Teks):** Pengguna mengunggah CV PDF yang hanya berisi gambar sehingga teks terekstrak kosong atau sangat pendek (`< 50` karakter). Sistem harus mengembalikan peringatan yang jelas (bukan skor 0% yang menyesatkan) dan mengarahkan pengguna ke input manual atau PDF berbasis teks.
2. **Variasi Penulisan & Tabrakan Kata Singkat pada Nama Skill:** CV berisi `React.js`, `ReactJS`, `Postgres`, `NodeJS`, `C++`, `C#`, `.NET`, atau kalimat biasa mengandung huruf `R` dan kata `go` (`"good"`, `"goal"`). Ekstraktor wajib menormalkan sinonim ke `skill_id` kanonik dengan batas token aman sehingga `C++`/`C#`/`.NET` terdeteksi akurat dan kata umum tidak memicu positif palsu.
3. **File CV Tidak Valid, Rusak, atau Kebesaran:** Pengguna mengunggah file `.exe`/`.jpg` yang diganti ekstensi menjadi `.pdf`, file PDF korup, atau file `> 4 MB`. Validasi klien langsung menolak file `> 4 MB` sebelum dikirim, dan endpoint `/api/parse-cv` memvalidasi ulang ukuran (`<= 4 MB`, aman di bawah batas payload `4.5 MB` Vercel Hobby) serta *magic bytes* (`%PDF` untuk PDF, `PK\x03\x04` untuk DOCX) sebelum parsing dan mengembalikan status HTTP `400`/`413` dengan pesan ramah dalam bahasa Indonesia.
4. **Kohort Filter dengan Sampel Kecil (`n < 10`):** Pengguna memilih kombinasi profesi + level pengalaman tertentu yang hanya memiliki sedikit lowongan pada dataset. Dashboard dan Analyzer wajib menampilkan lencana peringatan *"Sampel terbatas (n = X)"* agar persentase permintaan tidak disalahartikan sebagai tren pasar luas.
5. **Transisi Guest ke Akun Login di Fase 2:** Pengguna sudah menyimpan riwayat analisis dan menandai progres belajar sebagai tamu (`localStorage`) lalu memutuskan login dengan Supabase Auth. Sistem harus menggabungkan keduanya secara idempoten (progres belajar mengikuti prioritas status paling maju: `done > in_progress > todo`; riwayat analisis di-upsert berdasarkan UUID klien tanpa duplikasi dan tanpa gagal FK meski berasal dari snapshot lama/sampel).

---

## 1. Tujuan, Batasan, dan Pendekatan yang Dipilih

### 1.1 Tujuan Produk & Nilai Portofolio
- Membantu *fresh graduate* dan *career switcher* memetakan jarak antara skill saat ini dan kebutuhan nyata lowongan kerja sebelum mengirim lamaran.
- Memadukan bukti nyata **Data Analysis** (notebook EDA, *data cleaning*, kamus sinonim bilingual, pembobotan TF-IDF yang transparan, visualisasi) dan **Web Engineering** (Next.js App Router, kontrak repositori bersih, parsing dokumen aman, PostgreSQL + RLS di Supabase) dalam satu produk yang langsung bisa dicoba rekruter tanpa hambatan login.

### 1.2 Ruang Lingkup vs Non-Goals

| Masuk Ruang Lingkup (In-Scope) | Di Luar Ruang Lingkup (Non-Goals / Anti-Goals) |
| :--- | :--- |
| 7 peran digital/tech fokus pasar Indonesia (`data-analyst`, `frontend-developer`, `backend-developer`, `fullstack-developer`, `ui-ux-designer`, `qa-engineer`, `product-manager`) | Mencakup seluruh profesi non-tech pada versi awal (membuat bobot TF-IDF terlalu tipis) |
| Pipeline Python offline (`cleaning`, EDA, TF-IDF, ekspor JSON + CSV bersih) | *Live web scraping* portal lowongan atau integrasi API lowongan berbayar |
| Dashboard Tren Pasar Kerja (top skills, sebaran remote/hybrid/on-site, perbandingan antar level pengalaman) | Portal papan lowongan kerja (*job board*) dengan fitur melamar kerja |
| CV & Skill-Gap Analyzer (input manual + unggah PDF/DOCX stateless di memori) | Penyimpanan permanen file CV di cloud storage atau pembuatan ulang CV berbasis LLM |
| Rekomendasi Prioritas Belajar 3 tahap + tautan kursus/dokumentasi gratis + *checklist* progres interaktif | Sistem LMS internal, kuis sertifikasi, atau langganan berbayar |
| Login opsional di Fase 2 untuk simpan riwayat analisis & sinkronisasi progres | Halaman admin CMS, profil sosial publik, atau notifikasi email otomatis |

### 1.3 Pendekatan Arsitektur yang Dipertimbangkan

| Opsi | Ringkasan | Trade-Off Utama | Keputusan |
| :--- | :--- | :--- | :--- |
| **Opsi A: Next.js + Adaptor Repository (JSON -> Supabase) + Pipeline Python Offline** | Python menghasilkan artefak dataset & bobot TF-IDF; Next.js menangani UI, `/api/parse-cv`, dan mesin scoring deterministik; Fase 2 cukup mengganti adaptor JSON ke Supabase. | Format tokenisasi/bobot antara Python dan TypeScript harus dijaga sinkron lewat fixture uji bersama. | **Dipilih** (paling ramping, nol server tambahan, transisi Fase 1 -> 2 mulus, artefak Data Analysis utuh) |
| **Opsi B: 100% Client-Side Fase 1 + Supabase Edge Functions / RPC Fase 2** | Parsing PDF dilakukan di browser, lalu di Fase 2 logika dipindah ke Postgres RPC/Edge Functions. | Bundle browser berat (`pdfjs-dist`) dan ada penulisan ulang logika dari client ke server di Fase 2. | Ditolak |
| **Opsi C: Next.js + Supabase + Backend FastAPI Terpisah** | Parsing CV dan scoring TF-IDF dijalankan oleh microservice Python terpisah. | Menambah server di luar rencana Next.js + Supabase, menyulitkan hosting gratis (*cold start*), terlalu kompleks untuk portofolio. | Ditolak |

---

## 2. Strategi Data Analysis & Metodologi Scoring

Bagian ini menjadi fondasi portofolio Data Analysis di `KurangApa`.

### 2.1 Sumber Dataset & Transparansi Provenance
- **Format Masukan Standar (`data/raw/jobs_raw.csv`):** Kolom minimal `job_id`, `title`, `company`, `location`, `work_mode_raw`, `experience_raw`, `description`, `posted_date`, `source_name`.
- **Akuisisi Data Nyata:** Pipeline dirancang untuk mengolah dataset publik lowongan kerja tech Indonesia (misalnya ekspor Kaggle Indonesian Tech/IT Job Postings dari JobStreet/Glints/Kalibrr) yang diletakkan di `data/raw/jobs_raw.csv` dan didokumentasikan lisensi serta tanggal ambilnya di `data/README.md`.
- **Fallback Terbuka Saat Pengembangan Awal:** Selama dataset publik final belum diletakkan di `data/raw/`, repositori menyertakan dataset pengembangan terstruktur (`data/sample/jobs_sample.csv`, sekitar 350 baris realistis lintas 7 peran dan 4 level pengalaman) dengan flag `is_sample: true` pada metadata snapshot. Jika `is_sample: true`, UI wajib menampilkan penanda jujur *"Mode Dataset Sampel Pengembangan"* dan menyembunyikan penanda tersebut otomatis saat dataset publik aktual sudah diproses (`is_sample: false`).

### 2.2 Tahapan Pipeline Python (`data/scripts/build_dataset.py` & `notebooks/01_eda_and_tfidf.ipynb`)
1. **Validasi Skema & Pembersihan Teks (*Cleaning*):**
   - Hapus baris tanpa `title` atau `description`, normalisasi spasi/HTML tags/karakter tak terlihat, konversi ke huruf kecil untuk pemrosesan.
   - Deduplikasi berbasis pasangan `(normalized_title, normalized_company, normalized_location, description_sha1_prefix)`.
2. **Klasifikasi Peran & Normalisasi Atribut:**
   - Pemetaan judul lowongan ke 7 `role_slug` menggunakan aturan frasa terprioritas (`data/reference/role_rules.json`); lowongan di luar 7 peran dicatat di log EDA lalu disaring keluar.
   - Normalisasi level pengalaman ke 4 nilai baku: `entry` (0 sampai 1 tahun / *fresh graduate* / magang), `junior` (1 sampai 3 tahun), `mid` (3 sampai 5 tahun), `senior` (5+ tahun). Lowongan tanpa keterangan level masuk kategori `unspecified` (tetap dihitung di agregat `all`, tidak memengaruhi filter level spesifik).
   - Normalisasi sistem kerja: `remote`, `hybrid`, `onsite`, `unspecified`.
3. **Ekstraksi Skill Berbasis Kamus Bilingual (`data/reference/skills_taxonomy.json`):**
   - Sekitar 80 sampai 110 skill kanonik lintas 7 peran, masing-masing memiliki `id`, `name`, `category` (`language`, `framework`, `database`, `data_tool`, `design_tool`, `cloud_devops`, `testing`, `product_method`, `soft_skill`), `aliases`, `is_foundational`, dan opsional `match_pattern` regex kustom untuk simbol khusus (`c++`, `c#`, `.net`, `node.js`, `next.js`, `r`, `go`).
   - Setiap lowongan menghasilkan himpunan unik `extracted_skills` (satu skill dihitung maksimal satu kali per lowongan agar iklan yang mengulang kata kunci tidak menggelembungkan statistik).
   - Lowongan di dalam 7 peran target yang menghasilkan **0 skill terdeteksi** disaring keluar dari `clean_job_count`, `cohort_total`, dan korpus TF-IDF agar iklan minim informasi tidak mengencerkan `demand_rate`; jumlahnya dicatat secara transparan di metadata snapshot sebagai `zero_skill_dropped_count` dan ditampilkan di halaman `/methodology`.
4. **Perhitungan Permintaan, Sistem Kerja, & Pembobotan TF-IDF:**
   - Kohort agregasi dihitung untuk seluruh kombinasi `(role_slug, experience_level)` mencakup 7 peran **serta agregat lintas peran `role_slug = "all"`** × 5 nilai level (`all`, `entry`, `junior`, `mid`, `senior`), total 40 kohort.
   - Seluruh skill dengan `posting_count > 0` pada masing-masing kohort disimpan di artefak JSON dan tabel `role_skill_metrics` (agar grafik perbandingan antar level di `/trends` tidak terputus). Untuk setiap skill dalam kohort:
     - **Tingkat Permintaan (`demand_rate`):** `posting_count / cohort_total` dalam rentang `[0, 1]`.
     - **Bobot TF-IDF Mentah (`tfidf_weight`):** `TfidfVectorizer(lowercase=False, tokenizer=identity, binary=True, smooth_idf=True, norm="l2")` dijalankan pada korpus token `skill_id` seluruh lowongan bersih (`clean_job_count`). Nilai `tfidf_weight` adalah rata-rata skor TF-IDF skill tersebut di seluruh lowongan dalam kohort.
     - **Bobot TF-IDF Ternormalisasi (`tfidf_norm`):** Skala berjangkar nol terhadap nilai maksimum kohort: `tfidf_norm = tfidf_weight / max_tfidf_in_cohort` (`0` jika `max == 0`), disimpan eksplisit bersama `tfidf_weight` agar rincian rumus di UI selalu cocok persis.
     - **Skor Kepentingan Gabungan (`importance_score`):**
       $$
       \text{importance\_score} = 0.65 \times \text{demand\_rate} + 0.35 \times \text{tfidf\_norm}
       $$
       Kombinasi ini memastikan skill wajib industri tetap berada di peringkat atas (`demand_rate`) sekaligus mengangkat skill pembeda spesifik profesi dibanding skill umum (`tfidf_norm`).
   - **Statistik Sistem Kerja (`work_mode`):** Untuk setiap kohort, simpan seluruh 4 kategori (`remote`, `hybrid`, `onsite`, `unspecified`) beserta `posting_count` dan `share_rate = posting_count / cohort_total` (total 4 kategori = `1.0`).
5. **Ekspor Artefak Deterministik:**
   - `data/processed/market-snapshot.json` (disalin ke `src/data/market-snapshot.json` untuk Fase 1)
   - `data/processed/jobs_clean.csv` (untuk analisis lanjut di notebook EDA)
   - `data/processed/parity-fixtures.json` (5 skenario uji berisi input skill + teks CV + ekspektasi skor & peringkat yang dibaca oleh `pytest` dan Vitest agar hasil Python dan TypeScript identik).

### 2.3 Rumus Skor Kecocokan & Prioritas Belajar (`src/lib/analyzer.ts`)
- **Benchmark Profesi ($B$):** Dari daftar metrik kohort target (`role_slug` konkret + `experience_level`), saring skill dengan `demand_rate >= 0.08`, urutkan menurun berdasarkan `(importance_score, demand_rate, skill_id alfabetis naik)`, lalu ambil maksimal **20 skill teratas**. (Fallback untuk kohort sangat kecil: jika kurang dari 5 skill lolos batas `0.08`, ambil hingga 10 skill teratas dengan `posting_count > 0` berdasarkan urutan yang sama.)
- **Skor Kecocokan (`match_score`):**
  $$
  \text{match\_score} = \text{round}\!\left(\frac{\sum_{s \in M} \text{importance\_score}(s)}{\sum_{s \in B} \text{importance\_score}(s)} \times 100\right)
  $$
  dengan $B$ adalah himpunan skill benchmark kohort target dan $M = B \cap U$ adalah skill pengguna yang cocok.
- **Urutan & Kelompok Prioritas Belajar untuk Missing Skills ($B \setminus U$):**
  - Hitung `priority_score = importance_score * (is_foundational ? 1.15 : 1.0)` untuk setiap missing skill, lalu urutkan menurun berdasarkan `(priority_score, demand_rate, skill_id alfabetis naik)`.
  - Tetapkan tahap belajar secara deterministik tanpa konflik urutan:
    1. **Tahap 1: Wajib Dikuasai Dulu:** Semua missing skills dengan `demand_rate >= 0.40`. Jika jumlahnya kurang dari 3, promosikan missing skills fondasional (`is_foundational = true`) dengan `priority_score` tertinggi dari sisa daftar (atau skill dengan `priority_score` tertinggi berikutnya jika tidak ada lagi yang fondasional) hingga Tahap 1 terisi maksimal 3 item.
    2. **Tahap 2: Penguat Daya Saing:** Dari sisa missing skills di luar Tahap 1, ambil skill dengan `demand_rate >= 0.20` (maksimal 5 item dengan `priority_score` tertinggi).
    3. **Tahap 3: Nilai Tambah:** Seluruh sisa missing skills pada benchmark.
  - Baik `MissingSkillList` maupun `PriorityRoadmap` selalu mengurutkan tampilan berdasarkan `(stage naik, priority_score turun, demand_rate turun, skill_id naik)` sehingga tidak pernah ada inversi peringkat antar tahap.
  - Setiap skill terhubung ke 1 sampai 3 referensi belajar gratis terkurasi (`data/reference/learning_resources.json`) berisi judul, penyedia (MDN, freeCodeCamp, Kaggle Learn, React Docs, PostgreSQL Tutorial, Roadmap.sh, kanal edukasi gratis Indonesia/Inggris), bahasa (`id`/`en`), estimasi jam belajar, dan tingkat (`beginner`/`intermediate`).
  - **Simulasi Skor Langsung:** Ketika pengguna mencentang sebuah missing skill sebagai `done` pada *checklist* belajar, UI menghitung ulang proyeksi `match_score` secara instan (*"Jika menguasai SQL + Tableau, kecocokan naik dari 48% ke 72%"*).

---

## 3. Arsitektur Aplikasi & Struktur Folder

### 3.1 Kontrak Antarmuka Inti

Seluruh kontrak tipe hidup di `src/lib/types.ts` dan dipakai bersama oleh Fase 1 dan Fase 2:

```ts
export type RoleSlug =
  | "data-analyst"
  | "frontend-developer"
  | "backend-developer"
  | "fullstack-developer"
  | "ui-ux-designer"
  | "qa-engineer"
  | "product-manager";

export type ExperienceLevel = "all" | "entry" | "junior" | "mid" | "senior";
export type WorkMode = "remote" | "hybrid" | "onsite" | "unspecified";
export type LearningStatus = "todo" | "in_progress" | "done";

export interface MarketRepository {
  getSnapshotMetadata(): Promise<DatasetSnapshotMeta>;
  getRoles(): Promise<RoleSummary[]>;
  getSkills(): Promise<SkillDefinition[]>;
  getMarketSkillMetrics(role: RoleSlug | "all", level: ExperienceLevel): Promise<SkillCohortMetrics>;
  getRoleBenchmark(role: RoleSlug, level: ExperienceLevel): Promise<RoleBenchmark>;
  getWorkModeStats(role: RoleSlug | "all", level: ExperienceLevel): Promise<WorkModeStat[]>;
  getExperienceComparison(role: RoleSlug | "all"): Promise<ExperienceComparisonPoint[]>;
  getLearningResources(skillIds: string[]): Promise<Record<string, LearningResource[]>>;
}

export interface ProgressRepository {
  listSavedAnalyses(): Promise<SavedAnalysis[]>;
  saveAnalysis(input: SaveAnalysisInput): Promise<SavedAnalysis>;
  deleteAnalysis(id: string): Promise<void>;
  getLearningProgress(): Promise<Record<string, LearningStatus>>;
  setSkillProgress(skillId: string, status: LearningStatus): Promise<void>;
}
```

### 3.2 Struktur Folder Proyek (`D:\PROJEK\KurangApa\`)

```text
KurangApa/
├── plan.md                                # Dokumen rencana induk ini
├── design.md                              # Acuan desain UI bergaya Awesomic (dibuat setelah plan.md disetujui)
├── README.md                              # Dokumentasi portofolio, hasil EDA, dan cara menjalankan proyek
├── data/
│   ├── README.md                          # Sumber dataset, lisensi, dan cara pembaruan snapshot
│   ├── raw/                               # CSV mentah lowongan publik (di-gitignore jika besar)
│   ├── sample/
│   │   └── jobs_sample.csv                # Dataset sampel terstruktur untuk pengembangan & tes
│   ├── reference/
│   │   ├── roles.json                     # 7 peran target & aturan klasifikasi
│   │   ├── skills_taxonomy.json           # Kamus skill bilingual + alias + regex aman
│   │   └── learning_resources.json        # Katalog referensi/kursus gratis terkurasi per skill_id
│   ├── processed/                         # Output pipeline (market-snapshot.json, jobs_clean.csv, parity-fixtures.json)
│   └── scripts/
│       ├── build_dataset.py               # Pipeline cleaning + ekstraksi skill + TF-IDF + ekspor JSON
│       └── test_build_dataset.py          # Unit test pytest untuk pipeline & ekstraksi skill
├── notebooks/
│   └── 01_eda_and_tfidf.ipynb             # Notebook EDA, distribusi sistem kerja, validasi TF-IDF untuk portofolio
├── scripts/
│   └── seed-supabase.mjs                  # Skrip seed idempoten Fase 2 (JSON -> PostgreSQL Supabase)
├── supabase/
│   └── migrations/
│       └── 0001_initial_schema.sql        # Tabel publik, tabel user opsional, indeks, dan RLS
├── src/
│   ├── data/
│   │   └── market-snapshot.json           # Salinan artefak pipeline untuk Fase 1 (JSON repository)
│   ├── lib/
│   │   ├── types.ts                       # Kontrak tipe domain bersama
│   │   ├── skill-extractor.ts             # Ekstraktor skill dari teks CV/input manual (sinkron dengan Python)
│   │   ├── analyzer.ts                    # Mesin hitung skor kecocokan, missing skills, dan prioritas belajar
│   │   ├── cv-parser.ts                   # Validasi magic bytes & ekstraksi teks PDF/DOCX di memori
│   │   ├── repositories/
│   │   │   ├── types.ts                   # Interface MarketRepository & ProgressRepository
│   │   │   ├── json-market-repo.ts        # Adaptor Fase 1 (baca JSON lokal)
│   │   │   ├── local-progress-repo.ts     # Adaptor Fase 1 & tamu (localStorage)
│   │   │   ├── supabase-market-repo.ts    # Adaptor Fase 2 (PostgreSQL Supabase)
│   │   │   ├── supabase-progress-repo.ts  # Adaptor Fase 2 (user terautentikasi + merge lokal)
│   │   │   └── index.ts                   # Selector adaptor lewat env NEXT_PUBLIC_DATA_SOURCE
│   │   └── supabase/
│   │       ├── client.ts                  # Browser Supabase client (Fase 2)
│   │       └── server.ts                  # Server Supabase client SSR (Fase 2)
│   ├── components/
│   │   ├── layout/                        # Navbar, Footer, Theme/Container sesuai design.md
│   │   ├── trends/                        # Filter bar, TopSkillsChart, WorkModeChart, LevelComparisonChart
│   │   ├── analyzer/                      # SkillInputPanel, CvDropzone, MatchScorePanel, MissingSkillList, PriorityRoadmap
│   │   └── shared/                        # EmptyState, LoadingSkeleton, ErrorState, DatasetNotice
│   └── app/
│       ├── layout.tsx
│       ├── page.tsx                       # Landing & pintu masuk cepat ke Analyzer dan Dashboard Tren
│       ├── trends/page.tsx                # Dashboard Tren Pasar Kerja
│       ├── analyzer/page.tsx              # CV & Skill-Gap Analyzer + Rekomendasi Prioritas Belajar
│       ├── methodology/page.tsx           # Transparansi Data Analysis, rumus TF-IDF, dan ringkasan EDA
│       ├── history/page.tsx               # Riwayat Analisis & Progres Belajar (localStorage -> Supabase)
│       └── api/
│           └── parse-cv/route.ts          # POST stateless CV parser (PDF/DOCX, maks 4 MB)
├── tests/
│   ├── unit/                              # Vitest: skill-extractor, analyzer, parity, cv-parser, repositories
│   └── components/                        # Testing Library: alur Analyzer, Dashboard states, aksesibilitas
├── docs/
│   └── supabase-setup.md                  # Panduan konfigurasi project Supabase, env, migrasi, dan seed
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

---

## 4. Perancangan Halaman Frontend (Fase 1)

Detail gaya visual, tipografi, warna, ritme seksi, dan komponen akan dituangkan di `design.md` (terinspirasi Awesomic). Secara fungsional, ada **5 rute aktif** (semua tautan di navbar wajib mengarah ke rute yang nyata):

1. **`/` (Beranda):**
   - Menyampaikan proposisi nilai dan tagline *"Cek kurangnya skill-mu sebelum ditolak HRD."* dengan dua aksi konkret: **"Analisis Skill & CV Saya"** (`/analyzer`) dan **"Lihat Tren Pasar Kerja"** (`/trends`).
   - Menampilkan ringkasan nyata dari metadata dataset aktif (jumlah lowongan teranalisis, jumlah peran, dan 3 skill dengan permintaan tertinggi saat ini) tanpa angka palsu.
   - Cuplikan alur kerja singkat yang sesuai alur asli produk (Input/Unggah CV -> Lihat Skor & Celah Skill -> Ikuti Prioritas Belajar).
2. **`/trends` (Dashboard Tren Pasar Kerja):**
   - Filter interaktif: Pilih Profesi (`Semua Profesi` atau 1 dari 7 peran) dan Level Pengalaman (`Semua Level`, `Entry / Fresh Grad`, `Junior`, `Mid`, `Senior`).
   - Visualisasi utama (Recharts, responsif + aksesibel dengan ringkasan tabel/teks):
     - **Skill Paling Dicari:** Horizontal bar chart menampilkan `% kemunculan lowongan` serta tab/toggle untuk membandingkan skor `TF-IDF Ternormalisasi` (`tfidf_norm`) lewat `getMarketSkillMetrics(role, level)` (mendukung `"all"` maupun 1 dari 7 peran).
     - **Sebaran Sistem Kerja:** Grafik proporsi 3 sistem kerja (`Remote`, `Hybrid`, `On-site`) yang dinormalisasi terhadap jumlah lowongan dengan sistem kerja tercantum (`known_total`), dilengkapi catatan cakupan jujur di bawah grafik (*"Sistem kerja tercantum pada X dari N lowongan; Y lowongan tidak menyebutkan sistem kerja"*). Jika `known_total = 0`, tampilkan status kosong informatif.
     - **Perbandingan Kebutuhan per Level Pengalaman:** Grafik perbandingan top skill inti antara `Entry`, `Junior`, `Mid`, dan `Senior` agar *fresh graduate* tahu mana skill wajib level awal dibanding level senior.
   - Menampilkan lencana metadata dataset (`n` lowongan, tanggal snapshot) serta peringatan otomatis bila `n < 10`.
   - Tautan cepat langsung dari profesi yang sedang dilihat menuju `/analyzer?role=<slug>&level=<level>`.
3. **`/analyzer` (CV & Skill-Gap Analyzer + Rekomendasi Prioritas Belajar):**
   - **Panel Input:**
     - Pilih target profesi dan target level pengalaman (mendukung query string dari `/trends`).
     - Tab/area **Unggah CV (PDF/DOCX, maks 4 MB)** dengan validasi ukuran di sisi klien sebelum unggah, memanggil `POST /api/parse-cv`, menampilkan pemberitahuan privasi (*"CV hanya diproses di memori dan tidak disimpan"*), lalu mengisi daftar chip skill terdeteksi yang bisa disunting pengguna.
     - Input **Tambah Skill Manual** dengan pencarian autocomplete bilingual (ketik `"Postgres"` otomatis mengarah ke `PostgreSQL`) serta tombol *quick-add* skill populer agar mudah dicoba dalam 10 detik.
   - **Panel Hasil Analisis:**
     - **Skor Kecocokan (`0-100%`)** + rincian `X dari Y skill benchmark terpenuhi` + panel buka-tutup **"Cara Skor Ini Dihitung"** (menjelaskan rumus `0.65 * demand_rate + 0.35 * tfidf_norm` dengan angka nyata tiap skill).
     - **Simulasi Skor Proyeksi:** Saat pengguna menandai skill di roadmap belajar sebagai `Sudah Dikuasai`, skor proyeksi terbarui secara langsung.
     - **Daftar Missing Skills Terurut:** Menampilkan nama skill, kategori, `% permintaan di lowongan`, label tahap prioritas, dan alasan singkat mengapa skill ini perlu dipelajari lebih dulu.
     - **Rekomendasi Prioritas Belajar Bertahap (Tahap 1, 2, 3):** Kartu sumber belajar gratis terkurasi lengkap dengan penyedia, estimasi jam, bahasa, tautan keluar (`rel="noopener noreferrer"`), dan tombol status progres (`Belum Mulai` / `Sedang Dipelajari` / `Sudah Dikuasai`).
     - Tombol **"Simpan Hasil Analisis"** (menyertakan UUID klien & `snapshotVersionTag`; Fase 1 ke `localStorage`, Fase 2 ke Supabase jika login).
4. **`/methodology` (Metodologi Data & EDA):**
   - Menjelaskan sumber data, statistik pembersihan (`raw_count` -> `zero_skill_dropped_count` -> `clean_count`), metode normalisasi skill, rumus TF-IDF dan `importance_score`, serta keterbatasan data secara transparan. Dirancang khusus agar kuat saat ditinjau HRD atau *hiring manager* Data Analyst / Software Engineer.
5. **`/history` (Riwayat Analisis & Progres Belajar):**
   - Menampilkan daftar analisis tersimpan (tanggal, `snapshotVersionTag`, target profesi, skor saat disimpan, ringkasan top missing skills, tombol **Buka Ulang** dan **Hapus**) serta rekap progres belajar lintas skill.
   - **Semantik Buka Ulang:** Menekan **"Buka Ulang"** memuat kembali `(role, level, user_skills)` ke `/analyzer` dan menghitung ulang skor secara *live* terhadap dataset aktif agar pengguna bisa melanjutkan pembaruan skill. Jika `snapshotVersionTag` berbeda dengan dataset aktif, tampilkan catatan informatif (*"Dihitung ulang dengan dataset terbaru; skor saat disimpan: X%"*).
   - Di Fase 1 beroperasi penuh memakai `localStorage` dengan catatan jujur bahwa data tersimpan di browser perangkat ini. Di Fase 2 menambahkan tombol masuk/keluar opsional (Supabase Auth) untuk menyinkronkan riwayat dan progres belajar lintas perangkat.

---

## 5. Desain Database & Keamanan Supabase (Fase 2)

### 5.1 Skema Tabel PostgreSQL (`supabase/migrations/0001_initial_schema.sql`)

| Tabel | Sifat Akses | Kolom Utama | Catatan |
| :--- | :--- | :--- | :--- |
| `dataset_snapshots` | Publik (read-only) | `id` (UUID PK), `version_tag` (unique), `source_name`, `snapshot_date`, `raw_job_count`, `zero_skill_dropped_count`, `clean_job_count`, `is_sample` (bool), `is_active` (bool), `created_at` | Hanya 1 baris aktif (`is_active = true`) lewat partial unique index |
| `roles` | Publik (read-only) | `slug` (text PK), `name`, `short_description`, `display_order` | 7 peran awal |
| `skills` | Publik (read-only) | `id` (text PK), `name`, `category`, `aliases` (jsonb), `match_pattern` (text nullable), `is_foundational` (bool) | Kamus skill kanonik |
| `role_skill_metrics` | Publik (read-only) | `id` (UUID PK), `snapshot_id` FK, `role_slug` (text NULLABLE FK -> `roles.slug`), `experience_level`, `skill_id` FK, `posting_count`, `cohort_total`, `demand_rate` (numeric), `tfidf_weight` (numeric), `tfidf_norm` (numeric), `importance_score` (numeric) | `role_slug IS NULL` mewakili agregat `"all"`; unique index memakai `(snapshot_id, COALESCE(role_slug, '__all__'), experience_level, skill_id)`; menyimpan seluruh skill dengan `posting_count > 0` |
| `role_work_mode_stats` | Publik (read-only) | `id` (UUID PK), `snapshot_id` FK, `role_slug` (text NULLABLE FK -> `roles.slug`), `experience_level`, `work_mode`, `posting_count`, `share_rate` (numeric) | `role_slug IS NULL` mewakili agregat `"all"`; unique index memakai `(snapshot_id, COALESCE(role_slug, '__all__'), experience_level, work_mode)`; menyimpan seluruh 4 mode dengan total `share_rate = 1.0` |
| `learning_resources` | Publik (read-only) | `id` (text PK), `skill_id` FK, `title`, `provider`, `url`, `language`, `estimated_hours` (int), `level`, `is_free` (bool default true), `display_order` | Hanya memuat tautan sumber belajar gratis terverifikasi |
| `saved_analyses` | Privat (per user) | `id` (UUID PK, dibuat klien untuk idempotensi), `user_id` (UUID FK `auth.users`), `snapshot_id` (UUID NULLABLE FK `dataset_snapshots.id` `ON DELETE SET NULL`), `snapshot_version_tag` (text NOT NULL), `role_slug` FK, `experience_level`, `input_source` (`manual`\|`cv`), `user_skills` (text[]), `match_score` (int), `missing_skills` (jsonb), `created_at` | `snapshot_id` boleh `NULL` bila riwayat disinkronkan dari snapshot lokal/sampel yang belum ada di Supabase |
| `learning_progress` | Privat (per user) | `id` (UUID PK), `user_id` (UUID FK `auth.users`), `skill_id` FK, `status` (`todo`\|`in_progress`\|`done`), `updated_at` | Unique `(user_id, skill_id)` |

### 5.2 Kebijakan Row Level Security (RLS) & Auth
- **RLS wajib aktif pada seluruh 8 tabel.**
- 6 tabel data pasar & referensi: kebijakan `FOR SELECT USING (true)` untuk peran `anon` dan `authenticated`. Penulisan hanya dilakukan oleh skrip `scripts/seed-supabase.mjs` menggunakan `SUPABASE_SERVICE_ROLE_KEY` di lingkungan lokal/CI (tidak pernah dikirim ke browser).
- 2 tabel pengguna (`saved_analyses`, `learning_progress`): kebijakan ketat `USING (auth.uid() = user_id)` dan `WITH CHECK (auth.uid() = user_id)` untuk `SELECT`, `INSERT`, `UPDATE`, `DELETE`.
- **Auth Opsional & Sinkronisasi Tamu:** Email Magic Link (atau email + password) lewat Supabase Auth + `@supabase/ssr`. Saat login pertama kali, `syncLocalProgressToSupabase()` menyinkronkan:
  1. `learning_progress` memakai aturan status tertinggi (`done > in_progress > todo`).
  2. `saved_analyses` memakai `upsert` idempoten berdasarkan UUID klien `id` (mencocokkan `snapshot_version_tag` ke `dataset_snapshots.id`, atau menyimpan `snapshot_id = NULL` jika versi lokal tidak ada di DB).
  Cache lokal hanya dibersihkan setelah kedua proses sinkronisasi berhasil.

---

## 6. Rencana Implementasi Bertahap (Task-by-Task)

> **Catatan Eksekusi:** Setelah `plan.md` disetujui dan `design.md` selesai dibuat, setiap tugas di bawah dieksekusi berurutan dengan pola TDD (*red-green-refactor*) dan commit per tugas yang lulus verifikasi.

### Fase 0: Perencanaan & Acuan Desain UI
- [ ] **Task 0.1:** Persetujuan `plan.md` (dokumen ini) oleh pemilik proyek.
- [ ] **Task 0.2:** Penyusunan `D:\PROJEK\KurangApa\design.md` dengan referensi visual `https://www.awesomic.com/` (mengaktifkan skill `antislop` + `ui-ux-pro-max` + `design-system`), mencakup palet warna, tipografi, dial ENERGY/RHYTHM/MOTION, sistem layout, aturan komponen chart & analyzer, serta konfirmasi aset visual (logo/ikon) sebelum masuk kode.

---

### Fase 1: Pipeline Data Analysis & Frontend-First Next.js

#### Task 1.1: Inisialisasi Proyek Next.js, Tooling Uji, dan Kontrak Tipe Domain
**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `vitest.config.ts`, `vitest.setup.ts`, `.gitignore`, `.env.example`
- Create: `src/lib/types.ts`, `src/lib/repositories/types.ts`
- Test: `tests/unit/smoke.test.ts`

**Interfaces:**
- Produces: seluruh tipe domain pada `src/lib/types.ts` dan kontrak `MarketRepository` / `ProgressRepository` pada `src/lib/repositories/types.ts`.

- [ ] **Step 1:** Inisialisasi proyek Next.js (App Router, TypeScript, Tailwind CSS v4) di `D:\PROJEK\KurangApa` dan pasang dependensi inti (`recharts`, `unpdf`, `mammoth`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`, `@vitejs/plugin-react`).
- [ ] **Step 2:** Tulis kontrak tipe bersama di `src/lib/types.ts` dan `src/lib/repositories/types.ts` sesuai Bagian 3.1.
- [ ] **Step 3:** Tulis tes smoke Vitest (`tests/unit/smoke.test.ts`) lalu jalankan `npm run typecheck` dan `npm test`. Expected: PASS.
- [ ] **Step 4:** Inisialisasi git dan commit `chore: initialize KurangApa Next.js workspace and domain types`.

#### Task 1.2: Pipeline Data Analysis Python, Kamus Skill Bilingual, & Notebook EDA
**Files:**
- Create: `data/README.md`, `data/requirements.txt`
- Create: `data/reference/roles.json`, `data/reference/skills_taxonomy.json`, `data/reference/learning_resources.json`
- Create: `data/sample/jobs_sample.csv`
- Create: `data/scripts/build_dataset.py`, `data/scripts/test_build_dataset.py`
- Create: `notebooks/01_eda_and_tfidf.ipynb`
- Generate: `data/processed/market-snapshot.json`, `data/processed/jobs_clean.csv`, `data/processed/parity-fixtures.json`, `src/data/market-snapshot.json`

**Interfaces:**
- Produces: `src/data/market-snapshot.json` (memenuhi skema `MarketSnapshotBundle`) dan `data/processed/parity-fixtures.json` (untuk verifikasi sinkronisasi Python vs TypeScript).

- [ ] **Step 1:** Tulis referensi terkurasi: 7 peran (`roles.json`), kamus 80+ skill bilingual beserta alias dan regex aman (`skills_taxonomy.json`), serta katalog sumber belajar gratis terverifikasi (`learning_resources.json`).
- [ ] **Step 2:** Tulis `data/scripts/test_build_dataset.py` yang menguji: deduplikasi lowongan, penyaringan lowongan ber-skill nol (`zero_skill_dropped_count`), ekstraksi `C++`/`C#`/`.NET` tanpa false positive pada kata `"good"`/`"react"` untuk skill `Go`/`R`, pembuatan 40 kohort (termasuk `role_slug = "all"`), perhitungan `demand_rate`, `tfidf_weight`, `tfidf_norm`, `importance_score`, serta total 4 mode `work_mode` = `1.0`.
- [ ] **Step 3:** Jalankan `pytest data/scripts/test_build_dataset.py` sebelum implementasi. Expected: FAIL.
- [ ] **Step 4:** Implementasikan `data/scripts/build_dataset.py` (mendukung flag `--input data/raw/jobs_raw.csv` maupun fallback `--sample`) dan buat `data/sample/jobs_sample.csv` (lintas 7 peran dan 4 level).
- [ ] **Step 5:** Jalankan `pytest` (Expected: PASS), jalankan pipeline untuk menghasilkan artefak JSON + `parity-fixtures.json`, lalu buat `notebooks/01_eda_and_tfidf.ipynb` yang mengeksekusi EDA & validasi TF-IDF secara reproduktibel.
- [ ] **Step 6:** Commit `feat(data): add Python cleaning, TF-IDF pipeline, taxonomy, and EDA notebook`.

#### Task 1.3: Mesin Ekstraksi Skill, Scoring Analyzer, dan Adaptor Fase 1 (JSON + LocalStorage)
**Files:**
- Create: `src/lib/skill-extractor.ts`, `src/lib/analyzer.ts`
- Create: `src/lib/repositories/json-market-repo.ts`, `src/lib/repositories/local-progress-repo.ts`, `src/lib/repositories/index.ts`
- Test: `tests/unit/skill-extractor.test.ts`, `tests/unit/analyzer.test.ts`, `tests/unit/json-market-repo.test.ts`

**Interfaces:**
- Consumes: `src/lib/types.ts`, `src/data/market-snapshot.json`, `data/processed/parity-fixtures.json`
- Produces:
  - `extractSkillsFromText(text: string, skills: SkillDefinition[]): SkillExtractionResult`
  - `analyzeSkillGap(input: AnalyzeInput): SkillGapResult`
  - `simulateProjectedScore(result: SkillGapResult, completedSkillIds: string[]): number`
  - `getMarketRepository(): MarketRepository` dan `getLocalProgressRepository(): ProgressRepository`

- [ ] **Step 1:** Tulis unit tests (termasuk tes paritas melawan `data/processed/parity-fixtures.json`, kasus variasi sinonim `React.js`/`Postgres`/`C++`/`Go`, kasus input kosong, kasus semua skill terpenuhi = 100%, kasus kohort `n < 10`, dan simulasi kenaikan skor saat skill dicentang).
- [ ] **Step 2:** Jalankan `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implementasikan `skill-extractor.ts`, `analyzer.ts`, `json-market-repo.ts`, `local-progress-repo.ts`, dan `repositories/index.ts`.
- [ ] **Step 4:** Jalankan `npm test` dan `npm run typecheck`. Expected: PASS.
- [ ] **Step 5:** Commit `feat(core): add deterministic skill extractor, TF-IDF analyzer, and JSON repository`.

#### Task 1.4: Endpoint Stateless CV Parser (`POST /api/parse-cv`)
**Files:**
- Create: `src/lib/cv-parser.ts`, `src/app/api/parse-cv/route.ts`
- Test: `tests/unit/cv-parser.test.ts`

**Interfaces:**
- Consumes: `extractSkillsFromText`, `getMarketRepository().getSkills()`
- Produces: `POST /api/parse-cv` mengembalikan `{ skills: string[], extractedCharCount: number, fileName: string, warnings: string[] }` atau error JSON `{ error: string, code: "UNSUPPORTED_TYPE" | "FILE_TOO_LARGE" | "SCANNED_PDF" | "PARSE_FAILED" }`.

- [ ] **Step 1:** Tulis unit tests untuk validasi magic bytes PDF/DOCX, penolakan file `> 4 MB` (413), penolakan file `.exe`/`.jpg` berkedok `.pdf` (400), peringatan `SCANNED_PDF` ketika teks terekstrak `< 50` karakter, dan ekstraksi sukses dari buffer PDF/DOCX valid.
- [ ] **Step 2:** Jalankan `npm test tests/unit/cv-parser.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implementasikan `src/lib/cv-parser.ts` (memakai `unpdf` dan `mammoth` murni di memori, batas `4 MB`) dan `src/app/api/parse-cv/route.ts` dengan `runtime = "nodejs"` dan batas ukuran ketat.
- [ ] **Step 4:** Jalankan `npm test` dan `npm run typecheck`. Expected: PASS.
- [ ] **Step 5:** Commit `feat(api): add stateless in-memory PDF and DOCX CV parser endpoint`.

#### Task 1.5: App Shell, Token Desain (`design.md`), dan Halaman Beranda `/`
**Files:**
- Modify: `src/app/layout.tsx`, `src/app/globals.css`
- Create: `src/components/layout/Navbar.tsx`, `src/components/layout/Footer.tsx`
- Create: `src/components/shared/DatasetNotice.tsx`, `src/components/shared/StateViews.tsx`
- Create: `src/app/page.tsx`
- Test: `tests/components/landing.test.tsx`

**Interfaces:**
- Consumes: token visual dari `design.md`, `getMarketRepository().getSnapshotMetadata()`, `getRoles()`, `getMarketSkillMetrics("all", "all")`.

- [ ] **Step 1:** Tulis tes komponen untuk memeriksa navigasi (semua tautan mengarah ke rute valid `/`, `/trends`, `/analyzer`, `/methodology`, `/history`), tampilan mobile menu, dan statistik nyata dari metadata snapshot + top 3 skill global (`getMarketSkillMetrics("all", "all")`).
- [ ] **Step 2:** Implementasikan token CSS/Tailwind sesuai `design.md`, App Shell (`Navbar` + `Footer` aksesibel keyboard), komponen status (`LoadingSkeleton`, `EmptyState`, `ErrorState`, `DatasetNotice`), dan halaman `/` tanpa angka/testimoni palsu.
- [ ] **Step 3:** Jalankan `npm test` dan `npm run build`. Expected: PASS.
- [ ] **Step 4:** Commit `feat(ui): implement design system shell and KurangApa landing page`.

#### Task 1.6: Dashboard Tren Pasar Kerja (`/trends`)
**Files:**
- Create: `src/app/trends/page.tsx`
- Create: `src/components/trends/TrendsClient.tsx`, `src/components/trends/TopSkillsChart.tsx`, `src/components/trends/WorkModeChart.tsx`, `src/components/trends/LevelComparisonChart.tsx`
- Test: `tests/components/trends.test.tsx`

**Interfaces:**
- Consumes: `getMarketRepository()` (`getRoles`, `getMarketSkillMetrics`, `getWorkModeStats`, `getExperienceComparison`, `getSnapshotMetadata`).

- [ ] **Step 1:** Tulis tes komponen untuk perubahan filter profesi/level, munculnya peringatan sampel terbatas saat `cohortTotal < 10`, status empty/error, serta tautan langsung ke `/analyzer?role=...&level=...`.
- [ ] **Step 2:** Implementasikan halaman `/trends` dengan grafik Recharts responsif (Top Skills dengan toggle `% Demand` vs `Skor TF-IDF`, sebaran `Remote/Hybrid/On-site`, dan perbandingan antar level pengalaman) lengkap dengan ringkasan teks aksesibel.
- [ ] **Step 3:** Jalankan `npm test` dan `npm run typecheck`. Expected: PASS.
- [ ] **Step 4:** Commit `feat(trends): add interactive labor market trends dashboard`.

#### Task 1.7: CV & Skill-Gap Analyzer + Rekomendasi Prioritas Belajar (`/analyzer`)
**Files:**
- Create: `src/app/analyzer/page.tsx`
- Create: `src/components/analyzer/AnalyzerClient.tsx`, `src/components/analyzer/CvDropzone.tsx`, `src/components/analyzer/SkillSelector.tsx`, `src/components/analyzer/MatchScoreCard.tsx`, `src/components/analyzer/PriorityRoadmap.tsx`
- Test: `tests/components/analyzer.test.tsx`

**Interfaces:**
- Consumes: `analyzeSkillGap`, `simulateProjectedScore`, `POST /api/parse-cv`, `getMarketRepository()`, `getLocalProgressRepository()`.

- [ ] **Step 1:** Tulis tes komponen untuk alur lengkap: pilih peran + tambah skill manual -> lihat skor kecocokan & missing skills -> centang progres belajar `done` -> skor proyeksi naik -> simpan analisis ke `localStorage`; serta alur error saat upload PDF scan.
- [ ] **Step 2:** Implementasikan `CvDropzone` (drag-and-drop + tombol file aksesibel, indikator privasi & loading), `SkillSelector` (autocomplete alias bilingual + chip), `MatchScoreCard` (skor aktual, skor proyeksi, drawer penjelasan rumus), dan `PriorityRoadmap` (Tahap 1/2/3 + kartu kursus gratis + kontrol status progres).
- [ ] **Step 3:** Jalankan `npm test` dan `npm run typecheck`. Expected: PASS.
- [ ] **Step 4:** Commit `feat(analyzer): add CV/skill-gap analyzer and staged learning roadmap`.

#### Task 1.8: Halaman Metodologi (`/methodology`), Riwayat Lokal (`/history`), dan Delivery Gate Fase 1
**Files:**
- Create: `src/app/methodology/page.tsx`, `src/app/history/page.tsx`, `src/components/history/HistoryClient.tsx`
- Test: `tests/components/history.test.tsx`

- [ ] **Step 1:** Implementasikan `/methodology` (ringkasan pipeline cleaning, jumlah data mentah vs bersih, rumus TF-IDF & `importance_score`, keterbatasan data) dan `/history` (daftar riwayat tersimpan, tombol buka ulang ke `/analyzer`, hapus riwayat, serta rekap progres belajar dari `localStorage`).
- [ ] **Step 2:** Jalankan seluruh verifikasi Fase 1: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `pytest`, serta pemeriksaan Delivery Gate `antislop` (desktop & mobile, navigasi keyboard, klik seluruh elemen interaktif di browser, cek nol error console).
- [ ] **Step 3:** Commit `feat(fase1): add methodology, local history pages, and pass Phase 1 verification`.

---

### Fase 2: Integrasi Backend Supabase, Auth Opsional, & Deployment

#### Task 2.1: Migrasi Skema PostgreSQL, Kebijakan RLS, & Panduan Setup Supabase
**Files:**
- Create: `supabase/migrations/0001_initial_schema.sql`
- Create: `docs/supabase-setup.md`
- Modify: `.env.example`

- [ ] **Step 1:** Tulis migrasi SQL untuk 8 tabel pada Bagian 5.1, indeks query (`role_slug`, `experience_level`, `snapshot_id`, `user_id`), partial unique index untuk snapshot aktif, dan kebijakan RLS lengkap.
- [ ] **Step 2:** Tulis panduan singkat `docs/supabase-setup.md` (membuat proyek Supabase, mengisi `.env.local`, menjalankan migrasi, dan mengaktifkan Email Auth).
- [ ] **Step 3:** Commit `feat(db): add Supabase schema migration, RLS policies, and setup guide`.

#### Task 2.2: Skrip Seed Deterministik dari Output Pipeline Python ke Supabase
**Files:**
- Create: `scripts/seed-supabase.mjs`
- Modify: `package.json` (tambah skrip `"db:seed": "node scripts/seed-supabase.mjs"`)
- Test: `tests/unit/seed-payload.test.ts`

- [ ] **Step 1:** Tulis tes transformasi payload seed dari `data/processed/market-snapshot.json` agar kolom dan *foreign key* sesuai migrasi `0001_initial_schema.sql`.
- [ ] **Step 2:** Implementasikan `scripts/seed-supabase.mjs` yang bersifat idempoten (`upsert` berdasarkan `version_tag` dan kunci komposit) memakai `SUPABASE_SERVICE_ROLE_KEY`.
- [ ] **Step 3:** Uji eksekusi seed ke proyek Supabase (dan uji jalankan dua kali untuk membuktikan idempoten tanpa duplikat).
- [ ] **Step 4:** Commit `feat(db): add idempotent Supabase seed script from pipeline snapshot`.

#### Task 2.3: Adaptor `SupabaseMarketRepository` & Pengujian Kontrak
**Files:**
- Create: `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`
- Create: `src/lib/repositories/supabase-market-repo.ts`
- Modify: `src/lib/repositories/index.ts`
- Test: `tests/unit/supabase-market-repo.test.ts`

- [ ] **Step 1:** Pasang `@supabase/supabase-js` dan `@supabase/ssr`.
- [ ] **Step 2:** Implementasikan `SupabaseMarketRepository` yang memenuhi antarmuka `MarketRepository` identik dengan `JsonMarketRepository`, lalu aktifkan pemilihan sumber lewat `NEXT_PUBLIC_DATA_SOURCE=supabase` (fallback aman ke `json` jika env belum dikonfigurasi).
- [ ] **Step 3:** Tulis tes kontrak dengan mock client Supabase + verifikasi query live terhadap proyek Supabase. Expected: PASS.
- [ ] **Step 4:** Commit `feat(supabase): implement SupabaseMarketRepository with repository parity`.

#### Task 2.4: Auth Opsional, `SupabaseProgressRepository`, & Merge Progres Tamu
**Files:**
- Create: `src/app/auth/callback/route.ts`, `src/components/auth/AuthButton.tsx`
- Create: `src/lib/repositories/supabase-progress-repo.ts`, `src/lib/progress-sync.ts`
- Modify: `src/components/layout/Navbar.tsx`, `src/components/analyzer/AnalyzerClient.tsx`, `src/components/history/HistoryClient.tsx`
- Test: `tests/unit/progress-sync.test.ts`

- [ ] **Step 1:** Tulis unit tests untuk `mergeProgressRecords(local, remote)` (aturan prioritas `done > in_progress > todo`) dan `syncLocalAnalyses(localAnalyses, supabase)` (upsert idempoten berbasis UUID klien + resolusi `snapshot_version_tag` dengan fallback `snapshot_id = NULL`) agar tidak ada kehilangan riwayat saat tamu login.
- [ ] **Step 2:** Implementasikan login opsional (Email Magic Link via Supabase Auth), `SupabaseProgressRepository` untuk pengguna login, serta sinkronisasi otomatis sekali jalan (`syncLocalProgressToSupabase()`) yang membersihkan cache lokal hanya setelah progres dan riwayat sukses tersimpan.
- [ ] **Step 3:** Jalankan `npm test`, `npm run typecheck`, dan uji manual alur tamu -> login -> reload -> logout -> verifikasi RLS antar akun.
- [ ] **Step 4:** Commit `feat(auth): add optional Supabase auth and guest-to-account progress sync`.

#### Task 2.5: Finalisasi Dokumentasi Portofolio & Persiapan Deploy (Vercel + Supabase)
**Files:**
- Create: `README.md` (menjelaskan masalah, arsitektur, temuan EDA utama, rumus TF-IDF, tangkapan layar aplikasi nyata, dan panduan menjalankan lokal)
- Modify: `next.config.ts` (security headers standar)

- [ ] **Step 1:** Jalankan audit akhir: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `pytest`, serta uji End-to-End di browser (mode tamu & mode login, desktop & mobile).
- [ ] **Step 2:** Lengkapi `README.md` dengan metrik hasil EDA aktual dari dataset yang dipakai (nol angka karangan).
- [ ] **Step 3:** Commit `docs: add portfolio README and production deployment checklist`.

---

## 7. Analisis Risiko & Mitigasi

| Risiko | Dampak | Mitigasi |
| :--- | :--- | :--- |
| **Ketidakcocokan ekstraksi skill antara Python dan TypeScript** | Skor di notebook EDA berbeda dengan skor di web app | Gunakan satu file sumber `skills_taxonomy.json` yang sama dan jalankan tes paritas otomatis dari `parity-fixtures.json` di `pytest` dan Vitest |
| **Dataset lowongan publik kotor atau minim label level pengalaman** | Grafik perbandingan level timpang | Terapkan pembersihan terukur + deteksi kata kunci level dari judul & deskripsi + tampilkan peringatan otomatis bila `cohort_total < 10` |
| **Library parsing PDF bermasalah di runtime Next.js / Vercel** | Endpoint `/api/parse-cv` gagal saat deploy | Gunakan `unpdf` (ramah serverless/Node tanpa native binary berat), uji langsung dengan `next build && next start` sebelum Fase 1 ditutup |
| **Tautan kursus gratis kedaluwarsa** | Pengalaman pengguna rusak | Batasi katalog awal pada dokumentasi resmi dan platform gratis mapan (MDN, freeCodeCamp, Kaggle Learn, React/PostgreSQL/Python Docs, Roadmap.sh) dan sediakan skrip verifikasi URL |

---

## 8. Keputusan yang Diambil Perencana & Hal yang Diserahkan ke Tahap Berikutnya

**Keputusan default yang sudah ditetapkan di dokumen ini (silakan koreksi jika kurang sesuai):**
1. **Lokasi repositori:** Folder baru terpisah di `D:\PROJEK\KurangApa`.
2. **7 profesi awal:** Data Analyst, Frontend Developer, Backend Developer, Fullstack Developer, UI/UX Designer, QA Engineer, dan Product Manager.
3. **Batas ukuran unggah CV (`4 MB`):** Disesuaikan agar tetap di bawah batas payload `4.5 MB` Vercel Hobby (gratis) sehingga validasi error berbahasa Indonesia berjalan mulus tanpa tertahan batas platform.
4. **Matematika TF-IDF & prioritas belajar:** Bobot `65% Demand Rate + 35% TF-IDF Ternormalisasi` (berjangkar nol terhadap maksimum kohort), lowongan ber-skill kosong dikeluarkan dari denominator dan dicatat transparan di `/methodology`, serta pengelompokan Tahap 1/2/3 disusun tanpa inversi peringkat agar Python dan TypeScript identik 100%.
5. **Skema agregat `"all"` & cakupan sistem kerja:** Kolom `role_slug` dibuat *nullable* di tabel metrik (`NULL` = agregat `"Semua Profesi"`), dan grafik sistem kerja menampilkan 3 mode (`Remote/Hybrid/On-site`) ternormalisasi terhadap lowongan yang mencantumkan mode kerja plus catatan cakupan data.
6. **Sinkronisasi tamu ke login & Buka Ulang riwayat:** Login opsional (Email Magic Link) menyinkronkan progres belajar sekaligus riwayat analisis secara idempoten (UUID klien + `snapshot_id` nullable), dan tombol *Buka Ulang* mengevaluasi ulang profil terhadap dataset aktif sambil menampilkan catatan skor historis jika dataset sudah diperbarui.
7. **Library visualisasi:** Recharts (ringan, deklaratif, sudah terbukti stabil di Next.js + React 19).

**Diserahkan ke `design.md` (langkah selanjutnya):**
- Sistem warna, tipografi, dial `ENERGY / RHYTHM / MOTION`, adaptasi karakter visual `awesomic.com` tanpa menjiplak mentah, konsep logo/wordmark `KurangApa`, gaya ilustrasi/ikon, dan tata letak detail tiap halaman.
