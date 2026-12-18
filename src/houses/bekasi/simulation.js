import { SUN_TIMES } from './scenarios.js';

const PARTICLE_COUNT = 450;
const SUN_ORBIT_RADIUS = 17.5;
const SUN_ORBIT_CENTER = [0, 3.0, -0.5];
const MAX_SUN_VISUAL_Y = 16.8;

const ROOF_Z_REAR = -3.225;
const ROOF_Z_FRONT = 6.675;
const ROOF_Y_REAR = 7.35;
const ROOF_Y_FRONT = 8.45;
const ROOF_SLOPE_ANGLE = Math.atan2(ROOF_Y_FRONT - ROOF_Y_REAR, ROOF_Z_FRONT - ROOF_Z_REAR);

const LIGHT_THERMAL_STOPS = [
  { t: 0.0, hex: 0x0284c7 },
  { t: 0.36, hex: 0xeab308 },
  { t: 0.68, hex: 0xea580c },
  { t: 0.88, hex: 0xdc2626 },
  { t: 1.0, hex: 0x991b1b },
];

const DARK_THERMAL_STOPS = [
  { t: 0.0, hex: 0x38bdf8 },
  { t: 0.36, hex: 0xfacc15 },
  { t: 0.68, hex: 0xfb923c },
  { t: 0.88, hex: 0xf87171 },
  { t: 1.0, hex: 0xff5a5f },
];

const FALLBACK_SUN_CONFIG = {
  morning: { direction: [2.5, 9.5, 13.5], color: 0xffdf9e, intensity: 1.28 },
  midday: { direction: [4.2, 16.5, 1.0], color: 0xfff3d6, intensity: 1.65 },
  afternoon: { direction: [2.0, 7.2, -14.5], color: 0xffa657, intensity: 1.48 },
};

const SUN_BEAM_TARGETS = {
  morning: [
    [0.0, 8.22, 4.65],
    [-0.95, 5.25, 6.68],
    [1.35, 5.15, 6.68],
  ],
  midday: [
    [-0.45, 8.05, 3.1],
    [2.35, 5.45, 0.75],
    [-0.95, 6.95, -4.15],
  ],
  afternoon: [
    [-1.05, 6.95, -4.2],
    [-1.55, 5.25, -5.12],
    [-1.25, 2.05, -6.75],
  ],
};

const SUN_EXPOSURE = {
  morning: { roof: 0.64, westWall: 0.08, dakToren: 0.3, northWall: 0.24, eastGlass: 1.0 },
  midday: { roof: 1.0, westWall: 0.38, dakToren: 0.96, northWall: 0.94, eastGlass: 0.28 },
  afternoon: { roof: 0.84, westWall: 1.0, dakToren: 0.92, northWall: 0.34, eastGlass: 0.06 },
};

const PAINT_THERMAL_MOD = {
  original3d: {
    roof: 1.04,
    westWall: 1.18,
    dakToren: 1.1,
    northWall: 1.18,
    eastGlass: 1.0,
    airHeatDelta: 0.045,
  },
  recommended: {
    roof: 0.94,
    westWall: 0.62,
    dakToren: 0.8,
    northWall: 0.6,
    eastGlass: 1.0,
    airHeatDelta: -0.04,
  },
};

const SCENARIO_THERMAL_MOD = [
  { roof: 1.0, westUpper: 1.0, westLower: 1.0, dakToren: 1.0, northWall: 1.0, eastGlass: 1.0, foilMode: 'none' },
  { roof: 0.78, westUpper: 0.92, westLower: 0.92, dakToren: 0.86, northWall: 0.92, eastGlass: 0.88, foilMode: 'whiteUpvc' },
  { roof: 0.26, westUpper: 0.88, westLower: 0.86, dakToren: 0.82, northWall: 0.88, eastGlass: 0.86, foilMode: 'foil' },
  { roof: 0.18, westUpper: 0.44, westLower: 0.48, dakToren: 0.34, northWall: 0.64, eastGlass: 0.34, foilMode: 'foil' },
  { roof: 0.14, westUpper: 0.22, westLower: 0.14, dakToren: 0.22, northWall: 0.46, eastGlass: 0.26, foilMode: 'foil' },
];

function createSeededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Monopitch UPVC roof slopes from y=7.35 at rear West (z=-3.225) up to y=8.45 at front East (z=+6.675).
function roofYAtZ(z) {
  const u = Math.max(0, Math.min(1, (z - ROOF_Z_REAR) / (ROOF_Z_FRONT - ROOF_Z_REAR)));
  return ROOF_Y_REAR + u * (ROOF_Y_FRONT - ROOF_Y_REAR);
}

function getSunConfig(sunKey) {
  const fromScenarios = SUN_TIMES && SUN_TIMES[sunKey];
  if (fromScenarios && Array.isArray(fromScenarios.direction)) {
    return fromScenarios;
  }
  return FALLBACK_SUN_CONFIG[sunKey] || FALLBACK_SUN_CONFIG.midday;
}

