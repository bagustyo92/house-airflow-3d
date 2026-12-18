export const CAMERA_PRESETS = {
  overview: {
    id: 'overview',
    label: 'Tampak 3D',
    position: [11.2, 9.4, 12.6],
    target: [0.0, 4.1, -0.4],
  },
  bedroomHotspot: {
    id: 'bedroomHotspot',
    label: 'Kamar Depan & Atap',
    position: [-7.4, 8.2, 7.6],
    target: [-1.4, 5.8, 1.0],
  },
  floor2Pocket: {
    id: 'floor2Pocket',
    label: 'Lt 2 & Drop Ceiling',
    position: [6.8, 6.2, 6.8],
    target: [0.2, 5.2, -0.4],
  },
  sideXray: {
    id: 'sideXray',
    label: 'Potongan Samping',
    position: [14.8, 5.6, -0.3],
    target: [0.0, 4.6, -0.6],
  },
};

export const SUN_TIMES = {
  morning: {
    id: 'morning',
    label: 'Pagi',
    timeLabel: '08:00 - 10:30',
    direction: [-11, 10, 4],
    color: 0xffdf9e,
    intensity: 1.25,
    heatNote: 'Matahari dari Timur (sisi kamar tidur). Dinding Lt 2 yang lebih tinggi dari rumah tetangga 1 lantai mulai menyerap panas, dan atap genteng metal bagian depan cepat memanas.',
  },
  midday: {
    id: 'midday',
    label: 'Siang',
    timeLabel: '11:30 - 14:00',
    direction: [2.5, 16, -2.5],
    color: 0xfff3d6,
    intensity: 1.65,
    heatNote: 'Matahari tepat di atas. Genteng metal tipis bagian depan tanpa insulasi langsung memanggang ruang kosong di atas plafon gypsum, terutama tepat di atas Kamar Tidur Depan Lt 2.',
  },
  afternoon: {
    id: 'afternoon',
    label: 'Sore',
    timeLabel: '14:30 - 17:30',
    direction: [12.5, 7.5, -4.5],
    color: 0xffa657,
    intensity: 1.45,
    heatNote: 'Matahari condong ke Barat (lahan kosong) dan Selatan (pekarangan belakang). Tembok Barat dan belakang terpapar langsung tanpa halangan, lalu menyimpan panas hingga menjelang malam.',
  },
};

