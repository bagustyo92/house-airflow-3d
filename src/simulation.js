import { SUN_TIMES } from './scenarios.js';

const PARTICLE_COUNT = 420;
const SUN_ORBIT_RADIUS = 12.2;
const SUN_ORBIT_CENTER = [0, 2.5, -0.5];
const MAX_SUN_VISUAL_Y = 13.4;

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

const SUN_BEAM_TARGETS = {
  morning: [
    [-1.4, 8.0, 1.2],
    [-2.78, 5.75, 1.1],
    [-2.78, 5.65, -2.4],
  ],
  midday: [
    [-1.4, 8.0, 1.4],
    [1.0, 8.3, 0.3],
    [0.2, 7.55, -4.4],
  ],
  afternoon: [
    [2.78, 5.15, -0.4],
    [2.78, 4.35, -3.5],
    [-0.1, 4.75, -5.52],
  ],
};

const SUN_EXPOSURE = {
  morning: { roof: 0.68, west: 0.08, south: 0.16, east: 0.94 },
  midday: { roof: 1.0, west: 0.48, south: 0.78, east: 0.26 },
  afternoon: { roof: 0.88, west: 1.0, south: 0.92, east: 0.06 },
};

const SCENARIO_THERMAL_MOD = [
  { roof: 1.0, wallWestSouth: 1.0, wallEast: 1.0, foilMode: 'none' },
  { roof: 0.9, wallWestSouth: 1.0, wallEast: 1.0, foilMode: 'none' },
  { roof: 0.28, wallWestSouth: 0.36, wallEast: 0.62, foilMode: 'underRoof' },
  { roof: 0.07, wallWestSouth: 0.34, wallEast: 0.56, foilMode: 'none' },
  { roof: 0.58, wallWestSouth: 0.36, wallEast: 0.62, foilMode: 'ceilingTop' },
  { roof: 0.62, wallWestSouth: 0.95, wallEast: 0.92, foilMode: 'ceilingTop' },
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

// Matches roof eaves y=7.10 at |x|=2.75 rising linearly to ridge y=9.00 at x=0.
function roofYAt(x) {
  return 9.0 - (1.9 / 2.75) * Math.min(Math.abs(x), 2.75);
}

function createArrowGeometry(THREE) {
  const radial = 6;
  const tipY = 0.165;
  const shoulderY = 0.015;
  const tailY = -0.145;
  const headRadius = 0.058;
  const shaftTopRadius = 0.024;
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

    // Subtle baked shading keeps instanced arrows legible inside shadowed rooms.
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
  grad.addColorStop(0.0, 'rgba(249, 115, 22, 0.82)');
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
  edgeGrad.addColorStop(0.25, 'rgba(56, 189, 248, 0.45)');
  edgeGrad.addColorStop(0.5, 'rgba(186, 230, 253, 0.85)');
  edgeGrad.addColorStop(0.75, 'rgba(56, 189, 248, 0.45)');
  edgeGrad.addColorStop(1.0, 'rgba(56, 189, 248, 0.0)');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, 0, 64, 256);

  ctx.globalCompositeOperation = 'destination-in';
  const bandGrad = ctx.createLinearGradient(0, 0, 0, 256);
  bandGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.08)');
  bandGrad.addColorStop(0.25, 'rgba(255, 255, 255, 0.92)');
  bandGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.14)');
  bandGrad.addColorStop(0.75, 'rgba(255, 255, 255, 0.92)');
  bandGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0.08)');
  ctx.fillStyle = bandGrad;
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

  // Scenario 0: Trapped heat, shallow balcony bounce-back, drop-ceiling pocket, attic oven.
  const s0 = [
    mkPath(
      [
        [1.15, 4.95, 3.35],
        [1.15, 4.85, 2.35],
        [1.18, 4.75, 1.3],
        [1.15, 4.95, 0.2],
        [0.85, 5.42, 0.08],
        [0.95, 5.65, 1.05],
        [1.15, 5.45, 2.25],
        [1.3, 5.15, 3.2],
      ],
      { weight: 46, speed: 0.19, jitter: 0.24, heat: [0.05, 0.32, 0.62], scale: 1.0 },
    ),
    mkPath(
      [
        [1.45, 4.25, 3.25],
        [1.42, 4.3, 2.55],
        [1.82, 4.45, 2.38],
        [2.05, 4.7, 2.72],
        [1.65, 4.9, 3.35],
      ],
      { weight: 28, speed: 0.22, jitter: 0.18, heat: [0.05, 0.2, 0.36], scale: 0.92 },
    ),
    mkLoop(
      [
        [-2.2, 6.25, 2.45],
        [-0.75, 6.42, 2.35],
        [-0.58, 6.18, 0.2],
        [-1.35, 6.45, -0.35],
        [-2.35, 6.2, 0.45],
      ],
      { weight: 66, speed: 0.085, jitter: 0.22, heat: [0.88, 0.98, 0.92], scale: 0.96 },
    ),
    mkLoop(
      [
        [-2.15, 4.65, 2.2],
        [-0.9, 5.35, 2.05],
        [-0.52, 5.2, 0.05],
        [-1.4, 4.5, -0.3],
        [-2.25, 5.15, 0.75],
      ],
      { weight: 48, speed: 0.075, jitter: 0.25, heat: [0.76, 0.88, 0.82], scale: 0.92 },
    ),
    mkLoop(
      [
        [0.15, 6.38, 0.98],
        [2.15, 6.45, 0.95],
        [2.32, 6.25, -1.65],
        [0.25, 6.52, -2.35],
        [0.05, 6.18, -0.4],
      ],
      { weight: 70, speed: 0.08, jitter: 0.16, heat: [0.82, 0.94, 0.88], scale: 0.95 },
    ),
    mkPath(
      [
        [0.75, 2.38, 0.65],
        [0.7, 2.25, -0.55],
        [0.35, 2.1, -2.6],
        [-0.4, 2.35, -4.75],
        [-1.25, 3.65, -4.95],
        [-0.35, 4.95, -4.7],
        [0.15, 5.95, -3.55],
        [0.65, 6.42, -1.85],
        [1.25, 6.35, -0.35],
      ],
      { weight: 68, speed: 0.11, jitter: 0.24, heat: [0.22, 0.64, 0.92], scale: 0.94 },
    ),
    mkPath(
      [
        [-1.3, 1.55, -4.7],
        [-1.65, 2.85, -4.95],
        [-0.85, 4.25, -4.9],
        [0.05, 5.65, -4.4],
        [0.35, 6.38, -2.8],
        [1.1, 6.32, -1.1],
      ],
      { weight: 30, speed: 0.105, jitter: 0.2, heat: [0.48, 0.78, 0.94], scale: 0.92 },
    ),
    mkLoop(
      [
        [-1.85, 7.25, 2.55],
        [-0.25, 8.35, 2.35],
        [1.55, 7.45, 1.9],
        [1.45, 7.35, -0.15],
        [-0.35, 8.32, -0.2],
        [-1.8, 7.25, 0.35],
      ],
      { weight: 64, speed: 0.085, jitter: 0.15, heat: [0.92, 1.0, 0.95], scale: 0.94 },
    ),
  ];

  // Scenario 1: Coordinated push-pull fans clear Kamar Depan and drop ceiling while attic stays hot.
  const s1 = [
    mkPath(
      [
        [-1.5, 5.15, 3.45],
        [-1.55, 5.05, 2.55],
        [-1.4, 4.9, 1.15],
        [-0.85, 4.72, 0.2],
        [-0.35, 4.6, -0.05],
        [0.45, 4.82, 0.15],
        [1.08, 5.28, 0.72],
        [1.18, 5.62, 1.55],
        [1.25, 5.88, 2.65],
        [1.35, 6.1, 3.85],
      ],
      { weight: 88, speed: 0.28, jitter: 0.16, heat: [0.02, 0.42, 0.62], scale: 1.08 },
    ),
    mkPath(
      [
        [-1.85, 5.45, 3.2],
        [-1.95, 5.95, 1.85],
        [-1.3, 5.85, 0.55],
        [-0.35, 4.66, -0.05],
        [0.4, 4.95, 0.25],
        [1.1, 5.32, 0.76],
        [1.22, 5.68, 1.75],
        [1.3, 6.02, 3.55],
      ],
      { weight: 52, speed: 0.26, jitter: 0.18, heat: [0.06, 0.58, 0.66], scale: 1.02 },
    ),
    mkPath(
      [
        [1.95, 6.4, -1.85],
        [1.55, 6.42, -0.35],
        [1.15, 6.18, 0.55],
        [1.1, 5.38, 0.78],
        [1.2, 5.66, 1.65],
        [1.28, 5.95, 3.5],
      ],
      { weight: 62, speed: 0.24, jitter: 0.2, heat: [0.68, 0.64, 0.54], scale: 1.0 },
    ),
    mkPath(
      [
        [0.25, 6.35, -2.5],
        [0.5, 6.25, -0.95],
        [0.95, 5.8, 0.35],
        [1.12, 5.34, 0.78],
        [1.25, 5.68, 1.85],
        [1.35, 6.0, 3.6],
      ],
      { weight: 54, speed: 0.24, jitter: 0.18, heat: [0.62, 0.58, 0.5], scale: 0.98 },
    ),
    mkPath(
      [
        [1.15, 4.2, 3.25],
        [1.15, 4.18, 1.85],
        [1.18, 4.25, 0.75],
        [1.45, 4.45, -0.95],
        [1.25, 4.85, -2.15],
        [0.95, 5.15, -0.55],
        [1.1, 5.3, 0.75],
        [1.22, 5.7, 2.3],
      ],
      { weight: 52, speed: 0.21, jitter: 0.2, heat: [0.04, 0.34, 0.52], scale: 0.96 },
    ),
    mkPath(
      [
        [0.85, 2.4, 0.75],
        [0.7, 2.2, -1.2],
        [-0.3, 2.45, -4.65],
        [-0.85, 4.25, -4.8],
        [0.1, 5.1, -3.55],
        [0.55, 5.25, -1.3],
        [1.08, 5.32, 0.75],
        [1.22, 5.75, 2.75],
      ],
      { weight: 48, speed: 0.19, jitter: 0.22, heat: [0.08, 0.38, 0.52], scale: 0.96 },
    ),
    mkLoop(
      [
        [-1.85, 7.25, 2.5],
        [-0.2, 8.32, 2.3],
        [1.5, 7.45, 1.85],
        [1.4, 7.35, -0.15],
        [-0.35, 8.3, -0.18],
        [-1.8, 7.25, 0.35],
      ],
      { weight: 64, speed: 0.09, jitter: 0.15, heat: [0.84, 0.95, 0.88], scale: 0.92 },
    ),
  ];

  // Scenario 2: Ceiling exhausts + insulated attic duct to rear dak + spinning ridge turbine.
  const s2 = [
    mkPath(
      [
        [-1.5, 5.1, 3.45],
        [-1.52, 5.05, 2.35],
        [-1.5, 5.65, 1.45],
        [-1.45, 6.72, 1.2],
        [-1.35, 7.36, 0.45],
        [-1.05, 7.52, -1.5],
        [-0.78, 7.46, -3.3],
        [-0.55, 7.38, -4.38],
        [-0.55, 7.45, -5.85],
      ],
      { weight: 78, speed: 0.27, jitter: 0.18, ductRange: [0.36, 0.88], heat: [0.02, 0.26, 0.44], scale: 1.04 },
    ),
    mkPath(
      [
        [-1.85, 5.35, 3.3],
        [-2.0, 5.15, 1.15],
        [-1.4, 5.45, -0.25],
        [-1.45, 6.7, 1.15],
        [-1.2, 7.46, -0.6],
        [-0.85, 7.48, -2.9],
        [-0.55, 7.38, -4.4],
        [-0.55, 7.5, -5.95],
      ],
      { weight: 46, speed: 0.25, jitter: 0.18, ductRange: [0.44, 0.88], heat: [0.02, 0.32, 0.46], scale: 0.98 },
    ),
    mkPath(
      [
        [1.15, 4.9, 3.35],
        [1.15, 4.95, 1.35],
        [1.1, 5.25, -0.45],
        [0.45, 5.85, -2.4],
        [-0.18, 6.72, -3.6],
        [-0.4, 7.34, -3.85],
        [-0.55, 7.38, -4.4],
        [-0.55, 7.48, -6.0],
      ],
      { weight: 78, speed: 0.26, jitter: 0.18, ductRange: [0.64, 0.86], heat: [0.02, 0.24, 0.42], scale: 1.04 },
    ),
    mkPath(
      [
        [1.35, 5.35, 2.7],
        [1.45, 5.85, 1.05],
        [1.65, 6.32, -0.45],
        [0.8, 6.42, -2.2],
        [-0.18, 6.72, -3.6],
        [-0.42, 7.34, -3.88],
        [-0.55, 7.38, -4.45],
        [-0.55, 7.45, -5.9],
      ],
      { weight: 58, speed: 0.25, jitter: 0.16, ductRange: [0.64, 0.86], heat: [0.05, 0.34, 0.44], scale: 1.0 },
    ),
    mkPath(
      [
        [0.85, 2.4, 0.85],
        [0.7, 2.15, -1.2],
        [0.15, 2.2, -3.7],
        [-0.7, 3.6, -4.85],
        [-0.25, 5.3, -4.45],
        [-0.2, 6.7, -3.6],
        [-0.55, 7.38, -4.4],
        [-0.55, 7.45, -5.9],
      ],
      { weight: 72, speed: 0.22, jitter: 0.18, ductRange: [0.74, 0.88], heat: [0.04, 0.25, 0.4], scale: 0.98 },
    ),
    mkPath(
      [
        [-1.85, 7.15, 2.45],
        [-1.15, 7.75, 1.75],
        [-0.35, 8.45, 1.15],
        [0.0, 9.15, 0.9],
        [0.25, 9.85, 0.95],
        [-0.15, 10.65, 0.85],
      ],
      { weight: 46, speed: 0.27, jitter: 0.14, heat: [0.46, 0.56, 0.44], scale: 0.96 },
    ),
    mkPath(
      [
        [1.75, 7.2, 2.15],
        [1.1, 7.85, 1.35],
        [0.35, 8.5, 0.95],
        [0.0, 9.15, 0.9],
        [-0.25, 9.9, 0.82],
        [0.18, 10.7, 0.92],
      ],
      { weight: 42, speed: 0.27, jitter: 0.14, heat: [0.44, 0.54, 0.42], scale: 0.96 },
    ),
  ];

  // Scenario 3: Full passive stack-effect cross-ventilation out rear stairwell jack-roof.
  const s3 = [
    mkPath(
      [
        [-1.5, 5.15, 3.55],
        [-1.48, 5.05, 1.65],
        [-1.05, 4.95, 0.2],
        [-0.22, 4.9, -0.1],
        [0.18, 5.15, -1.75],
        [0.05, 5.85, -3.75],
        [-0.35, 7.1, -4.6],
        [-0.3, 8.35, -4.55],
        [-0.65, 9.55, -4.7],
      ],
      { weight: 80, speed: 0.24, jitter: 0.18, heat: [0.0, 0.16, 0.3], scale: 1.05 },
    ),
    mkPath(
      [
        [-1.8, 5.45, 3.35],
        [-1.85, 5.85, 1.15],
        [-0.25, 5.2, -0.08],
        [0.2, 5.7, -2.35],
        [-0.25, 6.9, -4.45],
        [-0.1, 8.2, -4.5],
        [0.3, 9.45, -4.35],
      ],
      { weight: 46, speed: 0.23, jitter: 0.16, heat: [0.02, 0.18, 0.32], scale: 1.0 },
    ),
    mkPath(
      [
        [1.18, 4.85, 3.45],
        [1.18, 4.9, 1.35],
        [1.1, 5.15, -0.65],
        [0.35, 5.65, -2.95],
        [-0.25, 6.85, -4.55],
        [-0.3, 8.3, -4.55],
        [-0.2, 9.75, -4.55],
      ],
      { weight: 82, speed: 0.25, jitter: 0.2, heat: [0.0, 0.15, 0.28], scale: 1.05 },
    ),
    mkPath(
      [
        [1.45, 5.45, 2.9],
        [1.55, 6.05, 1.15],
        [1.65, 6.38, -0.75],
        [0.45, 6.42, -3.15],
        [-0.15, 7.35, -4.5],
        [0.15, 8.65, -4.45],
        [0.55, 9.7, -4.4],
      ],
      { weight: 54, speed: 0.23, jitter: 0.15, heat: [0.02, 0.2, 0.34], scale: 1.0 },
    ),
    mkPath(
      [
        [0.8, 2.4, 0.95],
        [0.7, 2.15, -1.1],
        [0.15, 2.25, -3.65],
        [-0.85, 3.65, -4.95],
        [-0.55, 5.55, -4.85],
        [-0.45, 7.25, -4.65],
        [-0.5, 8.65, -4.6],
        [-0.85, 9.8, -4.75],
      ],
      { weight: 66, speed: 0.22, jitter: 0.18, heat: [0.02, 0.18, 0.32], scale: 1.02 },
    ),
    mkPath(
      [
        [0.2, 2.42, 0.9],
        [0.25, 2.0, -1.7],
        [-0.7, 2.2, -4.5],
        [-1.35, 3.9, -4.95],
        [-0.65, 5.95, -4.75],
        [-0.25, 7.55, -4.55],
        [0.15, 9.1, -4.5],
      ],
      { weight: 44, speed: 0.21, jitter: 0.18, heat: [0.04, 0.2, 0.32], scale: 0.98 },
    ),
    mkPath(
      [
        [-1.2, 7.35, 2.1],
        [-0.65, 7.95, 0.2],
        [-0.35, 8.1, -2.4],
        [-0.25, 8.35, -4.45],
        [-0.25, 9.45, -4.5],
      ],
      { weight: 48, speed: 0.18, jitter: 0.18, heat: [0.16, 0.26, 0.3], scale: 0.9 },
    ),
  ];

  // Scenario 4: Ceiling sirocco exhausts out rear gable wall + horizontal sopi-sopi attic exhaust (zero roof cuts).
  const s4 = [
    mkPath(
      [
        [-1.5, 5.1, 3.45],
        [-1.52, 5.05, 3.05],
        [-1.52, 5.18, 2.05],
        [-1.48, 5.85, 1.4],
        [-1.45, 6.72, 1.2],
        [-1.45, 7.02, 1.2],
        [-1.42, 7.32, 0.7],
        [-1.36, 7.42, -0.5],
        [-1.3, 7.43, -2.05],
        [-1.26, 7.42, -3.3],
        [-1.25, 7.42, -3.92],
        [-1.25, 7.36, -4.25],
        [-1.25, 7.26, -4.75],
        [-1.25, 7.18, -5.3],
      ],
      { weight: 72, speed: 0.27, jitter: 0.18, ductRange: [0.33, 0.87], heat: [0.02, 0.24, 0.4], scale: 1.04 },
    ),
    mkPath(
      [
        [-1.85, 5.35, 3.35],
        [-2.02, 5.45, 2.35],
        [-1.95, 5.7, 0.55],
        [-1.48, 6.2, 0.8],
        [-1.45, 6.72, 1.2],
        [-1.45, 7.02, 1.2],
        [-1.42, 7.32, 0.7],
        [-1.36, 7.42, -0.5],
        [-1.3, 7.43, -2.05],
        [-1.26, 7.42, -3.3],
        [-1.25, 7.42, -3.92],
        [-1.25, 7.36, -4.25],
        [-1.25, 7.26, -4.75],
        [-1.25, 7.18, -5.3],
      ],
      { weight: 46, speed: 0.25, jitter: 0.18, ductRange: [0.39, 0.88], heat: [0.02, 0.28, 0.42], scale: 0.98 },
    ),
    mkPath(
      [
        [1.15, 4.88, 3.3],
        [1.15, 4.92, 1.2],
        [1.05, 5.22, -0.45],
        [0.35, 5.82, -2.05],
        [-0.2, 6.72, -3.2],
        [-0.2, 7.02, -3.2],
        [-0.21, 7.3, -3.35],
        [-0.23, 7.41, -3.6],
        [-0.25, 7.42, -3.92],
        [-0.25, 7.36, -4.25],
        [-0.25, 7.26, -4.75],
        [-0.25, 7.18, -5.3],
      ],
      { weight: 66, speed: 0.26, jitter: 0.18, ductRange: [0.74, 0.86], heat: [0.02, 0.22, 0.38], scale: 1.04 },
    ),
    mkPath(
      [
        [1.35, 5.35, 2.75],
        [1.45, 5.72, 1.2],
        [1.68, 6.36, -0.35],
        [0.85, 6.42, -1.95],
        [-0.2, 6.72, -3.2],
        [-0.2, 7.02, -3.2],
        [-0.21, 7.3, -3.35],
        [-0.23, 7.41, -3.6],
        [-0.25, 7.42, -3.92],
        [-0.25, 7.36, -4.25],
        [-0.25, 7.26, -4.75],
        [-0.25, 7.18, -5.3],
      ],
      { weight: 56, speed: 0.25, jitter: 0.16, ductRange: [0.73, 0.86], heat: [0.05, 0.32, 0.42], scale: 1.0 },
    ),
    mkPath(
      [
        [0.85, 2.4, 0.75],
        [0.85, 2.4, 0.05],
        [0.65, 2.15, -1.55],
        [0.05, 2.25, -3.85],
        [-0.75, 3.65, -4.85],
        [-0.35, 5.35, -4.25],
        [-0.2, 6.72, -3.2],
        [-0.2, 7.02, -3.2],
        [-0.21, 7.3, -3.35],
        [-0.23, 7.41, -3.6],
        [-0.25, 7.42, -3.92],
        [-0.25, 7.36, -4.25],
        [-0.25, 7.26, -4.75],
        [-0.25, 7.18, -5.3],
      ],
      { weight: 60, speed: 0.22, jitter: 0.18, ductRange: [0.8, 0.89], heat: [0.03, 0.24, 0.38], scale: 0.98 },
    ),
    mkPath(
      [
        [-1.55, 7.35, 2.45],
        [-1.15, 7.78, 1.1],
        [-0.65, 8.08, -0.8],
        [-0.22, 8.18, -2.55],
        [0.0, 8.15, -3.72],
        [0.0, 8.15, -3.96],
        [0.0, 8.12, -4.75],
        [0.0, 8.22, -5.55],
      ],
      { weight: 48, speed: 0.26, jitter: 0.14, ductRange: [0.66, 0.8], heat: [0.84, 0.9, 0.68], scale: 0.96 },
    ),
    mkPath(
      [
        [1.45, 7.4, 2.1],
        [1.05, 7.82, 0.65],
        [0.58, 8.1, -1.1],
        [0.2, 8.18, -2.65],
        [0.0, 8.15, -3.72],
        [0.0, 8.15, -3.96],
        [0.0, 8.12, -4.75],
        [0.0, 8.24, -5.55],
      ],
      { weight: 44, speed: 0.26, jitter: 0.14, ductRange: [0.66, 0.8], heat: [0.82, 0.88, 0.66], scale: 0.96 },
    ),
    mkPath(
      [
        [0.0, 8.42, 2.35],
        [0.0, 8.38, 0.6],
        [0.0, 8.3, -1.35],
        [0.0, 8.18, -2.9],
        [0.0, 8.15, -3.72],
        [0.0, 8.15, -3.96],
        [0.0, 8.14, -4.85],
        [0.0, 8.26, -5.6],
      ],
      { weight: 28, speed: 0.27, jitter: 0.13, ductRange: [0.7, 0.82], heat: [0.88, 0.94, 0.7], scale: 0.95 },
    ),
  ];

  // Scenario 5: ceiling-top foil blocks top radiation, while room airflow remains single-sided without exhaust.
  const s5 = [
    mkPath(
      [
        [1.15, 4.95, 2.7],
        [1.15, 4.95, 1.3],
        [1.05, 5.15, 0.25],
        [1.65, 5.2, 0.15],
        [1.7, 5.05, 1.4],
        [1.6, 4.95, 2.55],
      ],
      { weight: 58, speed: 0.19, jitter: 0.2, heat: [0.05, 0.34, 0.44], scale: 0.92 },
    ),
    mkLoop(
      [
        [-2.2, 4.5, 2.3],
        [-0.7, 4.65, 2.1],
        [-0.65, 5.65, 0.1],
        [-2.15, 5.75, 0.2],
      ],
      { weight: 88, speed: 0.095, jitter: 0.28, heat: [0.36, 0.52, 0.56], scale: 0.95 },
    ),
    mkLoop(
      [
        [0.15, 6.25, 0.9],
        [2.25, 6.3, 0.65],
        [2.2, 6.35, -2.0],
        [0.2, 6.28, -1.9],
      ],
      { weight: 74, speed: 0.09, jitter: 0.22, heat: [0.44, 0.58, 0.62], scale: 0.94 },
    ),
    mkPath(
      [
        [-0.6, 1.85, -4.65],
        [-0.5, 3.2, -4.85],
        [0.35, 4.65, -4.35],
        [1.1, 5.75, -2.6],
        [1.45, 6.22, -0.9],
      ],
      { weight: 62, speed: 0.12, jitter: 0.22, heat: [0.32, 0.48, 0.6], scale: 0.9 },
    ),
    mkLoop(
      [
        [-1.95, 7.22, 2.5],
        [1.75, 7.25, 2.2],
        [1.55, 8.2, -0.35],
        [-1.75, 8.2, -0.25],
      ],
      { weight: 84, speed: 0.12, jitter: 0.2, heat: [0.88, 0.98, 0.95], scale: 1.0 },
    ),
    mkLoop(
      [
        [-1.5, 7.32, -0.8],
        [1.5, 7.35, -1.2],
        [1.15, 8.18, -3.2],
        [-1.25, 8.15, -3.1],
      ],
      { weight: 54, speed: 0.1, jitter: 0.18, heat: [0.76, 0.88, 0.84], scale: 0.94 },
    ),
  ];

  return [s0, s1, s2, s3, s4, s5];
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