function createArrowGeometry(THREE) {
  const radial = 6;
  const tipY = 0.175;
  const shoulderY = 0.015;
  const tailY = -0.155;
  const headRadius = 0.062;
  const shaftTopRadius = 0.025;
  const shaftTailRadius = 0.008;

  const positions = [];
  const colors = [];

  const pushTri = (a, b, c, shadeA, shadeB, shadeC) => {
    positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    colors.push(
      shadeA, shadeA, shadeA,
      shadeB, shadeB, shadeB,
      shadeC, shadeC, shadeC,
    );
  };

  const tip = [0, tipY, 0];
  const tailCenter = [0, tailY, 0];

  for (let i = 0; i < radial; i++) {
    const a0 = (i / radial) * Math.PI * 2;
    const a1 = ((i + 1) / radial) * Math.PI * 2;
    const c0 = Math.cos(a0);
    const s0 = Math.sin(a0);
    const c1 = Math.cos(a1);
    const s1 = Math.sin(a1);

    // Subtle baked facet shading keeps instanced arrows legible inside shadowed rooms.
    const facetShade = 0.84 + 0.16 * (0.5 + 0.5 * Math.cos(a0 - 0.6));
    const head0 = [c0 * headRadius, shoulderY, s0 * headRadius];
    const head1 = [c1 * headRadius, shoulderY, s1 * headRadius];
    const neck0 = [c0 * shaftTopRadius, shoulderY + 0.01, s0 * shaftTopRadius];
    const neck1 = [c1 * shaftTopRadius, shoulderY + 0.01, s1 * shaftTopRadius];
    const tail0 = [c0 * shaftTailRadius, tailY, s0 * shaftTailRadius];
    const tail1 = [c1 * shaftTailRadius, tailY, s1 * shaftTailRadius];

    pushTri(tip, head1, head0, 1.0, facetShade, facetShade);
    pushTri(head0, head1, neck1, 0.72, 0.72, 0.78);
    pushTri(head0, neck1, neck0, 0.72, 0.78, 0.78);
    pushTri(neck0, neck1, tail1, facetShade * 0.92, facetShade * 0.92, 0.76);
    pushTri(neck0, tail1, tail0, facetShade * 0.92, 0.76, 0.76);
    pushTri(tailCenter, tail0, tail1, 0.7, 0.75, 0.75);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function createHeatWaveTexture(THREE) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, 256, 256);

  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0.0, 'rgba(255, 118, 56, 0.85)');
  grad.addColorStop(0.45, 'rgba(234, 88, 12, 0.45)');
  grad.addColorStop(0.8, 'rgba(220, 38, 38, 0.14)');
  grad.addColorStop(1.0, 'rgba(220, 38, 38, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(255, 224, 178, 0.55)';
  ctx.lineWidth = 4;
  for (let row = 42; row <= 214; row += 42) {
    ctx.beginPath();
    for (let x = 24; x <= 232; x += 8) {
      const waveY = row + Math.sin((x / 232) * Math.PI * 6) * 7;
      if (x === 24) ctx.moveTo(x, waveY);
      else ctx.lineTo(x, waveY);
    }
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createWallGlowTexture(THREE) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0.0, 'rgba(249, 115, 22, 0.84)');
  grad.addColorStop(0.55, 'rgba(234, 88, 12, 0.36)');
  grad.addColorStop(1.0, 'rgba(234, 88, 12, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createStackRibbonTexture(THREE) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, 64, 256);

  const edgeGrad = ctx.createLinearGradient(0, 0, 64, 0);
  edgeGrad.addColorStop(0.0, 'rgba(56, 189, 248, 0.0)');
  edgeGrad.addColorStop(0.25, 'rgba(56, 189, 248, 0.48)');
  edgeGrad.addColorStop(0.5, 'rgba(186, 230, 253, 0.88)');
  edgeGrad.addColorStop(0.75, 'rgba(56, 189, 248, 0.48)');
  edgeGrad.addColorStop(1.0, 'rgba(56, 189, 248, 0.0)');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, 0, 64, 256);

  ctx.globalCompositeOperation = 'destination-in';
  const bandGrad = ctx.createLinearGradient(0, 0, 0, 256);
  bandGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.06)');
  bandGrad.addColorStop(0.25, 'rgba(255, 255, 255, 0.92)');
  bandGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.14)');
  bandGrad.addColorStop(0.75, 'rgba(255, 255, 255, 0.92)');
  bandGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0.06)');
  ctx.fillStyle = bandGrad;
  ctx.fillRect(0, 0, 64, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

function createBreezeShimmerTexture(THREE) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, 64, 256);

  const widthGrad = ctx.createLinearGradient(0, 0, 64, 0);
  widthGrad.addColorStop(0.0, 'rgba(14, 165, 233, 0.0)');
  widthGrad.addColorStop(0.3, 'rgba(56, 189, 248, 0.45)');
  widthGrad.addColorStop(0.5, 'rgba(224, 242, 254, 0.92)');
  widthGrad.addColorStop(0.7, 'rgba(56, 189, 248, 0.45)');
  widthGrad.addColorStop(1.0, 'rgba(14, 165, 233, 0.0)');
  ctx.fillStyle = widthGrad;
  ctx.fillRect(0, 0, 64, 256);

  ctx.globalCompositeOperation = 'destination-in';
  const pulseGrad = ctx.createLinearGradient(0, 0, 0, 256);
  pulseGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.05)');
  pulseGrad.addColorStop(0.2, 'rgba(255, 255, 255, 0.85)');
  pulseGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.12)');
  pulseGrad.addColorStop(0.72, 'rgba(255, 255, 255, 0.9)');
  pulseGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0.05)');
  ctx.fillStyle = pulseGrad;
  ctx.fillRect(0, 0, 64, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

function buildScenarioStreams(THREE) {
  const mkPath = (pts, opts) => ({
    closed: false,
    curve: new THREE.CatmullRomCurve3(
      pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      false,
      'catmullrom',
      0.45,
    ),
    ...opts,
  });

  const mkLoop = (pts, opts) => ({
    closed: true,
    curve: new THREE.CatmullRomCurve3(
      pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      true,
      'catmullrom',
      0.5,
    ),
    ...opts,
  });

  // Scenario 0: As-Is RAB with trapped UPVC roof heat, hot rear corridor/dak, and recirculating Lt 1 fans.
  const s0 = [
    mkLoop(
      [
        [-2.2, 7.12, 2.75],
        [2.05, 7.22, 3.15],
        [1.95, 8.15, 6.15],
        [-2.05, 8.1, 6.0],
      ],
      { weight: 56, speed: 0.085, jitter: 0.2, heat: [0.92, 1.0, 0.94], scale: 0.96, wallSensitive: true },
    ),
    mkLoop(
      [
        [-2.1, 6.96, -2.9],
        [1.75, 7.02, -2.75],
        [1.65, 7.62, 1.95],
        [-1.95, 7.58, 1.85],
      ],
      { weight: 50, speed: 0.08, jitter: 0.18, heat: [0.88, 0.98, 0.9], scale: 0.94, wallSensitive: true },
    ),
    mkLoop(
      [
        [-2.05, 4.75, 6.15],
        [1.95, 4.95, 6.05],
        [2.05, 6.38, 3.05],
        [-1.95, 6.32, 2.95],
      ],
      { weight: 48, speed: 0.08, jitter: 0.24, heat: [0.76, 0.9, 0.82], scale: 0.94, wallSensitive: true },
    ),
    mkLoop(
      [
        [-0.65, 4.75, 2.05],
        [1.95, 4.85, 1.85],
        [1.9, 6.38, -2.75],
        [-0.6, 6.32, -2.55],
      ],
      { weight: 46, speed: 0.075, jitter: 0.22, heat: [0.72, 0.88, 0.78], scale: 0.92, wallSensitive: true },
    ),
    mkLoop(
      [
        [-2.75, 4.7, -4.85],
        [-1.2, 4.85, -4.75],
        [-1.18, 6.4, -3.35],
        [-2.72, 6.38, -3.45],
      ],
      { weight: 44, speed: 0.07, jitter: 0.2, heat: [0.82, 0.96, 0.88], scale: 0.92, wallSensitive: true },
    ),
    mkPath(
      [
        [-1.55, 7.45, -3.42],
        [-1.45, 7.62, -4.35],
        [-1.25, 8.02, -5.25],
        [-1.05, 8.55, -6.15],
        [-0.85, 9.05, -7.0],
      ],
      { weight: 44, speed: 0.17, jitter: 0.58, heat: [0.86, 0.98, 0.8], scale: 0.94 },
    ),
    mkLoop(
      [
        [-0.05, 2.88, -0.35],
        [0.68, 2.35, -0.35],
        [0.72, 1.35, 0.28],
        [-0.22, 1.25, 0.45],
        [-0.85, 1.55, -0.45],
        [-0.58, 2.55, -1.05],
      ],
      { weight: 44, speed: 0.18, jitter: 0.24, heat: [0.48, 0.68, 0.56], scale: 0.94 },
    ),
    mkLoop(
      [
        [-1.1, 2.88, -4.65],
        [-1.95, 2.25, -5.85],
        [-2.15, 1.25, -6.2],
        [-1.15, 1.2, -5.15],
        [-0.25, 1.85, -3.85],
        [-0.55, 2.65, -4.15],
      ],
      { weight: 44, speed: 0.17, jitter: 0.24, heat: [0.68, 0.88, 0.76], scale: 0.94 },
    ),
    mkPath(
      [
        [-1.35, 1.9, -2.5],
        [-2.45, 2.45, -1.35],
        [-2.55, 3.85, 0.35],
        [-2.15, 5.25, -1.1],
        [1.15, 5.85, -3.35],
        [1.55, 6.48, -3.85],
      ],
      { weight: 36, speed: 0.095, jitter: 0.26, heat: [0.52, 0.76, 0.9], scale: 0.9 },
    ),
    mkPath(
      [
        [-0.4, 1.65, -17.4],
        [-0.3, 1.85, -14.2],
        [-0.1, 2.25, -11.0],
        [0.35, 3.55, -8.5],
        [0.85, 5.85, -6.6],
        [0.95, 7.9, -5.2],
      ],
      { weight: 38, speed: 0.21, jitter: 0.75, heat: [0.02, 0.14, 0.34], scale: 0.96 },
    ),
  ];

  // Scenario 1: Lv 1 Koreksi Desain with wide casements, boven louvers, white UPVC, and AC sunshade.
  const s1 = [
    mkPath(
      [
        [0.35, 1.85, 8.8],
        [0.2, 1.9, 5.6],
        [0.05, 2.05, 2.3],
        [-0.05, 2.45, -0.35],
        [0.35, 1.95, -1.95],
        [1.35, 3.15, -3.45],
        [1.55, 5.05, -3.75],
        [1.65, 6.45, -3.9],
      ],
      { weight: 62, speed: 0.21, jitter: 0.26, heat: [0.04, 0.3, 0.54], scale: 1.02 },
    ),
    mkPath(
      [
        [-1.1, 1.55, -11.8],
        [-1.15, 1.65, -8.6],
        [-1.15, 1.85, -6.4],
        [-1.1, 2.45, -4.65],
        [-1.65, 2.1, -3.15],
        [-2.45, 3.65, -1.5],
        [0.95, 4.95, -3.55],
        [1.45, 6.35, -3.85],
      ],
      { weight: 56, speed: 0.2, jitter: 0.25, heat: [0.08, 0.38, 0.6], scale: 1.0 },
    ),
    mkPath(
      [
        [0.35, 4.95, 7.2],
        [0.25, 4.95, 5.3],
        [-0.35, 5.1, 3.2],
        [-1.45, 5.2, 1.15],
        [-1.5, 5.35, -2.2],
        [-1.5, 5.45, -5.1],
        [-1.55, 5.65, -7.2],
      ],
      { weight: 56, speed: 0.2, jitter: 0.24, heat: [0.04, 0.36, 0.58], scale: 1.0, wallSensitive: true },
    ),
    mkPath(
      [
        [2.75, 4.85, 1.35],
        [2.25, 4.9, 1.1],
        [0.95, 5.15, 0.2],
        [1.15, 5.65, -1.65],
        [2.25, 5.95, -1.95],
        [2.65, 6.35, -2.4],
        [2.65, 6.85, -3.1],
      ],
      { weight: 54, speed: 0.19, jitter: 0.24, heat: [0.08, 0.36, 0.56], scale: 0.98, wallSensitive: true },
    ),
    mkLoop(
      [
        [-0.05, 2.85, -0.35],
        [0.62, 2.25, -0.25],
        [0.55, 1.4, 0.35],
        [-0.35, 1.35, 0.3],
        [-0.72, 2.15, -0.65],
      ],
      { weight: 36, speed: 0.22, jitter: 0.2, heat: [0.12, 0.32, 0.24], scale: 0.94 },
    ),
    mkLoop(
      [
        [-1.1, 2.85, -4.65],
        [-1.85, 2.15, -5.55],
        [-1.8, 1.35, -5.85],
        [-0.85, 1.35, -4.75],
        [-0.45, 2.25, -4.15],
      ],
      { weight: 36, speed: 0.2, jitter: 0.2, heat: [0.32, 0.58, 0.44], scale: 0.94 },
    ),
    mkLoop(
      [
        [-2.1, 7.12, 2.65],
        [2.0, 7.2, 3.05],
        [1.9, 8.12, 6.1],
        [-2.0, 8.08, 5.95],
      ],
      { weight: 52, speed: 0.09, jitter: 0.2, heat: [0.7, 0.84, 0.76], scale: 0.94 },
    ),
    mkLoop(
      [
        [-2.05, 6.95, -2.9],
        [1.7, 7.0, -2.7],
        [1.65, 7.58, 1.9],
        [-1.95, 7.55, 1.8],
      ],
      { weight: 42, speed: 0.085, jitter: 0.18, heat: [0.66, 0.8, 0.72], scale: 0.92 },
    ),
    mkPath(
      [
        [-1.55, 7.45, -3.42],
        [-1.5, 7.5, -4.45],
        [-1.4, 7.72, -5.65],
        [-1.3, 8.05, -6.95],
      ],
      { weight: 30, speed: 0.21, jitter: 0.52, heat: [0.56, 0.66, 0.44], scale: 0.92 },
    ),
    mkPath(
      [
        [0.45, 1.55, -17.4],
        [0.25, 1.65, -14.5],
        [-0.05, 1.75, -11.6],
        [-0.4, 1.85, -8.8],
      ],
      { weight: 26, speed: 0.22, jitter: 0.65, heat: [0.02, 0.08, 0.18], scale: 0.96 },
    ),
  ];

  // Scenario 2: Lv 2 Foil & Exhaust with vertical West attic vents (zero roof holes), cooker hood, and toilet exhausts.
  const s2 = [
    mkPath(
      [
        [-1.35, 8.05, 5.95],
        [-0.95, 7.82, 3.45],
        [-0.45, 7.56, 0.65],
        [-0.12, 7.46, -1.85],
        [0.05, 7.45, -3.22],
        [0.05, 7.45, -3.55],
        [0.05, 7.52, -4.95],
        [0.05, 7.72, -6.35],
      ],
      { weight: 56, speed: 0.27, jitter: 0.24, ductRange: [0.62, 0.8], heat: [0.52, 0.62, 0.44], scale: 1.0 },
    ),
    mkPath(
      [
        [1.65, 7.95, 4.95],
        [1.45, 7.68, 2.15],
        [1.15, 7.5, -0.55],
        [0.85, 7.45, -2.35],
        [0.78, 7.45, -3.22],
        [0.78, 7.45, -3.55],
        [0.78, 7.54, -4.95],
        [0.78, 7.72, -6.25],
      ],
      { weight: 52, speed: 0.26, jitter: 0.22, ductRange: [0.62, 0.8], heat: [0.48, 0.58, 0.42], scale: 0.98 },
    ),
    mkPath(
      [
        [-2.2, 1.05, -6.3],
        [-2.2, 1.75, -6.3],
        [-2.2, 2.45, -6.32],
        [-2.2, 2.55, -6.78],
        [-2.2, 2.6, -7.55],
        [-2.2, 2.72, -9.15],
      ],
      { weight: 50, speed: 0.28, jitter: 0.14, ductRange: [0.44, 0.72], heat: [0.74, 0.84, 0.48], scale: 1.0 },
    ),
    mkPath(
      [
        [-2.45, 4.85, -4.15],
        [-2.45, 5.75, -4.55],
        [-2.45, 6.1, -5.12],
        [-2.45, 6.15, -5.85],
        [-2.45, 6.28, -7.15],
      ],
      { weight: 22, speed: 0.24, jitter: 0.14, ductRange: [0.48, 0.7], heat: [0.44, 0.52, 0.34], scale: 0.92 },
    ),
    mkPath(
      [
        [-2.45, 1.95, -4.15],
        [-2.45, 2.38, -5.35],
        [-2.45, 2.45, -6.78],
        [-2.45, 2.55, -8.35],
      ],
      { weight: 20, speed: 0.23, jitter: 0.14, ductRange: [0.55, 0.76], heat: [0.42, 0.48, 0.32], scale: 0.9 },
    ),
    mkPath(
      [
        [1.95, 4.9, 3.15],
        [2.55, 5.75, 3.15],
        [3.04, 6.08, 3.15],
        [3.95, 6.18, 3.15],
        [4.85, 6.32, 3.15],
      ],
      { weight: 20, speed: 0.24, jitter: 0.14, ductRange: [0.46, 0.68], heat: [0.42, 0.5, 0.32], scale: 0.9 },
    ),
    mkPath(
      [
        [0.4, 4.95, 7.15],
        [0.3, 4.9, 5.1],
        [-0.35, 5.05, 2.95],
        [-1.45, 5.15, 0.65],
        [-1.5, 5.25, -2.4],
        [-1.5, 5.38, -5.1],
        [-1.55, 5.55, -7.1],
      ],
      { weight: 48, speed: 0.22, jitter: 0.24, heat: [0.02, 0.22, 0.38], scale: 1.0, wallSensitive: true },
    ),
    mkPath(
      [
        [2.72, 4.85, 1.25],
        [2.15, 4.9, 0.95],
        [0.85, 5.05, -0.35],
        [1.15, 5.45, -2.0],
        [2.2, 5.85, -2.15],
        [2.65, 6.35, -2.75],
        [2.55, 6.85, -3.4],
      ],
      { weight: 46, speed: 0.21, jitter: 0.22, heat: [0.04, 0.24, 0.4], scale: 0.98, wallSensitive: true },
    ),
    mkPath(
      [
        [0.35, 1.8, 8.8],
        [0.18, 1.85, 5.3],
        [0.02, 2.0, 2.1],
        [-0.05, 2.4, -0.35],
        [0.45, 1.9, -2.05],
        [1.4, 3.25, -3.55],
        [1.55, 5.15, -3.8],
        [1.65, 6.45, -3.95],
      ],
      { weight: 52, speed: 0.22, jitter: 0.24, heat: [0.03, 0.22, 0.4], scale: 1.0 },
    ),
    mkPath(
      [
        [-0.55, 1.55, -11.5],
        [-0.65, 1.65, -8.5],
        [-0.75, 1.8, -6.3],
        [-1.1, 2.38, -4.65],
        [-1.25, 1.95, -2.95],
        [0.85, 3.15, -3.55],
        [1.45, 5.25, -3.75],
        [1.55, 6.5, -3.95],
      ],
      { weight: 46, speed: 0.21, jitter: 0.24, heat: [0.06, 0.24, 0.42], scale: 0.98 },
    ),
    mkPath(
      [
        [0.5, 1.55, -17.4],
        [0.3, 1.6, -14.2],
        [0.05, 1.7, -10.8],
        [-0.25, 1.8, -7.8],
      ],
      { weight: 38, speed: 0.23, jitter: 0.65, heat: [0.0, 0.06, 0.14], scale: 0.96 },
    ),
  ];

  // Scenario 3: Lv 3 Sweet-Spot Tropis with cross-ventilation + stack exit via 45cm raised skylight gap.
  const s3 = [
    mkPath(
      [
        [-0.25, 1.45, -17.0],
        [-0.45, 1.55, -13.0],
        [-0.7, 1.68, -8.8],
        [-0.95, 1.95, -6.2],
        [-1.1, 2.32, -4.65],
        [0.45, 2.55, -3.95],
        [1.48, 4.45, -3.75],
        [1.58, 6.75, -3.75],
        [1.65, 7.45, -4.35],
        [1.75, 7.62, -5.95],
      ],
      { weight: 66, speed: 0.25, jitter: 0.24, heat: [0.0, 0.18, 0.34], scale: 1.05 },
    ),
    mkPath(
      [
        [0.35, 1.78, 9.8],
        [0.2, 1.82, 6.2],
        [0.05, 1.92, 2.6],
        [-0.05, 2.32, -0.35],
        [0.45, 2.2, -2.2],
        [1.35, 4.15, -3.55],
        [1.58, 6.75, -3.65],
        [2.35, 7.46, -3.65],
        [3.85, 7.72, -3.65],
      ],
      { weight: 64, speed: 0.25, jitter: 0.24, heat: [0.0, 0.16, 0.32], scale: 1.05 },
    ),
    mkPath(
      [
        [1.1, 4.75, 1.45],
        [1.85, 4.95, 0.85],
        [2.62, 5.45, 0.15],
        [2.65, 6.35, -0.95],
        [2.68, 7.38, -1.65],
        [3.45, 7.52, -1.75],
        [4.45, 7.82, -1.85],
      ],
      { weight: 56, speed: 0.24, jitter: 0.2, heat: [0.02, 0.18, 0.34], scale: 1.02 },
    ),
    mkPath(
      [
        [0.35, 4.88, 7.15],
        [0.25, 4.88, 4.95],
        [-0.25, 4.95, 2.55],
        [-1.25, 5.1, 0.15],
        [-0.45, 5.45, -2.35],
        [1.2, 6.45, -3.55],
        [1.75, 7.45, -4.45],
        [2.1, 7.65, -5.9],
      ],
      { weight: 52, speed: 0.23, jitter: 0.22, heat: [0.0, 0.15, 0.28], scale: 1.02 },
    ),
    mkPath(
      [
        [1.85, 2.35, -4.35],
        [2.05, 4.15, -4.2],
        [2.05, 6.35, -4.1],
        [2.05, 7.44, -4.75],
        [2.15, 7.58, -6.15],
      ],
      { weight: 46, speed: 0.25, jitter: 0.2, heat: [0.04, 0.2, 0.34], scale: 1.0 },
    ),
    mkPath(
      [
        [-1.3, 8.0, 5.85],
        [-0.85, 7.78, 3.2],
        [-0.35, 7.55, 0.45],
        [0.05, 7.45, -3.22],
        [0.05, 7.45, -3.58],
        [0.05, 7.55, -5.85],
      ],
      { weight: 38, speed: 0.26, jitter: 0.2, ductRange: [0.62, 0.8], heat: [0.24, 0.34, 0.26], scale: 0.96 },
    ),
    mkPath(
      [
        [1.55, 7.9, 4.75],
        [1.3, 7.64, 1.95],
        [0.98, 7.48, -0.85],
        [0.78, 7.45, -3.22],
        [0.78, 7.45, -3.58],
        [0.78, 7.55, -5.75],
      ],
      { weight: 34, speed: 0.26, jitter: 0.2, ductRange: [0.62, 0.8], heat: [0.22, 0.32, 0.24], scale: 0.95 },
    ),
    mkPath(
      [
        [-2.2, 1.05, -6.3],
        [-2.2, 1.75, -6.3],
        [-2.2, 2.45, -6.32],
        [-2.2, 2.55, -6.78],
        [-2.2, 2.6, -7.55],
        [-2.2, 2.72, -9.15],
      ],
      { weight: 36, speed: 0.28, jitter: 0.14, ductRange: [0.44, 0.72], heat: [0.58, 0.66, 0.34], scale: 0.98 },
    ),
    mkPath(
      [
        [-2.45, 4.85, -4.15],
        [-2.45, 5.75, -4.55],
        [-2.45, 6.1, -5.12],
        [-2.45, 6.18, -7.0],
      ],
      { weight: 22, speed: 0.24, jitter: 0.14, ductRange: [0.48, 0.7], heat: [0.3, 0.36, 0.24], scale: 0.92 },
    ),
    mkPath(
      [
        [-1.35, 1.8, -1.6],
        [-2.45, 2.45, -0.65],
        [-2.55, 4.15, -1.85],
        [-1.75, 5.45, -3.65],
        [-1.55, 5.65, -5.12],
        [-1.55, 5.85, -7.1],
      ],
      { weight: 36, speed: 0.21, jitter: 0.2, heat: [0.06, 0.22, 0.36], scale: 0.98 },
    ),
  ];

  // Scenario 4: Lv 4 All-In Tropis with pergola-cooled West intake + stairwell top stack-booster exhaust.
  const s4 = [
    mkPath(
      [
        [-0.55, 1.85, 0.95],
        [-1.85, 2.05, 0.15],
        [-2.55, 2.75, -0.65],
        [-2.55, 4.25, -2.05],
        [-2.25, 5.65, -3.65],
        [-1.85, 6.32, -4.75],
        [-1.85, 6.35, -5.15],
        [-1.85, 6.4, -6.25],
        [-1.85, 6.52, -7.95],
      ],
      { weight: 58, speed: 0.29, jitter: 0.2, ductRange: [0.64, 0.8], heat: [0.02, 0.18, 0.28], scale: 1.06 },
    ),
    mkPath(
      [
        [-1.2, 2.05, -4.35],
        [-2.2, 3.15, -3.5],
        [-1.85, 4.75, -2.65],
        [-1.65, 5.85, -3.85],
        [-1.85, 6.35, -5.15],
        [-1.85, 6.42, -6.35],
        [-1.85, 6.55, -8.05],
      ],
      { weight: 48, speed: 0.28, jitter: 0.2, ductRange: [0.62, 0.8], heat: [0.04, 0.2, 0.3], scale: 1.04 },
    ),
    mkPath(
      [
        [-0.15, 1.35, -17.5],
        [-0.35, 1.45, -13.4],
        [-0.65, 1.55, -9.2],
        [-0.95, 1.82, -6.3],
        [-1.1, 2.25, -4.65],
        [0.45, 2.5, -3.95],
        [1.48, 4.45, -3.75],
        [1.58, 6.8, -3.75],
        [1.65, 7.46, -4.45],
        [1.75, 7.65, -6.05],
      ],
      { weight: 62, speed: 0.27, jitter: 0.24, heat: [0.0, 0.12, 0.24], scale: 1.06 },
    ),
    mkPath(
      [
        [0.35, 1.75, 10.2],
        [0.2, 1.8, 6.4],
        [0.05, 1.9, 2.7],
        [-0.05, 2.28, -0.35],
        [0.45, 2.18, -2.15],
        [1.38, 4.2, -3.55],
        [1.6, 6.8, -3.65],
        [2.38, 7.48, -3.65],
        [3.95, 7.75, -3.65],
      ],
      { weight: 58, speed: 0.27, jitter: 0.24, heat: [0.0, 0.12, 0.24], scale: 1.05 },
    ),
    mkPath(
      [
        [1.1, 4.7, 1.5],
        [1.85, 4.92, 0.85],
        [2.62, 5.42, 0.15],
        [2.65, 6.38, -0.95],
        [2.68, 7.4, -1.65],
        [3.48, 7.55, -1.75],
        [4.55, 7.85, -1.85],
      ],
      { weight: 52, speed: 0.26, jitter: 0.2, heat: [0.0, 0.14, 0.26], scale: 1.03 },
    ),
    mkPath(
      [
        [0.35, 4.82, 7.2],
        [0.25, 4.85, 4.95],
        [-0.35, 4.95, 2.45],
        [-1.35, 5.15, -0.15],
        [-1.65, 5.65, -2.85],
        [-1.85, 6.35, -5.15],
        [-1.85, 6.48, -7.45],
      ],
      { weight: 48, speed: 0.26, jitter: 0.2, ductRange: [0.68, 0.84], heat: [0.0, 0.12, 0.22], scale: 1.03 },
    ),
    mkPath(
      [
        [-1.3, 8.0, 5.85],
        [-0.85, 7.78, 3.2],
        [-0.35, 7.55, 0.45],
        [0.05, 7.45, -3.22],
        [0.05, 7.45, -3.58],
        [0.05, 7.55, -5.85],
      ],
      { weight: 34, speed: 0.27, jitter: 0.18, ductRange: [0.62, 0.8], heat: [0.18, 0.26, 0.2], scale: 0.96 },
    ),
    mkPath(
      [
        [1.55, 7.9, 4.75],
        [1.3, 7.64, 1.95],
        [0.98, 7.48, -0.85],
        [0.78, 7.45, -3.22],
        [0.78, 7.45, -3.58],
        [0.78, 7.55, -5.75],
      ],
      { weight: 30, speed: 0.27, jitter: 0.18, ductRange: [0.62, 0.8], heat: [0.16, 0.24, 0.18], scale: 0.95 },
    ),
    mkPath(
      [
        [-2.2, 1.05, -6.3],
        [-2.2, 1.75, -6.3],
        [-2.2, 2.45, -6.32],
        [-2.2, 2.55, -6.78],
        [-2.2, 2.6, -7.55],
        [-2.2, 2.72, -9.15],
      ],
      { weight: 34, speed: 0.29, jitter: 0.14, ductRange: [0.44, 0.72], heat: [0.5, 0.56, 0.28], scale: 0.98 },
    ),
    mkPath(
      [
        [-2.45, 4.85, -4.15],
        [-2.45, 5.75, -4.55],
        [-2.45, 6.1, -5.12],
        [-2.45, 6.2, -7.1],
      ],
      { weight: 26, speed: 0.25, jitter: 0.14, ductRange: [0.48, 0.7], heat: [0.24, 0.28, 0.2], scale: 0.92 },
    ),
  ];

  return [s0, s1, s2, s3, s4];
}

function allocateParticles(streams, rng) {
  const totalWeight = streams.reduce((acc, s) => acc + s.weight, 0);
  const particles = [];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    let pick = ((i + 0.5) / PARTICLE_COUNT) * totalWeight;
    let streamIdx = 0;
    while (streamIdx < streams.length - 1 && pick > streams[streamIdx].weight) {
      pick -= streams[streamIdx].weight;
      streamIdx += 1;
    }
    const stream = streams[streamIdx];
    const phase = rng();
    const angle = rng() * Math.PI * 2;
    const radial = (0.2 + 0.8 * Math.sqrt(rng())) * stream.jitter;

    particles.push({
      streamIdx,
      t: phase,
      speedScale: 0.84 + rng() * 0.34,
      ox: Math.cos(angle) * radial,
      oy: (rng() - 0.5) * radial * 0.72,
      oz: Math.sin(angle) * radial,
      wobblePhase: rng() * Math.PI * 2,
      wobbleFreq: 1.4 + rng() * 1.4,
      sizeScale: stream.scale * (0.88 + rng() * 0.24),
    });
  }

  return particles;
}

