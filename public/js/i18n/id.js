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
      title: 'Tidak tampak indikasi gangguan',
      summary: 'Hasil ini berada dalam rentang yang umumnya ditemukan pada fungsi kognitif normal.',
      advice: [
        'Jika Anda atau keluarga tetap merasa ada perubahan, bicarakan dengan dokter. Kuis singkat bisa melewatkan perubahan yang sangat awal.',
        'Jaga faktor risiko yang dapat diubah: tekanan darah, gula darah, kolesterol LDL, pendengaran, penglihatan, aktivitas fisik, tidak merokok, dan tetap aktif secara sosial.',
      ],
    },
    {
      short: 'Perlu perhatian',
      title: 'Perlu perhatian',
      summary: 'Ada beberapa tanda perubahan kognitif ringan. Ini bisa sejalan dengan gangguan kognitif ringan, tetapi juga bisa disebabkan kelelahan, kurang tidur, stres, atau kondisi lain.',
      advice: [
        'Buat janji dengan dokter umum untuk pemeriksaan kognitif yang lebih lengkap.',
        'Minta dokter memeriksa penyebab yang dapat diobati, seperti depresi, gangguan tiroid, kekurangan vitamin B12, gangguan pendengaran, atau efek samping obat.',
        'Ulangi pemantauan dalam 6–12 bulan bila dokter belum menemukan masalah.',
      ],
    },
    {
      short: 'Indikasi gangguan',
      title: 'Indikasi gangguan kognitif',
      summary: 'Hasil menunjukkan beberapa kesulitan yang cukup jelas pada daya ingat atau fungsi berpikir lain.',
      advice: [
        'Segera periksakan ke dokter, sebaiknya dokter spesialis neurologi (Sp.N) atau klinik memori.',
        'Datanglah bersama anggota keluarga yang mengenal kesehariannya; keterangan mereka penting untuk diagnosis.',
        'Bawa daftar semua obat dan suplemen yang sedang dikonsumsi.',
      ],
    },
    {
      short: 'Indikasi berat',
      title: 'Indikasi gangguan kognitif berat',
      summary: 'Hasil menunjukkan kesulitan pada banyak fungsi berpikir. Ini perlu dievaluasi tenaga medis secepatnya.',
      advice: [
        'Segera periksakan ke dokter spesialis neurologi (Sp.N) atau psikiater geriatri.',
        'Pastikan ada pendamping untuk urusan keuangan, obat, dan keselamatan sehari-hari sampai ada hasil pemeriksaan.',
        'Jika perubahan terjadi mendadak (dalam hitungan jam atau hari), segera ke IGD: ini bisa tanda kondisi darurat seperti stroke atau delirium.',
      ],
    },
  ],

  ui: {
    next: 'Lanjut',
    skip: 'Lewati saja',
    warnBlank: 'Masih ada yang belum diisi. Isi dulu, atau ketuk “Lewati saja” jika tidak tahu.',
    empty: 'kosong',
    textLarger: 'Perbesar teks',
    textSpaced: 'Mode disleksia',
    readAloud: 'Bacakan',
    readStop: 'Berhenti membacakan',
    readNoVoice: 'Perangkat ini belum punya suara bahasa Indonesia. Pasang suara Indonesia di pengaturan perangkat, bagian teks ke ucapan (text-to-speech), lalu muat ulang halaman ini.',
    readOnlineConfirm: 'Suara bahasa Indonesia di peramban ini memakai internet. Teks soal akan dikirim ke penyedia suara peramban, misalnya Google. Jawaban dan hasil Anda tidak ikut dikirim. Lanjutkan?',
    readResultLocal: 'Hasil tidak dibacakan karena suara di peramban ini memakai internet, dan hasil Anda tidak boleh keluar dari perangkat.',
    readFailed: 'Teks gagal dibacakan. Periksa koneksi internet, lalu coba lagi.',
    aidsLabel: 'Bantuan tampilan',
    leaveConfirm: 'Keluar dari kuis? Semua jawaban akan hilang karena tidak disimpan.',
    back: 'Kembali',
    part1: (i, n) => `Bagian 1: pertanyaan ${i} dari ${n}`,
    part2Intro: 'Bagian 1 selesai, lanjut ke Bagian 2',
    part2Task: (i, n, sub, subN) => `Bagian 2: tugas ${i} dari ${n}${subN > 1 ? ` (soal ${sub} dari ${subN})` : ''}`,

    introTitle: 'Cek daya ingat dan fungsi berpikir',
    introLead: ['Sekitar 5 menit untuk melihat apakah ada tanda perubahan daya ingat yang perlu dibicarakan dengan dokter. Soalnya disusun dari ', 'penelitian yang dipublikasikan', '.'],
    introNotice: 'Ini bukan diagnosis. Hanya dokter yang dapat mendiagnosis Alzheimer atau demensia. Kelelahan, penglihatan, dan suasana hati dapat memengaruhi hasil.',
    introPart1: (n) => `${n} pertanyaan tentang perubahan sehari-hari. Boleh dijawab oleh keluarga.`,
    introPart2: (n) => `${n} soal ringan, misalnya mengingat kata. Dikerjakan sendiri oleh orang yang diperiksa.`,
    introPrivacy: 'Jawaban hanya diproses di perangkat ini dan tidak disimpan atau dikirim ke mana pun.',
    modeLegend: 'Kuis ini dikerjakan',
    modeSelf: 'Untuk diri saya sendiri',
    modeOther: 'Untuk anggota keluarga yang saya dampingi',
    consent: 'Saya memahami bahwa hasil kuis ini bukan diagnosis dan tidak menggantikan pemeriksaan dokter.',
    errMode: 'Pilih untuk siapa kuis ini dikerjakan.',
    errConsent: 'Centang pernyataan di atas untuk melanjutkan.',
    start: 'Mulai kuis',

    changeTitleSelf: 'Dibandingkan beberapa tahun lalu, apakah ini terjadi pada Anda?',
    changeTitleOther: 'Dibandingkan beberapa tahun lalu, apakah ini terjadi padanya?',
    changeHint: 'Jawab “Ya” hanya bila perubahan itu disebabkan masalah daya ingat atau berpikir, bukan masalah fisik seperti nyeri sendi atau gangguan penglihatan.',
    answerYes: 'Ya, ada perubahan',
    answerNo: 'Tidak ada perubahan',
    answerUnknown: 'Tidak tahu',

    tasksTitle: 'Soal ringan',
    tasksCarer: 'Serahkan perangkat kepada orang yang Anda dampingi. Mulai dari sini, ia yang mengerjakan. Anda boleh membacakan atau mengetikkan jawabannya, tetapi jangan membantu menjawab.',
    tasksRules: ['Jangan melihat jam, kalender, ponsel lain, atau catatan.', 'Tidak ada batas waktu. Kerjakan dengan tenang.', 'Jika tidak tahu jawabannya, kosongkan saja lalu lanjut.'],
    tasksReady: 'Saya siap',

    wordsTitle: 'Ingat tiga kata ini',
    wordsText: 'Ketuk setiap kartu, baca kata dengan suara keras, lalu ingat baik-baik. Anda akan diminta menyebutkannya lagi di akhir kuis.',
    cardClosed: (i) => `Ketuk untuk membuka kata ke-${i}`,
    errCards: 'Buka ketiga kartu terlebih dahulu',
    wordsDone: 'Sudah saya ingat',

    orientTitle: 'Tanggal hari ini',
    orientText: 'Jawab tanpa melihat jam, kalender, atau ponsel.',
    orientYear: 'Tahun berapa sekarang?',
    orientYearHint: 'Tulis 4 angka',
    orientMonth: 'Bulan apa sekarang?',
    orientWeekday: 'Hari apa sekarang?',
    timeTitle: 'Kira-kira pukul berapa sekarang?',
    timeText: 'Tebak saja tanpa melihat jam. Selisih sampai satu jam masih dianggap tepat.',
    timeHour: 'Jam',
    timePart: 'Waktu',

    serialTitle: (start) => `Kurangi ${start} dengan 7, lalu terus kurangi 7`,
    serialText: (start, n) => `Mulai dari ${start}. Kurangi 7 dan tulis hasilnya, lalu kurangi 7 lagi dari hasil itu, sampai ${n} kali. Ketik dengan tombol angka di bawah. Hitung di kepala, tanpa kalkulator atau kertas.`,
    serialLabel: (i) => `Hasil ke-${i}`,

    backwardTitle: (kind, from) => `Sebutkan nama ${kind === 'months' ? 'bulan' : 'hari'} mundur, mulai sebelum ${from}`,
    backwardText: (kind, from) => {
      const unit = kind === 'months' ? 'bulan' : 'hari';
      return `Mulailah dari ${unit} sebelum ${from}, lalu terus mundur. Ketuk nama ${unit} secara berurutan. Ketuk kotak yang terisi untuk menghapusnya.`;
    },
    backwardLabel: (kind, i) => `${kind === 'months' ? 'Bulan' : 'Hari'} ke-${i}`,

    padDelete: 'Hapus',
    padNext: 'Pindah',
    slotRemove: 'ketuk untuk menghapus',

    clockTitle: (time) => `Atur jarum jam ke pukul ${time}`,
    clockHint: 'Pilih jarum pendek (jam) atau jarum panjang (menit), lalu ketuk atau geser pada jam. Bisa juga dengan tombol putar di bawah jam.',
    hourHand: 'Jarum pendek',
    minuteHand: 'Jarum panjang',
    turnBack: 'Putar mundur',
    turnForward: 'Putar maju',
    clockAria: 'Jam analog yang jarumnya dapat diatur',
    clockStatus: (hour, nextHour, minute) => `Jarum pendek di ${nextHour ? `antara ${hour} dan ${nextHour}` : hour}, jarum panjang di menit ${minute}`,

    shopTitle: 'Berikan uang kembalian',
    shopLead: (item, price, paid) => `Seorang pembeli membeli ${item} seharga ${price} dan membayar dengan ${paid}.`,
    shopText: 'Anda kasirnya. Ketuk lembaran dan koin di bawah sampai jumlahnya sama dengan kembalian.',
    trayLabel: 'Uang yang akan diberikan',
    trayEmpty: 'Belum ada uang dipilih',
    trayFull: 'Terlalu banyak lembar. Ketuk uang di atas untuk mengembalikannya.',
    trayRemove: (amount) => `Kembalikan ${amount}`,
    total: (amount) => `Jumlah kembalian: ${amount}`,
    clear: 'Kosongkan',

    recallTitle: 'Tiga kata tadi',
    recallText: 'Tuliskan tiga kata yang Anda ingat di awal soal ringan. Urutannya tidak penting, dan salah ketik kecil tidak apa-apa.',
    recallLabel: (i) => `Kata ke-${i}`,
    showResult: 'Lihat hasil',

    resultTitle: (level, title) => `Tingkat ${level}: ${title}`,
    scaleAria: 'Skala tingkat 0 sampai 3',
    scaleHint: 'Ketuk sebuah tingkat untuk membaca artinya',
    levelPeek: (i, title) => `Arti tingkat ${i}: ${title}`,
    adviceTitle: 'Yang sebaiknya dilakukan',
    scoresTitle: 'Rincian skor',
    taskErrors: 'Kesalahan soal ringan, makin rendah makin baik',
    taskErrorsValue: (e, max) => `${e} dari ${max}`,
    changesTitle: 'Perubahan keseharian',
    changesValue: (c, n, unknown) => `${c} dari ${n} dijawab “Ya”${unknown ? `, ${unknown} “Tidak tahu”` : ''}`,
    unknownNote: 'Banyak pertanyaan dijawab “Tidak tahu”, jadi hasil ini kurang lengkap. Minta orang yang mengenal kesehariannya untuk ikut menjawab.',
    tableCaption: 'Kesalahan per fungsi kognitif',
    colDomain: 'Fungsi',
    colErrors: 'Kesalahan',
    colNote: 'Keterangan',
    statusGood: 'Baik',
    statusSome: 'Ada kesalahan',
    statusMany: 'Banyak kesalahan',
    keySummary: 'Lihat jawaban yang benar',
    keyWords: (w) => `Tiga kata: ${w}`,
    keySerial: (v) => `Hitung mundur: ${v}`,
    keyBackward: (kind, v) => `${kind === 'months' ? 'Bulan' : 'Hari'} mundur: ${v}`,
    keyClock: (v) => `Jam: ${v}`,
    keyShop: (v) => `Kembalian: ${v}`,
    keyJoin: ' dan ',
    keyOrientation: 'Orientasi waktu dinilai berdasarkan jam dan tanggal di perangkat ini.',
    resultNotice: ['Ini hasil skrining, bukan diagnosis. Ambang tingkat disusun dari batas skor yang dipublikasikan untuk instrumen sejenis dan belum divalidasi secara klinis untuk kuis ini. Lihat ', 'cara penilaian (tab baru)', '.'],
    print: 'Cetak hasil',
    restart: 'Mulai ulang',
    restartConfirm: 'Mulai ulang dengan soal baru? Hasil saat ini akan hilang karena tidak disimpan.',
  },
};