function createStandFan(THREE, headPos, aimTarget, ringHex) {
  const root = new THREE.Group();
  const standMat = new THREE.MeshStandardMaterial({
    color: 0x2f2c28,
    roughness: 0.48,
    metalness: 0.35,
  });
  const cageMat = new THREE.MeshStandardMaterial({
    color: 0x4b4640,
    roughness: 0.4,
    metalness: 0.5,
  });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    roughness: 0.35,
    metalness: 0.15,
    side: THREE.DoubleSide,
  });

  const floorY = 3.5;
  const standHeight = Math.max(0.25, headPos[1] - floorY - 0.24);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.04, 16), standMat);
  base.position.set(headPos[0], floorY + 0.02, headPos[2]);
  root.add(base);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.026, standHeight, 10),
    standMat,
  );
  pole.position.set(headPos[0], floorY + 0.04 + standHeight * 0.5, headPos[2]);
  root.add(pole);

  const head = new THREE.Group();
  head.position.set(headPos[0], headPos[1], headPos[2]);
  head.lookAt(aimTarget[0], aimTarget[1], aimTarget[2]);
  root.add(head);

  const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.14, 12), standMat);
  motor.rotation.x = Math.PI * 0.5;
  motor.position.z = -0.07;
  head.add(motor);

  const cageRing = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.015, 8, 24), cageMat);
  head.add(cageRing);

  for (let i = 0; i < 4; i++) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.5, 6), cageMat);
    strut.rotation.z = (i * Math.PI) / 4;
    strut.position.z = 0.02;
    head.add(strut);
  }

  const rotor = new THREE.Group();
  rotor.position.z = 0.01;
  head.add(rotor);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12), standMat);
  hub.rotation.x = Math.PI * 0.5;
  rotor.add(hub);

  const bladeGeo = new THREE.BoxGeometry(0.085, 0.19, 0.008);
  for (let i = 0; i < 4; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.z = (i * Math.PI) / 2;
    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    blade.position.y = 0.115;
    blade.rotation.y = 0.34;
    pivot.add(blade);
    rotor.add(pivot);
  }

  const rings = [];
  for (let i = 0; i < 2; i++) {
    const ringMat = new THREE.MeshBasicMaterial({
      color: ringHex,
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.215, 24), ringMat);
    ring.position.z = 0.28 + i * 0.34;
    head.add(ring);
    rings.push({ mesh: ring, mat: ringMat, phaseOffset: 0.2 + i * 0.5 });
  }

  return { root, rotor, rings, standMat, cageMat, bladeMat };
}

