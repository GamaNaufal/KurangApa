# KurangApa.

**"Cek kurangnya skill-mu sebelum ditolak HRD."**

KurangApa adalah aplikasi web berbasis data yang membantu *fresh graduate* dan *career switcher* memetakan celah skill mereka sebelum melamar pekerjaan. Pengguna dapat memasukkan daftar skill secara manual atau mengunggah CV (PDF/DOCX, diproses sementara di memori tanpa disimpan), lalu membandingkannya dengan data lowongan kerja untuk mendapatkan skor kecocokan, urutan prioritas belajar gratis, serta kuis singkat verifikasi skill.

---

## Fitur Utama

- **Beranda (`/`)**: Ringkasan nyata dari snapshot dataset aktif, ticker skill paling dicari, pratinjau interaktif 7 profesi digital, dan mini-simulator skor kecocokan.
- **Dashboard Tren Pasar Kerja (`/trends`)**: Filter profesi dan level pengalaman (`Semua`, `Entry`, `Junior`, `Mid`, `Senior`), grafik **Sering Dicari** vs **Skill Kunci** (`Recharts`), sebaran sistem kerja (`Remote`, `Hybrid`, `On-site`), serta perbandingan kebutuhan antar level.
- **CV & Skill-Gap Analyzer (`/analyzer`)**: Alur 2 langkah berurutan:
  1. **Masukkan Skill:** pilih target profesi dan level, unggah CV PDF/DOCX (maks. `4 MB`, *stateless* di memori), atau tambah skill dengan pencarian alias bilingual (misalnya `Postgres` terbaca `PostgreSQL`).
  2. **Hasil & Pilih Belajar:** skor kecocokan `0-100%`, daftar skill yang sudah cocok, serta daftar **Skill yang Masih Kurang** yang dikelompokkan dalam 3 tahap (`Wajib`, `Penguat`, `Tambahan`) dengan checkbox pilihan untuk langsung membuat **Program Belajar**.
- **Program Belajar (`/learn` & `/learn/[id]`)**: Daftar program belajar aktif per posisi target beserta progres persentase. Di dalam tiap program, pengguna menyelesaikan modul secara bertahap (**1. Pelajari Materi gratis** -> **2. Kerjakan Kuis singkat 3 soal** untuk **40 skill utama / 120 soal**) guna meraih lencana **Terverifikasi**, lalu dapat mengecek ulang peningkatan skor di Analyzer. Tersedia juga login opsional **Email Magic Link** (Supabase Auth) untuk menyinkronkan program, progres, hasil kuis, dan materi selesai lintas perangkat.
- **Cara Kerja Penilaian (`/methodology`)**: Penjelasan transparan tentang penyaringan data, kamus skill, cara penilaian, batasan sampel kecil, dan privasi CV.

---

## Arsitektur & Stack

- **Frontend & Route Handlers:** Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS v4, Recharts, Lenis, `unpdf`, `mammoth`
- **Pipeline Data Analysis (Offline):** Python 3.11+, NumPy, Jupyter Notebook (`notebooks/01_eda_and_tfidf.ipynb`)
- **Backend & Auth:** Supabase (PostgreSQL, Row Level Security pada seluruh 9 tabel, Email Magic Link opsional via `@supabase/ssr`)
- **Pola Adaptor Repositori:** UI membaca data lewat interface `MarketRepository` dan `ProgressRepository`, sehingga sumber data dapat ditukar antara JSON lokal (`NEXT_PUBLIC_DATA_SOURCE=json`) dan Supabase live (`NEXT_PUBLIC_DATA_SOURCE=supabase`).

```text
data/scripts/build_dataset.py  -->  data/processed/market-snapshot.json
                                      |--> Phase 1: src/data/market-snapshot.json (JsonMarketRepository)
                                      |--> Phase 2: scripts/seed-supabase.mjs --> Supabase PostgreSQL (SupabaseMarketRepository)
```

---

## Ringkasan Dataset & Metodologi Aktif