function createWallAxialFan(THREE, opts) {
  const {
    x,
    y,
    z,
    radius = 0.16,
    bladeCount = 5,
    bladeColor = 0x38bdf8,
    ringColor = 0xfb923c,
    ringCount = 2,
    includeDischargeRings = false,
  } = opts;

  const root = new THREE.Group();
  root.position.set(x, y, z);

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0xf0ede6,
    roughness: 0.42,
    metalness: 0.18,
  });
  const shroudMat = new THREE.MeshStandardMaterial({
    color: 0x9aa3ad,
    roughness: 0.35,
    metalness: 0.65,
    side: THREE.DoubleSide,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x262422,
    roughness: 0.55,
    metalness: 0.35,
  });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: bladeColor,
    roughness: 0.34,
    metalness: 0.2,
    side: THREE.DoubleSide,
  });

  const frameSize = radius * 2.4;
  const plate = new THREE.Mesh(new THREE.BoxGeometry(frameSize, frameSize, 0.036), frameMat);
  plate.position.z = 0.06;
  root.add(plate);

  const shroud = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, 0.22, 20, 1, true),
    shroudMat,
  );
  shroud.rotation.x = Math.PI * 0.5;
  shroud.position.z = 0.02;
  root.add(shroud);

  const trimRing = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.014, 8, 22), shroudMat);
  trimRing.position.z = 0.12;
  root.add(trimRing);

  for (let i = 0; i < 4; i++) {
    const strut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, radius * 1.9, 6),
      darkMat,
    );
    strut.rotation.z = (i * Math.PI) / 4;
    strut.position.z = 0.06;
    root.add(strut);
  }

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.24, radius * 0.24, 0.07, 12),
    darkMat,
  );
  hub.rotation.x = Math.PI * 0.5;
  hub.position.z = 0.04;
  root.add(hub);

  const rotor = new THREE.Group();
  rotor.position.z = 0.02;
  const bladeGeo = new THREE.BoxGeometry(radius * 0.32, radius * 0.78, 0.009);
  for (let i = 0; i < bladeCount; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.z = (i * Math.PI * 2) / bladeCount;
    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    blade.position.y = radius * 0.48;
    blade.rotation.y = 0.38;
    pivot.add(blade);
    rotor.add(pivot);
  }
  root.add(rotor);

  const suctionRings = [];
  for (let i = 0; i < ringCount; i++) {
    const ringMat = new THREE.MeshBasicMaterial({
      color: ringColor,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius * 0.82, radius * 1.0, 24),
      ringMat,
    );
    ring.position.z = 0.22 + i * 0.22;
    ring.renderOrder = 2;
    root.add(ring);
    suctionRings.push({ mesh: ring, mat: ringMat, phaseOffset: 0.12 + i / ringCount });
  }

  const dischargeRings = [];
  if (includeDischargeRings) {
    for (let i = 0; i < 2; i++) {
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.32,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.76, radius * 0.94, 24),
        ringMat,
      );
      ring.position.z = -0.22 - i * 0.28;
      ring.renderOrder = 2;
      root.add(ring);
      dischargeRings.push({ mesh: ring, mat: ringMat, phaseOffset: 0.2 + i * 0.5 });
    }
  }

  return {
    root,
    rotor,
    suctionRings,
    dischargeRings,
    setTheme(isDark) {
      frameMat.color.setHex(isDark ? 0xdbe2ea : 0xf0ede6);
      shroudMat.color.setHex(isDark ? 0xb4bec8 : 0x9aa3ad);
      const suctionHex = isDark ? 0xfb923c : 0xea580c;
      for (const r of suctionRings) r.mat.color.setHex(suctionHex);
      const dischargeHex = isDark ? 0x38bdf8 : 0x0284c7;
      for (const r of dischargeRings) r.mat.color.setHex(dischargeHex);
    },
  };
}