function buildScenario1Hardware(THREE) {
  const group = new THREE.Group();
  group.name = 'scenario1-hardware';

  const fanA = createStandFan(THREE, [-0.35, 4.6, -0.05], [1.2, 4.75, 0.15], 0x38bdf8);
  const fanB = createStandFan(THREE, [1.1, 5.3, 0.75], [1.25, 5.95, 2.95], 0xf97316);

  group.add(fanA.root, fanB.root);

  return {
    group,
    fans: [fanA, fanB],
    update(dt, elapsed) {
      fanA.rotor.rotation.z -= dt * 16.5;
      fanB.rotor.rotation.z -= dt * 18.0;

      for (const fan of [fanA, fanB]) {
        for (const r of fan.rings) {
          const p = (elapsed * 1.15 + r.phaseOffset) % 1;
          r.mesh.position.z = 0.14 + p * 0.72;
          const s = 0.82 + p * 0.52;
          r.mesh.scale.set(s, s, 1);
          r.mat.opacity = Math.sin(p * Math.PI) * 0.45;
        }
      }
    },
    setTheme(isDark) {
      const standHex = isDark ? 0x57524b : 0x2f2c28;
      const cageHex = isDark ? 0x857e75 : 0x4b4640;
      for (const fan of [fanA, fanB]) {
        fan.standMat.color.setHex(standHex);
        fan.cageMat.color.setHex(cageHex);
      }
    },
  };
}