Snapshot aktif (`is_sample: false`, versi `live-2026-12-18-v1`, tanggal snapshot **18 Desember 2026**) dibangun secara agregat dari dua dataset publik **2026**:
- [wferewrgg/ats-jobs-tech-companies-2026-12](https://huggingface.co/datasets/wferewrgg/ats-jobs-tech-companies-2026-12) (`CC-BY-4.0`, dikumpulkan 18 Desember 2026 dari 47 perusahaan teknologi)
- [minmaxxxer/job-postings-with-salaries-2026-10](https://huggingface.co/datasets/minmaxxxer/job-postings-with-salaries-2026-10) (*research-use aggregation*, September sampai Oktober 2026 dari 5.597 perusahaan)

Lowongan mentah (`data/raw/jobs_raw.csv` dan `data/processed/jobs_clean.csv`) tidak disimpan di repo atau dipublikasikan ulang; KurangApa hanya menyimpan statistik agregat skill di `market-snapshot.json`. Reproduksi dilakukan via `data/scripts/prepare_2026_csv.py` dan `data/scripts/build_dataset.py`.

### Hasil Penyaringan Data
| Tahap | Jumlah Baris |
| :--- | ---: |
| Total lowongan awal (`raw_job_count`) | 15.107 |
| Lowongan ganda dihapus (`duplicate_dropped_count`) | 40 |
| Di luar 7 profesi target (`role_filtered_dropped_count`) | 13.446 |
| Tanpa skill terdeteksi (`zero_skill_dropped_count`) | 18 |
| **Lowongan bersih dipakai (`clean_job_count`)** | **1.603** |

### Cakupan Kamus & Top 5 Skill Global (`all / all`)
- **7 profesi** (`Fullstack Developer` 801, `Product Manager` 377, `Backend Developer` 169, `UI/UX Designer` 113, `QA Engineer` 60, `Data Analyst` 49, `Frontend Developer` 34), **95 skill kanonik**, **98 tautan belajar gratis**, dan **40 kuis verifikasi (120 soal)**.
- Top 5 skill (berdasarkan skor kepentingan gabungan frekuensi & kekhasan): **Komunikasi & Presentasi** (`52.6%`), **Stakeholder Management** (`43.3%`), **Product Roadmapping** (`32.8%`), **Kolaborasi Tim** (`36.6%`), **Python** (`31.3%`).
- Sebaran sistem kerja (dari `942` lowongan yang mencantumkan mode kerja; `661` tidak menyebutkan): **Remote** `66.9%` (`630`), **Hybrid** `21.5%` (`203`), **On-site** `11.6%` (`109`).

### Rumus Penilaian
Bobot tiap skill dalam kohort profesi dan level:

```text
importance_score = 0.65 * demand_rate + 0.35 * tfidf_norm
```

- `demand_rate`: proporsi lowongan dalam kohort yang meminta skill tersebut (`posting_count / cohort_total`).
- `tfidf_norm`: skor TF-IDF biner (smooth IDF, normalisasi L2) yang dinormalisasi terhadap nilai maksimum dalam kohort yang sama (`0` sampai `1`).
- `match_score`: jumlah `importance_score` skill yang sudah dikuasai dibagi total `importance_score` maksimal 20 skill teratas kohort target (dikali `100`).

---

## Menjalankan Secara Lokal

### 1. Install dependensi
```bash
npm install
```

### 2. Mode JSON Lokal (tanpa Supabase)
Jalankan langsung:
```bash
npm run dev
```

### 3. Mode Supabase Live
Ikuti panduan lengkap di [docs/supabase-setup.md](docs/supabase-setup.md):
1. Buat file `.env.local` berisi:
   ```bash
   NEXT_PUBLIC_DATA_SOURCE=supabase
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
   SUPABASE_SERVICE_ROLE_KEY=YOUR_SECRET_OR_SERVICE_ROLE_KEY
   ```
2. Jalankan migrasi SQL secara berurutan di Supabase SQL Editor:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_grant_service_role.sql`
   - `supabase/migrations/0003_skill_verifications.sql`
3. Seed snapshot ke database (idempoten):
   ```bash
   npm run db:seed
   ```
4. Jalankan aplikasi:
   ```bash
   npm run dev
   ```

### 4. Memperbarui Dataset (Pipeline Python)
```bash
python data/scripts/build_dataset.py --input data/raw/jobs_raw.csv
npm run db:seed
```
Untuk menguji pipeline Python:
```bash
python -m unittest discover -s data/scripts -p "test_*.py" -v
```

---

## Pengujian & Pemeriksaan Kualitas

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Cakupan pengujian meliputi:
- Paritas skor Python vs TypeScript (`parity-fixtures.json`).
- Validasi payload seed Supabase (`scripts/seed-payload.mjs`).
- Paritas `SupabaseMarketRepository` vs `JsonMarketRepository`.
- Parsing CV *stateless* (`PDF`/`DOCX`, magic bytes, batas `4 MB`, deteksi PDF hasil scan).
- Logika sinkronisasi progres & riwayat tamu ke akun (`done > in_progress > todo`).
- Bank 16 kuis verifikasi (`48` soal) & alur sequential `/analyzer`.

---

## Checklist Deploy (Vercel + Supabase)

1. Import repositori GitHub `GamaNaufal/KurangApa` ke Vercel.
2. Tambahkan Environment Variables berikut di Vercel (jangan masukkan `SUPABASE_SERVICE_ROLE_KEY` ke Vercel):
   - `NEXT_PUBLIC_DATA_SOURCE=supabase`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Di **Supabase Dashboard -> Authentication -> URL Configuration**, perbarui:
   - **Site URL:** `https://DOMAIN-VERCEL-KAMU`
   - **Redirect URLs:** `https://DOMAIN-VERCEL-KAMU/auth/callback`
4. Deploy lalu verifikasi seluruh halaman (`/`, `/trends`, `/analyzer`, `/methodology`, `/history`) dan unggah CV `< 4 MB`.

---

## Lisensi & Privasi

- File CV (PDF/DOCX) hanya dibaca di memori server pada `/api/parse-cv` untuk mengekstrak skill dan tidak pernah disimpan ke disk maupun Supabase Storage.
- Seluruh tautan referensi belajar pada aplikasi merupakan sumber gratis publik.
