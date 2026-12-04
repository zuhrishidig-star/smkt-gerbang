/*
 * Tata Tertib SMKT · aplikasi web guru · v1.3 (3 November 2026)
 * Menu: Beranda (dasbor) · Lapor · Kotak Masuk · Verifikasi · Siswa · Waspada · Pulih · Absen · Ekskul.
 * Laptop (≥1024 px): menu di samping. HP: menu di bawah.
 * Tangga pembinaan kedisiplinan: guru yang menemukan → wali kelas → Tim Tatib →
 * Wakasek/Kepala Sekolah. Layanan BK berjalan berdampingan (rujukan), bukan tangga. WhatsApp gratis lewat tautan wa.me.
 * Memakai login dan sesi yang sama dengan Gerbang (localStorage smkt_sesi).
 * Ikon: Lucide (ISC), lihat vendor/LICENSE-lucide.txt.
 */
(function () {
  'use strict';

  const CFG = window.SMKT_CONFIG || {};
  const PENERIMA = ['Wali Kelas', 'Tim Tatib', 'Wakasek', 'Kepala Sekolah'];
  const NAMA_TANGGA = ['', 'Guru yang menemukan', 'Wali Kelas', 'BK', 'Tim Tatib', 'Wakasek'];
  const LABEL_TANGGA = ['', 'Guru', 'Wali Kelas', 'BK', 'Tim Tatib', 'Pimpinan'];
  const SEBUT_TANGGA = ['', 'guru', 'wali kelas', 'BK', 'Tim Tatib', 'pimpinan'];
  const KE_LEVEL_BAWAAN = { 1: 'Wali Kelas', 2: 'Tim Tatib', 3: 'Tim Tatib', 4: 'Wakasek', 5: 'Wakasek' };
  const URUT_KATEGORI = ['Ringan I', 'Ringan II', 'Sedang I', 'Sedang II', 'Berat I', 'Berat II', 'Berat Sekali'];
  const BATAS_ULANG = 3;
  /* Kelompok kejadian untuk memilih pelanggaran: guru memilih menurut apa yang dilihat, bukan menurut kode. */
  const TOPIK = [
    { k: 'seragam', nm: 'Seragam, penampilan, barang bawaan', em: '👕', kunci: 'seragam baju celana rok sepatu kaos kaki sabuk ikat pinggang atribut id card kartu topi gelang cincin kalung perhiasan aksesoris mainan catok catokan alat kecantikan speaker kartu remi barang bawaan kuku dandan make up bedak lipstik jeans levis cepol jedai sandal' },
    { k: 'rambut', nm: 'Rambut, alis, tindik, tato', em: '💇', kunci: 'rambut gondrong panjang cukur potong cat semir warna pirang alis skin diskin tindik anting piercing tato tatto' },
    { k: 'hadir', nm: 'Terlambat, bolos, absen', em: '⏰', kunci: 'telat terlambat bolos minggat cabut kabur pagar lompat loncat alpa alpha absen tanpa keterangan titip absen presensi kartu teman' },
    { k: 'kelas', nm: 'Sikap di kelas dan pergaulan', em: '📚', kunci: 'tugas pr pekerjaan rumah ramai gaduh ganggu mengganggu nongkrong keluar kelas jendela kaki meja kursi membantah melawan nada keras jorok kotor misuh umpat ejek nama orang tua contek nyontek menyontek plagiat jiplak pacaran gandengan berduaan buku tatib' },
    { k: 'hp', nm: 'HP dan media sosial', em: '📱', kunci: 'hp hape handphone ponsel gawai main game medsos media sosial tiktok instagram ig wa grup video foto rekam merekam memotret konten unggah upload sebar porno bokep' },
    { k: 'rokok', nm: 'Rokok, miras, narkoba', em: '🚬', kunci: 'rokok udud ngudud ngerokok vape pod korek miras mabuk alkohol ciu arak bir oplosan narkoba napza obat pil' },
    { k: 'kelahi', nm: 'Berkelahi, bully, ancaman', em: '👊', kunci: 'kelahi berkelahi berantem gelut gelud tawuran tarung duel ufc smackdown pukul tonjok tendang bully rundung ejek provokasi sorak ancam mengancam leceh senjata pisau celurit sajam' },
    { k: 'curi', nm: 'Mencuri, memalak, memalsu', em: '💰', kunci: 'curi mencuri nyolong maling ambil barang palak malak memalak peras minta uang palsu tanda tangan ttd surat izin izin palsu wa ortu hp orang tua stempel rapor raport' },
    { k: 'bersih', nm: 'Kebersihan dan fasilitas', em: '🌱', kunci: 'sampah buang kotor coret corat vandal tembok meja kursi rusak merusak fasilitas tanaman bunga buah petik' },
    { k: 'motor', nm: 'Kendaraan dan parkir', em: '🏍️', kunci: 'motor sepeda kendaraan parkir helm knalpot brong plat nomor spion' },
    { k: 'lain', nm: 'Lainnya dan kasus serius', em: '⚠️', kunci: 'lain lainnya geng organisasi diskotik tempat hiburan judi slot asusila hamil menikah pidana' },
  ];
  const TOPIK_KODE = {
    'R.1.2': 'seragam', 'R.1.3': 'seragam', 'R.1.4': 'seragam', 'R.1.5': 'seragam', 'R.1.6': 'seragam', 'R.1.7': 'seragam', 'R.1.9': 'seragam',
    'R.1.10': 'seragam', 'R.1.11': 'seragam', 'R.1.12': 'seragam', 'R.1.19': 'seragam', 'S.1.6': 'seragam',
    'R.1.13': 'rambut', 'R.1.14': 'rambut', 'R.1.16': 'rambut', 'S.2.13': 'rambut', 'S.2.14': 'rambut', 'S.2.15': 'rambut', 'B.1.19': 'rambut',
    'B.S.1': 'rambut', 'B.S.2': 'rambut', 'B.S.3': 'rambut',
    'R.1.18': 'hadir', 'R.TLB': 'hadir', 'S.2.5': 'hadir', 'S.2.9': 'hadir', 'B.1.1': 'hadir', 'B.1.4': 'hadir', 'B.1.21': 'hadir',
    'R.1.15': 'kelas', 'R.1.17': 'kelas', 'S.1.1': 'kelas', 'S.1.2': 'kelas', 'S.2.2': 'kelas', 'S.2.4': 'kelas', 'S.2.6': 'kelas', 'S.2.7': 'kelas', 'S.2.11': 'kelas',
    'S.2.3': 'hp', 'S.2.10': 'hp', 'S.2.12': 'hp', 'B.1.7': 'hp', 'B.1.18': 'hp', 'B.1.22': 'hp', 'B.2.4': 'hp', 'B.2.13': 'hp',
    'B.1.5': 'rokok', 'B.2.8': 'rokok', 'B.2.9': 'rokok',
    'B.1.3': 'kelahi', 'B.1.6': 'kelahi', 'B.2.1': 'kelahi', 'B.2.2': 'kelahi', 'B.2.5': 'kelahi', 'B.2.11': 'kelahi', 'B.2.12': 'kelahi', 'B.S.8': 'kelahi',
    'B.1.2': 'curi', 'B.1.20': 'curi', 'B.1.23': 'curi', 'B.2.6': 'curi', 'B.2.7': 'curi',
    'R.1.1': 'bersih', 'S.2.1': 'bersih', 'S.2.8': 'bersih',
    'S.1.3': 'motor', 'S.1.4': 'motor', 'S.1.5': 'motor',
    'B.2.3': 'lain', 'B.2.10': 'lain', 'B.S.4': 'lain', 'B.S.5': 'lain', 'B.S.6': 'lain', 'B.S.7': 'lain',
  };
  // Cadangan bila ada kode baru yang belum dipetakan: ditebak dari nama pelanggarannya.
  const TOPIK_TEBAK = [
    [/rokok|vape|miras|napza|narkoba|alkohol/, 'rokok'], [/kelahi|duel|tarung|bully|rundung|ancam|leceh|pukul|senjata|provokasi/, 'kelahi'],
    [/\bhp\b|media sosial|video|foto|rekam|grup|porno/, 'hp'], [/curi|palak|peras|palsu/, 'curi'], [/rambut|alis|tindik|tat+o/, 'rambut'],
    [/terlambat|bolos|absen|tidak masuk|pagar|meninggalkan sekolah/, 'hadir'], [/kendaraan|helm|knalpot|parkir/, 'motor'],
    [/sampah|coret|corat|merusak|tanaman/, 'bersih'], [/seragam|baju|sepatu|kaos kaki|sabuk|atribut|id card|topi|gelang|perhiasan|cincin|celana|rok |kuku|sandal/, 'seragam'],
    [/tugas|pelajaran|kelas|jorok|umpat|contek|plagiat|pacaran|kaki di ?atas|intonasi/, 'kelas'],
  ];
  const ID_LAPOR_BERAT = 'B.LAPOR';
  const SERING_BAWAAN = ['R.1.12', 'R.1.13', 'S.2.3', 'R.1.1', 'S.2.4', 'R.1.4', 'S.1.1', 'R.1.10'];
  const HARI_IZIN_MUNDUR = 7;
  const IKON = {"beranda":"<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" /> <path d=\"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" />","lapor":"<path d=\"m3 11 18-5v12L3 14v-3z\" /> <path d=\"M11.6 16.8a3 3 0 1 1-5.8-1.6\" />","kotak":"<polyline points=\"22 12 16 12 14 15 10 15 8 12 2 12\" /> <path d=\"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z\" />","siswa":"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /> <circle cx=\"9\" cy=\"7\" r=\"4\" /> <path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" /> <path d=\"M16 3.13a4 4 0 0 1 0 7.75\" />","waspada":"<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" /> <path d=\"M12 8v4\" /> <path d=\"M12 16h.01\" />","pulih":"<path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\" /> <path d=\"M12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.79 0l2.96 2.66\" /> <path d=\"m18 15-2-2\" /> <path d=\"m15 18-2-2\" />","absen":"<path d=\"M8 2v4\" /> <path d=\"M16 2v4\" /> <rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\" /> <path d=\"M3 10h18\" /> <path d=\"m9 16 2 2 4-4\" />","wa":"<path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22Z\" />","qr":"<rect width=\"5\" height=\"5\" x=\"3\" y=\"3\" rx=\"1\" /> <rect width=\"5\" height=\"5\" x=\"16\" y=\"3\" rx=\"1\" /> <rect width=\"5\" height=\"5\" x=\"3\" y=\"16\" rx=\"1\" /> <path d=\"M21 16h-3a2 2 0 0 0-2 2v3\" /> <path d=\"M21 21v.01\" /> <path d=\"M12 7v3a2 2 0 0 1-2 2H7\" /> <path d=\"M3 12h.01\" /> <path d=\"M12 3h.01\" /> <path d=\"M12 16v.01\" /> <path d=\"M16 12h1\" /> <path d=\"M21 12v.01\" /> <path d=\"M12 21v-1\" />","kanan":"<path d=\"m9 18 6-6-6-6\" />","menu":"<circle cx=\"12\" cy=\"12\" r=\"1\" /> <circle cx=\"12\" cy=\"5\" r=\"1\" /> <circle cx=\"12\" cy=\"19\" r=\"1\" />","keluar":"<path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\" /> <polyline points=\"16 17 21 12 16 7\" /> <line x1=\"21\" x2=\"9\" y1=\"12\" y2=\"12\" />","muat":"<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\" /> <path d=\"M21 3v5h-5\" /> <path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\" /> <path d=\"M8 16H3v5\" />","cek":"<path d=\"M20 6 9 17l-5-5\" />","gerbang":"<path d=\"M13 4h3a2 2 0 0 1 2 2v14\" /> <path d=\"M2 20h3\" /> <path d=\"M13 20h9\" /> <path d=\"M10 12v.01\" /> <path d=\"M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z\" />","cari":"<circle cx=\"11\" cy=\"11\" r=\"8\" /> <path d=\"m21 21-4.3-4.3\" />","surat":"<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\" /> <path d=\"M14 2v4a2 2 0 0 0 2 2h4\" /> <path d=\"M10 9H8\" /> <path d=\"M16 13H8\" /> <path d=\"M16 17H8\" />","jam":"<circle cx=\"12\" cy=\"12\" r=\"10\" /> <polyline points=\"12 6 12 12 16 14\" />","awas":"<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\" /> <path d=\"M12 9v4\" /> <path d=\"M12 17h.01\" />","orang":"<circle cx=\"12\" cy=\"8\" r=\"5\" /> <path d=\"M20 21a8 8 0 0 0-16 0\" />","lainnya":"<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\" /> <rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\" /> <rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\" /> <rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\" />","ekskul":"<path d=\"M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15\" /> <path d=\"M11 12 5.12 2.2\" /> <path d=\"m13 12 5.88-9.8\" /> <path d=\"M8 7h8\" /> <circle cx=\"12\" cy=\"17\" r=\"5\" /> <path d=\"M12 18v-2h-.5\" />","kirim":"<path d=\"M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z\" /> <path d=\"m21.854 2.147-10.94 10.939\" />"};

  IKON.foto = '<path d="M3 7V5a2 2 0 0 1 2-2h2" /> <path d="M17 3h2a2 2 0 0 1 2 2v2" /> <path d="M21 17v2a2 2 0 0 1-2 2h-2" /> <path d="M7 21H5a2 2 0 0 1-2-2v-2" /> <path d="M8 14s1.5 2 4 2 4-2 4-2" /> <path d="M9 9h.01" /> <path d="M15 9h.01" />';
  IKON.kamera = '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" /> <circle cx="12" cy="13" r="3" />';
  IKON.tablet = '<rect width="16" height="20" x="4" y="2" rx="2" ry="2" /> <line x1="12" x2="12.01" y1="18" y2="18" />';
  IKON.kartu = '<rect width="20" height="14" x="2" y="5" rx="2" /> <circle cx="8" cy="11" r="2" /> <path d="M5 16c.6-1.6 1.7-2.4 3-2.4s2.4.8 3 2.4" /> <path d="M14 10h5" /> <path d="M14 14h3" />';
  IKON.bintang = '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />';
  IKON.tambah = '<path d="M5 12h14" /> <path d="M12 5v14" />';
  IKON.restorasi = '<rect width="8" height="4" x="8" y="2" rx="1" ry="1" /> <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /> <path d="m9 14 2 2 4-4" />';
  IKON.titipan = '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" /> <path d="M12 22V12" /> <path d="m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7" /> <path d="m7.5 4.27 9 5.15" />';
  IKON.pembinaan = '<path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5" /> <path d="M16 2v4" /> <path d="M8 2v4" /> <path d="M3 10h5" /> <path d="M17.5 17.5 16 16.3V14" /> <circle cx="16" cy="16" r="6" />';

  const MENU = [
    { id: 'beranda', label: 'Beranda', ikon: 'beranda', judul: 'Beranda', boleh: () => true },
    { id: 'lapor', label: 'Lapor', ikon: 'lapor', judul: 'Lapor pelanggaran', boleh: (a) => a.catat !== false },
    { id: 'kotak', label: 'Kotak Masuk', ikon: 'kotak', judul: 'Kotak Masuk', boleh: (a) => a.tindakLanjut, ket: 'Kasus yang diteruskan kepada Anda' },
    { id: 'verifikasi', label: 'Verifikasi', ikon: 'foto', judul: 'Verifikasi foto scan', boleh: (a) => a.verifikasi, ket: 'Cocokkan foto scan gerbang dengan foto murid' },
    { id: 'siswa', label: 'Murid', ikon: 'siswa', judul: 'Riwayat murid', boleh: (a) => a.riwayat, ket: 'Poin, kehadiran, dan pembinaan per murid' },
    { id: 'waspada', label: 'Waspada', ikon: 'waspada', judul: 'Waspada', boleh: (a) => a.zona, ket: 'Murid yang poinnya mencapai level tindakan' },
    { id: 'pembinaan', label: 'Pembinaan', ikon: 'pembinaan', judul: 'Masa pembinaan', boleh: (a) => a.program, ket: 'Jadwal pembinaan dan skorsing per hari sekolah' },
    { id: 'layanan', label: 'Pantauan BK', ikon: 'pulih', judul: 'Pantauan dan rujukan BK', boleh: (a) => a.layananBK || a.polaBK || a.sinyalBK || a.rujukBK, ket: 'Rujuk ke BK, tren pelanggaran, kehadiran, dan deteksi dini' },
    { id: 'restorasi', label: 'Restorasi', ikon: 'restorasi', judul: 'Restorasi', boleh: (a) => a.restorasi, ket: 'Catat kehadiran dan kegiatan murid restorasi, Kartu Kendali' },
    { id: 'pulih', label: 'Pulih', ikon: 'pulih', judul: 'Pulih', boleh: (a) => a.pemulihan, ket: 'Program fisik dan pembinaan lain' },
    { id: 'titipan', label: 'Titipan', ikon: 'titipan', judul: 'Titipan HP dan barang', boleh: (a) => a.titipan, ket: 'HP dan barang sitaan: catat, tanda terima, pengembalian' },
    { id: 'absen', label: 'Izin', ikon: 'absen', judul: 'Izin, sakit, pulang, UKS', boleh: (a) => a.izin, ket: 'Izin tidak masuk, pulang awal dijemput, istirahat di UKS, dispensasi' },
    { id: 'ekskul', label: 'Ekskul', ikon: 'ekskul', judul: 'Absensi ekskul', boleh: (a) => a.ekskul, ket: 'Kehadiran anggota ekstrakurikuler yang Anda bina' },
    { id: 'akun', label: 'Akun guru', ikon: 'siswa', judul: 'Kelola akun guru', boleh: (a) => a.akun, ket: 'Email, peran, dan kelas wali setiap guru' },
    { id: 'bintang', label: 'Bintang Pagi', ikon: 'bintang', judul: 'Bintang Pagi', boleh: (a) => a.bintang, ket: 'Murid yang konsisten datang pagi, per murid dan per kelas' },
    { id: 'kartu', label: 'Kartu presensi', ikon: 'kartu', judul: 'Kartu Presensi Digital', boleh: (a) => a.akun, ket: 'Cetak kartu ber-QR depan dan belakang, template Canva' },
  ];
  // Menu per ruang kerja. Hak sebenarnya tetap diperiksa server untuk ruang yang dipilih.
  const RUANG_MENU = {
    wali: ['beranda', 'lapor', 'kotak', 'verifikasi', 'siswa', 'waspada', 'layanan', 'pembinaan', 'restorasi', 'absen', 'titipan', 'bintang'],
    bk: ['beranda', 'layanan', 'lapor', 'siswa', 'absen', 'bintang'],
    tatib: ['beranda', 'lapor', 'kotak', 'restorasi', 'verifikasi', 'siswa', 'waspada', 'pembinaan', 'pulih', 'titipan', 'layanan', 'absen', 'bintang'],
    wakasek: ['beranda', 'lapor', 'kotak', 'verifikasi', 'siswa', 'waspada', 'pembinaan', 'restorasi', 'titipan', 'layanan', 'bintang'],
    kepsek: ['beranda', 'siswa', 'waspada', 'layanan', 'bintang'],
    pantau: ['beranda', 'siswa', 'waspada', 'bintang'],
    piket: ['beranda', 'absen', 'lapor', 'restorasi', 'titipan'],
    olahraga: ['beranda', 'restorasi', 'lapor', 'pulih', 'titipan'],
    agama: ['beranda', 'restorasi', 'lapor', 'pulih', 'titipan'],
    ekskul: ['ekskul', 'lapor'],
    admin: ['akun', 'kartu'],
    mapel: ['beranda', 'lapor', 'restorasi', 'titipan', 'layanan'],
  };
  /** Nama menu yang disesuaikan per ruang kerja. */
  const MENU_RUANG = {
    bk: {
      layanan: { label: 'Layanan BK', judul: 'Layanan BK', ket: 'Rujukan dari wali kelas dan Tim Tatib, tren pelanggaran, dan pantauan kehadiran murid' },
      kotak: { label: 'Layanan BK', judul: 'Permintaan layanan BK', ket: 'Murid yang dirujuk untuk layanan konseling' },
      pulih: { label: 'Konseling', judul: 'Catatan layanan konseling', ket: 'Konseling individu, kelompok, dan tindak lanjut pengentasan' }
    },
    agama: { pulih: { label: 'Spiritual', judul: 'Pembinaan spiritual', ket: 'Sholat berjamaah, baca Yasin, BTQ untuk murid binaan' } },
    olahraga: { pulih: { label: 'Fisik', judul: 'Pembinaan fisik', ket: 'Program fisik untuk murid binaan' } },
    piket: {}
  };
  /** Istilah layanan BK: fokus pengentasan masalah, bukan penanganan kasus. */
  const ISTILAH_BK = [
    [/Tidak ada kasus yang menunggu\. Kasus baru muncul di sini saat siswa naik ke tangga Anda\./g, 'Tidak ada murid yang menunggu layanan. Murid yang dirujuk ke BK muncul di sini.'],
    [/(\d+) kasus menunggu tindakan Anda\. Rekomendasinya ada di setiap kartu\./g, '$1 murid menunggu layanan konseling. Saran layanannya ada di setiap kartu.'],
    [/Kasus 30 hari terakhir yang ditangani tangga di atas Anda\. Cukup diketahui, tidak perlu tindakan\./g, 'Rujukan 30 hari terakhir yang ditangani pihak lain. Cukup diketahui, tidak perlu layanan.'],
    [/Kasus yang sudah ditindaklanjuti dalam 60 hari terakhir\./g, 'Murid yang sudah mendapat layanan dalam 60 hari terakhir.'],
    [/Belum ada kasus selesai dalam 60 hari terakhir\./g, 'Belum ada layanan yang tuntas dalam 60 hari terakhir.'],
    [/Yang perlu Anda lakukan/g, 'Saran layanan'],
    [/>Tindak lanjuti</g, '>Beri layanan<'],
    [/>Simpan tindak lanjut</g, '>Simpan layanan<'],
    [/Tindakan yang sudah dilakukan/g, 'Layanan yang sudah diberikan'],
    [/Contoh: siswa dipanggil, orang tua dihubungi lewat WA/g, 'Contoh: konseling individu, murid menyusun rencana perbaikan diri, orang tua diajak konsultasi'],
    [/<strong>Selesai<\/strong><small>Kasus ditutup di tangga ini\.<\/small>/g, '<strong>Terentaskan</strong><small>Masalah murid sudah teratasi lewat layanan BK.</small>'],
    [/<strong>Naikkan ke tangga lain<\/strong><small>Bila siswa perlu ditangani peran lain\.<\/small>/g, '<strong>Rujuk ke pihak lain</strong><small>Bila murid perlu ditangani wali kelas, Tim Tatib, atau pimpinan.</small>'],
    [/, ditangani /g, ', dilayani '],
    [/Kejadian: /g, 'Permasalahan: ']
  ];
  const istilah = (teks) => (S.ruang === 'bk' ? ISTILAH_BK.reduce((t, x) => t.replace(x[0], x[1]), teks) : teks);
  const KET_RUANG = {
    wali: 'Murid kelas Anda: keterlambatan, kasus, verifikasi foto, dan pembinaan.',
    bk: 'Rujukan dari wali kelas dan Tim Tatib, tren pelanggaran, dan pantauan kehadiran murid.',
    tatib: 'Kasus berat, Waspada, Surat Peringatan (SP), masa pembinaan, dan kios gerbang.',
    wakasek: 'Waka Kesiswaan: kasus tangga pimpinan dan pemantauan kedisiplinan sekolah.',
    kepsek: 'Ringkasan dan pemantauan sekolah. Ruang ini tidak untuk melapor atau menindak.',
    pantau: 'Ringkasan kedisiplinan sekolah untuk dipantau, seperti Kepala Sekolah.',
    piket: 'Tugas piket hari ini: absen manual, bantu kios, terlambat, izin pulang dan UKS.',
    olahraga: 'Program fisik yang ditugaskan kepada Anda.',
    agama: 'Pembinaan spiritual murid binaan: sholat berjamaah, baca Yasin, BTQ.',
    ekskul: 'Absensi dan dokumentasi ekskul yang Anda bina.',
    admin: 'Menambah email guru dan mengatur aksesnya.',
    mapel: 'Melapor pelanggaran yang Anda temukan.',
  };

  const $ = (id) => document.getElementById(id);
  const S = {
    sesi: null, guru: null, akses: {}, ruang: '', daftarRuang: [],
    siswa: new Map(), master: new Map(), panduan: {}, eskalasi: [], tangga: [], templat: {}, sekolah: '', batasMasuk: '',
    tab: 'beranda', siap: {}, menu: [], menunggu: 0, wa: { aktif: false },
    kamera: null, scanCb: null, scanTerus: false, scanTerakhir: { teks: '', waktu: 0 }, foto: new Map(),
  };

  /* ---------------- Bantu ---------------- */
  const esc = (v) => String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ikon = (n) => '<span class="ik" aria-hidden="true"><svg viewBox="0 0 24 24">' + (IKON[n] || '') + '</svg></span>';
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() :
    'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16);
    }));
  const fmtTanggal = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' });
  const hariIni = (geser) => fmtTanggal.format(new Date(Date.now() + (geser || 0) * 86400000));
  const inisial = (nama) => String(nama || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0].toUpperCase()).join('');
  const punya = (daftar) => (S.guru && S.guru.peran || []).some((p) => daftar.indexOf(p) > -1);
  const luas = () => punya(['BK', 'Tim Tatib', 'Wakasek', 'Kepala Sekolah']);
  const rapat = (t) => String(t || '').toLowerCase().replace(/\s+/g, '');
  const namaPendek = (n) => String(n || '').split(',')[0].trim();
  const kelasKat = (k) => /^Berat/.test(k || '') ? 'k-berat' : /^Sedang/.test(k || '') ? 'k-sedang' : 'k-ringan';

  const simpan = {
    get(k, b) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : b; } catch (e) { return b; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* penuh/diblokir */ } },
    hapus(k) { try { localStorage.removeItem(k); } catch (e) { /* abaikan */ } },
  };
  const sesiTab = {
    get(k) { try { const v = sessionStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* abaikan */ } },
    hapus(k) { try { sessionStorage.removeItem(k); } catch (e) { /* abaikan */ } },
  };

  let timerToast = null;
  function toast(teks, jenis, ms) {
    const t = $('toast');
    t.className = 'toast' + (jenis ? ' ' + jenis : '');
    t.textContent = teks;
    t.hidden = false;
    clearTimeout(timerToast);
    timerToast = setTimeout(() => { t.hidden = true; }, ms || 3200);
  }

  function labelLevel(l) { return l > 0 ? 'Level ' + l : 'Aman'; }
  function lencanaLevel(l) { return '<span class="level l' + (l || 0) + '">' + labelLevel(l) + '</span>'; }
  function levelDari(total) { let lv = 0; S.eskalasi.forEach((e) => { if (total >= e.ambang) lv = Math.max(lv, e.level); }); return lv; }
  function infoLevel(l) { return S.eskalasi.filter((e) => e.level === l)[0] || null; }
  function tanggaPeran(p) { return p === 'Wali Kelas' ? 2 : p === 'Tim Tatib' ? 4 : (p === 'Wakasek' || p === 'Kepala Sekolah') ? 5 : 0; }
  function tembusanUntuk(t) { const o = []; for (let i = 2; i < t && i <= 4; i++) if (i !== 3) o.push(NAMA_TANGGA[i]); return o; }
  function pegangPeran(ke, s) {
    if (ke === 'Wali Kelas') return punya(['Wali Kelas']) && !!S.guru.kelasWali && !!s && s.kelas === S.guru.kelasWali;
    if (ke === 'Wakasek' || ke === 'Kepala Sekolah') return punya(['Wakasek', 'Kepala Sekolah']);
    return punya([ke]);
  }
  function tugasTangga(t) { const x = S.tangga.filter((y) => y.tangga === t)[0]; return x ? x.tugas : ''; }
  const sebutDaftar = (arr) => {
    const n = arr.map((x) => SEBUT_TANGGA[tanggaPeran(x)] || x);
    return n.length > 1 ? n.slice(0, -1).join(', ') + ' dan ' + n[n.length - 1] : n.join('');
  };
  const kapital = (t) => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;

  /** Lima anak tangga; `aktif` diwarnai emas, tangga tembusan diberi garis. */
  function tanggaHtml(aktif, tembusan) {
    const tb = (tembusan || []).map(tanggaPeran);
    let h = '<ol class="tangga" aria-label="Tangga pembinaan' + (aktif ? ', posisi tangga ' + aktif : '') + '">';
    let no = 0;
    for (let t = 1; t <= 5; t++) {
      if (t === 3) continue;   // BK bukan anak tangga sanksi
      no++;
      const kls = t === aktif ? 'ini' : tb.indexOf(t) > -1 ? 'tembus' : t < aktif ? 'lewat' : '';
      h += '<li class="' + kls + '"><span class="anak">' + no + '</span><span class="peran">' + LABEL_TANGGA[t] + '</span></li>';
    }
    return h + '</ol>';
  }

  /** Meter poin 0–batas akhir dengan garis di setiap ambang level. */
  function meterHtml(poin, level) {
    const maks = S.eskalasi.length ? S.eskalasi[S.eskalasi.length - 1].ambang : 100;
    const pos = (v) => Math.max(0, Math.min(100, v / maks * 100)).toFixed(1) + '%';
    const berikut = S.eskalasi.filter((e) => e.ambang > poin)[0];
    let h = '<div class="meter lv' + (level || 0) + '"><div class="meter-kepala"><span><b>' + poin + '</b> poin ' + lencanaLevel(level) + '</span>' +
      '<span>' + (berikut ? 'Level ' + berikut.level + ' pada ' + berikut.ambang : 'Batas akhir') + '</span></div>' +
      '<div class="meter-batang" role="img" aria-label="' + poin + ' dari ' + maks + ' poin"><div class="meter-isi" style="width:' + pos(poin) + '"></div>';
    S.eskalasi.forEach((e) => { h += '<span class="meter-tanda" style="left:' + pos(e.ambang) + '"></span>'; });
    h += '</div><div class="meter-skala" aria-hidden="true">';
    S.eskalasi.forEach((e) => { h += '<span style="left:' + pos(e.ambang) + '">' + e.ambang + '</span>'; });
    return h + '</div></div>';
  }

  function isiTemplat(t, d) { return String(t || '').replace(/\{(\w+)\}/g, (m, k) => (k in d ? d[k] : m)); }
  function waLink(no, teks) { return 'https://wa.me/' + no + '?text=' + encodeURIComponent(teks); }
  /** Tombol WA: membuka WhatsApp dengan pesan siap kirim, lalu mencatat ke Log_WA. */
  function tombolWa(no, teks, label, data, sudah) {
    if (!no) return '<span class="wa-kosong">No. WA belum diisi</span>';
    return '<a class="tombol-wa' + (sudah ? ' sudah' : '') + '" href="' + esc(waLink(no, teks)) + '" target="_blank" rel="noopener" data-wa="' +
      esc(JSON.stringify(data)) + '">' + ikon(sudah ? 'cek' : 'wa') + esc(label) + '</a>';
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-wa]');
    if (!a) return;
    let d = {};
    try { d = JSON.parse(a.dataset.wa); } catch (er) { return; }
    a.classList.add('sudah');
    api('tatib.tandaiWA', d).then((r) => {
      document.dispatchEvent(new CustomEvent('wa-dibuka', { detail: Object.assign({}, d, r) }));
    }).catch(() => { /* tautan tetap terbuka; status menyusul */ });
  });

  /* ---------------- API ---------------- */
  async function api(aksi, data) {
    if (!CFG.API_URL) throw new Error('API_URL di config.js belum diisi.');
    const isi = Object.assign({ aksi: aksi, sesi: S.sesi }, S.ruang ? { ruang: S.ruang } : {}, data || {});
    let res;
    try {
      res = await fetch(CFG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(isi), redirect: 'follow' });
    } catch (e) {
      throw Object.assign(new Error('Tidak ada sinyal ke server. Coba lagi.'), { jaringan: true });
    }
    if (!res.ok) throw Object.assign(new Error('Server menjawab ' + res.status + '. Coba lagi.'), { jaringan: true });
    let j;
    try { j = await res.json(); } catch (e) {
      throw Object.assign(new Error('Jawaban server tidak terbaca. Coba lagi sebentar lagi.'), { jaringan: true });
    }
    if (!j.ok) {
      if (j.kode === 'TIDAK_TERDAFTAR') j.pesan = pesanBelumTerdaftar(j.pesan);
      if (j.kode === 'SESI' || j.kode === 'TIDAK_TERDAFTAR') { hapusSesi(); tampilLogin(j.pesan); }
      throw Object.assign(new Error(j.pesan || 'Permintaan ditolak server.'), { kode: j.kode });
    }
    return j.data;
  }
  /** Pesan untuk akun Google yang emailnya belum ada di tab Guru. */
  function pesanBelumTerdaftar(pesan) {
    const m = /Email (\S+@\S+)/.exec(pesan || '');
    return 'Email ' + (m ? m[1] + ' ' : '') + 'belum didaftarkan oleh Tim Tata Tertib. Silakan hubungi Tim Tata Tertib. ' +
      'Bila baru saja didaftarkan, tunggu 5 menit lalu coba lagi.';
  }

  /* ---------------- Login ---------------- */
  function tampilLogin(pesan) {
    tutupScan();
    $('layar-utama').hidden = true;
    $('layar-login').hidden = false;
    $('nama-sekolah').textContent = CFG.NAMA_SEKOLAH || '';
    $('login-pesan').textContent = pesan || '';
    if (!CFG.API_URL) { $('login-pesan').textContent = 'API_URL di config.js belum diisi.'; return; }
    if (!CFG.GOOGLE_CLIENT_ID) { $('login-pesan').textContent = 'GOOGLE_CLIENT_ID di config.js belum diisi.'; return; }
    siapkanGoogle();
  }
  let googleSiap = false;
  function siapkanGoogle() {
    const pasang = () => {
      if (!googleSiap) { google.accounts.id.initialize({ client_id: CFG.GOOGLE_CLIENT_ID, callback: (r) => masukDenganToken(r.credential) }); googleSiap = true; }
      $('tombol-google').innerHTML = '';
      google.accounts.id.renderButton($('tombol-google'), { theme: 'filled_blue', size: 'large', shape: 'pill', text: 'signin_with', locale: 'id', width: 280 });
    };
    if (window.google && google.accounts && google.accounts.id) { pasang(); return; }
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = pasang;
    s.onerror = () => { $('login-pesan').textContent = 'Login Google tidak bisa dimuat. Periksa sinyal, lalu muat ulang halaman.'; };
    document.head.appendChild(s);
  }
  async function masukDenganToken(idToken) {
    $('login-pesan').textContent = 'Memeriksa akun…';
    try {
      const d = await api('masuk', { idToken: idToken });
      S.sesi = d.sesi; S.guru = d.guru;
      simpan.set('smkt_sesi', { sesi: d.sesi, kedaluwarsa: d.kedaluwarsa, guru: d.guru });
      $('login-pesan').textContent = '';
      bukaUtama();
    } catch (e) { $('login-pesan').textContent = e.message; }
  }
  function hapusSesi() { S.sesi = null; S.guru = null; S.ruang = ''; simpan.hapus('smkt_sesi'); simpan.hapus('smkt_ruang'); simpan.hapus('smkt_tatib_awal'); simpan.hapus('smkt_tatib_beranda'); sesiTab.hapus('smkt_tatib_awal'); }
  // Data terakhir disimpan di perangkat agar aplikasi langsung tampil, lalu diperbarui diam-diam dari server.
  const UMUR_SIMPANAN = 12 * 3600 * 1000;
  function simpananCocok(o) { return o && o.sesi === S.sesi && (o.ruang || '') === S.ruang && o.data && Date.now() - (o.waktu || 0) < UMUR_SIMPANAN; }
  async function keluar() {
    tutupMenu();
    if (!confirm('Keluar dari aplikasi? Data murid di HP ini akan dihapus.')) return;
    try { await api('keluar'); } catch (e) { /* tetap keluar */ }
    hapusSesi();
    try { indexedDB.deleteDatabase('smkt-gerbang'); } catch (e) { /* abaikan */ }
    simpan.hapus('smkt_waktu_sinkron');
    try { Object.keys(localStorage).forEach((k) => { if (k.indexOf('smkt_log_') === 0) simpan.hapus(k); }); } catch (e) { /* abaikan */ }
    if (window.google && google.accounts && google.accounts.id) google.accounts.id.disableAutoSelect();
    history.replaceState(null, '', location.pathname);
    location.reload();
  }

  /* ---------------- Kerangka: data awal, navigasi ---------------- */
  async function bukaUtama() {
    $('layar-login').hidden = true;
    $('layar-utama').hidden = false;
    const cache = simpan.get('smkt_tatib_awal', null);
    if (simpananCocok(cache)) {
      terapkanAwal(cache.data);
      buka(halamanDariHash());
      muatAwal(true);
    } else {
      await muatAwal(false);
    }
  }
  async function muatAwal(diam) {
    if (!diam) { $('memuat').hidden = false; $('memuat').textContent = 'Memuat data…'; }
    try {
      const d = await api('tatib.awal');
      try { simpan.set('smkt_tatib_awal', { sesi: S.sesi, ruang: d.ruangAktif || '', waktu: Date.now(), data: d }); } catch (e) { /* penyimpanan penuh */ }
      terapkanAwal(d);
      const st = simpan.get('smkt_sesi', null);
      if (st) { st.guru = Object.assign({}, st.guru, d.guru); simpan.set('smkt_sesi', st); }
      if (!diam) buka(halamanDariHash());
    } catch (e) {
      if (diam || e.kode === 'SESI' || e.kode === 'TIDAK_TERDAFTAR') return;
      $('memuat').hidden = false;
      $('memuat').innerHTML = esc(e.message) + '<br><button type="button" class="tautan" id="coba-lagi">Coba lagi</button>';
      $('coba-lagi').addEventListener('click', () => muatAwal(false));
    }
  }
  function terapkanAwal(d) {
    S.guru = d.guru; S.akses = d.akses || {};
    S.daftarRuang = d.ruang || [];
    if ((d.ruangAktif || '') !== S.ruang) { S.ruang = d.ruangAktif || ''; simpan.set('smkt_ruang', S.ruang); }
    S.siswa = new Map((d.siswa || []).map((s) => [s.nis, s]));
    S.master = new Map((d.master || []).map((m) => [m.id, m]));
    S.panduan = d.panduan || {}; S.eskalasi = d.eskalasi || []; S.tangga = d.tangga || [];
    S.templat = d.templatWA || {}; S.sekolah = d.sekolah || CFG.NAMA_SEKOLAH || ''; S.batasMasuk = d.batasMasuk || '';
    S.wa = d.waOtomatis || { aktif: false };
    const izinRuang = RUANG_MENU[S.ruang];
    S.menu = MENU.filter((m) => m.boleh(S.akses) && (!izinRuang || izinRuang.indexOf(m.id) > -1));
    if (izinRuang) S.menu.sort((a, b) => izinRuang.indexOf(a.id) - izinRuang.indexOf(b.id));
    const ubahan = MENU_RUANG[S.ruang] || {};
    S.menu = S.menu.map((m) => {
      if (ubahan[m.id]) return Object.assign({}, m, ubahan[m.id]);
      if (m.id === 'pembinaan' && !S.akses.aturProgram) return Object.assign({}, m, { judul: 'Murid dalam pembinaan', ket: 'Hanya pantau: skorsing dan program khusus murid' });
      return m;
    });
    renderRuang();
    $('tombol-lapor-besar').hidden = S.akses.catat === false;
    $('menu-gerbang').hidden = !S.guru.bolehGerbang;
    $('menu-ujiwa').hidden = !(S.wa.aktif && punya(['Tim Tatib', 'Wakasek', 'Kepala Sekolah']));
    $('menu-kios').hidden = !S.akses.kios;
    $('sisi-sekolah').textContent = S.sekolah;
    bangunNav();
    aturLencana(d.menunggu || 0);
    $('memuat').hidden = true;
    if (S.guru.kelasGanda && !sesiTab.get('smkt_ganda')) {
      sesiTab.set('smkt_ganda', 1);
      toast('Kelas wali Anda belum aktif: ' + S.guru.kelasGanda + ' di tab Guru. Satu kelas hanya satu wali; hubungi Tim Tata Tertib.', 'galat', 9000);
    }
  }
  function bangunNav() {
    const nav = $('nav-bawah');
    const utama = S.menu.length <= 5 ? S.menu : S.menu.slice(0, 4);
    const sisa = S.menu.length <= 5 ? [] : S.menu.slice(4);
    nav.innerHTML = utama.map((m) => '<a href="#' + m.id + '" data-tab="' + m.id + '">' + ikon(m.ikon) + '<span class="lbl">' + m.label + '</span>' +
      (m.id === 'kotak' ? '<span class="badge" data-lencana hidden></span>' : '') + '</a>').join('') +
      (sisa.length ? '<button type="button" id="nav-lainnya" data-tab="lainnya" aria-haspopup="dialog">' + ikon('lainnya') + '<span class="lbl">Lainnya</span></button>' : '');
    nav.hidden = S.menu.length < 2;
    $('lembar-daftar').innerHTML = sisa.map((m) => '<a href="#' + m.id + '">' + ikon(m.ikon) + '<span>' + m.label + '<small>' + esc(m.ket || '') + '</small></span></a>').join('');
    // Laptop: semua menu di samping, beserta tombol akun.
    $('sisi-nav').innerHTML = S.menu.map((m) => '<a href="#' + m.id + '" data-tab="' + m.id + '">' + ikon(m.ikon) + '<span>' + m.label + '</span>' +
      (m.id === 'kotak' ? '<span class="badge" data-lencana hidden></span>' : '') + '</a>').join('');
    const g = S.guru || {};
    const rk = S.daftarRuang.filter((r) => r.kode === S.ruang)[0];
    $('sisi-akun').innerHTML = '<div class="nama">' + esc(namaPendek(g.nama)) + '</div><div class="peran">' +
      esc(rk ? rk.nama : (g.peran || []).map((p) => (p === 'Wali Kelas' && g.kelasWali ? 'Wali ' + g.kelasWali : p)).join(', ')) + '</div>' +
      (g.bolehGerbang ? '<a href="./">' + ikon('gerbang') + 'Buka Gerbang</a>' : '') +
      (S.akses.kios ? '<button type="button" data-aksi="kios">' + ikon('tablet') + 'Kios gerbang</button>' : '') +
      (S.wa.aktif && punya(['Tim Tatib', 'Wakasek', 'Kepala Sekolah']) ? '<button type="button" data-aksi="ujiwa">' + ikon('wa') + 'Kirim WA uji</button>' : '') +
      '<button type="button" data-aksi="perbarui">' + ikon('muat') + 'Perbarui data</button>' +
      '<button type="button" data-aksi="keluar">' + ikon('keluar') + 'Keluar</button>';
  }
  function aturLencana(n) {
    S.menunggu = n;
    document.querySelectorAll('[data-lencana]').forEach((b) => { b.hidden = !n; b.textContent = n > 99 ? '99+' : String(n); });
    const sg = $('seg-menunggu'); sg.hidden = !n; sg.textContent = String(n);
  }
  function halamanDariHash() {
    const h = (location.hash || '').replace('#', '');
    return MENU.some((m) => m.id === h) ? h : (sesiTab.get('smkt_tatib_tab') || 'beranda');
  }
  function buka(nama) {
    const m = S.menu.filter((x) => x.id === nama)[0] || S.menu[0];
    if (!m) return;
    nama = m.id;
    S.tab = nama;
    document.body.dataset.tab = nama;
    sesiTab.set('smkt_tatib_tab', nama);
    if (location.hash !== '#' + nama) history.replaceState(null, '', '#' + nama);
    $('judul-halaman').textContent = m.judul;
    $('lembar-lainnya').hidden = true;
    const diNav = !!document.querySelector('#nav-bawah a[data-tab="' + nama + '"]');
    document.querySelectorAll('#nav-bawah [data-tab], #sisi-nav [data-tab]').forEach((x) => {
      const aktif = x.dataset.tab === nama || (x.dataset.tab === 'lainnya' && !diNav && !x.closest('#sisi-nav'));
      if (aktif) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current');
    });
    document.querySelectorAll('.panel').forEach((p) => { p.hidden = p.id !== 'p-' + nama; });
    ({ bintang: muatBintang, kartu: muatKartu, akun: muatAkun, beranda: muatBeranda, lapor: initLapor, kotak: muatTL, verifikasi: muatVerifikasi, siswa: initRiwayat, waspada: muatZona, pembinaan: muatProgram, pulih: muatPulih, absen: bukaAbsen, ekskul: muatEkskul, restorasi: () => muatRestorasi(), titipan: muatTitipan, layanan: muatLayanan })[nama]();
    window.scrollTo(0, 0);
  }

  function bukaMenu() {
    const g = S.guru || {};
    const rk = S.daftarRuang.filter((r) => r.kode === S.ruang)[0];
    $('menu-info').textContent = g.nama + (rk ? '. Bekerja sebagai ' + rk.nama : ': ' + (g.peran || []).join(', ') + (g.kelasWali ? ', wali kelas ' + g.kelasWali : ''));
    $('menu').hidden = false; $('tombol-menu').setAttribute('aria-expanded', 'true');
  }
  function tutupMenu() { $('menu').hidden = true; $('tombol-menu').setAttribute('aria-expanded', 'false'); }


  /* ---------------- Ruang kerja per peran ---------------- */
  function renderRuang() {
    const daftar = S.daftarRuang, kini = daftar.filter((r) => r.kode === S.ruang)[0];
    const ganda = daftar.length > 1;
    const tb = $('ruang-tombol');
    tb.hidden = !kini || !ganda;
    tb.disabled = !ganda;
    tb.innerHTML = kini ? '<span class="ruang-label">Sebagai</span><strong>' + esc(kini.nama) + '</strong>' + (ganda ? '<span class="ruang-panah" aria-hidden="true">▾</span>' : '') : '';
    tb.setAttribute('aria-label', kini ? 'Ruang kerja: ' + kini.nama + (ganda ? '. Ganti ruang kerja' : '') : 'Ruang kerja');
    const isi = daftar.map((r) => '<button type="button" role="menuitemradio" aria-checked="' + (r.kode === S.ruang) + '" data-ruang="' + esc(r.kode) + '">' +
      '<strong>' + esc(r.nama) + '</strong><small>' + esc(KET_RUANG[r.kode] || '') + '</small></button>').join('');
    $('ruang-daftar').innerHTML = isi;
    $('sisi-ruang').hidden = !ganda;
    $('sisi-ruang').innerHTML = ganda ? '<span class="sisi-ruang-judul">Bekerja sebagai</span>' + daftar.map((r) =>
      '<button type="button" data-ruang="' + esc(r.kode) + '" aria-pressed="' + (r.kode === S.ruang) + '">' + esc(r.nama) + '</button>').join('') : '';
  }
  function gantiRuang(kode) {
    $('ruang-menu').hidden = true;
    if (!kode || kode === S.ruang) return;
    S.ruang = kode;
    simpan.set('smkt_ruang', kode);
    sesiTab.hapus('smkt_tatib_awal'); sesiTab.hapus('smkt_tatib_tab'); simpan.hapus('smkt_tatib_beranda');
    history.replaceState(null, '', location.pathname + location.search);
    location.reload();
  }
  function pasangRuang() {
    $('ruang-tombol').addEventListener('click', (e) => {
      e.stopPropagation();
      if (S.daftarRuang.length < 2) return;
      const m = $('ruang-menu'); m.hidden = !m.hidden;
      $('ruang-tombol').setAttribute('aria-expanded', String(!m.hidden));
      if (!m.hidden) { tutupMenu(); const b = m.querySelector('[aria-checked="true"]') || m.querySelector('button'); if (b) b.focus(); }
    });
    [$('ruang-daftar'), $('sisi-ruang')].forEach((el) => el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ruang]'); if (b) gantiRuang(b.dataset.ruang);
    }));
    document.addEventListener('click', (e) => { if (!$('ruang-menu').hidden && !e.target.closest('#ruang-menu')) $('ruang-menu').hidden = true; });
  }

  /* =================================================================
   *  KELOLA AKUN GURU (Administrator)
   * ================================================================= */
  const AK = { data: null, saring: 'semua', cari: '', edit: null, menyimpan: false };
  const PERAN_KET = {
    'Guru Mapel Umum': 'Melapor pelanggaran', 'Guru Mapel Olahraga': 'Melapor dan memvalidasi pembinaan fisik',
    'Guru Mapel Agama': 'Melapor dan memvalidasi pembinaan spiritual', 'Guru Wali Kelas': 'Pilih kelasnya',
    'Guru Tata Tertib': 'Kasus berat, surat, masa pembinaan', 'Koordinator Tatib': 'Semua menu Tatib', 'Guru BK': 'Pilih jenjang binaan',
    'Waka Kesiswaan': 'Kasus tangga pimpinan, fungsi kesiswaan', 'Waka Kurikulum': 'Melihat ringkasan saja', 'Waka Sarpras': 'Melihat ringkasan saja',
    'Waka Humas': 'Melihat ringkasan saja', 'Kepala Sekolah': 'Memantau saja', 'Pembina Ekstrakurikuler': 'Pilih ekskulnya',
    'Staf Kependidikan': 'Melapor pelanggaran', 'Administrator': 'Mengelola akun guru dan kartu presensi'
  };
  async function muatBintang() {
    window.SMKT_TATIB = { api: api, toast: toast, esc: esc };
    if (!window.SMKTBintang) {
      await new Promise((ok, gagal) => { const sc = document.createElement('script'); sc.src = 'bintang.js?v=20261110c'; sc.onload = ok; sc.onerror = () => gagal(new Error('Gagal memuat menu Bintang Pagi')); document.head.appendChild(sc); })
        .catch((e) => toast(e.message, 'alfa'));
    }
    if (window.SMKTBintang) window.SMKTBintang.buka();
  }
  async function muatKartu() {
    window.SMKT_TATIB = { api: api, toast: toast, esc: esc };
    if (!window.SMKTKartu) {
      await new Promise((ok, gagal) => { const sc = document.createElement('script'); sc.src = 'kartu.js?v=20261111e'; sc.onload = ok; sc.onerror = () => gagal(new Error('Gagal memuat menu kartu')); document.head.appendChild(sc); })
        .catch((e) => toast(e.message, 'alfa'));
    }
    if (window.SMKTKartu) window.SMKTKartu.buka();
  }
  async function muatAkun() {
    if (!S.siap.akun) {
      S.siap.akun = true;
      $('ak-cari').addEventListener('input', (e) => { AK.cari = e.target.value.trim().toLowerCase(); renderAkun(); });
      $('ak-saring').addEventListener('click', (e) => {
        const b = e.target.closest('button[data-saring]'); if (!b) return;
        AK.saring = b.dataset.saring;
        $('ak-saring').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        renderAkun();
      });
      $('ak-daftar').addEventListener('click', (e) => { const b = e.target.closest('[data-baris]'); if (b) bukaFormAkun(Number(b.dataset.baris)); });
      $('ak-tambah').addEventListener('click', () => bukaFormAkun(0));
      $('ak-batal').addEventListener('click', tutupFormAkun);
      $('ak-simpan').addEventListener('click', simpanAkun);
      $('ak-peran').addEventListener('change', renderSyaratAkun);
      $('ak-riwayat-wadah').addEventListener('toggle', () => { if ($('ak-riwayat-wadah').open) muatRiwayatAkun(); });
    }
    $('ak-ket').textContent = 'Memuat daftar guru…';
    try { AK.data = await api('akun.daftar'); renderAkun(); }
    catch (e) { $('ak-ket').textContent = e.message; }
  }
  function renderAkun() {
    const d = AK.data; if (!d) return;
    const semua = d.guru;
    const tanpaEmail = semua.filter((g) => !g.email).length, nonaktif = semua.filter((g) => !g.aktif).length;
    $('ak-ket').textContent = semua.length + ' guru terdaftar' + (tanpaEmail ? ', ' + tanpaEmail + ' belum punya email sehingga belum bisa login' : '') +
      (nonaktif ? ', ' + nonaktif + ' nonaktif' : '') + '.';
    $('ak-n-email').textContent = tanpaEmail; $('ak-n-nonaktif').textContent = nonaktif;
    const daftar = semua.filter((g) => (AK.saring === 'semua' && g.aktif) || (AK.saring === 'email' && !g.email) || (AK.saring === 'nonaktif' && !g.aktif))
      .filter((g) => !AK.cari || (g.nama + ' ' + g.email + ' ' + g.kelasWali + ' ' + g.peran.join(' ')).toLowerCase().indexOf(AK.cari) > -1);
    $('ak-daftar').innerHTML = daftar.length ? daftar.map((g) => '<li><button type="button" class="ak-baris' + (g.aktif ? '' : ' nonaktif') + '" data-baris="' + g.baris + '">' +
      '<span class="ak-nama">' + esc(g.nama) + (g.email === d.saya ? ' <span class="tag">Anda</span>' : '') + '</span>' +
      '<span class="ak-email' + (g.email ? '' : ' kosong') + '">' + esc(g.email || 'Belum ada email, belum bisa login') + '</span>' +
      '<span class="ak-peran">' + g.peran.map((p) => '<span class="chip-peran' + (p === 'Administrator' ? ' admin' : '') + '">' +
        esc(p === 'Guru Wali Kelas' && g.kelasWali ? 'Wali ' + g.kelasWali : p === 'Guru BK' && g.bkJenjang.length ? 'BK kelas ' + g.bkJenjang.join(', ') : p) + '</span>').join('') +
      ((g.hariPiket || []).length ? '<span class="chip-peran">Piket ' + esc(g.hariPiket.join(', ')) + '</span>' : '') +
      (g.aktif ? '' : '<span class="chip-peran mati">Nonaktif</span>') + '</span></button></li>').join('')
      : '<li class="kosong">' + (AK.cari ? 'Tidak ada guru yang cocok dengan pencarian.' : 'Tidak ada guru di daftar ini.') + '</li>';
  }
  function bukaFormAkun(baris) {
    const d = AK.data; if (!d) return;
    const g = baris ? d.guru.filter((x) => x.baris === baris)[0] : null;
    if (baris && !g) return;
    AK.edit = g ? Object.assign({}, g) : { baris: 0, email: '', nama: '', nip: '', wa: '', peran: ['Guru Mapel Umum'], kelasWali: '', bkJenjang: [], ekskul: [], hariPiket: [], aktif: true };
    const e = AK.edit;
    $('ak-judul').textContent = g ? 'Atur akses ' + namaPendek(g.nama) : 'Tambah guru';
    $('ak-email').value = e.email; $('ak-nama').value = e.nama; $('ak-nip').value = e.nip; $('ak-wa').value = e.wa;
    $('ak-aktif').checked = e.aktif;
    $('ak-aktif-wadah').hidden = !g;
    const pemilik = {};
    d.guru.forEach((x) => { if (x.aktif && x.kelasWali && x.peran.indexOf('Guru Wali Kelas') > -1 && x.baris !== e.baris) pemilik[x.kelasWali] = namaPendek(x.nama); });
    $('ak-peran').innerHTML = d.pilihan.peran.map((p) => '<label class="opsi-peran"><input type="checkbox" value="' + esc(p) + '"' + (e.peran.indexOf(p) > -1 ? ' checked' : '') + '>' +
      '<span><strong>' + esc(p) + '</strong><small>' + esc(PERAN_KET[p] || '') + '</small></span></label>').join('');
    $('ak-kelas').innerHTML = '<option value="">Pilih kelas</option>' + d.pilihan.kelas.map((k) => '<option value="' + k + '"' + (k === e.kelasWali ? ' selected' : '') +
      (pemilik[k] ? ' disabled' : '') + '>' + k + (pemilik[k] ? ' (wali: ' + esc(pemilik[k]) + ')' : '') + '</option>').join('');
    $('ak-jenjang').innerHTML = d.pilihan.jenjang.map((j) => '<label class="centang-kecil"><input type="checkbox" value="' + j + '"' + (e.bkJenjang.indexOf(j) > -1 ? ' checked' : '') + '> Kelas ' + j + '</label>').join('');
    $('ak-ekskul').innerHTML = d.pilihan.ekskul.length ? d.pilihan.ekskul.map((x) => '<label class="centang-kecil"><input type="checkbox" value="' + esc(x) + '"' + (e.ekskul.indexOf(x) > -1 ? ' checked' : '') + '> ' + esc(x) + '</label>').join('')
      : '<p class="keterangan">Belum ada ekskul di tab Ekskul.</p>';
    $('ak-hari').innerHTML = (d.pilihan.hari || []).map((x) => '<label class="centang-kecil"><input type="checkbox" value="' + esc(x) + '"' + ((e.hariPiket || []).indexOf(x) > -1 ? ' checked' : '') + '> ' + esc(x) + '</label>').join('');
    $('ak-pesan').textContent = '';
    $('ak-simpan').disabled = false; $('ak-simpan').textContent = g ? 'Simpan perubahan' : 'Tambah guru';
    renderSyaratAkun();
    $('modal-akun').hidden = false;
    $('ak-' + (g ? 'email' : 'nama')).focus();
  }
  function peranTerpilih() { return Array.from($('ak-peran').querySelectorAll('input:checked')).map((x) => x.value); }
  function renderSyaratAkun() {
    const p = peranTerpilih();
    $('ak-kelas-wadah').hidden = p.indexOf('Guru Wali Kelas') === -1;
    $('ak-jenjang-wadah').hidden = p.indexOf('Guru BK') === -1;
    $('ak-ekskul-wadah').hidden = p.indexOf('Pembina Ekstrakurikuler') === -1;
    const saya = AK.edit && AK.edit.email && AK.edit.email === AK.data.saya;
    $('ak-diri').hidden = !saya;
  }
  function tutupFormAkun() { $('modal-akun').hidden = true; AK.edit = null; }
  async function simpanAkun() {
    if (AK.menyimpan || !AK.edit) return;
    const galat = (x) => { $('ak-pesan').textContent = x; };
    const e = AK.edit, peran = peranTerpilih();
    const isi = {
      baris: e.baris, emailLama: e.email, namaLama: e.nama,
      email: $('ak-email').value.trim(), nama: $('ak-nama').value.trim(), nip: $('ak-nip').value.trim(), wa: $('ak-wa').value.trim(),
      peran: peran, kelasWali: $('ak-kelas').value,
      bkJenjang: Array.from($('ak-jenjang').querySelectorAll('input:checked')).map((x) => Number(x.value)),
      ekskul: Array.from($('ak-ekskul').querySelectorAll('input:checked')).map((x) => x.value),
      hariPiket: Array.from($('ak-hari').querySelectorAll('input:checked')).map((x) => x.value),
      aktif: $('ak-aktif').checked
    };
    if (isi.nama.length < 3) { $('ak-nama').focus(); return galat('Tulis nama lengkap guru.'); }
    if (isi.email && !/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(isi.email)) { $('ak-email').focus(); return galat('Periksa penulisan email.'); }
    if (!peran.length) return galat('Pilih minimal satu peran.');
    if (peran.indexOf('Guru Wali Kelas') > -1 && !isi.kelasWali) { $('ak-kelas').focus(); return galat('Pilih kelas untuk Guru Wali Kelas.'); }
    if (peran.indexOf('Pembina Ekstrakurikuler') > -1 && !isi.ekskul.length) return galat('Pilih ekskul yang dibina.');
    AK.menyimpan = true;
    const b = $('ak-simpan'); b.disabled = true; b.textContent = 'Menyimpan…';
    try {
      const d = await api('akun.simpan', isi);
      tutupFormAkun();
      toast(d.aksi + ': ' + namaPendek(d.guru.nama) + '. Berlaku saat guru itu membuka atau memperbarui aplikasi.', 'hadir', 6000);
      await muatAkun();
      if ($('ak-riwayat-wadah').open) muatRiwayatAkun();
    } catch (er) { galat(er.message); b.disabled = false; b.textContent = e.baris ? 'Simpan perubahan' : 'Tambah guru'; }
    AK.menyimpan = false;
  }
  async function muatRiwayatAkun() {
    $('ak-riwayat').innerHTML = '<li class="memuat">Memuat…</li>';
    try {
      const d = await api('akun.riwayat');
      $('ak-riwayat').innerHTML = d.riwayat.length ? d.riwayat.map((r) => '<li><strong>' + esc(r.aksi) + '</strong>: ' + esc(r.target) +
        '<span class="meta">' + esc(r.waktu) + ' oleh ' + esc(namaPendek(r.admin)) + '</span>' +
        (r.sebelum ? '<span class="meta">Sebelum: ' + esc(r.sebelum) + '</span>' : '') + '<span class="meta">Sesudah: ' + esc(r.sesudah) + '</span></li>').join('')
        : '<li class="kosong">Belum ada perubahan akses yang tercatat.</li>';
    } catch (e) { $('ak-riwayat').innerHTML = '<li class="kosong">' + esc(e.message) + '</li>'; }
  }

  /* ---------------- Foto siswa (satu per satu, hanya di memori) ---------------- */
  function fotoHtml(s) { return '<span class="foto-siswa" data-foto="' + esc(s.nis) + '">' + esc(inisial(s.nama)) + '</span>'; }
  async function muatFoto(nis) {
    if (!S.foto.has(nis)) S.foto.set(nis, api('tatib.foto', { nis: nis }).then((d) => d.data || '').catch(() => ''));
    const data = await S.foto.get(nis);
    if (!data) return;
    document.querySelectorAll('[data-foto="' + CSS.escape(nis) + '"]').forEach((el) => {
      if (!el.querySelector('img')) { el.textContent = ''; const img = new Image(); img.alt = ''; img.src = data; el.appendChild(img); }
    });
  }

  /* =================================================================
   *  BERANDA
   * ================================================================= */
  const B = { data: null };
  function sapaan() {
    const j = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', hour12: false }).format(new Date()));
    return j < 11 ? 'Selamat pagi,' : j < 15 ? 'Selamat siang,' : j < 18 ? 'Selamat sore,' : 'Selamat malam,';
  }
  async function muatBeranda() {
    if (!S.siap.beranda) {
      S.siap.beranda = true;
      document.addEventListener('wa-dibuka', (e) => {
        const d = e.detail;
        if (!B.data || !B.data.terlambat) return;
        const info = { jam: d.jam, oleh: d.oleh, otomatis: false, status: 'Dibuka' };
        if (d.jenis === 'terlambat-ortu') B.data.terlambat.siswa.forEach((s) => { if (s.nis === d.nis) s.terkirimOrtu = info; });
        if (d.jenis === 'terlambat-wali') B.data.terlambat.kelas.forEach((k) => { if (k.kelas === d.kelas) k.terkirimWali = info; });
        if (S.tab === 'beranda') renderBeranda();
      });
    }
    $('sambut-salam').textContent = sapaan();
    $('sambut-nama').textContent = namaPendek(S.guru.nama);
    $('sambut-tanggal').textContent = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
    const ruangKini = S.daftarRuang.filter((r) => r.kode === S.ruang)[0];
    $('sambut-peran').innerHTML = ruangKini ? '<li>Bekerja sebagai ' + esc(ruangKini.nama) + '</li>' :
      (S.guru.peran || []).map((p) => '<li>' + esc(p === 'Wali Kelas' && S.guru.kelasWali ? 'Wali ' + S.guru.kelasWali : p) + '</li>').join('');
    wadahBeranda();
    if (!B.data) {
      const lama = simpan.get('smkt_tatib_beranda', null);
      const hari = (w) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date(w));
      if (simpananCocok(lama) && hari(lama.waktu) === hari(Date.now())) B.data = lama.data;   // hanya data hari ini
    }
    if (!B.data) {
      $('b-lain').innerHTML = '<p class="memuat">Memuat ringkasan hari ini…</p>';
      $('b-utama').innerHTML = S.ruang === 'piket' ? berandaPiket({}) : '';   // tugas piket langsung tampil
    } else renderBeranda();
    if (DS.data) renderDasbor();
    muatDasbor();
    jadwalDasbor();
    try {
      B.data = await api('tatib.beranda');
      try { simpan.set('smkt_tatib_beranda', { sesi: S.sesi, ruang: S.ruang, waktu: Date.now(), data: B.data }); } catch (e) { /* penyimpanan penuh */ }
      aturLencana(B.data.menunggu);
      if (S.tab === 'beranda') renderBeranda();
    } catch (e) {
      if (!B.data) $('b-lain').innerHTML = '<p class="memuat">' + esc(e.message) + '</p>';
    }
  }
  function wadahBeranda() {
    // b-utama: tugas utama ruang kerja (tugas piket, rujukan BK) di atas ringkasan kehadiran sekolah.
    if (!$('b-dasbor')) $('b-isi').innerHTML = '<div id="b-utama" class="b-utama"></div><div id="b-dasbor"></div><div id="b-lain" class="b-lain"></div>';
    return $('b-lain');
  }
  /** Halaman ada di menu ruang kerja yang sedang dipilih. Tautan ke halaman lain tidak ditampilkan. */
  function adaMenu(id) { return (S.menu || []).some((m) => m.id === id); }
  function barisAksi(href, kelasLingkar, ik, judul, ket, angka) {
    if (!adaMenu(href.replace('#', ''))) return '';
    return '<li><a href="' + href + '"><span class="lingkar ' + kelasLingkar + '">' + ikon(ik) + '</span>' +
      '<span class="teks"><strong>' + esc(judul) + '</strong><small>' + esc(ket) + '</small></span>' +
      '<span class="angka' + (angka ? '' : ' nol') + '">' + angka + '</span>' + ikon('kanan') + '</a></li>';
  }
  function berandaPiket(d) {
    const iz = d.izinHarian || {};
    return '<section class="b-piket"><h2 class="judul-bagian">Tugas piket hari ini</h2><div class="piket-aksi">' +
      '<a class="piket-kartu utama" href="./?mode=Masuk">' + ikon('qr') + '<span><strong>Bantu kios: scan QR</strong><small>Pakai HP ini sebagai pemindai kedua di gerbang agar antrean cepat terurai.</small></span></a>' +
      '<a class="piket-kartu" href="./?mode=' + encodeURIComponent('Manual Lupa ID') + '">' + ikon('siswa') + '<span><strong>Absen manual tanpa kartu</strong><small>Murid lupa atau kehilangan kartu: cari nama atau NIS, cocokkan foto, simpan.</small></span></a>' +
      '<a class="piket-kartu" href="#absen">' + ikon('absen') + '<span><strong>Izin, pulang awal, UKS</strong><small>' +
        (iz.jumlah ? iz.jumlah + ' catatan hari ini' + (iz.diUks ? ', ' + iz.diUks + ' murid masih di UKS' : '') : 'Izin tidak masuk, dijemput orang tua, istirahat di UKS, dispensasi.') + '</small></span></a>' +
      '</div></section>';
  }
  function berandaPembinaan(p) {
    if (!p) return '';
    return '<section class="b-pembinaan"><h2 class="judul-bagian">Dalam pembinaan hari ini<small>' + p.jumlah + ' murid' + (p.skorsing ? ', ' + p.skorsing + ' skorsing' : '') + '</small></h2>' +
      (p.jumlah ? '<ul class="daftar-pembinaan">' + p.siswa.map((x) => '<li><button type="button" class="tautan-baris" data-riwayat="' + esc(x.nis) + '"><span class="nm">' + esc(x.nama) + '</span>' +
        '<span class="mt">' + esc(x.kelas) + ' · ' + esc(x.jenis) + (x.bentuk ? ': ' + esc(x.bentuk) : '') + (x.selesai ? ' · sampai ' + esc(x.selesai) : '') + '</span></button></li>').join('') +
        (p.jumlah > p.siswa.length ? '<li class="keterangan">dan ' + (p.jumlah - p.siswa.length) + ' murid lainnya</li>' : '') + '</ul>'
        : '<p class="keterangan">Tidak ada murid yang sedang skorsing atau menjalani program khusus hari ini.</p>') + '</section>';
  }
  function berandaAlfa(a) {
    if (!a || !a.jumlah) return '';
    const tahap = { 'Wali Kelas': 'dipanggil wali kelas', 'BK': 'pertemuan orang tua bersama Tim Tatib', 'Tim Tatib': 'ditangani Tim Tatib' };
    return '<section class="b-alfa"><h2 class="judul-bagian">Alfa ' + esc(a.semester) + '<small>' + a.jumlah + ' murid 3 kali atau lebih</small></h2>' +
      '<ul class="daftar-pembinaan">' + a.siswa.map((x) => '<li><button type="button" class="tautan-baris" data-riwayat="' + esc(x.nis) + '"><span class="nm">' + esc(x.nama) +
        ' <span class="tag ' + (x.alfa >= 12 ? 'merah' : x.alfa >= 6 ? 'emas' : '') + '">' + x.alfa + ' alfa</span></span>' +
        '<span class="mt">' + esc(x.kelas) + ' · ' + esc(tahap[x.tahap] || '') + (x.sisa <= 4 ? ' · <strong>' + (x.sisa ? 'sisa ' + x.sisa + ' hari sebelum batas ' + a.batas : (x.alfa > a.batas ? 'melewati' : 'mencapai') + ' batas ' + a.batas + ' alfa; dibahas rapat kenaikan kelas') + '</strong>' : '') + '</span></button></li>').join('') +
        (a.jumlah > a.siswa.length ? '<li class="keterangan">dan ' + (a.jumlah - a.siswa.length) + ' murid lainnya</li>' : '') + '</ul>' +
      '<p class="keterangan">Alfa ke-3 ditangani wali kelas, ke-6 pertemuan orang tua bersama Tim Tatib, ke-12 ditangani Tim Tatib. Batas ' + a.batas + ' alfa dalam satu tahun pelajaran. Hitungan mulai dari nol setiap tahun pelajaran.</p></section>';
  }
  function renderBeranda() {
    const d = B.data;
    $('b-utama').innerHTML = (S.ruang === 'piket' ? berandaPiket(d) : '') + berandaRujukan(d.bk);
    let h = '';
    let ba = '';
    if (S.akses.tindakLanjut) {
      ba += S.ruang === 'bk'
        ? barisAksi('#kotak', 'emas', 'kotak', 'Layanan BK', d.menunggu ? 'Murid menunggu layanan konseling' : 'Tidak ada murid yang menunggu layanan', d.menunggu)
        : barisAksi('#kotak', 'emas', 'kotak', 'Kotak Masuk', d.menunggu ? 'Kasus menunggu tindakan Anda' :
          'Tidak ada kasus yang menunggu' + (d.tembusan ? ', ' + d.tembusan + ' tembusan minggu ini' : ''), d.menunggu);
    }
    if (d.waspada) {
      ba += barisAksi('#waspada', 'merah', 'waspada', 'Waspada', d.waspada.perluSurat ? d.waspada.perluSurat + ' murid perlu surat pernyataan' : 'Murid yang mencapai level tindakan', d.waspada.jumlah);
    }
    if (d.restorasi && d.restorasi.aktif) {
      const rs = d.restorasi;
      ba += S.akses.validasi && rs.menungguValidasi
        ? barisAksi('#restorasi', 'emas', 'restorasi', 'Restorasi', rs.menungguValidasi + ' program menunggu validasi Anda' + (rs.belumHariIni ? ', ' + rs.belumHariIni + ' murid belum dicatat hari ini' : ''), rs.menungguValidasi)
        : barisAksi('#restorasi', rs.tinjau ? 'merah' : '', 'restorasi', 'Restorasi hari ini', rs.belumHariIni ? rs.belumHariIni + ' dari ' + rs.aktif + ' murid belum dicatat' : rs.aktif + ' murid menjalani restorasi' + (rs.tinjau ? ', ' + rs.tinjau + ' bolong 3 kali' : ''), rs.belumHariIni);
    }
    if (d.titipan && d.titipan.dititipkan) {
      ba += barisAksi('#titipan', '', 'titipan', 'Titipan barang', d.titipan.siap ? d.titipan.siap + ' barang siap diambil orang tua' : d.titipan.dititipkan + ' barang disimpan di ruang Tatib', d.titipan.siap);
    }
    if (S.akses.catat !== false) ba += barisAksi('#lapor', '', 'lapor', 'Laporan saya, 7 hari', d.laporanSaya ? d.sendiriSaya + ' selesai Anda tangani sendiri' : 'Belum ada laporan minggu ini', d.laporanSaya);
    if (ba) h += '<section class="b-aksi"><h2 class="judul-bagian">Perlu perhatian</h2><ul class="baris-aksi">' + ba + '</ul></section>';
    h += berandaSinyal(d.bk);
    if (S.ruang === 'kepsek' || S.ruang === 'pantau') h += berandaPembinaan(d.pembinaan);
    h += berandaAlfa(d.alfa);

    if (d.terlambat) {
      h += '<section class="b-telat">';
      const t = d.terlambat, wa = t.wa || S.wa || {};
      h += '<h2 class="judul-bagian">Terlambat hari ini<small>batas masuk ' + esc(t.batas || S.batasMasuk) + '</small></h2>';
      if (wa.aktif) {
        h += '<p class="info-wa">' + ikon('wa') + '<span>Orang tua dikabari otomatis lewat WA begitu anaknya di-scan terlambat. Rekap ke wali kelas dan pimpinan dikirim pukul ' + esc(wa.jamRekap) + '.</span></p>';
        if (wa.galat) h += '<p class="info-wa galat">' + ikon('awas') + '<span>WA otomatis tertunda sejak ' + esc(wa.galatJam) + ': ' + esc(wa.galat) +
          '. Pesan dicoba lagi tiap 15 menit. Bila berlanjut, periksa perangkat di Fonnte atau pakai tombol WA.</span></p>';
      }
      if (!t.siswa.length) h += '<p class="keterangan">Belum ada murid terlambat hari ini.</p>';
      h += '<div class="b-terlambat">';
      t.kelas.forEach((k) => {
        const anggota = t.siswa.filter((s) => s.kelas === k.kelas);
        const daftar = anggota.map((s, i) => (i + 1) + '. ' + s.nama + ' (' + s.jam + ')').join('\n');
        const teksWali = isiTemplat(S.templat.WA_TERLAMBAT_WALI, { wali: k.wali ? namaPendek(k.wali) : 'Bapak/Ibu wali kelas', kelas: k.kelas, tanggal: d.tanggal, daftar: daftar, sekolah: S.sekolah });
        const saya = punya(['Wali Kelas']) && S.guru.kelasWali === k.kelas;
        const w = k.terkirimWali, wOto = w && w.otomatis && w.status === 'Terkirim';
        let statusWali = '';
        if (!saya && w && w.otomatis) statusWali = w.status === 'Terkirim' ? 'Rekap otomatis ke wali terkirim ' + w.jam : 'Rekap ke wali dalam antrean kirim otomatis';
        else if (!saya && w) statusWali = 'WA ke wali dibuka ' + w.jam + ' oleh ' + namaPendek(w.oleh);
        else if (!saya && k.gagalWali) statusWali = 'Rekap otomatis gagal: ' + k.gagalWali.status.replace(/^Gagal:\s*/, '');
        else if (!saya && wa.aktif && k.waWali) statusWali = 'Rekap otomatis ke wali pukul ' + wa.jamRekap;
        h += '<div class="kelas-terlambat"><div class="kt-kepala"><div><strong>' + esc(k.kelas) + '</strong><span>' + anggota.length + ' murid' +
          (k.wali ? ', wali ' + esc(namaPendek(k.wali)) : '') + '</span></div>' +
          (saya ? '' : wOto ? '<span class="wa-terkirim">' + ikon('cek') + 'Wali dikabari</span>' :
            tombolWa(k.waWali, teksWali, w ? 'Wali dikabari' : 'WA wali', { jenis: 'terlambat-wali', kelas: k.kelas }, !!w && !w.otomatis)) + '</div>' +
          (statusWali ? '<p class="status-wa' + (k.gagalWali && !w ? ' gagal' : '') + '">' + esc(statusWali) + '</p>' : '') +
          '<ul class="kt-siswa">' + anggota.map((s) => {
            const teks = isiTemplat(S.templat.WA_TERLAMBAT_ORTU, { nama: s.nama, kelas: s.kelas, tanggal: d.tanggal, jam: s.jam, batas: t.batas || S.batasMasuk, sekolah: S.sekolah });
            const o = s.terkirimOrtu, oOto = o && o.otomatis && o.status === 'Terkirim';
            let statusOrtu = '', gagal = false;
            if (o && o.otomatis) statusOrtu = o.status === 'Terkirim' ? 'Terkirim otomatis ' + o.jam : 'Dalam antrean kirim otomatis';
            else if (o) statusOrtu = 'WA dibuka ' + o.jam + ' oleh ' + namaPendek(o.oleh);
            else if (s.gagalOrtu) { statusOrtu = 'Kirim otomatis gagal: ' + s.gagalOrtu.status.replace(/^Gagal:\s*/, ''); gagal = true; }
            else if (wa.aktif && s.waOrtu) statusOrtu = 'Terkirim otomatis dalam ±1 menit';
            return '<li><div><span class="nm">' + esc(s.nama) + '</span><br><span class="mt">tiba ' + esc(s.jam) +
              (s.kali30 >= 3 ? ', <span class="ulang">' + s.kali30 + '× dalam 30 hari</span>' : s.kali30 > 1 ? ', ' + s.kali30 + '× dalam 30 hari' : '') + '</span></div>' +
              (oOto ? '<span class="wa-terkirim">' + ikon('cek') + 'Ortu dikabari</span>' :
                tombolWa(s.waOrtu, teks, o && !o.otomatis ? 'Ortu dikabari' : 'WA ortu', { jenis: 'terlambat-ortu', nis: s.nis }, !!o && !o.otomatis)) +
              (statusOrtu ? '<span class="status-wa' + (gagal ? ' gagal' : '') + '">' + esc(statusOrtu) + '</span>' : '') + '</li>';
          }).join('') + '</ul></div>';
      });
      h += '</div></section>';
    }

    h += '<section class="b-tangga"><h2 class="judul-bagian">Tangga pembinaan</h2><div class="kartu-tangga">' + tanggaHtml(0).replace('class="tangga"', 'class="tangga ringkas"') +
      '<p>Pelanggaran ringan cukup ditangani guru yang menemukan. Laporan naik ke tangga berikutnya bila berulang, murid membangkang, kategorinya berat, atau poinnya naik level.</p>' +
      '<details><summary>Siapa melakukan apa</summary><dl>' + S.tangga.map((x) => '<div><dt>' + x.tangga + '. ' + esc(x.peran) + '</dt><dd>' + esc(x.tugas) +
        (x.kapan ? ' Masuk bila ' + esc(x.kapan.charAt(0).toLowerCase() + x.kapan.slice(1)) + '.' : '') + '</dd></div>').join('') + '</dl></details></div></section>';
    wadahBeranda().innerHTML = h;
    rapikanTautanRiwayat(wadahBeranda());
  }
  /** Nama siswa di Beranda membuka Riwayat siswa, hanya bila menu Siswa ada di ruang kerja ini. */
  function rapikanTautanRiwayat(akar) {
    akar.querySelectorAll('[data-riwayat]').forEach((b) => {
      if (adaMenu('siswa')) b.addEventListener('click', () => bukaRiwayatDari(b.dataset.riwayat));
      else { b.disabled = true; b.classList.add('tanpa-tautan'); }
    });
  }

  /* =================================================================
   *  DASBOR (bagian atas Beranda): kehadiran hari ini, tren, scan terbaru
   * ================================================================= */
  const DS = { data: null, timer: null, memuat: false };
  const persen = (a, b) => (b ? Math.round(a / b * 100) : 0);
  const angka = (n) => new Intl.NumberFormat('id-ID').format(n || 0);
  const titikJam = (j) => String(j || '').replace(':', '.');
  async function muatDasbor() {
    if (!S.akses.terlambat || DS.memuat) return;
    DS.memuat = true;
    try { DS.data = await api('tatib.dasbor'); if (S.tab === 'beranda') renderDasbor(); }
    catch (e) { /* data sebelumnya tetap tampil */ }
    finally { DS.memuat = false; }
  }
  function jadwalDasbor() {
    clearInterval(DS.timer);
    DS.timer = setInterval(() => { if (S.tab === 'beranda' && document.visibilityState === 'visible') muatDasbor(); }, 30000);
  }
  function statTile(kelas, label, nilai, ket, href) {
    const tag = href ? 'a' : 'div';
    return '<' + tag + ' class="stat"' + (href ? ' href="' + href + '"' : '') + '><span class="stat-label">' + (kelas ? '<i class="tanda s-' + kelas + '"></i>' : '') + esc(label) + '</span>' +
      '<span class="stat-nilai">' + angka(nilai) + '</span><span class="stat-ket">' + esc(ket) + '</span></' + tag + '>';
  }
  function segHtml(bagian, label) {
    return '<span class="seg" role="img" aria-label="' + esc(label + ': ' + bagian.map((b) => b[1] + ' ' + b[2].toLowerCase()).join(', ')) + '">' +
      bagian.filter((b) => b[1] > 0).map((b) => '<i class="s-' + b[0] + '" style="flex-grow:' + b[1] + '" title="' + esc(b[2] + ': ' + b[1]) + '"></i>').join('') + '</span>';
  }
  function pathKolom(x, y, w, h, r) {
    r = Math.min(r, h, w / 2);
    return 'M' + x + ',' + (y + h) + 'V' + (y + r) + 'Q' + x + ',' + y + ' ' + (x + r) + ',' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ',' + y + ' ' + (x + w) + ',' + (y + r) + 'V' + (y + h) + 'Z';
  }
  function trenSvg(tren, lebarWadah) {
    const W = Math.max(280, Math.round(lebarWadah || 340)), H = 168, tepi = 8, bawah = 30, atas = 24;
    const maks = Math.max(1, ...tren.map((t) => t.terlambat));
    const slot = (W - tepi * 2) / tren.length, lebar = Math.min(24, slot * 0.45);
    let g = '<svg class="tren" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc('Murid terlambat per hari: ' + tren.map((t) => t.label + ' ' + t.terlambat).join(', ')) + '">' +
      '<line class="garis" x1="' + tepi + '" x2="' + (W - tepi) + '" y1="' + (H - bawah) + '" y2="' + (H - bawah) + '"/>';
    tren.forEach((t, i) => {
      const tinggi = Math.round((H - bawah - atas) * t.terlambat / maks);
      const x = tepi + slot * i + (slot - lebar) / 2, y = H - bawah - tinggi, cx = x + lebar / 2;
      g += '<g tabindex="0"><title>' + esc(t.label + ': ' + t.terlambat + ' terlambat dari ' + t.masuk + ' murid yang masuk') + '</title>' +
        (tinggi > 0 ? '<path class="batang" d="' + pathKolom(x, y, lebar, tinggi, 4) + '"/>' : '') +
        '<rect x="' + (tepi + slot * i) + '" y="' + atas + '" width="' + slot + '" height="' + (H - atas - bawah) + '" fill="transparent"/>' +
        '<text class="nilai" x="' + cx + '" y="' + (y - 7) + '" text-anchor="middle">' + t.terlambat + '</text>' +
        '<text class="label' + (t.hariIni ? ' ini' : '') + '" x="' + cx + '" y="' + (H - 9) + '" text-anchor="middle">' + esc(t.hariIni ? 'Hari ini' : t.label) + '</text></g>';
    });
    return g + '</svg>';
  }
  function renderDasbor() {
    const d = DS.data, w = $('b-dasbor');
    if (!w) return;
    if (!d || d.cakupan === 'pribadi') { w.innerHTML = ''; return; }
    const r = d.ringkas, masuk = r.hadir + r.terlambat;
    const cakup = d.cakupan === 'kelas' ? 'kelas ' + d.kelas : 'semua kelas';
    const bagian = [['hadir', r.hadir, 'Hadir tepat waktu'], ['telat', r.terlambat, 'Terlambat'], ['izin', r.izinSakit, 'Izin atau sakit'], ['alfa', r.alfa, 'Alfa'], ['belum', r.belum, 'Belum tercatat']];
    let h = '<div class="dasbor-stat">' +
      '<div class="stat utama"><span class="stat-label">Sudah masuk, ' + esc(cakup) + '</span><span class="stat-nilai">' + angka(masuk) + '</span>' +
      '<span class="stat-ket">dari ' + angka(r.aktif) + ' murid aktif (' + persen(masuk, r.aktif) + '%), data pukul ' + esc(titikJam(d.jam)) + '</span>' +
      '<span class="stat-batang">' + bagian.slice(0, 4).filter((b) => b[1] > 0).map((b) => '<i class="s-' + b[0] + '" style="width:' + (b[1] / Math.max(1, r.aktif) * 100).toFixed(2) + '%"></i>').join('') + '</span></div>' +
      statTile('telat', 'Terlambat', r.terlambat, 'masuk setelah pukul ' + titikJam(d.batas)) +
      statTile('belum', 'Belum tercatat', r.belum, 'belum scan dan tanpa keterangan') +
      statTile('izin', 'Izin atau sakit', r.izinSakit, r.alfa ? r.alfa + ' murid alfa' : 'dicatat wali kelas') +
      (S.akses.tindakLanjut && adaMenu('kotak') ? statTile('', 'Kasus menunggu', d.menunggu, d.pelanggaran.hariIni + ' pelanggaran dilaporkan hari ini', '#kotak')
        : statTile('', 'Pelanggaran hari ini', d.pelanggaran.hariIni, d.pelanggaran.minggu + ' dalam 7 hari terakhir')) +
      '</div><div class="dasbor-grid">';

    h += '<article class="kartu-d d-kelas"><header><h2>Kehadiran per kelas</h2><p>pukul ' + esc(titikJam(d.jam)) + '</p></header>' +
      '<ul class="legenda">' + bagian.map((b) => '<li><i class="s-' + b[0] + '"></i>' + esc(b[2]) + '</li>').join('') + '</ul>' +
      '<ul class="per-kelas">' + d.perKelas.map((k) => '<li><span class="kls">' + esc(k.kelas) + '</span>' +
        segHtml([['hadir', k.hadir, 'Hadir'], ['telat', k.terlambat, 'Terlambat'], ['izin', k.izinSakit, 'Izin atau sakit'], ['alfa', k.alfa, 'Alfa'], ['belum', k.belum, 'Belum']], k.kelas) +
        '<span class="jml">' + (k.hadir + k.terlambat) + '/' + k.aktif + '</span></li>').join('') + '</ul>' +
      '<details class="tabel-rincian"><summary>Lihat sebagai tabel</summary><table><thead><tr><th scope="col">Kelas</th><th scope="col">Hadir</th><th scope="col">Terlambat</th>' +
      '<th scope="col">Izin/sakit</th><th scope="col">Alfa</th><th scope="col">Belum</th></tr></thead><tbody>' +
      d.perKelas.map((k) => '<tr><td>' + esc(k.kelas) + '</td><td>' + k.hadir + '</td><td>' + k.terlambat + '</td><td>' + k.izinSakit + '</td><td>' + k.alfa + '</td><td>' + k.belum + '</td></tr>').join('') +
      '</tbody></table></details></article>';

    h += '<article class="kartu-d d-log"><header><h2>Scan terbaru</h2>' + (S.akses.verifikasi && adaMenu('verifikasi') ? '<a href="#verifikasi">Verifikasi foto</a>' : '') + '</header>' +
      (d.log.length ? '<ul class="log-scan">' + d.log.slice(0, 8).map((x) => '<li><span class="thumb"' + (x.adaFoto ? ' data-fs="' + esc(x.idScan) + '"' : '') + '>' + esc(inisial(x.nama)) + '</span>' +
        '<span><span class="nm">' + esc(x.nama) + '</span><span class="kl">' + esc(x.kelas) + (x.kios ? ', kios ' + esc(x.kios) : '') + '</span></span>' +
        '<span><span class="chip ' + (x.status === 'Terlambat' ? 'telat' : 'hadir') + '">' + esc(x.status) + '</span><span class="log-jam">' + esc(titikJam(x.jam)) + '</span></span></li>').join('') + '</ul>'
        : '<p class="kosong-d">Belum ada scan hari ini.</p>') + '</article>';

    h += '<article class="kartu-d d-tren"><header><h2>Terlambat per hari</h2><p>' + d.tren.length + ' hari sekolah terakhir</p></header>' +
      '<div class="tren-wadah">' + (d.tren.length ? '' : '<p class="kosong-d">Belum ada data kehadiran.</p>') + '</div></article></div>';
    w.innerHTML = h;
    gambarTren();
    muatFotoScan(w);
  }
  /** Grafik tren digambar selebar kartunya, agar teks dan batang tidak ikut membesar. */
  function gambarTren() {
    const el = document.querySelector('#b-dasbor .tren-wadah');
    if (!el || !DS.data || !DS.data.tren.length) return;
    el.innerHTML = trenSvg(DS.data.tren, el.clientWidth);
  }
  let timerUkuran = null;
  window.addEventListener('resize', () => { clearTimeout(timerUkuran); timerUkuran = setTimeout(gambarTren, 150); });

  /* ---------------- Foto scan (dimuat per 10, disimpan di memori) ---------------- */
  const FS = new Map();
  function muatFotoScan(akar) {
    const el = Array.from((akar || document).querySelectorAll('[data-fs]'));
    const perlu = Array.from(new Set(el.map((e) => e.dataset.fs))).filter((id) => id && !FS.has(id));
    for (let i = 0; i < perlu.length; i += 10) {
      const batch = perlu.slice(i, i + 10);
      const janji = api('tatib.fotoScan', { ids: batch }).then((d) => d.foto || {}).catch(() => ({}));
      batch.forEach((id) => FS.set(id, janji.then((f) => (f[id] && f[id].data) || '')));
    }
    el.forEach((e) => {
      const j = FS.get(e.dataset.fs);
      if (j) j.then((data) => {
        if (!data || e.querySelector('img')) return;
        Array.from(e.childNodes).forEach((n) => { if (n.nodeType === 3) n.remove(); });
        const im = new Image(); im.alt = ''; im.src = data; e.prepend(im);
      });
    });
  }

  /* =================================================================
   *  VERIFIKASI FOTO SCAN (wali kelas, BK, Tim Tatib, pimpinan)
   * ================================================================= */
  const V = { data: null, kelas: '', pasang: false, titip: null };
  async function muatVerifikasi() {
    if (!V.pasang) {
      V.pasang = true;
      const t = $('v-tanggal'); t.max = hariIni(0); t.min = hariIni(-7); t.value = hariIni(0);
      t.addEventListener('change', () => { if (t.value) muatVerifikasi(); });
      $('v-kelas').addEventListener('change', () => { V.kelas = $('v-kelas').value; muatVerifikasi(); });
      $('v-semua').addEventListener('click', tandaiSemuaSesuai);
      $('v-daftar').addEventListener('click', klikVerifikasi);
    }
    $('v-ket').textContent = 'Memuat foto scan…';
    try {
      const d = await api('tatib.verifikasi', { tanggal: $('v-tanggal').value, kelas: V.kelas });
      V.data = d; V.kelas = d.kelas;
      $('v-kelas-wadah').hidden = d.daftarKelas.length < 2;
      $('v-kelas').innerHTML = d.daftarKelas.map((k) => '<option' + (k === d.kelas ? ' selected' : '') + '>' + esc(k) + '</option>').join('');
      if (S.tab === 'verifikasi') renderVerifikasi();
    } catch (e) {
      $('v-ket').textContent = e.message; $('v-daftar').innerHTML = ''; $('v-tanpa').innerHTML = ''; $('v-tanpa-judul').hidden = true;
    }
  }
  function kartuScan() {
    const out = [];
    V.data.siswa.forEach((s) => s.scan.filter((x) => x.status !== 'Ditolak').forEach((x) => out.push({ s: s, x: x })));
    return out.sort((a, b) => a.x.jam.localeCompare(b.x.jam));
  }
  function renderVerifikasi() {
    const d = V.data, kartu = kartuScan();
    const belum = kartu.filter((k) => !k.x.verifikasi);
    const tgl = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(d.tanggal + 'T00:00:00'));
    $('v-ket').textContent = kartu.length
      ? 'Kelas ' + d.kelas + ', ' + tgl + ': ' + kartu.length + ' foto scan, ' + d.ringkas.sesuai + ' sesuai' + (d.ringkas.titip ? ', ' + d.ringkas.titip + ' titip absen' : '') +
        '. Bandingkan wajah di foto scan dengan foto murid.'
      : 'Kelas ' + d.kelas + ', ' + tgl + ': belum ada scan dari kios gerbang.';
    $('v-semua').hidden = !belum.length;
    $('v-semua').textContent = 'Tandai ' + belum.length + ' foto sesuai';
    $('v-daftar').innerHTML = kartu.map((k) => {
      const s = k.s, x = k.x, titip = x.verifikasi === 'Titip absen';
      return '<li class="v-kartu' + (x.verifikasi === 'Sesuai' ? ' sesuai' : titip ? ' titip' : '') + '" data-id="' + esc(x.idScan) + '" data-nis="' + esc(s.nis) + '">' +
        '<div class="v-foto"><button type="button" data-aksi="lihat" aria-label="Perbesar foto scan ' + esc(s.nama) + '"><span class="fs"' + (x.adaFoto ? ' data-fs="' + esc(x.idScan) + '"' : '') + '>' + (x.adaFoto ? 'Memuat' : 'Tanpa foto') + '</span><span class="tag">Scan ' + esc(titikJam(x.jam)) + '</span></button>' +
        '<button type="button" data-aksi="lihat" aria-label="Perbesar foto ' + esc(s.nama) + '"><span class="foto-siswa" data-foto="' + esc(s.nis) + '">' + esc(inisial(s.nama)) + '</span><span class="tag">Foto murid</span></button></div>' +
        '<div class="v-info"><strong>' + esc(s.nama) + '</strong><span>' + esc((x.status === 'Duplikat' ? 'Scan ulang' : x.status) + ' pukul ' + titikJam(x.jam) + (x.kios ? ', kios ' + x.kios : '')) + '</span></div>' +
        (titip ? '<p class="v-catatan">Titip absen. ' + esc(x.catatan) + '</p>' :
          '<div class="v-tombol"><button type="button" data-aksi="sesuai" aria-pressed="' + (x.verifikasi === 'Sesuai') + '">' + ikon('cek') + ' Sesuai</button>' +
          '<button type="button" data-aksi="titip" class="merah">Titip absen</button></div>') + '</li>';
    }).join('');
    const tanpa = d.siswa.filter((s) => !s.scan.some((x) => x.status !== 'Ditolak'));
    $('v-tanpa-judul').hidden = !tanpa.length;
    $('v-tanpa').innerHTML = tanpa.map((s) => '<li><span>' + esc(s.nama) + '</span><span class="kl">' +
      esc(s.status === 'Hadir' || s.status === 'Terlambat' ? s.status + ' ' + titikJam(s.jam) + ', dicatat tanpa foto' : s.status || 'Belum tercatat') + '</span></li>').join('');
    muatFotoScan($('v-daftar'));
    kartu.forEach((k) => muatFoto(k.s.nis));
  }
  function cariKartu(id) { return kartuScan().filter((k) => k.x.idScan === id)[0]; }
  async function klikVerifikasi(e) {
    const b = e.target.closest('button[data-aksi]'); if (!b) return;
    const li = b.closest('li'), k = cariKartu(li.dataset.id); if (!k) return;
    if (b.dataset.aksi === 'lihat') { lihatFoto(k); return; }
    if (b.dataset.aksi === 'titip') { bukaTitip(k); return; }
    const jadi = k.x.verifikasi === 'Sesuai' ? '' : 'Sesuai';
    b.disabled = true;
    try {
      await api('tatib.tandaiVerifikasi', { ids: [k.x.idScan], status: jadi });
      k.x.verifikasi = jadi;
      V.data.ringkas.sesuai += jadi ? 1 : -1;
      renderVerifikasi();
    } catch (er) { toast(er.message, 'galat', 5000); b.disabled = false; }
  }
  async function tandaiSemuaSesuai() {
    const belum = kartuScan().filter((k) => !k.x.verifikasi);
    if (!belum.length) return;
    $('v-semua').disabled = true;
    try {
      await api('tatib.tandaiVerifikasi', { ids: belum.map((k) => k.x.idScan), status: 'Sesuai' });
      belum.forEach((k) => { k.x.verifikasi = 'Sesuai'; });
      V.data.ringkas.sesuai += belum.length;
      renderVerifikasi();
      toast(belum.length + ' foto ditandai sesuai.', 'hadir');
    } catch (er) { toast(er.message, 'galat', 5000); }
    finally { $('v-semua').disabled = false; }
  }
  function figur(isi, keterangan) { return '<figure>' + isi + '<figcaption>' + esc(keterangan) + '</figcaption></figure>'; }
  function lihatFoto(k) {
    const fs = FS.get(k.x.idScan);
    $('foto-besar').innerHTML = figur('<div class="ganti" data-besar="scan">Tanpa foto</div>', 'Scan pukul ' + titikJam(k.x.jam)) +
      figur('<div class="ganti" data-besar="resmi">' + esc(inisial(k.s.nama)) + '</div>', k.s.nama);
    $('modal-foto').hidden = false;
    const ganti = (sel, data) => { const el = $('foto-besar').querySelector(sel); if (data && el) { const im = new Image(); im.alt = ''; im.src = data; el.replaceWith(im); } };
    if (fs) fs.then((d) => ganti('[data-besar="scan"]', d));
    if (S.foto.has(k.s.nis)) S.foto.get(k.s.nis).then((d) => ganti('[data-besar="resmi"]', d));
  }

  /* ---------------- Titip absen ---------------- */
  function bukaTitip(k) {
    V.titip = { k: k, pelaku: null };
    $('titip-pesan').textContent = '';
    $('titip-tindakan').value = '';
    $('titip-banding').innerHTML = figur('<div class="ganti fs" data-fs="' + esc(k.x.idScan) + '">Tanpa foto</div>', 'Foto scan ' + titikJam(k.x.jam)) +
      figur('<div class="ganti"><span class="foto-siswa" data-foto="' + esc(k.s.nis) + '">' + esc(inisial(k.s.nama)) + '</span></div>', 'Pemilik kartu: ' + k.s.nama);
    $('titip-ket').textContent = 'Kartu milik ' + k.s.nama + ' dipindai pukul ' + titikJam(k.x.jam) + '. Pilih murid yang tampak di foto scan. Keduanya dicatat melanggar, dan ' +
      k.s.nama + ' dicatat Alfa hari itu.';
    $('titip-terpilih').hidden = true; $('titip-pilih').hidden = false;
    pemilihSiswa($('titip-pilih'), { id: 'tp', label: 'Murid yang tampak di foto', saring: (y) => y.nis !== k.s.nis, pilih: (y) => {
      V.titip.pelaku = y;
      $('titip-pilih').hidden = true; $('titip-terpilih').hidden = false;
      $('titip-terpilih').innerHTML = '<span><strong>' + esc(y.nama) + '</strong><br><span class="redup">' + esc(y.kelas) + ', NIS ' + esc(y.nis) + '</span></span><button type="button" class="tautan" id="titip-ganti">Ganti</button>';
      $('titip-ganti').onclick = () => { V.titip.pelaku = null; $('titip-terpilih').hidden = true; $('titip-pilih').hidden = false; };
    } });
    const daftar = Array.from(S.master.values()).sort((a, b) => URUT_KATEGORI.indexOf(a.kategori) - URUT_KATEGORI.indexOf(b.kategori) || a.nama.localeCompare(b.nama));
    let pilih = V.data.idPlgTitip && S.master.has(V.data.idPlgTitip) ? V.data.idPlgTitip : '';
    if (!pilih) { const m = daftar.filter((x) => /titip|absen|kehadiran|palsu|memalsu/i.test(x.nama))[0]; if (m) pilih = m.id; }
    $('titip-plg').innerHTML = '<option value="">Pilih jenis pelanggaran</option>' + daftar.map((m) => '<option value="' + esc(m.id) + '"' + (m.id === pilih ? ' selected' : '') + '>' +
      esc(m.nama + ' (' + m.kategori + ', ' + m.bobot + ' poin)') + '</option>').join('');
    infoNaikTitip();
    $('modal-titip').hidden = false;
    muatFotoScan($('titip-banding'));
    muatFoto(k.s.nis);
  }
  /** Keterangan aturan temuan berulang di bawah pilihan jenis pelanggaran. */
  function infoNaikTitip() {
    const el = $('titip-naik'), b = V.data && S.master.get(V.data.idPlgTitipBerulang);
    const aktif = !!b && $('titip-plg').value === V.data.idPlgTitip;
    el.hidden = !aktif;
    el.textContent = aktif ? 'Murid yang sudah pernah tercatat titip absen dalam periode ini otomatis dicatat sebagai "' + b.nama + '" (' + b.kategori + ', ' + b.bobot + ' poin).' : '';
  }
  function tutupTitip() { $('modal-titip').hidden = true; V.titip = null; }
  async function simpanTitip() {
    const t = V.titip; if (!t) return;
    if (!t.pelaku) { $('titip-pesan').textContent = 'Pilih murid yang tampak di foto scan.'; return; }
    if (!$('titip-plg').value) { $('titip-pesan').textContent = 'Pilih jenis pelanggaran untuk titip absen.'; return; }
    const b = $('titip-simpan'); b.disabled = true; $('titip-pesan').textContent = '';
    try {
      const d = await api('tatib.titipAbsen', { idScan: t.k.x.idScan, nisPelaku: t.pelaku.nis, idPlg: $('titip-plg').value, tindakan: $('titip-tindakan').value.trim() });
      tutupTitip();
      const naik = [d.pemilik, d.pelaku].filter((x) => x.berulang).map((x) => x.nama);
      toast('Titip absen dicatat: ' + d.pemilik.nama + ' dan ' + d.pelaku.nama + ' (' + d.pelanggaran + ').' +
        (naik.length ? ' Temuan berulang: ' + naik.join(' dan ') + '.' : ''), 'hadir', 8000);
      muatVerifikasi();
    } catch (er) { $('titip-pesan').textContent = er.message; }
    finally { b.disabled = false; }
  }

  /* ---------------- Kios gerbang (daftar & cabut) ---------------- */
  async function bukaKios() {
    tutupMenu();
    $('lembar-kios').hidden = false;
    const ul = $('kios-daftar');
    ul.innerHTML = '<li class="kosong">Memuat…</li>';
    try {
      const d = await api('kios.daftar');
      ul.innerHTML = d.kios.length ? d.kios.map((k) => '<li><span>' + esc(k.nama) + '<small>' + esc('Diaktifkan ' + namaPendek(k.oleh) + ' pada ' + k.dibuat +
        (k.terakhir ? ', terakhir dipakai ' + k.terakhir : '') + (k.kedaluwarsa ? '. Sudah kedaluwarsa.' : '. Berlaku sampai ' + k.berlakuSampai + '.')) + '</small></span>' +
        '<button type="button" class="tautan merah" data-cabut="' + esc(k.id) + '">Cabut</button></li>').join('') : '<li class="kosong">Belum ada kios aktif.</li>';
    } catch (e) { ul.innerHTML = '<li class="kosong">' + esc(e.message) + '</li>'; }
  }
  async function klikKios(e) {
    if (e.target === $('lembar-kios')) { $('lembar-kios').hidden = true; return; }
    const b = e.target.closest('[data-cabut]'); if (!b) return;
    if (b.dataset.yakin !== '1') { b.dataset.yakin = '1'; b.textContent = 'Yakin cabut?'; return; }
    b.disabled = true;
    try { await api('kios.cabut', { id: b.dataset.cabut }); toast('Kios dicabut. Tablet itu perlu diaktifkan ulang.', 'hadir', 4000); bukaKios(); }
    catch (er) { toast(er.message, 'galat', 5000); b.disabled = false; }
  }

  /* =================================================================
   *  PEMILIH SISWA + PEMINDAI
   * ================================================================= */
  function cariSiswa(daftar, q) {
    const kata = q.toLowerCase().split(/\s+/).filter(Boolean);
    const hasil = daftar.filter((s) => {
      const tumpuk = (s.nama + ' ' + s.kelas + ' ' + rapat(s.kelas) + ' ' + s.nis).toLowerCase();
      return kata.every((k) => tumpuk.indexOf(k) > -1);
    });
    const awal = q.toLowerCase();
    hasil.sort((a, b) => (b.nis === q) - (a.nis === q) || (b.nama.toLowerCase().indexOf(awal) === 0) - (a.nama.toLowerCase().indexOf(awal) === 0) || a.nama.localeCompare(b.nama));
    return hasil;
  }
  function pemilihSiswa(wadah, opsi) {
    const id = opsi.id;
    wadah.innerHTML = '<label class="label" for="' + id + '-q">' + esc(opsi.label || 'Cari murid') + '</label>' +
      '<div class="cari-baris"><input id="' + id + '-q" class="isian" type="search" autocomplete="off" enterkeyhint="search" placeholder="Nama, NIS, atau kelas">' +
      '<button type="button" class="tombol-scan" aria-label="Scan kartu presensi digital">' + ikon('qr') + '<span>Scan</span></button></div>' +
      (opsi.catatan ? '<p class="keterangan">' + esc(opsi.catatan) + '</p>' : '') + '<ul class="hasil-cari" id="' + id + '-hasil"></ul>';
    const q = wadah.querySelector('input'), ul = wadah.querySelector('ul');
    const boleh = () => Array.from(S.siswa.values()).filter(opsi.saring || (() => true));
    const pilih = (s) => { q.value = ''; render(); opsi.pilih(s); };
    function render() {
      const teks = q.value.trim(), daftar = boleh();
      const hasil = !teks ? (opsi.tampilSemua && daftar.length <= 40 ? daftar.sort((a, b) => a.nama.localeCompare(b.nama)) : []) : cariSiswa(daftar, teks).slice(0, 8);
      if (teks && !hasil.length) { ul.innerHTML = '<li class="kosong">Tidak ada murid yang cocok.</li>'; return; }
      ul.innerHTML = hasil.map((s) => '<li><button type="button" data-nis="' + esc(s.nis) + '"><span class="mini">' + esc(inisial(s.nama)) + '</span>' +
        '<span><span class="nm">' + esc(s.nama) + '</span><span class="kl">' + esc(s.kelas) + ', NIS ' + esc(s.nis) + '</span></span></button></li>').join('');
    }
    q.addEventListener('input', render);
    q.addEventListener('keydown', (e) => { if (e.key !== 'Enter') return; e.preventDefault(); const b = ul.querySelector('button'); if (b) b.click(); });
    ul.addEventListener('click', (e) => { const b = e.target.closest('button[data-nis]'); if (b) pilih(S.siswa.get(b.dataset.nis)); });
    wadah.querySelector('.tombol-scan').addEventListener('click', () => bukaScan((nis) => {
      const s = S.siswa.get(nis);
      if (!s) { toast('Kartu dengan NIS ' + nis + ' tidak ada di daftar murid aktif.', 'galat'); return; }
      if (opsi.saring && !opsi.saring(s)) { toast(s.nama + ' (' + s.kelas + ') di luar daftar yang bisa Anda pilih di sini.', 'galat'); return; }
      pilih(s);
    }));
    render();
    return { render: render, fokus: () => q.focus() };
  }
  function kartuSiswaHtml(s, aksiGanti, tambahan) {
    return '<div class="kartu-siswa">' + fotoHtml(s) + '<div><span class="nm">' + esc(s.nama) + '</span><span class="kl">' + esc(s.kelas) + ', NIS ' + esc(s.nis) + '</span>' +
      (tambahan || '') + '</div>' + (aksiGanti ? '<button type="button" class="tautan" data-aksi="' + aksiGanti + '">Ganti</button>' : '') + '</div>';
  }
  function pilihanTerpilih(wadah, s, aksi) {
    let k = wadah.querySelector('.kartu-terpilih');
    if (!k) { k = document.createElement('div'); k.className = 'kartu-terpilih'; wadah.appendChild(k); }
    k.innerHTML = s ? kartuSiswaHtml(s, aksi) : '';
    ['.cari-baris', 'label', '.hasil-cari'].forEach((sel) => { const el = wadah.querySelector(sel); if (el) el.hidden = !!s; });
    if (s) muatFoto(s.nis);
  }

  /**
   * Pemindai kartu. Biasanya menutup setelah satu kartu. Dengan opsi.terus, kamera tetap
   * menyala untuk kartu berikutnya; cb mengembalikan {pesan, galat} untuk ditampilkan.
   */
  async function bukaScan(cb, opsi) {
    opsi = opsi || {};
    if (!window.Html5Qrcode) { toast('Pemindai QR gagal dimuat. Ketik nama murid.', 'galat'); return; }
    S.scanCb = cb; S.scanTerus = !!opsi.terus; S.scanTerakhir = { teks: '', waktu: 0 };
    const ket = $('scan-ket');
    $('modal-scan').hidden = false; ket.className = 'popup-ket'; ket.textContent = 'Menyalakan kamera…';
    $('scan-tutup').textContent = S.scanTerus ? 'Selesai' : 'Tutup';
    if (!S.kamera) S.kamera = new Html5Qrcode('scan-reader', { formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE], verbose: false });
    try {
      await S.kamera.start({ facingMode: 'environment' },
        { fps: 12, aspectRatio: 1, qrbox: (w, h) => { const s = Math.max(160, Math.floor(Math.min(w, h) * 0.7)); return { width: s, height: s }; } },
        (teks) => {
          const f = S.scanCb; if (!f) return;
          teks = String(teks || '').trim();
          if (!S.scanTerus) { tutupScan(); f(teks); return; }
          const kini = Date.now();
          if (teks === S.scanTerakhir.teks && kini - S.scanTerakhir.waktu < 3000) return;   // kartu yang sama masih di depan kamera
          S.scanTerakhir = { teks: teks, waktu: kini };
          const r = f(teks) || {};
          ket.className = 'popup-ket ' + (r.galat ? 'galat' : 'ok');
          ket.textContent = r.pesan || '';
          try { if (navigator.vibrate) navigator.vibrate(r.galat ? [60, 60, 60] : 70); } catch (e) { /* tidak didukung */ }
        }, () => {});
      if ($('modal-scan').hidden) { tutupScan(); return; }
      ket.textContent = opsi.ket || 'Arahkan kamera ke QR kartu presensi digital.';
    } catch (e) {
      ket.textContent = 'Kamera belum bisa dibuka. Izinkan akses kamera di browser, atau tutup lalu ketik nama murid.';
    }
  }
  async function tutupScan() {
    S.scanCb = null; S.scanTerus = false; $('modal-scan').hidden = true;
    try { const st = S.kamera ? S.kamera.getState() : 1; if (st === 2 || st === 3) await S.kamera.stop(); } catch (e) { /* sudah berhenti */ }
  }

  /* =================================================================
   *  LAPOR
   * ================================================================= */
  const C = { siswa: null, ringkas: null, plg: null, kategori: '', idCatat: null, penanganan: 'sendiri', ke: '', menyimpan: false, pemilih: null, hasil: null, lain: [], idBanyak: null };

  function langkahLapor(n) { [1, 2, 3].forEach((i) => { $('ll-' + i).className = i < n ? 'selesai' : i === n ? 'aktif' : ''; }); }
  function initLapor() {
    if (S.siap.lapor) return;
    S.siap.lapor = true;
    C.pemilih = pemilihSiswa($('c-siswa-pilih'), { id: 'cs', label: 'Murid yang melanggar', pilih: pilihSiswaLapor });
    C.pemilihTambah = pemilihSiswa($('c-tambah-pilih'), { id: 'ct', label: 'Cari murid lain yang terlibat', pilih: tambahTerlibat });
    $('c-tambah-btn').addEventListener('click', () => { const p = $('c-tambah-pilih'); p.hidden = !p.hidden; if (!p.hidden) C.pemilihTambah.fokus(); });
    $('c-terlibat').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-hapus]'); if (!b) return;
      C.lain = C.lain.filter((x) => x.nis !== b.dataset.hapus); C.idBanyak = null; renderTerlibat();
    });
    $('c-cari-plg').addEventListener('input', renderDaftarPlg);
    $('c-plg-cari').addEventListener('click', (e) => {
      const t = e.target.closest('button[data-topik]');
      if (t) { C.kategori = t.dataset.topik; $('c-cari-plg').value = ''; renderDaftarPlg(); $('c-plg').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      if (e.target.closest('button[data-aksi="semua-topik"]')) { C.kategori = ''; $('c-cari-plg').value = ''; renderDaftarPlg(); return; }
      if (e.target.closest('button[data-aksi="lapor-berat"]')) { pilihPlg(S.master.get(ID_LAPOR_BERAT)); return; }
      const b = e.target.closest('button[data-id]'); if (b) pilihPlg(S.master.get(b.dataset.id));
    });
    $('c-simpan').addEventListener('click', bukaKonfirmasiLapor);
    $('konf-batal').addEventListener('click', () => { $('modal-konfirmasi').hidden = true; });
    $('konf-simpan').addEventListener('click', () => { const banyak = C.lain.length > 0; if (banyak) simpanBanyak(); $('modal-konfirmasi').hidden = true; if (!banyak) simpanLapor(); });
    $('c-melawan').addEventListener('change', renderPenanganan);
    $('c-penanganan').addEventListener('change', (e) => {
      if (e.target.name === 'c-tangani') C.penanganan = e.target.value;
      if (e.target.id === 'c-ke') C.ke = e.target.value;
      renderPenanganan();
    });
    $('c-tindakan').addEventListener('input', aturTombolSimpan);
    $('c-ket').addEventListener('input', aturTombolSimpan);
    C.foto = pasangInputFoto('c-foto-input', 'c-foto-pratinjau', 'c-foto-hapus', 'c-foto-label');
    $('p-lapor').addEventListener('click', (e) => {
      const a = e.target.closest('[data-aksi]');
      if (!a) return;
      if (a.dataset.aksi === 'ganti-siswa' || a.dataset.aksi === 'siswa-lain') resetLapor(true);
      if (a.dataset.aksi === 'ganti-plg') bukaDaftarPlg();
      if (a.dataset.aksi === 'tarik-lapor' && C.hasil) {
        const d = C.hasil, plg = d.pelanggaran || C.plg || {};
        bukaKoreksi({ id: d.idLog, jalur: 'tarik', judul: d.siswa.nama + ': ' + (plg.nama || '') + ', +' + d.poin + ' poin',
          sesudah: (r) => { $('c-hasil').innerHTML = '<h2>Laporan ditarik</h2><p>Laporan untuk ' + esc(d.siswa.nama) + ' tidak lagi dihitung. Total poin sekarang <strong>' + r.total + '</strong>.</p>' +
            '<p class="redup">Bila orang tua atau wali kelas sudah menerima pesan WhatsApp tentang laporan ini, mohon kabari bahwa laporannya ditarik.</p>' +
            '<div class="aksi"><button type="button" class="tombol tombol-utama" data-aksi="siswa-lain">Lapor murid lain</button></div>'; C.hasil = null; } });
      }
      if (a.dataset.aksi === 'tarik-satu' && C.hasilBanyak) {
        const i = Number(a.dataset.i), d = C.hasilBanyak[i]; if (!d) return;
        bukaKoreksi({ id: d.idLog, jalur: 'tarik', judul: d.siswa.nama + ': ' + ((d.pelanggaran || {}).nama || ''),
          sesudah: () => { const li = $('c-hasil').querySelector('li[data-i="' + i + '"]'); if (li) { li.querySelector('small').textContent = 'Ditarik, tidak dihitung'; a.remove(); } } });
      }
      if (a.dataset.aksi === 'lagi-siswa-ini') { const s = C.siswa; resetLapor(false); pilihSiswaLapor(s); }
      if (a.dataset.aksi === 'siswa-sekejadian') { const cerita = C.ceritaBerat; resetLapor(true); C.lanjutBerat = cerita; toast('Pilih murid berikutnya. Cerita kejadian akan diisikan otomatis.', 'hadir', 4000); }
    });
    resetLapor(false);
  }
  /* ---------- Koreksi laporan (ditarik pelapor / tidak terbukti) ---------- */
  const KOR = { id: '', sesudah: null };
  function bukaKoreksi(o) {
    KOR.id = o.id; KOR.sesudah = o.sesudah || null;
    const tarik = o.jalur === 'tarik';
    $('kor-judul').textContent = tarik ? 'Tarik laporan' : 'Koreksi: tidak terbukti';
    $('kor-ket').textContent = tarik
      ? 'Untuk laporan yang salah input (salah murid atau salah jenis). Poinnya menjadi 0 dan tidak lagi dihitung.'
      : 'Untuk laporan yang setelah klarifikasi tidak terbukti. Poinnya menjadi 0 dan tidak lagi dihitung. Catatan aslinya tetap tersimpan sebagai jejak.';
    $('kor-item').textContent = o.judul || '';
    $('kor-alasan').value = ''; $('kor-pesan').textContent = '';
    $('modal-koreksi').hidden = false; $('kor-alasan').focus();
  }
  async function simpanKoreksi() {
    const alasan = $('kor-alasan').value.trim();
    if (alasan.length < 10) { $('kor-pesan').textContent = 'Tulis alasan dengan jelas, minimal 10 huruf.'; return; }
    $('kor-simpan').disabled = true; $('kor-pesan').textContent = '';
    try {
      const r = await api('tatib.koreksi', { idLog: KOR.id, alasan: alasan });
      $('modal-koreksi').hidden = true;
      toast('Laporan dikoreksi: ' + r.koreksi + '. Total poin sekarang ' + r.total + '.' + (r.otomatis ? ' Status kehadiran tidak ikut berubah.' : ''), 'hadir', 6000);
      if (KOR.sesudah) KOR.sesudah(r);
    } catch (e) { $('kor-pesan').textContent = e.message; }
    finally { $('kor-simpan').disabled = false; }
  }
  function resetLapor(fokus) {
    Object.assign(C, { siswa: null, ringkas: null, plg: null, kategori: '', idCatat: null, penanganan: 'sendiri', ke: '', hasil: null, lain: [], idBanyak: null });
    $('c-tambah').hidden = true; $('c-tambah-pilih').hidden = true;
    $('c-siswa-pilih').hidden = false; $('c-siswa-kartu').hidden = true;
    $('c-plg').hidden = true; $('c-tindak').hidden = true; $('c-hasil').hidden = true;
    $('c-melawan').checked = false; $('c-ket').value = ''; $('c-tindakan').value = ''; $('c-cari-plg').value = '';
    if (C.foto) C.foto.atur('');
    langkahLapor(1);
    if (C.pemilih) C.pemilih.render();
    if (fokus && C.pemilih) C.pemilih.fokus();
  }
  async function pilihSiswaLapor(s) {
    if (!s) return;
    Object.assign(C, { siswa: s, ringkas: null, plg: null, idCatat: uuid(), penanganan: 'sendiri', ke: '' });
    $('c-melawan').checked = false; $('c-ket').value = ''; $('c-tindakan').value = '';
    $('c-siswa-pilih').hidden = true; $('c-hasil').hidden = true; $('c-tindak').hidden = true;
    renderKartuLapor('Memuat poin murid…');
    C.lain = C.lain.filter((x) => x.nis !== s.nis); C.idBanyak = null; renderTerlibat();
    bukaDaftarPlg();
    if (C.lanjutBerat && S.master.get(ID_LAPOR_BERAT)) { const c = C.lanjutBerat; C.lanjutBerat = ''; pilihPlg(S.master.get(ID_LAPOR_BERAT)); $('c-ket').value = c; aturTombolSimpan(); }
    try {
      const d = await api('tatib.ringkas', { nis: s.nis });
      if (C.siswa !== s) return;
      C.ringkas = d; renderKartuLapor(); renderDaftarPlg(); if (C.plg) renderPenanganan();
    } catch (e) {
      if (C.siswa === s) renderKartuLapor('Poin murid belum bisa dimuat (' + e.message + '). Laporan tetap bisa disimpan.');
    }
  }
  /* ---------- Beberapa siswa dalam satu kejadian ---------- */
  function semuaTerlibat() { return C.siswa ? [C.siswa].concat(C.lain) : []; }
  function tambahTerlibat(s) {
    if (!s || !C.siswa) return;
    if (s.nis === C.siswa.nis || C.lain.some((x) => x.nis === s.nis)) { toast(s.nama + ' sudah ada di daftar.', 'galat'); return; }
    if (C.lain.length >= 19) { toast('Paling banyak 20 murid dalam satu laporan.', 'galat'); return; }
    C.lain.push(s); C.idBanyak = null;
    $('c-tambah-pilih').hidden = true;
    renderTerlibat();
    toast(s.nama + ' ditambahkan. Total ' + semuaTerlibat().length + ' murid.', 'hadir');
  }
  function renderTerlibat() {
    $('c-tambah').hidden = !C.siswa;
    const n = C.lain.length;
    $('c-terlibat').innerHTML = n ? '<li class="judul-kecil">Murid lain yang terlibat (' + n + ')</li>' + C.lain.map((x) =>
      '<li><span><span class="nm">' + esc(x.nama) + '</span> <span class="kl">' + esc(x.kelas) + '</span></span><button type="button" class="tautan merah" data-hapus="' + esc(x.nis) + '" aria-label="Hapus ' + esc(x.nama) + '">Hapus</button></li>').join('') : '';
    $('c-tambah-btn').textContent = n ? '+ Tambah murid lagi' : '+ Tambah murid yang terlibat';
    if (C.plg) renderPenanganan();
  }
  function renderKartuLapor(pesan) {
    const s = C.siswa, r = C.ringkas;
    const tambah = r && r.siswa.wali ? '<span class="wl">Wali kelas: ' + esc(namaPendek(r.siswa.wali)) + '</span>' : '';
    let h = kartuSiswaHtml(s, 'ganti-siswa', tambah);
    if (r) {
      h += meterHtml(r.poin, r.level);
      if (r.terakhir && r.terakhir.length) h += '<ul class="terakhir">' + r.terakhir.map((t) => '<li>' + esc(t.tanggal) + ': ' + esc(t.nama) + ' (+' + t.poin + ')</li>').join('') + '</ul>';
    } else if (pesan) h += '<p class="keterangan">' + esc(pesan) + '</p>';
    $('c-siswa-kartu').innerHTML = h; $('c-siswa-kartu').hidden = false;
    muatFoto(s.nis);
  }
  function bukaDaftarPlg() {
    C.plg = null;
    $('c-plg').hidden = false; $('c-plg-cari').hidden = false; $('c-plg-terpilih').hidden = true; $('c-tindak').hidden = true;
    langkahLapor(2); renderKategori(); renderDaftarPlg();
  }
  function urutKategori(a, b) { const ia = URUT_KATEGORI.indexOf(a), ib = URUT_KATEGORI.indexOf(b); return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b); }
  /** Guru biasa tidak memilih kode berat: kejadian berat dilaporkan, Tim Tatib yang menetapkan. */
  const bolehPilihBerat = () => !!S.akses.pilihBerat;
  const beratTerkunci = () => false;   // guru tetap memilih jenisnya; penanganan pelanggaran berat selalu oleh Tim Tatib
  function bolehDipilih(m) { return m.id !== ID_LAPOR_BERAT && !beratTerkunci(m); }
  function tombolLaporBerat(teks) {
    return '<button type="button" class="lapor-berat" data-aksi="lapor-berat"><span class="em" aria-hidden="true">🚨</span><span><strong>Kejadian berat, tapi tidak tahu jenisnya?</strong>' +
      '<small>' + esc(teks || 'Tidak tahu jenis pelanggarannya? Ceritakan saja kejadiannya, Tim Tatib yang menetapkan jenis dan poinnya.') + '</small></span></button>';
  }
  function topikDari(m) {
    if (m.topik && TOPIK.some((t) => t.k === m.topik)) return m.topik;
    if (TOPIK_KODE[m.id]) return TOPIK_KODE[m.id];
    const n = (m.nama || '').toLowerCase();
    const cocok = TOPIK_TEBAK.filter((x) => x[0].test(n))[0];
    return cocok ? cocok[1] : 'lain';
  }
  function teksCari(m) {
    if (!m._cari) {
      const t = TOPIK.filter((x) => x.k === topikDari(m))[0] || {};
      m._cari = (m.nama + ' ' + m.id + ' ' + m.kategori + ' ' + (t.nm || '') + ' ' + (t.kunci || '') + ' ' + (m.kunci || '')).toLowerCase();
    }
    return m._cari;
  }
  function kunciSering() { return 'smkt_sering_' + ((S.guru && S.guru.email) || ''); }
  function catatSering(id) { const h = simpan.get(kunciSering(), {}); h[id] = (h[id] || 0) + 1; simpan.set(kunciSering(), h); }
  function daftarSering() {
    const h = simpan.get(kunciSering(), {});
    const milik = Object.keys(h).filter((id) => S.master.has(id)).sort((a, b) => h[b] - h[a]);
    SERING_BAWAAN.forEach((id) => { if (milik.indexOf(id) === -1 && S.master.has(id)) milik.push(id); });
    return milik.filter((id) => bolehDipilih(S.master.get(id))).slice(0, 6).map((id) => S.master.get(id));
  }
  function itemPlgHtml(m, hitung) {
    const n = hitung[m.id] || 0;
    return '<li class="' + kelasKat(m.kategori) + '"><button type="button" data-id="' + esc(m.id) + '"><span class="pita"></span><span class="nm">' + esc(m.nama) + '</span>' +
      '<span class="pn">+' + m.bobot + '</span><span class="kt">' + esc(m.kategori) + ', ' + esc(m.id) +
      (n ? ', <span class="ulang">sudah ' + n + '× dalam 30 hari</span>' : '') + '</span></button></li>';
  }
  function renderKategori() { /* digantikan kotak kelompok kejadian di renderDaftarPlg */ }
  function renderDaftarPlg() {
    if (!C.siswa) return;
    const q = $('c-cari-plg').value.toLowerCase().trim();
    const kata = q.split(/\s+/).filter(Boolean);
    const hitung = (C.ringkas && C.ringkas.hitung30) || {};
    const semuaKode = Array.from(S.master.values()).filter((m) => m.id !== ID_LAPOR_BERAT);
    const semua = semuaKode.filter(bolehDipilih);
    const urut = (a, b) => urutKategori(a.kategori, b.kategori) || a.id.localeCompare(b.id, 'id', { numeric: true });
    const beranda = !kata.length && !C.kategori;
    $('c-sering').hidden = !beranda; $('c-topik').hidden = !beranda; $('c-topik-judul').hidden = beranda || !!kata.length;
    if (beranda) {
      $('c-sering').innerHTML = '<p class="judul-kecil">Sering dipakai</p><ul class="daftar-plg sering">' + daftarSering().map((m) => itemPlgHtml(m, hitung)).join('') + '</ul>';
      const ada = {}; semuaKode.forEach((m) => { const k = topikDari(m); ada[k] = (ada[k] || 0) + (bolehDipilih(m) ? 1 : 0); if (!(k in ada)) ada[k] = 0; });
      $('c-topik').innerHTML = '<p class="judul-kecil">Atau pilih jenis kejadiannya</p><div class="kotak-topik">' + TOPIK.filter((t) => t.k in ada).map((t) =>
        '<button type="button" data-topik="' + t.k + '"><span class="em" aria-hidden="true">' + t.em + '</span><span class="nm">' + esc(t.nm) + '</span><span class="jml">' + (ada[t.k] ? ada[t.k] + ' pilihan' : 'lapor ke Tim Tatib') + '</span></button>').join('') + '</div>' +
        (bolehPilihBerat() ? '' : tombolLaporBerat());
      $('c-daftar-plg').innerHTML = '';
      return;
    }
    let daftar, adaBerat = false;
    const cocokKata = (m) => { const t = teksCari(m); return kata.every((k) => t.indexOf(k) > -1); };
    if (kata.length) {
      daftar = semua.filter(cocokKata).sort(urut);
      adaBerat = semuaKode.some((m) => beratTerkunci(m) && cocokKata(m));
    } else {
      const t = TOPIK.filter((x) => x.k === C.kategori)[0] || { em: '', nm: '' };
      $('c-topik-judul').innerHTML = '<button type="button" class="tautan" data-aksi="semua-topik">‹ Semua jenis kejadian</button><p class="judul-topik">' + t.em + ' ' + esc(t.nm) + '</p>';
      daftar = semua.filter((m) => topikDari(m) === C.kategori).sort(urut);
      adaBerat = semuaKode.some((m) => beratTerkunci(m) && topikDari(m) === C.kategori);
    }
    const berat = adaBerat ? '<li class="berat-kunci">' + tombolLaporBerat('Kejadian berat di kelompok ini tidak dipilih kodenya oleh guru. Ceritakan kejadiannya, Tim Tatib yang menetapkan jenis dan poinnya.') + '</li>' : '';
    $('c-daftar-plg').innerHTML = berat + (daftar.length ? daftar.map((m) => itemPlgHtml(m, hitung)).join('')
      : (berat ? '' : '<li class="kosong">Tidak ada yang cocok dengan "' + esc(q) + '". Coba kata lain, atau hapus kata pencarian lalu pilih jenis kejadiannya.</li>'));
  }
  function panduanUntuk(m) {
    return S.panduan[m.kategori] || { ditangani: 'Guru yang menemukan', langkah: 'Tegur murid, jalankan sanksi di daftar tata tertib, lalu catat.', teruskanKe: 'Wali Kelas', wajib: false, syarat: '' };
  }
  function pilihPlg(m) {
    if (!m) return;
    C.plg = m; C.penanganan = 'sendiri'; C.ke = '';
    $('c-plg-cari').hidden = true;
    $('c-plg-terpilih').innerHTML = m.id === ID_LAPOR_BERAT
      ? '<div class="plg-pilih"><span><span class="nm">🚨 Laporan kejadian berat</span><br><span class="kt">Jenis dan poin ditetapkan Tim Tatib</span></span><button type="button" class="tautan" data-aksi="ganti-plg">Ganti</button></div>'
      : '<div class="plg-pilih"><span><span class="nm">' + esc(m.nama) + '</span><br>' +
      '<span class="kt"><span class="kat ' + kelasKat(m.kategori) + '">' + esc(m.kategori) + '</span> ' + esc(m.id) + ', ' + m.bobot + ' poin</span></span>' +
      '<button type="button" class="tautan" data-aksi="ganti-plg">Ganti</button></div>';
    $('c-plg-terpilih').hidden = false; $('c-tindak').hidden = false;
    langkahLapor(3); renderPenanganan();
    $('c-tindak').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /** Meniru aturan server: tangga, alasan, penerima, dan apakah tanggung jawab sendiri. */
  function keputusanLapor() {
    const m = C.plg, p = panduanUntuk(m), r = C.ringkas;
    const melawan = $('c-melawan').checked;
    const ulang = ((r && r.hitung30 && r.hitung30[m.id]) || 0) + 1;
    const alasan = [];
    let tangga = 1, dipilih = false;
    const naik = (t, why) => { if (t > tangga) tangga = t; alasan.push(why); };
    if (p.wajib) naik(tanggaPeran(p.teruskanKe) || 2, 'kategori ' + m.kategori + ' wajib ke ' + (p.teruskanKe || 'Wali Kelas'));
    if (melawan) naik(2, 'murid membangkang');
    if (ulang >= BATAS_ULANG) naik(2, 'pelanggaran yang sama ke-' + ulang + ' dalam 30 hari');
    const paksa = alasan.length > 0;
    if (!paksa && C.penanganan === 'teruskan') { dipilih = true; naik(tanggaPeran(C.ke) || tanggaPeran(p.teruskanKe) || 2, 'dipilih Anda'); }
    else if (paksa && !p.wajib && tanggaPeran(C.ke) > tangga) tangga = tanggaPeran(C.ke);
    if (r && r.dibina30 && tangga >= 2 && tangga <= 4 && r.dibina30.tangga >= tangga) {
      const baru = Math.min(r.dibina30.tangga >= 2 ? 4 : r.dibina30.tangga + 1, 4);
      if (baru > tangga) { tangga = baru; alasan.push('mengulang setelah dibina ' + SEBUT_TANGGA[r.dibina30.tangga] + ' pada ' + r.dibina30.tanggal); }
    }
    const poin = m.bobot;   // membangkang tidak lagi mengalikan poin; kasus naik ke wali kelas
    let lvNanti = 0;
    if (r) {
      lvNanti = levelDari(r.poin + poin);
      if (lvNanti > r.level) {
        const e = infoLevel(lvNanti);
        const tL = tanggaPeran(e && e.ke ? e.ke : KE_LEVEL_BAWAAN[lvNanti]);
        if (tL >= 2 && tL >= tangga) naik(tL, 'poin mencapai ' + (r.poin + poin) + ' (Level ' + lvNanti + ')');
      }
    }
    const ke = tangga >= 2 ? NAMA_TANGGA[tangga] : '';
    const sendiri = !!ke && pegangPeran(ke, C.siswa);
    return { p: p, melawan: melawan, ulang: ulang, alasan: alasan, paksa: paksa || (alasan.length > 0 && !dipilih),
      tangga: tangga, ke: ke, sendiri: sendiri, terus: !!ke && !sendiri, tembusan: tembusanUntuk(tangga), poin: poin, lvNanti: lvNanti };
  }
  function pilihanPenerima(minT, terpilih) {
    return '<select id="c-ke" class="isian" aria-label="Teruskan ke">' + PENERIMA.filter((x) => tanggaPeran(x) >= minT && x !== 'Kepala Sekolah').map((x) =>
      '<option' + (x === terpilih ? ' selected' : '') + '>' + esc(x) + '</option>').join('') + '</select>';
  }
  function renderPenanganan() {
    if (!C.plg) return;
    const lb = C.plg.id === ID_LAPOR_BERAT;
    const banyak = C.lain.length > 0;
    $('c-melawan').closest('label').hidden = lb || banyak; if (lb || banyak) $('c-melawan').checked = false;
    document.querySelector('label[for="c-ket"]').innerHTML = lb ? 'Ceritakan kejadiannya <span class="redup">(wajib)</span>' : 'Keterangan kejadian <span class="redup" id="c-ket-opsional">(opsional)</span>';
    $('c-ket').placeholder = lb ? 'Apa yang terjadi, di mana, jam berapa, siapa saja yang terlibat atau melihat' : 'Waktu, tempat, saksi';
    $('c-ket').rows = lb ? 4 : 2;
    if (lb) {
      $('c-panduan').className = 'panduan terus himbauan-berat';
      $('c-panduan').innerHTML = '<p class="panduan-judul">Bawa murid ke ruang Tata Tertib</p><p class="panduan-sub">Amankan situasi, lalu bawa murid ke ruang Tata Tertib atau temui guru Tata Tertib sekarang. ' +
        'Jangan menjatuhkan sanksi sendiri. Anda cukup menceritakan kejadiannya; Tim Tatib yang menetapkan jenis pelanggaran dan poinnya.</p>';
      $('c-penanganan').innerHTML = '';
      $('c-tindakan').placeholder = 'Contoh: murid sudah dibawa ke ruang Tatib, rokok diamankan';
      document.querySelector('label[for="c-tindakan"]').innerHTML = 'Tindakan awal yang sudah Anda lakukan <span class="redup">(opsional)</span>';
      $('c-pratinjau').innerHTML = 'Poin <strong>belum dihitung</strong>. Laporan masuk Kotak Masuk Tim Tatib.';
      aturTombolSimpan();
      return;
    }
    const k = keputusanLapor(), m = C.plg, p = k.p;
    let judul, sub;
    if (k.tangga <= 1) { judul = 'Anda tangani sendiri'; sub = 'Pelanggaran ini cukup diselesaikan oleh guru yang menemukan.'; }
    else if (k.sendiri) { judul = 'Tanggung jawab Anda sebagai ' + SEBUT_TANGGA[k.tangga]; sub = tugasTangga(k.tangga); }
    else {
      const tg = tugasTangga(k.tangga);
      judul = 'Diteruskan ke ' + k.ke;
      sub = 'Jalankan langkah di bawah, lalu ' + SEBUT_TANGGA[k.tangga] + ' yang menindaklanjuti' + (tg ? ': ' + tg.charAt(0).toLowerCase() + tg.slice(1) : '.');
    }
    let h = tanggaHtml(k.tangga, k.terus ? k.tembusan : []) + '<p class="panduan-judul">' + esc(judul) + '</p><p class="panduan-sub">' + esc(sub) + '</p><dl>';
    if (p.langkah) h += '<div><dt>Langkah Anda sekarang</dt><dd>' + esc(p.langkah) + '</dd></div>';
    if (m.sanksi) h += '<div><dt>Sanksi di daftar tata tertib</dt><dd>' + esc(m.sanksi) + '</dd></div>';
    if (k.tembusan.length && k.terus) h += '<div><dt>Tembusan</dt><dd>' + esc(kapital(sebutDaftar(k.tembusan))) + ' ikut diberi tahu lewat Kotak Masuk.</dd></div>';
    h += '</dl>';
    if (k.alasan.length && !(k.alasan.length === 1 && k.alasan[0] === 'dipilih Anda')) h += '<p class="alasan">Naik ke tangga ' + k.tangga + ' karena ' + esc(k.alasan.join('; ')) + '.</p>';
    if (/^Berat/.test(m.kategori) && k.terus) h = '<div class="himbauan-berat"><strong>Bawa murid ke ruang Tata Tertib</strong> atau temui guru Tata Tertib sekarang. Jangan menjatuhkan sanksi sendiri; penanganannya oleh Tim Tatib.</div>' + h;
    $('c-panduan').className = 'panduan ' + (k.terus ? 'terus' : 'sendiri');
    $('c-panduan').innerHTML = h;

    let o = '';
    if (!k.paksa) {
      o = '<p class="judul-kecil">Penanganan</p><div class="opsi" role="radiogroup" aria-label="Penanganan">' +
        '<label><input type="radio" name="c-tangani" value="sendiri"' + (C.penanganan === 'sendiri' ? ' checked' : '') + '>' +
        '<span><strong>Saya tangani sendiri</strong><small>Laporan langsung selesai dan tidak masuk Kotak Masuk siapa pun.</small></span></label>' +
        '<label><input type="radio" name="c-tangani" value="teruskan"' + (C.penanganan === 'teruskan' ? ' checked' : '') + '>' +
        '<span><strong>Perlu bantuan</strong><small>Teruskan bila Anda tidak bisa menanganinya sendiri.</small>' +
        (C.penanganan === 'teruskan' ? pilihanPenerima(2, C.ke || p.teruskanKe) : '') + '</span></label></div>';
    } else if (!p.wajib && k.terus) {
      o = '<p class="judul-kecil">Penerima</p>' + pilihanPenerima(k.tangga, k.ke);
    }
    $('c-penanganan').innerHTML = o;
    $('c-penanganan').className = 'penanganan';
    const wajibTulis = !k.terus;
    $('c-tindakan').placeholder = wajibTulis ? 'Contoh: ditegur, seragam dirapikan saat itu juga' : 'Contoh: murid diamankan dan dibawa ke ruang BK';
    document.querySelector('label[for="c-tindakan"]').innerHTML = wajibTulis ? 'Tindakan yang sudah Anda lakukan <span class="redup">(wajib diisi)</span>' : 'Tindakan awal yang sudah Anda lakukan <span class="redup">(opsional)</span>';

    let pr = 'Poin <strong>+' + k.poin + '</strong>' + (k.melawan ? ' (membangkang: diteruskan ke wali kelas)' : '') + '.';
    if (C.ringkas) {
      pr += ' Total ' + C.ringkas.poin + ' menjadi <strong>' + (C.ringkas.poin + k.poin) + '</strong> ' + lencanaLevel(k.lvNanti) + '.';
      if (k.lvNanti > C.ringkas.level) { const info = infoLevel(k.lvNanti); pr += '<span class="naik">Murid naik ke Level ' + k.lvNanti + '. ' + esc(info ? info.tindakan : '') + '</span>'; }
    }
    $('c-pratinjau').innerHTML = pr;
    aturTombolSimpan();
  }
  function aturTombolSimpan() {
    if (!C.plg) return;
    const b = $('c-simpan');
    if (C.plg.id === ID_LAPOR_BERAT) {
      b.textContent = C.menyimpan ? 'Mengirim…' : 'Laporkan ke Tim Tatib' + (C.lain.length ? ' (' + semuaTerlibat().length + ' murid)' : '');
      b.disabled = !!C.menyimpan;   // cerita kurang dari 15 huruf dijelaskan lewat pesan
      $('c-melawan-ket').hidden = true;
      return;
    }
    const k = keputusanLapor();
    b.textContent = C.menyimpan ? 'Menyimpan…' : (k.terus ? 'Simpan dan teruskan ke ' + k.ke : 'Simpan, selesai ditangani') + (C.lain.length ? ' (' + semuaTerlibat().length + ' murid)' : '');
    // Tombol tetap bisa diketuk; isian wajib yang kosong dijelaskan lewat pesan saat menyimpan.
    b.disabled = !!C.menyimpan;
    $('c-melawan-ket').hidden = !k.melawan;
    if ($('c-ket-opsional')) $('c-ket-opsional').textContent = k.melawan ? '(wajib: ucapan atau tindakan murid)' : '(opsional)';
  }
  function bukaKonfirmasiLapor() {
    if (C.menyimpan || !C.siswa || !C.plg) return;
    const k = keputusanLapor(), tindakan = $('c-tindakan').value.trim();
    if (!k.terus && !tindakan) { $('c-tindakan').focus(); toast('Tulis dulu tindakan yang sudah Anda lakukan.', 'galat'); return; }
    if (k.melawan && $('c-ket').value.trim().length < 10) { $('c-ket').focus(); toast('Murid membangkang: tulis apa yang diucapkan atau dilakukan murid di Keterangan kejadian.', 'galat', 6000); return; }
    const s = C.siswa, m = C.plg, r = C.ringkas;
    if (C.lain.length) { bukaKonfirmasiBanyak(k); return; }
    if (m.id === ID_LAPOR_BERAT) {
      if ($('c-ket').value.trim().length < 15) { $('c-ket').focus(); toast('Ceritakan dulu kejadiannya.', 'galat'); return; }
      $('konf-isi').innerHTML = '<p class="konf-siswa"><strong>' + esc(s.nama) + '</strong> (' + esc(s.kelas) + ')</p><p class="konf-plg">🚨 Laporan kejadian berat</p>' +
        '<blockquote class="konf-cerita">' + esc($('c-ket').value.trim()) + '</blockquote><ul class="konf-daftar">' +
        '<li>Poin <strong>belum dihitung</strong>. Tim Tatib menetapkan jenis pelanggaran dan poinnya.</li>' +
        '<li>Setelah dikirim, <strong>bawa murid ke ruang Tata Tertib</strong> dan kabari Tim Tatib lewat tombol WhatsApp yang muncul.</li></ul>';
      $('konf-simpan').textContent = 'Ya, laporkan';
      $('modal-konfirmasi').hidden = false; $('konf-simpan').focus();
      return;
    }
    $('konf-simpan').textContent = 'Ya, simpan';
    let h = '<p class="konf-siswa"><strong>' + esc(s.nama) + '</strong> (' + esc(s.kelas) + ')</p>' +
      '<p class="konf-plg">' + esc(m.nama) + '</p><ul class="konf-daftar">' +
      '<li>Poin bertambah <strong>' + k.poin + '</strong>' + (k.melawan ? ' (membangkang: diteruskan ke wali kelas)' : '') + (r ? ', total menjadi <strong>' + (r.poin + k.poin) + '</strong>' : '') + '.</li>';
    if (r && k.lvNanti > r.level) h += '<li>Murid naik ke <strong>Level ' + k.lvNanti + '</strong>.</li>';
    if (k.terus) {
      h += '<li>Laporan <strong>diteruskan ke ' + esc(k.ke) + '</strong> dan masuk Kotak Masuk mereka.</li>';
      if (/^Berat/.test(m.kategori)) h += '<li>Pelanggaran berat: setelah disimpan, <strong>bawa murid ke ruang Tata Tertib</strong> dan kabari Tim Tatib lewat tombol WhatsApp yang muncul. Tim Tatib bisa mengganti jenisnya bila kurang tepat.</li>';
    } else h += '<li>Laporan <strong>selesai di tangan Anda</strong>.</li>';
    h += '</ul><p class="keterangan">Sudah benar? Bila murid atau jenis pelanggarannya keliru, tekan Periksa lagi.</p>';
    $('konf-isi').innerHTML = h;
    $('modal-konfirmasi').hidden = false; $('konf-simpan').focus();
  }
  function pilihanJenisHtml(nis, terpilih) {
    if (terpilih === ID_LAPOR_BERAT) return '<span class="kt">Jenis ditetapkan Tim Tatib</span>';
    const daftar = Array.from(S.master.values()).filter(bolehDipilih).sort((a, b) => urutKategori(a.kategori, b.kategori) || a.id.localeCompare(b.id, 'id', { numeric: true }));
    const grup = {}; daftar.forEach((m) => { (grup[m.kategori] = grup[m.kategori] || []).push(m); });
    return '<select class="isian konf-jenis" data-nis="' + esc(nis) + '" aria-label="Jenis pelanggaran">' + Object.keys(grup).sort(urutKategori).map((kat) =>
      '<optgroup label="' + esc(kat) + '">' + grup[kat].map((m) => '<option value="' + esc(m.id) + '"' + (m.id === terpilih ? ' selected' : '') + '>' + esc(m.nama) + ' (+' + m.bobot + ')</option>').join('') + '</optgroup>').join('') + '</select>';
  }
  function bukaKonfirmasiBanyak(k) {
    const m = C.plg, lb = m.id === ID_LAPOR_BERAT, semua = semuaTerlibat();
    if (lb && $('c-ket').value.trim().length < 15) { $('c-ket').focus(); toast('Ceritakan dulu kejadiannya.', 'galat'); return; }
    let h = '<p class="konf-plg"><strong>' + semua.length + ' murid</strong> dalam satu kejadian: ' + (lb ? '🚨 laporan kejadian berat' : esc(m.nama)) + '</p>' +
      (lb ? '' : '<p class="keterangan">Bila peran seorang murid berbeda (misalnya hanya menyoraki), ganti jenisnya di bawah.</p>') +
      '<ul class="konf-banyak">' + semua.map((x) => '<li><span class="nm">' + esc(x.nama) + '</span> <span class="kl">' + esc(x.kelas) + '</span>' + pilihanJenisHtml(x.nis, m.id) + '</li>').join('') + '</ul><ul class="konf-daftar">';
    if (lb) h += '<li>Poin <strong>belum dihitung</strong>. Tim Tatib menetapkan jenis dan poin tiap murid.</li>';
    else h += '<li>Setiap murid mendapat catatan dan poin sendiri, ditandai sebagai kejadian yang sama.</li>';
    if (k.terus || lb) h += '<li>Laporan <strong>diteruskan ke ' + esc(k.ke || 'Tim Tatib') + '</strong>. Cukup kirim <strong>satu pesan WhatsApp</strong> untuk semua murid.</li>';
    else h += '<li>Laporan <strong>selesai di tangan Anda</strong>.</li>';
    if (lb || /^Berat/.test(m.kategori)) h += '<li><strong>Bawa para murid ke ruang Tata Tertib</strong> atau temui guru Tata Tertib sekarang.</li>';
    h += '</ul>';
    $('konf-isi').innerHTML = h;
    $('konf-simpan').textContent = 'Ya, simpan ' + semua.length + ' murid';
    $('modal-konfirmasi').hidden = false; $('konf-simpan').focus();
  }
  async function simpanBanyak() {
    if (C.menyimpan || !C.siswa || !C.plg) return;
    const semua = semuaTerlibat(), k = keputusanLapor(), m = C.plg;
    const jenis = {}; document.querySelectorAll('#konf-isi select.konf-jenis').forEach((el) => { jenis[el.dataset.nis] = el.value; });
    if (!C.idBanyak) { C.idBanyak = {}; semua.forEach((x) => { C.idBanyak[x.nis] = uuid(); }); }
    const nama = semua.map((x) => namaPendek(x.nama) + ' (' + x.kelas + ')');
    const tanda = '[Kejadian bersama ' + semua.length + ' murid: ' + nama.join(', ') + '] ';
    const ket = (tanda + $('c-ket').value.trim()).slice(0, 500), tindakan = $('c-tindakan').value.trim();
    C.menyimpan = true; const b = $('c-simpan');
    const hasil = [];
    try {
      for (let i = 0; i < semua.length; i++) {
        const x = semua[i];
        b.textContent = 'Menyimpan ' + (i + 1) + ' dari ' + semua.length + '…'; b.disabled = true;
        const d = await api('tatib.catat', { nis: x.nis, idPlg: jenis[x.nis] || m.id, melawan: false, keterangan: ket, tindakan: tindakan,
          penanganan: C.penanganan, teruskanKe: C.ke || k.ke, idCatat: C.idBanyak[x.nis], foto: i === 0 && C.foto ? C.foto.data : '' });
        hasil.push(d);
        if (!d.sudahTercatat && (jenis[x.nis] || m.id) !== ID_LAPOR_BERAT) catatSering(jenis[x.nis] || m.id);
      }
      C.menyimpan = false;
      C.ceritaBerat = '';
      tampilHasilBanyak(hasil);
    } catch (e) {
      C.menyimpan = false; aturTombolSimpan();
      toast((hasil.length ? hasil.length + ' dari ' + semua.length + ' murid sudah tersimpan. ' : '') + 'Sisanya belum: ' + e.message + ' Tekan Simpan lagi; yang sudah tersimpan tidak akan tercatat dua kali.', 'galat', 8000);
    }
  }
  function tampilHasilBanyak(hasil) {
    C.hasil = null; C.hasilBanyak = hasil;
    $('c-plg').hidden = true; $('c-tindak').hidden = true; $('c-tambah').hidden = true;
    [1, 2, 3].forEach((i) => { $('ll-' + i).className = 'selesai'; });
    const terus = hasil.filter((d) => d.diteruskan), berat = hasil.some((d) => /^Berat/.test((d.pelanggaran || {}).kategori || ''));
    let h = '<h2>Tersimpan untuk ' + hasil.length + ' murid' + (terus.length ? ', diteruskan ke ' + esc(terus[0].diteruskan.ke) : '') + '</h2><ul class="hasil-banyak">' +
      hasil.map((d, i) => '<li data-i="' + i + '"><span><span class="nm">' + esc(d.siswa.nama) + '</span> <span class="kl">' + esc(d.siswa.kelas) + '</span><br>' +
        '<small>' + esc((d.pelanggaran || {}).id === ID_LAPOR_BERAT ? 'Laporan kejadian berat, poin ditetapkan Tim Tatib' : (d.pelanggaran || {}).nama + ', +' + d.poin + ' poin, total ' + d.total) + '</small></span>' +
        '<button type="button" class="tautan" data-aksi="tarik-satu" data-i="' + i + '">Tarik</button></li>').join('') + '</ul>';
    if (berat) h += '<div class="himbauan-berat"><strong>Bawa para murid ke ruang Tata Tertib</strong> atau temui guru Tata Tertib sekarang.</div>';
    const d0 = terus[0];
    if (d0 && !d0.waOtomatis && (d0.kontak || []).length) {
      const tautan = location.origin + location.pathname + '#kotak';
      const nm = hasil.map((d) => namaPendek(d.siswa.nama)).join(', ');
      const kls = Array.from(new Set(hasil.map((d) => d.siswa.kelas))).join(', ');
      const plg = Array.from(new Set(hasil.map((d) => (d.pelanggaran || {}).nama))).join('; ');
      h += '<div class="wa-segera"><p><strong>Kabari ' + esc(d0.diteruskan.ke) + ' lewat WhatsApp.</strong> Cukup satu pesan untuk semua murid.</p><div class="kontak">' +
        d0.kontak.map((x) => tombolWa(x.wa, isiTemplat(S.templat.WA_KASUS_PENERIMA, { penerima: namaPendek(x.nama), nama: nm + ' (' + hasil.length + ' murid)', kelas: kls, pelanggaran: plg,
          alasan: 'kejadian bersama', tautan: tautan }), 'WA ' + namaPendek(x.nama), { jenis: 'kasus-penerima', ref: d0.idLog, nis: d0.siswa.nis })).join('') + '</div></div>';
    } else if (d0 && d0.waOtomatis) h += '<p class="info-wa">' + ikon('wa') + '<span>Penerima dikabari otomatis lewat WhatsApp.</span></p>';
    h += '<div class="aksi"><button type="button" class="tombol tombol-utama" data-aksi="siswa-lain">Lapor kejadian lain</button></div>' +
      '<p class="redup" style="margin-top:12px">Salah memasukkan murid? Tekan Tarik di samping namanya (hanya hari ini, sebelum ditindaklanjuti).</p>';
    const el = $('c-hasil'); el.className = 'blok hasil'; el.innerHTML = h; el.hidden = false;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    toast('Tersimpan untuk ' + hasil.length + ' murid', 'hadir');
  }
  async function simpanLapor() {
    if (C.menyimpan || !C.siswa || !C.plg) return;
    const k = keputusanLapor(), tindakan = $('c-tindakan').value.trim();
    if (!k.terus && !tindakan) { $('c-tindakan').focus(); toast('Tulis dulu tindakan yang sudah Anda lakukan, misalnya: ditegur.', 'galat', 5000); return; }
    if (k.melawan && $('c-ket').value.trim().length < 10) { $('c-ket').focus(); toast('Murid membangkang: tulis apa yang diucapkan atau dilakukan murid di Keterangan kejadian.', 'galat', 6000); return; }
    C.menyimpan = true; aturTombolSimpan();
    try {
      const d = await api('tatib.catat', { nis: C.siswa.nis, idPlg: C.plg.id, melawan: k.melawan, keterangan: $('c-ket').value.trim(), tindakan: tindakan,
        penanganan: C.penanganan, teruskanKe: C.ke || k.ke, idCatat: C.idCatat, foto: C.foto ? C.foto.data : '' });
      C.menyimpan = false;
      if (!d.sudahTercatat && C.plg.id !== ID_LAPOR_BERAT) catatSering(C.plg.id);
      C.ceritaBerat = C.plg.id === ID_LAPOR_BERAT ? $('c-ket').value.trim() : '';
      tampilHasilLapor(d);
    } catch (e) {
      C.menyimpan = false; aturTombolSimpan();
      toast(e.jaringan ? 'Belum tersimpan: ' + e.message + ' Tekan Simpan lagi; laporan tidak akan tercatat dua kali.' : e.message, 'galat', 6000);
    }
  }
  function tampilHasilLapor(d) {
    C.hasil = d;
    $('c-plg').hidden = true; $('c-tindak').hidden = true;
    [1, 2, 3].forEach((i) => { $('ll-' + i).className = 'selesai'; });
    const plg = d.pelanggaran || C.plg;
    const lb = plg.id === ID_LAPOR_BERAT;
    let h = tanggaHtml(d.tangga || 1, d.diteruskan ? d.tembusan : []) +
      '<h2 style="margin-top:12px">' + (d.sudahTercatat ? 'Sudah tercatat sebelumnya' : d.diteruskan ? 'Tersimpan, diteruskan ke ' + esc(d.diteruskan.ke) : 'Tersimpan, selesai ditangani') + '</h2>' +
      (lb ? '<p>Laporan kejadian berat untuk ' + esc(d.siswa.nama) + ' (' + esc(d.siswa.kelas) + ') sudah masuk Kotak Masuk Tim Tatib. Poinnya ditetapkan Tim Tatib.</p>' +
        '<div class="himbauan-berat"><strong>Bawa murid ke ruang Tata Tertib</strong> atau temui guru Tata Tertib sekarang.</div>'
      : '<p>' + esc(d.siswa.nama) + ' (' + esc(d.siswa.kelas) + '): ' + esc(plg.nama) + ', <strong>+' + d.poin + ' poin</strong>' + (d.melawan ? ' (membangkang)' : '') + '.</p>' +
      '<p>Total poin sekarang <strong>' + d.total + '</strong> ' + lencanaLevel(d.level) + '</p>' +
      (/^Berat/.test(plg.kategori || '') && d.diteruskan ? '<div class="himbauan-berat"><strong>Bawa murid ke ruang Tata Tertib</strong> atau temui guru Tata Tertib sekarang.</div>' : '')) +
      (d.foto ? '<p class="redup">Foto bukti tersimpan dan masuk ke berkas bukti SP.</p>' : '');
    const alasan = (d.alasan || []).filter((x) => x !== 'dipilih guru pelapor');
    if (d.diteruskan) {
      h += '<p>' + (alasan.length ? 'Alasan: ' + esc(alasan.join('; ')) + '. ' : '') + 'Kasus masuk Kotak Masuk ' + esc(SEBUT_TANGGA[d.tangga]) +
        (d.tembusan && d.tembusan.length ? ', dengan tembusan ke ' + esc(sebutDaftar(d.tembusan)) : '') + '. Anda tidak perlu melapor lagi.</p>';
      const kontak = d.kontak || [];
      if (d.waOtomatis) {
        const ada = kontak.filter((x) => x.wa).map((x) => namaPendek(x.nama)), tanpa = kontak.filter((x) => !x.wa).map((x) => namaPendek(x.nama));
        const sebut = (a) => a.length > 1 ? a.slice(0, -1).join(', ') + ' dan ' + a[a.length - 1] : a.join('');
        h += '<p class="info-wa">' + ikon('wa') + '<span>' + esc(sebut(ada)) + ' dikabari otomatis lewat WhatsApp.' +
          (tanpa.length ? ' ' + esc(sebut(tanpa)) + ' belum punya nomor WA di tab Guru.' : '') + '</span></p>';
      } else if (kontak.length) {
        const tautan = location.origin + location.pathname + '#kotak';
        const berat = /^Berat/.test(plg.kategori || '');
        h += (berat ? '<div class="wa-segera"><p><strong>Pelanggaran berat: segera kabari ' + esc(d.diteruskan.ke) + ' lewat WhatsApp.</strong> Tekan tombol di bawah, lalu tekan Kirim di WhatsApp.</p>'
          : '<p class="redup">Kabari penerima lewat WhatsApp bila perlu:</p>') + '<div class="kontak">' + kontak.map((x) => tombolWa(x.wa,
          isiTemplat(S.templat.WA_KASUS_PENERIMA, { penerima: namaPendek(x.nama), nama: d.siswa.nama, kelas: d.siswa.kelas, pelanggaran: plg.nama, alasan: alasan.join('; ') || 'perlu bantuan', tautan: tautan }),
          'WA ' + namaPendek(x.nama), { jenis: 'kasus-penerima', ref: d.idLog, nis: d.siswa.nis })).join('') + '</div>' + (berat ? '</div>' : '');
      }
    } else if (d.tanggungJawabSaya) {
      h += '<p>Ini tanggung jawab Anda sebagai ' + esc(SEBUT_TANGGA[d.tangga]) + '. ' + esc(d.rekomendasi || '') + '</p>';
      if (d.waOrtu === '') h += '<p class="redup">No. WA orang tua belum diisi di tab Siswa (spreadsheet), jadi orang tua belum bisa dikabari lewat aplikasi.</p>';
      else if (d.waOrtu) h += '<div class="kontak">' + tombolWa(d.waOrtu, isiTemplat(S.templat.WA_KASUS_ORTU, { nama: d.siswa.nama, kelas: d.siswa.kelas,
        tanggal: new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta' }).format(new Date()), pelanggaran: plg.nama, pengirim: namaPendek(S.guru.nama), sekolah: S.sekolah }),
        'WA orang tua', { jenis: 'kasus-ortu', ref: d.idLog, nis: d.siswa.nis }) + '</div>';
    } else {
      h += '<p>Selesai di tangan Anda. Tidak perlu dilaporkan ke tim tata tertib.</p>';
    }
    if (d.naikLevel && d.langkahLevel) h += '<p class="naik">Naik ke Level ' + d.level + ': ' + esc(d.langkahLevel.tindakan) + '</p>';
    h += '<div class="aksi">' + (lb ? '<button type="button" class="tombol tombol-utama" data-aksi="siswa-sekejadian">Laporkan murid lain dari kejadian yang sama</button>' : '') +
      '<button type="button" class="tombol ' + (lb ? 'tombol-garis' : 'tombol-utama') + '" data-aksi="siswa-lain">Lapor murid lain</button>' +
      '<button type="button" class="tombol tombol-garis" data-aksi="lagi-siswa-ini">Pelanggaran lain untuk ' + esc(d.siswa.nama.split(' ')[0]) + '</button></div>' +
      (d.idLog ? '<p class="redup" style="margin-top:12px">Salah murid atau salah jenis pelanggaran? <button type="button" class="tautan" data-aksi="tarik-lapor">Tarik laporan ini</button> (hanya hari ini, sebelum ditindaklanjuti).</p>' : '');
    const el = $('c-hasil'); el.className = 'blok hasil'; el.innerHTML = h; el.hidden = false;
    if (C.ringkas) { C.ringkas.poin = d.total; C.ringkas.level = d.level; renderKartuLapor(); }
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    toast(d.diteruskan ? 'Tersimpan, diteruskan ke ' + d.diteruskan.ke : 'Laporan tersimpan', 'hadir');
  }

  /* =================================================================
   *  KOTAK MASUK
   * ================================================================= */
  const T = { status: 'Menunggu', item: [] };
  function initTL() {
    if (S.siap.kotak) return;
    S.siap.kotak = true;
    if (S.ruang === 'bk') { const b = document.querySelector('#p-kotak .segmen button[data-status="Selesai"]'); if (b) b.textContent = 'Terentaskan'; }
    document.querySelectorAll('#p-kotak .segmen button').forEach((b) => b.addEventListener('click', () => {
      T.status = b.dataset.status;
      document.querySelectorAll('#p-kotak .segmen button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      muatTL();
    }));
    $('tl-daftar').addEventListener('click', klikTL);
    $('tl-daftar').addEventListener('change', (e) => {
      if (e.target.name && e.target.name.indexOf('tl-akhir-') === 0) e.target.closest('.form-tl').querySelector('select').hidden = e.target.value !== 'teruskan';
    });
  }
  async function muatTL() {
    initTL();
    const status = T.status;
    $('tl-ket').textContent = 'Memuat…';
    try {
      const d = await api('tatib.tindakLanjut', { status: status });
      if (status !== T.status) return;
      T.item = d.item || []; renderTL();
    } catch (e) { $('tl-ket').textContent = e.message; }
  }
  function renderTL() {
    const n = T.item.length;
    if (T.status === 'Menunggu') {
      aturLencana(n);
      $('tl-ket').textContent = n ? n + ' kasus menunggu tindakan Anda. Rekomendasinya ada di setiap kartu.' : 'Tidak ada kasus yang menunggu. Kasus baru muncul di sini saat murid naik ke tangga Anda.';
    } else if (T.status === 'Tembusan') {
      $('tl-ket').textContent = n ? 'Kasus 30 hari terakhir yang ditangani tangga di atas Anda. Cukup diketahui, tidak perlu tindakan.' : 'Belum ada tembusan dalam 30 hari terakhir.';
    } else {
      $('tl-ket').textContent = n ? 'Kasus yang sudah ditindaklanjuti dalam 60 hari terakhir.' : 'Belum ada kasus selesai dalam 60 hari terakhir.';
    }
    $('tl-ket').textContent = istilah($('tl-ket').textContent);
    $('tl-daftar').innerHTML = istilah(T.item.map(kartuTL).join(''));
  }
  function kartuTL(it) {
    const lain = PENERIMA.filter((x) => x !== it.ke && x !== 'Kepala Sekolah');
    const tunggu = it.status === 'Menunggu' && T.status === 'Menunggu';
    let h = '<li class="kasus ' + kelasKat(it.kategori) + '" data-id="' + esc(it.idLog) + '">' +
      '<div class="kasus-kepala">' + fotoHtml({ nis: it.nis, nama: it.nama }) + '<span><span class="nm">' + esc(it.nama) + '</span><span class="kl">' + esc(it.kelas) + '</span></span>' +
      '<span class="wkt">' + esc(it.tanggal) + (it.waktu ? '<br>' + esc(it.waktu) : '') + '</span></div>' +
      '<p class="plg">' + esc(it.pelanggaran) + ' <span class="kat ' + kelasKat(it.kategori) + '">' + esc(it.kategori || '-') + '</span> <span class="tag">+' + it.poin + '</span>' +
      (it.melawan ? ' <span class="tag merah">membangkang</span>' : '') + (/^\[Kejadian bersama/.test(it.catatan || '') ? ' <span class="tag">kejadian bersama</span>' : '') + '</p>' +
      '<p class="meta"><span class="chip-tangga"><b>' + (it.tangga || 1) + '</b>' + esc(LABEL_TANGGA[it.tangga || 1]) + '</span> dilaporkan ' + esc(namaPendek(it.pelapor) || '-') +
      (it.status === 'Selesai' && it.ditindakOleh ? ', ditangani ' + esc(namaPendek(it.ditindakOleh)) : '') + '</p>';
    if (it.alasan) h += '<p class="meta">Alasan: ' + esc(it.alasan) + '</p>';
    if (tunggu && it.rekomendasi) h += '<div class="tugas"><strong>Yang perlu Anda lakukan</strong>' + esc(it.rekomendasi) + '</div>';
    if (T.status === 'Tembusan') h += '<p class="meta">Ditangani ' + esc(it.ke || '-') + (it.status === 'Menunggu' ? ', belum selesai' : ', sudah selesai') + '.</p>';
    if (it.catatan) h += '<div class="catatan">Kejadian: ' + esc(it.catatan) + '</div>';
    if (it.tindakan) h += '<div class="catatan">' + esc(it.tindakan) + '</div>';
    h += '<div class="aksi">';
    const belumJenis = it.idPlg === ID_LAPOR_BERAT;
    const perluTetapkan = tunggu && bolehPilihBerat() && (belumJenis || /^Berat/.test(it.kategori || ''));
    if (perluTetapkan) h += '<button type="button" class="tombol ' + (belumJenis ? 'tombol-utama' : 'tombol-garis') + '" data-aksi="buka-tetapkan">' + (belumJenis ? 'Tetapkan pelanggaran' : 'Ganti jenis') + '</button>';
    if (tunggu) h += '<button type="button" class="tombol ' + (perluTetapkan && belumJenis ? 'tombol-garis' : 'tombol-utama') + '" data-aksi="buka-tl">Tindak lanjuti</button>';
    if (tunggu && jenisPbnKasus(it)) h += '<button type="button" class="tombol tombol-garis" data-aksi="pbn">' + ikon('surat') + 'Pernyataan murid</button>';
    if (tunggu && S.akses.aturProgram) h += '<button type="button" class="tombol tombol-garis" data-aksi="program">' + ikon('pembinaan') + 'Masa pembinaan</button>';
    if (T.status !== 'Tembusan' && it.waOrtu !== undefined) {
      h += tombolWa(it.waOrtu, isiTemplat(S.templat.WA_KASUS_ORTU, { nama: it.nama, kelas: it.kelas, tanggal: it.tanggal, pelanggaran: it.pelanggaran, pengirim: namaPendek(S.guru.nama), sekolah: S.sekolah }),
        it.waOrtuDibuka ? 'Ortu dikabari' : 'WA orang tua', { jenis: 'kasus-ortu', ref: it.idLog, nis: it.nis }, !!it.waOrtuDibuka);
    }
    if (S.akses.riwayat) h += '<button type="button" class="tautan" data-aksi="riwayat" data-nis="' + esc(it.nis) + '">Riwayat murid</button>';
    h += '</div>';
    if (perluTetapkan) {
      const pil = Array.from(S.master.values()).filter((m) => m.id !== ID_LAPOR_BERAT).sort((a, b) => urutKategori(b.kategori, a.kategori) || a.id.localeCompare(b.id, 'id', { numeric: true }));
      const grup = {}; pil.forEach((m) => { (grup[m.kategori] = grup[m.kategori] || []).push(m); });
      h += '<div class="form-tetapkan" hidden><p class="keterangan">' + (belumJenis ? 'Baca cerita kejadian dan dengar muridnya, lalu pilih jenis pelanggaran yang tepat. Bila tidak terbukti, langsung tekan Tindak lanjuti tanpa menetapkan.'
        : 'Bila jenis yang dipilih guru pelapor kurang tepat, ganti di sini. Poin murid ikut menyesuaikan.') + '</p>' +
        '<label class="label" for="tp-' + esc(it.idLog) + '">Jenis pelanggaran</label><select id="tp-' + esc(it.idLog) + '" class="isian"><option value="">Pilih…</option>' +
        Object.keys(grup).sort((a, b) => urutKategori(b, a)).map((k) => '<optgroup label="' + esc(k) + '">' + grup[k].map((m) => '<option value="' + esc(m.id) + '">' + esc(m.id + ' ' + m.nama + ' (+' + m.bobot + ')') + '</option>').join('') + '</optgroup>').join('') +
        '</select><button type="button" class="tombol tombol-utama" data-aksi="simpan-tetapkan" style="margin-top:10px">Simpan penetapan</button></div>';
    }
    if (tunggu) {
      const nama = 'tl-akhir-' + esc(it.idLog);
      h += '<div class="form-tl" hidden><label class="label" for="tl-t-' + esc(it.idLog) + '">Tindakan yang sudah dilakukan</label>' +
        '<textarea id="tl-t-' + esc(it.idLog) + '" class="isian" rows="3" maxlength="500" placeholder="Contoh: murid dipanggil, orang tua dihubungi lewat WA"></textarea>' +
        '<div class="opsi" style="margin-top:10px"><label><input type="radio" name="' + nama + '" value="selesai" checked><span><strong>Selesai</strong><small>Kasus ditutup di tangga ini.</small></span></label>' +
        '<label><input type="radio" name="' + nama + '" value="teruskan"><span><strong>Naikkan ke tangga lain</strong><small>Bila murid perlu ditangani peran lain.</small>' +
        '<select class="isian" hidden aria-label="Teruskan ke">' + lain.map((x) => '<option>' + esc(x) + '</option>').join('') + '</select></span></label></div>' +
        '<button type="button" class="tombol tombol-utama" data-aksi="simpan-tl">Simpan tindak lanjut</button></div>';
    }
    return h + '</li>';
  }
  /** Kasus di tangga wali kelas/BK yang bisa dibuatkan pernyataan pembinaan oleh guru ini. */
  function jenisPbnKasus(it) {
    if ((it.tangga === 2 || it.ke === 'Wali Kelas') && punya(['Wali Kelas']) && S.guru.kelasWali && S.guru.kelasWali === it.kelas) return 'wali';
    return '';
  }
  async function klikTL(e) {
    const a = e.target.closest('[data-aksi]');
    if (!a) return;
    const li = a.closest('.kasus');
    if (a.dataset.aksi === 'riwayat') { bukaRiwayatDari(a.dataset.nis); return; }
    if (a.dataset.aksi === 'program') {
      const it = T.item.filter((x) => x.idLog === li.dataset.id)[0];
      if (it) bukaFormProgram({ nis: it.nis, refKasus: it.idLog, pelanggaran: it.pelanggaran + ' (' + it.tanggal + ')' });
      return;
    }
    if (a.dataset.aksi === 'pbn') {
      const it = T.item.filter((x) => x.idLog === li.dataset.id)[0];
      if (!it) return;
      const kode = jenisPbnKasus(it);
      bukaPernyataan(it.nis, { jenis: kode, pilih: [it.idLog], refKasus: it.idLog, sesudah: (d) => {
        const f = li.querySelector('.form-tl'); if (!f) return;
        f.hidden = false;
        const ta = f.querySelector('textarea');
        if (!ta.value.trim()) ta.value = (kode === 'bk' ? 'Bimbingan konseling diberikan' : 'Nasihat dan bimbingan khusus diberikan') + '; murid menandatangani pernyataan (' + d.id + ').';
      } });
      return;
    }
    if (a.dataset.aksi === 'buka-tetapkan') { const f = li.querySelector('.form-tetapkan'); f.hidden = !f.hidden; if (!f.hidden) f.querySelector('select').focus(); return; }
    if (a.dataset.aksi === 'simpan-tetapkan') {
      const sel = li.querySelector('.form-tetapkan select');
      if (!sel.value) { sel.focus(); toast('Pilih dulu jenis pelanggarannya.', 'galat'); return; }
      a.disabled = true; a.textContent = 'Menyimpan…';
      try {
        const d = await api('tatib.tetapkan', { idLog: li.dataset.id, idPlg: sel.value });
        const it = T.item.filter((x) => x.idLog === li.dataset.id)[0];
        if (it) Object.assign(it, { idPlg: d.idPlg, pelanggaran: d.pelanggaran, kategori: d.kategori, poin: d.poin });
        renderTL();
        toast((it && it.idPlg !== d.idPlg ? '' : '') + 'Ditetapkan: ' + d.pelanggaran + ', +' + d.poin + ' poin. Total poin murid ' + d.total + '. Lanjutkan dengan Tindak lanjuti.', 'hadir', 6000);
      } catch (err) { a.disabled = false; a.textContent = 'Simpan penetapan'; toast(err.message, 'galat', 5000); }
      return;
    }
    if (a.dataset.aksi === 'buka-tl') { const f = li.querySelector('.form-tl'); f.hidden = !f.hidden; if (!f.hidden) f.querySelector('textarea').focus(); return; }
    if (a.dataset.aksi === 'simpan-tl') {
      const f = li.querySelector('.form-tl'), tindakan = f.querySelector('textarea').value.trim();
      if (!tindakan) { f.querySelector('textarea').focus(); toast('Tulis dulu tindakan yang sudah dilakukan.', 'galat'); return; }
      const terus = f.querySelector('input[value="teruskan"]').checked, ke = terus ? f.querySelector('select').value : '';
      a.disabled = true; a.textContent = 'Menyimpan…';
      try {
        const d = await api('tatib.selesaikan', { idLog: li.dataset.id, tindakan: tindakan, teruskanKe: ke });
        T.item = T.item.filter((x) => x.idLog !== li.dataset.id); renderTL();
        toast(d.status === 'Selesai' ? 'Tindak lanjut tersimpan. Kasus selesai.' : 'Tersimpan dan diteruskan ke ' + ke + (d.waOtomatis ? '. Penerima dikabari lewat WA.' : '.'), 'hadir', 4000);
      } catch (err) { a.disabled = false; a.textContent = 'Simpan tindak lanjut'; toast(err.message, 'galat', 5000); }
    }
  }

  /* =================================================================
   *  SISWA (riwayat)
   * ================================================================= */
  const bolehLihat = (s) => luas() || (punya(['Wali Kelas']) && !!S.guru.kelasWali && s.kelas === S.guru.kelasWali);
  function initRiwayat() {
    if (S.siap.siswa) return;
    S.siap.siswa = true;
    pemilihSiswa($('r-siswa-pilih'), { id: 'r', label: 'Pilih murid', saring: bolehLihat, tampilSemua: true,
      catatan: luas() ? '' : 'Murid kelas ' + S.guru.kelasWali + '.', pilih: (s) => bukaRiwayat(s.nis) });
    $('r-detail').addEventListener('submit', kirimFormRiwayat);
    $('r-detail').addEventListener('click', async (e) => {
      const a = e.target.closest('[data-aksi]');
      if (!a) return;
      const aksi = a.dataset.aksi;
      if (aksi === 'lapor-siswa') { const s = S.siswa.get(a.dataset.nis); buka('lapor'); resetLapor(false); pilihSiswaLapor(s); return; }
      if (aksi === 'foto-bukti') { lihatFotoBukti(a.dataset.id, a.dataset.judul); return; }
      if (aksi === 'koreksi') { const nis = a.dataset.nis; bukaKoreksi({ id: a.dataset.id, jalur: a.dataset.jalur, judul: a.dataset.judul, sesudah: () => bukaRiwayat(nis, true) }); return; }
      if (aksi === 'pdf-pbn') { pdfPernyataan(a, a.dataset.id); return; }
      if (aksi === 'pernyataan') { const nis = a.dataset.nis; bukaPernyataan(nis, { sesudah: () => bukaRiwayat(nis, true) }); return; }
      if (aksi === 'program') { bukaFormProgram({ nis: a.dataset.nis }); return; }
      if (aksi === 'laporan') { const f = $('r-form-laporan'); f.hidden = !f.hidden; $('r-form-prestasi') && ($('r-form-prestasi').hidden = true); if (!f.hidden) f.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      if (aksi === 'prestasi') { const f = $('r-form-prestasi'); f.hidden = !f.hidden; $('r-form-laporan') && ($('r-form-laporan').hidden = true); if (!f.hidden) $('r-prs-nama').focus(); return; }
      if (aksi === 'tutup-laporan') { $('r-form-laporan').hidden = true; return; }
      if (aksi === 'tutup-prestasi') { $('r-form-prestasi').hidden = true; return; }
      if (aksi === 'lihat-prg') { PR.buka = a.dataset.id; PR.filter = 'aktif'; return; }
      if (aksi === 'berkas') {
        a.disabled = true; a.textContent = 'Menyusun berkas…';
        $('r-berkas').innerHTML = '<p class="keterangan">Menyusun PDF berisi rekap pelanggaran, foto bukti, dan pernyataan. Bisa sampai setengah menit.</p>';
        try {
          const p = await buatBerkas(a.dataset.nis, 0, '');
          $('r-berkas').innerHTML = tautanPdf('Berkas bukti siap (' + p.jumlah.pelanggaran + ' pelanggaran, ' + p.jumlah.foto + ' foto, ' + p.jumlah.pembinaan + ' pernyataan)', p);
        } catch (er) { $('r-berkas').innerHTML = '<p class="pesan-galat">' + esc(er.message) + '</p>'; }
        a.disabled = false; a.textContent = 'Buat berkas bukti (PDF)';
      }
    });
  }
  async function kirimFormRiwayat(e) {
    const f = e.target.closest('form');
    if (!f || (f.id !== 'r-form-laporan' && f.id !== 'r-form-prestasi')) return;
    e.preventDefault();
    const nis = rNis, tombol = f.querySelector('button[type="submit"]');
    if (f.id === 'r-form-laporan') {
      tombol.disabled = true; tombol.textContent = 'Menyusun PDF…';
      $('r-berkas').innerHTML = '<p class="keterangan">Menyusun laporan murid. Biasanya 10 sampai 20 detik.</p>';
      try {
        const d = await api('tatib.laporanSiswa', { nis: nis, periode: (f.querySelector('input[name="r-periode"]:checked') || {}).value || 'semester', catatan: $('r-catatan').value });
        const p = pdfDariBase64(d);
        $('r-berkas').innerHTML = tautanPdf('Laporan siap (' + d.jumlah.pelanggaran + ' pelanggaran, ' + d.jumlah.prestasi + ' prestasi, ' + d.jumlah.alfa + ' alfa)', p);
        f.hidden = true;
      } catch (er) { $('r-berkas').innerHTML = '<p class="pesan-galat">' + esc(er.message) + '</p>'; }
      tombol.disabled = false; tombol.textContent = 'Buat PDF';
      return;
    }
    const nama = $('r-prs-nama').value.trim();
    if (nama.length < 4) { $('r-prs-nama').focus(); toast('Tulis nama lomba atau kegiatannya.', 'galat'); return; }
    tombol.disabled = true; tombol.textContent = 'Menyimpan…';
    try {
      const d = await api('tatib.catatPrestasi', { nis: nis, nama: nama, peringkat: $('r-prs-peringkat').value.trim(), tingkat: $('r-prs-tingkat').value });
      toast('Prestasi ' + d.nama + ' tersimpan' + (d.potongan ? ', poin berkurang ' + d.potongan : '') + (d.terpotongBatas ? ' (batas 15 poin per semester)' : '') + '.', 'hadir', 5000);
      bukaRiwayat(nis, true);
    } catch (er) { toast(er.message, 'galat', 6000); tombol.disabled = false; tombol.textContent = 'Simpan prestasi'; }
  }
  function bukaRiwayatDari(nis) { buka('siswa'); bukaRiwayat(nis); }
  let rNis = '';
  async function bukaRiwayat(nis, diam) {
    rNis = nis;
    const el = $('r-detail');
    el.hidden = false;
    if (!diam) el.innerHTML = '<div class="blok"><p class="memuat">Memuat riwayat…</p></div>';
    try {
      const d = await api('tatib.riwayat', { nis: nis });
      el.innerHTML = renderRiwayat(d); muatFoto(nis);
      if (!diam) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (e) { el.innerHTML = '<div class="blok"><p class="kosong">' + esc(e.message) + '</p></div>'; }
  }
  function renderRiwayat(d) {
    const s = d.siswa, L = d.langkahLevel || {};
    let h = '<div class="blok"><div class="kepala-riwayat">' + fotoHtml(s) + '<div><h2>' + esc(s.nama) + '</h2>' +
      '<p>' + esc(s.kelas) + ', NIS ' + esc(s.nis) + (s.nisn ? ', NISN ' + esc(s.nisn) : '') + '</p>' + (s.wali ? '<p>Wali kelas: ' + esc(namaPendek(s.wali)) + '</p>' : '') + '</div></div>' +
      meterHtml(d.poin, d.level) + '<p class="keterangan" style="margin:2px 0 0">Poin dihitung sejak ' + esc(d.periodeMulai) + '.</p>' +
      '<div class="langkah-level">' + (d.level > 0 ? '<strong>' + esc(L.pj) + ':</strong> ' : '') + esc(L.tindakan) + '</div>';
    const k = d.kehadiran || {};
    h += '<div class="statistik">' + ['Hadir', 'Terlambat', 'Sakit', 'Izin', 'Alfa'].map((x) => '<div><b>' + (k[x] || 0) + '</b><span>' + x + '</span></div>').join('') + '</div>';
    if (d.alfaSemester) h += '<p class="keterangan">Alfa ' + esc(d.semester) + ': <strong>' + d.alfaSemester + ' hari</strong>' +
      (d.alfaSemester >= 12 ? ', ditangani Tim Tatib' : d.alfaSemester >= 6 ? ', pertemuan orang tua bersama Tim Tatib' : d.alfaSemester >= 3 ? ', dipanggil wali kelas' : '') + '. Batas ' + (d.batasAlfa || 12) + ' alfa dalam satu tahun pelajaran.</p>';
    h += '<h3 class="sub-judul">Pelanggaran (' + d.pelanggaran.length + ')</h3>';
    h += d.pelanggaran.length ? '<ol class="linimasa">' + d.pelanggaran.map((p) =>
      '<li class="' + kelasKat(p.kategori) + '"><strong>+' + p.poin + '</strong> ' + esc(p.pelanggaran) + (p.melawan ? ' <span class="tag merah">membangkang</span>' : '') +
      (p.bukti ? ' <button type="button" class="chip-bukti" data-aksi="foto-bukti" data-id="' + esc(p.idLog) + '" data-judul="' + esc(p.pelanggaran + ', ' + p.tanggal) + '">' + ikon('kamera') + 'Foto bukti</button>' : '') +
      '<span class="meta">' + esc(p.tanggal) + ', ' + esc(p.kategori || '-') + ', dilaporkan ' + esc(namaPendek(p.pelapor) || '-') + '. ' +
      (p.tangga >= 2 ? 'Tangga ' + p.tangga + ' (' + esc(LABEL_TANGGA[p.tangga]) + '), ' + (p.status === 'Menunggu' ? 'menunggu' : 'selesai') : 'Ditangani guru yang menemukan') + '.</span>' +
      (p.tindakan ? '<span class="meta" style="white-space:pre-wrap">' + esc(p.tindakan) + '</span>' : '') +
      (p.bolehKoreksi ? '<span class="meta"><button type="button" class="tautan" data-aksi="koreksi" data-id="' + esc(p.idLog) + '" data-jalur="' + esc(p.bolehKoreksi) + '" data-nis="' + esc(s.nis) +
        '" data-judul="' + esc(p.pelanggaran + ', ' + p.tanggal + ', +' + p.poin + ' poin') + '">' + (p.bolehKoreksi === 'tarik' ? 'Tarik laporan ini (salah input)' : 'Koreksi: tidak terbukti') + '</button></span>' : '') + '</li>').join('') + '</ol>'
      : '<p class="kosong">Belum ada pelanggaran pada periode ini.</p>';
    const kr = d.dikoreksi || [];
    if (kr.length) h += '<h3 class="sub-judul">Laporan yang dikoreksi (' + kr.length + ')</h3><ul class="baris-ringkas">' + kr.map((p) =>
      '<li><s>' + esc(p.pelanggaran) + '</s> <span class="tag">' + esc(p.koreksi) + '</span>' +
      '<span class="meta">' + esc(p.tanggal) + ', semula +' + p.poinAwal + ' poin, dilaporkan ' + esc(namaPendek(p.pelapor) || '-') + '. Tidak dihitung dalam poin.</span>' +
      '<span class="meta">Dikoreksi ' + esc(namaPendek(p.dikoreksiOleh) || '-') + (p.waktuKoreksi ? ', ' + esc(p.waktuKoreksi) : '') + ': ' + esc(p.alasanKoreksi) + '</span></li>').join('') + '</ul>';
    const pb = d.pembinaan || [];
    h += '<h3 class="sub-judul">Pembinaan dan pernyataan murid (' + pb.length + ')</h3>';
    h += pb.length ? '<ul class="baris-ringkas">' + pb.map((b) => '<li><strong>' + esc(b.jenis) + '</strong>, ' + esc(b.tanggal) +
      '<span class="meta">Oleh ' + esc(namaPendek(b.pembina)) + '. ' + esc(b.pelanggaran) + '</span>' + (b.komitmen ? '<span class="meta">Janji murid: ' + esc(b.komitmen) + '</span>' : '') +
      '<span class="meta"><button type="button" class="tautan" data-aksi="pdf-pbn" data-id="' + esc(b.id) + '">Buat PDF untuk dicetak</button></span></li>').join('') + '</ul>'
      : '<p class="kosong">Belum ada pernyataan pembinaan yang ditandatangani murid.</p>';
    h += programRiwayatHtml(d);
    if (d.pemulihan.length) h += '<h3 class="sub-judul">Pemulihan, pembinaan, dan prestasi</h3><ul class="baris-ringkas">' + d.pemulihan.map((r) =>
      '<li>' + esc(r.kategori) + ': <strong>' + esc(r.status) + '</strong>' + (r.potongan ? ' <span class="tag hijau">−' + r.potongan + ' poin</span>' : '') +
      '<span class="meta">' + esc(r.tanggal) + (r.catatan ? ', ' + esc(r.catatan) : '') + '</span></li>').join('') + '</ul>';
    if (d.surat.length) h += '<h3 class="sub-judul">Surat pernyataan</h3><ul class="baris-ringkas">' + d.surat.map((x) =>
      '<li>SP-' + x.lapis + ', ' + esc(x.tanggal) + '<span class="meta">' + (x.nomor ? 'Nomor ' + esc(x.nomor) + ', ' : '') + esc(x.id) + ', ' + x.poin + ' poin saat dicetak, tanda tangan: ' + esc(x.ttd || '-') + '</span></li>').join('') + '</ul>';
    if (d.catatanHadir.length) h += '<h3 class="sub-judul">Catatan kehadiran</h3><ul class="baris-ringkas">' + d.catatanHadir.map((x) =>
      '<li><strong>' + esc(x.status) + '</strong>, ' + esc(x.tanggal) + (x.jam ? ', ' + esc(String(x.jam).slice(0, 5)) : '') + (x.ket ? '<span class="meta">' + esc(x.ket) + '</span>' : '') + '</li>').join('') + '</ul>';
    h += '<div class="aksi-riwayat">';
    if ((d.bolehPembinaan || []).length) h += '<button type="button" class="tombol tombol-utama" data-aksi="pernyataan" data-nis="' + esc(s.nis) + '">' + ikon('surat') + 'Catat pernyataan pembinaan</button>';
    if (d.bolehAturProgram) h += '<button type="button" class="tombol tombol-garis" data-aksi="program" data-nis="' + esc(s.nis) + '">' + ikon('pembinaan') + 'Tetapkan masa pembinaan</button>';
    if (d.bolehBerkas) h += '<button type="button" class="tombol tombol-utama" data-aksi="laporan" data-nis="' + esc(s.nis) + '">' + ikon('surat') + 'Cetak laporan murid (PDF)</button>';
    if (d.bolehPrestasi) h += '<button type="button" class="tombol tombol-garis" data-aksi="prestasi" data-nis="' + esc(s.nis) + '">Catat prestasi</button>';
    if (d.bolehBerkas) h += '<button type="button" class="tombol tombol-garis" data-aksi="berkas" data-nis="' + esc(s.nis) + '">Buat berkas bukti (PDF)</button>';
    h += '<button type="button" class="tombol tombol-garis" data-aksi="lapor-siswa" data-nis="' + esc(s.nis) + '">Lapor pelanggaran murid ini</button></div>';
    if (d.bolehBerkas) h += '<form class="form-laporan" id="r-form-laporan" hidden><h3 class="sub-judul">Laporan perkembangan kedisiplinan</h3>' +
      '<p class="keterangan">Berisi kehadiran, pelanggaran beserta penanganannya, pembinaan, dan prestasi. Untuk dibagikan kepada orang tua atau dilampirkan saat rapor.</p>' +
      '<div class="segmen" role="radiogroup"><label><input type="radio" name="r-periode" value="semester" checked> <span>Semester ini</span></label><label><input type="radio" name="r-periode" value="tahun"> <span>Satu tahun pelajaran</span></label></div>' +
      '<label class="label" for="r-catatan">Catatan wali kelas <span class="redup">(opsional, tercetak di laporan)</span></label><textarea id="r-catatan" rows="3" maxlength="1500" placeholder="Misalnya perkembangan sikap, saran untuk orang tua"></textarea>' +
      '<div class="aksi-riwayat"><button type="submit" class="tombol tombol-utama">Buat PDF</button><button type="button" class="tombol tombol-garis" data-aksi="tutup-laporan">Batal</button></div></form>';
    if (d.bolehPrestasi) h += '<form class="form-laporan" id="r-form-prestasi" hidden><h3 class="sub-judul">Catat prestasi</h3>' +
      '<label class="label" for="r-prs-nama">Nama lomba atau kegiatan</label><input id="r-prs-nama" maxlength="160" placeholder="Misalnya Lomba Paskibra HUT RI Kecamatan Wonosari">' +
      '<label class="label" for="r-prs-peringkat">Peringkat <span class="redup">(opsional)</span></label><input id="r-prs-peringkat" maxlength="60" placeholder="Misalnya Juara 1">' +
      '<label class="label" for="r-prs-tingkat">Tingkat</label><select id="r-prs-tingkat">' + (d.tingkatPrestasi || []).map((t) => '<option>' + esc(t) + '</option>').join('') + '</select>' +
      '<p class="keterangan">Juara mengurangi poin: sekolah/kecamatan 2, kabupaten 5, provinsi 8, nasional 10, paling banyak 15 poin per semester.</p>' +
      '<div class="aksi-riwayat"><button type="submit" class="tombol tombol-utama">Simpan prestasi</button><button type="button" class="tombol tombol-garis" data-aksi="tutup-prestasi">Batal</button></div></form>';
    h += '<div id="r-berkas"></div>';
    return h + '</div>';
  }

  /* =================================================================
   *  WASPADA & SURAT
   * ================================================================= */
  const Z = { siswa: [], bolehSurat: false, pdf: {}, berkas: {} };
  async function muatZona() {
    if (!S.siap.waspada) { S.siap.waspada = true; $('z-daftar').addEventListener('click', klikZona); }
    $('z-ket').textContent = 'Memuat…';
    try { const d = await api('tatib.zona'); Z.siswa = d.siswa || []; Z.bolehSurat = !!d.bolehSurat; renderZona(); }
    catch (e) { $('z-ket').textContent = e.message; }
  }
  function renderZona() {
    const n = Z.siswa.length;
    $('z-ket').textContent = (n ? n + ' murid' + (luas() ? '' : ' kelas ' + S.guru.kelasWali) + ' sudah mencapai level tindakan, poin tertinggi di atas.' : 'Belum ada murid yang mencapai Level 1.') +
      (n && !Z.bolehSurat ? ' Surat pernyataan dibuat oleh Tim Tatib atau Wakasek.' : '');
    $('z-daftar').innerHTML = Z.siswa.map((s) => {
      const L = s.langkah || {}, berikut = s.lapisTerakhir < s.lapisPerlu ? s.lapisTerakhir + 1 : 0;
      let h = '<li class="kasus lv' + s.level + '" data-nis="' + esc(s.nis) + '"><div class="kasus-kepala">' + fotoHtml(s) +
        '<span><span class="nm">' + esc(s.nama) + '</span><span class="kl">' + esc(s.kelas) + '</span></span><span></span></div>' + meterHtml(s.poin, s.level) +
        '<div class="tugas"><strong>' + esc(L.pj || 'Tindakan') + '</strong>' + esc(L.tindakan) + '</div>' +
        '<p class="meta">Surat terakhir: ' + (s.lapisTerakhir ? 'SP-' + s.lapisTerakhir : 'belum ada') + (berikut ? ' <span class="tag merah">perlu SP-' + berikut + '</span>' : '') + '</p>';
      const pdf = Z.pdf[s.nis];
      if (pdf) h += '<div class="surat-siap">SP-' + pdf.lapis + (pdf.nomor ? ' (Nomor ' + esc(pdf.nomor) + ')' : '') + ' siap: <a href="' + pdf.url + '" target="_blank" rel="noopener">Buka PDF</a><a href="' + pdf.url + '" download="' + esc(pdf.nama) + '">Unduh</a>' +
        (pdf.drive ? '<a href="' + esc(pdf.drive) + '" target="_blank" rel="noopener">Lihat di Drive</a>' : '') + '</div>';
      const bk = Z.berkas[s.nis];
      if (bk) h += bk.memuat ? '<p class="meta">Menyusun berkas bukti (rekap, foto, pernyataan)…</p>' : bk.galat ? '<p class="pesan-galat">Berkas bukti gagal: ' + esc(bk.galat) + '</p>'
        : tautanPdf('Berkas bukti' + (bk.lapis ? ' SP-' + bk.lapis : '') + ' siap', bk);
      h += '<div class="aksi">';
      if (Z.bolehSurat && berikut) h += '<button type="button" class="tombol tombol-utama" data-aksi="surat" data-lapis="' + berikut + '">Buat SP-' + berikut + '</button>';
      else if (Z.bolehSurat && s.lapisPerlu) h += '<button type="button" class="tombol tombol-garis" data-aksi="surat" data-lapis="' + s.lapisPerlu + '">Cetak ulang SP-' + s.lapisPerlu + '</button>';
      if (S.akses.berkas) h += '<button type="button" class="tombol tombol-garis" data-aksi="berkas">Berkas bukti</button>';
      return h + '<button type="button" class="tautan" data-aksi="riwayat">Riwayat murid</button></div></li>';
    }).join('');
  }
  async function klikZona(e) {
    const a = e.target.closest('[data-aksi]');
    if (!a) return;
    const nis = a.closest('.kasus').dataset.nis;
    if (a.dataset.aksi === 'riwayat') { bukaRiwayatDari(nis); return; }
    if (a.dataset.aksi === 'surat') {
      const lapis = Number(a.dataset.lapis);
      a.disabled = true; a.textContent = 'Membuat surat…';
      try {
        const d = await api('tatib.surat', { nis: nis, lapis: lapis });
        const bin = atob(d.pdf), isi = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) isi[i] = bin.charCodeAt(i);
        if (Z.pdf[nis]) URL.revokeObjectURL(Z.pdf[nis].url);
        Z.pdf[nis] = { lapis: lapis, nomor: d.nomor || '', url: URL.createObjectURL(new Blob([isi], { type: 'application/pdf' })), nama: d.namaFile, drive: d.url };
        const s = Z.siswa.filter((x) => x.nis === nis)[0]; if (s) s.lapisTerakhir = Math.max(s.lapisTerakhir, lapis);
        toast('SP-' + lapis + ' dibuat' + (d.nomor ? ', nomor ' + d.nomor : '') + '. Berkas buktinya sedang disusun.', 'hadir', 5000);
        Z.berkas[nis] = { memuat: true }; renderZona();
        try { Z.berkas[nis] = await buatBerkas(nis, lapis, d.idSurat); } catch (er) { Z.berkas[nis] = { galat: er.message }; }
        renderZona();
      } catch (err) { renderZona(); toast(err.message, 'galat', 6000); }
    }
    if (a.dataset.aksi === 'berkas') {
      const s = Z.siswa.filter((x) => x.nis === nis)[0] || {};
      Z.berkas[nis] = { memuat: true }; renderZona();
      try { Z.berkas[nis] = await buatBerkas(nis, s.lapisTerakhir || 0, ''); } catch (er) { Z.berkas[nis] = { galat: er.message }; }
      renderZona();
    }
  }

  /* =================================================================
   *  FOTO BUKTI, PERNYATAAN PEMBINAAN, BERKAS BUKTI SP
   * ================================================================= */
  /** Foto dari kamera/galeri → JPEG kecil (data URL) agar ringan dikirim lewat sinyal sekolah. */
  async function kompresFoto(file, maks, batas) {
    maks = maks || 1280; batas = batas || 380000;
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Foto tidak bisa dibuka.')); i.src = url; });
      const sk = Math.min(1, maks / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * sk); c.height = Math.round(img.naturalHeight * sk);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      let q = 0.78, d = c.toDataURL('image/jpeg', q);
      while (d.length * 0.75 > batas && q > 0.4) { q -= 0.1; d = c.toDataURL('image/jpeg', q); }
      return d;
    } finally { URL.revokeObjectURL(url); }
  }
  /** Foto kegiatan ekskul: dikecilkan lalu dicap tanggal dan jam pengambilan (dari berkas foto)
   *  di pojok kanan bawah, supaya foto lama tidak bisa tampil sebagai foto pertemuan lain. */
  async function fotoBerstempel(file, label) {
    const waktu = new Date(file.lastModified || Date.now());
    const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' });
    const tgl = f.format(waktu);
    const jam = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hour12: false }).format(waktu).replace(':', '.');
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Foto tidak bisa dibuka.')); i.src = url; });
      const sk = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * sk); c.height = Math.round(img.naturalHeight * sk);
      const g = c.getContext('2d');
      g.drawImage(img, 0, 0, c.width, c.height);
      const p = tgl.split('-').map(Number), dt = new Date(p[0], p[1] - 1, p[2]);
      const teks = (label ? label + ' · ' : '') + NAMA_HARI_PENDEK[dt.getDay()] + ', ' + p[2] + ' ' + NAMA_BULAN_PENDEK[p[1] - 1] + ' ' + p[0] + ', ' + jam + ' WIB';
      const ukuran = Math.max(14, Math.round(c.width / 38));
      g.font = '700 ' + ukuran + 'px "Plus Jakarta Sans", Arial, sans-serif';
      const lebar = g.measureText(teks).width, pad = Math.round(ukuran * 0.5);
      g.fillStyle = 'rgba(0,0,0,0.55)';
      g.fillRect(c.width - lebar - pad * 3, c.height - ukuran - pad * 3, lebar + pad * 2, ukuran + pad * 2);
      g.fillStyle = '#fff'; g.textBaseline = 'top';
      g.fillText(teks, c.width - lebar - pad * 2, c.height - ukuran - pad * 2);
      let q = 0.78, d = c.toDataURL('image/jpeg', q);
      while (d.length * 0.75 > 380000 && q > 0.4) { q -= 0.1; d = c.toDataURL('image/jpeg', q); }
      return { data: d, tgl: tgl };
    } finally { URL.revokeObjectURL(url); }
  }
  /** Input foto + pratinjau + tombol hapus. Mengembalikan pengambil data URL. */
  function pasangInputFoto(idInput, idPratinjau, idHapus, idLabel) {
    const o = { data: '' };
    const atur = (d) => {
      o.data = d || '';
      $(idPratinjau).hidden = !o.data;
      if (o.data) $(idPratinjau).querySelector('img').src = o.data;
      $(idLabel).textContent = o.data ? 'Ganti foto' : 'Ambil foto';
    };
    $(idInput).addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!f) return;
      try { atur(await kompresFoto(f)); } catch (er) { toast(er.message, 'galat'); }
    });
    $(idHapus).addEventListener('click', () => atur(''));
    o.atur = atur;
    return o;
  }
  function pdfDariBase64(d) {
    const bin = atob(d.pdf), isi = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) isi[i] = bin.charCodeAt(i);
    return { url: URL.createObjectURL(new Blob([isi], { type: 'application/pdf' })), nama: d.namaFile, drive: d.url };
  }
  function tautanPdf(judul, p) {
    return '<div class="surat-siap">' + esc(judul) + ': <a href="' + p.url + '" target="_blank" rel="noopener">Buka PDF</a><a href="' + p.url + '" download="' + esc(p.nama) + '">Unduh</a>' +
      (p.drive ? '<a href="' + esc(p.drive) + '" target="_blank" rel="noopener">Lihat di Drive</a>' : '') + '</div>';
  }
  async function buatBerkas(nis, lapis, idSurat) {
    const d = await api('tatib.berkasBukti', { nis: nis, lapis: lapis || '', idSurat: idSurat || '' });
    return Object.assign(pdfDariBase64(d), { jumlah: d.jumlah, lapis: lapis || 0 });
  }
  async function lihatFotoBukti(idLog, judul) {
    $('foto-besar').innerHTML = figur('<div class="ganti">Memuat foto…</div>', judul);
    $('modal-foto').hidden = false;
    try {
      const d = await api('tatib.fotoBukti', { ids: [idLog] });
      const f = d.foto[idLog] || {};
      if (!f.data) { $('foto-besar').querySelector('.ganti').textContent = f.error === 'TERHAPUS' ? 'Foto sudah dihapus dari Drive.' : 'Foto tidak tersedia.'; return; }
      $('foto-besar').innerHTML = figur('<img alt="" src="' + f.data + '">', judul + '. ' + f.sumber + (f.ket ? ', ' + f.ket : ''));
    } catch (e) { $('foto-besar').querySelector('.ganti').textContent = e.message; }
  }

  /** Bantalan tanda tangan di kanvas (jari di HP/tablet, mouse di laptop). */
  function padTtd(cv) {
    const ctx = cv.getContext('2d');
    let goresan = 0, aktif = false, akhir = null;
    const bersih = () => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore(); goresan = 0; };
    const ukur = () => {
      const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.max(1, Math.round(r.width * dpr)); cv.height = Math.max(1, Math.round(r.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0E1F3D';
      bersih();
    };
    const titik = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointerdown', (e) => {
      aktif = true; try { cv.setPointerCapture(e.pointerId); } catch (er) { /* abaikan */ }
      akhir = titik(e); ctx.beginPath(); ctx.moveTo(akhir[0], akhir[1]); ctx.lineTo(akhir[0] + 0.1, akhir[1] + 0.1); ctx.stroke(); goresan++;
      cv.classList.add('terisi'); e.preventDefault();
    });
    cv.addEventListener('pointermove', (e) => {
      if (!aktif) return;
      const p = titik(e); ctx.beginPath(); ctx.moveTo(akhir[0], akhir[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); akhir = p; goresan++;
    });
    ['pointerup', 'pointercancel'].forEach((n) => cv.addEventListener(n, () => { aktif = false; }));
    return {
      ukur: ukur, bersih: () => { bersih(); cv.classList.remove('terisi'); }, kosong: () => goresan < 6,
      png: () => { const o = document.createElement('canvas'); o.width = 600; o.height = 220; const x = o.getContext('2d');
        x.fillStyle = '#fff'; x.fillRect(0, 0, 600, 220); x.drawImage(cv, 0, 0, 600, 220); return o.toDataURL('image/png'); }
    };
  }

  const PB = { data: null, jenis: '', pilih: new Set(), refKasus: '', idCatat: '', waktu: null, ttd: {}, foto: null, sesudah: null, menyimpan: false };
  const NAMA_HARI_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  function waktuJakarta(d) {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false, weekday: 'short' }).formatToParts(d);
    const g = (t) => (p.find((x) => x.type === t) || {}).value;
    const hari = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[g('weekday')];
    return { hari: NAMA_HARI_ID[hari], tanggal: g('day') + '/' + g('month') + '/' + g('year'), jam: g('hour').replace('24', '00') + '.' + g('minute') };
  }
  /**
   * Buka formulir pernyataan. opsi: { jenis, pilih: [idLog], refKasus, sesudah(hasil) }.
   */
  async function bukaPernyataan(nis, opsi) {
    opsi = opsi || {};
    Object.assign(PB, { data: null, jenis: '', pilih: new Set(opsi.pilih || []), refKasus: opsi.refKasus || '', idCatat: uuid(), waktu: new Date(), sesudah: opsi.sesudah || null, menyimpan: false });
    $('pbn-form').hidden = false; $('pbn-hasil').hidden = true; $('pbn-aksi').hidden = false;
    $('pbn-simpan').disabled = true; $('pbn-simpan').textContent = 'Simpan pernyataan';
    $('pbn-pesan').textContent = ''; $('pbn-ringkasan').value = ''; $('pbn-komitmen').value = '';
    $('pbn-siswa').innerHTML = '<p class="memuat">Memuat data murid…</p>'; $('pbn-plg').innerHTML = ''; $('pbn-teks').textContent = '';
    if (PB.foto) PB.foto.atur('');
    $('modal-pbn').hidden = false;
    requestAnimationFrame(() => { PB.ttd.siswa.ukur(); PB.ttd.pembina.ukur(); });
    try {
      const d = await api('tatib.pembinaanAwal', { nis: nis });
      PB.data = d;
      PB.jenis = d.jenis.some((j) => j.kode === opsi.jenis) ? opsi.jenis : d.jenis[0].kode;
      if (!PB.pilih.size) d.pelanggaran.filter((p) => !p.dibina).slice(0, 3).forEach((p) => PB.pilih.add(p.idLog));
      const s = d.siswa;
      $('pbn-siswa').innerHTML = fotoHtml(s) + '<span><strong>' + esc(s.nama) + '</strong><span class="redup">' + esc(s.kelas) + ', NIS ' + esc(s.nis) + '</span>' +
        (d.riwayat.length ? '<span class="redup">Pembinaan sebelumnya: ' + esc(d.riwayat.slice(0, 3).map((r) => r.jenis.replace(/ (khusus )?wali kelas| Guru BK/, '') + ' ' + r.tanggal).join('; ')) + '</span>' : '') + '</span>';
      muatFoto(s.nis);
      $('ttd-siswa-label').textContent = 'Tanda tangan ' + s.nama;
      $('ttd-pembina-label').textContent = 'Tanda tangan ' + namaPendek(S.guru.nama) + ' (pembina)';
      $('pbn-jenis-wadah').hidden = d.jenis.length < 2;
      $('pbn-jenis').innerHTML = d.jenis.map((j) => '<button type="button" data-jenis="' + j.kode + '" aria-pressed="' + (j.kode === PB.jenis) + '">' + esc(j.nama) + '</button>').join('');
      renderPlgPbn();
      $('pbn-simpan').disabled = false;
    } catch (e) {
      $('pbn-siswa').innerHTML = '<p class="kosong">' + esc(e.message) + '</p>';
    }
  }
  function renderPlgPbn() {
    const d = PB.data;
    $('pbn-plg').innerHTML = d.pelanggaran.length ? d.pelanggaran.map((p) => '<li><label class="centang"><input type="checkbox" value="' + esc(p.idLog) + '"' + (PB.pilih.has(p.idLog) ? ' checked' : '') + '>' +
      '<span>' + esc(p.pelanggaran) + ' <span class="redup">' + esc(p.hari + ' ' + p.tanggal) + ', +' + p.poin + '</span>' + (p.dibina ? ' <span class="tag hijau">sudah dibina</span>' : '') + '</span></label></li>').join('')
      : '<li class="kosong">Belum ada pelanggaran pada periode ini.</li>';
    renderTeksPbn();
  }
  function teksPernyataan() {
    const d = PB.data, s = d.siswa, w = waktuJakarta(PB.waktu);
    const daftar = d.pelanggaran.filter((p) => PB.pilih.has(p.idLog)).map((p, i) => (i + 1) + '. ' + p.pelanggaran + ', ' + p.hari + ' ' + p.tanggal).join('\n');
    const binaWali = PB.jenis === 'bk' ? d.riwayat.filter((r) => /wali kelas/i.test(r.jenis)).map((r) => r.tanggal) : [];
    return isiTemplat(d.templat[PB.jenis], {
      nama: s.nama, nis: s.nis, kelas: s.kelas, hari: w.hari, tanggal: w.tanggal, jam: w.jam, pembina: S.guru.nama, sekolah: d.sekolah,
      pelanggaran: daftar || '(pilih pelanggaran yang dibina)', komitmen: $('pbn-komitmen').value.trim() || '(tulis janji murid)',
      binaWali: binaWali.length ? ' yang sebelumnya telah dibina wali kelas pada ' + binaWali.slice(0, 3).join(', ') : ''
    });
  }
  function renderTeksPbn() { if (PB.data) $('pbn-teks').textContent = teksPernyataan(); }
  function tutupPernyataan() { $('modal-pbn').hidden = true; }
  async function simpanPernyataan() {
    if (PB.menyimpan || !PB.data) return;
    const galat = (t) => { $('pbn-pesan').textContent = t; };
    if (!PB.pilih.size) return galat('Pilih pelanggaran yang dibina.');
    if (!$('pbn-komitmen').value.trim()) { $('pbn-komitmen').focus(); return galat('Tulis janji murid.'); }
    if (PB.ttd.siswa.kosong()) return galat('Murid belum menandatangani pernyataan.');
    if (PB.ttd.pembina.kosong()) return galat('Pembina belum menandatangani.');
    galat('');
    PB.menyimpan = true;
    const b = $('pbn-simpan'); b.disabled = true; b.textContent = 'Menyimpan…';
    try {
      const d = await api('tatib.simpanPembinaan', {
        nis: PB.data.siswa.nis, jenis: PB.jenis, refPlg: Array.from(PB.pilih), ringkasan: $('pbn-ringkasan').value.trim(),
        komitmen: $('pbn-komitmen').value.trim(), pernyataan: teksPernyataan(), ttdSiswa: PB.ttd.siswa.png(), ttdPembina: PB.ttd.pembina.png(),
        foto: PB.foto.data, refKasus: PB.refKasus, idCatat: PB.idCatat
      });
      PB.hasil = d;
      $('pbn-form').hidden = true;
      $('pbn-hasil').hidden = false;
      $('pbn-hasil').innerHTML = '<p class="pbn-ok">' + ikon('cek') + '<span><strong>Pernyataan tersimpan.</strong> ' + esc(PB.data.siswa.nama) + ', ' + esc(d.jenis.toLowerCase()) + ', ' + esc(d.tanggal) + '. Nomor ' + esc(d.id) + '.</span></p>' +
        '<p class="keterangan">Pernyataan ini otomatis masuk ke berkas bukti SP. Cetak PDF-nya bila orang tua perlu ikut menandatangani.</p>' +
        '<div id="pbn-pdf"><button type="button" class="tombol tombol-garis" data-aksi="pdf-pbn" data-id="' + esc(d.id) + '">Buat PDF untuk dicetak</button></div>';
      $('pbn-aksi').hidden = false; $('pbn-batal').textContent = 'Selesai'; b.hidden = true;
      if (PB.sesudah) PB.sesudah(d);
      toast('Pernyataan pembinaan tersimpan.', 'hadir');
    } catch (e) {
      galat(e.message);
      b.disabled = false; b.textContent = 'Simpan pernyataan';
    } finally { PB.menyimpan = false; }
  }
  async function pdfPernyataan(tombol, id) {
    tombol.disabled = true; tombol.textContent = 'Membuat PDF…';
    try {
      const p = pdfDariBase64(await api('tatib.pembinaanPdf', { id: id }));
      tombol.outerHTML = tautanPdf('Pernyataan siap', p);
    } catch (e) { tombol.disabled = false; tombol.textContent = 'Buat PDF untuk dicetak'; toast(e.message, 'galat', 5000); }
  }
  function pasangPernyataan() {
    PB.ttd.siswa = padTtd($('ttd-siswa'));
    PB.ttd.pembina = padTtd($('ttd-pembina'));
    PB.foto = pasangInputFoto('pbn-foto-input', 'pbn-foto-pratinjau', 'pbn-foto-hapus', 'pbn-foto-label');
    $('modal-pbn').addEventListener('click', (e) => {
      const u = e.target.closest('[data-ulang]');
      if (u) { PB.ttd[u.dataset.ulang === 'ttd-siswa' ? 'siswa' : 'pembina'].bersih(); return; }
      const j = e.target.closest('[data-jenis]');
      if (j) { PB.jenis = j.dataset.jenis; $('pbn-jenis').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === j))); renderTeksPbn(); return; }
      const p = e.target.closest('[data-aksi="pdf-pbn"]');
      if (p) pdfPernyataan(p, p.dataset.id);
    });
    $('pbn-plg').addEventListener('change', (e) => {
      if (e.target.type !== 'checkbox') return;
      if (e.target.checked) PB.pilih.add(e.target.value); else PB.pilih.delete(e.target.value);
      renderTeksPbn();
    });
    $('pbn-komitmen').addEventListener('input', renderTeksPbn);
    ['ttd-siswa', 'ttd-pembina'].forEach((id) => $(id).addEventListener('pointerdown', () => { $('pbn-pesan').textContent = ''; }));
    $('pbn-batal').addEventListener('click', () => { tutupPernyataan(); $('pbn-simpan').hidden = false; $('pbn-batal').textContent = 'Batal'; });
    $('pbn-simpan').addEventListener('click', simpanPernyataan);
    let t = null;
    window.addEventListener('resize', () => {
      clearTimeout(t);
      t = setTimeout(() => { if (!$('modal-pbn').hidden && PB.ttd.siswa.kosong() && PB.ttd.pembina.kosong()) { PB.ttd.siswa.ukur(); PB.ttd.pembina.ukur(); } }, 200);
    });
  }

  /* =================================================================
   *  PULIH
   * ================================================================= */
  const P = { item: [], potongan: 15, siswaLain: null, mode: '', kegiatan: [], bolehFisik: true, bolehSpiritual: false };
  const NAMA_TEBUS = { 'Program Fisik': 'program fisik', 'Program Spiritual': 'program spiritual' };
  async function muatPulih() {
    if (!S.siap.pulih) {
      S.siap.pulih = true;
      $('pm-daftar').addEventListener('click', klikPulih);
      $('pm-mode').addEventListener('click', (e) => { const b = e.target.closest('button[data-mode]'); if (b) { P.mode = b.dataset.mode; renderPulih(); } });
      if (S.akses.pembinaanLain) {
        $('pm-lain').hidden = false;
        pemilihSiswa($('pm-siswa-pilih'), { id: 'pm', label: 'Murid', pilih: (s) => { P.siswaLain = s; pilihanTerpilih($('pm-siswa-pilih'), s, 'ganti-pm'); } });
        $('pm-simpan').addEventListener('click', simpanPembinaan);
        $('pm-lain').addEventListener('click', (e) => { if (e.target.closest('[data-aksi="ganti-pm"]')) { P.siswaLain = null; pilihanTerpilih($('pm-siswa-pilih'), null); } });
      }
    }
    $('pm-ket').textContent = 'Memuat…';
    try {
      const d = await api('tatib.pemulihan');
      P.item = d.item || []; P.potongan = d.potongan || 15; P.kegiatan = d.kegiatanSpiritual || [];
      P.bolehFisik = d.bolehFisik !== false; P.bolehSpiritual = !!d.bolehSpiritual; P.bolehLulus = d.bolehLulus !== false;
      if (!P.mode) P.mode = S.ruang === 'agama' || (!P.bolehFisik && P.bolehSpiritual) ? 'Program Spiritual' : 'Program Fisik';
      renderPulih();
    } catch (e) { $('pm-ket').textContent = e.message; }
  }
  function renderPulih() {
    const spiritual = P.mode === 'Program Spiritual', nama = NAMA_TEBUS[P.mode];
    const dua = P.bolehFisik && P.bolehSpiritual;
    $('pm-mode').hidden = !dua;
    $('pm-mode').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === P.mode)));
    $('pm-ket').textContent = P.item.length
      ? 'Kasus yang bisa ditebus dengan ' + nama + (spiritual ? ' (sholat berjamaah, baca Yasin Rabu-Jumat, atau BTQ)' : '') + '. ' +
        (P.bolehLulus ? 'Status Lulus mengurangi poin sesuai kategori kasusnya (separuh poin kasus, seperempat untuk Berat II), sekali untuk setiap kasus.'
          : 'Tandai Selesai bila murid sudah menuntaskannya. Tim Tata Tertib yang memvalidasi Lulus dan memotong poin.')
      : 'Belum ada kasus yang bisa ditebus dengan program restorasi pada periode ini.';
    const urut = P.item.slice().sort((a, b) => (a.sudahDipotong - b.sudahDipotong));
    const opsiKeg = (it) => '<label class="label" for="pk-' + esc(it.idLog) + '">Kegiatan</label><select class="isian pm-kegiatan" id="pk-' + esc(it.idLog) + '">' +
      P.kegiatan.map((k) => '<option' + (k === it.kegiatanSpiritual ? ' selected' : '') + '>' + esc(k) + '</option>').join('') + '</select>';
    $('pm-daftar').innerHTML = urut.map((it) => {
      const st = spiritual ? it.statusSpiritual : it.statusFisik;
      const lulusLain = it.sudahDipotong && it.lulusDengan !== P.mode;
      return '<li class="kasus ' + (it.sudahDipotong ? 'k-ringan' : 'k-sedang') + '" data-id="' + esc(it.idLog) + '">' +
        '<div class="kasus-kepala">' + fotoHtml(it) + '<span><span class="nm">' + esc(it.nama) + '</span><span class="kl">' + esc(it.kelas) + '</span></span><span class="wkt">' + esc(it.tanggal) + '</span></div>' +
        '<p class="plg">' + esc(it.pelanggaran) + ' <span class="tag">+' + it.poin + '</span></p>' +
        '<p class="meta">' + (spiritual ? 'Program spiritual' : 'Program fisik') + ': ' +
          (it.sudahDipotong ? '<span class="tag hijau">' + (lulusLain ? 'Sudah lulus ' + esc(NAMA_TEBUS[it.lulusDengan] || '') : 'Lulus') + ', −' + (it.potongan || 0) + ' poin</span>'
            : esc((st === 'Selesai' ? 'Selesai, menunggu validasi Tim Tatib' : st || 'belum dijadwalkan') + (spiritual && it.kegiatanSpiritual ? ' · ' + it.kegiatanSpiritual : ''))) + '</p>' +
        (it.sudahDipotong ? '' : (spiritual ? opsiKeg(it) : '') + '<div class="aksi">' + ['Dijadwalkan', 'Berjalan'].filter((x) => x !== st).map((x) => '<button type="button" class="tombol tombol-garis" data-status="' + x + '">' + x + '</button>').join('') +
          (P.bolehLulus ? '<button type="button" class="tombol tombol-utama" data-status="Lulus">Lulus (−' + (it.potongan || 0) + ')</button>'
            : st === 'Selesai' ? '' : '<button type="button" class="tombol tombol-utama" data-status="Selesai">Selesai, ajukan validasi</button>') +
          '<button type="button" class="tombol tombol-garis" data-status="Tidak Lulus">Tidak lulus</button></div>') + '</li>';
    }).join('');
  }
  async function klikPulih(e) {
    const a = e.target.closest('button[data-status]');
    if (!a) return;
    const li = a.closest('.kasus');
    const it = P.item.filter((x) => x.idLog === li.dataset.id)[0];
    if (!it) return;
    const status = a.dataset.status, kat = P.mode, nama = NAMA_TEBUS[kat];
    const kegEl = li.querySelector('.pm-kegiatan'), kegiatan = kegEl ? kegEl.value : '';
    if (status === 'Lulus' && !confirm(it.nama + ' lulus ' + nama + (kegiatan ? ' (' + kegiatan + ')' : '') + '? Poinnya berkurang ' + (it.potongan || 0) + '.')) return;
    a.disabled = true;
    try {
      const d = await api('tatib.catatPemulihan', { nis: it.nis, kategori: kat, status: status, ref: it.idLog, kegiatan: kegiatan });
      if (status === 'Lulus' && d && d.potongan != null) it.potongan = d.potongan;
      if (kat === 'Program Spiritual') { it.statusSpiritual = status; it.kegiatanSpiritual = kegiatan; } else { it.statusFisik = status; it.statusTerakhir = status; }
      if (status === 'Lulus') { it.sudahDipotong = true; it.lulusDengan = kat; }
      renderPulih(); toast(status === 'Lulus' ? 'Lulus. Poin ' + it.nama + ' berkurang ' + (it.potongan || 0) + '.' : status === 'Selesai' ? 'Selesai tercatat. Tim Tata Tertib akan memvalidasinya.' : 'Status ' + status + ' tersimpan.', 'hadir');
    } catch (err) { a.disabled = false; toast(err.message, 'galat', 5000); }
  }
  async function simpanPembinaan() {
    const s = P.siswaLain;
    if (!s) { toast('Pilih murid dulu.', 'galat'); return; }
    const b = $('pm-simpan'); b.disabled = true; b.textContent = 'Menyimpan…';
    try {
      const d = await api('tatib.catatPemulihan', { nis: s.nis, kategori: $('pm-kategori').value, status: $('pm-status').value, catatan: $('pm-catatan').value.trim() });
      toast(d.kategori + ' untuk ' + d.nama + ' tersimpan.', 'hadir');
      $('pm-catatan').value = ''; P.siswaLain = null; pilihanTerpilih($('pm-siswa-pilih'), null);
    } catch (e) { toast(e.message, 'galat', 5000); } finally { b.disabled = false; b.textContent = 'Simpan pembinaan'; }
  }

  /* =================================================================
   *  RESTORASI HARIAN (v1.18): pendamping mencatat lewat HP,
   *  hari bolong menambah jadwal, Tim Tatib memvalidasi selesai.
   * ================================================================= */
  const RS = { data: null, filter: 'jadwal', tanggal: '', pilih: {}, buka: {}, alasan: {} };
  const KEG_PENDEK = { F: 'Beep test', S: 'Olah sampah', B: 'Bersih kelas', M: 'Keagamaan', Y: 'Pimpin Yasin', R: 'Parkiran', P: 'Perpustakaan', K: 'Konseling BK', O: 'Orang tua', E: 'Edukasi', L: 'Lainnya' };
  const ALASAN_TIDAK = ['Tanpa keterangan', 'Menolak ikut', 'Pulang lebih dulu'];
  const LABEL_JEJAK = { terlaksana: 'terlaksana', bolong: 'bolong, diganti satu hari', 'belum dicatat': 'belum dicatat pendamping', tertunda: 'berhalangan, tidak dihitung', 'hari ini': 'hari ini', rencana: 'rencana' };

  function pasangRestorasi() {
    if (S.siap.restorasi) return;
    S.siap.restorasi = true;
    $('rs-segmen').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-f]'); if (!b) return;
      RS.filter = b.dataset.f; renderRestorasi();
    });
    $('rs-tgl').addEventListener('change', () => { if ($('rs-tgl').value) muatRestorasi($('rs-tgl').value); });
    document.querySelectorAll('.rs-geser').forEach((b) => b.addEventListener('click', () => geserTanggalRestorasi(Number(b.dataset.geser))));
    $('rs-daftar').addEventListener('click', klikRestorasi);
    $('rs-daftar').addEventListener('input', (e) => { const li = e.target.closest('.rs'); if (li) simpanIsianRestorasi(li); });
  }
  function geserTanggalRestorasi(arah) {
    const d = RS.data; if (!d) return;
    const t = keDate(RS.tanggal || d.hariIni);
    do { t.setDate(t.getDate() + arah); } while (t.getDay() === 0 || t.getDay() === 6);
    const ymd = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
    if (ymd > d.hariIni || ymd < $('rs-tgl').min) { toast(arah > 0 ? 'Tanggal yang akan datang belum bisa dicatat.' : 'Catatan hanya bisa diisi sampai ' + d.mundur + ' hari ke belakang.', 'galat'); return; }
    muatRestorasi(ymd);
  }
  async function muatRestorasi(tanggal) {
    pasangRestorasi();
    if (tanggal) RS.tanggal = tanggal;
    if (!RS.data) $('rs-daftar').innerHTML = '<li class="memuat">Memuat murid restorasi…</li>';
    else $('rs-daftar').classList.add('memuat-ulang');
    try {
      const d = await api('program.restorasi', { tanggal: RS.tanggal || '' });
      RS.data = d; RS.tanggal = d.tanggal; RS.pilih = {}; RS.buka = {}; RS.alasan = {}; RS.isian = {};
      if (RS.filter === 'jadwal' && !d.ringkas.terjadwal && d.ringkas.menungguValidasi && d.bolehValidasi) RS.filter = 'tuntas';
      renderRestorasi();
    } catch (e) {
      if (!RS.data) $('rs-daftar').innerHTML = '<li class="kosong">' + esc(e.message) + '</li>';
      else toast(e.message, 'galat', 5000);
    }
    $('rs-daftar').classList.remove('memuat-ulang');
  }
  const terjadwalPada = (p) => p.status === 'Berjalan' && p.pakaiSesi && p.padaTgl && ['libur', 'daring'].indexOf(p.padaTgl.status) === -1;
  function renderRestorasi() {
    const d = RS.data; if (!d) return;
    const t = $('rs-tgl');
    t.max = d.hariIni; t.min = hariIniGeser(d.hariIni, -d.mundur); t.value = d.tanggal;
    $('rs-tgl-teks').textContent = d.tanggal === d.hariIni ? 'Hari ini, ' + tglManis(d.tanggal) : tglManis(d.tanggal, true);
    document.querySelector('.rs-geser[data-geser="1"]').disabled = d.tanggal >= d.hariIni;
    const kelompok = {
      jadwal: d.program.filter(terjadwalPada),
      tuntas: d.program.filter((p) => p.status === 'Berjalan' && p.tahap === 'Tuntas'),
      selesai: d.program.filter((p) => p.status === 'Selesai')
    };
    const belumCatat = kelompok.jadwal.filter((p) => !p.padaTgl.sesi && ['hari ini', 'belum dicatat', 'bolong'].indexOf(p.padaTgl.status) > -1);
    const r = d.ringkas;
    $('rs-ringkas').innerHTML = kelompok.jadwal.length
      ? '<b>' + kelompok.jadwal.length + '</b> murid terjadwal · <b>' + (kelompok.jadwal.length - belumCatat.length) + '</b> sudah dicatat' + (belumCatat.length ? ' · <b class="rs-sisa">' + belumCatat.length + '</b> belum' : '')
      : 'Tidak ada murid terjadwal pada tanggal ini.';
    const nB = (id, n) => { $(id).textContent = n ? String(n) : ''; $(id).hidden = !n; };
    nB('rs-n-jadwal', belumCatat.length); nB('rs-n-tuntas', kelompok.tuntas.length);
    document.querySelectorAll('#rs-segmen button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.f === RS.filter)));
    const ket = {
      jadwal: 'Ketuk Hadir bila murid mengikuti kegiatan. Hari yang lewat tanpa catatan hadir menjadi bolong dan jadwalnya bertambah satu hari.',
      tuntas: d.bolehValidasi ? 'Program yang hari terlaksananya sudah lengkap. Periksa Kartu Kendali, lalu validasi agar poin dipotong.' : 'Program yang sudah lengkap dan menunggu validasi Tim Tata Tertib.',
      selesai: 'Program yang sudah divalidasi dalam 3 minggu terakhir. Kartu Kendali bisa dicetak sebagai bukti.'
    }[RS.filter];
    $('rs-ket').textContent = ket + (r.tinjau && RS.filter === 'jadwal' ? ' ' + r.tinjau + ' murid sudah bolong 3 kali atau lebih.' : '');
    let daftar = kelompok[RS.filter];
    if (RS.filter === 'jadwal') daftar = daftar.slice().sort((a, b) => (!!a.padaTgl.sesi - !!b.padaTgl.sesi) || a.kelas.localeCompare(b.kelas) || a.nama.localeCompare(b.nama));
    if (!daftar.length) {
      const belumMulai = d.program.filter((p) => p.status === 'Berjalan' && p.tahap === 'Belum mulai').length;
      $('rs-daftar').innerHTML = '<li class="kosong">' + esc({
        jadwal: 'Tidak ada murid yang menjalani restorasi pada ' + (d.tanggal === d.hariIni ? 'hari ini' : tglManis(d.tanggal, true)) + '.' + (belumMulai ? ' ' + belumMulai + ' program belum dimulai.' : '') + (d.bolehAtur ? ' Program baru ditetapkan dari menu Pembinaan.' : ''),
        tuntas: 'Belum ada program yang menunggu validasi.',
        selesai: 'Belum ada program yang divalidasi dalam 3 minggu terakhir.'
      }[RS.filter]) + '</li>';
      return;
    }
    $('rs-daftar').innerHTML = daftar.map(kartuRestorasi).join('');
    daftar.forEach((p) => muatFoto(p.nis));
  }
  function hariIniGeser(ymd, n) {
    const t = keDate(ymd); t.setDate(t.getDate() + n);
    return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
  }
  function jejakHtml(p) {
    return '<ol class="rs-jejak" aria-label="' + p.terlaksana + ' dari ' + p.jumlah + ' hari terlaksana' + (p.bolong ? ', ' + p.bolong + ' hari bolong' : '') + '">' +
      p.hari.map((x) => {
        const dt = keDate(x.tgl);
        return '<li class="j-' + x.status.replace(' ', '-') + (x.tgl === RS.tanggal ? ' j-pilih' : '') + '" title="' + esc(tglManis(x.tgl, true) + ': ' + (LABEL_JEJAK[x.status] || x.status)) + '">' +
          '<span>' + (x.status === 'bolong' ? '×' : dt.getDate()) + '</span></li>';
      }).join('') + '</ol>';
  }
  function kartuRestorasi(p) {
    const tg = p.padaTgl || {};
    const sesi = tg.sesi;
    const kelas = p.status === 'Selesai' ? 'rs-selesai' : p.tahap === 'Tuntas' ? 'rs-tuntas' : sesi ? (sesi.status === 'Hadir' ? 'rs-hadir' : 'rs-absen') : 'rs-belum';
    let h = '<li class="rs ' + kelas + (p.tinjau ? ' rs-tinjau' : '') + '" data-id="' + esc(p.id) + '">' +
      '<div class="rs-kepala">' + fotoHtml(p) +
      '<span class="rs-identitas"><span class="nm">' + esc(p.nama) + '</span><span class="kl">' + esc(p.kelas) + ' · ' + esc(p.jenis) + '</span></span>' +
      '<span class="rs-hitung" aria-label="' + p.terlaksana + ' dari ' + p.jumlah + ' hari"><b>' + p.terlaksana + '</b><small>dari ' + p.jumlah + ' hari</small></span></div>' +
      '<p class="rs-bentuk">' + p.bentuk.map(esc).join(' · ') + '</p>' +
      (p.pelanggaran ? '<p class="rs-kasus">Karena ' + esc(p.pelanggaran) + '</p>' : '') +
      jejakHtml(p) +
      '<p class="rs-fakta">' + (p.status === 'Selesai'
        ? 'Divalidasi ' + esc(p.validasi ? p.validasi.nama + ', ' + p.validasi.tanggal : '')
        : p.tahap === 'Tuntas' ? 'Lengkap ' + p.jumlah + ' hari. Menunggu validasi Tim Tata Tertib.'
        : 'Sisa ' + p.sisa + ' hari · perkiraan selesai ' + esc(tglManis(p.selesai, true))) +
      (p.bolong ? ' · <span class="rs-bolong">' + p.bolong + ' bolong, +' + p.bolong + ' hari</span>' : '') +
      (p.belum ? ' · <span class="rs-belum-teks">' + p.belum + ' hari belum dicatat</span>' : '') + '</p>';
    if (p.tinjau && p.status === 'Berjalan') h += '<p class="rs-peringatan">' + ikon('awas') + 'Bolong ' + p.bolong + ' kali. Sesuai SOP, dibahas di rapat Tim Tata Tertib.</p>';
    if (RS.filter === 'jadwal' && p.status === 'Berjalan') h += aksiCatatHtml(p, tg, sesi);
    if (RS.filter === 'tuntas' && RS.data.bolehValidasi) {
      h += '<div class="rs-validasi"><label class="label" for="rv-' + esc(p.id) + '">Catatan validasi (boleh kosong)</label>' +
        '<input id="rv-' + esc(p.id) + '" class="isian" maxlength="300" data-isi="catatanValidasi" placeholder="Contoh: sikap membaik, beep test naik dua level">' +
        '<button type="button" class="tombol tombol-utama" data-aksi="validasi">' + ikon('cek') + 'Validasi selesai</button></div>';
    }
    h += '<div class="rs-kaki">' + (p.bolehKartu ? '<button type="button" class="tautan" data-aksi="kartu">' + ikon('surat') + (p.status === 'Selesai' ? 'Kartu Kendali (PDF)' : 'Kartu Kendali, draf (PDF)') + '</button>' : '') + '</div>' +
      '<div class="rs-pdf"></div></li>';
    return h;
  }
  function aksiCatatHtml(p, tg, sesi) {
    if (tg.status === 'tertunda' && !RS.buka[p.id]) {
      return '<div class="rs-info tertunda">' + esc(tg.ket || 'Berhalangan') + '. Hari ini tidak dihitung.<button type="button" class="tautan" data-aksi="ubah">Tetap catat</button></div>';
    }
    if (sesi && !RS.buka[p.id]) {
      const hadir = sesi.status === 'Hadir';
      const isi = hadir ? [sesi.kegiatan, sesi.beep ? 'level ' + sesi.beep : '', sesi.hasil, sesi.sikap && sesi.sikap !== 'Baik' ? 'sikap ' + sesi.sikap.toLowerCase() : ''].filter(Boolean).join(' · ') : (sesi.alasan || 'Tidak hadir');
      return '<div class="rs-tercatat ' + (hadir ? 'ok' : 'tidak') + '">' + ikon(hadir ? 'cek' : 'awas') +
        '<span><strong>' + (hadir ? 'Hadir' : 'Tidak hadir, bolong') + '</strong><small>' + esc(isi) + (sesi.catatan ? '. ' + esc(sesi.catatan) : '') + '</small>' +
        '<small class="oleh">Dicatat ' + esc(namaPendek(sesi.pendamping)) + '</small></span>' +
        '<button type="button" class="tautan" data-aksi="ubah">Ubah</button></div>';
    }
    const pilih = RS.pilih[p.id] || (sesi && sesi.kode && sesi.kode.length ? sesi.kode.slice() : (p.terakhir && p.terakhir.length ? p.terakhir.slice(0, 2) : p.saran.slice(0, 1)));
    RS.pilih[p.id] = pilih;
    const semua = RS.buka[p.id + ':semua'];
    const kode = semua ? RS.data.kegiatan.map((k) => k.k) : Array.from(new Set(p.saran.concat(p.terakhir || [], pilih)));
    const isian = (sesi && RS.buka[p.id]) ? sesi : {};
    const keg = (k) => RS.data.kegiatan.filter((x) => x.k === k)[0] || {};
    const labelHasil = pilih.map((k) => keg(k).hasil).filter(Boolean)[0] || 'Hasil kegiatan';
    const alasanTerbuka = RS.alasan[p.id];
    let h = '<div class="rs-form">' +
      '<div class="rs-keg" role="group" aria-label="Kegiatan ' + esc(p.nama) + '">' +
      kode.map((k) => '<button type="button" class="rs-chip" data-keg="' + k + '" aria-pressed="' + (pilih.indexOf(k) > -1) + '">' + esc(KEG_PENDEK[k] || k) + '</button>').join('') +
      (semua ? '' : '<button type="button" class="rs-chip lain" data-aksi="semua-keg">Kegiatan lain</button>') + '</div>';
    if (!alasanTerbuka) {
      h += '<div class="rs-tombol"><button type="button" class="tombol tombol-utama" data-aksi="hadir">' + ikon('cek') + 'Hadir</button>' +
        '<button type="button" class="tombol tombol-garis" data-aksi="tidak">Tidak hadir</button></div>' +
        '<details class="rs-detail"' + (RS.buka[p.id + ':detail'] || (isian.hasil || isian.beep || isian.catatan) ? ' open' : '') + '><summary>Hasil, sikap, dan catatan</summary>' +
        (pilih.indexOf('F') > -1 ? '<label class="label">Level beep test<input class="isian" type="number" inputmode="decimal" step="0.1" min="1" max="21" data-isi="beep" value="' + esc(isian.beep || '') + '" placeholder="Contoh: 6.5"></label>' : '') +
        '<label class="label">' + esc(labelHasil) + '<input class="isian" maxlength="200" data-isi="hasil" value="' + esc(isian.hasil || '') + '"></label>' +
        '<span class="label">Sikap</span><div class="rs-sikap" role="radiogroup">' + RS.data.sikap.map((s) => '<label><input type="radio" name="sk-' + esc(p.id) + '" value="' + s + '"' + ((isian.sikap || 'Baik') === s ? ' checked' : '') + '>' + s + '</label>').join('') + '</div>' +
        '<label class="label">Catatan<input class="isian" maxlength="300" data-isi="catatan" value="' + esc(isian.catatan || '') + '" placeholder="Contoh: datang tepat waktu, mau membantu teman"></label></details>';
    } else {
      h += '<div class="rs-alasan"><span class="label">Alasan tidak hadir</span><div class="rs-keg">' +
        ALASAN_TIDAK.map((a) => '<button type="button" class="rs-chip" data-alasan="' + esc(a) + '" aria-pressed="' + (alasanTerbuka === a) + '">' + esc(a) + '</button>').join('') + '</div>' +
        '<input class="isian" maxlength="200" data-isi="alasan" value="' + esc(ALASAN_TIDAK.indexOf(alasanTerbuka) > -1 ? alasanTerbuka : (alasanTerbuka === true ? '' : alasanTerbuka)) + '" placeholder="Tulis alasannya">' +
        '<p class="keterangan">Hari ini menjadi bolong dan jadwal bertambah satu hari. Bila murid izin atau sakit, catat dari menu Izin agar tidak dihitung bolong.</p>' +
        '<div class="rs-tombol"><button type="button" class="tombol tombol-utama rs-tombol-merah" data-aksi="simpan-tidak">Simpan tidak hadir</button><button type="button" class="tombol tombol-garis" data-aksi="batal-tidak">Batal</button></div></div>';
    }
    if (sesi) h += '<div class="rs-ubah-kaki"><button type="button" class="tautan" data-aksi="tutup">Batal ubah</button><button type="button" class="tautan merah" data-aksi="hapus">Hapus catatan</button></div>';
    return h + '</div>';
  }
  /** Isian detail disimpan di memori supaya tidak hilang saat kartu dirender ulang. */
  function simpanIsianRestorasi(li) {
    const id = li.dataset.id;
    RS.isian = RS.isian || {};
    const o = RS.isian[id] = RS.isian[id] || {};
    li.querySelectorAll('[data-isi]').forEach((x) => { o[x.dataset.isi] = x.value; });
    const sk = li.querySelector('.rs-sikap input:checked'); if (sk) o.sikap = sk.value;
    if (o.alasan !== undefined && RS.alasan[id]) RS.alasan[id] = o.alasan || true;
  }
  function gantiRestorasi(p) {
    const i = RS.data.program.findIndex((x) => x.id === p.id);
    if (i > -1) RS.data.program[i] = p; else RS.data.program.push(p);
    // Ringkasan dihitung ulang dari daftar.
    const r = RS.data.ringkas;
    r.menungguValidasi = RS.data.program.filter((x) => x.status === 'Berjalan' && x.tahap === 'Tuntas').length;
    renderRestorasi();
  }
  async function klikRestorasi(e) {
    const li = e.target.closest('.rs'); if (!li) return;
    const id = li.dataset.id;
    const p = RS.data.program.filter((x) => x.id === id)[0]; if (!p) return;
    const chip = e.target.closest('button[data-keg]');
    if (chip) {
      const k = chip.dataset.keg, daftar = RS.pilih[id] || [];
      const i = daftar.indexOf(k);
      if (i > -1) daftar.splice(i, 1); else daftar.push(k);
      RS.pilih[id] = daftar;
      simpanIsianRestorasi(li);
      RS.buka[id + ':detail'] = !!li.querySelector('.rs-detail[open]');
      ulangKartu(li, p);
      return;
    }
    const al = e.target.closest('button[data-alasan]');
    if (al) { RS.alasan[id] = al.dataset.alasan; ulangKartu(li, p); return; }
    const a = e.target.closest('[data-aksi]'); if (!a) return;
    const aksi = a.dataset.aksi;
    if (aksi === 'semua-keg') { RS.buka[id + ':semua'] = true; simpanIsianRestorasi(li); ulangKartu(li, p); return; }
    if (aksi === 'ubah') { RS.buka[id] = true; ulangKartu(li, p); return; }
    if (aksi === 'tutup') { RS.buka[id] = false; RS.alasan[id] = false; ulangKartu(li, p); return; }
    if (aksi === 'tidak') { simpanIsianRestorasi(li); RS.alasan[id] = true; ulangKartu(li, p); const x = li.querySelector('[data-isi="alasan"]'); if (x) x.focus(); return; }
    if (aksi === 'batal-tidak') { RS.alasan[id] = false; ulangKartu(li, p); return; }
    if (aksi === 'kartu') {
      a.disabled = true; const teks = a.innerHTML; a.textContent = 'Menyusun Kartu Kendali…';
      try { const d = await api('program.kartuKendali', { id: id }); li.querySelector('.rs-pdf').innerHTML = tautanPdf(d.draf ? 'Kartu Kendali (draf, belum divalidasi)' : 'Kartu Kendali siap dicetak', pdfDariBase64(d)); }
      catch (er) { toast(er.message, 'galat', 5000); }
      a.disabled = false; a.innerHTML = teks; return;
    }
    if (aksi === 'validasi') {
      if (a.dataset.yakin !== '1') { a.dataset.yakin = '1'; a.innerHTML = ikon('cek') + 'Ketuk lagi: ' + esc(namaPendek(p.nama)) + ' selesai'; return; }
      a.disabled = true; a.textContent = 'Memvalidasi…';
      const cat = li.querySelector('[data-isi="catatanValidasi"]');
      try {
        const d = await api('program.validasi', { id: id, catatan: cat ? cat.value.trim() : '' });
        toast(p.nama + ': program selesai. ' + (d.ketPotongan || ''), 'hadir', 6000);
        const baru = Object.assign({}, p, { status: 'Selesai', tahap: 'Selesai', validasi: d.program.validasi });
        gantiRestorasi(baru);
        if (S.tab === 'restorasi') muatRestorasi();
      } catch (er) { a.disabled = false; a.textContent = 'Validasi selesai'; toast(er.message, 'galat', 6000); }
      return;
    }
    if (aksi === 'hapus') {
      if (a.dataset.yakin !== '1') { a.dataset.yakin = '1'; a.textContent = 'Ketuk lagi untuk menghapus'; return; }
      await kirimSesi(li, p, { hapus: true }, a);
      return;
    }
    if (aksi === 'hadir' || aksi === 'simpan-tidak') {
      simpanIsianRestorasi(li);
      const o = (RS.isian || {})[id] || {};
      if (aksi === 'hadir') {
        const keg = RS.pilih[id] || [];
        if (!keg.length) { toast('Pilih kegiatan yang dijalankan murid.', 'galat'); return; }
        await kirimSesi(li, p, { status: 'Hadir', kegiatan: keg, beep: o.beep || '', hasil: o.hasil || '', sikap: o.sikap || 'Baik', catatan: o.catatan || '' }, a);
      } else {
        const alasan = String(o.alasan || '').trim();
        if (alasan.length < 3) { toast('Tulis alasan murid tidak hadir.', 'galat'); return; }
        await kirimSesi(li, p, { status: 'Tidak hadir', alasan: alasan, catatan: o.catatan || '' }, a);
      }
    }
  }
  function ulangKartu(li, p) {
    const baru = document.createElement('div');
    baru.innerHTML = kartuRestorasi(p);
    const el = baru.firstChild;
    li.replaceWith(el);
    isiUlangRestorasi(el, p.id);
    muatFoto(p.nis);
  }
  function isiUlangRestorasi(li, id) {
    const o = (RS.isian || {})[id]; if (!o) return;
    li.querySelectorAll('[data-isi]').forEach((x) => { if (o[x.dataset.isi] !== undefined && !x.value) x.value = o[x.dataset.isi]; });
    if (o.sikap) { const r = li.querySelector('.rs-sikap input[value="' + o.sikap + '"]'); if (r) r.checked = true; }
  }
  async function kirimSesi(li, p, data, tombol) {
    const teks = tombol.innerHTML;
    tombol.disabled = true; tombol.textContent = 'Menyimpan…';
    try {
      const d = await api('program.catatSesi', Object.assign({ id: p.id, tanggal: RS.tanggal }, data));
      RS.buka[p.id] = false; RS.alasan[p.id] = false; RS.pilih[p.id] = null; if (RS.isian) delete RS.isian[p.id];
      gantiRestorasi(d.program);
      const n = d.program;
      toast(data.hapus ? 'Catatan dihapus.' : data.status === 'Hadir'
        ? p.nama + ': hadir, ' + n.terlaksana + ' dari ' + n.jumlah + ' hari.' + (d.tuntas ? ' Program lengkap, menunggu validasi Tim Tatib.' : '')
        : p.nama + ': tidak hadir. Jadwal bertambah satu hari.', data.status === 'Tidak hadir' ? '' : 'hadir', 4500);
    } catch (er) { tombol.disabled = false; tombol.innerHTML = teks; toast(er.message, 'galat', 6000); }
  }

  /* =================================================================
   *  TITIPAN HP DAN BARANG SITAAN (v1.18)
   * ================================================================= */
  const TT = { data: null, siswa: null, q: '', kunci: '' };
  function pasangTitipan() {
    if (S.siap.titipan) return;
    S.siap.titipan = true;
    pemilihSiswa($('tt-siswa-pilih'), { id: 'ttp', label: 'Murid pemilik barang', pilih: (s) => { TT.siswa = s; pilihanTerpilih($('tt-siswa-pilih'), s, 'ganti-tt'); } });
    $('tt-siswa-pilih').addEventListener('click', (e) => { if (e.target.closest('[data-aksi="ganti-tt"]')) { TT.siswa = null; pilihanTerpilih($('tt-siswa-pilih'), null); } });
    document.querySelectorAll('input[name="tt-lama"]').forEach((r) => r.addEventListener('change', aturLamaTitipan));
    document.querySelectorAll('input[name="tt-jenis"]').forEach((r) => r.addEventListener('change', () => {
      const j = jenisTitipan();
      const lama = document.querySelector('input[name="tt-lama"][value="' + (j === 'HP' ? 'minggu' : 'tahun') + '"]');
      if (lama) { lama.checked = true; aturLamaTitipan(); }
      $('tt-ciri').placeholder = j === 'HP' ? 'Contoh: Samsung A15 hitam, casing biru' : j === 'Aksesoris' ? 'Contoh: gelang kulit cokelat' : 'Contoh: kartu remi satu set';
    }));
    $('tt-simpan').addEventListener('click', simpanTitipan);
    $('tt-daftar').addEventListener('click', klikTitipan);
    $('tt-hasil').addEventListener('click', klikTitipan);
    $('tt-q').addEventListener('input', () => { TT.q = $('tt-q').value.trim().toLowerCase(); renderTitipan(); });
    $('tt-kode-daftar').innerHTML = ['S.2.3', 'S.2.10', 'R.1.4', 'S.1.6'].map((k) => { const m = S.master.get(k); return '<option value="' + k + '">' + esc(m ? m.nama : '') + '</option>'; }).join('');
    aturLamaTitipan();
  }
  const jenisTitipan = () => (document.querySelector('input[name="tt-jenis"]:checked') || {}).value || 'HP';
  const lamaTitipan = () => (document.querySelector('input[name="tt-lama"]:checked') || {}).value || 'minggu';
  function aturLamaTitipan() {
    const lain = lamaTitipan() === 'lain';
    $('tt-ambil-wadah').hidden = !lain;
    if (lain && !$('tt-ambil').value) $('tt-ambil').value = hariIni(7);
    $('tt-ambil').min = hariIni();
  }
  async function muatTitipan() {
    pasangTitipan();
    $('tt-form').hidden = !S.akses.titipan;
    if (!TT.data) $('tt-daftar').innerHTML = '<li class="memuat">Memuat titipan…</li>';
    try { TT.data = await api('titipan.daftar'); renderTitipan(); }
    catch (e) { if (!TT.data) $('tt-daftar').innerHTML = '<li class="kosong">' + esc(e.message) + '</li>'; }
  }
  function renderTitipan() {
    const d = TT.data; if (!d) return;
    const ada = d.item.filter((x) => x.status === 'Dititipkan');
    const siap = ada.filter((x) => x.siap).length;
    $('tt-n').textContent = ada.length ? ada.length + ' barang' + (siap ? ', ' + siap + ' siap diambil' : '') : '';
    $('tt-ket').textContent = d.bolehKembalikan ? 'Catat pengembalian saat orang tua mengambil barang dengan tanda terima.' : 'Pengembalian barang dicatat oleh Tim Tata Tertib.';
    const q = TT.q;
    const cocok = (x) => !q || [x.nama, x.kelas, x.no, x.ciri, x.jenis].join(' ').toLowerCase().indexOf(q) > -1;
    const daftar = d.item.filter(cocok).sort((a, b) => (a.status !== 'Dititipkan') - (b.status !== 'Dititipkan') || (b.siap - a.siap));
    $('tt-daftar').innerHTML = daftar.length ? daftar.map(kartuTitipan).join('') : '<li class="kosong">' + (q ? 'Tidak ada titipan yang cocok.' : 'Belum ada barang yang dititipkan.') + '</li>';
    daftar.forEach((x) => muatFoto(x.nis));
  }
  function kartuTitipan(x) {
    const ada = x.status === 'Dititipkan';
    return '<li class="kasus tt ' + (ada ? (x.siap ? 'k-ringan' : 'k-sedang') : '') + '" data-no="' + esc(x.no) + '">' +
      '<div class="kasus-kepala">' + fotoHtml(x) + '<span><span class="nm">' + esc(x.nama) + '</span><span class="kl">' + esc(x.kelas) + ' · ' + esc(x.no) + '</span></span><span class="wkt">' + esc(x.tanggal.slice(0, 5)) + '</span></div>' +
      '<p class="plg">' + esc(x.jenis) + ': ' + esc(x.ciri) + (x.kode ? ' <span class="tag">' + esc(x.kode) + '</span>' : '') + '</p>' +
      '<p class="meta">' + (ada
        ? (x.siap ? '<span class="tag hijau">Siap diambil orang tua</span>' : 'Boleh diambil orang tua mulai ' + esc(tglManis(x.bolehDiambil, true))) + ' · kondisi ' + esc(x.kondisi.toLowerCase())
        : esc(x.status) + (x.diambilOleh ? ' kepada ' + esc(x.diambilOleh) : '') + ', ' + esc(x.tglKembali) + (x.petugas ? ' oleh ' + esc(x.petugas) : '')) +
      ' · dicatat ' + esc(x.pencatat) + '</p>' +
      '<div class="aksi"><button type="button" class="tombol tombol-garis" data-aksi="tt-pdf">' + ikon('surat') + 'Tanda terima (PDF)</button>' +
      (ada && TT.data.bolehKembalikan ? '<button type="button" class="tombol tombol-utama" data-aksi="tt-buka-kembali">' + ikon('cek') + 'Diambil orang tua</button>' : '') + '</div>' +
      (ada && TT.data.bolehKembalikan ? '<div class="tt-kembali" hidden><label class="label">Nama orang tua/wali yang mengambil<input class="isian" maxlength="120" data-tt="oleh" placeholder="Contoh: Bapak Sumarno (ayah)"></label>' +
        '<label class="label">Catatan (boleh kosong)<input class="isian" maxlength="300" data-tt="catatan"></label>' +
        '<div class="aksi"><button type="button" class="tombol tombol-utama" data-aksi="tt-kembali">Simpan pengembalian</button>' +
        '<button type="button" class="tautan" data-aksi="tt-putus">Keputusan Kepala Sekolah</button></div></div>' : '') +
      '<div class="tt-pdf"></div></li>';
  }
  async function simpanTitipan() {
    const s = TT.siswa;
    if (!s) { toast('Pilih murid pemilik barang.', 'galat'); return; }
    const b = $('tt-simpan'); b.disabled = true; b.textContent = 'Menyimpan…';
    TT.kunci = TT.kunci || uuid();
    try {
      const d = await api('titipan.catat', { nis: s.nis, jenis: jenisTitipan(), ciri: $('tt-ciri').value.trim(), kondisi: $('tt-kondisi').value,
        kode: $('tt-kode').value.trim(), lama: lamaTitipan(), bolehDiambil: $('tt-ambil').value, catatan: $('tt-catatan').value.trim(), kunci: TT.kunci });
      TT.kunci = '';
      const x = d.item;
      let h = '<div class="tt-sukses"><p><strong>Tersimpan, nomor ' + esc(x.no) + '.</strong> ' + esc(x.jenis + ' ' + x.nama) + ' boleh diambil orang tua mulai ' + esc(tglManis(x.bolehDiambil, true)) + '.</p>' +
        '<p>' + (d.wa ? 'Orang tua dikabari lewat WA otomatis.' : d.waOrtu ? 'Kabari orang tua lewat WA:' : 'WA otomatis belum aktif. Kabari orang tua lewat wali kelas.') + '</p>' +
        '<div class="aksi">' + (d.waOrtu && d.pesanWa ? '<a class="tombol-wa" href="' + esc(waLink(d.waOrtu, d.pesanWa)) + '" target="_blank" rel="noopener">' + ikon('wa') + 'WA orang tua</a>' : '') +
        '<button type="button" class="tombol tombol-utama" data-aksi="tt-pdf" data-no="' + esc(x.no) + '">' + ikon('surat') + 'Cetak tanda terima rangkap dua</button></div><div class="tt-pdf"></div></div>';
      $('tt-hasil').innerHTML = h;
      $('tt-ciri').value = ''; $('tt-kode').value = ''; $('tt-catatan').value = ''; TT.siswa = null; pilihanTerpilih($('tt-siswa-pilih'), null);
      if (TT.data) { TT.data.item.unshift(x); renderTitipan(); }
      toast('Titipan ' + x.no + ' tersimpan.', 'hadir');
    } catch (e) { toast(e.message, 'galat', 5000); } finally { b.disabled = false; b.textContent = 'Simpan titipan'; }
  }
  async function klikTitipan(e) {
    const a = e.target.closest('[data-aksi]'); if (!a) return;
    const li = a.closest('[data-no]') || a.closest('.tt-sukses');
    const no = (a.dataset.no || (li && li.dataset.no) || '');
    const aksi = a.dataset.aksi;
    if (aksi === 'tt-pdf') {
      const wadah = (a.closest('.tt-sukses') || li).querySelector('.tt-pdf');
      a.disabled = true; const teks = a.innerHTML; a.textContent = 'Menyusun PDF…';
      try { const d = await api('titipan.tandaTerima', { no: no }); wadah.innerHTML = tautanPdf('Tanda terima ' + no + ' siap dicetak', pdfDariBase64(d)); }
      catch (er) { toast(er.message, 'galat', 5000); }
      a.disabled = false; a.innerHTML = teks; return;
    }
    if (aksi === 'tt-buka-kembali') { const f = li.querySelector('.tt-kembali'); f.hidden = !f.hidden; if (!f.hidden) f.querySelector('input').focus(); return; }
    if (aksi === 'tt-kembali' || aksi === 'tt-putus') {
      const oleh = li.querySelector('[data-tt="oleh"]').value.trim(), catatan = li.querySelector('[data-tt="catatan"]').value.trim();
      if (aksi === 'tt-putus' && a.dataset.yakin !== '1') {
        a.dataset.yakin = '1'; a.textContent = 'Tulis keputusannya di Catatan, lalu ketuk lagi';
        li.querySelector('[data-tt="catatan"]').placeholder = 'Contoh: dimusnahkan sesuai keputusan Kepala Sekolah tanggal ...';
        li.querySelector('[data-tt="catatan"]').focus(); return;
      }
      a.disabled = true;
      try {
        const d = await api('titipan.kembalikan', { no: no, cara: aksi === 'tt-putus' ? 'putus' : 'kembali', diambilOleh: oleh, catatan: catatan });
        const i = TT.data.item.findIndex((x) => x.no === no); if (i > -1) TT.data.item[i] = d.item;
        renderTitipan(); toast(no + ': ' + d.item.status.toLowerCase() + '.', 'hadir');
      } catch (er) { a.disabled = false; toast(er.message, 'galat', 5000); }
    }
  }

  /* =================================================================
   *  LAYANAN BK (v1.21): Guru BK sebagai mitra pemantau dan penanganan
   *  lanjutan. Rujukan dibuat otomatis oleh aplikasi; BK memantau tren
   *  pelanggaran dan kehadiran. Isi layanan BK dicatat di rekap BK.
   * ================================================================= */
  const LY = { f: '', usulan: null, rujukan: null, sinyal: null, tren: null, trenP: 'ta', buka: '', hadir: null, hadirS: 'pantau', semuaRj: false };
  function pasangLayanan() {
    if (S.siap.layanan) return;
    S.siap.layanan = true;
    $('ly-segmen').addEventListener('click', (e) => { const b = e.target.closest('button[data-f]'); if (b) { LY.f = b.dataset.f; muatLayanan(); } });
    $('ly-isi').addEventListener('click', klikLayanan);
  }
  function bagianLayanan() {
    return {
      usulan: !!S.akses.rujukBK,
      rujukan: !!S.akses.layananBK || !!S.akses.polaBK,
      sinyal: !!S.akses.sinyalBK,
      tren: !!S.akses.polaBK,
      hadir: !!S.akses.polaBK || (punya(['Wali Kelas']) && !!S.guru.kelasWali)
    };
  }
  async function muatLayanan() {
    pasangLayanan();
    const ada = bagianLayanan();
    const urut = S.akses.layananBK ? ['rujukan', 'tren', 'hadir', 'usulan', 'sinyal'] : ['usulan', 'sinyal', 'rujukan', 'tren', 'hadir'];
    if (!LY.f || !ada[LY.f]) LY.f = urut.find((k) => ada[k]) || 'sinyal';
    const seg = $('ly-segmen'); let n = 0;
    seg.querySelectorAll('button[data-f]').forEach((b) => { b.hidden = !ada[b.dataset.f]; if (!b.hidden) n++; b.setAttribute('aria-pressed', String(b.dataset.f === LY.f)); });
    urut.forEach((k) => { const b = seg.querySelector('[data-f="' + k + '"]'); if (b) seg.appendChild(b); });
    seg.style.gridTemplateColumns = 'repeat(' + Math.max(n, 1) + ', 1fr)';
    seg.hidden = n < 2;
    const ket = {
      usulan: 'Tombol Rujuk ke BK muncul otomatis untuk murid yang memenuhi ketentuan: pelanggaran Sedang II sampai Berat yang sama 2 kali dalam satu semester, terlambat 3 kali dalam sebulan, alfa 3 kali dalam setahun, atau restorasi untuk pelanggaran yang sama kedua kalinya.',
      rujukan: 'Rujukan dari wali kelas dan Tim Tata Tertib.' + (S.akses.layananBK ? '' : ' Status diperbarui oleh Guru BK.'),
      sinyal: 'Murid yang menunjukkan tanda perlu perhatian, sebagai bahan pembinaan.',
      tren: 'Jenis pelanggaran dan jumlahnya sebagai bahan asesmen dan bimbingan klasikal. Ketuk satu jenis untuk melihat murid yang melakukannya.',
      hadir: 'Pantauan kehadiran tahun pelajaran ini. Alfa 3 kali dan terlambat 3 kali dalam sebulan perlu pantauan.'
    };
    $('ly-ket').textContent = ket[LY.f];
    $('ly-isi').innerHTML = '<p class="memuat">Memuat…</p>';
    try {
      if (LY.f === 'usulan') { LY.usulan = await api('bk.usulan'); renderUsulan(); }
      else if (LY.f === 'sinyal') { LY.sinyal = await api('bk.sinyal'); renderSinyal(); }
      else if (LY.f === 'rujukan') { LY.rujukan = await api('bk.daftar'); renderRujukan(); }
      else if (LY.f === 'tren') { await muatTren(); }
      else { LY.hadir = await api('bk.hadir', { saring: LY.hadirS }); renderHadir(); }
    } catch (e) { $('ly-isi').innerHTML = '<p class="kosong">' + esc(e.message) + '</p>'; }
  }
  function renderSinyal() {
    const d = LY.sinyal.item;
    if (!d.length) { $('ly-isi').innerHTML = '<p class="kosong">Tidak ada murid dengan sinyal deteksi dini saat ini.</p>'; return; }
    $('ly-isi').innerHTML = '<ol class="daftar-kartu">' + d.map((x) => '<li class="kasus ly-sinyal' + (x.rujukan ? '' : ' k-sedang') + '" data-nis="' + esc(x.nis) + '">' +
      '<div class="kasus-kepala">' + fotoHtml(x) + '<span><span class="nm">' + esc(x.nama) + '</span><span class="kl">' + esc(x.kelas) + '</span></span>' +
      (x.rujukan ? '<span class="tag hijau">Dirujuk ke BK: ' + esc(x.rujukan.toLowerCase()) + '</span>' : x.berulang ? '<span class="tag emas">Mengulang setelah perjanjian</span>' : '') + '</div>' +
      '<ul class="ly-tanda">' + x.sinyal.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul>' +
      (S.akses.riwayat ? '<div class="aksi"><button type="button" class="tautan" data-aksi="riwayat">Riwayat murid</button></div>' : '') + '</li>').join('') + '</ol>';
    d.forEach((x) => muatFoto(x.nis));
  }
  function renderUsulan() {
    const d = LY.usulan.item;
    if (!d.length) { $('ly-isi').innerHTML = '<p class="kosong">Belum ada murid yang memenuhi ketentuan rujukan ke BK.</p>'; return; }
    $('ly-isi').innerHTML = '<ol class="daftar-kartu">' + d.map((x) => '<li class="kasus k-sedang" data-kunci="' + esc(x.kunci) + '" data-nis="' + esc(x.nis) + '">' +
      '<div class="kasus-kepala">' + fotoHtml(x) + '<span><span class="nm">' + esc(x.nama) + '</span><span class="kl">' + esc(x.kelas) + '</span></span><span class="wkt">' + esc(x.waktu) + '</span></div>' +
      '<p class="meta"><span class="tag emas">' + esc(x.sumber) + '</span>' + (x.rujukanBK ? ' <span class="tag hijau">sudah ada rujukan lain: ' + esc(x.rujukanBK.toLowerCase()) + '</span>' : '') + '</p>' +
      '<p class="ly-alasan">' + esc(x.alasan) + (x.sinyal ? ' <span class="redup">(' + esc(x.sinyal) + ')</span>' : '') + '</p>' +
      ((x.penanganan || []).length ? '<p class="label-kecil">Penanganan Tata Tertib</p><ul class="ly-tanda">' + x.penanganan.map((p) => '<li>' + esc(p) + '</li>').join('') + '</ul>' : '') +
      '<label class="label-kecil" for="us-' + esc(x.kunci) + '">Catatan untuk Guru BK (boleh dikosongkan)</label>' +
      '<input id="us-' + esc(x.kunci) + '" class="isian" maxlength="400" data-isi="catatan" placeholder="Contoh: sudah dinasihati dua kali, orang tua sudah dihubungi">' +
      '<div class="aksi"><button type="button" class="tombol tombol-utama" data-aksi="rujuk">Rujuk ke BK</button>' +
      (S.akses.riwayat ? '<button type="button" class="tautan" data-aksi="riwayat">Riwayat murid</button>' : '') + '</div></li>').join('') + '</ol>';
    d.forEach((x) => muatFoto(x.nis));
  }
  const URUT_STATUS_RJ = ['Baru', 'Diterima', 'Ditindaklanjuti', 'Selesai'];
  function renderRujukan() {
    const d = LY.rujukan;
    const semua = d.item, buka = semua.filter((x) => x.status !== 'Selesai');
    const tampil = LY.semuaRj ? semua : buka;
    let h = '<div class="ly-ringkas">' + URUT_STATUS_RJ.map((st) => { const n = semua.filter((x) => x.status === st).length; return '<span class="chip' + (st === 'Baru' && n ? ' info' : '') + '">' + st + ': ' + n + '</span>'; }).join(' ') +
      (semua.length > buka.length ? ' <button type="button" class="tautan" data-aksi="semua-rj">' + (LY.semuaRj ? 'Sembunyikan yang selesai' : 'Tampilkan yang selesai') + '</button>' : '') + '</div>' +
      (d.bk ? '<p class="keterangan ly-arti"><strong>Diterima</strong>: rujukan sudah dibaca. <strong>Ditindaklanjuti</strong>: layanan BK sedang berjalan. <strong>Selesai</strong>: layanan tuntas. Status terlihat oleh wali kelas dan Tim Tata Tertib.</p>' : '');
    if (!tampil.length) { $('ly-isi').innerHTML = h + '<p class="kosong">' + (semua.length ? 'Semua rujukan sudah selesai ditangani.' : 'Belum ada rujukan. Rujukan masuk setelah wali kelas atau Tim Tata Tertib menekan tombol Rujuk ke BK.') + '</p>'; return; }
    h += '<ol class="daftar-kartu">' + tampil.map((x) => {
      const i = URUT_STATUS_RJ.indexOf(x.status);
      return '<li class="kasus ' + (x.status === 'Baru' ? 'k-sedang' : x.status === 'Selesai' ? 'k-ringan' : '') + '" data-id="' + esc(x.id) + '" data-nis="' + esc(x.nis) + '">' +
        '<div class="kasus-kepala">' + fotoHtml(x) + '<span><span class="nm">' + esc(x.nama) + '</span><span class="kl">' + esc(x.kelas) + '</span></span><span class="wkt">' + esc(x.waktu.slice(0, 10)) + '</span></div>' +
        '<p class="meta"><span class="tag emas">' + esc(x.sumber) + '</span> · <strong>' + esc(x.status) + '</strong>' + (x.bk && x.status !== 'Baru' ? ' oleh ' + esc(x.bk) : '') + '</p>' +
        (x.perujuk && !x.otomatis ? '<p class="meta">Dirujuk oleh ' + esc(x.perujuk) + '</p>' : '') +
        '<p class="ly-alasan">' + esc(x.alasan || '') + (x.sinyal ? ' <span class="redup">(' + esc(x.sinyal) + ')</span>' : '') + '</p>' +
        ((x.penanganan || []).length ? '<p class="label-kecil">Penanganan Tata Tertib</p><ul class="ly-tanda">' + x.penanganan.map((p) => '<li>' + esc(p) + '</li>').join('') + '</ul>' : '') +
        ((x.kemungkinan || []).length ? '<p class="label-kecil">Kemungkinan kebutuhan (panduan BK' + (x.perilaku ? ': ' + esc(x.perilaku.toLowerCase()) : '') + ')</p><ul class="ly-tanda">' + x.kemungkinan.map((p) => '<li>' + esc(p) + '</li>').join('') + '</ul>' : '') +
        '<div class="aksi">' + (d.bk && i < 3 ? URUT_STATUS_RJ.slice(i + 1).map((st, k) => '<button type="button" class="tombol ' + (k === 0 ? 'tombol-utama' : 'tombol-garis') + '" data-status="' + st + '">' + st + '</button>').join('') : '') +
        (S.akses.riwayat ? '<button type="button" class="tautan" data-aksi="riwayat">Riwayat dan penanganan</button>' : '') + '</div></li>';
    }).join('') + '</ol>';
    $('ly-isi').innerHTML = h;
    tampil.forEach((x) => muatFoto(x.nis));
  }
  const namaPeriode = (t) => String(t || '').replace(/tahun ajaran/gi, (m) => (m[0] === 'T' ? 'Tahun' : 'tahun') + ' pelajaran');
  const PERIODE_TREN = [['bulan', 'Bulan ini'], ['3bulan', '3 bulan'], ['ta', 'Tahun pelajaran']];
  async function muatTren() { LY.tren = await api('bk.tren', { periode: LY.trenP }); LY.buka = ''; renderTren(); }
  function renderTren() {
    const d = LY.tren;
    let h = '<div class="saring ly-periode" role="group" aria-label="Periode">' + PERIODE_TREN.map(([k, l]) => '<button type="button" data-periode="' + k + '" aria-pressed="' + (LY.trenP === k) + '">' + l + '</button>').join('') + '</div>';
    if (!d.total) { $('ly-isi').innerHTML = h + '<p class="kosong">Belum ada pelanggaran tercatat pada ' + esc(namaPeriode(d.periode).toLowerCase()) + '.</p>'; return; }
    h += '<p class="keterangan">' + esc(namaPeriode(d.periode)) + ': ' + d.total + ' catatan. ' +
      URUT_KATEGORI.concat(['Lainnya']).filter((k) => d.kategori[k]).map((k) => '<span class="kat ' + kelasKat(k) + '">' + esc(k) + ' ' + d.kategori[k] + '</span>').join(' ') + '</p>';
    const maks = Math.max.apply(null, d.kode.map((k) => k.total));
    h += '<ul class="ly-tren">' + d.kode.map((k) => '<li data-kode="' + esc(k.kode) + '"><button type="button" class="ly-tren-baris" data-aksi="tren" aria-expanded="' + (LY.buka === k.kode) + '">' +
      '<span class="nm">' + esc(k.nama) + '<small>' + esc(k.kode + (k.kategori ? ' · ' + k.kategori : '')) + '</small></span>' +
      '<span class="jml"><span class="batang" style="width:' + Math.max(4, Math.round(k.total / maks * 100)) + '%"></span><b>' + k.total + '</b>' +
      (k.tren === 'naik' ? '<span class="tren naik" title="bulan ini naik dibanding bulan lalu">▲</span>' : k.tren === 'turun' ? '<span class="tren turun" title="bulan ini turun dibanding bulan lalu">▼</span>' : '') +
      '<small>' + k.siswa + ' murid</small></span></button><div class="ly-tren-siswa"' + (LY.buka === k.kode ? '' : ' hidden') + '></div></li>').join('') + '</ul>';
    $('ly-isi').innerHTML = h;
    if (LY.buka) bukaTren(LY.buka);
  }
  async function bukaTren(kode) {
    const li = $('ly-isi').querySelector('li[data-kode="' + CSS.escape(kode) + '"]'); if (!li) return;
    const w = li.querySelector('.ly-tren-siswa'); w.hidden = false; w.innerHTML = '<p class="memuat">Memuat murid…</p>';
    try {
      const d = await api('bk.trenSiswa', { kode: kode, periode: LY.trenP });
      w.innerHTML = '<ul class="daftar-pembinaan">' + d.item.map((x) => '<li><button type="button" class="tautan-baris" data-riwayat-ly="' + esc(x.nis) + '"><span class="nm">' + esc(x.nama) +
        ' <span class="tag' + (x.n >= 2 ? ' emas' : '') + '">' + x.n + ' kali</span>' + (x.rujukan ? ' <span class="tag hijau">BK: ' + esc(x.rujukan.toLowerCase()) + '</span>' : '') + '</span>' +
        '<span class="mt">' + esc(x.kelas) + ' · terakhir ' + esc(x.terakhir) + '</span></button></li>').join('') + '</ul>';
    } catch (e) { w.innerHTML = '<p class="pesan-galat">' + esc(e.message) + '</p>'; }
  }
  function renderHadir() {
    const d = LY.hadir;
    let h = '<div class="saring ly-periode" role="group" aria-label="Tampilkan"><button type="button" data-hadir="pantau" aria-pressed="' + (LY.hadirS === 'pantau') + '">Perlu pantauan</button>' +
      '<button type="button" data-hadir="semua" aria-pressed="' + (LY.hadirS === 'semua') + '">Semua</button></div>' +
      '<p class="keterangan">Tahun pelajaran ' + esc(String(d.tahun).replace(/^Tahun (ajaran|pelajaran) /i, '')) + ' · ' + d.jumlah + ' murid. Batas alfa ' + d.batasAlfa + ' kali dalam satu tahun pelajaran.</p>';
    if (!d.item.length) { $('ly-isi').innerHTML = h + '<p class="kosong">' + (LY.hadirS === 'pantau' ? 'Tidak ada murid yang perlu pantauan kehadiran.' : 'Belum ada catatan alfa atau terlambat.') + '</p>'; return; }
    h += '<ul class="daftar-pembinaan ly-hadir">' + d.item.map((x) => '<li><button type="button" class="tautan-baris" data-riwayat-ly="' + esc(x.nis) + '"><span class="nm">' + esc(x.nama) + '</span>' +
      '<span class="mt">' + esc(x.kelas) + '</span><span class="ly-angka">' +
      '<span class="tag' + (x.alfa >= d.ambang.alfa ? ' merah' : '') + '">Alfa: ' + x.alfa + '</span>' +
      '<span class="tag' + (x.telatBulan >= d.ambang.telat ? ' emas' : '') + '">Terlambat bulan ' + esc(d.bulan) + ': ' + x.telatBulan + '</span>' +
      '<span class="tag">Terlambat tahun ini: ' + x.telat + '</span>' + (x.izin || x.sakit ? '<span class="tag">Izin: ' + x.izin + ' · Sakit: ' + x.sakit + '</span>' : '') + '</span></button></li>').join('') + '</ul>';
    $('ly-isi').innerHTML = h;
  }
  async function klikLayanan(e) {
    const r = e.target.closest('[data-riwayat-ly]'); if (r) { bukaRiwayatDari(r.dataset.riwayatLy); return; }
    const per = e.target.closest('[data-periode]'); if (per) { LY.trenP = per.dataset.periode; $('ly-isi').innerHTML = '<p class="memuat">Memuat…</p>'; try { await muatTren(); } catch (er) { toast(er.message, 'galat'); } return; }
    const hd = e.target.closest('[data-hadir]'); if (hd) { LY.hadirS = hd.dataset.hadir; muatLayanan(); return; }
    const a = e.target.closest('[data-aksi], button[data-status]'); if (!a) return;
    if (a.dataset.aksi === 'semua-rj') { LY.semuaRj = !LY.semuaRj; renderRujukan(); return; }
    if (a.dataset.aksi === 'tren') {
      const kode = a.closest('li').dataset.kode;
      if (LY.buka === kode) { LY.buka = ''; a.setAttribute('aria-expanded', 'false'); a.nextElementSibling ? 0 : 0; a.parentElement.querySelector('.ly-tren-siswa').hidden = true; return; }
      $('ly-isi').querySelectorAll('.ly-tren-siswa').forEach((w) => { w.hidden = true; });
      $('ly-isi').querySelectorAll('[data-aksi="tren"]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
      LY.buka = kode; a.setAttribute('aria-expanded', 'true'); bukaTren(kode); return;
    }
    const li = a.closest('[data-nis]');
    if (a.dataset.aksi === 'riwayat') { bukaRiwayatDari(li.dataset.nis); return; }
    if (a.dataset.aksi === 'rujuk') {
      a.disabled = true;
      try {
        const cat = li.querySelector('[data-isi="catatan"]');
        const d = await api('bk.rujuk', { kunci: li.dataset.kunci, catatan: cat ? cat.value.trim() : '' });
        LY.usulan.item = LY.usulan.item.filter((x) => x.kunci !== li.dataset.kunci);
        toast(d.rujukan.nama + (d.sudahAda ? ' sudah dirujuk ke BK sebelumnya.' : ' dirujuk ke BK.'), 'hadir', 5000);
        renderUsulan(); LY.rujukan = null;
      } catch (er) { a.disabled = false; toast(er.message, 'galat', 5000); }
      return;
    }
    if (a.dataset.status) {
      // Selesai tidak bisa dibatalkan: minta ketukan kedua sebagai konfirmasi.
      if (a.dataset.status === 'Selesai' && !a.dataset.yakin) {
        a.dataset.yakin = '1'; a.textContent = 'Ketuk lagi untuk Selesai';
        setTimeout(() => { if (a.isConnected && !a.disabled) { delete a.dataset.yakin; a.textContent = 'Selesai'; } }, 5000);
        return;
      }
      a.disabled = true;
      try {
        const d = await api('bk.status', { id: li.dataset.id, status: a.dataset.status });
        const i = LY.rujukan.item.findIndex((x) => x.id === d.rujukan.id); if (i > -1) LY.rujukan.item[i] = Object.assign(LY.rujukan.item[i], d.rujukan);
        renderRujukan(); toast('Status rujukan: ' + d.rujukan.status + '.', 'hadir');
      } catch (er) { a.disabled = false; toast(er.message, 'galat', 5000); }
    }
  }
  /** Bagian atas Beranda: rujukan baru (Guru BK) atau siswa yang siap dirujuk (wali kelas, Tim Tatib). */
  function berandaRujukan(b) {
    if (!b) return '';
    let h = '';
    if (b.rujukanBaru) h += '<section><h2 class="judul-bagian">Layanan BK</h2><ul class="baris-aksi">' + barisAksi('#layanan', 'emas', 'siswa', 'Rujukan baru', b.rujukanBaru + ' murid dirujuk ke BK. Ketuk untuk membuka.', b.rujukanBaru) + '</ul></section>';
    if (b.usulan) h += '<section><h2 class="judul-bagian">Rujukan ke BK</h2><ul class="baris-aksi">' + barisAksi('#layanan', 'emas', 'pulih', 'Siap dirujuk ke BK', b.usulan + ' murid memenuhi ketentuan pengulangan', b.usulan) + '</ul></section>';
    return h;
  }
  function berandaSinyal(b) {
    let h = '';
    if (b && b.sinyal) {
      h += '<section class="b-sinyal"><h2 class="judul-bagian">Deteksi dini<small>' + b.sinyal + ' murid perlu perhatian</small></h2><ul class="daftar-pembinaan">' +
        b.contoh.map((x) => '<li><button type="button" class="tautan-baris" data-riwayat="' + esc(x.nis) + '"><span class="nm">' + esc(x.nama) + '</span><span class="mt">' + esc(x.kelas) + ' · ' + esc(x.sinyal.slice(0, 2).join('; ')) + '</span></button></li>').join('') +
        '</ul><p class="keterangan"><a href="#layanan">Lihat semua</a>.</p></section>';
    }
    return h;
  }

  /* =================================================================
   *  ABSEN (izin / sakit)
   * ================================================================= */
  const I = { siswa: null };
  function initIzin() {
    if (S.siap.absen) return;
    S.siap.absen = true;
    const semua = !!S.akses.izinSemuaKelas;
    $('iz-ket').textContent = (semua ? 'Untuk murid semua kelas. ' : 'Untuk murid kelas ' + S.guru.kelasWali + '. ') + 'Bisa dicatat sampai ' + HARI_IZIN_MUNDUR + ' hari ke belakang dan menggantikan status Alfa.';
    pemilihSiswa($('iz-siswa-pilih'), { id: 'iz', label: 'Murid', tampilSemua: !semua, saring: semua ? null : (s) => s.kelas === S.guru.kelasWali,
      pilih: (s) => { I.siswa = s; pilihanTerpilih($('iz-siswa-pilih'), s, 'ganti-iz'); } });
    $('iz-siswa-pilih').addEventListener('click', (e) => { if (e.target.closest('[data-aksi="ganti-iz"]')) { I.siswa = null; pilihanTerpilih($('iz-siswa-pilih'), null); } });
    const t = $('iz-tanggal'); t.value = hariIni(); t.max = hariIni(); t.min = hariIni(-HARI_IZIN_MUNDUR);
    $('iz-simpan').addEventListener('click', simpanIzin);
  }
  function bukaAbsen() { initIzin(); initIzinHarian(); muatIzinHarian(); }
  async function simpanIzin() {
    const s = I.siswa;
    if (!s) { toast('Pilih murid dulu.', 'galat'); return; }
    const status = document.querySelector('input[name="iz-status"]:checked').value, b = $('iz-simpan');
    b.disabled = true; b.textContent = 'Menyimpan…';
    try {
      const d = await api('tatib.izin', { nis: s.nis, tanggal: $('iz-tanggal').value, status: status, keterangan: $('iz-ket-isi').value.trim() });
      toast(d.status + ' tercatat untuk ' + d.nama + ' (' + d.tanggal + ')' + (d.menimpa ? ', menggantikan ' + d.menimpa : '') + '.', 'hadir', 4500);
      $('iz-ket-isi').value = ''; I.siswa = null; pilihanTerpilih($('iz-siswa-pilih'), null);
    } catch (e) { toast(e.message, 'galat', 5000); } finally { b.disabled = false; b.textContent = 'Simpan'; }
  }

  /* ---------------- Izin saat jam sekolah: pulang awal, UKS, dispensasi ---------------- */
  const IH = { siswa: null, data: null };
  function initIzinHarian() {
    if (S.siap.izinHarian) return;
    S.siap.izinHarian = true;
    const semua = !!S.akses.izinSemuaKelas;
    pemilihSiswa($('ih-siswa-pilih'), { id: 'ih', label: 'Murid', tampilSemua: !semua, saring: semua ? null : (s) => s.kelas === S.guru.kelasWali,
      pilih: (s) => { IH.siswa = s; pilihanTerpilih($('ih-siswa-pilih'), s, 'ganti-ih'); } });
    $('ih-siswa-pilih').addEventListener('click', (e) => { if (e.target.closest('[data-aksi="ganti-ih"]')) { IH.siswa = null; pilihanTerpilih($('ih-siswa-pilih'), null); } });
    document.querySelectorAll('input[name="ih-jenis"]').forEach((r) => r.addEventListener('change', aturFormIzinHarian));
    $('ih-simpan').addEventListener('click', simpanIzinHarian);
    $('ih-daftar').addEventListener('click', klikIzinHarian);
    aturFormIzinHarian();
  }
  function jenisIzinHarian() { const r = document.querySelector('input[name="ih-jenis"]:checked'); return r ? r.value : 'Pulang awal'; }
  function aturFormIzinHarian() {
    const j = jenisIzinHarian();
    $('ih-penjemput-wadah').hidden = j !== 'Pulang awal';
    $('ih-ket-label').textContent = j === 'Pulang awal' ? 'Alasan pulang (boleh kosong)' : j === 'Istirahat di UKS' ? 'Keluhan murid' : 'Kegiatan dispensasi';
    $('ih-ket').placeholder = j === 'Pulang awal' ? 'Contoh: keperluan keluarga, sakit setelah istirahat' : j === 'Istirahat di UKS' ? 'Contoh: pusing, demam ringan' : 'Contoh: lomba O2SN di kecamatan';
  }
  async function muatIzinHarian() {
    $('ih-daftar').innerHTML = '<li class="memuat">Memuat catatan hari ini…</li>';
    try { IH.data = await api('tatib.izinHarian'); renderIzinHarian(); }
    catch (e) { $('ih-daftar').innerHTML = '<li class="kosong">' + esc(e.message) + '</li>'; }
  }
  function renderIzinHarian() {
    const d = IH.data; if (!d) return;
    $('ih-judul-hari').textContent = 'Catatan hari ini, ' + d.tanggal;
    $('ih-daftar').innerHTML = d.item.length ? d.item.map((x) => {
      const aktif = x.status === 'Di UKS' || x.status === 'Di luar kelas';
      return '<li class="ih-baris' + (aktif ? ' aktif' : '') + '" data-id="' + esc(x.idLog) + '"><div><span class="nm">' + esc(x.nama) + '</span> <span class="kl">' + esc(x.kelas) + '</span>' +
        '<span class="mt">' + esc(x.jenis) + ' · ' + esc(x.jamMulai) + (x.jamSelesai && x.jamSelesai !== x.jamMulai ? '–' + esc(x.jamSelesai) : '') +
        (x.keterangan ? ' · ' + esc(x.keterangan) : '') + (x.penjemput ? ' · dijemput ' + esc(x.penjemput) : '') + '</span>' +
        '<span class="tag' + (aktif ? ' emas' : ' hijau') + '">' + esc(x.status) + '</span></div>' +
        (aktif ? '<div class="aksi"><button type="button" class="tombol tombol-garis" data-hasil="Kembali ke kelas">Kembali ke kelas</button>' +
          (x.jenis === 'Istirahat di UKS' ? '<button type="button" class="tombol tombol-garis" data-hasil="Dijemput pulang">Dijemput pulang</button>' : '') + '</div>' : '') + '</li>';
    }).join('') : '<li class="kosong">Belum ada murid yang pulang awal, ke UKS, atau dispensasi hari ini.</li>';
  }
  async function simpanIzinHarian() {
    const s = IH.siswa;
    if (!s) { toast('Pilih murid dulu.', 'galat'); return; }
    const b = $('ih-simpan'); b.disabled = true; b.textContent = 'Menyimpan…';
    try {
      const d = await api('tatib.catatIzinHarian', { nis: s.nis, jenis: jenisIzinHarian(), penjemput: $('ih-penjemput').value.trim(), keterangan: $('ih-ket').value.trim() });
      toast(d.nama + ': ' + d.status.replace(/^\S+/, function (k) { return k.toLowerCase(); }) + ' (' + d.jam + ').', 'hadir', 4500);
      $('ih-ket').value = ''; $('ih-penjemput').value = ''; IH.siswa = null; pilihanTerpilih($('ih-siswa-pilih'), null);
      muatIzinHarian();
    } catch (e) { toast(e.message, 'galat', 5000); } finally { b.disabled = false; b.textContent = 'Simpan catatan'; }
  }
  async function klikIzinHarian(e) {
    const a = e.target.closest('button[data-hasil]'); if (!a) return;
    const id = a.closest('[data-id]').dataset.id, hasil = a.dataset.hasil;
    let penjemput = '';
    if (hasil === 'Dijemput pulang') {
      penjemput = (prompt('Nama dan hubungan penjemput, misalnya: Ibu Siti (ibu kandung)') || '').trim();
      if (penjemput.length < 3) return;
    }
    a.disabled = true;
    try { await api('tatib.selesaiIzinHarian', { idLog: id, hasil: hasil, penjemput: penjemput }); toast(hasil + ' tercatat.', 'hadir'); muatIzinHarian(); }
    catch (er) { a.disabled = false; toast(er.message, 'galat', 5000); }
  }

  /* =================================================================
   *  EKSKUL (absensi oleh pembina)
   * ================================================================= */
  const STATUS_E = [['Hadir', 'H'], ['Izin', 'I'], ['Sakit', 'S'], ['Alpa', 'A']];
  const E = { data: null, aktif: '', tanggal: '', mode: 'absen', status: {}, antre: new Map(), timer: null, menyimpan: false, pasang: false, pemilih: null };
  const eAktif = () => (E.data ? E.data.ekskul.filter((x) => x.nama === E.aktif)[0] : null);
  const jamKini = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());
  const tglPendek = (t) => { const p = String(t).split('-'); return Number(p[2]) + '/' + Number(p[1]); };
  /** Status yang tampil: perubahan yang belum tersimpan lebih dulu, lalu data server. */
  function statusE(nis) {
    if (E.antre.has(nis)) { const x = E.antre.get(nis); return x.status ? x : null; }
    return E.status[nis] || null;
  }

  function pasangEkskul() {
    if (E.pasang) return;
    E.pasang = true;
    $('e-scan').innerHTML = ikon('qr') + 'Scan kartu anggota';
    $('e-mode').addEventListener('click', (e) => { const b = e.target.closest('button[data-mode]'); if (b) gantiModeE(b.dataset.mode); });
    $('e-pilih').addEventListener('change', (e) => { if (e.target.id === 'e-ekskul') gantiEkskul(e.target.value); });
    $('e-tanggal').addEventListener('change', () => gantiTanggalE($('e-tanggal').value));
    $('e-daftar').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-status]'); if (!b) return;
      const nis = b.closest('li').dataset.nis, x = statusE(nis);
      aturStatusE(nis, x && x.status === b.dataset.status ? '' : b.dataset.status, 'Centang');
    });
    $('e-scan').addEventListener('click', scanEkskul);
    $('e-sisa').addEventListener('click', () => {
      const e = eAktif(); if (!e) return;
      e.anggota.forEach((a) => { if (!statusE(a.nis)) E.antre.set(a.nis, { nis: a.nis, status: 'Alpa', cara: 'Centang', waktu: jamKini() }); });
      renderAbsenE(); jadwalSimpanE(300);
    });
    $('e-simpan').addEventListener('click', (e) => { if (e.target.closest('[data-aksi="simpan-lagi"]')) simpanE(); });
    $('e-bulan').addEventListener('change', muatRekapE);
    $('e-anggota-daftar').addEventListener('click', klikAnggotaE);
    pasangSesiE();
    ['es-pembina', 'es-pelatih'].forEach((id) => $(id).addEventListener('change', () => { clearTimeout(ES.timer); ES.timer = setTimeout(() => simpanSesiE(), 700); }));
    window.addEventListener('beforeunload', (e) => { if (E.antre.size) { e.preventDefault(); e.returnValue = ''; } });
  }

  async function muatEkskul() {
    pasangEkskul();
    if (E.antre.size) { renderEkskul(); return; }   // jangan menimpa absensi yang belum tersimpan
    if (!E.data) { $('e-isi').hidden = true; $('e-ket').hidden = false; $('e-ket').textContent = 'Memuat ekskul…'; }
    try {
      E.data = await api('ekskul.awal');
      if (!E.data.ekskul.length) { $('e-isi').hidden = true; $('e-ket').hidden = false; $('e-ket').textContent = 'Anda belum terdaftar sebagai pembina ekskul. Tim Tata Tertib memilih ekskul binaan Anda di kolom Ekskul_Binaan tab Guru.'; return; }
      if (!eAktif()) E.aktif = (simpan.get('smkt_ekskul', '') && E.data.ekskul.some((x) => x.nama === simpan.get('smkt_ekskul', ''))) ? simpan.get('smkt_ekskul', '') : E.data.ekskul[0].nama;
      E.tanggal = E.data.hariIni; E.status = eAktif().status || {}; ES.sesi = eAktif().sesi || null;
      const t = $('e-tanggal'); t.value = E.tanggal; t.max = E.data.hariIni; t.min = hariIni(-E.data.mundur);
      if (!$('e-bulan').value) $('e-bulan').value = E.data.hariIni.slice(0, 7);
      $('e-ket').hidden = true; $('e-isi').hidden = false;
      renderEkskul();
    } catch (e) {
      if (!E.data) { $('e-ket').hidden = false; $('e-ket').textContent = e.message; }
    }
  }

  function renderEkskul() {
    const e = eAktif(); if (!e) return;
    const banyak = E.data.ekskul.length > 1;
    $('e-pilih').innerHTML = (banyak ? '<label class="label" for="e-ekskul">Ekskul</label><select id="e-ekskul" class="isian">' +
      E.data.ekskul.map((x) => '<option' + (x.nama === E.aktif ? ' selected' : '') + '>' + esc(x.nama) + '</option>').join('') + '</select>' :
      '<h2 class="eks-nama">' + esc(e.nama) + '</h2>') +
      '<p class="eks-jadwal">' + ((e.hari || e.jam) ? 'Latihan ' + esc([e.hari, e.jam].filter(Boolean).join(', pukul ')) + '. ' : '') + e.anggota.length + ' anggota.</p>';
    document.querySelectorAll('#e-mode button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === E.mode)));
    $('e-absen').hidden = E.mode !== 'absen'; $('e-rekap').hidden = E.mode !== 'rekap'; $('e-anggota').hidden = E.mode !== 'anggota';
    if (E.mode === 'absen') { renderAbsenE(); renderSesiE(); }
    else if (E.mode === 'rekap') muatRekapE();
    else renderAnggotaE();
  }
  function gantiModeE(mode) { E.mode = mode; renderEkskul(); }

  /** Simpan dulu perubahan yang tertunda sebelum pindah ekskul atau tanggal. */
  async function tuntaskanE() {
    if (!E.antre.size) return true;
    clearTimeout(E.timer); E.timer = null;
    await simpanE();
    if (E.antre.size) { toast('Absensi belum tersimpan. Periksa sinyal, lalu tekan Coba simpan lagi.', 'galat', 5000); return false; }
    return true;
  }
  async function gantiEkskul(nama) {
    if (!(await tuntaskanE())) { $('e-ekskul').value = E.aktif; return; }
    E.aktif = nama; simpan.set('smkt_ekskul', nama);
    const e = eAktif();
    E.tanggal = E.data.hariIni; $('e-tanggal').value = E.tanggal; E.status = e.status || {}; ES.sesi = e.sesi || null;
    if (E.pemilih) { E.pemilih.render(); }
    renderEkskul();
  }
  async function gantiTanggalE(tgl) {
    if (!tgl) { $('e-tanggal').value = E.tanggal; return; }
    if (!(await tuntaskanE())) { $('e-tanggal').value = E.tanggal; return; }
    E.tanggal = tgl; E.status = {};
    $('e-daftar').innerHTML = '<li class="memuat">Memuat absensi ' + esc(tglPendek(tgl)) + '…</li>';
    try {
      const d = await api('ekskul.hari', { ekskul: E.aktif, tanggal: tgl });
      if (d.tanggal === E.tanggal && d.ekskul === E.aktif) { E.status = d.status; ES.sesi = d.sesi || null; if (tgl === E.data.hariIni) { eAktif().status = d.status; eAktif().sesi = d.sesi || null; } }
    } catch (e) { toast(e.message, 'galat', 5000); }
    renderAbsenE(); renderSesiE();
  }

  function renderAbsenE() {
    const e = eAktif(); if (!e) return;
    const hit = { Hadir: 0, Izin: 0, Sakit: 0, Alpa: 0 }; let belum = 0;
    e.anggota.forEach((a) => { const x = statusE(a.nis); if (x) hit[x.status]++; else belum++; });
    $('e-ringkas').innerHTML = STATUS_E.map((s) => '<span class="er-' + s[1] + '"><b>' + hit[s[0]] + '</b>' + s[0] + '</span>').join('') + '<span class="er-belum"><b>' + belum + '</b>Belum</span>';
    $('e-sisa').hidden = !belum || !e.anggota.length;
    $('e-sisa').textContent = 'Tandai sisanya Alpa (' + belum + ' murid)';
    $('e-scan').disabled = !e.anggota.length;
    $('e-kosong').hidden = !!e.anggota.length;
    $('e-daftar').innerHTML = e.anggota.map((a) => {
      const x = statusE(a.nis), tunda = E.antre.has(a.nis);
      return '<li data-nis="' + esc(a.nis) + '" class="' + (x ? 'st-' + x.status.toLowerCase() : '') + '"><div><span class="nm">' + esc(a.nama) + '</span>' +
        '<span class="kl">' + esc(a.kelas) + (x && x.cara === 'Scan' && x.waktu ? ', scan ' + esc(x.waktu) : '') + (tunda ? ', <span class="belum-simpan">belum tersimpan</span>' : '') + '</span></div>' +
        '<div class="hisa" role="group" aria-label="Kehadiran ' + esc(a.nama) + '">' + STATUS_E.map((s) =>
          '<button type="button" data-status="' + s[0] + '" aria-pressed="' + String(!!x && x.status === s[0]) + '" aria-label="' + s[0] + '" title="' + s[0] + '">' + s[1] + '</button>').join('') + '</div></li>';
    }).join('');
  }

  function aturStatusE(nis, status, cara) {
    E.antre.set(nis, { nis: nis, status: status, cara: cara, waktu: jamKini() });
    renderAbsenE();
    jadwalSimpanE(cara === 'Scan' ? 600 : 1200);
  }
  function tampilSimpanE(teks, jenis, ulang) {
    const el = $('e-simpan');
    el.className = 'status-simpan' + (jenis ? ' ' + jenis : '');
    el.innerHTML = esc(teks) + (ulang ? ' <button type="button" class="tautan" data-aksi="simpan-lagi">Coba simpan lagi</button>' : '');
  }
  function jadwalSimpanE(ms) {
    clearTimeout(E.timer);
    E.timer = setTimeout(() => { E.timer = null; simpanE(); }, ms);
    tampilSimpanE('Menyimpan…');
  }
  async function simpanE() {
    if (E.menyimpan) { jadwalSimpanE(800); return; }
    if (!E.antre.size) return;
    const kirim = Array.from(E.antre.values()), ekskul = E.aktif, tanggal = E.tanggal;
    E.menyimpan = true; tampilSimpanE('Menyimpan…');
    try {
      const d = await api('ekskul.simpan', { ekskul: ekskul, tanggal: tanggal, data: kirim.map((k) => ({ nis: k.nis, status: k.status, cara: k.cara })) });
      kirim.forEach((k) => { if (E.antre.get(k.nis) === k) E.antre.delete(k.nis); });
      if (ekskul === E.aktif && tanggal === E.tanggal) { E.status = d.status; if (tanggal === E.data.hariIni) eAktif().status = d.status; }
      tampilSimpanE('Tersimpan pukul ' + d.jam + '.' + (d.ditolak.length ? ' ' + d.ditolak.length + ' murid bukan anggota, tidak disimpan.' : ''), 'ok');
    } catch (e) {
      tampilSimpanE('Belum tersimpan: ' + e.message, 'galat', true);
      if ((e.jaringan || e.kode === 'SIBUK') && !E.timer) E.timer = setTimeout(() => { E.timer = null; simpanE(); }, 15000);
    } finally {
      E.menyimpan = false;
      if (S.tab === 'ekskul' && E.mode === 'absen') renderAbsenE();
    }
  }

  function scanEkskul() {
    const e = eAktif(); if (!e || !e.anggota.length) return;
    bukaScan((nis) => {
      const a = e.anggota.filter((x) => x.nis === nis)[0];
      if (!a) {
        const s = S.siswa.get(nis);
        return { pesan: s ? s.nama + ' (' + s.kelas + ') bukan anggota ' + e.nama + '. Tambahkan di tab Anggota.' : 'Kartu ' + nis + ' tidak ada di daftar murid aktif.', galat: true };
      }
      const x = statusE(nis);
      if (!(x && x.status === 'Hadir')) aturStatusE(nis, 'Hadir', 'Scan');
      const hadir = e.anggota.filter((y) => { const z = statusE(y.nis); return z && z.status === 'Hadir'; }).length;
      return { pesan: (x && x.status === 'Hadir' ? a.nama + ' sudah tercatat hadir. ' : 'Hadir: ' + a.nama + '. ') + hadir + ' dari ' + e.anggota.length + ' anggota hadir.' };
    }, { terus: true, ket: 'Scan kartu anggota satu per satu. Tekan Selesai bila sudah.' });
  }

  async function muatRekapE() {
    const e = eAktif(); if (!e) return;
    const bulan = $('e-bulan').value || E.data.hariIni.slice(0, 7);
    $('e-rekap-isi').innerHTML = '<p class="memuat">Memuat rekap…</p>';
    try {
      const d = await api('ekskul.rekap', { ekskul: E.aktif, bulan: bulan });
      if (d.ekskul !== E.aktif || $('e-bulan').value && d.bulan !== $('e-bulan').value) return;
      const n = d.pertemuan.length;
      let h = '<p class="keterangan">' + (n ? n + ' pertemuan: ' + esc(d.pertemuan.map(tglPendek).join(', ')) + '.' : 'Belum ada absensi pada bulan ini.') + '</p>';
      if (n && d.anggota.length) {
        h += '<div class="tabel-gulir"><table class="tabel-rekap"><thead><tr><th scope="col">Anggota</th><th scope="col"><abbr title="Hadir">H</abbr></th><th scope="col"><abbr title="Izin">I</abbr></th>' +
          '<th scope="col"><abbr title="Sakit">S</abbr></th><th scope="col"><abbr title="Alpa">A</abbr></th><th scope="col">Hadir</th></tr></thead><tbody>' +
          d.anggota.map((a) => '<tr' + (a.keluar ? ' class="keluar"' : '') + '><th scope="row"><span class="nm">' + esc(a.nama) + '</span><span class="kl">' + esc(a.kelas) + (a.keluar ? ', sudah keluar' : '') + '</span></th>' +
            '<td>' + a.hadir + '</td><td>' + a.izin + '</td><td>' + a.sakit + '</td><td' + (a.alpa ? ' class="alpa"' : '') + '>' + a.alpa + '</td>' +
            '<td class="persen">' + (a.persen === null ? '–' : a.persen + '%') + '</td></tr>').join('') + '</tbody></table></div>';
      }
      h += rekapSesiHtml(d);
      if (n) h += '<div id="e-unduh"><p class="memuat">Menyiapkan unduhan laporan…</p></div>';
      $('e-rekap-isi').innerHTML = h;
      if (n) pasangUnduhE(bulan);
    } catch (er) { $('e-rekap-isi').innerHTML = '<p class="memuat">' + esc(er.message) + '</p>'; }
  }
  /** Formulir unduh Daftar Hadir Pelatih (PDF F4) dan rekap anggota (CSV), dari laporan-ekskul.js. */
  async function pasangUnduhE(bulan) {
    const e = eAktif(); if (!e) return;
    window.SMKT_TATIB = { api: api, toast: toast, esc: esc, guru: S.guru };
    if (!window.SMKTLaporanEkskul) {
      await new Promise((ok, gagal) => { const sc = document.createElement('script'); sc.src = 'laporan-ekskul.js?v=20261130c'; sc.onload = ok; sc.onerror = () => gagal(new Error('Gagal memuat menu unduh laporan')); document.head.appendChild(sc); })
        .catch((er) => toast(er.message, 'galat', 5000));
    }
    const w = $('e-unduh');
    if (w && window.SMKTLaporanEkskul) window.SMKTLaporanEkskul.pasang(w, e, bulan);
  }

  function renderAnggotaE() {
    const e = eAktif(); if (!e) return;
    if (!E.pemilih) {
      E.pemilih = pemilihSiswa($('e-tambah'), { id: 'ea', label: 'Tambah anggota', catatan: 'Cari nama murid atau scan kartunya.',
        saring: (s) => { const x = eAktif(); return !!x && !x.anggota.some((a) => a.nis === s.nis); }, pilih: tambahAnggotaE });
    } else E.pemilih.render();
    $('e-anggota-ket').textContent = e.anggota.length ? e.anggota.length + ' anggota ' + e.nama + '.' : 'Belum ada anggota ' + e.nama + '.';
    $('e-anggota-daftar').innerHTML = e.anggota.map((a) => '<li data-nis="' + esc(a.nis) + '"><span><span class="nm">' + esc(a.nama) + '</span><span class="kl">' + esc(a.kelas) + ', NIS ' + esc(a.nis) + '</span></span>' +
      '<button type="button" class="tautan" data-aksi="keluar">Keluarkan</button></li>').join('');
  }
  async function tambahAnggotaE(s) {
    const nama = E.aktif;
    try {
      const d = await api('ekskul.anggota', { ekskul: nama, tambah: [s.nis] });
      const e = E.data.ekskul.filter((x) => x.nama === nama)[0]; if (e) e.anggota = d.anggota;
      if (E.aktif === nama) renderEkskul();
      toast(d.tambah ? s.nama + ' masuk anggota ' + nama + '.' : s.nama + ' sudah anggota ' + nama + '.', 'hadir');
    } catch (er) { toast(er.message, 'galat', 5000); }
  }
  async function klikAnggotaE(ev) {
    const b = ev.target.closest('button[data-aksi]'); if (!b) return;
    const li = b.closest('li'), nis = li.dataset.nis, nama = E.aktif;
    if (b.dataset.aksi === 'keluar') { b.dataset.aksi = 'keluar-ya'; b.textContent = 'Yakin keluarkan?'; b.classList.add('merah'); return; }
    b.disabled = true; b.textContent = 'Mengeluarkan…';
    try {
      const d = await api('ekskul.anggota', { ekskul: nama, hapus: [nis] });
      const e = E.data.ekskul.filter((x) => x.nama === nama)[0]; if (e) e.anggota = d.anggota;
      if (E.aktif === nama) renderEkskul();
      toast('Anggota dikeluarkan. Absensinya yang lalu tetap ada di rekap.', 'hadir', 4000);
    } catch (er) { b.disabled = false; b.textContent = 'Keluarkan'; b.dataset.aksi = 'keluar'; toast(er.message, 'galat', 5000); }
  }

  /* =================================================================
   *  MASA PEMBINAAN & SKORSING (v1.5)
   *  Tim Tatib menetapkan mulai dan jumlah hari; jadwal mengikuti hari
   *  sekolah dan otomatis mundur bila siswa izin/sakit/pulang sakit atau
   *  ada hari daring. Orang tua menyetujui di kertas, fotonya diunggah.
   * ================================================================= */
  const PR = { data: null, filter: 'aktif', buka: '', bentuk: null, kal: null, pasang: false, form: null, rinci: {}, timerPratinjau: null };
  const NAMA_BULAN_PENDEK = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const NAMA_HARI_PENDEK = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const keDate = (ymd) => { const p = String(ymd || '').split('-').map(Number); return p.length === 3 ? new Date(p[0], p[1] - 1, p[2]) : null; };
  function tglManis(ymd, panjang) {
    const d = keDate(ymd); if (!d) return '-';
    return (panjang ? NAMA_HARI_PENDEK[d.getDay()] + ', ' : '') + d.getDate() + ' ' + NAMA_BULAN_PENDEK[d.getMonth()] + (panjang && d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : '');
  }
  const LABEL_HARI = { terlaksana: 'Terlaksana', 'hari ini': 'Hari ini', rencana: 'Rencana', tertunda: 'Tidak dihitung', libur: 'Libur', daring: 'Daring', bolong: 'Bolong', 'belum dicatat': 'Belum dicatat' };
  const kelasTahap = (t) => ({ 'Berjalan': 'berjalan', 'Belum mulai': 'belum', 'Tuntas': 'tuntas', 'Selesai': 'selesai', 'Dibatalkan': 'batal' }[t] || 'berjalan');

  function pasangProgram() {
    if (PR.pasang) return;
    PR.pasang = true;
    $('prg-baru').innerHTML = ikon('tambah') + 'Tetapkan masa pembinaan';
    $('prg-baru').addEventListener('click', () => bukaFormProgram({}));
    $('prg-segmen').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-filter]'); if (!b) return;
      PR.filter = b.dataset.filter; renderProgram();
    });
    $('prg-daftar').addEventListener('click', klikProgram);
    $('prg-daftar').addEventListener('change', unggahPersetujuan);
    $('prg-kal-form').addEventListener('submit', simpanKalender);
    $('prg-kal-daftar').addEventListener('click', hapusKalender);
    $('prg-bentuk-form').addEventListener('submit', tambahBentuk);
    // Form penetapan
    $('pf-batal').addEventListener('click', tutupFormProgram);
    $('pf-simpan').addEventListener('click', simpanProgram);
    $('pf-jenis').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-jenis]'); if (!b) return;
      PR.form.jenis = b.dataset.jenis; renderJenisForm();
    });
    $('pf-cepat').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-hari]'); if (!b) return;
      $('pf-hari').value = b.dataset.hari; jadwalPratinjau();
    });
    ['pf-mulai', 'pf-hari'].forEach((id) => $(id).addEventListener('input', jadwalPratinjau));
    $('pf-bentuk').addEventListener('change', () => { PR.form.galat = ''; $('pf-pesan').textContent = ''; });
  }

  async function muatProgram(diam) {
    pasangProgram();
    if (!PR.data && !diam) $('prg-daftar').innerHTML = '<li class="memuat">Memuat masa pembinaan…</li>';
    try {
      const [d, k, b] = await Promise.all([api('program.daftar'), api('program.kalender'), PR.bentuk ? Promise.resolve(PR.bentuk) : api('program.bentuk')]);
      PR.data = d; PR.kal = k; PR.bentuk = b;
      renderProgram(); renderKalender(); renderBentuk();
    } catch (e) {
      if (!PR.data) $('prg-daftar').innerHTML = '<li class="kosong">' + esc(e.message) + '</li>';
    }
  }

  function renderProgram() {
    const d = PR.data; if (!d) return;
    $('prg-baru').hidden = !d.bolehAtur;
    $('prg-pantau').hidden = !!d.bolehAtur;
    const aktif = (p) => ['Berjalan', 'Belum mulai', 'Tuntas'].indexOf(p.tahap) > -1;
    const daftar = d.program.filter((p) => (PR.filter === 'aktif' ? aktif(p) : !aktif(p)));
    const nAktif = d.program.filter(aktif).length;
    document.querySelectorAll('#prg-segmen button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === PR.filter)));
    $('prg-n-aktif').textContent = nAktif ? String(nAktif) : '';
    $('prg-n-aktif').hidden = !nAktif;
    $('prg-ket').textContent = PR.filter === 'aktif'
      ? (nAktif ? 'Hari yang tidak dihitung (izin, sakit, pulang sakit, libur, daring) dan hari bolong otomatis menggeser tanggal selesai. Kehadiran harian dicatat pendamping di menu Restorasi.' : '')
      : 'Masa pembinaan yang sudah selesai atau dibatalkan dalam 45 hari terakhir.';
    if (!daftar.length) {
      $('prg-daftar').innerHTML = '<li class="kosong">' + (PR.filter === 'aktif'
        ? (d.bolehAtur ? 'Belum ada masa pembinaan berjalan. Tetapkan dari tombol di atas, dari Kotak Masuk, atau dari riwayat murid.' : 'Belum ada masa pembinaan berjalan untuk murid Anda.')
        : 'Belum ada masa pembinaan yang selesai.') + '</li>';
      return;
    }
    $('prg-daftar').innerHTML = daftar.map(kartuProgram).join('');
    daftar.forEach((p) => { muatFoto(p.nis); });
    if (PR.buka) { const el = $('prg-daftar').querySelector('[data-id="' + PR.buka + '"]'); if (el) muatRinciProgram(PR.buka, el); }
  }

  function kartuProgram(p) {
    const persen = Math.min(100, Math.round(p.terlaksana / p.jumlah * 100));
    const terbuka = PR.buka === p.id;
    let h = '<li class="prg ' + kelasTahap(p.tahap) + '" data-id="' + esc(p.id) + '">' +
      '<button type="button" class="prg-kepala" data-aksi="buka" aria-expanded="' + terbuka + '">' + fotoHtml(p) +
      '<span class="prg-identitas"><span class="nm">' + esc(p.nama) + '</span><span class="kl">' + esc(p.kelas) + ' · ' + esc(p.jenis) + '</span></span>' +
      '<span class="prg-tahap">' + esc(p.tahap) + '</span></button>' +
      '<div class="prg-badan"><p class="prg-bentuk">' + p.bentuk.map(esc).join('<br>') + '</p>' +
      '<div class="prg-meter" role="img" aria-label="' + p.terlaksana + ' dari ' + p.jumlah + ' hari terlaksana"><span style="width:' + persen + '%"></span></div>' +
      '<dl class="prg-fakta"><div><dt>Terlaksana</dt><dd><b>' + p.terlaksana + '</b> / ' + p.jumlah + ' hari</dd></div>' +
      '<div><dt>' + (p.tahap === 'Selesai' || p.tahap === 'Dibatalkan' ? 'Rencana selesai' : 'Perkiraan selesai') + '</dt><dd>' + esc(tglManis(p.selesai, true)) + '</dd></div>' +
      (p.tertunda ? '<div class="tunda"><dt>Berhalangan</dt><dd>+' + p.tertunda + ' hari</dd></div>' : '') +
      (p.bolong ? '<div class="bolong"><dt>Bolong</dt><dd>' + p.bolong + ' hari, +' + p.bolong + '</dd></div>' : '') +
      '<div class="' + (p.setuju ? 'setuju' : 'belum-setuju') + '"><dt>Orang tua</dt><dd>' + (p.setuju ? 'Sudah tanda tangan' : 'Belum tanda tangan') + '</dd></div></dl>' +
      (p.hariIni && p.tahap === 'Berjalan' ? '<p class="prg-hariini">Hari ini: ' + esc(LABEL_HARI[p.hariIni] || p.hariIni) + '</p>' : '') +
      (p.tahap === 'Tuntas' && p.status === 'Berjalan' ? '<p class="prg-hariini">Lengkap, menunggu validasi Tim Tata Tertib.</p>' : '') +
      (p.validasi ? '<p class="prg-hariini selesai">Divalidasi ' + esc(p.validasi.nama) + ', ' + esc(p.validasi.tanggal) + '</p>' : '') +
      '</div><div class="prg-rinci" ' + (terbuka ? '' : 'hidden') + '></div></li>';
    return h;
  }

  async function muatRinciProgram(id, li) {
    const el = li.querySelector('.prg-rinci');
    el.hidden = false;
    li.querySelector('.prg-kepala').setAttribute('aria-expanded', 'true');
    const p = PR.data.program.filter((x) => x.id === id)[0];
    if (!PR.rinci[id]) el.innerHTML = '<p class="memuat">Memuat jadwal…</p>';
    else el.innerHTML = rinciProgramHtml(PR.rinci[id]);
    try {
      const d = await api('program.siswa', { nis: p.nis });
      d.program.forEach((x) => { PR.rinci[x.id] = Object.assign(x, { bolehAtur: d.bolehAtur, bolehUnggah: d.bolehUnggah }); });
      if (PR.buka === id && PR.rinci[id]) el.innerHTML = rinciProgramHtml(PR.rinci[id]);
    } catch (e) { el.innerHTML = '<p class="pesan-galat">' + esc(e.message) + '</p>'; }
  }

  function kalenderHariHtml(hari) {
    return '<ol class="kal-hari">' + hari.map((x) => '<li class="kh-' + x.status.replace(' ', '-') + '" title="' + esc(LABEL_HARI[x.status] + (x.ket ? ': ' + x.ket : '')) + '">' +
      '<span class="kh-tgl"><small>' + esc(String(x.hari).slice(0, 3)) + '</small>' + esc(keDate(x.tgl).getDate()) + '</span>' +
      '<span class="kh-ket">' + (x.ke ? 'Hari ke-' + x.ke : esc(LABEL_HARI[x.status])) + (x.ket && x.status !== 'rencana' ? '<small>' + esc(x.ket) + '</small>' : '') + '</span></li>').join('') + '</ol>';
  }

  function rinciProgramHtml(p) {
    let h = '';
    if (p.pelanggaran) h += '<p class="meta">Karena: ' + esc(p.pelanggaran) + '</p>';
    if (p.catatan) h += '<p class="meta">Catatan: ' + esc(p.catatan) + '</p>';
    h += '<p class="meta">Mulai ' + esc(tglManis(p.mulai, true)) + ', ' + p.jumlah + ' hari sekolah. Ditetapkan ' + esc(namaPendek(p.penetap)) + '.</p>';
    h += kalenderHariHtml(p.hari || []);
    h += '<div class="prg-legenda"><span class="kh-terlaksana">Terlaksana</span><span class="kh-hari-ini">Hari ini</span><span class="kh-rencana">Rencana</span><span class="kh-tertunda">Tidak dihitung</span>' +
      (p.pakaiSesi ? '<span class="kh-bolong">Bolong</span><span class="kh-belum-dicatat">Belum dicatat</span>' : '') + '<span class="kh-libur">Libur/daring</span></div>';
    h += '<div class="aksi-riwayat">';
    h += '<button type="button" class="tombol tombol-garis" data-aksi="pdf">' + ikon('surat') + 'Surat persetujuan ortu (PDF)</button>';
    if (p.pakaiSesi) h += '<button type="button" class="tombol tombol-garis" data-aksi="kartu">' + ikon('surat') + 'Kartu Kendali (PDF)</button>';
    if (p.bolehUnggah && p.status !== 'Dibatalkan') {
      h += '<label class="tombol ' + (p.setuju ? 'tombol-garis' : 'tombol-utama') + ' tombol-foto">' + ikon('kamera') + (p.setuju ? 'Ganti foto lembar bertanda tangan' : 'Unggah foto lembar bertanda tangan') +
        '<input type="file" class="input-foto" accept="image/*" capture="environment" data-unggah="' + esc(p.id) + '"></label>';
    }
    h += '</div><div class="prg-pdf"></div>';
    if (p.bolehAtur && p.status !== 'Dibatalkan') {
      h += '<details class="prg-ubah"><summary>Ubah jadwal atau status</summary>' +
        '<div class="dua-kolom"><div><label class="label">Mulai</label><input type="date" class="isian" data-ubah="mulai" value="' + esc(p.mulai) + '"></div>' +
        '<div><label class="label">Jumlah hari sekolah</label><input type="number" class="isian" min="1" max="60" data-ubah="hari" value="' + p.jumlah + '"></div></div>' +
        '<label class="label">Alasan perubahan</label><input type="text" class="isian" maxlength="200" data-ubah="alasan" placeholder="Contoh: kesepakatan dengan orang tua">' +
        '<div class="aksi-riwayat"><button type="button" class="tombol tombol-utama" data-aksi="simpan-ubah">Simpan perubahan</button>' +
        (p.status === 'Berjalan' ? '<button type="button" class="tombol tombol-garis" data-aksi="selesai">' + (p.tahap === 'Tuntas' ? 'Validasi selesai' : 'Selesaikan lebih awal') + '</button>' : '<button type="button" class="tombol tombol-garis" data-aksi="lanjut">Buka lagi</button>') +
        '<button type="button" class="tautan merah" data-aksi="batal">Batalkan masa pembinaan</button></div></details>';
    }
    if ((p.riwayatUbah || []).length) h += '<details class="prg-log"><summary>Riwayat perubahan</summary><ul>' + p.riwayatUbah.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></details>';
    return h;
  }

  async function klikProgram(e) {
    const a = e.target.closest('[data-aksi]'); if (!a) return;
    const li = a.closest('.prg'); if (!li) return;
    const id = li.dataset.id;
    const aksi = a.dataset.aksi;
    if (aksi === 'buka') {
      if (PR.buka === id) { PR.buka = ''; li.querySelector('.prg-rinci').hidden = true; a.setAttribute('aria-expanded', 'false'); return; }
      const lama = PR.buka && $('prg-daftar').querySelector('[data-id="' + PR.buka + '"]');
      if (lama) { lama.querySelector('.prg-rinci').hidden = true; lama.querySelector('.prg-kepala').setAttribute('aria-expanded', 'false'); }
      PR.buka = id; muatRinciProgram(id, li); return;
    }
    if (aksi === 'pdf' || aksi === 'kartu') {
      a.disabled = true; const teks = a.innerHTML; a.textContent = 'Menyusun PDF…';
      try {
        const d = await api(aksi === 'kartu' ? 'program.kartuKendali' : 'program.pdf', { id: id });
        li.querySelector('.prg-pdf').innerHTML = tautanPdf(aksi === 'kartu' ? (d.draf ? 'Kartu Kendali (draf)' : 'Kartu Kendali siap dicetak') : 'Surat persetujuan siap dicetak', pdfDariBase64(d));
      }
      catch (er) { toast(er.message, 'galat', 5000); }
      a.disabled = false; a.innerHTML = teks; return;
    }
    const rinci = li.querySelector('.prg-rinci');
    const nilai = (k) => { const x = rinci.querySelector('[data-ubah="' + k + '"]'); return x ? x.value.trim() : ''; };
    let kirim = null;
    if (aksi === 'simpan-ubah') kirim = { id: id, mulai: nilai('mulai'), jumlahHari: nilai('hari'), alasan: nilai('alasan') };
    if (aksi === 'selesai') kirim = { id: id, ubah: 'selesai', alasan: nilai('alasan') };
    if (aksi === 'lanjut') kirim = { id: id, ubah: 'lanjut', alasan: nilai('alasan') };
    if (aksi === 'batal') {
      if (a.dataset.yakin !== '1') { a.dataset.yakin = '1'; a.textContent = 'Ketuk lagi untuk membatalkan'; if (!nilai('alasan')) { rinci.querySelector('[data-ubah="alasan"]').focus(); toast('Tulis alasan pembatalan dulu.', 'galat'); } return; }
      kirim = { id: id, ubah: 'batal', alasan: nilai('alasan') };
    }
    if (!kirim) return;
    a.disabled = true;
    try {
      const d = await api('program.ubah', kirim);
      gantiProgram(d.program);
      toast(aksi === 'simpan-ubah' ? 'Jadwal diperbarui. Selesai ' + tglManis(d.program.selesai, true) + '.' : 'Status: ' + d.program.tahap + '.' + (d.ketPotongan ? ' ' + d.ketPotongan : ''), 'hadir', 5000);
    } catch (er) { a.disabled = false; toast(er.message, 'galat', 5000); }
  }

  function gantiProgram(p) {
    if (!PR.data) return;
    const lama = PR.rinci[p.id] || {};
    PR.rinci[p.id] = Object.assign(p, { bolehAtur: lama.bolehAtur !== undefined ? lama.bolehAtur : PR.data.bolehAtur, bolehUnggah: lama.bolehUnggah !== undefined ? lama.bolehUnggah : false });
    const i = PR.data.program.findIndex((x) => x.id === p.id);
    if (i > -1) PR.data.program[i] = p; else PR.data.program.unshift(p);
    renderProgram();
  }

  async function unggahPersetujuan(e) {
    const inp = e.target.closest('input[data-unggah]'); if (!inp) return;
    const f = inp.files && inp.files[0]; inp.value = '';
    if (!f) return;
    toast('Mengunggah foto lembar persetujuan…', '', 10000);
    try {
      const data = await kompresFoto(f, 1800, 850000);
      const d = await api('program.unggahTtd', { id: inp.dataset.unggah, foto: data });
      gantiProgram(d.program);
      toast('Foto persetujuan tersimpan. Status orang tua: sudah tanda tangan.', 'hadir', 4500);
    } catch (er) { toast(er.message, 'galat', 6000); }
  }

  /* ---------- Form penetapan ---------- */
  /** Hari ini, atau Senin bila hari ini Sabtu/Minggu. */
  function hariSekolahBerikut() {
    const k = new Date(hariIni() + 'T00:00:00');
    if (k.getDay() === 6) k.setDate(k.getDate() + 2); else if (k.getDay() === 0) k.setDate(k.getDate() + 1);
    return k.getFullYear() + '-' + String(k.getMonth() + 1).padStart(2, '0') + '-' + String(k.getDate()).padStart(2, '0');
  }

  async function bukaFormProgram(opsi) {
    pasangProgram();
    PR.form = { nis: opsi.nis || '', refKasus: opsi.refKasus || '', pelanggaran: opsi.pelanggaran || '', jenis: 'Pembinaan', kunci: uuid(), menyimpan: false };
    $('pf-pesan').textContent = '';
    $('pf-catatan').value = '';
    $('pf-lain').value = '';
    $('pf-mulai').value = hariSekolahBerikut();
    $('pf-mulai').min = hariIni(-30);
    $('pf-hari').value = 3;
    $('pf-kasus').hidden = !PR.form.pelanggaran;
    $('pf-kasus').textContent = PR.form.pelanggaran ? 'Rujukan kasus: ' + PR.form.pelanggaran : '';
    $('pf-simpan').disabled = false; $('pf-simpan').textContent = 'Tetapkan';
    renderJenisForm();
    renderSiswaForm();
    $('pf-bentuk').innerHTML = '<p class="memuat">Memuat pilihan…</p>';
    $('modal-prg').hidden = false;
    try {
      if (!PR.bentuk) PR.bentuk = await api('program.bentuk');
      $('pf-bentuk').innerHTML = PR.bentuk.bentuk.map((b, i) => '<label class="opsi-bentuk"><input type="checkbox" value="' + esc(b.bentuk) + '"' + '>' +
        '<span><strong>' + esc(b.bentuk) + '</strong>' + (b.ket || b.cocok ? '<small>' + esc([b.cocok, b.ket].filter(Boolean).join(' · ')) + '</small>' : '') +
        (b.oleh && b.oleh !== 'Contoh awal aplikasi' ? '<small class="oleh">Rekomendasi ' + esc(namaPendek(b.oleh)) + (b.peran ? ' (' + esc(b.peran) + ')' : '') + '</small>' : '') + '</span></label>').join('');
    } catch (e) { $('pf-bentuk').innerHTML = '<p class="pesan-galat">' + esc(e.message) + '</p>'; }
    jadwalPratinjau();
  }
  function renderJenisForm() {
    document.querySelectorAll('#pf-jenis button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.jenis === PR.form.jenis)));
    $('pf-judul').textContent = 'Tetapkan masa ' + PR.form.jenis.toLowerCase();
  }
  function renderSiswaForm() {
    const s = PR.form.nis ? S.siswa.get(PR.form.nis) : null;
    const wadah = $('pf-siswa');
    if (s) {
      wadah.innerHTML = kartuSiswaHtml(s, PR.form.refKasus ? '' : 'ganti-siswa-prg');
      muatFoto(s.nis);
      const g = wadah.querySelector('[data-aksi="ganti-siswa-prg"]');
      if (g) g.addEventListener('click', () => { PR.form.nis = ''; renderSiswaForm(); });
    } else {
      pemilihSiswa(wadah, { id: 'pf', label: 'Murid', pilih: (x) => { PR.form.nis = x.nis; renderSiswaForm(); jadwalPratinjau(); } });
    }
  }
  function jadwalPratinjau() {
    clearTimeout(PR.timerPratinjau);
    $('pf-pratinjau').innerHTML = '<p class="memuat">Menghitung jadwal…</p>';
    PR.timerPratinjau = setTimeout(pratinjauProgram, 450);
  }
  async function pratinjauProgram() {
    const mulai = $('pf-mulai').value, n = Number($('pf-hari').value);
    if (!mulai || !n || n < 1 || n > 60) { $('pf-pratinjau').innerHTML = '<p class="keterangan">Isi tanggal mulai dan jumlah hari (1–60).</p>'; return; }
    try {
      const d = await api('program.kalender', { mulai: mulai, jumlahHari: n, nis: PR.form.nis });
      const p = d.pratinjau;
      $('pf-pratinjau').innerHTML = '<p class="pf-selesai">Selesai <strong>' + esc(tglManis(p.selesai, true)) + '</strong>' +
        (p.libur ? '<span>' + p.libur + ' hari libur/daring dilewati</span>' : '') + (p.tertunda ? '<span>' + p.tertunda + ' hari izin/sakit tidak dihitung</span>' : '') + '</p>' + kalenderHariHtml(p.hari);
    } catch (e) { $('pf-pratinjau').innerHTML = '<p class="pesan-galat">' + esc(e.message) + '</p>'; }
  }
  function tutupFormProgram() { $('modal-prg').hidden = true; clearTimeout(PR.timerPratinjau); }
  async function simpanProgram() {
    const f = PR.form; if (!f || f.menyimpan) return;
    const bentuk = Array.from($('pf-bentuk').querySelectorAll('input:checked')).map((x) => x.value);
    const lain = $('pf-lain').value.trim();
    if (lain) bentuk.push(lain);
    const pesan = !f.nis ? 'Pilih muridnya dulu.' : !bentuk.length ? 'Pilih minimal satu bentuk pembinaan.' : !$('pf-mulai').value ? 'Isi tanggal mulai.' : '';
    if (pesan) { $('pf-pesan').textContent = pesan; return; }
    f.menyimpan = true; $('pf-simpan').disabled = true; $('pf-simpan').textContent = 'Menyimpan…';
    try {
      const d = await api('program.simpan', { nis: f.nis, jenis: f.jenis, bentuk: bentuk, mulai: $('pf-mulai').value, jumlahHari: Number($('pf-hari').value),
        refKasus: f.refKasus, pelanggaran: f.pelanggaran, catatan: $('pf-catatan').value.trim(), kunci: f.kunci });
      tutupFormProgram();
      PR.buka = d.program.id;
      if (S.tab !== 'pembinaan') buka('pembinaan'); else { PR.filter = 'aktif'; gantiProgram(d.program); }
      toast('Masa ' + f.jenis.toLowerCase() + ' ditetapkan, selesai ' + tglManis(d.program.selesai, true) + '. Cetak surat persetujuan untuk orang tua.', 'hadir', 6000);
    } catch (e) {
      $('pf-pesan').textContent = e.message;
      $('pf-simpan').disabled = false; $('pf-simpan').textContent = 'Tetapkan';
    } finally { f.menyimpan = false; }
  }

  /* ---------- Kalender sekolah & pilihan bentuk ---------- */
  function renderKalender() {
    const k = PR.kal; if (!k) return;
    $('prg-kal-form').hidden = !k.bolehUbah;
    const kini = hariIni();
    const daftar = k.daftar.filter((x) => x.tgl >= hariIni(-14));
    $('prg-kal-daftar').innerHTML = daftar.length ? daftar.map((x) => '<li class="' + (x.jenis === 'Daring' ? 'daring' : 'libur') + (x.tgl < kini ? ' lewat' : '') + '">' +
      '<span class="kal-tgl">' + esc(tglManis(x.tgl, true)) + '</span><span class="kal-jenis">' + esc(x.jenis) + '</span><span class="kal-ket">' + esc(x.ket) + '</span>' +
      (k.bolehUbah ? '<button type="button" class="tautan merah" data-hapus="' + esc(x.tgl) + '">Hapus</button>' : '') + '</li>').join('')
      : '<li class="kosong">Belum ada hari libur atau daring yang dicatat.</li>';
  }
  async function simpanKalender(e) {
    e.preventDefault();
    const tanggal = $('kal-tgl').value, jenis = $('kal-jenis').value, ket = $('kal-ket').value.trim();
    if (!tanggal) { $('kal-tgl').focus(); return; }
    const b = e.target.querySelector('button[type="submit"]'); b.disabled = true;
    try {
      PR.kal = await api('program.kalender', { tambah: { tanggal: tanggal, jenis: jenis, ket: ket } });
      $('kal-ket').value = '';
      renderKalender();
      toast(jenis + ' ' + tglManis(tanggal, true) + ' dicatat. Jadwal pembinaan yang terkena ikut bergeser.', 'hadir', 4500);
      PR.rinci = {}; muatProgram(true);
    } catch (er) { toast(er.message, 'galat', 5000); }
    b.disabled = false;
  }
  async function hapusKalender(e) {
    const b = e.target.closest('button[data-hapus]'); if (!b) return;
    if (b.dataset.yakin !== '1') { b.dataset.yakin = '1'; b.textContent = 'Yakin hapus?'; return; }
    b.disabled = true;
    try { PR.kal = await api('program.kalender', { hapus: b.dataset.hapus }); renderKalender(); PR.rinci = {}; muatProgram(true); }
    catch (er) { b.disabled = false; toast(er.message, 'galat', 5000); }
  }
  function renderBentuk() {
    const b = PR.bentuk; if (!b) return;
    $('prg-bentuk-form').hidden = !b.bolehTambah;
    $('prg-bentuk-daftar').innerHTML = b.bentuk.map((x) => '<li><strong>' + esc(x.bentuk) + '</strong>' +
      (x.cocok || x.ket ? '<span class="meta">' + esc([x.cocok, x.ket].filter(Boolean).join(' · ')) + '</span>' : '') +
      (x.oleh && x.oleh !== 'Contoh awal aplikasi' ? '<span class="meta oleh">Rekomendasi ' + esc(namaPendek(x.oleh)) + (x.peran ? ' (' + esc(x.peran) + ')' : '') + '</span>' : '') + '</li>').join('');
  }
  async function tambahBentuk(e) {
    e.preventDefault();
    const bentuk = $('bt-nama').value.trim();
    if (bentuk.length < 5) { $('bt-nama').focus(); toast('Tulis nama bentuk pembinaan minimal 5 huruf.', 'galat'); return; }
    const b = e.target.querySelector('button[type="submit"]'); b.disabled = true;
    try {
      const d = await api('program.tambahBentuk', { bentuk: bentuk, ket: $('bt-ket').value.trim(), cocok: $('bt-cocok').value.trim() });
      PR.bentuk.bentuk = d.bentuk; renderBentuk();
      $('bt-nama').value = ''; $('bt-ket').value = ''; $('bt-cocok').value = '';
      toast('Rekomendasi ditambahkan ke pilihan bentuk pembinaan.', 'hadir');
    } catch (er) { toast(er.message, 'galat', 5000); }
    b.disabled = false;
  }

  /** Riwayat siswa: ringkasan masa pembinaan. */
  function programRiwayatHtml(d) {
    const prg = d.program || [];
    let h = '<h3 class="sub-judul">Masa pembinaan dan skorsing (' + prg.length + ')</h3>';
    h += prg.length ? '<ul class="baris-ringkas">' + prg.map((p) => '<li><strong>' + esc(p.jenis) + ': ' + esc(p.tahap) + '</strong>, ' + p.terlaksana + ' dari ' + p.jumlah + ' hari' +
      (p.tertunda ? ' <span class="tag">+' + p.tertunda + ' diperpanjang</span>' : '') +
      '<span class="meta">' + esc(p.bentuk.join('; ')) + '</span><span class="meta">' + esc(tglManis(p.mulai, true)) + ' sampai ' + esc(tglManis(p.selesai, true)) +
      ', orang tua ' + (p.setuju ? 'sudah tanda tangan' : 'belum tanda tangan') + '. <a class="tautan" href="#pembinaan" data-aksi="lihat-prg" data-id="' + esc(p.id) + '">Lihat jadwal</a></span></li>').join('') + '</ul>'
      : '<p class="kosong">Belum ada masa pembinaan.</p>';
    return h;
  }

  /* =================================================================
   *  EKSKUL: pembina & pelatih yang hadir, foto kegiatan, lampiran
   * ================================================================= */
  const ES = { sesi: null, foto: new Map(), menyimpan: false, timer: null };
  function renderSesiE() {
    const e = eAktif(); if (!e) return;
    const s = ES.sesi || { pembinaHadir: [], pelatihHadir: [], foto: [], catatan: '' };
    const saya = String(S.guru.email || '').toLowerCase();
    const pembina = e.pembina || [];
    const hadirP = ES.sesi ? s.pembinaHadir : [saya];
    $('es-pembina').innerHTML = pembina.length ? pembina.map((g) => '<label class="centang-kecil"><input type="checkbox" value="' + esc(g.email) + '"' + (hadirP.indexOf(g.email) > -1 ? ' checked' : '') + '>' +
      '<span>' + esc(namaPendek(g.nama)) + (g.email === saya ? ' <small>(Anda)</small>' : '') + '</span></label>').join('') : '<p class="keterangan">Belum ada pembina terdaftar.</p>';
    const sudahTtd = s.ttdPelatih || [];
    $('es-pelatih').innerHTML = (e.pelatih || []).length ? e.pelatih.map((n) => {
      const hadir = s.pelatihHadir.indexOf(n) > -1, ttd = sudahTtd.indexOf(n) > -1;
      return '<div class="pelatih-baris"><label class="centang-kecil"><input type="checkbox" value="' + esc(n) + '"' + (hadir ? ' checked' : '') + '><span>' + esc(n) + '</span></label>' +
        (hadir ? '<span class="pelatih-ttd">' + (ttd ? '<span class="tag-ttd">Sudah tanda tangan</span><button type="button" class="tautan" data-ttdp="' + esc(n) + '">Ulangi</button>'
          : '<button type="button" class="tautan" data-ttdp="' + esc(n) + '">Tanda tangan</button>') + '</span>' : '') + '</div>';
    }).join('')
      : '<p class="keterangan">Belum ada nama pelatih. Ketuk Atur nama pelatih untuk menambahkannya.</p>';
    $('es-catatan').value = s.catatan || '';
    $('es-foto').innerHTML = s.foto.map((id) => '<figure data-id="' + esc(id) + '">' + (ES.foto.get(id) ? '<img alt="Foto kegiatan" src="' + ES.foto.get(id) + '">' : '<span class="ganti">Memuat…</span>') +
      '<button type="button" class="tautan merah" data-hapus-foto="' + esc(id) + '">Hapus</button></figure>').join('');
    $('es-foto-label').textContent = s.foto.length >= 6 ? 'Maksimal 6 foto' : s.foto.length ? 'Tambah foto' : 'Ambil foto kegiatan';
    $('es-foto-input').disabled = s.foto.length >= 6;
    $('es-status').textContent = ES.sesi ? 'Tersimpan pukul ' + (s.waktu || '-') + '.' : 'Belum disimpan untuk tanggal ini.';
    const wajib = $('es-wajib');
    if (wajib) {
      wajib.hidden = s.foto.length > 0;
      wajib.textContent = 'Wajib: ambil minimal 1 foto bersama pelatih pada pertemuan ini. Pertemuan tanpa foto ditandai di daftar hadir bulanan.';
    }
    const perlu = s.foto.filter((id) => !ES.foto.has(id));
    if (perlu.length) {
      api('ekskul.foto', { ekskul: E.aktif, ids: perlu }).then((d) => {
        Object.keys(d.foto).forEach((id) => { if (d.foto[id].data) ES.foto.set(id, d.foto[id].data); });
        perlu.forEach((id) => { const f = $('es-foto').querySelector('figure[data-id="' + id + '"]'); if (f && ES.foto.get(id)) f.querySelector('.ganti').outerHTML = '<img alt="Foto kegiatan" src="' + ES.foto.get(id) + '">'; });
      }).catch(() => {});
    }
  }
  async function simpanSesiE(tambahan) {
    if (ES.menyimpan) return;
    ES.menyimpan = true;
    $('es-simpan').disabled = true; $('es-status').textContent = 'Menyimpan…';
    try {
      const d = await api('ekskul.sesi', Object.assign({ ekskul: E.aktif, tanggal: E.tanggal,
        pembinaHadir: Array.from($('es-pembina').querySelectorAll('input:checked')).map((x) => x.value),
        pelatihHadir: Array.from($('es-pelatih').querySelectorAll('input:checked')).map((x) => x.value),
        catatan: $('es-catatan').value }, tambahan || {}));
      ES.sesi = d.sesi;
      if (E.tanggal === E.data.hariIni) eAktif().sesi = d.sesi;
      renderSesiE();
      if (d.fotoDitolak) toast(d.fotoDitolak + ' foto tidak tersimpan (maksimal 6 foto per pertemuan).', 'galat', 5000);
      else toast('Pertemuan tersimpan.', 'hadir');
    } catch (er) { $('es-status').textContent = 'Belum tersimpan: ' + er.message; toast(er.message, 'galat', 5000); }
    finally { ES.menyimpan = false; $('es-simpan').disabled = false; }
  }
  /* Tanda tangan pelatih di layar, satu per pertemuan */
  const TP = { nama: '', pad: null };
  function bukaTtdPelatih(nama) {
    TP.nama = nama;
    $('ttdp-judul').textContent = 'Tanda tangan ' + nama;
    $('ttdp-ket').textContent = 'Pelatih ' + E.aktif + ', pertemuan ' + tglManis(E.tanggal, true) + '. Tanda tangan ini tercetak di daftar hadir bulanan.';
    $('ttdp-pesan').textContent = '';
    $('modal-ttdp').hidden = false;
    if (!TP.pad) TP.pad = padTtd($('ttdp-kanvas'));
    requestAnimationFrame(() => TP.pad.ukur());
  }
  function tutupTtdPelatih() { $('modal-ttdp').hidden = true; TP.nama = ''; }
  async function simpanTtdPelatih() {
    if (TP.pad.kosong()) { $('ttdp-pesan').textContent = 'Minta pelatih menandatangani kotak di atas dulu.'; return; }
    const nama = TP.nama, png = TP.pad.png();
    $('ttdp-simpan').disabled = true;
    try {
      const t = {}; t[nama] = png;
      await simpanSesiE({ ttdPelatih: t });
      tutupTtdPelatih();
    } finally { $('ttdp-simpan').disabled = false; }
  }
  /* Daftar nama pelatih, diisi pembina */
  const PL = { daftar: [] };
  function renderPelatihE() {
    $('pl-daftar').innerHTML = PL.daftar.length ? PL.daftar.map((n, i) => '<li><span>' + esc(n) + '</span><button type="button" class="tautan merah" data-hapus-pl="' + i + '">Hapus</button></li>').join('')
      : '<li class="kosong">Belum ada pelatih.</li>';
  }
  function bukaPelatihE() {
    const e = eAktif(); if (!e) return;
    PL.daftar = (e.pelatih || []).slice();
    $('pl-judul').textContent = 'Nama pelatih ' + e.nama;
    $('pl-baru').value = ''; $('pl-pesan').textContent = '';
    renderPelatihE();
    $('modal-pelatih').hidden = false;
    $('pl-baru').focus();
  }
  function tambahPelatihE() {
    const n = $('pl-baru').value.replace(/[,;=|]/g, ' ').replace(/\s+/g, ' ').trim();
    if (n.length < 3) { $('pl-pesan').textContent = 'Tulis nama pelatih minimal 3 huruf.'; return; }
    if (PL.daftar.some((x) => x.toLowerCase() === n.toLowerCase())) { $('pl-pesan').textContent = n + ' sudah ada di daftar.'; return; }
    PL.daftar.push(n); $('pl-baru').value = ''; $('pl-pesan').textContent = ''; renderPelatihE(); $('pl-baru').focus();
  }
  async function simpanPelatihE() {
    if ($('pl-baru').value.trim()) tambahPelatihE();
    $('pl-simpan').disabled = true; $('pl-pesan').textContent = '';
    try {
      const d = await api('ekskul.pelatih', { ekskul: E.aktif, pelatih: PL.daftar });
      const e = eAktif(); if (e) e.pelatih = d.pelatih;
      $('modal-pelatih').hidden = true;
      renderSesiE();
      toast('Daftar pelatih tersimpan.', 'hadir');
    } catch (er) { $('pl-pesan').textContent = er.message; }
    finally { $('pl-simpan').disabled = false; }
  }
  function pasangSesiE() {
    $('es-simpan').addEventListener('click', () => simpanSesiE());
    $('es-pelatih').addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-ttdp]'); if (!b) return;
      bukaTtdPelatih(b.dataset.ttdp);
    });
    $('es-atur-pelatih').addEventListener('click', bukaPelatihE);
    $('ttdp-ulang').addEventListener('click', () => TP.pad && TP.pad.bersih());
    $('ttdp-batal').addEventListener('click', tutupTtdPelatih);
    $('ttdp-simpan').addEventListener('click', simpanTtdPelatih);
    $('pl-tambah').addEventListener('click', tambahPelatihE);
    $('pl-baru').addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); tambahPelatihE(); } });
    $('pl-daftar').addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-hapus-pl]'); if (!b) return;
      PL.daftar.splice(Number(b.dataset.hapusPl), 1); renderPelatihE();
    });
    $('pl-batal').addEventListener('click', () => { $('modal-pelatih').hidden = true; });
    $('pl-simpan').addEventListener('click', simpanPelatihE);
    $('es-foto-input').addEventListener('change', async (ev) => {
      const files = Array.from(ev.target.files || []).slice(0, 3); ev.target.value = '';
      if (!files.length) return;
      $('es-status').textContent = 'Mengunggah ' + files.length + ' foto…';
      try {
        const foto = [], beda = [];
        for (const f of files) {
          const r = await fotoBerstempel(f, E.aktif);
          foto.push(r.data);
          if (r.tgl !== E.tanggal) beda.push(r.tgl);
        }
        await simpanSesiE({ foto: foto });
        if (beda.length) toast('Perhatian: ' + beda.length + ' foto diambil tanggal ' + beda.map((t) => tglManis(t, true)).join(', ') +
          ', bukan tanggal latihan ini. Tanggal asli tercetak di foto. Hapus bila bukan foto pertemuan ini.', 'galat', 9000);
      } catch (er) { toast(er.message, 'galat', 5000); }
    });
    $('es-foto').addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-hapus-foto]'); if (!b) return;
      if (b.dataset.yakin !== '1') { b.dataset.yakin = '1'; b.textContent = 'Yakin?'; return; }
      simpanSesiE({ hapusFoto: [b.dataset.hapusFoto] });
    });
    $('e-rekap-isi').addEventListener('click', async (ev) => {
      const b = ev.target.closest('button[data-aksi="lampiran"]'); if (!b) return;
      b.disabled = true; b.textContent = 'Menyusun lampiran…';
      try {
        const d = await api('ekskul.lampiran', { ekskul: E.aktif, bulan: $('e-bulan').value || E.data.hariIni.slice(0, 7) });
        $('e-lampiran').innerHTML = tautanPdf('Lampiran kehadiran ' + d.pertemuan + ' pertemuan siap', pdfDariBase64(d));
      } catch (er) { toast(er.message, 'galat', 5000); }
      b.disabled = false; b.textContent = 'Buat ulang lampiran PDF';
    });
  }
  function rekapSesiHtml(d) {
    if (!d.sesi || !d.sesi.length) return '';
    let h = '<h3 class="sub-judul">Pembina dan pelatih per pertemuan</h3><ul class="baris-ringkas">' + d.sesi.map((s) =>
      '<li><strong>' + esc(tglManis(s.tgl, true)) + '</strong><span class="meta">Pembina: ' + esc(s.pembina.map(namaPendek).join(', ') || '-') +
      '. Pelatih: ' + esc(s.pelatih.map((n) => n + ((s.ttd || []).indexOf(n) > -1 ? ' (TTD)' : '')).join(', ') || '-') + '. ' + (s.materi ? 'Materi: ' + esc(s.materi) + '. ' : '') + s.foto + ' foto.</span></li>').join('') + '</ul>';
    h += '<div class="aksi-riwayat"><button type="button" class="tombol tombol-garis" data-aksi="lampiran">' + ikon('surat') + (d.lampiran ? 'Buat ulang lampiran PDF' : 'Buat lampiran PDF') + '</button></div>';
    h += '<div id="e-lampiran">' + (d.lampiran && d.lampiran.url ? '<div class="surat-siap">Lampiran tersimpan ' + esc(d.lampiran.dibuat) + ': <a href="' + esc(d.lampiran.url) + '" target="_blank" rel="noopener">Lihat di Drive</a></div>' : '') + '</div>';
    h += '<p class="keterangan">Lampiran bulan lalu dibuat otomatis setiap tanggal 1 pukul 06.00.</p>';
    return h;
  }

  /* ---------------- Mulai ---------------- */
  function pasangKejadian() {
    pasangRuang();
    $('tombol-menu').innerHTML = ikon('menu');
    $('tombol-lapor-besar').innerHTML = ikon('lapor') + 'Lapor pelanggaran';
    $('tombol-menu').addEventListener('click', (e) => { e.stopPropagation(); ($('menu').hidden ? bukaMenu() : tutupMenu()); });
    $('menu-perbarui').addEventListener('click', async () => {
      tutupMenu();
      const sb = S.siap.beranda;
      S.siap = { beranda: sb }; B.data = null; DS.data = null; S.foto.clear(); FS.clear(); sesiTab.hapus('smkt_tatib_awal'); simpan.hapus('smkt_tatib_awal'); simpan.hapus('smkt_tatib_beranda');
      if (!E.antre.size) E.data = null;
      await muatAwal(false); toast('Data diperbarui.', 'hadir');
    });
    $('menu-ujiwa').addEventListener('click', async () => {
      tutupMenu(); toast('Mengirim WA uji…', '', 8000);
      try { const d = await api('tatib.ujiWA'); toast('WA uji terkirim ke ' + d.nomor + ' pukul ' + d.jam + '. Cek WhatsApp Anda.', 'hadir', 6000); }
      catch (e) { toast(e.message, 'galat', 7000); }
    });
    $('menu-keluar').addEventListener('click', keluar);
    $('menu-kios').addEventListener('click', bukaKios);
    $('kios-tutup').addEventListener('click', () => { $('lembar-kios').hidden = true; });
    $('lembar-kios').addEventListener('click', klikKios);
    $('sisi-akun').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-aksi]'); if (!b) return;
      ({ kios: bukaKios, ujiwa: () => $('menu-ujiwa').click(), perbarui: () => $('menu-perbarui').click(), keluar: keluar })[b.dataset.aksi]();
    });
    $('titip-batal').addEventListener('click', tutupTitip);
    $('titip-simpan').addEventListener('click', simpanTitip);
    $('titip-plg').addEventListener('change', infoNaikTitip);
    document.querySelectorAll('.ik-kamera').forEach((el) => { el.outerHTML = ikon('kamera'); });
    pasangPernyataan();
    $('foto-tutup').addEventListener('click', () => { $('modal-foto').hidden = true; });
    $('kor-batal').addEventListener('click', () => { $('modal-koreksi').hidden = true; });
    $('kor-simpan').addEventListener('click', simpanKoreksi);
    $('modal-foto').addEventListener('click', (e) => { if (e.target === $('modal-foto')) $('modal-foto').hidden = true; });
    $('scan-tutup').addEventListener('click', tutupScan);
    $('nav-bawah').addEventListener('click', (e) => { if (e.target.closest('#nav-lainnya')) $('lembar-lainnya').hidden = false; });
    $('lembar-lainnya').addEventListener('click', (e) => { if (e.target === $('lembar-lainnya')) $('lembar-lainnya').hidden = true; });
    window.addEventListener('hashchange', () => {
      if ($('layar-utama').hidden || !S.menu.length) return;
      const minta = (location.hash || '').replace('#', '');
      const m = MENU.filter((x) => x.id === minta)[0];
      if (m && !adaMenu(minta)) toast('Halaman ' + m.label + ' tidak ada di ruang kerja ini. Ganti ruang kerja lewat tombol di kanan atas.', '', 5000);
      buka(halamanDariHash());
    });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (!$('modal-scan').hidden) tutupScan(); else if (!$('modal-foto').hidden) $('modal-foto').hidden = true; else if (!$('modal-titip').hidden) tutupTitip(); else if (!$('modal-pbn').hidden) tutupPernyataan(); else if (!$('modal-prg').hidden) tutupFormProgram(); else if (!$('modal-akun').hidden) tutupFormAkun(); else if (!$('modal-ttdp').hidden) tutupTtdPelatih(); else if (!$('modal-pelatih').hidden) $('modal-pelatih').hidden = true; else if (!$('modal-koreksi').hidden) $('modal-koreksi').hidden = true; else if (!$('ruang-menu').hidden) $('ruang-menu').hidden = true;
      else if (!$('lembar-kios').hidden) $('lembar-kios').hidden = true; else if (!$('lembar-lainnya').hidden) $('lembar-lainnya').hidden = true; else if (!$('menu').hidden) tutupMenu();
    });
    document.addEventListener('click', (e) => { if (!$('menu').hidden && !e.target.closest('#menu') && !e.target.closest('#tombol-menu')) tutupMenu(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) tutupScan(); });
  }
  function mulai() {
    pasangKejadian();
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
    const sesi = simpan.get('smkt_sesi', null);
    S.ruang = String(simpan.get('smkt_ruang', '') || '');
    if (sesi && sesi.kedaluwarsa > Date.now() && sesi.sesi && sesi.sesi !== 'demo') { S.sesi = sesi.sesi; S.guru = sesi.guru; bukaUtama(); }
    else tampilLogin();
  }

  window.SMKT_tatib = { keadaan: S, C: C, PB: PB, PR: PR, ES: ES };
  mulai();
})();