function createCeilingExhaustUnit(THREE, x, z, isSirocco = false) {
  const unit = new THREE.Group();
  unit.position.set(x, 6.72, z);

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0xf4f1ea,
    roughness: 0.45,
    metalness: 0.1,
  });
  const housingMat = new THREE.MeshStandardMaterial({
    color: 0xb8c0c8,
    roughness: 0.38,
    metalness: 0.55,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x2a2724,
    roughness: 0.6,
    metalness: 0.2,
  });

  const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.04, 0.44), frameMat);
  unit.add(bezel);

  const cavity = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.34), darkMat);
  cavity.position.y = 0.015;
  unit.add(cavity);

  for (let i = -2; i <= 2; i++) {
    const louver = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.012, 0.022), frameMat);
    louver.position.set(0, -0.014, i * 0.065);
    louver.rotation.x = 0.3;
    unit.add(louver);
  }

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.3, 14), housingMat);
  collar.position.y = 0.17;
  unit.add(collar);

  if (isSirocco) {
    const blowerBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.34), housingMat);
    blowerBox.position.y = 0.21;
    unit.add(blowerBox);
  }

  const rotor = new THREE.Group();
  rotor.position.y = 0.02;
  const bladeGeo = new THREE.BoxGeometry(0.05, 0.008, 0.13);
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4 });
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(bladeGeo, bladeMat);
    const pivot = new THREE.Group();
    pivot.rotation.y = (i * Math.PI) / 2;
    b.position.z = 0.075;
    b.rotation.x = 0.32;
    pivot.add(b);
    rotor.add(pivot);
  }
  unit.add(rotor);

  return { unit, rotor };
}