function buildLevel2ExhaustHardware(THREE) {
  const group = new THREE.Group();
  group.name = 'bekasi-lv2-exhausts';

  // Attic fans sit clear of the 3 outdoor AC units (x=-2.35, -1.55, -0.75) on the z=-3.30 West wall.
  const atticFanLeft = createWallAxialFan(THREE, {
    x: 0.05,
    y: 7.45,
    z: -3.3,
    radius: 0.16,
    bladeCount: 5,
    bladeColor: 0x38bdf8,
    ringColor: 0xfb923c,
    ringCount: 2,
  });
  const atticFanRight = createWallAxialFan(THREE, {
    x: 0.78,
    y: 7.45,
    z: -3.3,
    radius: 0.16,
    bladeCount: 5,
    bladeColor: 0x38bdf8,
    ringColor: 0xfb923c,
    ringCount: 2,
  });

  const kitchenFan = createWallAxialFan(THREE, {
    x: -2.2,
    y: 2.55,
    z: -6.78,
    radius: 0.14,
    bladeCount: 5,
    bladeColor: 0xf59e0b,
    ringColor: 0xf97316,
    ringCount: 2,
  });

  const toiletFan = createWallAxialFan(THREE, {
    x: -2.45,
    y: 6.1,
    z: -5.13,
    radius: 0.115,
    bladeCount: 4,
    bladeColor: 0x38bdf8,
    ringColor: 0xfb923c,
    ringCount: 1,
  });

  group.add(atticFanLeft.root, atticFanRight.root, kitchenFan.root, toiletFan.root);

  // Subtle upward suction rings above the Dapur stovetop (-2.2, 1.05, -6.3) into the cooker hood.
  const hoodRings = [];
  for (let i = 0; i < 2; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xea580c,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.22, 20), mat);
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.set(-2.2, 1.45 + i * 0.45, -6.3);
    ring.renderOrder = 2;
    group.add(ring);
    hoodRings.push({ mesh: ring, mat, offset: i * 0.5 });
  }

  const allFans = [atticFanLeft, atticFanRight, kitchenFan, toiletFan];

  return {
    group,
    update(dt, elapsed) {
      atticFanLeft.rotor.rotation.z -= dt * 15.5;
      atticFanRight.rotor.rotation.z -= dt * 15.0;
      kitchenFan.rotor.rotation.z -= dt * 17.0;
      toiletFan.rotor.rotation.z -= dt * 13.5;

      for (const fan of allFans) {
        for (const r of fan.suctionRings) {
          const p = (elapsed * 1.08 + r.phaseOffset) % 1;
          r.mesh.position.z = 0.56 - p * 0.4;
          const s = 1.24 - p * 0.38;
          r.mesh.scale.set(s, s, 1);
          r.mat.opacity = Math.sin(p * Math.PI) * 0.36;
        }
      }

      for (const r of hoodRings) {
        const p = (elapsed * 0.95 + r.offset) % 1;
        r.mesh.position.y = 1.25 + p * 1.1;
        const s = 1.15 - p * 0.32;
        r.mesh.scale.set(s, s, 1);
        r.mat.opacity = Math.sin(p * Math.PI) * 0.36;
      }
    },
    setTheme(isDark) {
      for (const fan of allFans) fan.setTheme(isDark);
      const hoodHex = isDark ? 0xfb923c : 0xea580c;
      for (const r of hoodRings) r.mat.color.setHex(hoodHex);
    },
  };
}

