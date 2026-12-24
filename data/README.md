# Data Pipeline KurangApa

Folder ini menyimpan seluruh alur pengolahan data untuk **KurangApa**, mulai dari dataset mentah, kamus referensi bilingual, skrip pembersihan dan pembobotan TF-IDF, hingga artefak JSON yang dipakai oleh antarmuka Next.js (Fase 1) dan skrip *seed* Supabase (Fase 2).

## Status Dataset Saat Ini

Saat ini artefak di `data/processed/` dibangun dari dataset pengembangan terstruktur:
- File sumber: `data/sample/jobs_sample.csv`
- Penanda metadata: `is_sample: true`
- Konsekuensi di UI: seluruh halaman yang menampilkan data pasar akan memunculkan pemberitahuan jujur **"Mode Dataset Sampel Pengembangan"** agar angka tidak disalahartikan sebagai hasil *scraping* portal kerja nyata.

## Cara Menggunakan Dataset Publik Nyata

1. Unduh dataset lowongan kerja tech Indonesia publik dalam format CSV (misalnya dari Kaggle yang bersumber dari JobStreet, Glints, atau Kalibrr) dan catat sumber, lisensi, serta tanggal pengambilannya di file ini.
2. Pastikan CSV memuat kolom berikut (nama kolom boleh disesuaikan melalui mapping di `data/scripts/build_dataset.py`):
   - `job_id`
   - `title`
   - `company`
   - `location`
   - `work_mode_raw`
   - `experience_raw`
   - `description`
   - `posted_date`
   - `source_name`
3. Simpan file sebagai `data/raw/jobs_raw.csv` (file di `data/raw/*.csv` diabaikan Git secara default agar repositori tetap ringan).
4. Jalankan ulang pipeline:

```bash
python data/scripts/build_dataset.py --input data/raw/jobs_raw.csv --source-name "Nama Dataset Publik" --snapshot-date 2026-12-22
```

Skrip akan otomatis menghasilkan:
- `data/processed/market-snapshot.json` (dan menyalinnya ke `src/data/market-snapshot.json`)
- `data/processed/jobs_clean.csv`
- `data/processed/parity-fixtures.json`

Ketika dijalankan dengan `--input`, penanda `is_sample` otomatis berubah menjadi `false` dan banner sampel pada UI akan hilang dengan sendirinya.

## Menjalankan Uji Pipeline

```bash
pytest data/scripts/test_build_dataset.py
```

Notebook EDA reproduktibel tersedia di `notebooks/01_eda_and_tfidf.ipynb`.