function createRoofTurbine(THREE, x, y, z) {
  const root = new THREE.Group();
  root.position.set(x, y, z);

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xd8dfe6,
    roughness: 0.28,
    metalness: 0.78,
    side: THREE.DoubleSide,
  });
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x8d959e,
    roughness: 0.45,
    metalness: 0.62,
  });

  const flashing = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.08, 0.54), baseMat);
  flashing.position.y = -0.02;
  root.add(flashing);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.22, 16), baseMat);
  neck.position.y = 0.11;
  root.add(neck);

  const rotor = new THREE.Group();
  rotor.position.y = 0.22;
  root.add(rotor);

  const lowerRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.015, 8, 20), metalMat);
  lowerRing.rotation.x = Math.PI * 0.5;
  lowerRing.position.y = 0.04;
  rotor.add(lowerRing);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.045, 16), metalMat);
  cap.position.y = 0.4;
  rotor.add(cap);

  const vaneShape = new THREE.BoxGeometry(0.014, 0.36, 0.09);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const vane = new THREE.Mesh(vaneShape, metalMat);
    vane.position.set(Math.cos(a) * 0.24, 0.22, Math.sin(a) * 0.24);
    vane.rotation.y = -a + 0.48;
    vane.rotation.z = 0.12;
    rotor.add(vane);
  }

  return { root, rotor };
}

function buildScenario2Hardware(THREE) {
  const group = new THREE.Group();
  group.name = 'scenario2-hardware';

  const exhaustFront = createCeilingExhaustUnit(THREE, -1.45, 1.2);
  const exhaustRear = createCeilingExhaustUnit(THREE, -0.2, -3.6);
  group.add(exhaustFront.unit, exhaustRear.unit);

  // Translucent silver sleeve keeps extracted airflow arrows visible inside the attic duct.
  const ductMat = new THREE.MeshStandardMaterial({
    color: 0xd0d6dc,
    roughness: 0.3,
    metalness: 0.68,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
  });
  const clampMat = new THREE.MeshStandardMaterial({
    color: 0x5c646d,
    roughness: 0.45,
    metalness: 0.72,
  });

  const mainCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.45, 7.02, 1.2),
    new THREE.Vector3(-1.35, 7.36, 0.45),
    new THREE.Vector3(-1.05, 7.5, -1.5),
    new THREE.Vector3(-0.78, 7.45, -3.3),
    new THREE.Vector3(-0.55, 7.4, -3.85),
    new THREE.Vector3(-0.55, 7.38, -4.35),
  ]);
  const mainDuct = new THREE.Mesh(new THREE.TubeGeometry(mainCurve, 36, 0.115, 12, false), ductMat);
  mainDuct.renderOrder = 1;
  group.add(mainDuct);

  const clampGeo = new THREE.TorusGeometry(0.12, 0.012, 6, 14);
  const up = new THREE.Vector3(0, 0, 1);
  for (let i = 1; i <= 9; i++) {
    const t = i / 10;
    const p = mainCurve.getPointAt(t);
    const tangent = mainCurve.getTangentAt(t).normalize();
    const ring = new THREE.Mesh(clampGeo, clampMat);
    ring.position.copy(p);
    ring.quaternion.setFromUnitVectors(up, tangent);
    group.add(ring);
  }

  const branchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.2, 7.02, -3.6),
    new THREE.Vector3(-0.36, 7.34, -3.8),
    new THREE.Vector3(-0.55, 7.4, -3.95),
  ]);
  const branchDuct = new THREE.Mesh(
    new THREE.TubeGeometry(branchCurve, 14, 0.105, 10, false),
    ductMat,
  );
  branchDuct.renderOrder = 1;
  group.add(branchDuct);

  // Positioned at x=-0.55 over the rear dak so it stays well clear of the orange toren at x=+1.85.
  const hood = new THREE.Group();
  hood.position.set(-0.55, 7.38, -4.38);
  const hoodMat = new THREE.MeshStandardMaterial({
    color: 0x9aa3ad,
    roughness: 0.4,
    metalness: 0.65,
  });
  const hoodBody = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.28), hoodMat);
  hood.add(hoodBody);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.26), hoodMat);
  visor.position.set(0, 0.16, -0.14);
  visor.rotation.x = 0.4;
  hood.add(visor);
  for (let i = -1; i <= 1; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.025, 0.05), clampMat);
    slat.position.set(0, i * 0.075, -0.145);
    slat.rotation.x = -0.45;
    hood.add(slat);
  }
  group.add(hood);

  const turbine = createRoofTurbine(THREE, 0.0, 9.05, 0.9);
  group.add(turbine.root);

  return {
    group,
    update(dt) {
      exhaustFront.rotor.rotation.y += dt * 15.0;
      exhaustRear.rotor.rotation.y += dt * 15.0;
      turbine.rotor.rotation.y += dt * 6.8;
    },
    setTheme(isDark) {
      ductMat.color.setHex(isDark ? 0xdde3ea : 0xcbd2da);
    },
  };
}

function createRibbonMesh(THREE, curve, width, material) {
  const segments = 26;
  const positions = [];
  const uvs = [];
  const indices = [];
  const side = new THREE.Vector3();
  const upRef = new THREE.Vector3(0, 0, 1);

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    side.crossVectors(tangent, upRef);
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

function buildScenario3Hardware(THREE) {
  const group = new THREE.Group();
  group.name = 'scenario3-hardware';

  const ribbonTex = createStackRibbonTexture(THREE);
  const ribbonMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    map: ribbonTex,
    transparent: true,
    opacity: 0.52,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // Translucent convective plumes stream through the jack-roof void without colliding with houseModel geometry.
  const ribbonPaths = [
    [
      [-0.75, 6.2, -4.85],
      [-0.65, 7.35, -4.65],
      [-0.75, 8.3, -4.65],
      [-1.35, 9.15, -4.75],
    ],
    [
      [-0.25, 6.1, -4.55],
      [-0.22, 7.45, -4.45],
      [-0.2, 8.5, -4.45],
      [-0.15, 9.65, -4.5],
    ],
    [
      [0.2, 6.2, -4.65],
      [0.18, 7.4, -4.45],
      [0.32, 8.35, -4.35],
      [0.95, 9.15, -4.25],
    ],
    [
      [-0.35, 6.3, -4.15],
      [-0.3, 7.45, -4.2],
      [-0.3, 8.35, -4.05],
      [-0.35, 9.1, -3.55],
    ],
  ];

  for (const pts of ribbonPaths) {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const mesh = createRibbonMesh(THREE, curve, 0.24, ribbonMat);
    mesh.renderOrder = 1;
    group.add(mesh);
  }

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x0284c7,
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const stackRings = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.47, 24), ringMat.clone());
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.set(-0.3, 7.25 + i * 0.62, -4.5);
    ring.renderOrder = 1;
    group.add(ring);
    stackRings.push({ mesh: ring, mat: ring.material, offset: 0.15 + i / 3 });
  }

  return {
    group,
    update(dt, elapsed) {
      if (ribbonTex) {
        ribbonTex.offset.y -= dt * 0.58;
      }
      for (const r of stackRings) {
        const p = (elapsed * 0.42 + r.offset) % 1;
        r.mesh.position.y = 6.95 + p * 2.15;
        const s = 0.72 + p * 0.72;
        r.mesh.scale.set(s, s, 1);
        r.mat.opacity = Math.sin(p * Math.PI) * 0.34;
      }
    },
    setTheme(isDark) {
      ribbonMat.color.setHex(isDark ? 0x7dd3fc : 0x0284c7);
      ribbonMat.opacity = isDark ? 0.58 : 0.48;
      const ringHex = isDark ? 0x38bdf8 : 0x0284c7;
      for (const r of stackRings) r.mat.color.setHex(ringHex);
    },
  };
}