function createRibbonMesh(THREE, curve, width, material, sideRef = [0, 0, 1]) {
  const segments = 26;
  const positions = [];
  const uvs = [];
  const indices = [];
  const side = new THREE.Vector3();
  const refVec = new THREE.Vector3(sideRef[0], sideRef[1], sideRef[2]);

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    side.crossVectors(tangent, refVec);
    if (side.lengthSq() < 1e-4) side.set(1, 0, 0);
    else side.normalize();

    const halfW = width * (0.42 + 0.58 * Math.sin(t * Math.PI));
    const lx = p.x - side.x * halfW;
    const ly = p.y - side.y * halfW;
    const lz = p.z - side.z * halfW;
    const rx = p.x + side.x * halfW;
    const ry = p.y + side.y * halfW;
    const rz = p.z + side.z * halfW;

    positions.push(lx, ly, lz, rx, ry, rz);
    uvs.push(0, t * 1.8, 1, t * 1.8);

    if (i < segments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, material);
}

function buildLevel3SkylightRibbons(THREE) {
  const group = new THREE.Group();
  group.name = 'bekasi-lv3-skylight-ribbons';

  const ribbonTex = createStackRibbonTexture(THREE);
  const ribbonMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    map: ribbonTex,
    transparent: true,
    opacity: 0.5,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // Convective plumes rise inside Void Tengah & Void Utara and escape sideways out the 45cm skylight gap.
  const ribbonSpecs = [
    {
      pts: [
        [1.15, 5.95, -4.2],
        [1.25, 7.15, -4.25],
        [1.3, 7.48, -4.95],
        [1.35, 7.72, -6.1],
      ],
      ref: [1, 0, 0],
    },
    {
      pts: [
        [2.05, 5.95, -4.15],
        [2.1, 7.18, -4.25],
        [2.15, 7.48, -4.95],
        [2.2, 7.75, -6.05],
      ],
      ref: [1, 0, 0],
    },
    {
      pts: [
        [1.65, 5.95, -3.45],
        [2.05, 7.15, -3.5],
        [2.85, 7.48, -3.55],
        [3.95, 7.78, -3.6],
      ],
      ref: [0, 0, 1],
    },
    {
      pts: [
        [1.2, 6.05, -2.95],
        [1.55, 7.18, -2.85],
        [2.45, 7.48, -2.75],
        [3.75, 7.82, -2.65],
      ],
      ref: [0, 0, 1],
    },
    {
      pts: [
        [2.65, 5.85, 0.85],
        [2.68, 7.15, 0.8],
        [3.25, 7.48, 0.75],
        [4.15, 7.8, 0.7],
      ],
      ref: [0, 0, 1],
    },
    {
      pts: [
        [2.65, 5.85, -1.45],
        [2.68, 7.15, -1.5],
        [3.28, 7.48, -1.55],
        [4.2, 7.82, -1.6],
      ],
      ref: [0, 0, 1],
    },
  ];

  for (const spec of ribbonSpecs) {
    const curve = new THREE.CatmullRomCurve3(
      spec.pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    );
    const mesh = createRibbonMesh(THREE, curve, 0.24, ribbonMat, spec.ref);
    mesh.renderOrder = 1;
    group.add(mesh);
  }

  const voidRings = [];
  for (let i = 0; i < 3; i++) {
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.5, 24), ringMat);
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.set(1.65, 5.1 + i * 0.72, -3.75);
    ring.renderOrder = 1;
    group.add(ring);
    voidRings.push({ mesh: ring, mat: ringMat, offset: 0.12 + i / 3 });
  }

  return {
    group,
    update(dt, elapsed) {
      if (ribbonTex) {
        ribbonTex.offset.y -= dt * 0.62;
      }
      for (const r of voidRings) {
        const p = (elapsed * 0.44 + r.offset) % 1;
        r.mesh.position.y = 4.65 + p * 2.75;
        const s = 0.74 + p * 0.65;
        r.mesh.scale.set(s, s, 1);
        r.mat.opacity = Math.sin(p * Math.PI) * 0.34;
      }
    },
    setTheme(isDark) {
      ribbonMat.color.setHex(isDark ? 0x7dd3fc : 0x0284c7);
      ribbonMat.opacity = isDark ? 0.56 : 0.46;
      const ringHex = isDark ? 0x38bdf8 : 0x0284c7;
      for (const r of voidRings) r.mat.color.setHex(ringHex);
    },
  };
}

function buildLevel4BoosterAndCanalHardware(THREE) {
  const group = new THREE.Group();
  group.name = 'bekasi-lv4-booster-canal';

  // High-static stairwell stack-booster exhaust at top of rear corridor West wall (x=-1.85, y=6.35, z=-5.15).
  const boosterFan = createWallAxialFan(THREE, {
    x: -1.85,
    y: 6.35,
    z: -5.15,
    radius: 0.19,
    bladeCount: 6,
    bladeColor: 0x0ea5e9,
    ringColor: 0x38bdf8,
    ringCount: 3,
    includeDischargeRings: true,
  });
  group.add(boosterFan.root);

  const breezeTex = createBreezeShimmerTexture(THREE);
  const breezeMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    map: breezeTex,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // Shimmering cooling breeze ribbons gliding off Kali Irigasi Sawah (z<-10.925) into the shaded backyard.
  const breezePaths = [
    [
      [-2.1, 1.05, -17.4],
      [-2.0, 1.22, -13.6],
      [-1.75, 1.38, -10.2],
      [-1.45, 1.55, -7.2],
    ],
    [
      [-0.85, 1.35, -17.8],
      [-0.9, 1.48, -14.0],
      [-0.95, 1.62, -10.4],
      [-0.9, 1.78, -7.0],
    ],
    [
      [0.35, 1.15, -17.5],
      [0.2, 1.35, -13.8],
      [0.0, 1.55, -10.2],
      [-0.15, 1.75, -7.1],
    ],
    [
      [1.55, 1.4, -17.2],
      [1.35, 1.55, -13.5],
      [1.15, 1.7, -10.1],
      [0.95, 1.85, -7.2],
    ],
    [
      [-0.25, 2.05, -16.8],
      [-0.35, 2.15, -13.2],
      [-0.45, 2.22, -9.8],
      [-0.55, 2.28, -7.2],
    ],
  ];

  const breezeMeshes = [];
  for (let i = 0; i < breezePaths.length; i++) {
    const curve = new THREE.CatmullRomCurve3(
      breezePaths[i].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    );
    const mesh = createRibbonMesh(THREE, curve, 0.34, breezeMat, [0, 1, 0]);
    mesh.renderOrder = 1;
    group.add(mesh);
    breezeMeshes.push({ mesh, phase: i * 1.15 });
  }

  return {
    group,
    update(dt, elapsed) {
      boosterFan.rotor.rotation.z -= dt * 18.5;

      for (const r of boosterFan.suctionRings) {
        const p = (elapsed * 1.2 + r.phaseOffset) % 1;
        r.mesh.position.z = 0.85 - p * 0.68;
        const s = 1.3 - p * 0.42;
        r.mesh.scale.set(s, s, 1);
        r.mat.opacity = Math.sin(p * Math.PI) * 0.4;
      }

      for (const r of boosterFan.dischargeRings) {
        const p = (elapsed * 1.25 + r.phaseOffset) % 1;
        r.mesh.position.z = -0.16 - p * 0.85;
        const s = 0.85 + p * 0.55;
        r.mesh.scale.set(s, s, 1);
        r.mat.opacity = Math.sin(p * Math.PI) * 0.36;
      }

      if (breezeTex) {
        breezeTex.offset.y -= dt * 0.55;
      }
      for (const b of breezeMeshes) {
        b.mesh.position.y = Math.sin(elapsed * 1.6 + b.phase) * 0.08;
      }
    },
    setTheme(isDark) {
      boosterFan.setTheme(isDark);
      const suctionHex = isDark ? 0x38bdf8 : 0x0284c7;
      for (const r of boosterFan.suctionRings) r.mat.color.setHex(suctionHex);
      breezeMat.color.setHex(isDark ? 0x7dd3fc : 0x0284c7);
      breezeMat.opacity = isDark ? 0.48 : 0.38;
    },
  };
}

