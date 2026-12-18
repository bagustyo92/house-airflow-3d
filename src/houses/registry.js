export const DEFAULT_HOUSE_ID = 'klender';

export const HOUSES = {
  klender: {
    id: 'klender',
    shortName: 'Klender',
    statusBadge: 'Sudah Jadi',
    fullName: 'Rumah Klender',
    pageTitle: 'Sirkulasi Udara Rumah Klender 3D',
    datumDimensions: '5.5m x 11.2m',
    datumElevation: '+3.50m',
    datumAriaLabel: 'Dimensi kavling 5,5 kali 11,2 meter, elevasi lantai dua plus 3,50 meter',
    loadingSub: 'Menyiapkan struktur 2 lantai, atap depan metal, dan lintasan aliran udara.',
    canvasAriaLabel: 'Model 3D sirkulasi udara dan panas Rumah Klender 2 lantai. Geser untuk memutar sudut pandang atau gunakan tombol sudut kamera.',
    supportsPaintToggle: false,
    scenarioCount: 6,
    useBaselineSpan: false,
    compass: [
      { dir: 'U', label: 'Depan', hideNarrow: false },
      { dir: 'B', label: 'Lahan Kosong', hideNarrow: false },
      { dir: 'S', label: 'Belakang', hideNarrow: false },
      { dir: 'T', label: 'Tetangga 1 Lt', hideNarrow: true },
    ],
    legend: [
      {
        swatch: 'swatch-cool',
        name: 'Sejuk luar',
        desc: 'Udara masuk dari jendela depan, balkon, atau boven Lt 1',
      },
      {
        swatch: 'swatch-warm',
        name: 'Hangat',
        desc: 'Udara ruang yang mulai menyerap panas dinding dan aktivitas',
      },
      {
        swatch: 'swatch-hot',
        name: 'Panas terjebak',
        desc: 'Akumulasi udara panas di kantong drop ceiling dan ruang buntu',
      },
      {
        swatch: 'swatch-radiant',
        name: 'Radiasi atap metal',
        desc: 'Panas pancaran turun dari genteng metal tipis dan tembok Barat',
      },
    ],
    sceneConfig: {
      fogNear: 30,
      fogFar: 74,
      minDistance: 4.5,
      maxDistance: 32,
      shadowExtent: 13,
      shadowFar: 55,
      sunDistance: 24,
      sunTarget: [0, 3.2, -0.5],
    },
    loadModules: () =>
      Promise.all([
        import('./klender/scenarios.js'),
        import('./klender/houseModel.js'),
        import('./klender/simulation.js'),
      ]).then(([scenariosMod, houseMod, simMod]) => ({
        SCENARIOS: scenariosMod.SCENARIOS,
        CAMERA_PRESETS: scenariosMod.CAMERA_PRESETS,
        SUN_TIMES: scenariosMod.SUN_TIMES,
        createHouseModel: houseMod.createHouseModel,
        createAirflowSimulation: simMod.createAirflowSimulation,
      })),
    loadScenariosOnly: () => import('./klender/scenarios.js'),
  },
  bekasi: {
    id: 'bekasi',
    shortName: 'Bekasi',
    statusBadge: 'Sedang Bangun',
    fullName: 'Rumah Bekasi (Kaliabang)',
    pageTitle: 'Sirkulasi Udara Rumah Bekasi 3D',
    datumDimensions: '6.0m x 21.85m',
    datumElevation: '+3.60m',
    datumAriaLabel: 'Dimensi kavling 6 kali 21,85 meter, elevasi lantai dua plus 3,60 meter',
    loadingSub: 'Menyiapkan denah 2D terbaru 6x21,85 m, void tengah, dak toren Barat, dan aliran udara.',
    canvasAriaLabel: 'Model 3D prediksi titik panas dan sirkulasi udara Rumah Bekasi 2 lantai. Geser untuk memutar sudut pandang atau gunakan tombol sudut kamera.',
    supportsPaintToggle: true,
    scenarioCount: 5,
    useBaselineSpan: true,
    compass: [
      { dir: 'T', label: 'Depan', hideNarrow: false },
      { dir: 'B', label: 'Kali & Kosong', hideNarrow: false },
      { dir: 'U', label: 'Tetangga 1 Lt', hideNarrow: false },
      { dir: 'S', label: 'Tetangga 2 Lt', hideNarrow: true },
    ],
    legend: [
      {
        swatch: 'swatch-cool',
        name: 'Sejuk luar & angin kali',
        desc: 'Aliran udara masuk dari halaman belakang (kali irigasi), foyer, dan jendela void',
      },
      {
        swatch: 'swatch-warm',
        name: 'Hangat ruang',
        desc: 'Udara di Living Room, Dapur, dan kamar yang menyerap panas dinding dan aktivitas',
      },
      {
        swatch: 'swatch-hot',
        name: 'Titik panas prediksi',
        desc: 'Akumulasi panas di rongga atap UPVC, zona Barat Lt 2, dan putaran kipas tanpa exhaust',
      },
      {
        swatch: 'swatch-radiant',
        name: 'Radiasi Barat & atap',
        desc: 'Panas matahari sore Barat ke dak toren 14 m2, tembok gelap, dan atap UPVC tanpa foil',
      },
    ],
    sceneConfig: {
      fogNear: 42,
      fogFar: 98,
      minDistance: 5.5,
      maxDistance: 44,
      shadowExtent: 20,
      shadowFar: 72,
      sunDistance: 30,
      sunTarget: [0, 3.4, -0.5],
    },
    loadModules: () =>
      Promise.all([
        import('./bekasi/scenarios.js'),
        import('./bekasi/houseModel.js'),
        import('./bekasi/simulation.js'),
      ]).then(([scenariosMod, houseMod, simMod]) => ({
        SCENARIOS: scenariosMod.SCENARIOS,
        CAMERA_PRESETS: scenariosMod.CAMERA_PRESETS,
        SUN_TIMES: scenariosMod.SUN_TIMES,
        createHouseModel: houseMod.createHouseModel,
        createAirflowSimulation: simMod.createAirflowSimulation,
      })),
    loadScenariosOnly: () => import('./bekasi/scenarios.js'),
  },
};

export const HOUSE_ORDER = ['klender', 'bekasi'];

export function resolveHouseIdFromUrl(search = window.location.search) {
  try {
    const params = new URLSearchParams(search);
    const raw = (params.get('rumah') || params.get('house') || '').trim().toLowerCase();
    if (raw && HOUSES[raw]) return raw;
  } catch {
    // Fall back to default house when URL query cannot be parsed.
  }
  return DEFAULT_HOUSE_ID;
}