function createSopiSopiExhaustFan(THREE, x, y, z) {
  const root = new THREE.Group();
  root.position.set(x, y, z);

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0xf0ede6,
    roughness: 0.42,
    metalness: 0.15,
  });
  const shroudMat = new THREE.MeshStandardMaterial({
    color: 0x9aa3ad,
    roughness: 0.36,
    metalness: 0.65,
    side: THREE.DoubleSide,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x262422,
    roughness: 0.55,
    metalness: 0.35,
  });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.35,
    metalness: 0.18,
    side: THREE.DoubleSide,
  });

  // Mounts flush against the inner face of the z=-3.85 rear gable wall (inner face z=-3.71).
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.04), frameMat);
  plate.position.z = 0.12;
  root.add(plate);

  const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.25, 20, 1, true), shroudMat);
  shroud.rotation.x = Math.PI * 0.5;
  shroud.position.z = 0.06;
  root.add(shroud);

  const trimRing = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.016, 8, 22), shroudMat);
  trimRing.position.z = 0.18;
  root.add(trimRing);

  for (let i = 0; i < 4; i++) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.38, 6), darkMat);
    strut.rotation.z = (i * Math.PI) / 4;
    strut.position.z = 0.1;
    root.add(strut);
  }

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.08, 12), darkMat);
  hub.rotation.x = Math.PI * 0.5;
  hub.position.z = 0.11;
  root.add(hub);

  const rotor = new THREE.Group();
  rotor.position.z = 0.14;
  const bladeGeo = new THREE.BoxGeometry(0.065, 0.16, 0.01);
  for (let i = 0; i < 5; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.z = (i * Math.PI * 2) / 5;
    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    blade.position.y = 0.1;
    blade.rotation.y = 0.36;
    pivot.add(blade);
    rotor.add(pivot);
  }
  root.add(rotor);

  const suctionRings = [];
  for (let i = 0; i < 2; i++) {
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xfb923c,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.195, 24), ringMat);
    ring.position.z = 0.24 + i * 0.24;
    root.add(ring);
    suctionRings.push({ mesh: ring, mat: ringMat, phaseOffset: 0.15 + i * 0.5 });
  }

  return {
    root,
    rotor,
    suctionRings,
    setTheme(isDark) {
      frameMat.color.setHex(isDark ? 0xdbe2ea : 0xf0ede6);
      shroudMat.color.setHex(isDark ? 0xb4bec8 : 0x9aa3ad);
      const ringHex = isDark ? 0xfb923c : 0xea580c;
      for (const r of suctionRings) r.mat.color.setHex(ringHex);
    },
  };
}

function buildLevel4SafeHardware(THREE) {
  const group = new THREE.Group();
  group.name = 'hwLevel4Safe';

  const exhaustFront = createCeilingExhaustUnit(THREE, -1.45, 1.2, true);
  const exhaustRear = createCeilingExhaustUnit(THREE, -0.2, -3.2, true);
  group.add(exhaustFront.unit, exhaustRear.unit);

  const ductMat = new THREE.MeshStandardMaterial({
    color: 0xd0d6dc,
    roughness: 0.28,
    metalness: 0.72,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  const ribMat = new THREE.MeshStandardMaterial({
    color: 0x646e78,
    roughness: 0.4,
    metalness: 0.75,
  });

  const up = new THREE.Vector3(0, 0, 1);
  const addRibbedDuct = (pts, tubularSegments, radius, ribCount, collarPos) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, tubularSegments, radius, 12, false), ductMat);
    tube.renderOrder = 1;
    group.add(tube);

    const ribGeo = new THREE.TorusGeometry(radius + 0.004, 0.011, 6, 14);
    for (let i = 1; i <= ribCount; i++) {
      const t = i / (ribCount + 1);
      const p = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t).normalize();
      const ring = new THREE.Mesh(ribGeo, ribMat);
      ring.position.copy(p);
      ring.quaternion.setFromUnitVectors(up, tangent);
      group.add(ring);
    }

    const wallCollar = new THREE.Mesh(new THREE.TorusGeometry(radius + 0.018, 0.018, 8, 16), ribMat);
    wallCollar.position.set(collarPos[0], collarPos[1], collarPos[2]);
    group.add(wallCollar);
  };

  // Both insulated flex ducts stay above the y=6.80 ceiling-top foil and exit straight through z=-3.85.
  addRibbedDuct(
    [
      [-1.45, 7.02, 1.2],
      [-1.42, 7.32, 0.7],
      [-1.36, 7.42, -0.5],
      [-1.3, 7.43, -2.05],
      [-1.26, 7.42, -3.3],
      [-1.25, 7.42, -3.92],
    ],
    40,
    0.115,
    18,
    [-1.25, 7.42, -3.72],
  );

  addRibbedDuct(
    [
      [-0.2, 7.02, -3.2],
      [-0.21, 7.3, -3.35],
      [-0.23, 7.41, -3.6],
      [-0.25, 7.42, -3.92],
    ],
    18,
    0.11,
    5,
    [-0.25, 7.42, -3.72],
  );

  const sopiFan = createSopiSopiExhaustFan(THREE, 0.0, 8.15, -3.82);
  group.add(sopiFan.root);

  return {
    group,
    update(dt, elapsed) {
      exhaustFront.rotor.rotation.y += dt * 15.0;
      exhaustRear.rotor.rotation.y += dt * 15.0;
      sopiFan.rotor.rotation.z -= dt * 14.5;

      for (const r of sopiFan.suctionRings) {
        const p = (elapsed * 1.05 + r.phaseOffset) % 1;
        r.mesh.position.z = 0.56 - p * 0.36;
        const s = 1.24 - p * 0.34;
        r.mesh.scale.set(s, s, 1);
        r.mat.opacity = Math.sin(p * Math.PI) * 0.38;
      }
    },
    setTheme(isDark) {
      ductMat.color.setHex(isDark ? 0xdde3ea : 0xcbd2da);
      ribMat.color.setHex(isDark ? 0x86919d : 0x646e78);
      sopiFan.setTheme(isDark);
    },
  };
}