function buildRadiantHeatSystem(THREE) {
  const group = new THREE.Group();
  group.name = 'bekasi-radiant-heat';

  const waveTex = createHeatWaveTexture(THREE);
  const wallTex = createWallGlowTexture(THREE);

  const roofWaves = [];
  const roofWaveSpecs = [
    { x: 0.0, z: 4.55, w: 4.85, d: 3.7, phase: 0.14 },
    { x: 0.0, z: 4.55, w: 4.85, d: 3.7, phase: 0.47 },
    { x: 0.0, z: 4.55, w: 4.85, d: 3.7, phase: 0.8 },
    { x: -0.35, z: -0.45, w: 4.5, d: 4.9, phase: 0.28 },
    { x: -0.35, z: -0.45, w: 4.5, d: 4.9, phase: 0.78 },
  ];

  for (const spec of roofWaveSpecs) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xea580c,
      map: waveTex,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(spec.w, spec.d), mat);
    // Tilt parallel to the UPVC monopitch roof sloping upward toward +Z.
    plane.rotation.x = -Math.PI * 0.5 - ROOF_SLOPE_ANGLE;
    plane.position.set(spec.x, roofYAtZ(spec.z) - 0.18, spec.z);
    plane.renderOrder = 1;
    group.add(plane);
    roofWaves.push({ mesh: plane, mat, baseY: roofYAtZ(spec.z) - 0.18, ...spec });
  }

  const chevronGeo = new THREE.ConeGeometry(0.12, 0.3, 6);
  const roofChevrons = [];
  const chevronCoords = [
    [-1.45, 5.65, 0.14],
    [0.0, 5.55, 0.32],
    [1.45, 5.45, 0.52],
    [-1.35, 3.6, 0.72],
    [0.95, 3.55, 0.24],
    [-0.45, 1.55, 0.44],
    [1.25, 1.35, 0.64],
    [-0.55, -0.65, 0.82],
    [1.15, -1.65, 0.36],
    [-1.5, -1.95, 0.58],
  ];

  for (const [x, z, phase] of chevronCoords) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xdc2626,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(chevronGeo, mat);
    mesh.rotation.x = Math.PI;
    mesh.position.set(x, roofYAtZ(z) - 0.16, z);
    mesh.renderOrder = 2;
    group.add(mesh);
    roofChevrons.push({ mesh, mat, x, z, phase, topY: roofYAtZ(z) - 0.16 });
  }

  // Dak Beton Toren radiant sheet (x: -3.00..+1.05, z: -5.10..-3.225, y: 6.90).
  const dakGroup = new THREE.Group();
  const dakGlowMat = new THREE.MeshBasicMaterial({
    color: 0xf97316,
    map: waveTex,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const dakPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.95, 1.82), dakGlowMat);
  dakPlane.rotation.x = -Math.PI * 0.5;
  dakPlane.position.set(-0.98, 6.96, -4.16);
  dakPlane.renderOrder = 1;
  dakGroup.add(dakPlane);

  const dakArrows = [];
  const dakArrowCoords = [
    [-2.35, 6.86, -4.35, 0.15],
    [-1.4, 6.86, -4.05, 0.4],
    [-0.45, 6.86, -4.35, 0.65],
    [0.45, 6.86, -4.1, 0.88],
  ];
  for (const [x, y, z, phase] of dakArrowCoords) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xea580c,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(chevronGeo, mat);
    mesh.rotation.x = Math.PI;
    mesh.position.set(x, y, z);
    mesh.renderOrder = 2;
    dakGroup.add(mesh);
    dakArrows.push({ mesh, mat, baseX: x, baseY: y, baseZ: z, phase });
  }
  group.add(dakGroup);

  const makeWallZone = (planeSize, planePos, planeRotY, arrows, axisDir) => {
    const zoneGroup = new THREE.Group();
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      map: wallTex,
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    const glowPlane = new THREE.Mesh(new THREE.PlaneGeometry(planeSize[0], planeSize[1]), glowMat);
    glowPlane.position.set(planePos[0], planePos[1], planePos[2]);
    glowPlane.rotation.y = planeRotY;
    glowPlane.renderOrder = 1;
    zoneGroup.add(glowPlane);

    const arrowGeo = new THREE.ConeGeometry(0.115, 0.32, 6);
    const dirVec = new THREE.Vector3(axisDir[0], axisDir[1], axisDir[2]).normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirVec);

    const arrowItems = arrows.map(([x, y, z, phase]) => {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xea580c,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(arrowGeo, mat);
      mesh.quaternion.copy(quat);
      mesh.position.set(x, y, z);
      mesh.renderOrder = 2;
      zoneGroup.add(mesh);
      return { mesh, mat, baseX: x, baseY: y, baseZ: z, phase };
    });

    group.add(zoneGroup);
    return { zoneGroup, glowMat, arrows: arrowItems, dirVec };
  };

  // Lt 2 West rear wall (corridor & Toilet Lt 2 at z=-5.15).
  const westUpperZone = makeWallZone(
    [3.85, 3.05],
    [-1.08, 5.2, -5.16],
    Math.PI,
    [
      [-2.45, 5.55, -6.15, 0.14],
      [-1.45, 5.65, -6.15, 0.42],
      [-0.35, 5.5, -6.15, 0.72],
      [-1.85, 4.35, -6.15, 0.28],
    ],
    [0, -0.14, 1],
  );

  // Lt 1 Dapur West rear wall (z=-6.78, shaded by rear pergola in Lv 4).
  const westLowerZone = makeWallZone(
    [3.7, 2.75],
    [-1.15, 1.72, -6.78],
    Math.PI,
    [
      [-2.35, 2.15, -7.75, 0.2],
      [-1.15, 2.2, -7.75, 0.52],
      [-0.05, 2.1, -7.75, 0.82],
    ],
    [0, -0.12, 1],
  );

  // North exposed Lt 2 wall above the 1-story North neighbor (Kamar Anak 01 & 02 at x=+2.35).
  const northAnakZone = makeWallZone(
    [5.45, 2.95],
    [2.36, 5.22, -0.35],
    Math.PI * 0.5,
    [
      [3.35, 5.75, 1.55, 0.16],
      [3.35, 5.65, -0.25, 0.44],
      [3.35, 5.6, -2.05, 0.72],
      [3.35, 4.45, 0.65, 0.3],
    ],
    [-1, -0.14, 0],
  );

  // North exposed Lt 2 flank of Kamar Utama (x=+3.05, z=+2.55..+6.55).
  const northUtamaZone = makeWallZone(
    [3.9, 2.95],
    [3.05, 5.22, 4.55],
    Math.PI * 0.5,
    [
      [4.02, 5.7, 5.65, 0.22],
      [4.02, 5.65, 3.65, 0.64],
      [4.02, 4.45, 4.65, 0.46],
    ],
    [-1, -0.14, 0],
  );

  // East front Kamar Utama glass facade (z=+6.72, peaks in morning sun).
  const eastGlassZone = makeWallZone(
    [5.1, 2.95],
    [0.0, 5.22, 6.72],
    0,
    [
      [-1.75, 5.7, 7.68, 0.15],
      [-0.35, 5.75, 7.68, 0.4],
      [1.05, 5.7, 7.68, 0.66],
      [0.35, 4.55, 7.68, 0.85],
    ],
    [0, -0.16, -1],
  );

  const allWallZones = [westUpperZone, westLowerZone, northAnakZone, northUtamaZone, eastGlassZone];
  let isDarkTheme = false;

  const updateWallZone = (zone, intensity, elapsed) => {
    const clamped = Math.min(1.15, intensity);
    const active = clamped > 0.05;
    zone.zoneGroup.visible = active;
    if (!active) return;

    const pulse = 0.88 + 0.12 * Math.sin(elapsed * 2.2);
    zone.glowMat.opacity = Math.min(0.62, clamped * (isDarkTheme ? 0.44 : 0.36) * pulse);
    const travel = 0.85;

    for (const a of zone.arrows) {
      const p = (elapsed * 0.65 + a.phase) % 1;
      a.mesh.position.set(
        a.baseX + zone.dirVec.x * p * travel,
        a.baseY + zone.dirVec.y * p * travel,
        a.baseZ + zone.dirVec.z * p * travel,
      );
      a.mat.opacity = Math.sin(p * Math.PI) * Math.min(1, clamped) * (isDarkTheme ? 0.88 : 0.78);
    }
  };

  return {
    group,
    update(elapsed, scenarioIndex, sunKey, paintPalette) {
      const sunExp = SUN_EXPOSURE[sunKey] || SUN_EXPOSURE.midday;
      const mod = SCENARIO_THERMAL_MOD[scenarioIndex] || SCENARIO_THERMAL_MOD[0];
      const paint = PAINT_THERMAL_MOD[paintPalette] || PAINT_THERMAL_MOD.original3d;

      const roofIntensity = sunExp.roof * mod.roof * paint.roof;
      const showRoofHeat = roofIntensity > 0.04;

      for (const w of roofWaves) {
        w.mesh.visible = showRoofHeat;
        if (!showRoofHeat) continue;

        const p = (elapsed * 0.42 + w.phase) % 1;
        if (mod.foilMode === 'foil') {
          // 8-10mm foil above the y=6.75 ceiling stops downward radiation and reflects it into the plenum.
          const foilFloorY = 6.92;
          const drop = Math.max(0.28, w.baseY - foilFloorY);
          if (p < 0.56) {
            const sub = p / 0.56;
            w.mesh.position.y = w.baseY - sub * drop;
            w.mat.opacity = Math.sin(sub * Math.PI * 0.85) * Math.min(0.85, roofIntensity * (isDarkTheme ? 1.05 : 0.9));
          } else {
            const sub = (p - 0.56) / 0.44;
            w.mesh.position.y = foilFloorY + sub * (drop * 0.7);
            w.mat.opacity = (1 - sub) * 0.65 * Math.min(0.85, roofIntensity * (isDarkTheme ? 1.05 : 0.9));
          }
        } else {
          const dropSpan = mod.foilMode === 'whiteUpvc' ? 1.85 : 2.25;
          w.mesh.position.y = w.baseY - p * dropSpan;
          w.mat.opacity = Math.sin(p * Math.PI) * Math.min(0.65, roofIntensity * (isDarkTheme ? 0.56 : 0.48));
        }
      }

      for (const c of roofChevrons) {
        c.mesh.visible = showRoofHeat;
        if (!showRoofHeat) continue;

        const p = (elapsed * 0.55 + c.phase) % 1;
        if (mod.foilMode === 'foil') {
          const foilBounceY = 6.96;
          const drop = Math.max(0.2, c.topY - foilBounceY);
          if (p < 0.54) {
            const sub = p / 0.54;
            c.mesh.position.y = c.topY - sub * drop;
            c.mesh.rotation.x = Math.PI;
            c.mat.opacity = Math.sin(sub * Math.PI * 0.85) * Math.min(0.95, roofIntensity * 2.2);
          } else {
            const sub = (p - 0.54) / 0.46;
            c.mesh.position.y = foilBounceY + sub * (drop * 0.72);
            c.mesh.rotation.x = 0;
            c.mat.opacity = (1 - sub) * 0.75 * Math.min(0.95, roofIntensity * 2.2);
          }
        } else {
          const dropSpan = mod.foilMode === 'whiteUpvc' ? 1.8 : 2.25;
          c.mesh.rotation.x = Math.PI;
          c.mesh.position.y = c.topY - p * dropSpan;
          c.mat.opacity = Math.sin(p * Math.PI) * Math.min(1, roofIntensity) * (isDarkTheme ? 0.9 : 0.82);
        }
      }

      const dakIntensity = sunExp.dakToren * mod.dakToren * paint.dakToren;
      const showDak = dakIntensity > 0.05;
      dakGroup.visible = showDak;
      if (showDak) {
        const pulse = 0.86 + 0.14 * Math.sin(elapsed * 2.1 + 0.7);
        dakGlowMat.opacity = Math.min(0.64, dakIntensity * (isDarkTheme ? 0.52 : 0.44) * pulse);
        for (const a of dakArrows) {
          const p = (elapsed * 0.58 + a.phase) % 1;
          a.mesh.position.set(a.baseX, a.baseY - p * 1.15, a.baseZ);
          a.mat.opacity = Math.sin(p * Math.PI) * Math.min(1, dakIntensity) * (isDarkTheme ? 0.86 : 0.76);
        }
      }

      updateWallZone(westUpperZone, sunExp.westWall * mod.westUpper * paint.westWall, elapsed);
      updateWallZone(westLowerZone, sunExp.westWall * mod.westLower * paint.westWall, elapsed);
      updateWallZone(northAnakZone, sunExp.northWall * mod.northWall * paint.northWall, elapsed);
      updateWallZone(northUtamaZone, sunExp.northWall * mod.northWall * paint.northWall, elapsed);
      updateWallZone(eastGlassZone, sunExp.eastGlass * mod.eastGlass * paint.eastGlass, elapsed);
    },
    setTheme(isDark) {
      isDarkTheme = Boolean(isDark);
      const waveHex = isDarkTheme ? 0xfb923c : 0xea580c;
      const chevronHex = isDarkTheme ? 0xf87171 : 0xdc2626;
      const wallHex = isDarkTheme ? 0xfb923c : 0xea580c;

      for (const w of roofWaves) w.mat.color.setHex(waveHex);
      for (const c of roofChevrons) c.mat.color.setHex(chevronHex);
      dakGlowMat.color.setHex(waveHex);
      for (const a of dakArrows) a.mat.color.setHex(wallHex);
      for (const z of allWallZones) {
        z.glowMat.color.setHex(wallHex);
        for (const a of z.arrows) a.mat.color.setHex(wallHex);
      }
    },
  };
}

