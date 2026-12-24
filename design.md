# Design System & Acuan UI: KurangApa (`design.md`)

> **Design Read:** Aplikasi web analitik pasar kerja, pemindai celah skill CV, dan panduan prioritas belajar untuk *fresh graduate* serta *career switcher* Indonesia (**KurangApa**), bergaya editorial modern berkanvas terang ala Awesomic yang diadaptasi menjadi identitas diagnostik karier beraksen *Signal Vermilion*, dial `ENERGY 2 / RHYTHM 3 / MOTION 2`.

**Dial:** `ENERGY 2 / RHYTHM 3 / MOTION 2`
**Status:** Final v1.1 (Aksen Signal Vermilion & Ikon K-Gap disetujui pemilik proyek; menunggu perintah untuk memulai Fase 1)
**Acuan Rencana Produk:** [`plan.md`](./plan.md)
**Referensi Visual Pemilik Proyek:** `https://www.awesomic.com/` (diinspeksi langsung pada 22 Desember 2026)

Dokumen ini menjadi sumber acuan visual tunggal untuk seluruh halaman dan komponen UI **KurangApa** (`/`, `/trends`, `/analyzer`, `/methodology`, `/history`, serta dialog masuk opsional Fase 2). Setiap keputusan visual memuat alasan eksplisit sesuai `antislop` (R-31) dan wajib dipatuhi saat implementasi Fase 1 dan Fase 2.

---

## 1. Identitas Merek & Diferensiasi dari Referensi (R-20, R-30)

**KurangApa** (*"Cek kurangnya skill-mu sebelum ditolak HRD."*) memiliki suara yang jujur, langsung ke inti masalah, berbasis data, dan tidak menggurui.

Untuk mematuhi **R-30 (Jangan Menjiplak Mentah Produk Lain)** sekaligus memenuhi arahan pemilik proyek agar bernuansa seperti `awesomic.com`, berikut pemisahan tegas antara **DNA kualitas kerajinan yang diadaptasi** dan **identitas asli KurangApa**:

| Elemen | DNA Kerajinan yang Diadaptasi dari Awesomic | Identitas Asli KurangApa (Bukan Klon) | Alasan Desain (R-31) |
| :--- | :--- | :--- | :--- |
| **Kanvas & Lapis Permukaan** | Dominan terang (`#FFFFFF`) dengan panggung panel cekung (*recessed stage*) `#F4F4F5` bersudut besar `36px` dan garis tipis `#E4E4E7`. | Tetap memakai sistem permukaan Zinc terang yang tenang, tanpa latar gelap penuh. | Memaksimalkan keterbacaan grafik data, chip skill, dan rincian rumus TF-IDF saat dibaca siang hari atau ditinjau rekruter (R-21). |
| **Tipografi Judul** | Judul besar bobot *medium* (`500`, bukan tebal kaku `800`) dengan *tracking* rapat (`-0.03em`) dan penekanan dua nada (*two-tone headline*). | Memakai **DM Sans** (bebas lisensi via `next/font/google`) + **IBM Plex Mono** khusus angka metrik (`tabular-nums`); warna nada kedua ditingkatkan dari `#A1A1AA` (gagal AA) ke `#71717A` / `#52525B`. | Mempertahankan kesan editorial ringan khas Awesomic sekaligus lulus standar kontras WCAG AA (R-06, R-25). |
| **Warna Aksen** | Tombol utama hitam pekat `#09090B` dengan efek *bevel* halus; warna kromatik sangat hemat. | Menolak kilau gradien lavender-ungu-merah muda Awesomic (bertabrakan dengan R-01). Menggantinya dengan **satu aksen solid tegas: Signal Vermilion (`#C83713`)** + hijau **Pine (`#116D4B`)** khusus status cocok/selesai. | Merah-oranye vermilion merujuk pada tinta koreksi/sorotan HRD yang diubah menjadi sinyal diagnostik positif dan langsung membedakan KurangApa dari situs AI generik. |
| **Aset Visual Utama** | Awesomic memakai foto padang rumput, potret desainer, dan marquee logo klien. | **Nol foto alam generik, nol avatar palsu, nol marquee logo klien fiktif.** Panggung visual diisi pratinjau metrik nyata dataset, bar diagnostik celah skill, dan peta prioritas belajar. | Mematuhi R-17, R-18, R-22, R-38 serta memperkuat identitas produk berbasis Data Analysis. |
| **Geometri Sudut** | Tangga radius bertingkat (`36px` panggung -> `28px` kartu -> `20px` pembungkus input -> `14px` tombol *squircle* -> `12px` tag). | Dipertahankan penuh karena menjadi pembeda hierarki struktural yang tajam (bukan semua elemen berbentuk pil penuh). | Memenuhi R-11 dan memberi kesan presisi serta taktil. |