function buildRadiantHeatSystem(THREE) {
  const group = new THREE.Group();
  group.name = 'radiant-heat';

  const waveTex = createHeatWaveTexture(THREE);
  const wallTex = createWallGlowTexture(THREE);

  const roofWaves = [];
  const waveSpecs = [
    { x: -1.48, z: 1.25, w: 2.05, d: 3.05, phase: 0.16 },
    { x: -1.48, z: 1.25, w: 2.05, d: 3.05, phase: 0.49 },
    { x: -1.48, z: 1.25, w: 2.05, d: 3.05, phase: 0.82 },
    { x: 1.05, z: 0.55, w: 2.05, d: 1.85, phase: 0.28 },
    { x: 1.05, z: 0.55, w: 2.05, d: 1.85, phase: 0.78 },
  ];

  for (const spec of waveSpecs) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xea580c,
      map: waveTex,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(spec.w, spec.d), mat);
    plane.rotation.x = -Math.PI * 0.5;
    plane.position.set(spec.x, 7.0, spec.z);
    plane.renderOrder = 1;
    group.add(plane);
    roofWaves.push({ mesh: plane, mat, ...spec });
  }

  const chevronGeo = new THREE.ConeGeometry(0.115, 0.28, 6);
  const roofChevrons = [];
  const chevronCoords = [
    [-2.05, 2.2, 0.15],
    [-1.45, 1.5, 0.28],
    [-0.85, 2.1, 0.42],
    [-2.0, 0.45, 0.6],
    [-1.4, -0.05, 0.78],
    [-0.75, 0.65, 0.22],
    [0.45, 1.0, 0.38],
    [1.35, 0.55, 0.56],
    [0.85, -0.1, 0.74],
    [-1.55, 2.55, 0.5],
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
    mesh.position.set(x, 6.8, z);
    mesh.renderOrder = 2;
    group.add(mesh);
    roofChevrons.push({ mesh, mat, x, z, phase });
  }

  const makeWallZone = (planeSize, planePos, planeRotY, arrows, axisDir) => {
    const zoneGroup = new THREE.Group();
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      map: wallTex,
      transparent: true,
      opacity: 0.35,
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

    const arrowGeo = new THREE.ConeGeometry(0.11, 0.32, 6);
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

  // West wall facing empty lot (+X outer face at x=+2.78).
  const westZone = makeWallZone(
    [6.1, 5.2],
    [2.82, 3.85, -2.15],
    Math.PI * 0.5,
    [
      [3.85, 5.65, 0.35, 0.14],
      [3.85, 5.55, -1.75, 0.38],
      [3.85, 5.45, -3.85, 0.62],
      [3.85, 2.55, -0.35, 0.26],
      [3.85, 2.45, -2.55, 0.52],
      [3.85, 2.45, -4.45, 0.78],
    ],
    [-1, -0.16, 0],
  );

  // South rear wall facing neighbor yard (-Z outer face at z=-5.53).
  const southZone = makeWallZone(
    [5.1, 5.1],
    [0.0, 3.9, -5.57],
    Math.PI,
    [
      [-1.7, 5.6, -6.65, 0.16],
      [0.0, 5.7, -6.65, 0.42],
      [1.65, 5.55, -6.65, 0.68],
      [-1.1, 2.55, -6.65, 0.28],
      [1.25, 2.55, -6.65, 0.56],
    ],
    [0, -0.18, 1],
  );

  // Upper East wall rising above the attached 1-story neighbor roof (-X face at x=-2.78).
  const eastZone = makeWallZone(
    [6.8, 1.95],
    [-2.82, 5.75, -0.75],
    -Math.PI * 0.5,
    [
      [-3.82, 6.05, 1.85, 0.15],
      [-3.82, 5.9, 0.1, 0.36],
      [-3.82, 5.85, -1.75, 0.58],
      [-3.82, 5.8, -3.45, 0.8],
    ],
    [1, -0.18, 0],
  );

  let isDarkTheme = false;

  const updateZone = (zone, intensity, elapsed) => {
    const active = intensity > 0.06;
    zone.zoneGroup.visible = active;
    if (!active) return;

    const pulse = 0.88 + 0.12 * Math.sin(elapsed * 2.2);
    zone.glowMat.opacity = intensity * (isDarkTheme ? 0.44 : 0.36) * pulse;
    const travel = 0.85;

    for (const a of zone.arrows) {
      const p = (elapsed * 0.65 + a.phase) % 1;
      a.mesh.position.set(
        a.baseX + zone.dirVec.x * p * travel,
        a.baseY + zone.dirVec.y * p * travel,
        a.baseZ + zone.dirVec.z * p * travel,
      );
      a.mat.opacity = Math.sin(p * Math.PI) * intensity * (isDarkTheme ? 0.88 : 0.78);
    }
  };

  return {
    group,
    update(elapsed, scenarioIndex, sunKey) {
      const sunExp = SUN_EXPOSURE[sunKey] || SUN_EXPOSURE.midday;
      const mod = SCENARIO_THERMAL_MOD[scenarioIndex] || SCENARIO_THERMAL_MOD[0];
      const roofIntensity = sunExp.roof * mod.roof;

      const showRoofHeat = roofIntensity > 0.04;
      for (const w of roofWaves) {
        w.mesh.visible = showRoofHeat;
        if (!showRoofHeat) continue;

        const p = (elapsed * 0.42 + w.phase) % 1;
        if (mod.foilMode === 'underRoof') {
          // Foil layer reflects most radiant energy back upward just below the roof deck.
          const yOffset = Math.sin(p * Math.PI) * 0.32;
          w.mesh.position.y = 7.45 - yOffset;
          w.mat.opacity = Math.sin(p * Math.PI) * roofIntensity * (isDarkTheme ? 0.95 : 0.82);
        } else if (mod.foilMode === 'ceilingTop') {
          // Heat stops above the y=6.80 ceiling-top foil plane and bounces upward into the attic.
          if (p < 0.58) {
            const sub = p / 0.58;
            w.mesh.position.y = 7.56 - sub * 0.7;
            w.mat.opacity = Math.sin(sub * Math.PI * 0.82) * roofIntensity * (isDarkTheme ? 0.62 : 0.52);
          } else {
            const sub = (p - 0.58) / 0.42;
            w.mesh.position.y = 6.86 + sub * 0.38;
            w.mat.opacity = (1 - sub) * 0.55 * roofIntensity * (isDarkTheme ? 0.62 : 0.52);
          }
        } else {
          w.mesh.position.y = 7.62 - p * 2.22;
          w.mat.opacity = Math.sin(p * Math.PI) * roofIntensity * (isDarkTheme ? 0.56 : 0.48);
        }
      }

      for (const c of roofChevrons) {
        c.mesh.visible = showRoofHeat;
        if (!showRoofHeat) continue;

        const p = (elapsed * 0.55 + c.phase) % 1;
        const topY = Math.min(7.72, roofYAt(c.x) - 0.18);

        if (mod.foilMode === 'underRoof') {
          // Deflect upward halfway through the cycle to depict silver foil reflection.
          if (p < 0.5) {
            const sub = p * 2;
            c.mesh.position.y = topY - sub * 0.42;
            c.mesh.rotation.x = Math.PI;
          } else {
            const sub = (p - 0.5) * 2;
            c.mesh.position.y = topY - 0.42 + sub * 0.48;
            c.mesh.rotation.x = 0;
          }
          c.mat.opacity = Math.sin(p * Math.PI) * Math.min(1, roofIntensity * 2.1);
        } else if (mod.foilMode === 'ceilingTop') {
          // Cone half-height is 0.14, so bouncing at y=6.96 keeps tips at y>=6.82 above the y=6.80 foil.
          const startY = Math.min(7.6, roofYAt(c.x) - 0.16);
          const foilStopY = 6.96;
          const drop = Math.max(0.24, startY - foilStopY);
          if (p < 0.55) {
            const sub = p / 0.55;
            c.mesh.position.y = startY - sub * drop;
            c.mesh.rotation.x = Math.PI;
            c.mat.opacity = Math.sin(sub * Math.PI * 0.85) * roofIntensity * (isDarkTheme ? 0.96 : 0.88);
          } else {
            const sub = (p - 0.55) / 0.45;
            c.mesh.position.y = foilStopY + sub * (drop * 0.65);
            c.mesh.rotation.x = 0;
            c.mat.opacity = (1 - sub) * 0.72 * roofIntensity * (isDarkTheme ? 0.96 : 0.88);
          }
        } else {
          c.mesh.rotation.x = Math.PI;
          c.mesh.position.y = topY - p * 2.18;
          c.mat.opacity = Math.sin(p * Math.PI) * roofIntensity * (isDarkTheme ? 0.9 : 0.82);
        }
      }

      updateZone(westZone, sunExp.west * mod.wallWestSouth, elapsed);
      updateZone(southZone, sunExp.south * mod.wallWestSouth, elapsed);
      updateZone(eastZone, sunExp.east * mod.wallEast, elapsed);
    },
    setTheme(isDark) {
      isDarkTheme = Boolean(isDark);
      const waveHex = isDarkTheme ? 0xfb923c : 0xea580c;
      const chevronHex = isDarkTheme ? 0xf87171 : 0xdc2626;
      const wallHex = isDarkTheme ? 0xfb923c : 0xea580c;
      for (const w of roofWaves) w.mat.color.setHex(waveHex);
      for (const c of roofChevrons) c.mat.color.setHex(chevronHex);
      for (const z of [westZone, southZone, eastZone]) {
        z.glowMat.color.setHex(wallHex);
        for (const a of z.arrows) a.mat.color.setHex(wallHex);
      }
    },
  };
}

