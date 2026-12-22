// Indonesian locale. Same shape as en.js (enforced by tests/unit/i18n.test.mjs).
// Questionnaire items are original wording based on the symptom domains in the
// references on the About page; they do not reproduce any copyrighted instrument.

export default {
  lang: 'id',
  numberLocale: 'id-ID',

  months: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'],
  // Index matches Date#getDay(): 0 = Minggu.
  weekdays: ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'],
  // Parts of the day for the time question; ids are read by guessHour() in scoring.js.
  dayParts: { morning: 'Pagi', afternoon: 'Siang', evening: 'Sore', night: 'Malam atau dini hari' },

  // Concrete, everyday nouns of 2–3 syllables; none is a month or weekday name.
  words: [
    'apel', 'kursi', 'sungai', 'payung', 'kucing', 'gunung', 'cermin', 'jendela',
    'sepatu', 'lampu', 'mawar', 'kereta', 'gelas', 'pisang', 'topi', 'gitar',
    'jagung', 'perahu', 'kunci', 'bantal', 'merpati', 'sendok', 'jeruk', 'pintu',
    'kelapa', 'sepeda', 'lemari', 'ember', 'kambing', 'pensil', 'bendera', 'jembatan',
    'mangga', 'karpet', 'gelang', 'kapal', 'kelinci', 'tikar', 'piring', 'sapu',
    'tomat', 'dompet', 'kompor', 'harimau', 'kerupuk', 'selimut', 'kendi', 'jarum',
  ],

  // Shopping task. Amounts are in minor units of the currency (rupiah has none).
  money: { currency: 'IDR', fractionDigits: 0, notes: [50000, 100000], step: 500, minPrice: 6000, pieces: [50000, 20000, 10000, 5000, 2000, 1000, 500] },
  goods: ['beras', 'minyak goreng', 'gula pasir', 'telur', 'sabun cuci', 'buah-buahan', 'sayuran', 'obat batuk', 'roti', 'kopi', 'teh', 'ikan'],

  // 6 symptom domains x 5 items. Tokens are filled by personalize() from `subjects`.
  changeBank: {
    memory: [
      '{S} lebih sering lupa janji atau acara yang sudah direncanakan',
      '{S} menanyakan atau menceritakan hal yang sama berulang kali',
      '{S} lebih sering lupa di mana menaruh barang sehari-hari, seperti kunci atau kacamata',
      '{S} lebih sering lupa isi percakapan atau pesan yang baru saja diterima',
      '{S} lebih sering lupa nama orang yang sudah cukup dikenal',
    ],
    orientation: [
      '{S} mudah bingung soal hari, tanggal, atau bulan',
      '{S} pernah bingung atau tersesat di tempat yang sudah dikenal',
      '{S} pernah lupa sedang berada di mana atau bagaimana bisa sampai ke suatu tempat',
      '{S} kesulitan memperkirakan berapa lama waktu sudah berlalu',
      '{S} keliru menyebut waktu, misalnya mengira pagi padahal sudah sore',
    ],
    judgment: [
      '{S} lebih sering membuat keputusan yang keliru, misalnya mudah tertipu penawaran atau penipuan',
      '{S} berpakaian tidak sesuai cuaca atau acara',
      '{S} kesulitan merencanakan hal yang dulu mudah, misalnya menyusun acara keluarga atau daftar belanja',
      '{S} kesulitan memecahkan masalah sehari-hari, misalnya saat ada barang rusak atau rencana berubah',
      '{S} kurang memperhatikan kebersihan diri atau penampilan dibanding dulu',
    ],
    daily: [
      '{S} kesulitan mengurus uang, misalnya membayar tagihan atau menghitung kembalian',
      '{S} kesulitan menyelesaikan pekerjaan rutin, misalnya memasak menu yang biasa dimasak',
      '{S} kesulitan belajar memakai alat atau perangkat baru, misalnya ponsel atau remote',
      '{S} lebih sering lupa minum obat atau meminumnya dengan dosis yang salah',
      '{S} kesulitan mengikuti aturan permainan atau hobi yang dulu dikuasai, misalnya main kartu atau merajut',
    ],
    language: [
      '{S} lebih sering kesulitan menemukan kata yang tepat saat berbicara',
      '{S} sering berhenti di tengah kalimat karena lupa mau bicara apa',
      '{S} kesulitan mengikuti percakapan, terutama jika ada beberapa orang',
      '{S} menyebut benda dengan nama yang salah, misalnya menyebut jam tangan sebagai gelang',
      '{S} kesulitan memahami bacaan atau berita yang dulu mudah dipahami',
    ],
    behaviour: [
      '{S} kehilangan minat pada hobi atau kegiatan yang dulu disukai',
      '{S} lebih sering menarik diri dari pertemuan keluarga, pengajian, arisan, atau kegiatan sosial lain',
      'Suasana hati atau sifat{nya} berubah, misalnya jadi mudah curiga atau mudah marah',
      '{S} lebih sering merasa cemas, takut, atau sedih tanpa sebab yang jelas',
      '{S} lebih sering curiga orang lain mengambil atau menyembunyikan barang{nya}',
    ],
  },
  subjects: {
    self: { '{S}': 'Saya', '{nya}': ' saya' },
    other: { '{S}': 'Ia', '{nya}': 'nya' },
  },

  domains: {
    orientation: 'Orientasi waktu',
    memory: 'Memori tertunda (mengingat kata)',
    serial: 'Atensi (hitung mundur 7)',
    months: 'Memori kerja (bulan mundur)',
    days: 'Memori kerja (hari mundur)',
    clock: 'Visuospasial (mengatur jam)',
    shop: 'Fungsi eksekutif (uang kembalian)',
  },

  levels: [
    {
      short: 'Tanpa indikasi',
      title: 'Tidak ada indikasi gangguan kognitif',
      summary: 'Skor kesalahan 0–4 dari 24 di Bagian 2 dan 0–1 jawaban “Ya” di Bagian 1. Hasil ini tidak memastikan bahwa gangguan tidak ada.',
      advice: [
        'Jika Anda atau keluarga tetap merasa ada perubahan, bicarakan dengan dokter. Kuis singkat bisa melewatkan perubahan yang sangat awal.',
        'Kurangi risiko: jaga tekanan darah, gula darah, kolesterol LDL, pendengaran, dan penglihatan. Tetap aktif bergerak dan bersosialisasi, dan jangan merokok.',
      ],
    },
    {
      short: 'Perlu perhatian',
      title: 'Indikasi ringan, perlu perhatian',
      summary: 'Skor kesalahan 5–8 dari 24 di Bagian 2, atau 2–3 jawaban “Ya” di Bagian 1. Penyebabnya bisa gangguan kognitif ringan, kelelahan, kurang tidur, stres, atau kondisi lain.',
      advice: [
        'Buat janji dengan dokter umum untuk pemeriksaan kognitif lengkap.',
        'Minta dokter memeriksa penyebab yang dapat diobati, seperti depresi, gangguan tiroid, kekurangan vitamin B12, gangguan pendengaran, atau efek samping obat.',
        'Periksa lagi dalam 6–12 bulan jika dokter tidak menemukan masalah.',
      ],
    },
    {
      short: 'Indikasi gangguan',
      title: 'Indikasi gangguan kognitif',
      summary: 'Skor kesalahan 9–13 dari 24 di Bagian 2, atau 4–6 jawaban “Ya” di Bagian 1. Perlu diperiksa dokter.',
      advice: [
        'Segera periksakan ke dokter, sebaiknya dokter spesialis neurologi (Sp.N) atau klinik memori.',
        'Datang bersama keluarga yang mengenal kesehariannya. Keterangan mereka penting untuk diagnosis.',
        'Bawa daftar semua obat dan suplemen.',
      ],
    },
    {
      short: 'Indikasi berat',
      title: 'Indikasi gangguan kognitif berat',
      summary: 'Skor kesalahan 14–24 dari 24 di Bagian 2. Perlu diperiksa dokter secepatnya.',
      advice: [
        'Segera periksakan ke dokter spesialis neurologi (Sp.N) atau psikiater geriatri.',
        'Pastikan ada pendamping untuk urusan keuangan, obat, dan keselamatan sehari-hari sampai ada hasil pemeriksaan.',
        'Jika perubahan terjadi mendadak (dalam hitungan jam atau hari), segera ke IGD. Ini bisa tanda stroke atau delirium.',
      ],
    },
  ],

  ui: {
    next: 'Lanjut',
    skip: 'Lewati saja',
    warnBlank: 'Ada yang belum diisi. Isi dulu, atau ketuk “Lewati saja”.',
    empty: 'kosong',
    textLarger: 'Perbesar teks',
    textSpaced: 'Mode disleksia',
    readAloud: 'Bacakan',
    readStop: 'Berhenti membacakan',
    readNoVoice: 'Perangkat ini belum punya suara Indonesia. Pasang di pengaturan teks ke ucapan (text-to-speech), lalu muat ulang halaman.',
    readOnlineConfirm: 'Suara Indonesia di peramban ini memakai internet. Teks soal dikirim ke penyedia suara, misalnya Google. Jawaban dan hasil tidak dikirim. Lanjutkan?',
    readResultLocal: 'Hasil tidak dibacakan karena suara di peramban ini memakai internet.',
    readFailed: 'Gagal membacakan. Periksa internet, lalu coba lagi.',
    aidsLabel: 'Bantuan tampilan',
    leaveConfirm: 'Keluar dari kuis? Semua jawaban akan hilang.',
    back: 'Kembali',
    part1: (i, n) => `Bagian 1: pertanyaan ${i} dari ${n}`,
    part2Intro: 'Bagian 1 selesai, lanjut ke Bagian 2',
    part2Task: (i, n, sub, subN) => `Bagian 2: tugas ${i} dari ${n}${subN > 1 ? ` (layar ${sub} dari ${subN})` : ''}`,

    introTitle: 'Cek daya ingat dan fungsi berpikir',
    introLead: ['Dalam sekitar 5 menit, lihat apakah ada tanda gangguan daya ingat atau berpikir yang perlu diperiksa dokter. Soal disusun berdasarkan ', 'penelitian yang dipublikasikan', '.'],
    introNotice: 'Hanya dokter yang dapat mendiagnosis Alzheimer atau demensia. Kelelahan, penglihatan, dan suasana hati dapat memengaruhi hasil.',
    introPart1: (n) => `${n} pertanyaan tentang perubahan sehari-hari. Boleh dijawab keluarga.`,
    introPart2: (n) => `${n} tugas singkat. Harus dikerjakan sendiri oleh orang yang diperiksa.`,
    modeLegend: 'Kuis ini dikerjakan',
    modeSelf: 'Untuk diri saya sendiri',
    modeOther: 'Untuk anggota keluarga yang saya dampingi',
    consent: 'Saya paham hasil kuis ini bukan diagnosis dan tidak menggantikan pemeriksaan dokter.',
    errMode: 'Pilih untuk siapa kuis ini dikerjakan.',
    errConsent: 'Centang pernyataan di atas.',
    start: 'Mulai kuis',

    changeTitleSelf: 'Dibandingkan beberapa tahun lalu, apakah ini terjadi pada Anda?',
    changeTitleOther: 'Dibandingkan beberapa tahun lalu, apakah ini terjadi padanya?',
    changeHint: 'Jawab “Ya” hanya jika penyebabnya masalah ingatan atau berpikir, bukan masalah fisik seperti nyeri sendi.',
    answerYes: 'Ya, ada perubahan',
    answerNo: 'Tidak ada perubahan',
    answerUnknown: 'Tidak tahu',

    tasksTitle: 'Tugas singkat',
    tasksCarer: 'Serahkan perangkat kepada orang yang Anda dampingi. Anda boleh membacakan soal dan mengetikkan jawabannya, tetapi jangan membantu menjawab.',
    tasksRules: ['Jangan melihat jam, kalender, ponsel lain, atau catatan.', 'Tidak ada batas waktu.', 'Jika tidak tahu, kosongkan lalu lanjut.'],
    tasksReady: 'Saya siap',

    wordsTitle: 'Ingat tiga kata ini',
    wordsText: 'Ketuk setiap kartu dan baca katanya dengan suara keras. Kata-kata ini ditanyakan lagi di akhir kuis.',
    cardClosed: (i) => `Ketuk untuk membuka kata ke-${i}`,
    errCards: 'Buka ketiga kartu dulu',
    wordsDone: 'Sudah saya ingat',

    orientTitle: 'Tanggal hari ini',
    orientText: 'Jawab tanpa melihat jam, kalender, atau ponsel.',
    orientYear: 'Tahun berapa sekarang?',
    orientYearHint: 'Tulis 4 angka',
    orientMonth: 'Bulan apa sekarang?',
    orientWeekday: 'Hari apa sekarang?',
    timeTitle: 'Kira-kira pukul berapa sekarang?',
    timeText: 'Tebak tanpa melihat jam. Selisih sampai 60 menit dianggap tepat.',
    timeHour: 'Jam',
    timePart: 'Waktu',

    serialTitle: (start) => `Kurangi ${start} dengan 7, lalu terus kurangi 7`,
    serialText: (start, n) => `Hitung ${start} dikurangi 7, lalu kurangi 7 lagi dari hasilnya, sampai ${n} kali. Hitung di kepala, tanpa kalkulator atau kertas.`,
    serialLabel: (i) => `Hasil ke-${i}`,

    backwardTitle: (kind, from) => `Sebutkan nama ${kind === 'months' ? 'bulan' : 'hari'} mundur, mulai sebelum ${from}`,
    backwardText: (kind, from) => {
      const unit = kind === 'months' ? 'bulan' : 'hari';
      return `Ketuk nama ${unit} secara berurutan. Ketuk kotak yang terisi untuk menghapusnya.`;
    },
    backwardLabel: (kind, i) => `${kind === 'months' ? 'Bulan' : 'Hari'} ke-${i}`,

    padDelete: 'Hapus',
    padNext: 'Pindah',
    slotRemove: 'ketuk untuk menghapus',

    clockTitle: (time) => `Atur jarum jam ke pukul ${time}`,
    clockHint: 'Pilih jarum, lalu ketuk atau geser pada jam. Bisa juga dengan tombol putar.',
    hourHand: 'Jarum pendek',
    minuteHand: 'Jarum panjang',
    turnBack: 'Putar mundur',
    turnForward: 'Putar maju',
    clockAria: 'Jam analog yang jarumnya dapat diatur',
    clockStatus: (hour, nextHour, minute) => `Jarum pendek di ${nextHour ? `antara ${hour} dan ${nextHour}` : hour}, jarum panjang di menit ${minute}`,

    shopTitle: 'Berikan uang kembalian',
    shopLead: (item, price, paid) => `Seorang pembeli membeli ${item} seharga ${price} dan membayar dengan ${paid}.`,
    shopText: 'Anda kasirnya. Ketuk uang di bawah sampai jumlahnya sama dengan kembalian.',
    trayLabel: 'Uang yang akan diberikan',
    trayEmpty: 'Belum ada uang dipilih',
    trayFull: 'Terlalu banyak lembar. Ketuk uang di atas untuk mengembalikan.',
    trayRemove: (amount) => `Kembalikan ${amount}`,
    total: (amount) => `Jumlah kembalian: ${amount}`,
    clear: 'Kosongkan',

    recallTitle: 'Tiga kata tadi',
    recallText: 'Tulis tiga kata dari kartu di awal Bagian 2. Urutan bebas, salah ketik satu huruf tidak apa-apa.',
    recallLabel: (i) => `Kata ke-${i}`,
    showResult: 'Lihat hasil',

    resultTitle: (level, title) => `Tingkat ${level}: ${title}`,
    scaleAria: 'Skala tingkat 0 sampai 3',
    scaleHint: 'Ketuk tingkat untuk membaca artinya',
    levelPeek: (i, title) => `Arti tingkat ${i}: ${title}`,
    adviceTitle: 'Yang sebaiknya dilakukan',
    scoresTitle: 'Rincian skor',
    taskErrors: 'Skor kesalahan Bagian 2 (0 = tanpa kesalahan)',
    taskErrorsValue: (e, max) => `${e} dari ${max}`,
    changesTitle: 'Perubahan keseharian (Bagian 1)',
    changesValue: (c, n, unknown) => `${c} dari ${n} dijawab “Ya”${unknown ? `, ${unknown} “Tidak tahu”` : ''}`,
    unknownNote: 'Setengah atau lebih pertanyaan Bagian 1 dijawab “Tidak tahu”. Jawaban itu tidak dihitung, jadi tingkat bisa lebih rendah dari seharusnya. Minta orang yang mengenal kesehariannya ikut menjawab.',
    tableCaption: 'Skor kesalahan per tugas',
    colDomain: 'Fungsi',
    colErrors: 'Skor kesalahan',
    colNote: 'Keterangan',
    statusGood: 'Tanpa kesalahan',
    statusSome: 'Sebagian salah',
    statusMany: 'Semua salah',
    keySummary: 'Lihat jawaban yang benar',
    keyWords: (w) => `Tiga kata: ${w}`,
    keySerial: (v) => `Hitung mundur: ${v}`,
    keyBackward: (kind, v) => `${kind === 'months' ? 'Bulan' : 'Hari'} mundur: ${v}`,
    keyClock: (v) => `Jam: ${v}`,
    keyShop: (v) => `Kembalian: ${v}`,
    keyJoin: ' dan ',
    keyOrientation: 'Tanggal dan jam dinilai dari perangkat ini.',
    resultNotice: ['Ini hasil skrining, bukan diagnosis. Batas tingkat diadaptasi dari AD8 dan 6CIT, dan belum divalidasi secara klinis untuk kuis ini. Lihat ', 'cara penilaian (tab baru)', '.'],
    print: 'Cetak hasil',
    restart: 'Mulai ulang',
    restartConfirm: 'Mulai ulang dengan soal baru? Hasil ini akan hilang.',
  },
};