### Motif Identitas: *"Lembar Diagnostik HRD Editorial"*
1. **Logo Lockup (`K-Gap Monogram` + Wordmark `KurangApa.`):**
   - **Ikon Merek ([`kurangapa-icon.svg`](./assets/brand/kurangapa-icon.svg)):** Monogram geometris huruf **K** di dalam *squircle* Obsidian `#09090B` (`viewBox="0 0 32 32"`, `rx="8.5"`). Batang vertikal dan lengan bawah putih solid (`#FFFFFF`) mewakili skill yang sudah dikuasai, sedangkan lengan kanan atas terpisah dengan celah presisi berwarna **Signal Vermilion terang (`#FF6B47`, kontras `7.05:1` AAA di atas `#09090B`)** untuk memvisualisasikan celah (*missing skill*) yang menjadi inti makna *KurangApa*.
   - **Varian Terang ([`kurangapa-icon-light.svg`](./assets/brand/kurangapa-icon-light.svg)):** Tile putih `#FFFFFF` berbingkai `#E4E4E7`, batang `#09090B`, dan lengan celah `#C83713` (`5.23:1` AA) untuk konteks latar netral `#F4F4F5` atau dokumen cetak.
   - **Lockup & Ukuran:** Di navbar, ikon tampil berukuran `30px x 30px` (mobile) atau `32px x 32px` (desktop) berjarak `10px` di sebelah kiri wordmark `KurangApa.` (`DM Sans` bobot `600`, `-0.03em`, tanda titik akhir `#C83713`). Untuk favicon browser (`src/app/icon.svg` di Fase 1), pakai `kurangapa-icon.svg` secara langsung (sudah diuji keterbacaannya pada ukuran `16px`, `32px`, `64px`, dan `128px`).
2. **Judul Dua Nada (*Two-Tone Editorial Headline*):** Frasa utama memakai `#09090B`, sedangkan frasa kontras atau konteks memakai `#71717A` (pada judul `>= 24px`) agar mata langsung menangkap inti pesan.
3. **Bilah Skor & Angka Tabular:** Setiap persentase permintaan lowongan (`78%`), bobot TF-IDF (`0.64`), skor kecocokan (`68%`), dan ukuran sampel (`n = 350`) selalu menggunakan `IBM Plex Mono` dengan `font-variant-numeric: tabular-nums`.

---

## 2. Liveliness Dials & Lima Pengungkit

| Dial | Nilai | Arti Implementasi di KurangApa |
| :--- | :--- | :--- |
| **ENERGY** | `2` (Tegas & Terkendali) | Kontras tajam antara kanvas putih `#FFFFFF`, panggung `#F4F4F5`, tombol Obsidian `#09090B`, dan sorotan tunggal Signal Vermilion `#C83713`. Cukup berkarakter untuk diingat rekruter, tetap tenang saat membaca data. |
| **RHYTHM** | `3` (Bervariasi & Editorial) | Setiap seksi di `/` memiliki komposisi berbeda (hero terpusat -> pita metrik data nyata 3 kolom -> panggung `#F4F4F5` *split* asimetris `0.86fr / 1.14fr` -> indeks alur bergaris tipis -> panel footer cekung `#F4F4F5`). Halaman aplikasi (`/trends`, `/analyzer`) disusun berdasarkan keputusan utama pengguna, bukan template sidebar + 4 kartu stat generik. |
| **MOTION** | `2` (Halus & Bertujuan) | Transisi *scroll-reveal* halus (`cubic-bezier(0.22, 1, 0.36, 1)`), animasi perpindahan panjang bar saat berpindah `Demand %` ke `TF-IDF` atau saat mencentang progres belajar di `/analyzer` (memperlihatkan proyeksi kenaikan skor secara langsung), serta efek tekan mikro pada tombol Obsidian. Nol animasi berputar/berdenyut tanpa henti. Seluruh gerak non-esensial berhenti total di bawah `prefers-reduced-motion: reduce`. |

### Lima Pengungkit (*Liveliness Levers*)
1. **Satu Titik Fokus per Layar:**
   - `/`: Headline *"Cek kurangnya skill-mu sebelum ditolak HRD."* dan kotak pintu masuk cepat pilih profesi + tombol Obsidian **"Cek Skill-mu"**.
   - `/trends`: Bar filter profesi & level yang mengendalikan grafik **"Skill apa yang paling sering diminta?"** tepat di atas lipatan layar.
   - `/analyzer`: Panel skor kecocokan (`0-100%`) + simulasi skor proyeksi tepat di samping daftar *missing skills* dan prioritas belajar 3 tahap.
   - `/methodology`: Diagram ringkas alur pembersihan data (`raw -> dropped 0-skill -> clean`) dan kartu rumus `0.65 Demand + 0.35 TF-IDF`.
   - `/history`: Daftar riwayat analisis yang siap dibuka ulang satu klik.
2. **Kontras Hierarki:** Ukuran display `DM Sans` `500` berjarak rapat kontras tajam dengan label metadata `13px` `#52525B` dan angka metrik `IBM Plex Mono`.
3. **Whitespace sebagai Struktur:** Jarak antarseksi di `/` lega (`88px` sampai `120px` di desktop, `48px` sampai `64px` di ponsel); halaman kerja (`/trends`, `/analyzer`) memakai kerapatan terukur (`24px` sampai `40px`) agar grafik dan kontrol berada dalam satu bidang pandang.
4. **Satu Aksen Terarah:** Signal Vermilion (`#C83713`) hanya muncul pada titik wordmark, sorotan *missing skill* Tahap 1, fokus *ring* keyboard, dan seri data celah/utama. Tidak pernah menyebar ke semua border, latar, dan tombol secara bersamaan.
5. **Pengulangan Motif Identitas:** Tangga radius `36px -> 28px -> 20px -> 14px -> 12px` dan pasangan bar data + angka monospace tabular hadir konsisten di seluruh 5 rute.

---

## 3. Arsitektur Token Tiga Lapis (`@theme`) & Matriks Kontras WCAG AA

Struktur token mengikuti pola tiga lapis (**Primitive -> Semantic -> Component**) dan dibatasi pada **2 warna inti netral (Obsidian + Zinc) + 1 warna aksen utama (Signal Vermilion)** beserta warna semantik diagnostik ketat untuk status dan grafik (R-29). **Dilarang keras** menggunakan gradien biru-ungu, biru-cyan, ungu-pink, *mesh glow* dekoratif, atau *glassmorphism* berlebihan (R-01, R-10, R-13).