function buildSunSystem(THREE, scene) {
  const group = new THREE.Group();
  group.name = 'bekasi-sun-visual-rig';

  const coreMat = new THREE.MeshBasicMaterial({ color: 0xfff3d6 });
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.72, 20, 16), coreMat);
  group.add(core);

  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xffd17a,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.18, 18, 14), haloMat);
  group.add(halo);

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.94, 1.04, 32), ringMat);
  group.add(ring);

  const beamMat = new THREE.LineDashedMaterial({
    color: 0xd97706,
    dashSize: 0.52,
    gapSize: 0.34,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });

  const tipGeo = new THREE.ConeGeometry(0.14, 0.38, 6);
  const tipMat = new THREE.MeshBasicMaterial({
    color: 0xd97706,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });

  const beams = [];
  const beamTips = [];
  for (let i = 0; i < 3; i++) {
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 12, 0),
      new THREE.Vector3(0, 6, 0),
    ]);
    const line = new THREE.Line(geo, beamMat);
    line.computeLineDistances();
    group.add(line);
    beams.push(line);

    const tip = new THREE.Mesh(tipGeo, tipMat);
    tip.renderOrder = 2;
    group.add(tip);
    beamTips.push(tip);
  }

  // Own directional light yields to zero when the host scene already supplies one.
  let ownDirLight = null;
  if (scene) {
    ownDirLight = new THREE.DirectionalLight(0xfff3d6, 0);
    ownDirLight.castShadow = true;
    ownDirLight.shadow.mapSize.width = 1024;
    ownDirLight.shadow.mapSize.height = 1024;
    ownDirLight.shadow.camera.near = 2;
    ownDirLight.shadow.camera.far = 48;
    const d = 14;
    ownDirLight.shadow.camera.left = -d;
    ownDirLight.shadow.camera.right = d;
    ownDirLight.shadow.camera.top = d;
    ownDirLight.shadow.camera.bottom = -d;
    ownDirLight.shadow.bias = -0.0005;
    scene.add(ownDirLight);
  }

  const centerVec = new THREE.Vector3(...SUN_ORBIT_CENTER);
  const initialCfg = getSunConfig('midday');
  const currentDir = new THREE.Vector3(...initialCfg.direction).normalize();
  const targetDir = currentDir.clone();
  const currentTargets = SUN_BEAM_TARGETS.midday.map((p) => new THREE.Vector3(...p));
  const goalTargets = SUN_BEAM_TARGETS.midday.map((p) => new THREE.Vector3(...p));
  const currentColor = new THREE.Color(initialCfg.color);
  const targetColor = new THREE.Color(initialCfg.color);
  let currentIntensity = initialCfg.intensity;
  let targetIntensity = initialCfg.intensity;
  let isDarkTheme = false;
  let verifiedOnFrame = false;
  let hasExternalDirLight = false;

  const visualPos = new THREE.Vector3();
  const beamStart = new THREE.Vector3();
  const beamDelta = new THREE.Vector3();
  const upAxis = new THREE.Vector3(0, 1, 0);
  const tipPos = new THREE.Vector3();

  const detectExternalLight = () => {
    if (!scene || !ownDirLight) return;
    hasExternalDirLight = false;
    scene.traverse((obj) => {
      if (obj !== ownDirLight && obj.isDirectionalLight) {
        hasExternalDirLight = true;
      }
    });
  };

  const applyVisualState = () => {
    visualPos.copy(currentDir).multiplyScalar(SUN_ORBIT_RADIUS).add(centerVec);
    if (visualPos.y > MAX_SUN_VISUAL_Y) {
      visualPos.y = MAX_SUN_VISUAL_Y;
    }

    core.position.copy(visualPos);
    halo.position.copy(visualPos);
    ring.position.copy(visualPos);
    ring.lookAt(centerVec);

    coreMat.color.copy(currentColor);
    haloMat.color.copy(currentColor);

    for (let i = 0; i < beams.length; i++) {
      const target = currentTargets[i];
      beamDelta.subVectors(target, visualPos);
      const len = beamDelta.length();
      if (len > 1.4) {
        beamDelta.divideScalar(len);
        beamStart.copy(visualPos).addScaledVector(beamDelta, 1.35);
      } else {
        beamStart.copy(visualPos);
      }
      const posAttr = beams[i].geometry.attributes.position;
      posAttr.setXYZ(0, beamStart.x, beamStart.y, beamStart.z);
      posAttr.setXYZ(1, target.x, target.y, target.z);
      posAttr.needsUpdate = true;
      beams[i].computeLineDistances();

      tipPos.copy(target).addScaledVector(beamDelta, -0.55);
      beamTips[i].position.copy(tipPos);
      if (beamDelta.lengthSq() > 1e-6) {
        beamTips[i].quaternion.setFromUnitVectors(upAxis, beamDelta);
      }
    }

    if (ownDirLight) {
      ownDirLight.position.copy(currentDir).multiplyScalar(22).add(centerVec);
      ownDirLight.color.copy(currentColor);
      ownDirLight.intensity = hasExternalDirLight
        ? 0
        : currentIntensity * (isDarkTheme ? 0.55 : 1.0);
    }
  };

  detectExternalLight();

  return {
    group,
    setSunTime(sunKey, immediate) {
      const cfg = getSunConfig(sunKey);
      targetDir.set(cfg.direction[0], cfg.direction[1], cfg.direction[2]).normalize();
      targetColor.setHex(cfg.color);
      targetIntensity = cfg.intensity;

      const beamPts = SUN_BEAM_TARGETS[sunKey] || SUN_BEAM_TARGETS.midday;
      for (let i = 0; i < 3; i++) {
        goalTargets[i].set(beamPts[i][0], beamPts[i][1], beamPts[i][2]);
      }

      if (immediate) {
        currentDir.copy(targetDir);
        currentColor.copy(targetColor);
        currentIntensity = targetIntensity;
        for (let i = 0; i < 3; i++) currentTargets[i].copy(goalTargets[i]);
        applyVisualState();
      }
    },
    setTheme(isDark) {
      isDarkTheme = Boolean(isDark);
      beamMat.color.setHex(isDarkTheme ? 0xfbbf24 : 0xb45309);
      beamMat.opacity = isDarkTheme ? 0.44 : 0.38;
      tipMat.color.setHex(isDarkTheme ? 0xfcd34d : 0xd97706);
      tipMat.opacity = isDarkTheme ? 0.78 : 0.68;
      ringMat.color.setHex(isDarkTheme ? 0xfcd34d : 0xd97706);
      applyVisualState();
    },
    update(dt) {
      if (!verifiedOnFrame) {
        detectExternalLight();
        verifiedOnFrame = true;
      }
      const alpha = 1 - Math.exp(-6.5 * dt);
      currentDir.lerp(targetDir, alpha).normalize();
      currentColor.lerp(targetColor, alpha);
      currentIntensity += (targetIntensity - currentIntensity) * alpha;
      for (let i = 0; i < 3; i++) {
        currentTargets[i].lerp(goalTargets[i], alpha);
      }
      applyVisualState();
    },
  };
}

