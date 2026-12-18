export const CAMERA_PRESETS = {
  overview: {
    id: 'overview',
    label: 'Tampak 3D',
    position: [15.8, 12.2, 16.5],
    target: [0.0, 3.8, -0.4],
  },
  westDak: {
    id: 'westDak',
    label: 'Barat & Dak Toren',
    position: [10.8, 9.8, -16.8],
    target: [-0.4, 5.0, -4.8],
  },
  voidLiving: {
    id: 'voidLiving',
    label: 'Void & Lt 1 Kipas',
    position: [12.4, 6.4, -2.0],
    target: [0.3, 2.7, -2.2],
  },
  masterRoof: {
    id: 'masterRoof',
    label: 'Kamar Utama & Atap',
    position: [10.4, 8.8, 14.2],
    target: [0.0, 5.5, 4.4],
  },
  sideXray: {
    id: 'sideXray',
    label: 'Potongan Samping',
    position: [21.8, 6.2, -0.4],
    target: [0.0, 4.1, -0.4],
  },
};

export const SUN_TIMES = {
  morning: {
    id: 'morning',
    label: 'Pagi',
    timeLabel: '07:30 - 10:30',
    direction: [2.5, 9.5, 13.5],
    color: 0xffdf9e,
    intensity: 1.28,
    heatNote: 'Matahari pagi dari depan (Timur) langsung mengenai kanopi Alderon carport dan bidang kaca lebar Kamar Utama Lt 2. Tanpa kaca film tolak panas, Kamar Utama mulai terasa hangat sejak pagi.',
  },
  midday: {
    id: 'midday',
    label: 'Siang',
    timeLabel: '11:30 - 14:00',
    direction: [4.2, 16.5, 1.0],
    color: 0xfff3d6,
    intensity: 1.65,
    heatNote: 'Matahari tinggi di atas atap dan condong ke Utara pada musim kemarau (Mei - Agustus). Bidang atap utama UPVC 65 m2, dak beton toren 14 m2 di belakang, serta dinding Utara Lt 2 di atas rumah tetangga 1 lantai menerima panas maksimal.',
  },
  afternoon: {
    id: 'afternoon',
    label: 'Sore',
    timeLabel: '14:30 - 17:30',
    direction: [2.0, 7.2, -14.5],
    color: 0xffa657,
    intensity: 1.48,
    heatNote: 'Matahari sore turun rendah dari belakang (Barat) yang terbuka ke lahan kosong dan kali irigasi sawah tanpa penghalang. Panas menembak langsung dinding dapur, jendela koridor tangga Lt 2 (1200x1500), Toilet Lt 2, dak beton toren 14 m2, dan 3 unit outdoor AC.',
  },
};