### 3.1 Token Primitif & Semantik (Siap Pakai untuk `src/app/globals.css`)

```css
@import "tailwindcss";

@theme {
  /* === LAYER 1: PRIMITIVE COLORS === */
  --color-zinc-0: #ffffff;
  --color-zinc-50: #fafafa;
  --color-zinc-100: #f4f4f5;
  --color-zinc-150: #ececee;
  --color-zinc-200: #e4e4e7;
  --color-zinc-300: #d4d4d8;
  --color-zinc-500: #71717a;
  --color-zinc-600: #52525b;
  --color-zinc-700: #3f3f46;
  --color-zinc-800: #27272a;
  --color-zinc-950: #09090b;

  /* KurangApa Brand Accent (Signal Vermilion) */
  --color-vermilion-600: #c83713;
  --color-vermilion-700: #a82b0c;
  --color-vermilion-ink-soft: #b52e0d;
  --color-vermilion-400: #ff6b47;
  --color-vermilion-50: #fff1ec;

  /* Diagnostic Semantic Colors (Status & Charts Only) */
  --color-pine-600: #116d4b;
  --color-pine-700: #0e5e40;
  --color-pine-50: #e8f7f0;
  --color-ochre-600: #9a5600;
  --color-ochre-700: #8a4c00;
  --color-ochre-50: #fef5e6;
  --color-slate-700: #2b4c7e;
  --color-slate-50: #eef3fa;

  /* === LAYER 2: SEMANTIC TOKENS === */
  --color-canvas: var(--color-zinc-0);
  --color-surface: var(--color-zinc-0);
  --color-surface-subtle: var(--color-zinc-50);
  --color-surface-recessed: var(--color-zinc-100);
  --color-border: var(--color-zinc-200);
  --color-border-strong: var(--color-zinc-500);

  --color-ink: var(--color-zinc-950);
  --color-ink-secondary: var(--color-zinc-700);
  --color-ink-muted: var(--color-zinc-600);
  --color-ink-display-muted: var(--color-zinc-500);

  --color-cta-bg: var(--color-zinc-950);
  --color-cta-hover: var(--color-zinc-800);
  --color-cta-fg: var(--color-zinc-0);

  --color-accent: var(--color-vermilion-600);
  --color-accent-hover: var(--color-vermilion-700);
  --color-accent-soft: var(--color-vermilion-50);
  --color-accent-soft-ink: var(--color-vermilion-ink-soft);
  --color-accent-on-dark: var(--color-vermilion-400);

  --color-status-done: var(--color-pine-600);
  --color-status-done-bg: var(--color-pine-50);
  --color-status-done-ink: var(--color-pine-700);
  --color-status-progress: var(--color-ochre-600);
  --color-status-progress-bg: var(--color-ochre-50);
  --color-status-progress-ink: var(--color-ochre-700);
  --color-series-tfidf: var(--color-slate-700);
  --color-series-tfidf-bg: var(--color-slate-50);

  /* === TYPOGRAPHY === */
  --font-sans: var(--font-dm-sans), "DM Sans", Arial, sans-serif;
  --font-mono: var(--font-ibm-plex-mono), "IBM Plex Mono", ui-monospace, monospace;

  /* === RADIUS LADDER (R-11) === */
  --radius-stage: 2.25rem;   /* 36px: recessed #F4F4F5 stage & footer panel */
  --radius-card: 1.75rem;    /* 28px: major cards & chart panels */
  --radius-field: 1.25rem;   /* 20px: unified input / upload dropzone frame */
  --radius-control: 0.875rem;/* 14px: squircle CTA buttons & nav pills */
  --radius-chip: 0.75rem;    /* 12px: skill chips, status badges, filter tags */

  /* === LAYER 3: COMPONENT TOKENS === */
  --shadow-cta-obsidian:
    inset 0 0.5px 0 rgba(255, 255, 255, 0.35),
    inset 0 8px 12px -6px rgba(161, 161, 170, 0.35),
    0 0 0 1px #27272a,
    0 4px 8px rgba(9, 9, 11, 0.14);
  --shadow-stage-bevel: inset 0 1px 0 #e4e4e7;
  --shadow-elevated-card:
    0 1px 2px rgba(9, 9, 11, 0.04),
    0 20px 40px -28px rgba(9, 9, 11, 0.16);
}
```

### 3.2 Matriks Kontras Terverifikasi (`contrast-check.py`, WCAG 2.x)

Seluruh rasio di bawah ini dihitung langsung dengan skrip `contrast-check.py` (bukan perkiraan mata) untuk memenuhi R-25 dan WCAG 1.4.11:

| Pasangan (Depan di atas Latar) | Rasio | Teks Normal (`>= 4.5:1`) | Teks Besar / Non-Teks (`>= 3.0:1`) | Aturan Penggunaan Wajib |
| :--- | :--- | :--- | :--- | :--- |
| `#09090B` di atas `#FFFFFF` | `19.90:1` | PASS (AAA) | PASS | Judul utama, angka skor, teks kartu putih. |
| `#09090B` di atas `#F4F4F5` | `18.10:1` | PASS (AAA) | PASS | Judul & teks utama pada panggung cekung (`recessed stage`). |
| `#09090B` di atas `#FAFAFA` | `19.06:1` | PASS (AAA) | PASS | Teks tombol sekunder & hover link navigasi. |
| `#3F3F46` di atas `#FFFFFF` | `10.44:1` | PASS (AAA) | PASS | Paragraf isi, subjudul, dan deskripsi fitur. |
| `#3F3F46` di atas `#F4F4F5` | `9.50:1` | PASS (AAA) | PASS | Paragraf isi di dalam panggung `#F4F4F5`. |
| `#52525B` di atas `#FFFFFF` | `7.73:1` | PASS (AAA) | PASS | Label metadata, caption, placeholder input, header footer. |
| `#52525B` di atas `#F4F4F5` | `7.03:1` | PASS (AAA) | PASS | Metadata & caption di atas panggung `#F4F4F5`. |
| `#71717A` di atas `#FFFFFF` | `4.83:1` | PASS (AA) | PASS | Garis tepi kontrol (`--color-border-strong`) & frasa kedua judul besar di atas putih. |
| `#71717A` di atas `#F4F4F5` | `4.40:1` | **FAIL** | PASS | **Hanya** untuk judul besar `>= 24px` (two-tone H2) dan border kontrol (`>= 3:1`). Teks kecil wajib `#52525B`. |
| `#FFFFFF` di atas `#09090B` | `19.90:1` | PASS (AAA) | PASS | Teks pada tombol CTA utama Obsidian. |
| `#FFFFFF` di atas `#27272A` | `14.89:1` | PASS (AAA) | PASS | Keadaan `:hover` tombol CTA utama Obsidian. |
| `#C83713` di atas `#FFFFFF` | `5.23:1` | PASS (AA) | PASS | Tautan aksen, bar grafik gap, focus ring, dan label Tahap 1 di atas putih. |
| `#C83713` di atas `#F4F4F5` | `4.76:1` | PASS (AA) | PASS | Aksen Signal Vermilion di atas panggung `#F4F4F5`. |
| `#FFFFFF` di atas `#C83713` | `5.23:1` | PASS (AA) | PASS | Badge prioritas tinggi & aksen tombol tegas vermilion. |
| `#FFFFFF` di atas `#A82B0C` | `6.96:1` | PASS (AA) | PASS | Keadaan `:hover` tombol vermilion. |
| `#B52E0D` di atas `#FFF1EC` | `5.67:1` | PASS (AA) | PASS | Teks lencana *missing skill* / Tahap 1 di atas tint lembut. |
| `#FF6B47` di atas `#09090B` | `7.05:1` | PASS (AAA) | PASS | Aksen vermilion terang bila ditempatkan di atas permukaan Obsidian. |
| `#116D4B` di atas `#FFFFFF` | `6.34:1` | PASS (AA) | PASS | Bar/teks status cocok (*matched*) & selesai belajar. |
| `#116D4B` di atas `#F4F4F5` | `5.77:1` | PASS (AA) | PASS | Status cocok di atas panggung `#F4F4F5`. |
| `#0E5E40` di atas `#E8F7F0` | `7.05:1` | PASS (AAA) | PASS | Teks chip skill *Sudah Dikuasai* & proyeksi kenaikan skor. |
| `#9A5600` di atas `#FFFFFF` | `5.67:1` | PASS (AA) | PASS | Indikator status *Sedang Dipelajari* & peringatan sampel kecil. |
| `#8A4C00` di atas `#FEF5E6` | `6.23:1` | PASS (AA) | PASS | Teks banner *"Sampel terbatas (n < 10)"* & *"Dataset Sampel"*. |
| `#2B4C7E` di atas `#FFFFFF` | `8.61:1` | PASS (AAA) | PASS | Seri grafik sekunder (`TF-IDF` / `Hybrid`) di atas putih. |
| `#2B4C7E` di atas `#F4F4F5` | `7.84:1` | PASS (AAA) | PASS | Seri grafik sekunder di atas panggung `#F4F4F5`. |
| `#2B4C7E` di atas `#EEF3FA` | `7.73:1` | PASS (AAA) | PASS | Teks kotak info rumus & banner dataset diperbarui. |

---

## 4. Tipografi & Skala Responsif (R-06)

### Pemilihan Font (Bukan Default AI)
1. **`DM Sans` (`next/font/google`, bobot `400`, `500`, `600`, `700`):**
   - **Alasan (R-06, R-31):** Geometris bersih dengan bukaan huruf lebar, proporsi editorial mirip `Cosmica` milik Awesomic pada bobot `500` (*medium*) untuk display besar sehingga judul `48px-64px` terasa ringan dan lapang, bukan berat atau kaku. Tidak termasuk daftar font bawaan AI generik (`Inter`, `Geist`, `Space Grotesk`). Dimuat di `src/app/layout.tsx` via `next/font/google` dengan zero CLS.
2. **`IBM Plex Mono` (`next/font/google`, bobot `500`, `600`):**
   - **Alasan (R-06, R-31):** Dipakai **secara ketat hanya untuk data numerik** (`78%`, `0.64`, `n = 350`, `68/100`, estimasi `12 jam`) dengan `font-variant-numeric: tabular-nums` agar angka sejajar lurus saat dibandingkan lintas baris.
   - **Larangan (R-06):** Dilarang memakai monospace untuk judul halaman (`h1`, `h2`), label seksi berjarak huruf lebar (`HOW IT WORKS`), atau kotak terminal palsu.

### Skala Tipografi Cair (`clamp()`)

