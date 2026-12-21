// Copy and static data. Questionnaire items are original wording based on the
// symptom domains in the references listed on about.html; they are not a
// reproduction of any copyrighted instrument.

export const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

// Index matches Date#getDay(): 0 = Minggu.
export const WEEKDAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

// Concrete, everyday nouns of 2–3 syllables; none is a month or weekday name.
export const WORD_POOL = [
  'apel', 'kursi', 'sungai', 'payung', 'kucing', 'gunung', 'cermin', 'jendela',
  'sepatu', 'lampu', 'mawar', 'kereta', 'gelas', 'pisang', 'topi', 'gitar',
  'jagung', 'perahu', 'kunci', 'bantal', 'merpati', 'sendok', 'jeruk', 'pintu',
  'kelapa', 'sepeda', 'lemari', 'ember', 'kambing', 'pensil', 'bendera', 'jembatan',
  'mangga', 'karpet', 'gelang', 'kapal', 'kelinci', 'tikar', 'piring', 'sapu',
  'tomat', 'dompet', 'kompor', 'harimau', 'kerupuk', 'selimut', 'kendi', 'jarum',
];

// Things bought in the shopping task.
export const SHOP_GOODS = [
  'beras', 'minyak goreng', 'gula pasir', 'telur', 'sabun cuci', 'buah-buahan',
  'sayuran', 'obat batuk', 'roti', 'kopi', 'teh', 'ikan',
];

/**
 * Questionnaire bank: 6 symptom domains x 5 items. Each session asks one item per
 * domain, so every session covers the same domains with different wording.
 * Tokens: {S} = sentence subject, {nya} = possessive suffix (see personalize()).
 */
export const CHANGE_BANK = {
  memory: [
    '{S} lebih sering lupa janji atau acara yang sudah direncanakan.',
    '{S} menanyakan atau menceritakan hal yang sama berulang kali.',
    '{S} lebih sering lupa di mana menaruh barang sehari-hari, seperti kunci atau kacamata.',
    '{S} lebih sering lupa isi percakapan atau pesan yang baru saja diterima.',
    '{S} lebih sering lupa nama orang yang sudah cukup dikenal.',
  ],
  orientation: [
    '{S} mudah bingung soal hari, tanggal, atau bulan.',
    '{S} pernah bingung atau tersesat di tempat yang sudah dikenal.',
    '{S} pernah lupa sedang berada di mana atau bagaimana bisa sampai ke suatu tempat.',
    '{S} kesulitan memperkirakan berapa lama waktu sudah berlalu.',
    '{S} keliru menyebut waktu, misalnya mengira pagi padahal sudah sore.',
  ],
  judgment: [
    '{S} lebih sering membuat keputusan yang keliru, misalnya mudah tertipu penawaran atau penipuan.',
    '{S} berpakaian tidak sesuai cuaca atau acara.',
    '{S} kesulitan merencanakan hal yang dulu mudah, misalnya menyusun acara keluarga atau daftar belanja.',
    '{S} kesulitan memecahkan masalah sehari-hari, misalnya saat ada barang rusak atau rencana berubah.',
    '{S} kurang memperhatikan kebersihan diri atau penampilan dibanding dulu.',
  ],
  daily: [
    '{S} kesulitan mengurus uang, misalnya membayar tagihan atau menghitung kembalian.',
    '{S} kesulitan menyelesaikan pekerjaan rutin, misalnya memasak menu yang biasa dimasak.',
    '{S} kesulitan belajar memakai alat atau perangkat baru, misalnya ponsel atau remote.',
    '{S} lebih sering lupa minum obat atau meminumnya dengan dosis yang salah.',
    '{S} kesulitan mengikuti aturan permainan atau hobi yang dulu dikuasai, misalnya main kartu atau merajut.',
  ],
  language: [
    '{S} lebih sering kesulitan menemukan kata yang tepat saat berbicara.',
    '{S} sering berhenti di tengah kalimat karena lupa mau bicara apa.',
    '{S} kesulitan mengikuti percakapan, terutama jika ada beberapa orang.',
    '{S} menyebut benda dengan nama yang salah, misalnya menyebut jam tangan sebagai gelang.',
    '{S} kesulitan memahami bacaan atau berita yang dulu mudah dipahami.',
  ],
  behaviour: [
    '{S} kehilangan minat pada hobi atau kegiatan yang dulu disukai.',
    '{S} lebih sering menarik diri dari pertemuan keluarga, pengajian, arisan, atau kegiatan sosial lain.',
    'Suasana hati atau sifat{nya} berubah, misalnya jadi mudah curiga atau mudah marah.',
    '{S} lebih sering merasa cemas, takut, atau sedih tanpa sebab yang jelas.',
    '{S} lebih sering curiga orang lain mengambil atau menyembunyikan barang{nya}.',
  ],
};