export const SCENARIOS = [
  {
    id: 'current',
    index: 0,
    shortLabel: 'Masalah',
    title: 'Kondisi Sekarang: Panas Terjebak',
    statusTag: 'Sirkulasi Buntu',
    summary: 'Udara panas tidak berputar karena rumah hanya punya bukaan di sisi depan (Utara) tanpa jalan keluar di belakang atau atap. Kamar depan Lt 2 menjadi titik terpanas karena dipanggang atap genteng metal tanpa insulasi di atas plafon gypsum.',
    pointsTitle: 'Kenapa hawa panas menetap sampai malam',
    points: [
      {
        heading: 'Atap genteng metal tipis tanpa insulasi',
        detail: 'Bagian depan memakai lembaran metal langsung di atas plafon gypsum tanpa aluminium foil. Saat siang sampai sore, ruang atap berubah menjadi rongga panas yang memancarkan radiasi turun ke Kamar Depan Lt 2.',
      },
      {
        heading: 'Efek botol tertutup (single-sided air cushion)',
        detail: 'Semua bukaan hanya menghadap Utara (depan). Sisi belakang tertutup rapat sehingga angin dari pintu sliding balkon hanya berputar dangkal di dekat jemuran dan tidak mampu mendorong panas keluar.',
      },
      {
        heading: 'Kantong panas di atas kusen sliding (drop ceiling)',
        detail: 'Plafon ruang keluarga lebih tinggi daripada kusen atas pintu sliding. Udara panas yang naik dari tangga belakang dan kamar terjebak di lapisan plafon tanpa celah buang.',
      },
      {
        heading: 'Paparan matahari Barat dan belakang (thermal lag)',
        detail: 'Sisi kiri hadap rumah (Barat) adalah lahan kosong dan sisi belakang terbuka ke pekarangan tetangga. Dinding menyerap panas sepanjang siang sampai sore lalu melepaskannya pelan hingga malam saat AC mati.',
      },
      {
        heading: 'Suplai udara dingin dari Lt 1 hampir nol',
        detail: 'Pintu utama bawah jarang dibuka karena aktivitas terpusat di Lt 2. Dua boven jungkit di atas pintu carport terlalu kecil dan menghadap kolong kanopi mobil yang hangat.',
      },
    ],
    tradeoff: 'Selama tidak ada jalur keluar (outlet) dan penghalang panas di atap depan, membuka pintu sliding balkon saja tidak cukup menguras hawa panas di kamar depan.',
    cameraPreset: 'overview',
  },
  {
    id: 'level1',
    index: 1,
    shortLabel: 'Lv 1: Kipas',
    title: 'Solusi Lv 1: Tanpa Bobok (Kipas Push-Pull)',
    statusTag: 'Minim Biaya',
    summary: 'Memecah kantong udara buntu secara paksa memakai dua arah kipas yang terkoordinasi, sambil memanfaatkan perbedaan suhu sore dan malam hari.',
    pointsTitle: 'Cara kerja di ruang buntu',
    points: [
      {
        heading: 'Kipas pendorong di pintu Kamar Depan',
        detail: 'Posisikan kipas angin menghadap keluar dari dalam Kamar Depan ke arah Ruang Keluarga agar lapisan udara panas di kamar terdorong keluar, bukan hanya diputar di tempat.',
      },
      {
        heading: 'Kipas pembuang di bagian atas pintu sliding',
        detail: 'Arahkan kipas kedua agak mendongak keluar melalui bukaan atas pintu sliding balkon. Ini menciptakan tekanan negatif di dalam Lt 2 sehingga udara panas di kantong drop ceiling ikut tersedot keluar.',
      },
      {
        heading: 'Buka jalur tarik udara (inlet)',
        detail: 'Buka jendela depan Kamar Depan dan biarkan boven Lt 1 terbuka. Saat sore menjelang malam (ketika udara luar mulai lebih sejuk daripada tembok dalam), alur masuk-keluar ini menguras sisa panas lebih cepat.',
      },
      {
        heading: 'Kurangi penghalang di balkon',
        detail: 'Geser jemuran baju ke sisi pinggir balkon saat jam pembuangan panas agar aliran keluar dari pintu sliding tidak memantul balik ke dalam.',
      },
    ],
    tradeoff: 'Cocok sebagai langkah cepat tanpa renovasi, tetapi panas radiasi dari genteng metal saat siang terik tetap masuk ke plafon gypsum sehingga AC atau kipas masih bekerja keras.',
    cameraPreset: 'floor2Pocket',
  },
  {
    id: 'level2',
    index: 2,
    shortLabel: 'Lv 2: Exhaust',
    title: 'Solusi Lv 2: Exhaust Plafon, Ducting, dan Insulasi',
    statusTag: 'Modif Ringan & Aman Batas Lahan',
    summary: 'Menyerang dua akar masalah sekaligus tanpa membuat lubang ke lahan kosong samping: potong radiasi panas di sumbernya dan pasang jalur buang mekanis ke arah atap dan dak belakang.',
    pointsTitle: 'Komponen perbaikan yang disimulasikan',
    points: [
      {
        heading: 'Insulasi aluminium bubble foil di bawah genteng metal',
        detail: 'Memasang lapisan foil reflektif (dan celah udara) di bawah lembaran genteng metal depan menahan sebagian besar panas radiasi sebelum mencapai plafon gypsum Kamar Depan.',
      },
      {
        heading: 'Exhaust fan plafon + ducting ke dak belakang',
        detail: 'Pasang exhaust plafon di Kamar Depan dan area atas tangga, lalu salurkan lewat pipa ducting di ruang atap membuang ke arah dak toren belakang. Sisi samping Barat tetap utuh sehingga aman jika tetangga membangun 2 lantai.',
      },
      {
        heading: 'Turbin ventilator atau exhaust ruang atap (attic)',
        detail: 'Mengeluarkan udara panas yang terperangkap di antara genteng metal dan plafon gypsum agar rongga atas tidak bertindak seperti pemanggang sepanjang siang.',
      },
      {
        heading: 'Cat pelapis tolak panas di dinding Barat dan belakang',
        detail: 'Melapisi sisi luar dinding Barat (lahan kosong) dan dinding belakang dengan cat eksterior reflektif panas membantu mengurangi panas yang tersimpan di tembok sampai malam.',
      },
    ],
    tradeoff: 'Butuh pekerjaan tukang ringan di area plafon dan atap serta daya listrik kecil untuk exhaust, tetapi paling seimbang antara biaya, hasil, dan keamanan batas kavling.',
    cameraPreset: 'bedroomHotspot',
  },
  {
    id: 'level3',
    index: 3,
    shortLabel: 'Lv 3: Renovasi',
    title: 'Solusi Lv 3: Ganti Atap Depan dan Cerobong Stack Vent',
    statusTag: 'Pasif 24 Jam',
    summary: 'Menyelesaikan masalah secara struktural dan alami: ganti material atap depan yang menyumbang panas besar dan buat bukaan keluar tinggi di atas tangga untuk memicu sirkulasi silang alami.',
    pointsTitle: 'Perubahan arsitektural utama',
    points: [
      {
        heading: 'Ganti genteng metal depan ke tanah liat atau UPVC berinsulasi',
        detail: 'Menyeragamkan atap depan dengan genteng tanah liat seperti bagian belakang (atau atap UPVC rongga ganda plus foil) memutus sumber radiasi utama di atas Kamar Depan.',
      },
      {
        heading: 'Cerobong stack effect (jack roof / vented skylight) di atas tangga',
        detail: 'Membuka bagian atas area tangga belakang dengan atap bertingkat berkisi-kisi (anti tampias hujan). Karena udara panas alami bergerak ke atas, panas dari Lt 1 dan Lt 2 mengalir keluar terus-menerus tanpa listrik.',
      },
      {
        heading: 'Sirkulasi silang penuh dari Utara ke atas belakang',
        detail: 'Begitu titik tertinggi belakang terbuka, udara luar dari jendela Kamar Depan, pintu sliding balkon, dan boven Lt 1 otomatis tertarik masuk menyapu seluruh rumah lalu keluar lewat cerobong.',
      },
      {
        heading: 'Tetap aman terhadap bangunan tetangga di masa depan',
        detail: 'Karena jalur buang menghadap ke atas (atap) dan bukan menembus dinding samping Barat, sirkulasi tetap berjalan lancar walau lahan kosong di sebelah kelak dibangun penuh 2 lantai.',
      },
    ],
    tradeoff: 'Biaya renovasi dan pengerjaan waterproofing paling besar, tetapi menghasilkan penurunan panas alami yang konsisten sepanjang hari dan meringankan beban AC jangka panjang.',
    cameraPreset: 'sideXray',
  },
];