| Peran | Ukuran (Mobile -> Desktop) | Bobot | Line-Height | Letter-Spacing | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero H1** | `clamp(2.25rem, 4.6vw, 4rem)` (`36px -> 64px`) | `500` | `1.08` | `-0.03em` | `text-wrap: balance`, satu `<h1>` per halaman. |
| **Section H2** | `clamp(1.75rem, 3.4vw, 3.25rem)` (`28px -> 52px`) | `500` | `1.14` | `-0.025em` | Mendukung dua nada (`#09090B` + `#71717A`). |
| **Card / Chart Title H3** | `clamp(1.25rem, 1.8vw, 1.5rem)` (`20px -> 24px`) | `500` | `1.25` | `-0.015em` | Judul grafik berbentuk pertanyaan jelas. |
| **Lead / Subjudul** | `clamp(1rem, 1.3vw, 1.125rem)` (`16px -> 18px`) | `400` | `1.55` | `-0.01em` | `#3F3F46`, lebar maksimal `62ch`. |
| **Body UI** | `0.9375rem` (`15px`) / `0.875rem` (`14px`) | `400` | `1.55` | `0` | `#3F3F46`, tidak pernah `< 12px`. |
| **Nav & Tombol** | `0.875rem` (`14px`) / `0.9375rem` (`15px` tombol besar) | `500` | `1.25` | `-0.005em` | Selalu *sentence case* alami. |
| **Angka KPI Besar** | `clamp(2rem, 3.2vw, 3rem)` (`32px -> 48px`) | `600` | `1.0` | `-0.035em` | `IBM Plex Mono`, `tabular-nums`. |
| **Angka Metrik Baris** | `0.875rem` (`14px`) | `500` | `1.2` | `-0.01em` | `IBM Plex Mono`, `tabular-nums`. |

---

## 5. Arsitektur Responsif 3-Status & Interaksi (R-03, R-32, R-39)

KurangApa menerapkan **3 status tata letak nyata** (bukan 2 status yang melar di tablet):

| Rentang Lebar | Nama Status | Perilaku Tata Letak & Navigasi |
| :--- | :--- | :--- |
| `< 640px` | **Mobile** | Satu kolom penuh, padding horizontal `16px`, jarak antarseksi `48px-64px`. Header lengket ringkas (`56px`) menampilkan wordmark `KurangApa.` di kiri dan tombol berlabel **"Menu"** (`44x44px` min) di kanan yang membuka *drawer/sheet* aksesibel (tutup via `Escape`, fokus kembali ke pemicu). Tidak ada tabel/grafik yang memicu *horizontal scroll* pada halaman. |
| `640px - 1023px` | **Tablet / Laptop Kecil** | Grid 2 kolom yang seimbang untuk kartu ringkasan, kontrol filter sejajar satu baris, panel Analyzer bertumpuk rapi dengan bar skor ringkas di atas agar tidak berdesakan. |
| `>= 1024px` | **Desktop** | Wadah editorial `max-width: 1280px` (`padding-inline: 32px` hingga `48px`), panggung `#F4F4F5` (`radius: 36px`) dengan gutter luar `20px`, navbar datar lengket `64px` dengan 4 tautan tengah + 1 tombol CTA Obsidian kanan, dan komposisi *split* asimetris penuh. |

### Aturan Aksesibilitas & Affordance Wajib (R-32, R-39)
- **Kursor Dasar Global:** Di `@layer base` `globals.css`, tetapkan `cursor: pointer` pada seluruh elemen interaktif aktif (`a[href], button:not(:disabled), summary, select:not(:disabled), label[for], [role="tab"], [role="button"], [role="switch"]`), dan `cursor: not-allowed` pada kontrol `disabled`.
- **Fokus Keyboard Terlihat:** Jangan pernah menghapus `outline` tanpa pengganti. Gunakan `:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px; border-radius: inherit; }` (`>= 4.76:1` di atas putih maupun `#F4F4F5`).
- **Target Sentuh & Jarak:** Setiap tombol, chip filter, tab, dan tombol hapus chip memiliki area klik minimal `44x44px` di layar sentuh dengan jarak minimal `8px` antar target.
- **Status Bukan Hanya Warna:** Setiap status belajar (`Belum Mulai`, `Sedang Dipelajari`, `Sudah Dikuasai`), status kecocokan, dan error form selalu memadukan warna + label teks + ikon geometris relevan (`aria-hidden="true"`).
- **Semantik Dokumen:** `<html lang="id">`, `<title>` unik per rute, tautan lewati ke konten utama (*"Langsung ke konten utama"*), landmark `<header>`, `<nav>`, `<main>`, `<footer>`, serta `<label htmlFor>` terlihat di setiap input.

---

## 6. Spesifikasi Komponen Inti

### 6.1 Bilah Navigasi (`Navbar.tsx`)
- **Bentuk:** Datar, putih solid `#FFFFFF`, `position: sticky; top: 0; z-index: 30; height: 64px` (desktop) / `56px` (mobile), garis bawah sangat halus `1px solid #E4E4E7` yang hanya muncul saat halaman di-scroll (`scrollY > 8`) agar tetap ringan seperti Awesomic.
- **Isi Tepat 5 Rute Nyata (R-24):**
  - Kiri: Lockup ikon `kurangapa-icon.svg` (`32x32` desktop / `30x30` mobile) + wordmark `KurangApa.` (`<a href="/">`, `gap: 10px`)
  - Tengah (desktop): `Tren Pasar` (`/trends`), `Cek Skill & CV` (`/analyzer`), `Metodologi` (`/methodology`), `Riwayat` (`/history`). Gaya tautan `14px`, padding `10px 14px`, `radius: 14px`, hover fill `#FAFAFA`, dan status aktif ditandai latar `#F4F4F5` + tinta `#09090B` + garis aksen bawah vermilion `2px`.
  - Kanan: Tombol Obsidian **"Cek Skill-mu"** (`/analyzer`, sembunyi otomatis saat sudah di `/analyzer` atau diganti tombol sekunder *"Lihat Tren"* agar tidak redundan) + tombol `Masuk` opsional (baru ditambahkan di Fase 2).