function buildSunSystem(THREE, scene) {
  const group = new THREE.Group();
  group.name = 'sun-visual-rig';

  const coreMat = new THREE.MeshBasicMaterial({ color: 0xfff3d6 });
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.58, 20, 16), coreMat);
  group.add(core);

  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xffd17a,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.95, 18, 14), haloMat);
  group.add(halo);

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.76, 0.83, 32), ringMat);
  group.add(ring);

  const beamMat = new THREE.LineDashedMaterial({
    color: 0xd97706,
    dashSize: 0.45,
    gapSize: 0.32,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });

  const beams = [];
  for (let i = 0; i < 3; i++) {
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 10, 0),
      new THREE.Vector3(0, 6, 0),
    ]);
    const line = new THREE.Line(geo, beamMat);
    line.computeLineDistances();
    group.add(line);
    beams.push(line);
  }

  // Own directional light yields to zero when the host scene already supplies one.
  let ownDirLight = null;
  if (scene) {
    ownDirLight = new THREE.DirectionalLight(0xfff3d6, 0);
    ownDirLight.castShadow = true;
    ownDirLight.shadow.mapSize.width = 1024;
    ownDirLight.shadow.mapSize.height = 1024;
    ownDirLight.shadow.camera.near = 2;
    ownDirLight.shadow.camera.far = 36;
    const d = 11;
    ownDirLight.shadow.camera.left = -d;
    ownDirLight.shadow.camera.right = d;
    ownDirLight.shadow.camera.top = d;
    ownDirLight.shadow.camera.bottom = -d;
    ownDirLight.shadow.bias = -0.0005;
    scene.add(ownDirLight);
  }

  const centerVec = new THREE.Vector3(...SUN_ORBIT_CENTER);
  const currentDir = new THREE.Vector3(2.5, 16, -2.5).normalize();
  const targetDir = currentDir.clone();
  const currentTargets = SUN_BEAM_TARGETS.midday.map((p) => new THREE.Vector3(...p));
  const goalTargets = SUN_BEAM_TARGETS.midday.map((p) => new THREE.Vector3(...p));
  const currentColor = new THREE.Color(SUN_TIMES.midday.color);
  const targetColor = new THREE.Color(SUN_TIMES.midday.color);
  let currentIntensity = SUN_TIMES.midday.intensity;
  let targetIntensity = SUN_TIMES.midday.intensity;
  let isDarkTheme = false;
  let verifiedOnFrame = false;
  let hasExternalDirLight = false;

  const visualPos = new THREE.Vector3();
  const beamStart = new THREE.Vector3();
  const beamDelta = new THREE.Vector3();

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
      if (len > 1.2) {
        beamDelta.divideScalar(len);
        beamStart.copy(visualPos).addScaledVector(beamDelta, 1.05);
      } else {
        beamStart.copy(visualPos);
      }
      const posAttr = beams[i].geometry.attributes.position;
      posAttr.setXYZ(0, beamStart.x, beamStart.y, beamStart.z);
      posAttr.setXYZ(1, target.x, target.y, target.z);
      posAttr.needsUpdate = true;
      beams[i].computeLineDistances();
    }

    if (ownDirLight) {
      ownDirLight.position.copy(currentDir).multiplyScalar(18).add(centerVec);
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
      const cfg = SUN_TIMES[sunKey] || SUN_TIMES.midday;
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
  group.name = 'airflow-simulation';

  if (scene) {
    scene.add(group);
  }

  const rng = createSeededRandom(202607);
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

  const hardwareS1 = buildScenario1Hardware(THREE);
  const hardwareS2 = buildScenario2Hardware(THREE);
  const hardwareS3 = buildScenario3Hardware(THREE);
  const hwLevel4Safe = buildLevel4SafeHardware(THREE);
  group.add(hardwareS1.group, hardwareS2.group, hardwareS3.group, hwLevel4Safe.group);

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

      const heat = sampleHeatAlongStream(stream.heat, t);
      sampleThermalColor(heat, colorOut);
      arrowMesh.setColorAt(i, colorOut);
    }

    arrowMesh.instanceMatrix.needsUpdate = true;
    if (arrowMesh.instanceColor) {
      arrowMesh.instanceColor.needsUpdate = true;
    }
  };

  const syncHardwareVisibility = () => {
    hardwareS1.group.visible = activeScenario === 1;
    hardwareS2.group.visible = activeScenario === 2;
    hardwareS3.group.visible = activeScenario === 3;
    hwLevel4Safe.group.visible = activeScenario === 4;
  };

  function setScenario(scenarioIndex) {
    activeScenario = Math.max(0, Math.min(5, Math.round(Number(scenarioIndex) || 0)));
    syncHardwareVisibility();
    applyParticleTransforms();
    radiantHeat.update(simElapsed, activeScenario, activeSunKey);
  }

  function setSunTime(sunKey) {
    activeSunKey = SUN_TIMES[sunKey] ? sunKey : 'midday';
    sunSystem.setSunTime(activeSunKey, isPaused);
    radiantHeat.update(simElapsed, activeScenario, activeSunKey);
  }

  function setPaused(paused) {
    isPaused = Boolean(paused);
  }

  function setTheme(isDark) {
    isDarkTheme = Boolean(isDark);
    hardwareS1.setTheme(isDarkTheme);
    hardwareS2.setTheme(isDarkTheme);
    hardwareS3.setTheme(isDarkTheme);
    hwLevel4Safe.setTheme(isDarkTheme);
    radiantHeat.setTheme(isDarkTheme);
    sunSystem.setTheme(isDarkTheme);
    applyParticleTransforms();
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
    radiantHeat.update(simElapsed, activeScenario, activeSunKey);

    if (activeScenario === 1) {
      hardwareS1.update(dt, simElapsed);
    } else if (activeScenario === 2) {
      hardwareS2.update(dt);
    } else if (activeScenario === 3) {
      hardwareS3.update(dt, simElapsed);
    } else if (activeScenario === 4) {
      hwLevel4Safe.update(dt, simElapsed);
    }
  }

  syncHardwareVisibility();
  sunSystem.setSunTime(activeSunKey, true);
  setTheme(false);
  applyParticleTransforms();
  radiantHeat.update(0, activeScenario, activeSunKey);

  return {
    group,
    setScenario,
    setSunTime,
    setPaused,
    setTheme,
    setVisible,
    update,
  };
}
