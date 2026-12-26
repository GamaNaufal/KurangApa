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
        options: [
          "INNER JOIN",
          "LEFT JOIN",
          "CROSS JOIN",
          "SELF JOIN",
        ],
        correctIndex: 1,
        explanation:
          "LEFT JOIN mempertahankan seluruh baris dari tabel kiri (pelanggan) dan mengisi NULL bila tidak ada pasangan transaksi.",
      },
      {
        id: "sql-3",
        prompt:
          "Fungsi mana yang menghitung jumlah nilai unik di kolom email?",
        options: [
          "COUNT(DISTINCT email)",
          "SUM(DISTINCT email)",
          "COUNT(email)",
          "UNIQUE(email)",
        ],
        correctIndex: 0,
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
        options: [
          "git push",
          "git init",
          "git clone",
          "git merge",
        ],
        correctIndex: 3,
        explanation:
          "git merge menyatukan riwayat perubahan dari branch target ke branch saat ini.",
      },
      {
        id: "git-2",
        prompt:
          "Kapan sebaiknya kamu membuat branch baru di repositori tim?",
        options: [
          "Hanya setelah proyek selesai dirilis",
          "Setiap kali mengganti nama variabel",
          "Saat mengerjakan fitur atau perbaikan bug terpisah",
          "Tidak pernah, langsung commit ke main",
        ],
        correctIndex: 2,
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
        options: [
          "201 Created",
          "200 OK",
          "204 No Content",
          "302 Found",
        ],
        correctIndex: 0,
        explanation:
          "201 Created menandakan resource baru berhasil dibuat di server.",
      },
      {
        id: "rest-2",
        prompt:
          "HTTP method mana yang umumnya bersifat idempoten untuk mengganti seluruh resource yang sudah ada?",
        options: [
          "POST",
          "TRACE",
          "CONNECT",
          "PUT",
        ],
        correctIndex: 3,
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
        options: [
          "true",
          "false",
          "undefined",
          "NaN",
        ],
        correctIndex: 1,
        explanation:
          "Operator === membandingkan nilai sekaligus tipe data, jadi string \"5\" berbeda dengan number 5.",
      },
      {
        id: "js-2",
        prompt:
          "Method array mana yang membuat array baru berisi elemen hasil transformasi setiap item?",
        options: [
          "map()",
          "forEach()",
          "push()",
          "splice()",
        ],
        correctIndex: 0,
        explanation:
          "map() mengembalikan array baru dengan panjang sama tanpa mengubah array asli.",
      },
      {
        id: "js-3",
        prompt:
          "Keyword mana yang dipakai di dalam fungsi async untuk menunggu hasil sebuah Promise?",
        options: [
          "defer",
          "wait",
          "yield",
          "await",
        ],
        correctIndex: 3,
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
          "Agar komponen otomatis tersimpan di localStorage",
          "Agar React dapat melacak item mana yang berubah, ditambah, atau dihapus",
          "Supaya TypeScript tidak menandai error tipe string",
        ],
        correctIndex: 2,
        explanation:
          "key yang stabil membantu proses rekonsiliasi React tetap akurat dan efisien.",
      },
      {
        id: "react-2",
        prompt:
          "Hook mana yang tepat untuk menyimpan nilai state lokal interaktif di komponen fungsi?",
        options: [
          "useMemo",
          "useState",
          "useId",
          "useRef",
        ],
        correctIndex: 1,
        explanation:
          "useState memicu render ulang saat nilainya diperbarui melalui setter.",
      },
      {
        id: "react-3",
        prompt:
          "Bagaimana cara benar memperbarui array di state React agar perubahan terdeteksi?",
        options: [
          "Membuat array baru seperti setItems([...items, baru])",
          "Memodifikasi array lama dengan items.push(baru)",
          "Menghapus DOM lalu reload halaman",
          "Mengubah variabel global di luar komponen",
        ],
        correctIndex: 0,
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
          "Menghapus kebutuhan validasi database",
          "Mempercepat koneksi internet browser",
          "Membatasi nilai hanya ke pilihan tertentu dan mencegah salah ketik saat compile",
        ],
        correctIndex: 3,
        explanation:
          "Union type menangkap kesalahan nilai ilegal lebih awal sebelum kode dijalankan.",
      },
      {
        id: "ts-2",
        prompt:
          "Kapan sebaiknya memilih tipe `unknown` dibanding `any` untuk input yang belum pasti?",
        options: [
          "Saat ingin mematikan seluruh pengecekan tipe",
          "Hanya untuk angka desimal",
          "Saat ingin memaksa pengecekan tipe sebelum nilai dipakai",
          "Tidak ada bedanya antara keduanya",
        ],
        correctIndex: 2,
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
        options: [
          "<nav>",
          "<span>",
          "<div>",
          "<b>",
        ],
        correctIndex: 0,
        explanation:
          "<nav> memberi makna struktural bagi pembaca layar dan mesin pencari bahwa isinya adalah kumpulan tautan navigasi.",
      },
      {
        id: "html-2",
        prompt:
          "Mengapa atribut `alt` pada gambar informatif penting?",
        options: [
          "Untuk mengatur ukuran border gambar",
          "Mengubah format PNG menjadi JPEG otomatis",
          "Supaya gambar bisa diklik seperti tombol",
          "Memberi deskripsi teks bagi pengguna pembaca layar dan saat gambar gagal dimuat",
        ],
        correctIndex: 3,
        explanation:
          "Atribut alt meningkatkan aksesibilitas dan konteks ketika gambar tidak terlihat.",
      },
      {
        id: "html-3",
        prompt:
          "Bagaimana cara menghubungkan `<label>` dengan `<input>` secara aksesibel?",
        options: [
          "Menaruh warna yang sama",
          "Menggunakan class CSS yang sama",
          "Menyamakan nilai `for` pada label dengan `id` pada input",
          "Menulis komentar HTML di atas input",
        ],
        correctIndex: 2,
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
        options: [
          "display: inline",
          "display: grid",
          "float: left",
          "position: static",
        ],
        correctIndex: 1,
        explanation:
          "CSS Grid dirancang khusus untuk tata letak dua dimensi (baris dan kolom sekaligus).",
      },
      {
        id: "css-2",
        prompt:
          "Apa efek `box-sizing: border-box` pada elemen?",
        options: [
          "Padding dan border ikut dihitung di dalam total width dan height elemen",
          "Menghilangkan seluruh padding",
          "Membuat elemen selalu memenuhi tinggi layar",
          "Menyembunyikan scrollbar horizontal",
        ],
        correctIndex: 0,
        explanation:
          "border-box membuat perhitungan lebar jauh lebih mudah diprediksi dan mencegah overflow tak sengaja.",
      },
      {
        id: "css-3",
        prompt:
          "Di CSS Flexbox, properti mana yang meratakan item di sumbu utama (horizontal pada flex-row)?",
        options: [
          "z-index",
          "align-items",
          "gap-y",
          "justify-content",
        ],
        correctIndex: 3,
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
        options: [
          "list",
          "tuple",
          "dict",
          "set",
        ],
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
        options: [
          "df.describe()",
          "df.head()",
          "df.drop()",
          "df.rename()",
        ],
        correctIndex: 0,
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
        options: [
          "Format Painter",
          "WordArt",
          "Spell Check",
          "PivotTable",
        ],
        correctIndex: 3,
        explanation:
          "PivotTable memungkinkan agregasi, pengelompokan, dan filter ribuan baris secara dinamis tanpa rumus panjang.",
      },
      {
        id: "excel-2",
        prompt:
          "Fungsi mana yang menjumlahkan nilai dengan satu syarat tertentu (misalnya hanya kategori 'Remote')?",
        options: [
          "CONCAT",
          "COUNT",
          "SUMIF",
          "PROPER",
        ],
        correctIndex: 2,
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
        options: [
          "Median (nilai tengah)",
          "Mean (rata-rata)",
          "Range",
          "Maximum",
        ],
        correctIndex: 0,
        explanation:
          "Median tidak mudah tertarik naik atau turun oleh segelintir angka yang sangat tinggi atau sangat rendah.",
      },
      {
        id: "stat-2",
        prompt:
          "Korelasi kuat antara dua variabel berarti apa?",
        options: [
          "Variabel pertama pasti menyebabkan variabel kedua",
          "Nilainya selalu sama persis",
          "Datanya pasti bebas dari kesalahan",
          "Keduanya cenderung bergerak bersama, namun belum tentu ada sebab-akibat",
        ],
        correctIndex: 3,
        explanation:
          "Korelasi tidak otomatis berarti kausalitas; selalu cek faktor perancu atau lakukan eksperimen terkontrol.",
      },
      {
        id: "stat-3",
        prompt:
          "Mengapa sampel kecil (misalnya 3 lowongan) perlu diberi peringatan saat membaca persentase?",
        options: [
          "Persentasenya tidak bisa dihitung",
          "Karena komputer selalu salah membagi angka kecil",
          "Satu perubahan kecil bisa mengubah persentase secara drastis sehingga kurang mewakili populasi",
          "Tidak perlu peringatan karena 3 sudah cukup",
        ],
        correctIndex: 2,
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
        options: [
          "Drop Shadow",
          "Auto Layout",
          "Eyedropper",
          "Flatten",
        ],
        correctIndex: 1,
        explanation:
          "Auto Layout mengatur padding, jarak antar elemen, dan responsivitas komponen secara otomatis.",
      },
      {
        id: "figma-2",
        prompt:
          "Mengapa tim desain memakai Components & Variants di Figma?",
        options: [
          "Untuk menjaga konsistensi UI dan memperbarui banyak halaman dari satu sumber utama",
          "Supaya ukuran file selalu besar",
          "Agar gambar otomatis jadi PDF",
          "Menggantikan kebutuhan prototyping",
        ],
        correctIndex: 0,
        explanation:
          "Perubahan pada komponen utama langsung tercermin pada seluruh instance yang terhubung.",
      },
      {
        id: "figma-3",
        prompt:
          "Apa fungsi utama Variables / Styles warna pada design system?",
        options: [
          "Mengirim email ke developer",
          "Mengacak warna setiap frame",
          "Menghapus border gambar",
          "Menyimpan token warna konsisten (termasuk mode terang/gelap) agar mudah diubah massal",
        ],
        correctIndex: 3,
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
          "Pasti kamu benci mengisi form panjang, ya?",
          "Ceritakan terakhir kali kamu kesulitan melamar pekerjaan secara online.",
          "Maukah kamu membayar untuk fitur keren ini?",
        ],
        correctIndex: 2,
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
          "Jumlah commit Git",
          "Jam makan siang tim",
          "Langkah pengujian (steps), data uji, dan hasil yang diharapkan (expected result)",
        ],
        correctIndex: 3,
        explanation:
          "Steps dan expected result memastikan pengujian bersifat objektif dan dapat direproduksi.",
      },
      {
        id: "qa-2",
        prompt:
          "Saat input form menerima angka 1 sampai 100, nilai mana yang termasuk pengujian Boundary Value?",
        options: [
          "25 dan 50",
          "Hanya 50",
          "0, 1, 100, dan 101",
          "17 dan 63",
        ],
        correctIndex: 2,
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
          "Menyelaraskan progres menuju sprint goal dan mengangkat hambatan (blocker)",
          "Evaluasi gaji tahunan",
          "Menulis dokumen kontrak klien",
          "Mempresentasikan produk ke publik",
        ],
        correctIndex: 0,
        explanation:
          "Daily Scrum berlangsung singkat agar tim tetap sinkron dan segera menyelesaikan hambatan kerja.",
      },
      {
        id: "scrum-2",
        prompt:
          "Siapa yang paling bertanggung jawab mengurutkan prioritas Product Backlog?",
        options: [
          "Database Administrator",
          "Desainer Logo",
          "Server Provider",
          "Product Owner",
        ],
        correctIndex: 3,
        explanation:
          "Product Owner memaksimalkan nilai produk dengan menjaga kejelasan dan urutan prioritas backlog.",
      },
      {
        id: "scrum-3",
        prompt: "Apa tujuan utama Sprint Retrospective?",
        options: [
          "Mencari siapa yang salah saat ada bug",
          "Menambah fitur di tengah sprint yang sudah ditutup",
          "Meninjau cara kerja tim dan menyepakati perbaikan kecil untuk sprint berikutnya",
          "Menghitung biaya iklan",
        ],
        correctIndex: 2,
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
          "Indikator terukur yang menunjukkan apakah Objective berhasil dicapai",
          "Daftar tugas harian tanpa target",
          "Judul slogan perusahaan",
          "Catatan cuti tim",
        ],
        correctIndex: 0,
        explanation:
          "Objective adalah tujuan yang inspiratif, sementara Key Results adalah ukuran konkret kemajuannya.",
      },
      {
        id: "kpi-3",
        prompt:
          "Mengapa Product Manager perlu berhati-hati terhadap vanity metrics (seperti total tampilan halaman mentah)?",
        options: [
          "Karena angkanya tidak bisa dimasukkan ke spreadsheet",
          "Karena hanya dipakai tim keamanan",
          "Karena selalu bernilai negatif",
          "Karena terlihat bagus namun belum tentu mencerminkan manfaat nyata atau retensi pengguna",
        ],
        correctIndex: 3,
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
        options: [
          "TEXT",
          "JSON",
          "JSONB",
          "BYTEA",
        ],
        correctIndex: 2,
        explanation:
          "JSONB menyimpan data dalam format biner terurai sehingga mendukung indeks GIN dan query key/value jauh lebih cepat daripada JSON biasa.",
      },
      {
        id: "pg-2",
        prompt:
          "Perintah mana yang menampilkan rencana eksekusi beserta waktu nyata query untuk mencari bottleneck?",
        options: [
          "DESCRIBE TABLE",
          "EXPLAIN ANALYZE",
          "SHOW PLAN",
          "VACUUM FULL",
        ],
        correctIndex: 1,
        explanation:
          "EXPLAIN ANALYZE benar-benar menjalankan query dan menampilkan waktu eksekusi aktual serta penggunaan indeks.",
      },
      {
        id: "pg-3",
        prompt:
          "Apa kegunaan constraint UNIQUE pada kombinasi kolom (user_id, skill_id)?",
        options: [
          "Mencegah duplikasi baris dengan pasangan user dan skill yang sama",
          "Mempercepat pengurutan abjad",
          "Mengenkripsi isi kolom otomatis",
          "Menghapus baris lama setiap hari",
        ],
        correctIndex: 0,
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
          "Karena hanya bisa berjalan di browser",
          "Karena otomatis menghapus node_modules",
          "Karena memblokir Event Loop sehingga semua request lain ikut tertahan",
        ],
        correctIndex: 3,
        explanation:
          "Node.js berjalan di single-threaded Event Loop; tugas CPU sinkron yang lama akan menunda penanganan request I/O lainnya.",
      },
      {
        id: "node-2",
        prompt:
          "Di mana variabel rahasia seperti API key atau string koneksi database sebaiknya disimpan di aplikasi Node.js?",
        options: [
          "Ditulis langsung di kode lalu di-commit ke Git",
          "Di folder public agar mudah diakses",
          "Di environment variables (.env lokal yang masuk .gitignore)",
          "Di dalam package.json",
        ],
        correctIndex: 2,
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
        options: [
          "df.dropna(subset=[...])",
          "df.sort_values()",
          "df.head()",
          "df.describe()",
        ],
        correctIndex: 0,
        explanation:
          "dropna(subset=[...]) membuang baris yang bernilai NaN hanya pada kolom target tanpa menghapus baris yang kolom lainya kosong.",
      },
      {
        id: "pd-2",
        prompt:
          "Apa perbedaan utama antara df.loc dan df.iloc?",
        options: [
          "Keduanya identik tanpa perbedaan",
          "loc hanya untuk angka, iloc hanya untuk teks",
          "iloc mengubah file CSV asli secara permanen",
          "loc memilih berdasarkan label indeks/nama kolom, sedangkan iloc berdasarkan posisi integer",
        ],
        correctIndex: 3,
        explanation:
          "loc berbasis label (label-based indexing), sementara iloc berbasis posisi urutan angka 0, 1, 2 (integer-position indexing).",
      },
      {
        id: "pd-3",
        prompt:
          "Kombinasi method mana yang dipakai untuk menghitung total penjualan per kategori produk?",
        options: [
          "df.rename('penjualan')",
          "df.merge('kategori')",
          "df.groupby('kategori')['penjualan'].sum()",
          "df.isna().head()",
        ],
        correctIndex: 2,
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
          "Standarkan seluruh nilai ke satu format tanggal konsisten (misalnya ISO YYYY-MM-DD)",
          "Biarkan saja sebagai teks acak",
          "Hapus seluruh kolom tanggal",
          "Ubah semua tanggal menjadi hari ini",
        ],
        correctIndex: 0,
        explanation:
          "Standardisasi ke format ISO memastikan pengurutan waktu dan agregasi bulanan berjalan akurat.",
      },
      {
        id: "dc-3",
        prompt:
          "Saat menemukan outlier ekstrem pada data gaji (misalnya salah ketik tambah 3 nol), langkah pertama yang benar adalah?",
        options: [
          "Langsung menggantinya dengan angka 0",
          "Menggandakan baris tersebut",
          "Menghapus seluruh dataset",
          "Memverifikasi apakah itu error input atau nilai nyata sebelum memutuskan koreksi/pengecualian",
        ],
        correctIndex: 3,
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
          "Radar chart",
          "Pie chart 10 irisan",
          "Horizontal bar chart",
          "Scatter plot acak",
        ],
        correctIndex: 2,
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
          "Saat menunjukkan perubahan tren metrik dari waktu ke waktu secara berkesinambungan",
          "Saat membandingkan nama kota tanpa urutan waktu",
          "Saat hanya memiliki 2 kategori statis",
          "Saat menampilkan daftar tautan teks",
        ],
        correctIndex: 0,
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
          "Menyembunyikan grid di layar besar",
          "Selalu 4 kolom di semua layar",
          "1 kolom secara default (termasuk HP), lalu berubah menjadi 3 kolom mulai breakpoint lg ke atas",
        ],
        correctIndex: 3,
        explanation:
          "Utility tanpa prefix berlaku untuk semua ukuran layar mulai mobile, sementara prefix lg: aktif pada lebar layar besar ke atas.",
      },
      {
        id: "tw-2",
        prompt:
          "Utility mana yang paling tepat untuk memberi jarak merata antar elemen di dalam flex/grid container tanpa margin manual tiap anak?",
        options: [
          "opacity-50",
          "z-40",
          "gap-4",
          "truncate",
        ],
        correctIndex: 2,
        explanation:
          "gap-* mengatur jarak antar item flex/grid secara konsisten tanpa meninggalkan margin berlebih di tepi container.",
      },
      {
        id: "tw-3",
        prompt:
          "State variant mana yang menampilkan garis fokus hanya saat pengguna bernavigasi memakai keyboard (bukan klik mouse biasa)?",
        options: [
          "hover:",
          "focus-visible:",
          "active:",
          "first:",
        ],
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
          "Memvalidasi alur pengguna, struktur informasi, dan tata letak dengan cepat dan murah",
          "Memilih kombinasi gradien paling mencolok",
          "Menulis kode backend API",
          "Menggantikan pengujian usability",
        ],
        correctIndex: 0,
        explanation:
          "Low-fidelity wireframe memungkinkan iterasi struktur dan alur layar secara cepat sebelum menghabiskan waktu di detail visual.",
      },
      {
        id: "wf-2",
        prompt:
          "Mengapa wireframe sebaiknya memakai teks contoh realistis daripada 'Lorem ipsum' untuk label tombol dan heading utama?",
        options: [
          "Karena tidak boleh ada teks sama sekali di wireframe",
          "Karena Figma menolak teks Latin",
          "Agar file desain berukuran lebih kecil",
          "Agar panjang teks dan kejelasan alur navigasi bisa diuji sejak awal",
        ],
        correctIndex: 3,
        explanation:
          "Copy realistis langsung mengungkap label yang membingungkan atau teks yang terlalu panjang untuk tata letak layar.",
      },
      {
        id: "wf-3",
        prompt:
          "Apa yang perlu dipetakan selain kondisi normal (happy path) pada wireframe alur aplikasi?",
        options: [
          "Hanya halaman login saja",
          "Kode warna hex tiap ikon",
          "Empty state, loading state, dan error state saat data kosong atau gagal dimuat",
          "Nama server database",
        ],
        correctIndex: 2,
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
        options: [
          "200 OK",
          "401 Unauthorized",
          "204 No Content",
          "301 Moved Permanently",
        ],
        correctIndex: 1,
        explanation:
          "401 Unauthorized menandakan request ditolak karena kredensial autentikasi tidak ada atau tidak valid.",
      },
      {
        id: "api-test-2",
        prompt:
          "Selain memeriksa status code 200, hal apa lagi yang wajib diverifikasi pada respons API?",
        options: [
          "Struktur skema JSON, tipe data field, dan nilai bisnis yang diharapkan",
          "Warna latar Postman",
          "Kecepatan ketik tester",
          "Jumlah tab browser yang terbuka",
        ],
        correctIndex: 0,
        explanation:
          "Endpoint bisa mengembalikan 200 dengan payload rusak atau field hilang; verifikasi kontrak respons memastikan integrasi tetap aman.",
      },
      {
        id: "api-test-3",
        prompt:
          "Apa yang dimaksud dengan negative test case pada API testing?",
        options: [
          "Hanya mengirim angka negatif pada semua parameter",
          "Menguji endpoint pada malam hari",
          "Menghapus seluruh unit test",
          "Menguji dengan input tidak valid, field wajib kosong, atau ukuran file melebihi batas untuk memastikan server menolak dengan aman",
        ],
        correctIndex: 3,
        explanation:
          "Negative testing memastikan API menangani input salah dengan kode 4xx yang jelas, bukan crash 500 atau menyimpan data korup.",
      },
    ],
  },
  communication: {
    skillId: "communication",
    skillName: "Komunikasi & Presentasi",
    questions: [
      {
        id: "comm-1",
        prompt:
          "Saat mempresentasikan temuan analisis data kepada pimpinan non-teknis, urutan penyampaian mana yang paling efektif?",
        options: [
          "Langsung membacakan seluruh kode SQL baris demi baris",
          "Menampilkan seluruh tabel mentah tanpa grafik",
          "Mulai dari kesimpulan bisnis dan rekomendasi aksi, lalu dukung dengan data ringkas",
          "Menyimpan kesimpulan utama hingga menit terakhir sesi tanya jawab",
        ],
        correctIndex: 2,
        explanation:
          "Pimpinan membutuhkan insight dan dampak bisnis lebih dulu (pyramid principle) sebelum masuk ke detail teknis pendukung.",
      },
      {
        id: "comm-2",
        prompt:
          "Apa tujuan utama menulis ringkasan singkat (tindak lanjut) setelah rapat lintas tim?",
        options: [
          "Menambah jumlah email harian",
          "Menyelaraskan keputusan, penanggung jawab, dan tenggat agar tidak terjadi salah paham",
          "Menggantikan dokumentasi produk sepenuhnya",
          "Menyembunyikan perubahan jadwal",
        ],
        correctIndex: 1,
        explanation:
          "Rekap tertulis memastikan seluruh peserta memiliki pemahaman yang sama tentang keputusan dan action item berikutnya.",
      },
      {
        id: "comm-3",
        prompt:
          "Saat terjadi kendala yang berisiko menunda tenggat proyek, bagaimana cara komunikasi yang paling profesional?",
        options: [
          "Segera laporkan dampak, penyebab singkat, dan opsi solusi atau penyesuaian rencana",
          "Menunggu sampai hari tenggat tiba baru memberi tahu",
          "Menyalahkan tim lain di kanal publik",
          "Mengabaikan pesan stakeholder sampai masalah selesai",
        ],
        correctIndex: 0,
        explanation:
          "Komunikasi risiko yang dini dan berorientasi solusi memberi ruang bagi tim untuk mengambil keputusan mitigasi tepat waktu.",
      },
    ],
  },
  "stakeholder-mgmt": {
    skillId: "stakeholder-mgmt",
    skillName: "Stakeholder Management",
    questions: [
      {
        id: "sm-1",
        prompt:
          "Mengapa pemetaan stakeholder (pengaruh vs kepentingan) penting sebelum memulai proyek baru?",
        options: [
          "Untuk menentukan siapa yang harus diundang makan siang",
          "Untuk menggantikan perencanaan anggaran",
          "Untuk menghilangkan rapat koordinasi",
          "Untuk menyesuaikan frekuensi pembaruan dan tingkat keterlibatan tiap pihak sesuai kebutuhannya",
        ],
        correctIndex: 3,
        explanation:
          "Stakeholder dengan pengaruh dan kepentingan tinggi perlu dilibatkan lebih erat dalam keputusan penting dibanding pihak yang hanya butuh informasi berkala.",
      },
      {
        id: "sm-2",
        prompt:
          "Dua divisi meminta fitur prioritas yang saling bertentangan sementara kapasitas tim terbatas. Langkah terbaik adalah?",
        options: [
          "Menyetujui keduanya tanpa mengubah jadwal",
          "Memilih permintaan dari pihak yang paling keras berbicara",
          "Memfasilitasi diskusi berbasis data dampak bisnis dan menyepakati trade-off bersama",
          "Menunda keputusan tanpa batas waktu",
        ],
        correctIndex: 2,
        explanation:
          "Keputusan prioritas yang transparan dan berbasis metrik membantu meredam konflik sekaligus menjaga kepercayaan lintas divisi.",
      },
      {
        id: "sm-3",
        prompt:
          "Kapan waktu terbaik untuk menyepakati ekspektasi ukuran keberhasilan (success metrics) bersama stakeholder?",
        options: [
          "Setelah fitur selesai dirilis",
          "Sebelum pengerjaan dimulai agar arah evaluasi proyek selaras sejak awal",
          "Hanya jika proyek gagal",
          "Saat evaluasi tahunan perusahaan",
        ],
        correctIndex: 1,
        explanation:
          "Menyelaraskan KPI di awal mencegah perbedaan tafsir saat menilai hasil proyek di akhir sprint atau kuartal.",
      },
    ],
  },
  collaboration: {
    skillId: "collaboration",
    skillName: "Kolaborasi Tim",
    questions: [
      {
        id: "collab-1",
        prompt:
          "Apa ciri umpan balik (feedback) yang konstruktif saat melakukan code review atau tinjauan desain?",
        options: [
          "Spesifik pada hasil kerja, berbasis alasan objektif, dan menawarkan saran perbaikan",
          "Menyerang kemampuan pribadi rekan kerja",
          "Hanya menulis komentar 'kurang bagus' tanpa penjelasan",
          "Menyetujui semua perubahan tanpa dibaca",
        ],
        correctIndex: 0,
        explanation:
          "Feedback yang fokus pada artefak kerja (bukan individu) mempercepat perbaikan kualitas sekaligus menjaga keamanan psikologis tim.",
      },
      {
        id: "collab-2",
        prompt:
          "Mengapa handoff yang jelas antara Desainer, Engineer, dan QA sangat penting?",
        options: [
          "Agar setiap peran tidak perlu saling berkomunikasi",
          "Agar pengujian bisa dilewati",
          "Agar jumlah dokumen bertambah banyak",
          "Agar aturan perilaku, edge case, dan kriteria selesai dipahami sama sejak awal pengerjaan",
        ],
        correctIndex: 3,
        explanation:
          "Handoff yang lengkap mengurangi revisi berulang di akhir sprint karena edge case sudah diantisipasi bersama.",
      },
      {
        id: "collab-3",
        prompt:
          "Ketika muncul blocker dari tim lain yang menghambat tugasmu, tindakan kolaboratif apa yang paling tepat?",
        options: [
          "Diam menunggu sampai blocker hilang sendiri",
          "Langsung mengganti kontrak API tanpa pemberitahuan",
          "Menjelaskan konteks blocker secara spesifik, menawarkan alternatif jika ada, dan menyepakati jadwal lanjutan",
          "Menutup tiket sebagai selesai",
        ],
        correctIndex: 2,
        explanation:
          "Komunikasi blocker yang jelas dan sopan membantu tim terkait memprioritaskan bantuan lebih cepat.",
      },
    ],
  },
  roadmapping: {
    skillId: "roadmapping",
    skillName: "Product Roadmapping",
    questions: [
      {
        id: "rm-1",
        prompt:
          "Apa perbedaan utama roadmap berbasis outcome (Now/Next/Later) dibanding daftar fitur dengan tanggal kaku?",
        options: [
          "Roadmap berbasis outcome tidak memiliki prioritas",
          "Roadmap berbasis outcome berfokus pada masalah dan tujuan yang ingin dicapai, bukan sekadar daftar output",
          "Daftar fitur kaku selalu kebal terhadap perubahan pasar",
          "Keduanya tidak berbeda sama sekali",
        ],
        correctIndex: 1,
        explanation:
          "Menekankan outcome memberi fleksibilitas bagi tim untuk memilih solusi terbaik saat informasi baru muncul di perjalanan.",
      },
      {
        id: "rm-2",
        prompt:
          "Dalam kerangka prioritas RICE (Reach, Impact, Confidence, Effort), bagaimana Effort memengaruhi skor akhir?",
        options: [
          "Effort menjadi pembagi sehingga inisiatif berdampak tinggi dengan usaha lebih kecil mendapat prioritas lebih tinggi",
          "Effort yang makin besar menaikkan skor",
          "Effort selalu diabaikan dalam perhitungan",
          "Effort hanya dihitung untuk tim pemasaran",
        ],
        correctIndex: 0,
        explanation:
          "Skor RICE = (Reach x Impact x Confidence) / Effort, sehingga usaha yang lebih efisien meningkatkan nilai prioritas.",
      },
      {
        id: "rm-3",
        prompt:
          "Mengapa roadmap produk perlu ditinjau ulang secara berkala (misalnya tiap kuartal)?",
        options: [
          "Karena tim engineering tidak suka dokumentasi",
          "Karena warna slide harus selalu diganti",
          "Agar rencana sebelumnya tidak pernah dijalankan",
          "Karena data pengguna, kebutuhan bisnis, dan temuan teknis terus berubah",
        ],
        correctIndex: 3,
        explanation:
          "Roadmap adalah alat komunikasi hidup yang harus beradaptasi berdasarkan bukti terbaru dari produk dan pengguna.",
      },
    ],
  },
  aws: {
    skillId: "aws",
    skillName: "AWS",
    questions: [
      {
        id: "aws-1",
        prompt:
          "Layanan AWS mana yang dirancang khusus sebagai penyimpanan objek (object storage) untuk file statis, gambar, dan backup?",
        options: [
          "Amazon EC2",
          "Amazon RDS",
          "Amazon S3",
          "AWS Lambda",
        ],
        correctIndex: 2,
        explanation:
          "Amazon S3 (Simple Storage Service) menyimpan file dalam bucket dengan daya tahan tinggi untuk aset statis, log, maupun cadangan data.",
      },
      {
        id: "aws-2",
        prompt:
          "Prinsip keamanan utama saat mengatur hak akses IAM (Identity and Access Management) di AWS adalah?",
        options: [
          "Memberikan AdministratorAccess ke semua layanan agar mudah",
          "Least privilege: hanya beri izin minimum yang dibutuhkan untuk menjalankan tugas",
          "Membagikan satu access key root ke seluruh tim",
          "Menonaktifkan autentikasi multi-faktor",
        ],
        correctIndex: 1,
        explanation:
          "Least privilege membatasi dampak kerusakan apabila satu kredensial atau layanan mengalami kebocoran.",
      },
      {
        id: "aws-3",
        prompt:
          "Layanan AWS mana yang menjalankan kode tanpa perlu mengelola server (serverless compute) berdasarkan pemicu event?",
        options: [
          "AWS Lambda",
          "Amazon EBS",
          "Amazon VPC",
          "AWS IAM",
        ],
        correctIndex: 0,
        explanation:
          "AWS Lambda secara otomatis mengelola infrastruktur dan skala eksekusi fungsi saat dipicu HTTP request, antrean, atau jadwal.",
      },
    ],
  },
  docker: {
    skillId: "docker",
    skillName: "Docker",
    questions: [
      {
        id: "docker-1",
        prompt:
          "Apa fungsi utama Dockerfile dalam pengembangan aplikasi modern?",
        options: [
          "Menyimpan data transaksi produksi",
          "Menulis unit test antarmuka pengguna",
          "Menggantikan sistem operasi host sepenuhnya",
          "Mendefinisikan langkah membangun image container secara konsisten dan dapat direproduksi",
        ],
        correctIndex: 3,
        explanation:
          "Dockerfile memastikan dependensi, runtime, dan konfigurasi aplikasi berjalan seragam di komputer developer maupun server.",
      },
      {
        id: "docker-2",
        prompt:
          "Mengapa multi-stage build disarankan pada Dockerfile untuk aplikasi produksi?",
        options: [
          "Agar semua rahasia otomatis tertulis ke image",
          "Agar container tidak perlu jaringan",
          "Agar ukuran image akhir jauh lebih kecil dan tidak membawa alat build yang tidak diperlukan",
          "Agar image hanya bisa dijalankan sekali",
        ],
        correctIndex: 2,
        explanation:
          "Multi-stage build memisahkan tahap kompilasi dan runtime sehingga image produksi lebih ringan, cepat ditarik, dan lebih aman.",
      },
      {
        id: "docker-3",
        prompt:
          "Apa fungsi utama file .dockerignore?",
        options: [
          "Menghapus container lama otomatis",
          "Mencegah file besar atau sensitif (seperti node_modules dan .env) ikut terkirim ke build context Docker",
          "Mengaktifkan port HTTPS pada server",
          "Menambah jumlah CPU container",
        ],
        correctIndex: 1,
        explanation:
          ".dockerignore mempercepat build dan mencegah kebocoran file lokal sensitif seperti .env ke dalam image container.",
      },
    ],
  },
  "system-design": {
    skillId: "system-design",
    skillName: "System Design",
    questions: [
      {
        id: "sd-1",
        prompt:
          "Apa perbedaan utama antara horizontal scaling dan vertical scaling?",
        options: [
          "Horizontal menambah jumlah mesin/instance, sedangkan vertical meningkatkan kapasitas CPU/RAM pada satu mesin",
          "Vertical selalu gratis dan tanpa batas",
          "Horizontal hanya berlaku untuk database lokal",
          "Keduanya berarti menambah ukuran hard disk",
        ],
        correctIndex: 0,
        explanation:
          "Horizontal scaling meningkatkan kapasitas dan ketahanan terhadap gangguan dengan membagi beban ke banyak instance.",
      },
      {
        id: "sd-2",
        prompt:
          "Kapan penggunaan cache (seperti Redis) paling memberi dampak besar pada kinerja API?",
        options: [
          "Untuk data yang sangat jarang dibaca tetapi terus berubah tiap milidetik",
          "Untuk memperlambat autentikasi pengguna",
          "Untuk menggantikan seluruh database utama permanen",
          "Untuk data yang sering dibaca ulang dan relatif jarang berubah (read-heavy)",
        ],
        correctIndex: 3,
        explanation:
          "Caching memangkas latensi dan beban query database secara drastis pada pola trafik baca berulang.",
      },
      {
        id: "sd-3",
        prompt:
          "Apa fungsi message queue (seperti RabbitMQ atau Kafka) dalam arsitektur aplikasi?",
        options: [
          "Menyimpan gambar profil berukuran besar",
          "Menggantikan stylesheet CSS",
          "Memproses tugas lambat secara asinkron agar API utama tetap cepat merespons pengguna",
          "Mengenkripsi koneksi HTTPS di browser",
        ],
        correctIndex: 2,
        explanation:
          "Queue memisahkan layanan pengirim dan pemroses (decoupling), menahan lonjakan trafik, dan mendukung retry otomatis saat tugas gagal.",
      },
    ],
  },
  go: {
    skillId: "go",
    skillName: "Go (Golang)",
    questions: [
      {
        id: "go-1",
        prompt:
          "Apa keunggulan utama goroutine dibanding OS thread tradisional pada bahasa Go?",
        options: [
          "Hanya dapat menjalankan satu fungsi dalam satu waktu",
          "Memiliki stack kecil dan dijadwalkan ringan oleh runtime Go sehingga ribuan tugas konkuren berjalan efisien",
          "Menghapus kebutuhan penanganan error",
          "Otomatis membuat tampilan antarmuka web",
        ],
        correctIndex: 1,
        explanation:
          "Goroutine jauh lebih hemat memori dan cepat dibuat/di-switch dibanding thread sistem operasi.",
      },
      {
        id: "go-2",
        prompt:
          "Bagaimana idiom standar penanganan error di bahasa Go?",
        options: [
          "Mengembalikan nilai error sebagai return value eksplisit dan memeriksanya (if err != nil)",
          "Menggunakan try/catch untuk setiap baris kode",
          "Mengabaikan seluruh error runtime",
          "Menghentikan program memakai panic untuk setiap kesalahan input pengguna",
        ],
        correctIndex: 0,
        explanation:
          "Go mendorong error handling eksplisit dan jelas sehingga alur kegagalan mudah ditelusuri tanpa exception tersembunyi.",
      },
      {
        id: "go-3",
        prompt:
          "Apa kegunaan kata kunci defer di dalam sebuah fungsi Go?",
        options: [
          "Mengubah variabel lokal menjadi global",
          "Menjalankan kode di server lain",
          "Menghapus tipe data struct",
          "Menunda eksekusi suatu pernyataan (misalnya menutup koneksi/file) hingga fungsi selesai berjalan",
        ],
        correctIndex: 3,
        explanation:
          "defer menjamin pembersihan resource seperti resp.Body.Close() tetap dijalankan sebelum fungsi kembali, termasuk saat terjadi error.",
      },
    ],
  },
  cicd: {
    skillId: "cicd",
    skillName: "CI/CD",
    questions: [
      {
        id: "cicd-1",
        prompt:
          "Apa tujuan utama tahap Continuous Integration (CI) setiap kali ada Pull Request baru?",
        options: [
          "Otomatis menghapus branch utama",
          "Mengganti seluruh server produksi secara manual",
          "Menjalankan lint, typecheck, build, dan tes otomatis untuk mendeteksi bug sedini mungkin sebelum merge",
          "Menulis dokumentasi produk tanpa review",
        ],
        correctIndex: 2,
        explanation:
          "CI menjaga kualitas cabang utama tetap stabil dengan memverifikasi setiap perubahan secara otomatis.",
      },
      {
        id: "cicd-2",
        prompt:
          "Mengapa kredensial deploy harus disimpan di secrets manager CI (misalnya GitHub Actions Secrets)?",
        options: [
          "Agar bisa dibaca publik di README",
          "Agar nilainya tidak tertulis di file repositori dan otomatis disensor dari log workflow",
          "Agar build berjalan tanpa koneksi internet",
          "Karena file YAML tidak mendukung teks",
        ],
        correctIndex: 1,
        explanation:
          "Secrets manager melindungi token dan kunci layanan produksi dari kebocoran lewat riwayat Git maupun log CI.",
      },
      {
        id: "cicd-3",
        prompt:
          "Apa manfaat strategi rollback cepat pada pipeline Continuous Deployment (CD)?",
        options: [
          "Memulihkan aplikasi ke rilis stabil sebelumnya dalam hitungan menit bila rilis baru memicu gangguan",
          "Menghilangkan kebutuhan pengujian lokal",
          "Mencegah pengguna memperbarui browser",
          "Menghapus seluruh data pelanggan",
        ],
        correctIndex: 0,
        explanation:
          "Kemampuan rollback memangkas waktu pemulihan layanan (MTTR) ketika bug lolos ke produksi.",
      },
    ],
  },
  java: {
    skillId: "java",
    skillName: "Java",
    questions: [
      {
        id: "java-1",
        prompt:
          "Apa peran Java Virtual Machine (JVM) dalam menjalankan aplikasi Java?",
        options: [
          "Mengompilasi HTML menjadi CSS",
          "Menggantikan protokol HTTP",
          "Menyimpan tabel database relasional",
          "Menjalankan bytecode Java di berbagai sistem operasi serta mengelola memori (garbage collection)",
        ],
        correctIndex: 3,
        explanation:
          "JVM memungkinkan bytecode Java berjalan lintas platform (write once, run anywhere) dan mengotomatisasi pengelolaan memori.",
      },
      {
        id: "java-2",
        prompt:
          "Di Java, apa perbedaan mendasar antara operator == dan method .equals() saat membandingkan dua objek String?",
        options: [
          "Keduanya selalu identik untuk semua String",
          "== membandingkan panjang teks, sedangkan .equals() selalu bernilai false",
          "== membandingkan referensi objek di memori, sedangkan .equals() membandingkan isi karakter teksnya",
          ".equals() hanya bekerja pada angka integer",
        ],
        correctIndex: 2,
        explanation:
          "Dua String berisi teks sama bisa berada di lokasi memori berbeda sehingga == bernilai false; selalu gunakan .equals() untuk perbandingan konten.",
      },
      {
        id: "java-3",
        prompt:
          "Apa manfaat mendefinisikan dependency melalui interface (misalnya UserRepository) dibanding class konkret langsung?",
        options: [
          "Membuat file kompilasi tidak memerlukan compiler",
          "Memudahkan penggantian implementasi dan penulisan unit test dengan mock/stub",
          "Menghilangkan kebutuhan tipe data",
          "Menghapus seluruh exception di aplikasi",
        ],
        correctIndex: 1,
        explanation:
          "Loose coupling lewat interface mendukung dependency injection serta pengujian terisolasi yang jauh lebih mudah dipelihara.",
      },
    ],
  },
  prototyping: {
    skillId: "prototyping",
    skillName: "Prototyping",
    questions: [
      {
        id: "proto-1",
        prompt:
          "Apa tujuan utama membuat prototipe interaktif sebelum fitur diserahkan ke tahap engineering?",
        options: [
          "Menguji alur interaksi nyata ke pengguna agar masalah UX ditemukan sebelum biaya pengembangan membengkak",
          "Menggantikan kode produksi sepenuhnya",
          "Menghindari penulisan spesifikasi teknis",
          "Menguji performa server database",
        ],
        correctIndex: 0,
        explanation:
          "Memperbaiki alur di tahap prototipe jauh lebih cepat dan murah dibanding merombak fitur yang sudah selesai dikodekan.",
      },
      {
        id: "proto-2",
        prompt:
          "Kapan low-fidelity clickable prototype lebih tepat dipakai dibanding high-fidelity prototype?",
        options: [
          "Saat memeriksa ketajaman ikon SVG",
          "Saat melakukan pengujian aksesibilitas kontras warna akhir",
          "Saat mempresentasikan tampilan akhir ke media publik",
          "Saat masih mengeksplorasi struktur alur utama dan ingin feedback jujur tanpa terdistraksi warna visual",
        ],
        correctIndex: 3,
        explanation:
          "Tampilan sederhana menjaga fokus penguji pada alur dan kegunaan fitur, bukan preferensi warna semata.",
      },
      {
        id: "proto-3",
        prompt:
          "Mengapa penting menyertakan state loading, kosong, dan error pada prototipe aplikasi?",
        options: [
          "Karena browser tidak bisa merender halaman kosong",
          "Agar jumlah frame terlihat lebih banyak",
          "Karena skenario tersebut sering dialami pengguna nyata dan menentukan apakah antarmuka terasa membingungkan",
          "Hanya untuk kebutuhan poster presentasi",
        ],
        correctIndex: 2,
        explanation:
          "Pengalaman pengguna sesungguhnya sangat ditentukan oleh bagaimana produk merespons kondisi di luar jalur ideal.",
      },
    ],
  },
  "ab-testing": {
    skillId: "ab-testing",
    skillName: "A/B Testing",
    questions: [
      {
        id: "ab-1",
        prompt:
          "Mengapa pembagian pengguna ke grup kontrol (A) dan varian (B) harus dilakukan secara acak?",
        options: [
          "Agar grup B selalu menang",
          "Agar kedua grup sebanding sehingga perbedaan hasil benar-benar disebabkan perubahan varian, bukan bias sampel",
          "Agar ukuran sampel tidak perlu dihitung",
          "Agar eksperimen selesai dalam satu menit",
        ],
        correctIndex: 1,
        explanation:
          "Randomisasi mencegah faktor pengganggu (confounding bias) seperti waktu kunjungan atau segmen pengguna tertentu.",
      },
      {
        id: "ab-2",
        prompt:
          "Apa risiko menghentikan A/B test terlalu cepat saat baru melihat p-value < 0.05 pada hari pertama (peeking problem)?",
        options: [
          "Tingkat positif palsu (false positive) melonjak tinggi sehingga keputusan diambil dari fluktuasi acak",
          "Halaman web menjadi lebih lambat",
          "Pengguna tidak bisa login",
          "Tidak ada risiko sama sekali",
        ],
        correctIndex: 0,
        explanation:
          "Eksperimen harus dijalankan sampai mencapai ukuran sampel dan durasi siklus penuh yang ditetapkan di awal.",
      },
      {
        id: "ab-3",
        prompt:
          "Apa peran guardrail metric dalam sebuah A/B test (misalnya saat menguji tombol checkout baru)?",
        options: [
          "Menentukan warna latar tombol",
          "Menggantikan tujuan utama eksperimen",
          "Menyembunyikan hasil negatif",
          "Memastikan kenaikan metrik utama tidak mengorbankan metrik kritis lain seperti tingkat error atau retensi",
        ],
        correctIndex: 3,
        explanation:
          "Guardrail metric melindungi bisnis dari efek samping tak diinginkan meskipun metrik konversi utama tampak meningkat.",
      },
    ],
  },
  "go-to-market": {
    skillId: "go-to-market",
    skillName: "Go-to-Market",
    questions: [
      {
        id: "gtm-1",
        prompt:
          "Apa komponen inti dari strategi Go-to-Market (GTM) saat meluncurkan fitur atau produk baru?",
        options: [
          "Menyalin iklan kompetitor tanpa riset",
          "Hanya memilih font untuk slide peluncuran",
          "Target segmen pengguna, proposisi nilai, saluran distribusi/pesan, serta metrik keberhasilan peluncuran",
          "Menunggu komplain pengguna setelah rilis",
        ],
        correctIndex: 2,
        explanation:
          "Rencana GTM menyatukan tim produk, pemasaran, dan dukungan pelanggan agar peluncuran menjangkau pengguna tepat sasaran.",
      },
      {
        id: "gtm-2",
        prompt:
          "Mengapa banyak tim memilih peluncuran bertahap (phased rollout / beta) sebelum membuka fitur untuk 100% pengguna?",
        options: [
          "Agar pengguna lama tidak pernah memakai fitur baru",
          "Untuk memvalidasi performa, menangkap bug kritis, dan menyempurnakan pesan pada kelompok pengguna kecil lebih dulu",
          "Karena fitur belum punya nama",
          "Untuk memperlambat pengumpulan umpan balik",
        ],
        correctIndex: 1,
        explanation:
          "Peluncuran bertahap meminimalkan risiko gangguan berskala besar sambil mempercepat pembelajaran nyata.",
      },
      {
        id: "gtm-3",
        prompt:
          "Apa manfaat menyelaraskan pesan fitur dengan tim Customer Support sebelum peluncuran?",
        options: [
          "Agar tim support siap menjawab pertanyaan umum dan memantau masalah awal secara cepat",
          "Agar tim produk tidak perlu membaca tiket dukungan",
          "Agar fitur tidak membutuhkan dokumentasi",
          "Agar semua bug otomatis terperbaiki",
        ],
        correctIndex: 0,
        explanation:
          "Kesiapan tim dukungan pelanggan memastikan pengalaman pengguna mulus sejak hari pertama fitur dirilis.",
      },
    ],
  },
  "prd-writing": {
    skillId: "prd-writing",
    skillName: "PRD & Product Specs",
    questions: [
      {
        id: "prd-1",
        prompt:
          "Bagian terpenting apa yang harus jelas di bagian awal sebuah Product Requirements Document (PRD)?",
        options: [
          "Daftar warna HEX dari seluruh tombol",
          "Daftar nama seluruh karyawan perusahaan",
          "Implementasi kode backend lengkap",
          "Latar belakang masalah pengguna, tujuan yang terukur, dan ruang lingkup (in-scope vs out-of-scope)",
        ],
        correctIndex: 3,
        explanation:
          "PRD yang kuat menyelaraskan seluruh tim pada 'mengapa' kita membangun fitur dan batasan yang dikerjakan.",
      },
      {
        id: "prd-2",
        prompt:
          "Mengapa menuliskan bagian non-goals / out-of-scope sangat membantu dalam PRD?",
        options: [
          "Agar PRD terlihat lebih pendek tanpa arah",
          "Untuk menyembunyikan fitur dari desainer",
          "Untuk mencegah scope creep dan menjaga ekspektasi tim serta stakeholder tetap realistis",
          "Untuk membatalkan seluruh proyek",
        ],
        correctIndex: 2,
        explanation:
          "Batas ruang lingkup yang eksplisit membantu tim tetap fokus menyelesaikan target utama tepat waktu.",
      },
      {
        id: "prd-3",
        prompt:
          "Bagaimana bentuk acceptance criteria yang mudah diuji oleh tim Engineering dan QA?",
        options: [
          "Kalimat umum seperti 'aplikasi harus cepat dan bagus'",
          "Pernyataan perilaku spesifik dan terukur (misalnya format Given-When-Then beserta kondisi gagalnya)",
          "Satu kata sifat saja",
          "Catatan rapat yang belum disimpulkan",
        ],
        correctIndex: 1,
        explanation:
          "Kriteria penerimaan yang terukur menghilangkan ambiguitas antara ekspektasi produk, implementasi, dan pengujian QA.",
      },
    ],
  },
  "product-discovery": {
    skillId: "product-discovery",
    skillName: "Product Discovery",
    questions: [
      {
        id: "pdisc-1",
        prompt:
          "Apa tujuan utama fase Product Discovery sebelum masuk ke tahap delivery (pembangunan fitur)?",
        options: [
          "Memvalidasi apakah masalahnya nyata dan apakah solusi yang dirancang bernilai, dapat dipakai, dan layak dibangun",
          "Menulis kode sebanyak mungkin tanpa riset",
          "Membuat kontrak vendor tahunan",
          "Menaikkan jumlah tiket di Jira",
        ],
        correctIndex: 0,
        explanation:
          "Discovery mengurangi risiko membangun fitur yang ternyata tidak dibutuhkan atau tidak memecahkan masalah pengguna.",
      },
      {
        id: "pdisc-2",
        prompt:
          "Dalam wawancara pengguna saat discovery, pertanyaan mana yang paling kecil risikonya menghasilkan bias?",
        options: [
          "'Apakah Anda suka ide fitur baru kami ini?'",
          "'Bukankah alur ini sudah sangat mudah?'",
          "'Maukah Anda membayar untuk aplikasi ini nanti?'",
          "'Ceritakan terakhir kali Anda menghadapi masalah ini dan bagaimana Anda mengatasinya?'",
        ],
        correctIndex: 3,
        explanation:
          "Menanyakan pengalaman nyata di masa lalu menghasilkan bukti perilaku yang jauh lebih jujur dibanding pertanyaan hipotesis (The Mom Test).",
      },
      {
        id: "pdisc-3",
        prompt:
          "Apa yang dimaksud dengan Opportunity Solution Tree (OST)?",
        options: [
          "Bagan organisasi HRD",
          "Struktur folder kode frontend",
          "Kerangka visual yang menghubungkan outcome bisnis, peluang/masalah pengguna, ide solusi, dan eksperimen uji",
          "Daftar harga paket berlangganan",
        ],
        correctIndex: 2,
        explanation:
          "OST membantu tim tetap terhubung dari masalah pengguna ke eksperimen paling ringan sebelum berkomitmen membangun solusi besar.",
      },
    ],
  },
  "design-system": {
    skillId: "design-system",
    skillName: "Design System",
    questions: [
      {
        id: "ds-1",
        prompt:
          "Apa manfaat utama memakai semantic design token (misalnya --color-danger) dibanding menulis kode hex langsung di tiap komponen?",
        options: [
          "Membuat file CSS menjadi tidak terbaca",
          "Menjaga konsistensi visual dan memudahkan pembaruan tema (seperti dark mode) dari satu tempat terpusat",
          "Menghilangkan kebutuhan kontras warna",
          "Memaksa semua tombol memiliki ukuran sama",
        ],
        correctIndex: 1,
        explanation:
          "Semantic token memberi makna fungsi pada warna/jarak sehingga perubahan sistem dapat diterapkan serempak tanpa menyunting tiap halaman.",
      },
      {
        id: "ds-2",
        prompt:
          "Selain spesifikasi visual ukuran dan warna, apa yang wajib terdokumentasi pada sebuah komponen tombol di Design System?",
        options: [
          "Semua state interaksi: default, hover, focus-visible, active, disabled, dan panduan aksesibilitasnya",
          "Hanya gambar tombol default saja",
          "Nama komputer pembuat komponen",
          "Daftar semua URL halaman pemasaran",
        ],
        correctIndex: 0,
        explanation:
          "State interaksi lengkap dan aturan aksesibilitas memastikan implementasi desainer dan engineer tetap konsisten di semua situasi.",
      },
      {
        id: "ds-3",
        prompt:
          "Kapan sebuah pola UI layak dijadikan komponen bersama di dalam Design System?",
        options: [
          "Ketika tidak ada engineer yang setuju",
          "Setiap kali membuat satu elemen hiasan sekali pakai",
          "Hanya setelah aplikasi tidak lagi dikembangkan",
          "Saat pola tersebut dipakai berulang di beberapa layar/alur dan memiliki perilaku serta peran yang seragam",
        ],
        correctIndex: 3,
        explanation:
          "Mempromosikan pola yang terbukti dipakai ulang mencegah over-engineering sekaligus menjaga konsistensi sistem.",
      },
    ],
  },
};

export function getQuizForSkill(skillId: string): SkillQuiz | null {
  return SKILL_QUIZZES[skillId] ?? null;
}
