export interface QuizQuestion {
  id: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface SkillQuiz {
  skillId: string;
  skillName: string;
  questions: QuizQuestion[];
}

export const QUIZ_PASS_PERCENT = 67;

export const SKILL_QUIZZES: Record<string, SkillQuiz> = {
  sql: {
    skillId: "sql",
    skillName: "SQL",
    questions: [
      {
        id: "sql-1",
        prompt:
          "Klausa SQL mana yang dipakai untuk memfilter hasil agregasi setelah GROUP BY?",
        options: ["WHERE", "HAVING", "ORDER BY", "DISTINCT"],
        correctIndex: 1,
        explanation:
          "WHERE memfilter baris sebelum dikelompokkan, sedangkan HAVING memfilter kelompok setelah agregasi seperti COUNT() atau SUM().",
      },
      {
        id: "sql-2",
        prompt:
          "Kamu ingin menampilkan semua pelanggan meskipun mereka belum pernah membuat transaksi. JOIN apa yang paling tepat?",
        options: ["INNER JOIN", "LEFT JOIN", "CROSS JOIN", "SELF JOIN"],
        correctIndex: 1,
        explanation:
          "LEFT JOIN mempertahankan seluruh baris dari tabel kiri (pelanggan) dan mengisi NULL bila tidak ada pasangan transaksi.",
      },
      {
        id: "sql-3",
        prompt:
          "Fungsi mana yang menghitung jumlah nilai unik di kolom email?",
        options: [
          "COUNT(email)",
          "SUM(DISTINCT email)",
          "COUNT(DISTINCT email)",
          "UNIQUE(email)",
        ],
        correctIndex: 2,
        explanation:
          "COUNT(DISTINCT kolom) menghitung banyaknya nilai berbeda dan mengabaikan duplikat maupun NULL.",
      },
    ],
  },
  git: {
    skillId: "git",
    skillName: "Git & GitHub",
    questions: [
      {
        id: "git-1",
        prompt:
          "Perintah mana yang menggabungkan commit dari branch lain ke branch yang sedang aktif?",
        options: ["git push", "git merge", "git clone", "git init"],
        correctIndex: 1,
        explanation:
          "git merge menyatukan riwayat perubahan dari branch target ke branch saat ini.",
      },
      {
        id: "git-2",
        prompt:
          "Kapan sebaiknya kamu membuat branch baru di repositori tim?",
        options: [
          "Hanya setelah proyek selesai dirilis",
          "Saat mengerjakan fitur atau perbaikan bug terpisah",
          "Setiap kali mengganti nama variabel",
          "Tidak pernah, langsung commit ke main",
        ],
        correctIndex: 1,
        explanation:
          "Branch fitur menjaga branch utama tetap stabil dan memudahkan review melalui Pull Request.",
      },
      {
        id: "git-3",
        prompt:
          "Apa tujuan utama file .gitignore?",
        options: [
          "Menghapus riwayat commit lama",
          "Mencegah file tertentu (seperti .env atau node_modules) ikut ter-track Git",
          "Mengenkripsi kode sumber sebelum di-push",
          "Mempercepat proses merge conflict",
        ],
        correctIndex: 1,
        explanation:
          "File sensitif dan folder build tidak perlu masuk repositori agar aman dan ukuran repo tetap ringan.",
      },
    ],
  },
  "rest-api": {
    skillId: "rest-api",
    skillName: "REST API",
    questions: [
      {
        id: "rest-1",
        prompt:
          "Kode status HTTP mana yang paling tepat saat request berhasil membuat data baru?",
        options: ["200 OK", "201 Created", "204 No Content", "302 Found"],
        correctIndex: 1,
        explanation:
          "201 Created menandakan resource baru berhasil dibuat di server.",
      },
      {
        id: "rest-2",
        prompt:
          "HTTP method mana yang umumnya bersifat idempoten untuk mengganti seluruh resource yang sudah ada?",
        options: ["POST", "PUT", "CONNECT", "TRACE"],
        correctIndex: 1,
        explanation:
          "PUT menggantikan resource pada URI tertentu sehingga mengirim request yang sama berulang kali menghasilkan state akhir yang sama.",
      },
      {
        id: "rest-3",
        prompt:
          "Kode status 401 Unauthorized paling tepat menggambarkan kondisi apa?",
        options: [
          "Server sedang mati",
          "Data yang diminta tidak ditemukan",
          "Pengguna belum terautentikasi atau token tidak valid",
          "Format URL terlalu panjang",
        ],
        correctIndex: 2,
        explanation:
          "401 berarti autentikasi diperlukan atau kredensial gagal diverifikasi; 403 berarti sudah login tapi tidak punya izin.",
      },
    ],
  },
  javascript: {
    skillId: "javascript",
    skillName: "JavaScript",
    questions: [
      {
        id: "js-1",
        prompt: "Apa hasil dari ekspresi `\"5\" === 5` di JavaScript?",
        options: ["true", "false", "undefined", "NaN"],
        correctIndex: 1,
        explanation:
          "Operator === membandingkan nilai sekaligus tipe data, jadi string \"5\" berbeda dengan number 5.",
      },
      {
        id: "js-2",
        prompt:
          "Method array mana yang membuat array baru berisi elemen hasil transformasi setiap item?",
        options: ["forEach()", "map()", "push()", "splice()"],
        correctIndex: 1,
        explanation:
          "map() mengembalikan array baru dengan panjang sama tanpa mengubah array asli.",
      },
      {
        id: "js-3",
        prompt:
          "Keyword mana yang dipakai di dalam fungsi async untuk menunggu hasil sebuah Promise?",
        options: ["defer", "await", "yield", "wait"],
        correctIndex: 1,
        explanation:
          "await menjeda eksekusi fungsi async sampai Promise selesai (resolved atau rejected).",
      },
    ],
  },
  react: {
    skillId: "react",
    skillName: "React",
    questions: [
      {
        id: "react-1",
        prompt:
          "Mengapa setiap elemen hasil `.map()` di JSX sebaiknya memiliki prop `key` yang unik?",
        options: [
          "Agar CSS grid bisa bekerja",
          "Agar React dapat melacak item mana yang berubah, ditambah, atau dihapus",
          "Agar komponen otomatis tersimpan di localStorage",
          "Supaya TypeScript tidak menandai error tipe string",
        ],
        correctIndex: 1,
        explanation:
          "key yang stabil membantu proses rekonsiliasi React tetap akurat dan efisien.",
      },
      {
        id: "react-2",
        prompt:
          "Hook mana yang tepat untuk menyimpan nilai state lokal interaktif di komponen fungsi?",
        options: ["useState", "useMemo", "useId", "useRef"],
        correctIndex: 0,
        explanation:
          "useState memicu render ulang saat nilainya diperbarui melalui setter.",
      },
      {
        id: "react-3",
        prompt:
          "Bagaimana cara benar memperbarui array di state React agar perubahan terdeteksi?",
        options: [
          "Memodifikasi array lama dengan items.push(baru)",
          "Membuat array baru seperti setItems([...items, baru])",
          "Menghapus DOM lalu reload halaman",
          "Mengubah variabel global di luar komponen",
        ],
        correctIndex: 1,
        explanation:
          "State React diperlakukan immutable; mengganti referensi dengan array baru memastikan React mendeteksi perubahan.",
      },
    ],
  },
  typescript: {
    skillId: "typescript",
    skillName: "TypeScript",
    questions: [
      {
        id: "ts-1",
        prompt:
          "Apa tujuan utama penggunaan union type seperti `\"entry\" | \"mid\" | \"senior\"`?",
        options: [
          "Mengubah kode menjadi Python",
          "Membatasi nilai hanya ke pilihan tertentu dan mencegah salah ketik saat compile",
          "Mempercepat koneksi internet browser",
          "Menghapus kebutuhan validasi database",
        ],
        correctIndex: 1,
        explanation:
          "Union type menangkap kesalahan nilai ilegal lebih awal sebelum kode dijalankan.",
      },
      {
        id: "ts-2",
        prompt:
          "Kapan sebaiknya memilih tipe `unknown` dibanding `any` untuk input yang belum pasti?",
        options: [
          "Saat ingin mematikan seluruh pengecekan tipe",
          "Saat ingin memaksa pengecekan tipe sebelum nilai dipakai",
          "Hanya untuk angka desimal",
          "Tidak ada bedanya antara keduanya",
        ],
        correctIndex: 1,
        explanation:
          "unknown lebih aman karena mewajibkan type narrowing sebelum properti atau method diakses.",
      },
      {
        id: "ts-3",
        prompt: "Apa arti tanda `?` pada properti `bio?: string` di interface?",
        options: [
          "Properti tidak boleh berupa string",
          "Properti bersifat opsional (boleh tidak ada / undefined)",
          "Properti hanya bisa dibaca di server",
          "Properti selalu bernilai kosong",
        ],
        correctIndex: 1,
        explanation:
          "Tanda tanya menandakan properti tersebut opsional saat objek dibuat.",
      },
    ],
  },
  html: {
    skillId: "html",
    skillName: "HTML",
    questions: [
      {
        id: "html-1",
        prompt:
          "Elemen HTML semantik mana yang paling tepat untuk navigasi utama situs?",
        options: ["<div>", "<span>", "<nav>", "<b>"],
        correctIndex: 2,
        explanation:
          "<nav> memberi makna struktural bagi pembaca layar dan mesin pencari bahwa isinya adalah kumpulan tautan navigasi.",
      },
      {
        id: "html-2",
        prompt:
          "Mengapa atribut `alt` pada gambar informatif penting?",
        options: [
          "Untuk mengatur ukuran border gambar",
          "Memberi deskripsi teks bagi pengguna pembaca layar dan saat gambar gagal dimuat",
          "Supaya gambar bisa diklik seperti tombol",
          "Mengubah format PNG menjadi JPEG otomatis",
        ],
        correctIndex: 1,
        explanation:
          "Atribut alt meningkatkan aksesibilitas dan konteks ketika gambar tidak terlihat.",
      },
      {
        id: "html-3",
        prompt:
          "Bagaimana cara menghubungkan `<label>` dengan `<input>` secara aksesibel?",
        options: [
          "Menaruh warna yang sama",
          "Menyamakan nilai `for` pada label dengan `id` pada input",
          "Menggunakan class CSS yang sama",
          "Menulis komentar HTML di atas input",
        ],
        correctIndex: 1,
        explanation:
          "Relasi for/id membuat klik label memfokuskan input dan pembaca layar menyebutkan label input tersebut.",
      },
    ],
  },
  css: {
    skillId: "css",
    skillName: "CSS",
    questions: [
      {
        id: "css-1",
        prompt:
          "Properti layout CSS mana yang paling cocok untuk mengatur baris DAN kolom secara dua dimensi?",
        options: ["display: inline", "display: grid", "float: left", "position: static"],
        correctIndex: 1,
        explanation:
          "CSS Grid dirancang khusus untuk tata letak dua dimensi (baris dan kolom sekaligus).",
      },
      {
        id: "css-2",
        prompt:
          "Apa efek `box-sizing: border-box` pada elemen?",
        options: [
          "Menghilangkan seluruh padding",
          "Padding dan border ikut dihitung di dalam total width dan height elemen",
          "Membuat elemen selalu memenuhi tinggi layar",
          "Menyembunyikan scrollbar horizontal",
        ],
        correctIndex: 1,
        explanation:
          "border-box membuat perhitungan lebar jauh lebih mudah diprediksi dan mencegah overflow tak sengaja.",
      },
      {
        id: "css-3",
        prompt:
          "Di CSS Flexbox, properti mana yang meratakan item di sumbu utama (horizontal pada flex-row)?",
        options: ["justify-content", "align-items", "gap-y", "z-index"],
        correctIndex: 0,
        explanation:
          "justify-content mengatur perataan pada main axis, sedangkan align-items mengatur cross axis.",
      },
    ],
  },
  python: {
    skillId: "python",
    skillName: "Python",
    questions: [
      {
        id: "py-1",
        prompt:
          "Struktur data bawaan Python mana yang menyimpan pasangan key dan value?",
        options: ["list", "tuple", "dict", "set"],
        correctIndex: 2,
        explanation:
          "Dictionary (dict) memetakan key unik ke value dan sangat cepat untuk pencarian.",
      },
      {
        id: "py-2",
        prompt:
          "Apa kelebihan utama `set` saat membersihkan daftar skill yang terdeteksi dari teks?",
        options: [
          "Otomatis mengurutkan abjad",
          "Otomatis menghilangkan nilai duplikat",
          "Bisa menyimpan angka desimal lebih panjang",
          "Tidak bisa diubah lewat kode",
        ],
        correctIndex: 1,
        explanation:
          "set hanya menyimpan elemen unik, jadi cocok untuk deduplikasi cepat.",
      },
      {
        id: "py-3",
        prompt:
          "Dalam Pandas, method mana yang menampilkan ringkasan statistik kolom numerik (mean, min, max, kuartil)?",
        options: ["df.head()", "df.describe()", "df.drop()", "df.rename()"],
        correctIndex: 1,
        explanation:
          "df.describe() cepat memberi gambaran sebaran, median, dan potensi outlier pada tahap EDA.",
      },
    ],
  },
  excel: {
    skillId: "excel",
    skillName: "Microsoft Excel",
    questions: [
      {
        id: "excel-1",
        prompt:
          "Fitur Excel mana yang paling cepat untuk merangkum dan mengelompokkan ribuan baris penjualan per wilayah?",
        options: ["Format Painter", "PivotTable", "Spell Check", "WordArt"],
        correctIndex: 1,
        explanation:
          "PivotTable memungkinkan agregasi, pengelompokan, dan filter ribuan baris secara dinamis tanpa rumus panjang.",
      },
      {
        id: "excel-2",
        prompt:
          "Fungsi mana yang menjumlahkan nilai dengan satu syarat tertentu (misalnya hanya kategori 'Remote')?",
        options: ["SUMIF", "COUNT", "CONCAT", "PROPER"],
        correctIndex: 0,
        explanation:
          "SUMIF menjumlahkan sel hanya pada baris yang memenuhi kriteria yang ditentukan.",
      },
      {
        id: "excel-3",
        prompt:
          "Apa keunggulan XLOOKUP dibanding VLOOKUP?",
        options: [
          "Hanya bisa mencari ke kanan",
          "Bisa mencari ke kiri atau kanan serta lebih tahan terhadap perubahan urutan kolom",
          "Tidak membutuhkan nilai kunci",
          "Hanya tersedia untuk teks pendek",
        ],
        correctIndex: 1,
        explanation:
          "XLOOKUP tidak bergantung pada nomor indeks kolom dan mendukung pencarian dua arah serta nilai default jika tidak ketemu.",
      },
    ],
  },
  statistics: {
    skillId: "statistics",
    skillName: "Statistika Dasar",
    questions: [
      {
        id: "stat-1",
        prompt:
          "Ukuran pusat mana yang lebih tahan terhadap nilai ekstrem (outlier), misalnya saat mengukur data gaji?",
        options: ["Mean (rata-rata)", "Median (nilai tengah)", "Range", "Maximum"],
        correctIndex: 1,
        explanation:
          "Median tidak mudah tertarik naik atau turun oleh segelintir angka yang sangat tinggi atau sangat rendah.",
      },
      {
        id: "stat-2",
        prompt:
          "Korelasi kuat antara dua variabel berarti apa?",
        options: [
          "Variabel pertama pasti menyebabkan variabel kedua",
          "Keduanya cenderung bergerak bersama, namun belum tentu ada sebab-akibat",
          "Datanya pasti bebas dari kesalahan",
          "Nilainya selalu sama persis",
        ],
        correctIndex: 1,
        explanation:
          "Korelasi tidak otomatis berarti kausalitas; selalu cek faktor perancu atau lakukan eksperimen terkontrol.",
      },
      {
        id: "stat-3",
        prompt:
          "Mengapa sampel kecil (misalnya 3 lowongan) perlu diberi peringatan saat membaca persentase?",
        options: [
          "Persentasenya tidak bisa dihitung",
          "Satu perubahan kecil bisa mengubah persentase secara drastis sehingga kurang mewakili populasi",
          "Karena komputer selalu salah membagi angka kecil",
          "Tidak perlu peringatan karena 3 sudah cukup",
        ],
        correctIndex: 1,
        explanation:
          "Pada sampel sangat kecil, variansi tinggi membuat kesimpulan mudah bias.",
      },
    ],
  },
  figma: {
    skillId: "figma",
    skillName: "Figma",
    questions: [
      {
        id: "figma-1",
        prompt:
          "Fitur Figma mana yang membuat tombol otomatis menyesuaikan lebar saat teks di dalamnya berubah?",
        options: ["Drop Shadow", "Auto Layout", "Eyedropper", "Flatten"],
        correctIndex: 1,
        explanation:
          "Auto Layout mengatur padding, jarak antar elemen, dan responsivitas komponen secara otomatis.",
      },
      {
        id: "figma-2",
        prompt:
          "Mengapa tim desain memakai Components & Variants di Figma?",
        options: [
          "Supaya ukuran file selalu besar",
          "Untuk menjaga konsistensi UI dan memperbarui banyak halaman dari satu sumber utama",
          "Agar gambar otomatis jadi PDF",
          "Menggantikan kebutuhan prototyping",
        ],
        correctIndex: 1,
        explanation:
          "Perubahan pada komponen utama langsung tercermin pada seluruh instance yang terhubung.",
      },
      {
        id: "figma-3",
        prompt:
          "Apa fungsi utama Variables / Styles warna pada design system?",
        options: [
          "Menyimpan token warna konsisten (termasuk mode terang/gelap) agar mudah diubah massal",
          "Mengacak warna setiap frame",
          "Menghapus border gambar",
          "Mengirim email ke developer",
        ],
        correctIndex: 0,
        explanation:
          "Token warna mempermudah kolaborasi desain ke kode (handoff) dan menjaga kontras tetap terkendali.",
      },
    ],
  },
  "user-research": {
    skillId: "user-research",
    skillName: "User Research",
    questions: [
      {
        id: "ur-1",
        prompt:
          "Manakah contoh pertanyaan wawancara pengguna yang TIDAK mengarahkan jawaban?",
        options: [
          "Menurutmu fitur ini sudah sangat membantu, kan?",
          "Ceritakan terakhir kali kamu kesulitan melamar pekerjaan secara online.",
          "Pasti kamu benci mengisi form panjang, ya?",
          "Maukah kamu membayar untuk fitur keren ini?",
        ],
        correctIndex: 1,
        explanation:
          "Pertanyaan terbuka berbasis pengalaman nyata menghindari bias jawaban yang terlalu positif atau diarahkan.",
      },
      {
        id: "ur-2",
        prompt:
          "Kapan waktu terbaik melakukan usability testing pada alur aplikasi baru?",
        options: [
          "Hanya setelah satu tahun aplikasi rilis",
          "Sedini mungkin dengan prototipe sebelum semua fitur selesai dikode",
          "Tidak perlu kalau tim desain sudah yakin",
          "Saat pengguna mengajukan komplain hukum",
        ],
        correctIndex: 1,
        explanation:
          "Menguji prototipe sejak awal jauh lebih murah dibanding memperbaiki kesalahan alur setelah development selesai.",
      },
      {
        id: "ur-3",
        prompt:
          "Perbedaan utama riset kualitatif dan kuantitatif adalah?",
        options: [
          "Kualitatif menggali alasan dan konteks mendalam, kuantitatif mengukur skala dan pola angka",
          "Kuantitatif tidak boleh memakai survei",
          "Kualitatif hanya untuk aplikasi game",
          "Tidak ada perbedaan sama sekali",
        ],
        correctIndex: 0,
        explanation:
          "Menggabungkan keduanya memberi gambaran lengkap: apa yang terjadi (angka) dan mengapa terjadi (perilaku).",
      },
    ],
  },
  "manual-testing": {
    skillId: "manual-testing",
    skillName: "Manual Testing & Test Case",
    questions: [
      {
        id: "qa-1",
        prompt:
          "Bagian penting mana yang wajib ada agar test case bisa dijalankan ulang oleh QA lain?",
        options: [
          "Warna tema editor",
          "Langkah pengujian (steps), data uji, dan hasil yang diharapkan (expected result)",
          "Jam makan siang tim",
          "Jumlah commit Git",
        ],
        correctIndex: 1,
        explanation:
          "Steps dan expected result memastikan pengujian bersifat objektif dan dapat direproduksi.",
      },
      {
        id: "qa-2",
        prompt:
          "Saat input form menerima angka 1 sampai 100, nilai mana yang termasuk pengujian Boundary Value?",
        options: ["25 dan 50", "0, 1, 100, dan 101", "Hanya 50", "17 dan 63"],
        correctIndex: 1,
        explanation:
          "Bug validasi paling sering muncul tepat di batas bawah, batas atas, dan sedikit di luar batas.",
      },
      {
        id: "qa-3",
        prompt:
          "Apa tujuan regression testing setelah bug diperbaiki?",
        options: [
          "Menambah fitur baru secara diam-diam",
          "Memastikan perubahan terbaru tidak merusak fitur lama yang sebelumnya berjalan baik",
          "Menghapus semua test case lama",
          "Mengganti server produksi",
        ],
        correctIndex: 1,
        explanation:
          "Regression testing melindungi stabilitas alur utama setiap kali ada perubahan kode.",
      },
    ],
  },
  "agile-scrum": {
    skillId: "agile-scrum",
    skillName: "Agile & Scrum",
    questions: [
      {
        id: "scrum-1",
        prompt:
          "Apa fokus utama pertemuan Daily Scrum (stand-up singkat)?",
        options: [
          "Evaluasi gaji tahunan",
          "Menyelaraskan progres menuju sprint goal dan mengangkat hambatan (blocker)",
          "Menulis dokumen kontrak klien",
          "Mempresentasikan produk ke publik",
        ],
        correctIndex: 1,
        explanation:
          "Daily Scrum berlangsung singkat agar tim tetap sinkron dan segera menyelesaikan hambatan kerja.",
      },
      {
        id: "scrum-2",
        prompt:
          "Siapa yang paling bertanggung jawab mengurutkan prioritas Product Backlog?",
        options: [
          "Database Administrator",
          "Product Owner",
          "Server Provider",
          "Desainer Logo",
        ],
        correctIndex: 1,
        explanation:
          "Product Owner memaksimalkan nilai produk dengan menjaga kejelasan dan urutan prioritas backlog.",
      },
      {
        id: "scrum-3",
        prompt: "Apa tujuan utama Sprint Retrospective?",
        options: [
          "Mencari siapa yang salah saat ada bug",
          "Meninjau cara kerja tim dan menyepakati perbaikan kecil untuk sprint berikutnya",
          "Menambah fitur di tengah sprint yang sudah ditutup",
          "Menghitung biaya iklan",
        ],
        correctIndex: 1,
        explanation:
          "Retrospective mendorong perbaikan proses berkelanjutan dalam suasana yang konstruktif.",
      },
    ],
  },
  "kpi-metrics": {
    skillId: "kpi-metrics",
    skillName: "Product Metrics & OKR",
    questions: [
      {
        id: "kpi-1",
        prompt:
          "Manakah yang lebih tepat disebut Outcome (hasil dampak) dibanding Output (aktivitas)?",
        options: [
          "Merilis 12 fitur baru dalam sebulan",
          "Meningkatkan rasio pengguna baru yang menyelesaikan analisis pertama sebesar 20%",
          "Menulis 40 halaman spesifikasi produk",
          "Mengadakan 10 rapat sprint",
        ],
        correctIndex: 1,
        explanation:
          "Outcome mengukur perubahan perilaku atau nilai nyata bagi pengguna, bukan sekadar banyaknya pekerjaan yang dirilis.",
      },
      {
        id: "kpi-2",
        prompt:
          "Dalam kerangka OKR, apa peran Key Results?",
        options: [
          "Daftar tugas harian tanpa target",
          "Indikator terukur yang menunjukkan apakah Objective berhasil dicapai",
          "Judul slogan perusahaan",
          "Catatan cuti tim",
        ],
        correctIndex: 1,
        explanation:
          "Objective adalah tujuan yang inspiratif, sementara Key Results adalah ukuran konkret kemajuannya.",
      },
      {
        id: "kpi-3",
        prompt:
          "Mengapa Product Manager perlu berhati-hati terhadap vanity metrics (seperti total tampilan halaman mentah)?",
        options: [
          "Karena angkanya tidak bisa dimasukkan ke spreadsheet",
          "Karena terlihat bagus namun belum tentu mencerminkan manfaat nyata atau retensi pengguna",
          "Karena selalu bernilai negatif",
          "Karena hanya dipakai tim keamanan",
        ],
        correctIndex: 1,
        explanation:
          "Metrik yang bisa ditindaklanjuti (activation, retention, conversion) membantu mengambil keputusan produk lebih tajam.",
      },
    ],
  },
  postgresql: {
    skillId: "postgresql",
    skillName: "PostgreSQL",
    questions: [
      {
        id: "pg-1",
        prompt:
          "Tipe data PostgreSQL mana yang paling efisien untuk menyimpan dan mengindeks dokumen JSON yang sering di-query?",
        options: ["TEXT", "JSON", "JSONB", "BYTEA"],
        correctIndex: 2,
        explanation:
          "JSONB menyimpan data dalam format biner terurai sehingga mendukung indeks GIN dan query key/value jauh lebih cepat daripada JSON biasa.",
      },
      {
        id: "pg-2",
        prompt:
          "Perintah mana yang menampilkan rencana eksekusi beserta waktu nyata query untuk mencari bottleneck?",
        options: ["DESCRIBE TABLE", "EXPLAIN ANALYZE", "SHOW PLAN", "VACUUM FULL"],
        correctIndex: 1,
        explanation:
          "EXPLAIN ANALYZE benar-benar menjalankan query dan menampilkan waktu eksekusi aktual serta penggunaan indeks.",
      },
      {
        id: "pg-3",
        prompt:
          "Apa kegunaan constraint UNIQUE pada kombinasi kolom (user_id, skill_id)?",
        options: [
          "Mempercepat pengurutan abjad",
          "Mencegah duplikasi baris dengan pasangan user dan skill yang sama",
          "Mengenkripsi isi kolom otomatis",
          "Menghapus baris lama setiap hari",
        ],
        correctIndex: 1,
        explanation:
          "Composite UNIQUE constraint menjaga integritas data agar satu pengguna tidak memiliki dua entri ganda untuk skill yang sama.",
      },
    ],
  },
  nodejs: {
    skillId: "nodejs",
    skillName: "Node.js",
    questions: [
      {
        id: "node-1",
        prompt:
          "Mengapa operasi berat CPU sinkron (misalnya loop jutaan iterasi) berbahaya di main thread Node.js?",
        options: [
          "Karena Node.js tidak mendukung angka besar",
          "Karena memblokir Event Loop sehingga semua request lain ikut tertahan",
          "Karena otomatis menghapus node_modules",
          "Karena hanya bisa berjalan di browser",
        ],
        correctIndex: 1,
        explanation:
          "Node.js berjalan di single-threaded Event Loop; tugas CPU sinkron yang lama akan menunda penanganan request I/O lainnya.",
      },
      {
        id: "node-2",
        prompt:
          "Di mana variabel rahasia seperti API key atau string koneksi database sebaiknya disimpan di aplikasi Node.js?",
        options: [
          "Ditulis langsung di kode lalu di-commit ke Git",
          "Di environment variables (.env lokal yang masuk .gitignore)",
          "Di folder public agar mudah diakses",
          "Di dalam package.json",
        ],
        correctIndex: 1,
        explanation:
          "Menyimpan kredensial di environment variables yang di-gitignore mencegah kebocoran rahasia ke repositori kode.",
      },
      {
        id: "node-3",
        prompt:
          "Fungsi mana yang menjalankan beberapa Promise secara paralel dan menunggu semuanya selesai?",
        options: [
          "Promise.resolve()",
          "Promise.all()",
          "setTimeout()",
          "JSON.parse()",
        ],
        correctIndex: 1,
        explanation:
          "Promise.all() mengeksekusi operasi asinkron independen secara bersamaan dan mengembalikan hasil array saat semuanya selesai.",
      },
    ],
  },
  pandas: {
    skillId: "pandas",
    skillName: "Pandas",
    questions: [
      {
        id: "pd-1",
        prompt:
          "Method Pandas mana yang paling umum dipakai untuk menghapus baris yang memiliki nilai kosong (NaN) pada kolom tertentu?",
        options: ["df.dropna(subset=[...])", "df.sort_values()", "df.head()", "df.describe()"],
        correctIndex: 0,
        explanation:
          "dropna(subset=[...]) membuang baris yang bernilai NaN hanya pada kolom target tanpa menghapus baris yang kolom lainya kosong.",
      },
      {
        id: "pd-2",
        prompt:
          "Apa perbedaan utama antara df.loc dan df.iloc?",
        options: [
          "loc memilih berdasarkan label indeks/nama kolom, sedangkan iloc berdasarkan posisi integer",
          "loc hanya untuk angka, iloc hanya untuk teks",
          "iloc mengubah file CSV asli secara permanen",
          "Keduanya identik tanpa perbedaan",
        ],
        correctIndex: 0,
        explanation:
          "loc berbasis label (label-based indexing), sementara iloc berbasis posisi urutan angka 0, 1, 2 (integer-position indexing).",
      },
      {
        id: "pd-3",
        prompt:
          "Kombinasi method mana yang dipakai untuk menghitung total penjualan per kategori produk?",
        options: [
          "df.groupby('kategori')['penjualan'].sum()",
          "df.merge('kategori')",
          "df.rename('penjualan')",
          "df.isna().head()",
        ],
        correctIndex: 0,
        explanation:
          "groupby() mengelompokkan baris berdasarkan nilai kategori lalu sum() menjumlahkan kolom penjualan tiap kelompok.",
      },
    ],
  },
  "data-cleaning": {
    skillId: "data-cleaning",
    skillName: "Data Cleaning",
    questions: [
      {
        id: "dc-1",
        prompt:
          "Mengapa deduplikasi data lowongan kerja penting sebelum menghitung persentase permintaan skill?",
        options: [
          "Agar ukuran font grafik lebih besar",
          "Agar satu lowongan yang diposting berulang tidak menggelembungkan persentase skill tertentu",
          "Agar semua angka menjadi bulat 100%",
          "Karena database menolak teks huruf besar",
        ],
        correctIndex: 1,
        explanation:
          "Data duplikat membuat frekuensi skill dan proporsi pasar bias terhadap iklan yang di-repost berulang kali.",
      },
      {
        id: "dc-2",
        prompt:
          "Jika kolom tanggal berisi campuran format '2026-01-05' dan '05/01/2026', langkah pembersihan apa yang tepat?",
        options: [
          "Biarkan saja sebagai teks acak",
          "Standarkan seluruh nilai ke satu format tanggal konsisten (misalnya ISO YYYY-MM-DD)",
          "Hapus seluruh kolom tanggal",
          "Ubah semua tanggal menjadi hari ini",
        ],
        correctIndex: 1,
        explanation:
          "Standardisasi ke format ISO memastikan pengurutan waktu dan agregasi bulanan berjalan akurat.",
      },
      {
        id: "dc-3",
        prompt:
          "Saat menemukan outlier ekstrem pada data gaji (misalnya salah ketik tambah 3 nol), langkah pertama yang benar adalah?",
        options: [
          "Langsung menggantinya dengan angka 0",
          "Memverifikasi apakah itu error input atau nilai nyata sebelum memutuskan koreksi/pengecualian",
          "Menghapus seluruh dataset",
          "Menggandakan baris tersebut",
        ],
        correctIndex: 1,
        explanation:
          "Investigasi sumber outlier mencegah kita membuang data valid sekaligus melindungi rata-rata dari kesalahan ketik.",
      },
    ],
  },
  "data-visualization": {
    skillId: "data-visualization",
    skillName: "Visualisasi Data",
    questions: [
      {
        id: "dv-1",
        prompt:
          "Jenis grafik mana yang paling efektif untuk membandingkan peringkat 10 skill paling dicari dengan label panjang?",
        options: [
          "Horizontal bar chart",
          "Pie chart 10 irisan",
          "Radar chart",
          "Scatter plot acak",
        ],
        correctIndex: 0,
        explanation:
          "Horizontal bar chart mudah dibaca dari atas ke bawah, menjaga label teks tetap lurus, dan memudahkan perbandingan panjang batang.",
      },
      {
        id: "dv-2",
        prompt:
          "Apa risiko memotong sumbu Y bar chart mulai dari 80% (bukan 0%)?",
        options: [
          "Grafik tidak bisa dicetak",
          "Selisih kecil tampak jauh lebih ekstrem secara visual sehingga menyesatkan pembaca",
          "Warna grafik menjadi abu-abu",
          "Angka persentase berubah menjadi negatif",
        ],
        correctIndex: 1,
        explanation:
          "Bar chart mengandalkan perbandingan panjang batang dari nol; memotong baseline 0 mendistorsi proporsi sebenarnya.",
      },
      {
        id: "dv-3",
        prompt:
          "Kapan line chart lebih tepat daripada bar chart?",
        options: [
          "Saat membandingkan nama kota tanpa urutan waktu",
          "Saat menunjukkan perubahan tren metrik dari waktu ke waktu secara berkesinambungan",
          "Saat hanya memiliki 2 kategori statis",
          "Saat menampilkan daftar tautan teks",
        ],
        correctIndex: 1,
        explanation:
          "Garis menyambung secara alami menonjolkan arah naik-turun tren sepanjang rentang waktu.",
      },
    ],
  },
  tailwind: {
    skillId: "tailwind",
    skillName: "Tailwind CSS",
    questions: [
      {
        id: "tw-1",
        prompt:
          "Pada pendekatan mobile-first Tailwind CSS, apa arti class 'grid-cols-1 lg:grid-cols-3'?",
        options: [
          "3 kolom di HP dan 1 kolom di desktop",
          "1 kolom secara default (termasuk HP), lalu berubah menjadi 3 kolom mulai breakpoint lg ke atas",
          "Selalu 4 kolom di semua layar",
          "Menyembunyikan grid di layar besar",
        ],
        correctIndex: 1,
        explanation:
          "Utility tanpa prefix berlaku untuk semua ukuran layar mulai mobile, sementara prefix lg: aktif pada lebar layar besar ke atas.",
      },
      {
        id: "tw-2",
        prompt:
          "Utility mana yang paling tepat untuk memberi jarak merata antar elemen di dalam flex/grid container tanpa margin manual tiap anak?",
        options: ["gap-4", "z-40", "opacity-50", "truncate"],
        correctIndex: 0,
        explanation:
          "gap-* mengatur jarak antar item flex/grid secara konsisten tanpa meninggalkan margin berlebih di tepi container.",
      },
      {
        id: "tw-3",
        prompt:
          "State variant mana yang menampilkan garis fokus hanya saat pengguna bernavigasi memakai keyboard (bukan klik mouse biasa)?",
        options: ["hover:", "focus-visible:", "active:", "first:"],
        correctIndex: 1,
        explanation:
          "focus-visible: menjaga aksesibilitas keyboard tetap jelas tanpa memunculkan ring fokus mengganggu saat klik mouse.",
      },
    ],
  },
  wireframing: {
    skillId: "wireframing",
    skillName: "Wireframing",
    questions: [
      {
        id: "wf-1",
        prompt:
          "Apa tujuan utama membuat low-fidelity wireframe sebelum mendesain warna dan tipografi detail?",
        options: [
          "Memilih kombinasi gradien paling mencolok",
          "Memvalidasi alur pengguna, struktur informasi, dan tata letak dengan cepat dan murah",
          "Menulis kode backend API",
          "Menggantikan pengujian usability",
        ],
        correctIndex: 1,
        explanation:
          "Low-fidelity wireframe memungkinkan iterasi struktur dan alur layar secara cepat sebelum menghabiskan waktu di detail visual.",
      },
      {
        id: "wf-2",
        prompt:
          "Mengapa wireframe sebaiknya memakai teks contoh realistis daripada 'Lorem ipsum' untuk label tombol dan heading utama?",
        options: [
          "Agar panjang teks dan kejelasan alur navigasi bisa diuji sejak awal",
          "Karena Figma menolak teks Latin",
          "Agar file desain berukuran lebih kecil",
          "Karena tidak boleh ada teks sama sekali di wireframe",
        ],
        correctIndex: 0,
        explanation:
          "Copy realistis langsung mengungkap label yang membingungkan atau teks yang terlalu panjang untuk tata letak layar.",
      },
      {
        id: "wf-3",
        prompt:
          "Apa yang perlu dipetakan selain kondisi normal (happy path) pada wireframe alur aplikasi?",
        options: [
          "Hanya halaman login saja",
          "Empty state, loading state, dan error state saat data kosong atau gagal dimuat",
          "Kode warna hex tiap ikon",
          "Nama server database",
        ],
        correctIndex: 1,
        explanation:
          "Memetakan kondisi kosong, memuat, dan error mencegah kebuntuan UX saat aplikasi dipakai pada skenario nyata.",
      },
    ],
  },
  "api-testing": {
    skillId: "api-testing",
    skillName: "API Testing",
    questions: [
      {
        id: "api-test-1",
        prompt:
          "Saat menguji endpoint yang mewajibkan login tanpa menyertakan token autentikasi, status HTTP mana yang seharusnya dikembalikan?",
        options: ["200 OK", "401 Unauthorized", "204 No Content", "301 Moved Permanently"],
        correctIndex: 1,
        explanation:
          "401 Unauthorized menandakan request ditolak karena kredensial autentikasi tidak ada atau tidak valid.",
      },
      {
        id: "api-test-2",
        prompt:
          "Selain memeriksa status code 200, hal apa lagi yang wajib diverifikasi pada respons API?",
        options: [
          "Warna latar Postman",
          "Struktur skema JSON, tipe data field, dan nilai bisnis yang diharapkan",
          "Kecepatan ketik tester",
          "Jumlah tab browser yang terbuka",
        ],
        correctIndex: 1,
        explanation:
          "Endpoint bisa mengembalikan 200 dengan payload rusak atau field hilang; verifikasi kontrak respons memastikan integrasi tetap aman.",
      },
      {
        id: "api-test-3",
        prompt:
          "Apa yang dimaksud dengan negative test case pada API testing?",
        options: [
          "Menguji dengan input tidak valid, field wajib kosong, atau ukuran file melebihi batas untuk memastikan server menolak dengan aman",
          "Menguji endpoint pada malam hari",
          "Menghapus seluruh unit test",
          "Hanya mengirim angka negatif pada semua parameter",
        ],
        correctIndex: 0,
        explanation:
          "Negative testing memastikan API menangani input salah dengan kode 4xx yang jelas, bukan crash 500 atau menyimpan data korup.",
      },
    ],
  },
};

export function getQuizForSkill(skillId: string): SkillQuiz | null {
  return SKILL_QUIZZES[skillId] ?? null;
}