### 6.2 Tombol (*Buttons*)
- **Primary Obsidian (`.btn-primary`):** `background: #09090B`, teks `#FFFFFF`, `border-radius: 14px`, `min-height: 44px` (`48px` ukuran besar), `padding: 0 22px`, `box-shadow: var(--shadow-cta-obsidian)`.
  - `:hover`: latar bergeser ke `#27272A` dengan elevasi halus `translateY(-1px)` (tanpa gradien pelangi).
  - `:active`: `translateY(0)` + shadow memadat.
  - `:disabled`: latar `#E4E4E7`, teks `#52525B`, `box-shadow: none`, `cursor: not-allowed`.
- **Secondary Light (`.btn-secondary`):** `background: #FAFAFA`, `border: 1px solid #E4E4E7`, teks `#09090B`, `border-radius: 14px`, `min-height: 44px`. Hover: `#FFFFFF` dengan border `#71717A`.
- **Accent Vermilion (`.btn-accent`):** Dipakai sangat hemat (maksimal 1 per layar, khusus aksi prioritas tinggi bila tombol Obsidian sudah dipakai di blok yang sama): `background: #C83713`, teks `#FFFFFF`, hover `#A82B0C`, `border-radius: 14px`.
- **Panah Tombol (R-08):** Tidak dipasang di semua tombol; hanya boleh pada tautan eksternal kursus gratis (`↗` sebagai indikator resmi tab baru) dengan `aria-hidden="true"` + teks layar pembaca `"(buka di tab baru)"`.

### 6.3 Permukaan Panggung & Kartu (*Stages & Cards*)
- **Recessed Stage (`.stage-panel`):** `background: #F4F4F5`, `border-radius: 36px` (`24px` di mobile), `border: 1px solid rgba(228, 228, 231, 0.7)`, `box-shadow: inset 0 1px 0 #E4E4E7`, padding `56px 40px` (`28px 18px` di mobile). Diadaptasi langsung dari panggung cekung Awesomic untuk memberi jeda ritme antar seksi putih.
- **Content Card (`.surface-card`):** `background: #FFFFFF`, `border-radius: 28px` (`20px` di mobile), `border: 1px solid #E4E4E7`, tanpa drop-shadow berat di keadaan diam (R-12). Hanya kartu terangkat utama (misal kartu hasil skor atau pita metrik hero) yang memakai `--shadow-elevated-card`.
- **Unified Input / Dropzone Frame:** `border-radius: 20px`, `background: #FFFFFF`, `border: 1px solid #E4E4E7` (`:focus-within` -> `border-color: #09090B`), menampung input pencarian skill atau area unggah CV (PDF/DOCX maks `4 MB`) dengan indikator privasi yang terlihat jelas.

### 6.4 Aturan Visualisasi Data (`Recharts`, R-25 & UI/UX Pro Max)
- **Judul Grafik Berbentuk Pertanyaan:**
  1. *"Skill apa yang paling sering diminta lowongan?"* (Horizontal Bar Chart, agar label nama skill panjang tetap mudah dibaca di mobile maupun desktop).
  2. *"Bagaimana sebaran sistem kerja di lowongan yang mencantumkannya?"* (Stacked Horizontal Proportion Bar 3 segmen: `Remote` `#C83713`, `Hybrid` `#2B4C7E`, `On-site` `#09090B` + catatan jujur cakupan `X dari N lowongan`).
  3. *"Skill apa yang membedakan level Entry hingga Senior?"* (Grouped Horizontal Bar / Matrix perbandingan 4 level dengan nilai angka langsung di samping bar).
- **Aksesibilitas Grafik:** Setiap grafik dilengkapi nilai label langsung atau tooltip yang dapat diakses fokus keyboard, palet berkontras `>= 4.76:1` terhadap permukaan, serta toggle/ringkasan tabel ringkas bagi pembaca layar.

### 6.5 Empat Status Wajib Data View (R-27, R-38)
1. **Loading State:** Skeleton berbentuk persis ukuran grafik/daftar asli berlatar `#ECECEE` (bukan spinner kosong tanpa konteks), disertai teks terbaca *"Memuat data pasar kerja..."* atau *"Mengekstrak skill dari CV..."*.
2. **Empty State:** Menjelaskan penyebab spesifik dan memberi 1 tombol aksi pemulihan (contoh: *"Belum ada skill dipilih. Pilih 3 skill yang paling sering kamu pakai di bawah, atau unggah CV PDF/DOCX."*).
3. **Error State:** Menyebutkan kegagalan secara jujur dan langkah berikutnya (contoh PDF scan: *"Teks CV tidak terbaca karena dokumen berupa gambar scan. Masukkan skill secara manual di bawah atau unggah CV PDF berbasis teks."*).
4. **Honest Provenance & Low-Sample Notice:**
   - Jika `is_sample === true`: strip tipis `#FEF5E6` berteks `#8A4C00` menyatakan *"Menampilkan dataset sampel pengembangan (n = X lowongan). Ganti `data/raw/jobs_raw.csv` untuk data pasar aktual."*
   - Jika `cohortTotal < 10`: lencana peringatan `#FEF5E6` / `#8A4C00` di sudut kartu grafik: *"Sampel terbatas (n = X lowongan)"*.