export const SCENARIOS = [
  {
    id: 'asis',
    index: 0,
    shortLabel: 'As-Is (RAB)',
    mobileLabel: 'As-Is',
    title: 'Prediksi As-Is: Sesuai RAB & 3D',
    statusTag: '5 Titik Panas Prediksi',
    isRecommended: false,
    defaultPaint: 'original3d',
    summary: 'Simulasi kondisi bangunan bila dikerjakan persis sesuai RAB dan visual 3D (atap UPVC tanpa foil, tanpa exhaust fan, cat fasad abu gelap, jalur AC hanya di 3 kamar Lt 2, dan Lt 1 mengandalkan 2 ceiling fan). Sisi Selatan sudah terlindung penuh tetangga 2 lantai, namun sisi Barat belakang yang terbuka ke lahan kosong dan kali irigasi sawah menyimpan sekaligus risiko panas sore terbesar dan peluang angin sejuk sore-malam yang sangat bagus.',
    costEstimate: {
      range: 'Rp0 tambahan (Sesuai RAB)',
      basisNote: 'Baseline sesuai spesifikasi RAB saat ini sebelum koreksi material atau penambahan perangkat ventilasi.',
      items: [],
      runningCost: 'Risiko utama ada pada beban kerja AC kamar Lt 2 (terutama Kamar Utama yang paling dulu dipakai) dan hawa hangat di Lt 1 non-AC saat siang sampai sore.',
    },
    pointsTitle: '5 titik panas prediksi (dan peluang angin belakang)',
    points: [
      {
        heading: 'Sisi belakang Barat Lt 2, dak toren 14 m2 & 3 outdoor AC terbuka penuh',
        detail: 'Halaman belakang 4,2 m berbatasan langsung dengan lahan kosong, kali irigasi, dan sawah tanpa naungan bangunan lain. Matahari sore Barat menghantam dinding Dapur, jendela koridor tangga Lt 2 (1200x1500), Toilet Lt 2, serta dak beton toren 14 m2 tempat toren air dan 3 outdoor AC berada. Beton menyimpan panas hingga malam, sementara outdoor AC yang terpanggang langsung bekerja lebih berat.',
      },
      {
        heading: 'Rongga atap UPVC 65 m2 ke plafon gypsum tanpa foil & tanpa ventilasi plenum',
        detail: 'Di RAB belum tercantum lapisan aluminium foil maupun jalur buang udara di rongga atap (plenum) antara atap UPVC (65 m2 atap utama dan 15 m2 atap belakang) dan plafon gypsum Lt 2. Udara panas yang terkumpul di rongga tertutup sepanjang siang perlahan memancarkan radiasi turun ke kamar Lt 2.',
      },
      {
        heading: 'Dinding Utara Lt 2 terbuka di atas tetangga 1 lantai & cat abu gelap 3D',
        detail: 'Sisi Selatan teduh penuh oleh rumah tetangga 2 lantai, tetapi sisi Utara hanya bertetangga rumah 1 lantai sehingga dinding Lt 2 (Kamar Anak 01 & 02 serta area void samping) terpapar matahari siang yang miring ke Utara saat kemarau. Warna cat eksterior abu gelap sesuai 3D memperbesar penyerapan panas ke dinding Hebel.',
      },
      {
        heading: 'Kaca lebar Kamar Utama menghadap Timur cepat hangat sejak pagi',
        detail: 'Kamar Utama di sisi depan punya bukaan kaca besar langsung menghadap matahari pagi Timur (07:30 - 10:30). Karena kamar ini paling dulu digunakan sehari-hari, radiasi pagi tanpa kaca film tolak panas atau naungan membuat suhu kamar sudah naik sebelum masuk jam terik siang.',
      },
      {
        heading: 'Lt 1 non-AC (Living + Dapur + 2 ceiling fan) rentan memutar udara hangat',
        detail: 'Area Living, Dining, dan Dapur di Lt 1 memakai 2 ceiling fan besar tanpa AC. Tanpa cooker hood dapur, exhaust toilet, dan jalur stack effect keluar di puncak void, uap masak serta panas sore dari belakang hanya berputar di bawah plafon. Padahal, sisi lahan kosong dan kali irigasi di belakang punya potensi angin sejuk sore-malam yang sangat bagus asal panas Barat ditahan dan bukaan dilengkapi kawat nyamuk.',
      },
    ],
    tradeoff: 'Mumpung pembangunan masih tahap cor dak naik Lt 2, koreksi pasif dan penarikan jalur MEP di Lv 1 sampai Lv 3 jauh lebih rapi dan hemat dibanding membobok setelah rumah selesai.',
    cameraPreset: 'overview',
  },
  {
    id: 'level1',
    index: 1,
    shortLabel: 'Lv 1: Desain',
    mobileLabel: 'Lv 1',
    title: 'Lv 1: Koreksi Desain Mumpung Cor Dak',
    statusTag: 'Koreksi Awal (0 Bobok)',
    isRecommended: false,
    defaultPaint: 'recommended',
    summary: 'Memanfaatkan tahap cor dak naik Lt 2 untuk mengoreksi pilihan warna material atap, cat eksterior, bukaan kusen aluminium, dan peneduh outdoor AC sebelum dibeli atau dipasang. Gunakan tombol Warna Cat Eksterior (Cat 3D Gelap / Saran Adem) di panel Tampilan untuk membandingkan langsung tampilan cat gelap 3D vs cat terang rekomendasi.',
    costEstimate: {
      range: 'Rp1,5 jt - Rp4 jt',
      basisNote: 'Estimasi selisih/tambahan biaya kisaran pasar Jabodetabek di luar RAB berjalan karena cukup menukar spesifikasi sebelum pemasangan.',
      items: [
        { label: 'Selisih spesifikasi atap UPVC double layer warna putih (~65 m2 atap utama + 15 m2 belakang)', estimate: 'Rp0 - Rp1 jt' },
        { label: 'Selisih warna cat eksterior terang / heat-reflective sisi Barat & Utara (memanfaatkan item cat Propan/Jotun Waterguard di RAB)', estimate: 'Rp0 - Rp500 rb' },
        { label: 'Upgrade bukaan kusen jendela aluminium ke casement/jungkit penuh + jalusi/boven berkawat nyamuk', estimate: 'Rp800 rb - Rp1,4 jt' },
        { label: 'Topi / kanopi kecil peneduh 3 unit outdoor AC di area dak beton Barat', estimate: 'Rp700 rb - Rp1,1 jt' },
      ],
      runningCost: 'Rp0 listrik tambahan (murni koreksi pasif sebelum dinding Lt 2 dan kusen dipasang).',
    },
    pointsTitle: 'Checklist koreksi cepat untuk mandor saat naik dinding Lt 2',
    points: [
      {
        heading: 'Gunakan atap UPVC double layer warna putih cerah',
        detail: 'Pastikan lembaran atap UPVC (65 m2 utama dan 15 m2 belakang) memakai tipe rongga ganda (double layer) warna putih, bukan abu tua. Permukaan cerah memantulkan lebih banyak radiasi matahari siang dan rongga udaranya memperlambat rambatan panas ke ruang plafon.',
      },
      {
        heading: 'Ganti cat eksterior gelap 3D ke warna terang heat-reflective di Barat & Utara',
        detail: 'Item cat eksterior (Propan/Jotun Waterguard) sudah tersedia di RAB, sehingga mengarahkan dinding Barat dan dinding Utara Lt 2 ke warna putih hangat, greige terang, atau abu muda reflektif hampir tidak menambah biaya besar. Coba balik-balik tombol Warna Cat Eksterior pada simulasi 3D untuk membandingkan visual gelap 3D dan terang rekomendasi; aksen gelap cukup terbatas di lis atau sisi Selatan yang memang sudah teduh tertutup tetangga 2 lantai.',
      },
      {
        heading: 'Upgrade bukaan jendela aluminium ke casement/jungkit penuh + kawat nyamuk',
        detail: 'Sebelum kusen aluminium diproduksi, pastikan jendela belakang Dapur, koridor tangga Lt 2 (1200x1500), dan area void bisa dibuka lebar (casement/jungkit penuh) serta dilengkapi jalusi atau boven berkawat nyamuk. Karena rumah berbatasan dengan kali irigasi dan sawah, kawat nyamuk wajib ada agar angin sejuk sore-malam bisa masuk bebas tanpa nyamuk.',
      },
      {
        heading: 'Beri topi peneduh khusus di atas 3 outdoor AC di dak Barat',
        detail: 'Tiga unit outdoor AC berkumpul di dak toren Barat yang terpapar matahari sore langsung. Pasang kanopi kecil miring di atas mesin dengan ruang hembus depan yang lapang agar panas buangan kipas tidak memantul balik. Outdoor yang teduh memperingan beban kerja kompresor AC kamar Lt 2.',
      },
    ],
    tradeoff: 'Biaya paling ringan dan nol pekerjaan bobok, tetapi rongga atap masih belum berinsulasi foil dan belum ada jalur buang aktif untuk asap masak Dapur, toilet, serta hawa hangat plenum atap.',
    cameraPreset: 'masterRoof',
  },
  {
    id: 'level2',
    index: 2,
    shortLabel: 'Lv 2: Foil & Exhaust',
    mobileLabel: 'Lv 2',
    title: 'Lv 2: Foil Atap + Exhaust Dapur, Toilet & Attic',
    statusTag: '0 Lubang Atap (Aman Bocor)',
    isRecommended: false,
    defaultPaint: 'recommended',
    summary: 'Memasang lapisan foil insulasi di bawah atap UPVC serta menambah exhaust mekanis untuk ruang atap (plenum), Dapur Lt 1, dan 3 toilet. Semua lubang buang ditembuskan lewat dinding vertikal Barat memakai weather hood anti-hujan agar bidang atap tetap 0 lubang dan bebas risiko bocor baru.',
    costEstimate: {
      range: 'Rp5 jt - Rp9,5 jt',
      basisNote: 'Estimasi kisaran pasar Jabodetabek untuk material dan jasa instalasi mumpung plafon gypsum belum dipasang dan jalur MEP baru ditarik.',
      items: [
        { label: 'Aluminium bubble / PE foam foil 8-10mm di bawah atap UPVC / atas plafon Lt 2 (~65 m2)', estimate: 'Rp1,8 jt - Rp3,2 jt' },
        { label: 'Exhaust plenum atap / sopi-sopi tembus dinding vertikal Barat ber-weather hood anti-hujan (0 lubang bidang atap)', estimate: 'Rp900 rb - Rp1,7 jt' },
        { label: 'Cooker hood / exhaust dinding Dapur Lt 1 buang langsung ke halaman belakang Barat', estimate: 'Rp1,1 jt - Rp2,2 jt' },
        { label: 'Exhaust 3 toilet + kawat nyamuk & penarikan titik instalasi listrik MEP', estimate: 'Rp1,2 jt - Rp2,4 jt' },
      ],
      runningCost: 'Exhaust attic & toilet (15 - 30W per unit) nyala siang-sore sekitar Rp15 rb - Rp35 rb per bulan; cooker hood hanya saat memasak.',
    },
    pointsTitle: 'Pemasangan insulasi dan exhaust mumpung jalur MEP terbuka',
    points: [
      {
        heading: 'Aluminium bubble / PE foam foil 8-10mm pada bidang atap utama 65 m2',
        detail: 'Gelar insulasi berbusa tebal 8-10mm di bawah rangka atap UPVC atau rata di atas rangka plafon gypsum Lt 2 sebelum papan gypsum ditutup. Lapisan reflektif dan bantalan busanya menahan sebagian besar panas radiasi agar tidak merambat turun ke Kamar Utama dan kamar anak, sekaligus membantu meredam bunyi hujan.',
      },
      {
        heading: 'Exhaust plenum atap menembus dinding sopi-sopi Barat (0 lubang atap)',
        detail: 'Hindari melubangi lembaran atap UPVC dengan turbin ventilator. Buat lubang pembuangan udara rongga atap di dinding vertikal sopi-sopi sisi Barat tepat di bawah puncak bubungan, lalu pasangi exhaust dinding, kawat nyamuk, dan weather hood miring ke bawah agar tahan hujan tampias.',
      },
      {
        heading: 'Cooker hood / exhaust dinding Dapur buang langsung ke halaman belakang',
        detail: 'Karena Lt 1 adalah ruang terbuka (Living + Dining + Kitchen) non-AC dengan 2 ceiling fan, panas kompor dan uap masak harus langsung dibuang ke luar agar tidak ikut diputar kipas ke ruang tamu. Siapkan lubang pembuangan menembus dinding belakang Barat sejak bata Hebel disusun.',
      },
      {
        heading: 'Exhaust 3 toilet sekaligus tarikan listrik dan timer di awal',
        detail: 'Pasang exhaust fan untuk Toilet Lt 1, Toilet Utama, dan Toilet Lt 2 (yang menempel sisi Barat dak toren). Menyiapkan lubang tembok Hebel, jalur kabel, serta saklar atau timer otomatis untuk exhaust attic sebelum tahap plester-aci menghindarkan pekerjaan bobok ulang.',
      },
    ],
    tradeoff: 'Panas rongga atap, uap dapur, dan lembap toilet sudah teratasi rapi tanpa melubangi atap. Namun, sinar matahari langsung pada kaca lebar Timur Kamar Utama, kaca Barat koridor tangga, dak beton toren 14 m2, dan dua area void masih memerlukan naungan pasif seperti di Lv 3.',
    cameraPreset: 'westDak',
  },
  {
    id: 'level3',
    index: 3,
    shortLabel: 'Lv 3: Tropis',
    mobileLabel: 'Lv 3',
    title: 'Lv 3: Sweet-Spot Tropis Anti-Tampias',
    statusTag: 'Saran: Paket Sedang Bangun',
    isRecommended: true,
    defaultPaint: 'recommended',
    summary: 'Paket paling optimal untuk rumah yang sedang dibangun naik Lt 2: memadukan seluruh koreksi Lv 1 & Lv 2 dengan kanopi berongga angin di atas kedua void untuk memicu stack effect alami, kaca film tolak panas VLT tinggi di bidang kaca utama, topi jendela Barat-Utara, serta pelapis heat-reflective di dak toren 14 m2.',
    costEstimate: {
      range: 'Rp11 jt - Rp19 jt',
      basisNote: 'Estimasi kumulatif kisaran pasar Jabodetabek (sudah mencakup seluruh item Lv 1 & Lv 2 ditambah naungan tropis anti-tampias yang paling rapi dikerjakan sebelum finishing fasad).',
      items: [
        { label: 'Seluruh komponen Lv 1 & Lv 2 (koreksi UPVC/cat/kusen, foil 65 m2, exhaust attic dinding Barat, cooker hood, 3 exhaust toilet, peneduh outdoor AC)', estimate: 'Rp5,5 jt - Rp9,5 jt' },
        { label: 'Kanopi / skylight tinggi berongga angin (celah keliling 40 - 50 cm + kawat anti-burung) di atas Void Tengah & Void Samping Utara (~11 m2)', estimate: 'Rp2,8 jt - Rp4,8 jt' },
        { label: 'Kaca film tolak panas VLT tinggi di kaca Timur Kamar Utama & kaca Barat koridor tangga (1200x1500)', estimate: 'Rp1,1 jt - Rp2 jt' },
        { label: 'Topi-topi / sirip beton atau aluminium shading di atas jendela Barat & Utara Lt 2', estimate: 'Rp900 rb - Rp1,6 jt' },
        { label: 'Waterproofing + coating cat heat-reflective warna terang pada dak beton toren 14 m2', estimate: 'Rp700 rb - Rp1,1 jt' },
      ],
      runningCost: 'Sama seperti Lv 2 (~Rp15 rb - Rp35 rb/bulan). Beban kerja AC Kamar Utama jauh lebih ringan dan 2 ceiling fan Lt 1 terasa jauh lebih adem.',
    },
    pointsTitle: 'Mengapa Lv 3 paling seimbang untuk karakter kavling Bekasi',
    points: [
      {
        heading: 'Kanopi void berongga angin (celah 40 - 50 cm) memicu stack effect anti-tampias',
        detail: 'Di atas Void Tengah dan Void Samping Utara (~11 m2), pasang kanopi atau skylight yang diangkat menyisakan celah angin keliling 40 - 50 cm (dilengkapi overstek lebar anti-hujan tampias dan kawat anti-burung/nyamuk). Void yang tidak ditutup rapat berubah menjadi cerobong alami yang menarik udara hangat Lt 1 naik lalu keluar tanpa listrik.',
      },
      {
        heading: 'Kaca film tolak panas VLT tinggi di kaca Timur Kamar Utama & Barat tangga',
        detail: 'Pasang kaca film tolak panas ber-VLT tinggi (tampilan tetap bening dan terang, tidak membuat ruangan gelap) di bidang kaca lebar Kamar Utama menghadap Timur dan jendela koridor tangga Lt 2 menghadap Barat (1200x1500). Radiasi matahari pagi dan sore tertahan di kaca sementara pencahayaan alami tetap lega.',
      },
      {
        heading: 'Topi-topi / sirip peneduh di atas jendela Barat & Utara Lt 2',
        detail: 'Tambahkan topi beton atau sirip aluminium di atas bukaan jendela dinding belakang Barat dan dinding Utara Lt 2 (yang muncul di atas atap tetangga 1 lantai). Pengerjaan mumpung dinding belum diaci-cat membuat naungan menyatu rapi dengan fasad, memotong sinar langsung sekaligus menahan tampias hujan.',
      },
      {
        heading: 'Waterproofing + coating cat heat-reflective di dak beton toren 14 m2',
        detail: 'Lapisi permukaan dak beton toren 14 m2 di atas Toilet Lt 2 dengan waterproofing sekaligus cat pelapis heat-reflective warna cerah. Lapisan ini mengurangi panas yang tersimpan di pelat beton sepanjang siang-sore sehingga area Toilet Lt 2, koridor tangga, dan aliran air dari toren Penguin terasa lebih sejuk.',
      },
      {
        heading: 'Memaksimalkan 2 ceiling fan Lt 1 & angin sejuk sore-malam dari kali irigasi',
        detail: 'Ketika panas Barat sudah diredam, asap dapur langsung dibuang, dan puncak void punya celah keluar, 2 ceiling fan di Lt 1 menyirkulasikan udara yang jauh lebih segar. Begitu sore menjelang malam, membuka bukaan belakang berkawat nyamuk mengalirkan angin sejuk dari lahan kosong dan kali irigasi menembus Living Room hingga naik lewat void.',
      },
    ],
    tradeoff: 'Rasio hasil terhadap biaya paling seimbang saat masa pembangunan. Pada jam siang Bekasi yang sangat terik dan tanpa angin, ruang Lt 1 non-AC tetap mengikuti suhu udara teduh luar (tidak sedingin AC), tetapi tidak lagi menyimpan hawa pengap seperti kondisi As-Is.',
    cameraPreset: 'voidLiving',
  },
  {
    id: 'level4',
    index: 4,
    shortLabel: 'Lv 4: All-In',
    mobileLabel: 'Lv 4',
    title: 'Lv 4: All-In Tropis Pasif + Aktif',
    statusTag: 'Maksimal Siang-Malam',
    isRecommended: false,
    defaultPaint: 'recommended',
    summary: 'Paket perlindungan menyeluruh siang hingga malam: melengkapi seluruh komponen Lv 1 - Lv 3 dengan exhaust booster di puncak void tangga, pelapisan termal tambahan pada dinding Barat dan Utara Lt 2, serta pergola peneduh halaman belakang Barat untuk menciptakan zona udara teduh di depan bukaan belakang.',
    costEstimate: {
      range: 'Rp19 jt - Rp30 jt+',
      basisNote: 'Estimasi kumulatif kisaran pasar Jabodetabek (sudah termasuk seluruh item Lv 1 - Lv 3). Rentang atas sangat dipengaruhi pilihan material kisi WPC dan pergola belakang.',
      items: [
        { label: 'Seluruh komponen Lv 1 - Lv 3 (koreksi desain, foil 65 m2, semua exhaust, kanopi void berongga, kaca film, topi jendela, coating dak 14 m2)', estimate: 'Rp11 jt - Rp19 jt' },
        { label: 'Exhaust stack-effect booster (ducting atau wall exhaust ber-timer) di puncak void tangga / koridor atas Barat', estimate: 'Rp1,5 jt - Rp2,5 jt' },
        { label: 'Lapisan termal tambahan (plaster insulasi / kisi WPC outdoor) pada dinding Barat & Utara Lt 2', estimate: 'Rp2,5 jt - Rp4 jt' },
        { label: 'Pergola besi hollow + kisi kayu / tanaman rambat peneduh area halaman belakang Barat (~12 - 16 m2)', estimate: 'Rp4 jt - Rp6,5 jt' },
      ],
      runningCost: 'Tambahan exhaust booster tangga (~25 - 40W, nyala jam terik siang-sore) sekitar Rp12 rb - Rp22 rb/bulan; total operasional semua exhaust sekitar Rp25 rb - Rp55 rb/bulan.',
    },
    pointsTitle: 'Perlindungan ekstra untuk jam siang tenang dan sore Barat ekstrem',
    points: [
      {
        heading: 'Exhaust stack-effect booster ber-timer di puncak void tangga / koridor atas Barat',
        detail: 'Saat siang hari tanpa tiupan angin, aliran stack effect pasif kadang melambat. Tambahan satu unit exhaust booster ber-timer di titik tertinggi tangga atau koridor atas Barat membantu menarik lapisan hawa hangat dari Living Room dan Dapur Lt 1 keluar secara aktif pada jam terik, lalu mati otomatis menjelang malam.',
      },
      {
        heading: 'Lapisan termal tambahan (plaster insulasi / kisi WPC outdoor) di dinding Barat & Utara Lt 2',
        detail: 'Memberi tameng termal kedua di atas dinding Hebel Barat dan Utara Lt 2 yang terbuka langsung ke matahari. Kisi WPC outdoor berongga udara atau plaster insulasi memutus panas sebelum menyentuh dinding utama, mengurangi rambatan panas sore yang biasanya masih terasa di dalam kamar saat malam.',
      },
      {
        heading: 'Pergola peneduh area halaman belakang Barat (~12 - 16 m2)',
        detail: 'Halaman belakang sedalam 4,2 m yang menghadap lahan kosong dan kali irigasi dinaungi pergola besi hollow dengan kisi kayu/WPC atau tanaman rambat teduh. Lantai dan dinding belakang Dapur terhindar dari paparan matahari sore langsung, sehingga udara di teras belakang sudah lebih sejuk sebelum tersedot masuk ke Lt 1.',
      },
      {
        heading: 'Dapat dikerjakan bertahap di atas fondasi Lv 3',
        detail: 'Bila ingin menjaga arus kas saat bangun, selesaikan paket Lv 3 terlebih dulu sambil menitipkan jalur kabel listrik exhaust booster di puncak tangga. Pergola halaman belakang dan kisi WPC fasad tetap mudah dipasang menyusul setelah rumah ditempati tanpa membobok struktur dalam.',
      },
    ],
    tradeoff: 'Membutuhkan biaya awal paling besar serta perawatan berkala jika memakai tanaman rambat pada pergola (pemangkasan rutin dan pembersihan daun di talang belakang). Pilihan tepat jika mengutamakan kenyamanan maksimal di Lt 1 non-AC sepanjang hari.',
    cameraPreset: 'sideXray',
  },
];