/** Fill the subject tokens for the person answering ("self") or a carer ("other"). */
export function personalize(text, mode) {
  return mode === 'self'
    ? text.replaceAll('{S}', 'Saya').replaceAll('{nya}', ' saya')
    : text.replaceAll('{S}', 'Ia').replaceAll('{nya}', 'nya');
}

// Result rows. Optional tasks only appear when they were part of the session.
export const DOMAIN_LABELS = {
  orientation: 'Orientasi waktu',
  memory: 'Memori tertunda (mengingat kata)',
  serial: 'Atensi (hitung mundur 7)',
  months: 'Memori kerja (bulan mundur)',
  days: 'Memori kerja (hari mundur)',
  clock: 'Visuospasial (membaca jam)',
  shop: 'Fungsi eksekutif (uang kembalian)',
};

export const LEVELS = [
  {
    key: 'none',
    short: 'Tanpa indikasi',
    title: 'Tidak tampak indikasi gangguan',
    summary:
      'Hasil Anda berada dalam rentang yang umumnya ditemukan pada fungsi kognitif normal.',
    advice: [
      'Jika Anda atau keluarga tetap merasa ada perubahan, bicarakan dengan dokter. Kuis singkat bisa melewatkan perubahan yang sangat awal.',
      'Jaga faktor risiko yang dapat diubah: tekanan darah, gula darah, kolesterol LDL, pendengaran, penglihatan, aktivitas fisik, tidak merokok, dan tetap aktif secara sosial.',
    ],
  },
  {
    key: 'watch',
    short: 'Perlu perhatian',
    title: 'Perlu perhatian',
    summary:
      'Ada beberapa tanda perubahan kognitif ringan. Ini bisa sejalan dengan gangguan kognitif ringan, tetapi juga bisa disebabkan kelelahan, kurang tidur, stres, atau kondisi lain.',
    advice: [
      'Buat janji dengan dokter umum untuk pemeriksaan kognitif yang lebih lengkap.',
      'Minta dokter memeriksa penyebab yang dapat diobati, seperti depresi, gangguan tiroid, kekurangan vitamin B12, gangguan pendengaran, atau efek samping obat.',
      'Ulangi pemantauan dalam 6–12 bulan bila dokter belum menemukan masalah.',
    ],
  },
  {
    key: 'moderate',
    short: 'Indikasi gangguan',
    title: 'Indikasi gangguan kognitif',
    summary:
      'Hasil menunjukkan beberapa kesulitan yang cukup jelas pada daya ingat atau fungsi berpikir lain.',
    advice: [
      'Segera periksakan ke dokter, sebaiknya dokter spesialis neurologi (Sp.N) atau klinik memori.',
      'Bawa anggota keluarga yang mengenal keseharian Anda ke pemeriksaan; keterangan mereka penting untuk diagnosis.',
      'Bawa daftar semua obat dan suplemen yang sedang dikonsumsi.',
    ],
  },
  {
    key: 'severe',
    short: 'Indikasi berat',
    title: 'Indikasi gangguan kognitif berat',
    summary:
      'Hasil menunjukkan kesulitan pada banyak fungsi berpikir. Ini perlu dievaluasi tenaga medis secepatnya.',
    advice: [
      'Segera periksakan ke dokter spesialis neurologi (Sp.N) atau psikiater geriatri.',
      'Pastikan ada pendamping untuk urusan keuangan, obat, dan keselamatan sehari-hari sampai ada hasil pemeriksaan.',
      'Jika perubahan terjadi mendadak (dalam hitungan jam atau hari), segera ke IGD: ini bisa tanda kondisi darurat seperti stroke atau delirium.',
    ],
  },
];