### 6.6 Ikon & Aset Visual (R-04, R-22, R-23)
- **Ikon:** Gunakan ikon SVG geometris garis tegas `1.75px` buatan/kurasi ringkas hanya untuk fungsi konkret (unggah file, tutup, centang selesai, peringatan, tautan eksternal, menu mobile). **Dilarang keras** ikon AI generik (sparkle, bintang, magic wand, petir, robot, orb) dan **dilarang emoji dekoratif** pada judul, tombol, atau daftar.
- **Lencana (*Badges*, R-09):** Hanya untuk status fungsional nyata (`Tahap 1: Wajib`, `Tahap 2: Penguat`, `Tahap 3: Tambahan`, `Gratis`, `Sampel terbatas`). Dilarang lencana pil di atas H1 yang hanya mengulang judul, dan dilarang titik status berdenyut tanpa status *real-time*.

---

## 7. Cetak Biru Komposisi per Halaman (5 Rute)

### 7.1 `/` (Beranda, `RHYTHM 3`)
Setiap seksi punya komposisi berbeda dan lahir dari konten nyata KurangApa (C-3, tanpa Testimoni/Logo Bar/FAQ palsu):
1. **Hero Editorial Terpusat (Kanvas `#FFFFFF`):**
   - Headline `H1` dua nada: *"Cek kurangnya skill-mu* `<span class="text-zinc-500">sebelum ditolak HRD.</span>`" (tanpa pil eyebrow di atas H1).
   - Subjudul 2 baris spesifik untuk *fresh graduate* dan *career switcher*.
   - **Unified Quick-Start Box** (`radius: 20px`, `max-width: 560px`, mengadaptasi kotak form terpadu Awesomic): dropdown pilih target profesi (7 peran) menyatu sejajar dengan tombol Obsidian **"Mulai Analisis"** yang langsung membawa ke `/analyzer?role=...`, ditambah tautan tenang di bawahnya *"Atau jelajahi tren pasar kerja dulu"* (`/trends`).
2. **Pita Metrik Nyata Dataset (Kartu Putih Terangkat `radius: 28px`, 3 Kolom + Garis Pemisah Vertikal):**
   - Menampilkan 3 fakta nyata langsung dari `getSnapshotMetadata()` dan `getMarketSkillMetrics("all", "all")`: (1) Jumlah lowongan teranalisis (`clean_job_count`), (2) Jumlah profesi terpetakan (`7`), (3) Top 3 skill dengan permintaan tertinggi saat ini. Dilengkapi keterangan tanggal snapshot.
3. **Panggung Diagnostik Cekung (`#F4F4F5`, `radius: 36px`, Split Asimetris `0.86fr / 1.14fr`):**
   - Kiri: Penjelasan tajam mengapa membandingkan CV dengan data lowongan + TF-IDF lebih objektif daripada menebak syarat loker, plus tombol sekunder **"Baca Metodologi TF-IDF"** (`/methodology`).
   - Kanan: Kartu putih `28px` menampilkan pratinjau visual interaktif cara kerja bobot `65% Demand + 35% TF-IDF` menggunakan data nyata salah satu peran dari snapshot aktif.
4. **Indeks Alur Kerja Bergaris Tipis (`#FFFFFF`, Daftar Horizontal/Vertikal Berindeks `01`, `02`, `03`):**
   - Format daftar indeks editorial bergaris `#E4E4E7` (bukan 3 kartu ikon bundar generik R-05): `01 Masukkan skill atau unggah CV` -> `02 Pahami skor & celah skill-mu` -> `03 Fokus ke prioritas belajar paling berdampak`.
5. **Penutup Terarah & Footer Panel Cekung (`#F4F4F5`, `radius: 36px`):**
   - Footer ringkas sesuai tautan nyata saja (2 kolom: Navigasi Produk + Transparansi Data/Privasi CV, bukan 4 kolom kosong R-05), ditutup wordmark besar tipis `KurangApa.` di tepi bawah.

### 7.2 `/trends` (Dashboard Tren Pasar Kerja)
- **Header Ringkas + Bar Filter Lengket Ringan:** Judul halaman + pemilih Profesi (`Semua Profesi` + 7 peran) + pil filter Level Pengalaman (`Semua`, `Entry`, `Junior`, `Mid`, `Senior`) + tombol kontekstual **"Cek Kecocokan untuk Peran Ini"** (`/analyzer?role=...&level=...`).
- **Grid Visualisasi Asimetris (Desktop `1.4fr / 1fr`, Tablet/Mobile bertumpuk):**
  - Kiri utama: Kartu `28px` **Top Skills Paling Dicari** dengan segmented toggle `% Permintaan Lowongan` vs `Skor TF-IDF`.
  - Kanan: Kartu `28px` **Sebaran Sistem Kerja** (`Remote / Hybrid / On-site` + catatan cakupan data) dan ringkasan angka kohort (`n` lowongan + status sampel).
- **Panggung Bawah (`#F4F4F5`, `radius: 36px`):** Kartu **Perbandingan Kebutuhan Skill Antar Level (`Entry` -> `Senior`)** agar pencari kerja melihat lompatan ekspektasi tiap jenjang.

