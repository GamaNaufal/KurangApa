# KurangApa.

**"Cek kurangnya skill-mu sebelum ditolak HRD."**

KurangApa adalah aplikasi web berbasis data yang membantu *fresh graduate* dan *career switcher* memetakan celah skill mereka sebelum melamar pekerjaan. Pengguna dapat memasukkan daftar skill secara manual atau mengunggah CV (PDF/DOCX, diproses sementara di memori tanpa disimpan), lalu membandingkannya dengan data lowongan kerja untuk mendapatkan skor kecocokan, urutan prioritas belajar gratis, serta kuis singkat verifikasi skill.

---

## Fitur Utama

- **Beranda (`/`)**: Ringkasan nyata dari snapshot dataset aktif, ticker skill paling dicari, pratinjau interaktif 7 profesi digital, dan mini-simulator skor kecocokan.
- **Dashboard Tren Pasar Kerja (`/trends`)**: Filter profesi dan level pengalaman (`Semua`, `Entry`, `Junior`, `Mid`, `Senior`), grafik **Sering Dicari** vs **Skill Kunci** (`Recharts`), sebaran sistem kerja (`Remote`, `Hybrid`, `On-site`), serta perbandingan kebutuhan antar level.
- **CV & Skill-Gap Analyzer (`/analyzer`)**: Alur 2 langkah berurutan:
  1. **Masukkan Skill:** pilih target profesi dan level, unggah CV PDF/DOCX (maks. `4 MB`, *stateless* di memori), atau tambah skill dengan pencarian alias bilingual (misalnya `Postgres` terbaca `PostgreSQL`).
  2. **Hasil & Rekomendasi:** skor kecocokan `0-100%`, simulasi kenaikan skor langsung, roadmap prioritas 3 tahap (`Wajib`, `Penguat`, `Tambahan`) lengkap dengan tautan belajar gratis terkurasi, serta **Uji Skill / Quick Quiz** (3 soal per skill untuk **16 skill utama**) dengan lencana **Terverifikasi** dan kartu **Target Penyelesaian (Finish Line)**.
- **Cara Kerja Penilaian (`/methodology`)**: Penjelasan transparan tentang penyaringan data, kamus skill, rumus pembobotan, batasan sampel kecil, dan privasi CV.
- **Riwayat & Progres (`/history`)**: Daftar riwayat analisis yang bisa dibuka ulang, rekap skill `Terverifikasi` / `Dikuasai` / `Dipelajari`, serta login opsional **Email Magic Link** (Supabase Auth) untuk menyinkronkan data lintas perangkat.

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

> Catatan transparansi: snapshot aktif saat ini adalah **dataset sampel pengembangan** (`is_sample: true`, versi `sample-2026-12-22-v1`, diperbarui 22 Desember 2026) untuk pengujian pipeline dan demo aplikasi. Ganti dengan `data/raw/jobs_raw.csv` dari dataset lowongan publik Indonesia lalu jalankan ulang pipeline + `npm run db:seed` untuk memakai data pasar aktual.

### Hasil Penyaringan Data
| Tahap | Jumlah Baris |
| :--- | ---: |
| Total lowongan awal (`raw_job_count`) | 394 |
| Lowongan ganda dihapus (`duplicate_dropped_count`) | 12 |
| Di luar 7 profesi target (`role_filtered_dropped_count`) | 10 |
| Tanpa skill terdeteksi (`zero_skill_dropped_count`) | 8 |
| **Lowongan bersih dipakai (`clean_job_count`)** | **364** |

### Cakupan Kamus & Top 5 Skill Global (`all / all`)
- **7 profesi**, **95 skill kanonik**, dan **98 tautan sumber belajar gratis**.
- Top 5 skill paling sering muncul: **SQL** (`48.1%`), **Git & GitHub** (`42.6%`), **Kolaborasi Tim** (`35.2%`), **REST API** (`32.7%`), **JavaScript** (`29.4%`).
- Sebaran sistem kerja (dari `315` lowongan yang mencantumkan mode kerja; `49` tidak menyebutkan): **Hybrid** `48.9%` (`154`), **Remote** `31.1%` (`98`), **On-site** `20.0%` (`63`).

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
