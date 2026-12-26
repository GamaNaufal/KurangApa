# Panduan Setup Supabase (Fase 2)

Panduan ini menjelaskan langkah menyiapkan proyek Supabase untuk **KurangApa** agar siap menjalankan migrasi `supabase/migrations/0001_initial_schema.sql`, proses seed dataset, serta login opsional pada Task 2.2 sampai Task 2.4.

> Selama `NEXT_PUBLIC_DATA_SOURCE=json`, aplikasi tetap berjalan penuh memakai file lokal `src/data/market-snapshot.json` dan `localStorage` tanpa memerlukan Supabase.

---

## 1. Buat Proyek Supabase Baru

1. Masuk ke [https://supabase.com/dashboard](https://supabase.com/dashboard) lalu klik **New project**.
2. Pilih organisasi, beri nama proyek (misalnya `kurangapa`), buat password database yang kuat, dan pilih region terdekat (rekomendasi: **Singapore / `ap-southeast-1`**).
3. Tunggu beberapa saat sampai status proyek aktif.

---

## 2. Siapkan Environment Variables (`.env.local`)

Buat file `.env.local` di root `D:\PROJEK\KurangApa\`, lalu isi nilai dari **Project Settings -> API** di dashboard Supabase:

```bash
NEXT_PUBLIC_DATA_SOURCE=json
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_OR_PUBLISHABLE_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_SECRET_KEY
```

Aturan keamanan penting:
- `SUPABASE_SERVICE_ROLE_KEY` **hanya** dipakai secara lokal atau di CI oleh `scripts/seed-supabase.mjs` (Task 2.2). Jangan pernah menambahkan prefix `NEXT_PUBLIC_` dan jangan pernah commit `.env.local` ke Git.
- Biarkan `NEXT_PUBLIC_DATA_SOURCE=json` sampai migrasi, seed, dan adaptor `SupabaseMarketRepository` (Task 2.3) selesai diuji.

---

## 3. Jalankan Migrasi Skema & Kebijakan RLS

### Opsi A: Melalui SQL Editor (Paling Cepat)
1. Buka dashboard Supabase -> **SQL Editor** -> **New query**.
2. Jalankan berurutan isi:
   - [0001_initial_schema.sql](../supabase/migrations/0001_initial_schema.sql) (8 tabel awal + RLS)
   - [0002_grant_service_role.sql](../supabase/migrations/0002_grant_service_role.sql) (hak tulis eksplisit untuk `service_role` pada skrip seed)
   - [0003_skill_verifications.sql](../supabase/migrations/0003_skill_verifications.sql) (tabel opsional progres verifikasi kuis + RLS)
   - [0004_material_progress.sql](../supabase/migrations/0004_material_progress.sql) (tabel opsional progres materi selesai + RLS)

### Opsi B: Melalui Supabase CLI
Jika Supabase CLI sudah terpasang di lokal:

```powershell
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

---

## 4. Verifikasi Tabel & Row Level Security (RLS)

Buka **Table Editor** atau jalankan query berikut di **SQL Editor**:

```sql
select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in (
    'dataset_snapshots',
    'roles',
    'skills',
    'role_skill_metrics',
    'role_work_mode_stats',
    'learning_resources',
    'saved_analyses',
    'learning_progress',
    'skill_verifications',
    'material_progress'
  )
order by tablename;
```

Pastikan seluruh **10 tabel** tampil dengan `rowsecurity = true`:
- **6 tabel publik (read-only bagi `anon` dan `authenticated`):** `dataset_snapshots`, `roles`, `skills`, `role_skill_metrics`, `role_work_mode_stats`, `learning_resources`.
- **4 tabel privat (hanya `authenticated`, terisolasi per `auth.uid() = user_id`):** `saved_analyses`, `learning_progress`, `skill_verifications`, `material_progress`.

---

## 5. Aktifkan Email Auth (Persiapan Task 2.4)

Login bersifat opsional untuk pengguna yang ingin menyinkronkan riwayat analisis dan progres belajar lintas perangkat:

1. Buka **Authentication -> Providers -> Email**, pastikan provider **Email** aktif.
2. Untuk pengujian lokal cepat dengan **Email Magic Link**, buka **Authentication -> URL Configuration**:
   - **Site URL:** `http://localhost:3000` (ubah ke domain Vercel setelah deploy).
   - **Redirect URLs:** tambahkan `http://localhost:3000/auth/callback` dan `https://YOUR_DOMAIN/auth/callback`.

---

## 6. Langkah Berikutnya

- Setelah proyek Supabase dibuat dan `0001_initial_schema.sql` selesai dijalankan, lanjutkan ke **Task 2.2** (`scripts/seed-supabase.mjs`) untuk mengisi data pasar dari `data/processed/market-snapshot.json` ke PostgreSQL secara idempoten.
- Catatan desain: jumlah lowongan per profesi (`RoleSummary.jobCount`) dihitung dari `role_work_mode_stats` pada snapshot aktif dengan `experience_level = 'all'` agar tabel `roles` tetap bersih saat snapshot diperbarui.
- Catatan privasi: file CV (PDF/DOCX) tetap diproses *stateless* di memori pada `/api/parse-cv` dan **tidak** memerlukan Supabase Storage.