### 7.3 `/analyzer` (CV & Skill-Gap Analyzer + Prioritas Belajar)
- **Tata Letak Kerja Dua Kolom (`0.95fr / 1.25fr` di desktop, bertumpuk alami di mobile/tablet):**
  - **Kolom Kiri (Panel Input di atas kartu `#FFFFFF` dalam panggung `#F4F4F5`):**
    1. Pilih Target Profesi & Level Pengalaman (default `Entry / Fresh Grad`).
    2. Area **Unggah CV (PDF/DOCX, maks `4 MB`)** dengan catatan privasi langsung terlihat (*"Diproses di memori, file CV tidak disimpan"*).
    3. Pencarian **Tambah Skill Manual** (autocomplete alias bilingual, misal `"Postgres"` -> `PostgreSQL`) + chip skill aktif yang mudah dihapus (`44px` hit target) + saran *quick-add* skill populer peran terkait.
  - **Kolom Kanan (Panel Diagnostik & Roadmap Belajar):**
    1. **Kartu Skor Kecocokan (`28px`):** Angka skor besar `IBM Plex Mono` (`0-100%`), proyeksi kenaikan skor secara *live* (`#116D4B` di atas `#E8F7F0`) saat skill di-checklist, rincian `X dari Y skill benchmark`, tombol **"Simpan Hasil Analisis"**, dan akordion **"Cara Skor Ini Dihitung"** (menampilkan tabel angka `demand_rate`, `tfidf_norm`, dan `importance_score` tiap skill).
    2. **Tab / Blok Skill Dikuasai vs Missing Skills:** Daftar *missing skills* terurut tanpa inversi peringkat, menampilkan `% permintaan` dan lencana tahap prioritas.
    3. **Peta Prioritas Belajar 3 Tahap (`Tahap 1: Wajib`, `Tahap 2: Penguat`, `Tahap 3: Nilai Tambah`):** Tiap skill menampilkan kartu sumber belajar **Gratis** (judul, penyedia, estimasi jam, bahasa, tautan keluar `↗`) dan kontrol 3-status (`Belum Mulai` / `Sedang Dipelajari` / `Sudah Dikuasai`).

### 7.4 `/methodology` (Metodologi Data & Transparansi)
- Halaman editorial 1 kolom lega (`max-width: 820px` untuk teks, kartu visual `1120px`) menyajikan statistik nyata pipeline (`raw_job_count` -> `zero_skill_dropped_count` -> `clean_job_count`), aturan normalisasi alias, penjelasan visual rumus `importance_score = 0.65 * demand_rate + 0.35 * tfidf_norm`, serta keterbatasan dataset secara jujur.

### 7.5 `/history` (Riwayat Analisis & Progres Belajar)
- Panggung `#F4F4F5` berisi daftar kartu analisis tersimpan (tanggal, `snapshotVersionTag`, target profesi & level, skor saat disimpan, ringkasan 3 missing skills teratas, tombol **"Buka Ulang"** ke `/analyzer` dan **"Hapus"**), disandingkan ringkasan jumlah skill yang sedang/sudah dipelajari.
- Menyertakan keterangan jujur sumber penyimpanan (*"Tersimpan di browser perangkat ini"* pada Fase 1, meningkat menjadi status sinkronisasi akun Supabase opsional pada Fase 2).

---

## 8. Panduan Copywriting & Mikro-Teks (R-02, R-15, R-16)

- **Aturan Tanda Baca (R-02):** Nol karakter *em dash* (`—`) di seluruh teks UI, pesan error, dan metadata. Gunakan titik, koma, titik dua, atau tanda kurung.
- **CTA Spesifik (R-15):** Gunakan `"Cek Skill-mu"`, `"Mulai Analisis"`, `"Unggah CV (PDF/DOCX)"`, `"Lihat Tren Pasar"`, `"Simpan Hasil Analisis"`, `"Buka Ulang"`. Dilarang `"Mulai Sekarang"`, `"Pelajari Lebih Lanjut"`, `"Jelajahi"`, `"Coba Gratis"`.
- **Anti-Buzzword (R-16):** Dilarang `"Berbasis AI Canggih"`, `"Revolusioner"`, `"Seamless"`, `"Solusi Terdepan"`. Ganti dengan pernyataan faktual: *"Menghitung kecocokan skill dari bobot permintaan dan TF-IDF lowongan kerja"*.
- **Placeholder Jujur (R-23, R-38):** Input pencarian memakai placeholder instruksional (*"Ketik skill, misalnya SQL, React, Figma..."*), bukan nama orang atau contoh fiktif.

---

## 9. Gerbang Verifikasi UI (*Antislop Delivery Gate*)

Sebelum Fase 1 atau Fase 2 dinyatakan selesai, implementasi UI wajib lulus seluruh pemeriksaan berikut dengan bukti konkret (R-35):

- [ ] **Kontras & Warna (R-01, R-25, R-29):** Seluruh warna berasal dari token `@theme` `design.md`; nol gradien biru-ungu/orb dekoratif; nol `#71717A` untuk teks normal di atas `#F4F4F5`.
- [ ] **Tipografi & Copy (R-02, R-06, R-15, R-16):** `DM Sans` + `IBM Plex Mono` (khusus angka); nol *em dash* (`—`), nol emoji dekoratif, nol CTA generik atau buzzword AI.
- [ ] **Kejujuran Data & Aset (R-17, R-18, R-23, R-36, R-38):** Nol angka palsu, nol testimoni fiktif, penanda `is_sample` dan `n < 10` berfungsi sesuai kondisi data aktual.
- [ ] **Navigasi & Kontrol Hidup (R-24, R-26, R-35):** Seluruh 5 rute dan setiap tombol/filter/upload/modal diuji klik langsung di browser tanpa error console.
- [ ] **Status Data Lengkap (R-27):** Status *loading*, *empty*, dan *error* (termasuk PDF scan dan file `> 4 MB`) diuji dan menampilkan penyebab serta aksi lanjut.
- [ ] **Responsivitas 3-Status & Aksesibilitas (R-03, R-32, R-39, R-40):** Nol *horizontal overflow* di `360px`, `768px`, dan `1280px+`; target sentuh `>= 44px`; navigasi penuh lewat `Tab`/`Enter`/`Escape` dengan *focus ring* vermilion terlihat jelas; `prefers-reduced-motion` dihormati.