export function createAirflowSimulation(THREE, scene) {
  const group = new THREE.Group();
  group.name = 'bekasi-airflow-simulation';

  if (scene) {
    scene.add(group);
  }

  const rng = createSeededRandom(20261218);
  const scenarioStreams = buildScenarioStreams(THREE);
  const scenarioParticles = scenarioStreams.map((streams) => allocateParticles(streams, rng));

  const arrowGeometry = createArrowGeometry(THREE);
  const arrowMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    vertexColors: true,
    transparent: true,
    opacity: 0.94,
  });
  const arrowMesh = new THREE.InstancedMesh(arrowGeometry, arrowMaterial, PARTICLE_COUNT);
  arrowMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  arrowMesh.frustumCulled = false;
  arrowMesh.renderOrder = 2;
  group.add(arrowMesh);

  const hardwareLv2 = buildLevel2ExhaustHardware(THREE);
  const hardwareLv3 = buildLevel3SkylightRibbons(THREE);
  const hardwareLv4 = buildLevel4BoosterAndCanalHardware(THREE);
  group.add(hardwareLv2.group, hardwareLv3.group, hardwareLv4.group);

  const radiantHeat = buildRadiantHeatSystem(THREE);
  group.add(radiantHeat.group);

  const sunSystem = buildSunSystem(THREE, scene);
  group.add(sunSystem.group);

  const lightPalette = LIGHT_THERMAL_STOPS.map((s) => ({
    t: s.t,
    color: new THREE.Color(s.hex),
  }));
  const darkPalette = DARK_THERMAL_STOPS.map((s) => ({
    t: s.t,
    color: new THREE.Color(s.hex),
  }));

  let activeScenario = 0;
  let activeSunKey = 'midday';
  let activePaintPalette = 'original3d';
  let isPaused = false;
  let isDarkTheme = false;
  let simElapsed = 0;

  const upAxis = new THREE.Vector3(0, 1, 0);
  const posNow = new THREE.Vector3();
  const posNext = new THREE.Vector3();
  const dirVec = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scaleVec = new THREE.Vector3();
  const mat4 = new THREE.Matrix4();
  const colorOut = new THREE.Color();

  const sampleThermalColor = (heat, out) => {
    const palette = isDarkTheme ? darkPalette : lightPalette;
    const h = Math.max(0, Math.min(1, heat));
    for (let i = 0; i < palette.length - 1; i++) {
      const a = palette[i];
      const b = palette[i + 1];
      if (h <= b.t) {
        const localT = (h - a.t) / Math.max(1e-5, b.t - a.t);
        out.lerpColors(a.color, b.color, localT);
        return out;
      }
    }
    out.copy(palette[palette.length - 1].color);
    return out;
  };

  const sampleHeatAlongStream = (heatTriple, t) => {
    if (t <= 0.5) {
      return heatTriple[0] + (heatTriple[1] - heatTriple[0]) * (t * 2);
    }
    return heatTriple[1] + (heatTriple[2] - heatTriple[1]) * ((t - 0.5) * 2);
  };

  const applyParticleTransforms = () => {
    const streams = scenarioStreams[activeScenario];
    const particles = scenarioParticles[activeScenario];
    const paintMod = PAINT_THERMAL_MOD[activePaintPalette] || PAINT_THERMAL_MOD.original3d;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = particles[i];
      const stream = streams[p.streamIdx];
      const t = p.t;

      stream.curve.getPointAt(t, posNow);

      const tNext = stream.closed ? (t + 0.015) % 1 : Math.min(0.999, t + 0.015);
      if (!stream.closed && t >= 0.985) {
        stream.curve.getPointAt(Math.max(0, t - 0.015), posNext);
        dirVec.subVectors(posNow, posNext);
      } else {
        stream.curve.getPointAt(tNext, posNext);
        dirVec.subVectors(posNext, posNow);
      }

      if (dirVec.lengthSq() > 1e-8) {
        dirVec.normalize();
      } else {
        dirVec.set(0, 1, 0);
      }

      let jitterScale = 1.0;
      if (stream.ductRange && t >= stream.ductRange[0] && t <= stream.ductRange[1]) {
        jitterScale = 0.2;
      }

      const wobble = Math.sin(simElapsed * p.wobbleFreq + p.wobblePhase) * 0.04 * jitterScale;
      posNow.x += p.ox * jitterScale;
      posNow.y += p.oy * jitterScale + wobble;
      posNow.z += p.oz * jitterScale;

      // Fade arrow scale smoothly at entry/exit endpoints so open streams never pop.
      let env = 1.0;
      if (!stream.closed) {
        if (t < 0.08) env = t / 0.08;
        else if (t > 0.92) env = (1 - t) / 0.08;
      }

      const speedStretch = 0.85 + Math.min(0.45, stream.speed * 1.4);
      const s = Math.max(0.001, p.sizeScale * env);
      scaleVec.set(s, s * speedStretch, s);

      quat.setFromUnitVectors(upAxis, dirVec);
      mat4.compose(posNow, quat, scaleVec);
      arrowMesh.setMatrixAt(i, mat4);

      let heat = sampleHeatAlongStream(stream.heat, t);
      if (stream.wallSensitive) {
        heat += paintMod.airHeatDelta;
      }
      sampleThermalColor(heat, colorOut);
      arrowMesh.setColorAt(i, colorOut);
    }

    arrowMesh.instanceMatrix.needsUpdate = true;
    if (arrowMesh.instanceColor) {
      arrowMesh.instanceColor.needsUpdate = true;
    }
  };

  const syncHardwareVisibility = () => {
    hardwareLv2.group.visible = activeScenario >= 2;
    hardwareLv3.group.visible = activeScenario >= 3;
    hardwareLv4.group.visible = activeScenario >= 4;
  };

  function setScenario(scenarioIndex) {
    activeScenario = Math.max(0, Math.min(4, Math.round(Number(scenarioIndex) || 0)));
    syncHardwareVisibility();
    applyParticleTransforms();
    radiantHeat.update(simElapsed, activeScenario, activeSunKey, activePaintPalette);
  }

  function setSunTime(sunKey) {
    activeSunKey = SUN_EXPOSURE[sunKey] ? sunKey : 'midday';
    sunSystem.setSunTime(activeSunKey, isPaused);
    radiantHeat.update(simElapsed, activeScenario, activeSunKey, activePaintPalette);
  }

  function setPaintPalette(mode) {
    activePaintPalette = mode === 'recommended' ? 'recommended' : 'original3d';
    applyParticleTransforms();
    radiantHeat.update(simElapsed, activeScenario, activeSunKey, activePaintPalette);
  }

  function setPaused(paused) {
    isPaused = Boolean(paused);
  }

  function setTheme(isDark) {
    isDarkTheme = Boolean(isDark);
    hardwareLv2.setTheme(isDarkTheme);
    hardwareLv3.setTheme(isDarkTheme);
    hardwareLv4.setTheme(isDarkTheme);
    radiantHeat.setTheme(isDarkTheme);
    sunSystem.setTheme(isDarkTheme);
    applyParticleTransforms();
    radiantHeat.update(simElapsed, activeScenario, activeSunKey, activePaintPalette);
  }

  function setVisible(visible) {
    group.visible = Boolean(visible);
  }

  function update(deltaSeconds) {
    const dt = Math.min(Math.max(Number(deltaSeconds) || 0, 0), 0.05);
    if (dt === 0) return;

    sunSystem.update(dt);

    if (isPaused) {
      return;
    }

    simElapsed += dt;

    const streams = scenarioStreams[activeScenario];
    const particles = scenarioParticles[activeScenario];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = particles[i];
      const stream = streams[p.streamIdx];
      p.t += dt * stream.speed * p.speedScale;
      if (p.t >= 1) p.t -= Math.floor(p.t);
    }

    applyParticleTransforms();
    radiantHeat.update(simElapsed, activeScenario, activeSunKey, activePaintPalette);

    if (activeScenario >= 2) {
      hardwareLv2.update(dt, simElapsed);
    }
    if (activeScenario >= 3) {
      hardwareLv3.update(dt, simElapsed);
    }
    if (activeScenario >= 4) {
      hardwareLv4.update(dt, simElapsed);
    }
  }

  syncHardwareVisibility();
  sunSystem.setSunTime(activeSunKey, true);
  setTheme(false);
  applyParticleTransforms();
  radiantHeat.update(0, activeScenario, activeSunKey, activePaintPalette);

  return {
    group,
    setScenario,
    setSunTime,
    setPaintPalette,
    setPaused,
    setTheme,
    setVisible,
    update,
  };
}
