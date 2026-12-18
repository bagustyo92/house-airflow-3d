export const CAMERA_PRESETS = {
  overview: {
    id: 'overview',
    label: 'Tampak 3D',
    position: [11.2, 9.4, 12.6],
    target: [0.0, 4.1, -0.4],
  },
  bedroomHotspot: {
    id: 'bedroomHotspot',
    label: 'Kamar Depan',
    position: [-7.4, 8.2, 7.6],
    target: [-1.4, 5.8, 1.0],
  },
  floor2Pocket: {
    id: 'floor2Pocket',
    label: 'Drop Ceiling',
    position: [6.8, 6.2, 6.8],
    target: [0.2, 5.2, -0.4],
  },
  rearExhaust: {
    id: 'rearExhaust',
    label: 'Tembok Belakang',
    position: [-8.6, 8.9, -9.4],
    target: [-0.3, 6.6, -2.0],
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
    mobileLabel: 'Masalah',
    title: 'Kondisi Sekarang: Panas Terjebak',
    statusTag: 'Sirkulasi Buntu',
    isRecommended: false,
    summary: 'Udara panas tidak berputar karena rumah hanya punya bukaan di sisi depan (Utara) tanpa jalan keluar di belakang atau atap. Kamar depan Lt 2 menjadi titik terpanas karena dipanggang atap genteng metal tanpa insulasi di atas plafon gypsum.',
    costEstimate: {
      range: 'Rp0 (Kondisi Eksisting)',
      basisNote: 'Belum ada perbaikan. Beban terbesar ada pada pemakaian AC yang bekerja lebih keras setiap sore hingga malam.',
      items: [],
      runningCost: 'Jika AC dimatikan, sisa panas dinding dan plafon tetap tertahan sampai menjelang malam.',
    },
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
    mobileLabel: 'Lv 1',
    title: 'Solusi Lv 1: Tanpa Bobok (Kipas Push-Pull)',
    statusTag: 'Minim Biaya',
    isRecommended: false,
    summary: 'Memecah kantong udara buntu secara paksa memakai dua arah kipas yang terkoordinasi, sambil memanfaatkan perbedaan suhu sore dan malam hari tanpa menyentuh bangunan.',
    costEstimate: {
      range: 'Rp0 - Rp700 rb',
      basisNote: 'Estimasi kisaran pasar Jabodetabek (bisa Rp0 jika memakai kipas angin yang sudah ada di rumah).',
      items: [
        { label: 'Kipas angin berdiri / box fan (1 - 2 unit baru jika belum ada)', estimate: 'Rp300 rb - Rp700 rb' },
        { label: 'Biaya tukang / bongkar bangunan', estimate: 'Rp0 (tanpa bobok)' },
      ],
      runningCost: 'Daya kipas standar sekitar 45 - 60W per unit, dinyalakan saat jam pengurasan panas sore hari.',
    },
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
    mobileLabel: 'Lv 2',
    title: 'Solusi Lv 2: Exhaust Plafon, Ducting, Foil Atap & Turbin',
    statusTag: 'Modif Ringan (Perlu Jaga Anti-Bocor)',
    isRecommended: false,
    summary: 'Menyerang dua akar masalah sekaligus tanpa membuat lubang ke lahan kosong samping: pasang foil di bawah genteng metal, turbin ventilator di bubungan atap, serta exhaust plafon dan ducting ke dak belakang.',
    costEstimate: {
      range: 'Rp5 jt - Rp8,5 jt',
      basisNote: 'Estimasi kisaran pasar Jabodetabek untuk area atap depan ~25 - 30 m2, termasuk turbin ventilator atap dan jasa flashing waterproofing.',
      items: [
        { label: '2 unit exhaust plafon sirocco / ducting + flexible duct ke dak belakang', estimate: 'Rp2,3 jt - Rp4,2 jt' },
        { label: 'Aluminium bubble foil di bawah genteng metal (bongkar-pasang sebagian atap)', estimate: 'Rp1,2 jt - Rp2 jt' },
        { label: '1 unit turbin ventilator 14-16 inch + flashing & sealant anti-bocor', estimate: 'Rp800 rb - Rp1,5 jt' },
        { label: 'Jasa instalasi ducting, kelistrikan, dan finishing waterproofing atap', estimate: 'Rp900 rb - Rp1,6 jt' },
      ],
      runningCost: 'Turbin atap berputar 0 Watt (tanpa listrik). Dua exhaust plafon sekitar Rp12 rb - Rp24 rb per bulan jika dipakai 8 jam per hari.',
    },
    pointsTitle: 'Komponen perbaikan yang disimulasikan',
    points: [
      {
        heading: 'Insulasi aluminium bubble foil di bawah genteng metal',
        detail: 'Memasang lapisan foil reflektif di bawah lembaran genteng metal depan menahan sebagian besar panas radiasi sebelum mencapai plafon gypsum Kamar Depan.',
      },
      {
        heading: 'Exhaust fan plafon + ducting ke dak belakang',
        detail: 'Pasang exhaust plafon di Kamar Depan dan area atas tangga, lalu salurkan lewat pipa ducting di ruang atap membuang ke arah dak toren belakang. Sisi samping Barat tetap utuh sehingga aman jika tetangga membangun 2 lantai.',
      },
      {
        heading: 'Turbin ventilator di bubungan atap (0 Watt)',
        detail: 'Mengeluarkan udara panas yang terperangkap di antara genteng metal dan plafon gypsum agar rongga atas tidak bertindak seperti pemanggang sepanjang siang.',
      },
      {
        heading: 'Perhatian khusus anti-bocor pada genteng metal tipis',
        detail: 'Karena turbin melubangi bidang genteng metal dan pemasangan foil bawah genteng menginjak area dekat talang, pengerjaan flashing dan sealant harus ekstra rapi. Jika ingin 0 lubang atap, lihat opsi Lv 4.',
      },
    ],
    tradeoff: 'Turbin bekerja 24 jam tanpa listrik untuk ruang atap, tetapi karena rumah punya riwayat rembes talang, perlu ketelitian tinggi saat flashing atap. Bandingkan dengan Lv 4 yang nol lubang genteng.',
    cameraPreset: 'bedroomHotspot',
  },
  {
    id: 'level3',
    index: 3,
    shortLabel: 'Lv 3: Renovasi',
    mobileLabel: 'Lv 3',
    title: 'Solusi Lv 3: Ganti Atap Depan & Cerobong Stack Vent',
    statusTag: 'Renovasi Struktural (Pasif 24 Jam)',
    isRecommended: false,
    summary: 'Mengganti material genteng metal depan yang panas ke genteng tanah liat atau UPVC rongga ganda, ditambah bukaan cerobong atap (jack roof) di atas tangga belakang untuk sirkulasi silang alami 24 jam tanpa listrik.',
    costEstimate: {
      range: 'Rp9 jt - Rp22 jt+',
      basisNote: 'Estimasi kisaran pasar Jabodetabek untuk bidang atap depan ~25 - 30 m2 + cerobong tangga. Rentang sangat dipengaruhi perlu atau tidaknya perkuatan rangka baja ringan.',
      items: [
        { label: 'Bongkar genteng metal + pasang genteng tanah liat / UPVC double-layer + foil (jika rangka kuat)', estimate: 'Rp7 jt - Rp10 jt' },
        { label: 'Tambahan jika rangka baja ringan lama harus diperkuat / diganti untuk beban tanah liat', estimate: '+Rp4 jt - Rp6 jt' },
        { label: 'Pembuatan cerobong stack vent / jack roof ber-kisi anti-tampias di atas tangga belakang', estimate: 'Rp2,5 jt - Rp5 jt' },
        { label: 'Waterproofing sambungan nok, talang kiri-kanan, dan buang puing', estimate: 'Rp1 jt - Rp2 jt' },
      ],
      runningCost: 'Rp0 listrik (pasif 24 jam). Tetap bisa dipadukan dengan exhaust kamar bila pintu kamar sering ditutup.',
    },
    pointsTitle: 'Perubahan arsitektural utama dan hal yang wajib dicek',
    points: [
      {
        heading: 'Cek kekuatan rangka baja ringan sebelum pilih genteng tanah liat',
        detail: 'Genteng tanah liat jauh lebih berat daripada genteng metal dan jarak reng-nya lebih rapat. Jika rangka lama memakai kanal tipis, pilih atap UPVC rongga ganda (seperti Alderon) yang ringan dan tetap adem agar rangka aman.',
      },
      {
        heading: 'Cerobong stack effect (jack roof) di atas tangga belakang',
        detail: 'Membuka area atas tangga belakang dengan atap bertingkat berkisi-kisi anti-tampias. Udara panas dari Lt 1 dan Lt 2 mengalir naik dan keluar terus-menerus secara alami tanpa listrik.',
      },
      {
        heading: 'Sirkulasi silang penuh dari depan ke atas belakang',
        detail: 'Begitu titik tertinggi belakang terbuka, udara luar dari jendela Kamar Depan, pintu sliding balkon, dan boven Lt 1 tertarik masuk menyapu seluruh rumah lalu keluar lewat cerobong.',
      },
      {
        heading: 'Sekaligus peremajaan talang kiri-kanan',
        detail: 'Jika renovasi besar ini dilakukan di masa depan, sekalian ganti/rapikan talang air samping agar risiko rembes kamar depan tuntas sekaligus.',
      },
    ],
    tradeoff: 'Biaya dan pekerjaan bongkar paling besar, serta wajib dikerjakan tukang atap berpengalaman untuk menjamin nol bocor di sambungan jack roof dan talang. Jika cuma ganti genteng tanpa cerobong atau exhaust, udara kamar tetap kurang berputar.',
    cameraPreset: 'sideXray',
  },
  {
    id: 'level4',
    index: 4,
    shortLabel: 'Lv 4: Aman Bocor',
    mobileLabel: 'Lv 4',
    title: 'Solusi Lv 4: Ducting Tembok Belakang & Foil Atas Plafon',
    statusTag: 'Saran Baru: 0 Lubang Atap',
    isRecommended: true,
    summary: 'Alternatif paling aman untuk rumah dengan riwayat rembes talang: bidang atap genteng metal dan talang kiri-kanan tidak disentuh sama sekali. Insulasi digelar di atas plafon lewat manhole, sementara seluruh pembuangan udara panas keluar menembus tembok vertikal belakang ke arah dak toren dengan tudung anti-hujan.',
    costEstimate: {
      range: 'Rp2,5 jt - Rp6,5 jt',
      basisNote: 'Estimasi kisaran pasar Jabodetabek (bukan penawaran vendor tetap). Versi hemat 1 titik Kamar Depan + foil mulai Rp2,5 - 4 jt; versi lengkap 2 titik + exhaust sopi-sopi Rp4 - 6,5 jt.',
      items: [
        { label: 'Exhaust plafon tipe sirocco / ducting KDK atau Panasonic (1 - 2 unit)', estimate: 'Rp1 jt - Rp3,6 jt' },
        { label: 'Insulasi PE foam / bubble foil 8-10mm digelar di atas plafon (~25 - 30 m2)', estimate: 'Rp800 rb - Rp1,5 jt' },
        { label: 'Flexible duct 6-10m, 2 weather hood anti-hujan & kisi-kisi sopi-sopi belakang', estimate: 'Rp450 rb - Rp900 rb' },
        { label: 'Jasa tukang pasang plafon, bobok lubang tembok belakang, listrik & timer', estimate: 'Rp700 rb - Rp1,5 jt' },
      ],
      runningCost: 'Exhaust 15 - 30W per unit, nyala siang-sore (8 jam/hari) sekitar Rp6 rb - Rp12 rb per unit per bulan. Matikan otomatis lewat timer saat AC menyala.',
    },
    pointsTitle: 'Panduan detail pemasangan untuk tukang (0 lubang genteng)',
    points: [
      {
        heading: 'Insulasi digelar rata di atas rangka plafon gypsum (lewat manhole)',
        detail: 'Tukang cukup naik lewat lubang manhole plafon lalu menggelar aluminium bubble foil atau PE foam 8-10mm tepat di atas gypsum Kamar Depan dan R. Keluarga. Genteng metal dan talang kiri-kanan tidak dibongkar dan tidak diinjak.',
      },
      {
        heading: 'Exhaust plafon sirocco + pipa ducting tembus tembok vertikal belakang',
        detail: 'Pasang exhaust tipe sirocco (punya tekanan dorong pipa) di plafon Kamar Depan dan opsional 1 unit di atas tangga. Tarik pipa flexible duct lurus di ruang atas plafon menembus tembok vertikal belakang (di bawah atap, di atas dak toren) lalu tutup weather hood miring ke bawah anti-tampias hujan.',
      },
      {
        heading: 'Exhaust atau kisi-kisi sopi-sopi di tembok segitiga belakang (pengganti turbin)',
        detail: 'Untuk menguras udara panas ruang atap (attic) tanpa melubangi genteng, buat 1 lubang exhaust atau louver bertudung hujan di dinding vertikal segitiga (sopi-sopi) belakang tepat di bawah puncak bubungan.',
      },
      {
        heading: 'Wajib ada celah udara masuk (inlet) & matikan saat AC menyala',
        detail: 'Nyalakan exhaust saat siang sampai awal malam (bisa pakai smart switch atau timer) dengan jendela kamar atau sliding balkon dibuka sedikit agar udara luar menggantikan panas yang disedot. Matikan saat AC nyala.',
      },
    ],
    tradeoff: 'Paling aman dari risiko bocor baru, aman bila lahan kosong Barat kelak dibangun 2 lantai, dan tidak kerja dua kali (jika suatu saat atap diganti UPVC, instalasi exhaust ini tetap terpakai). Catatan: di siang Jakarta 33-35 C suhu ruangan mengikuti suhu teduh luar, bukan sedingin AC.',
    cameraPreset: 'rearExhaust',
  },
  {
    id: 'level5',
    index: 5,
    shortLabel: 'Lv 5: Foil Plafon',
    mobileLabel: 'Lv 5',
    title: 'Solusi Lv 5: Insulasi Foil Atas Plafon Saja (Hemat & 0 Bobok)',
    statusTag: 'Paling Hemat: 0 Bobok & 0 Listrik',
    isRecommended: false,
    summary: 'Langkah paling ekonomis dengan rasio hasil-ke-biaya tertinggi: hanya menggelar PE foam atau bubble foil 8-10mm di atas rangka plafon gypsum lewat lubang manhole. Tanpa bongkar atap, tanpa bobok tembok, dan 0 listrik.',
    costEstimate: {
      range: 'Rp1 jt - Rp1,8 jt',
      basisNote: 'Estimasi kisaran pasar Jabodetabek untuk bidang plafon depan ~25 - 30 m2 tanpa bongkar atap dan tanpa pekerjaan bobok tembok.',
      items: [
        { label: 'PE Foam / Bubble Foil double-side 8-10mm (~25 - 30 m2, tipe berbusa bukan kertas tipis)', estimate: 'Rp700 rb - Rp1,2 jt' },
        { label: 'Aluminium foil tape untuk menutup rapat sambungan lembar (2 - 3 roll)', estimate: 'Rp75 rb - Rp120 rb' },
        { label: 'Jasa tukang naik lewat manhole & gelar insulasi di atas plafon (1 hari)', estimate: 'Rp250 rb - Rp500 rb' },
      ],
      runningCost: 'Rp0 listrik bulanan (pasif 24 jam). AC kamar depan akan jauh lebih cepat dingin dan lebih hemat daya karena tidak melawan radiasi plafon panas.',
    },
    pointsTitle: 'Panduan pasang agar benar-benar efektif (dan batasannya)',
    points: [
      {
        heading: 'Wajib pakai jenis berbusa (PE foam / bubble foil 8-10mm)',
        detail: 'Jangan memakai foil lembaran plastik tipis 1-2mm karena jika menempel di rangka hollow plafon, panas tetap merambat lewat konduksi. Lapisan busa/gelembung memutus rambatan panas ke papan gypsum.',
      },
      {
        heading: 'Sisi mengkilap menghadap atas dan sambungan dilakban aluminium',
        detail: 'Tukang cukup masuk dari manhole plafon, menggelar foil dengan sisi reflektif menghadap atap genteng metal, lalu merekatkan tiap sambungan memakai aluminium foil tape agar tidak ada celah radiasi turun ke Kamar Depan.',
      },
      {
        heading: 'Nol risiko bocor dan siap di-upgrade ke Lv 4 kapan saja',
        detail: 'Genteng metal, talang kiri-kanan, dan tembok luar tidak disentuh sama sekali. Jika suatu saat masih ingin membuang hawa pengap sore-malam tanpa AC, tinggal lanjut menambah exhaust ducting tembok belakang (Lv 4) tanpa membongkar foil ini.',
      },
      {
        heading: 'Batasan jujur: sirkulasi udara ruang tetap buntu tanpa exhaust',
        detail: 'Foil hanya memutus panas dari atas (atap metal). Panas yang meresap lewat tembok Barat (lahan kosong) dan kaca jendela depan masih tertahan di sore hari jika tanpa exhaust atau AC, namun jauh lebih ringan dibanding kondisi sekarang.',
      },
    ],
    tradeoff: 'Pilihan terbaik jika ingin hasil paling terasa dengan budget Rp1 - 1,8 jt untuk meringankan kerja AC kamar depan. Untuk menguras hawa pengap sore-malam saat AC mati, padukan dengan gorden blackout atau lanjut ke Lv 4.',
    cameraPreset: 'bedroomHotspot',
  },
];
