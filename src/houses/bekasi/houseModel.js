const WALL_EXT = 0.14;
const WALL_INT = 0.1;

// Lot footprint coordinates (1 unit = 1 meter, +Z Timur/Depan, -Z Barat/Belakang, +X Utara, -X Selatan).
const X_SOUTH = -3.0;
const Z_FRONT = 10.925;
const Z_LT2_FRONT = 6.675;
const Z_CARPORT_BACK = 4.925;
const Z_FOYER_BACK = 2.475;
const Z_KA_MID = -0.375;
const Z_TERAS_FRONT = -2.425;
const Z_LIVING_BACK = -3.225;
const Z_TAPER_START = -3.725;
const Z_LT2_BACK = -5.1;
const Z_KITCHEN_BACK = -6.725;
const Z_REAR = -10.925;

// Vertical elevations relative to Floor 1 FFL = 0.00.
const Y_GROUND = -0.22;
const Y_CARPORT = -0.15;
const Y_TERAS = -0.05;
const Y_FL1 = 0.0;
const Y_CEIL1 = 3.15;
const Y_FL2 = 3.6;
const Y_CEIL2 = 6.75;
const Y_DAK = 6.9;
const Y_DAK_PARAPET = 7.45;
const Y_ROOF_FRONT = 8.45;
const Y_ROOF_REAR = 7.35;
const Y_PARAPET_FRONT = 9.1;

function northBoundX(z) {
  return z >= Z_TAPER_START ? 3.0 : 3.0 - ((Z_TAPER_START - z) / 7.2) * 1.0;
}

function mainRoofY(z) {
  const t = (z - Z_LIVING_BACK) / (Z_LT2_FRONT - Z_LIVING_BACK);
  return Y_ROOF_REAR + t * (Y_ROOF_FRONT - Y_ROOF_REAR);
}

function setTextureColorSpace(THREE, texture) {
  if ('SRGBColorSpace' in THREE) {
    texture.colorSpace = THREE.SRGBColorSpace;
  }
}

function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function createUpvcRoofTexture(THREE, isWhite) {
  const canvas = createCanvas(512, 512);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = isWhite ? '#eef1f4' : '#969ba2';
  ctx.fillRect(0, 0, 512, 512);

  // Deep trapezoidal Alderon twin-wall UPVC ribs running along roof slope.
  const ribSpacing = 32;
  for (let x = 0; x < 512; x += ribSpacing) {
    const grad = ctx.createLinearGradient(x, 0, x + ribSpacing, 0);
    if (isWhite) {
      grad.addColorStop(0, '#c7ced6');
      grad.addColorStop(0.18, '#f5f7f9');
      grad.addColorStop(0.54, '#ffffff');
      grad.addColorStop(0.78, '#d9dfe6');
      grad.addColorStop(1, '#bcc4ce');
    } else {
      grad.addColorStop(0, '#6e737b');
      grad.addColorStop(0.2, '#a3a8b0');
      grad.addColorStop(0.55, '#b6bbc2');
      grad.addColorStop(0.8, '#81868f');
      grad.addColorStop(1, '#666b73');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, ribSpacing, 512);
  }

  ctx.fillStyle = isWhite ? 'rgba(130, 142, 156, 0.14)' : 'rgba(55, 50, 46, 0.16)';
  for (let y = 128; y < 512; y += 128) {
    ctx.fillRect(0, y, 512, 3);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2.4, 2.2);
  setTextureColorSpace(THREE, texture);
  return texture;
}

function createWpcSlatTexture(THREE) {
  const canvas = createCanvas(256, 256);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#3b2617';
  ctx.fillRect(0, 0, 256, 256);

  const slatPitch = 16;
  for (let x = 0; x < 256; x += slatPitch) {
    const grad = ctx.createLinearGradient(x, 0, x + slatPitch - 3, 0);
    grad.addColorStop(0, '#7c5030');
    grad.addColorStop(0.32, '#a8754b');
    grad.addColorStop(0.75, '#96633d');
    grad.addColorStop(1, '#6c4427');
    ctx.fillStyle = grad;
    ctx.fillRect(x + 1, 0, slatPitch - 4, 256);

    ctx.fillStyle = 'rgba(42, 24, 12, 0.16)';
    ctx.fillRect(x + 4, (x * 19) % 180, 2, 72);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.8, 1.4);
  setTextureColorSpace(THREE, texture);
  return texture;
}

function createGraniteTileTexture(THREE) {
  const canvas = createCanvas(256, 256);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f0ebe0';
  ctx.fillRect(0, 0, 256, 256);

  const cell = 64;
  const tones = ['#f1ece2', '#ede7dc', '#f3eee4', '#ebe5d9'];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      ctx.fillStyle = tones[(row * 5 + col * 3) % tones.length];
      ctx.fillRect(col * cell + 1, row * cell + 1, cell - 2, cell - 2);
    }
  }

  ctx.strokeStyle = 'rgba(155, 146, 132, 0.34)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 256; i += cell) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3.2, 4.0);
  setTextureColorSpace(THREE, texture);
  return texture;
}

function createCarportPavingTexture(THREE) {
  const canvas = createCanvas(256, 256);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#4e5259';
  ctx.fillRect(0, 0, 256, 256);

  const cell = 64;
  const tones = ['#51565e', '#494d54', '#555a63', '#4c5058'];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      ctx.fillStyle = tones[(row * 3 + col * 7) % tones.length];
      ctx.fillRect(col * cell + 2, row * cell + 2, cell - 4, cell - 4);
    }
  }

  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  for (let i = 0; i < 160; i++) {
    ctx.fillRect((i * 47) % 256, (i * 89) % 256, 3, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3.0, 3.0);
  setTextureColorSpace(THREE, texture);
  return texture;
}

function createGravelTexture(THREE) {
  const canvas = createCanvas(256, 256);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#c8c2b6';
  ctx.fillRect(0, 0, 256, 256);

  const pebbles = ['#ded9ce', '#b5afa2', '#9e988c', '#eae6dc', '#cbc5b9'];
  for (let i = 0; i < 360; i++) {
    const px = (i * 73 + (i % 7) * 19) % 256;
    const py = (i * 137 + (i % 5) * 23) % 256;
    const r = 2.2 + (i % 4) * 1.1;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fillStyle = pebbles[i % pebbles.length];
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.2, 5.2);
  setTextureColorSpace(THREE, texture);
  return texture;
}

function createFoilTexture(THREE) {
  const canvas = createCanvas(256, 256);
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 256, 256);
  bg.addColorStop(0, '#cfd8e2');
  bg.addColorStop(0.5, '#f2f6fa');
  bg.addColorStop(1, '#b1bcc8');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  const step = 18;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      ctx.beginPath();
      ctx.arc(x + step * 0.5, y + step * 0.5, 5.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(108, 122, 138, 0.38)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3.8, 5.4);
  setTextureColorSpace(THREE, texture);
  return texture;
}

function createExpandedMeshTexture(THREE) {
  const canvas = createCanvas(128, 128);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);

  ctx.strokeStyle = '#1f2226';
  ctx.lineWidth = 3.2;
  const stepX = 16;
  const stepY = 12;

  for (let y = -stepY; y <= 128 + stepY; y += stepY) {
    for (let x = -stepX; x <= 128 + stepX; x += stepX) {
      const ox = (Math.floor(y / stepY) % 2) * (stepX * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + ox, y);
      ctx.lineTo(x + ox + stepX * 0.5, y + stepY * 0.5);
      ctx.lineTo(x + ox, y + stepY);
      ctx.lineTo(x + ox - stepX * 0.5, y + stepY * 0.5);
      ctx.closePath();
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4.5, 2.2);
  setTextureColorSpace(THREE, texture);
  return texture;
}

function createWaterTexture(THREE) {
  const canvas = createCanvas(256, 256);
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#367584');
  grad.addColorStop(0.5, '#468a9a');
  grad.addColorStop(1, '#316a78');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 42; i++) {
    const x = (i * 53) % 256;
    const y = (i * 31) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(195, 234, 242, 0.24)' : 'rgba(20, 56, 66, 0.22)';
    ctx.fillRect(x, y, 42 + (i % 5) * 10, 3);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(6.0, 1.2);
  setTextureColorSpace(THREE, texture);
  return texture;
}

function createSawahTexture(THREE) {
  const canvas = createCanvas(256, 256);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#739850';
  ctx.fillRect(0, 0, 256, 256);

  const greens = ['#7ea457', '#6c914a', '#87ad5f', '#648844'];
  for (let row = 0; row < 16; row++) {
    ctx.fillStyle = greens[row % greens.length];
    ctx.fillRect(0, row * 16, 256, 13);
    ctx.fillStyle = 'rgba(54, 78, 34, 0.22)';
    ctx.fillRect(0, row * 16 + 13, 256, 3);
  }

  for (let x = 0; x < 256; x += 12) {
    ctx.fillStyle = 'rgba(210, 232, 165, 0.14)';
    ctx.fillRect(x, 0, 2, 256);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(5.0, 2.0);
  setTextureColorSpace(THREE, texture);
  return texture;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function createHouseModel(THREE) {
  const group = new THREE.Group();
  group.name = 'house-root-bekasi';

  const layers = {
    roof: new THREE.Group(),
    ceiling: new THREE.Group(),
    floor2: new THREE.Group(),
    floor1: new THREE.Group(),
    context: new THREE.Group(),
    labels: new THREE.Group(),
  };

  Object.entries(layers).forEach(([key, layer]) => {
    layer.name = `layer-${key}`;
    group.add(layer);
  });

  let isXRay = false;
  let isDarkTheme = false;
  let currentScenario = 0;
  let paintPalette = 'original3d';

  const xrayMaterials = [];
  const edgeEntries = [];
  const labelEntries = [];
  const compassEntries = [];
  const ceilingFans = [];
  const solarFilmPanes = [];

  function registerXrayMaterial(material, opts) {
    xrayMaterials.push({
      material,
      normalOpacity: opts.normalOpacity ?? 1,
      xrayOpacity: opts.xrayOpacity ?? 0.26,
      normalTransparent: opts.normalTransparent ?? (opts.normalOpacity !== undefined && opts.normalOpacity < 1),
      normalDepthWrite: opts.normalDepthWrite ?? true,
      xrayDepthWrite: opts.xrayDepthWrite ?? false,
    });
    return material;
  }

  function createEdgeMaterial(opts = {}) {
    const mat = new THREE.LineBasicMaterial({
      color: opts.lightColor ?? 0x4e4a44,
      transparent: true,
      opacity: opts.normalOpacity ?? 0.34,
    });
    edgeEntries.push({
      material: mat,
      lightColor: opts.lightColor ?? 0x4e4a44,
      darkColor: opts.darkColor ?? 0xb6afa3,
      normalOpacity: opts.normalOpacity ?? 0.34,
      xrayOpacity: opts.xrayOpacity ?? 0.72,
    });
    return mat;
  }

  const structEdgeMat = createEdgeMaterial({
    lightColor: 0x4e4a44,
    darkColor: 0xb6afa3,
    normalOpacity: 0.34,
    xrayOpacity: 0.72,
  });
  const roofEdgeMat = createEdgeMaterial({
    lightColor: 0x454e58,
    darkColor: 0xc8d4e0,
    normalOpacity: 0.42,
    xrayOpacity: 0.78,
  });
  const ceilingEdgeMat = createEdgeMaterial({
    lightColor: 0x766e64,
    darkColor: 0xd0c8bc,
    normalOpacity: 0.52,
    xrayOpacity: 0.76,
  });
  const foilEdgeMat = createEdgeMaterial({
    lightColor: 0x526474,
    darkColor: 0xbcd0e0,
    normalOpacity: 0.58,
    xrayOpacity: 0.84,
  });
  const hoodEdgeMat = createEdgeMaterial({
    lightColor: 0x262c32,
    darkColor: 0xd4dde6,
    normalOpacity: 0.72,
    xrayOpacity: 0.88,
  });

  function addEdges(mesh, edgeMaterial = structEdgeMat, threshold = 24) {
    const edges = new THREE.EdgesGeometry(mesh.geometry, threshold);
    const lines = new THREE.LineSegments(edges, edgeMaterial);
    mesh.add(lines);
    return lines;
  }

  function makeBox(w, h, d, material, x, y, z, opts = {}) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = opts.castShadow ?? true;
    mesh.receiveShadow = opts.receiveShadow ?? true;
    if (opts.edges) {
      addEdges(mesh, opts.edgeMat ?? structEdgeMat);
    }
    if (opts.parent) {
      opts.parent.add(mesh);
    }
    return mesh;
  }

  function makeSpanBox(x1, x2, y1, y2, z1, z2, material, opts = {}) {
    return makeBox(
      Math.abs(x2 - x1),
      Math.abs(y2 - y1),
      Math.abs(z2 - z1),
      material,
      (x1 + x2) * 0.5,
      (y1 + y2) * 0.5,
      (z1 + z2) * 0.5,
      opts
    );
  }

  // Oriented vertical wall segment spanning directly from (x1, z1) to (x2, z2) for tapered boundaries.
  function makeWallSegment(x1, z1, x2, z2, y1, y2, thickness, material, opts = {}) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(thickness, Math.abs(y2 - y1), len), material);
    mesh.position.set((x1 + x2) * 0.5, (y1 + y2) * 0.5, (z1 + z2) * 0.5);
    mesh.rotation.y = Math.atan2(dx, dz);
    mesh.castShadow = opts.castShadow ?? true;
    mesh.receiveShadow = opts.receiveShadow ?? true;
    if (opts.edges) {
      addEdges(mesh, opts.edgeMat ?? structEdgeMat);
    }
    if (opts.parent) {
      opts.parent.add(mesh);
    }
    return mesh;
  }

  // Extrudes a horizontal polygon slab from world [x, z] points across [y1, y2].
  function makePolygonSlab(pointsXZ, y1, y2, material, opts = {}) {
    const shape = new THREE.Shape();
    pointsXZ.forEach(([px, pz], index) => {
      if (index === 0) {
        shape.moveTo(px, -pz);
      } else {
        shape.lineTo(px, -pz);
      }
    });
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: Math.abs(y2 - y1),
      bevelEnabled: false,
    });
    const mesh = new THREE.Mesh(geo, material);
    mesh.rotation.x = -Math.PI * 0.5;
    mesh.position.y = Math.min(y1, y2);
    mesh.castShadow = opts.castShadow ?? true;
    mesh.receiveShadow = opts.receiveShadow ?? true;
    if (opts.edges) {
      addEdges(mesh, opts.edgeMat ?? structEdgeMat, 25);
    }
    if (opts.parent) {
      opts.parent.add(mesh);
    }
    return mesh;
  }

  // Extrudes a vertical profile in the Y-Z plane (for sloped side parapets along X).
  function makeYZProfileWall(pointsZY, x1, x2, material, opts = {}) {
    const shape = new THREE.Shape();
    pointsZY.forEach(([pz, py], index) => {
      if (index === 0) {
        shape.moveTo(pz, py);
      } else {
        shape.lineTo(pz, py);
      }
    });
    shape.closePath();

    const thickness = Math.abs(x2 - x1);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: false,
    });
    // Rotating -PI/2 around Y maps local +X -> +Z, +Y -> +Y, +Z -> -X.
    const mesh = new THREE.Mesh(geo, material);
    mesh.rotation.y = -Math.PI * 0.5;
    mesh.position.x = Math.max(x1, x2);
    mesh.castShadow = opts.castShadow ?? true;
    mesh.receiveShadow = opts.receiveShadow ?? true;
    if (opts.edges) {
      addEdges(mesh, opts.edgeMat ?? structEdgeMat, 25);
    }
    if (opts.parent) {
      opts.parent.add(mesh);
    }
    return mesh;
  }

  // Procedural architectural textures.
  const upvcRawTex = createUpvcRoofTexture(THREE, false);
  const upvcWhiteTex = createUpvcRoofTexture(THREE, true);
  const wpcSlatTex = createWpcSlatTexture(THREE);
  const graniteTileTex = createGraniteTileTexture(THREE);
  const carportPavingTex = createCarportPavingTexture(THREE);
  const gravelTex = createGravelTexture(THREE);
  const foilTex = createFoilTexture(THREE);
  const expandedMeshTex = createExpandedMeshTexture(THREE);
  const waterTex = createWaterTexture(THREE);
  const sawahTex = createSawahTexture(THREE);

  // Exterior palette-aware materials updated live by setPaintPalette('original3d' | 'recommended').
  const extParapetMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x3d4148,
      roughness: 0.84,
      metalness: 0.04,
    }),
    { normalOpacity: 1, xrayOpacity: 0.28, normalTransparent: false, normalDepthWrite: true }
  );

  const extWallExposedMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x525760,
      roughness: 0.86,
      metalness: 0.03,
    }),
    { normalOpacity: 1, xrayOpacity: 0.26, normalTransparent: false, normalDepthWrite: true }
  );

  const extWallSecondaryMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x5d626b,
      roughness: 0.88,
      metalness: 0.02,
    }),
    { normalOpacity: 1, xrayOpacity: 0.26, normalTransparent: false, normalDepthWrite: true }
  );

  const wpcFacadeMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      map: wpcSlatTex,
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0.04,
    }),
    { normalOpacity: 1, xrayOpacity: 0.34, normalTransparent: false, normalDepthWrite: true }
  );

  const wpcSlatSolidMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x9c6a43,
      roughness: 0.7,
      metalness: 0.04,
    }),
    { normalOpacity: 1, xrayOpacity: 0.34, normalTransparent: false, normalDepthWrite: true }
  );

  const intWallMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xf4f0e8,
      roughness: 0.9,
      metalness: 0.0,
    }),
    { normalOpacity: 1, xrayOpacity: 0.38, normalTransparent: false, normalDepthWrite: true }
  );

  const slabMat = new THREE.MeshStandardMaterial({
    color: 0xc5bfb5,
    roughness: 0.92,
    metalness: 0.02,
  });

  const dakBaseMat = new THREE.MeshStandardMaterial({
    color: 0xb1aba1,
    roughness: 0.92,
    metalness: 0.02,
  });

  const dakCoolCoatMat = new THREE.MeshStandardMaterial({
    color: 0xf4f6f8,
    roughness: 0.42,
    metalness: 0.05,
    emissive: new THREE.Color(0x1e5c7a),
    emissiveIntensity: 0.06,
  });

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x242629,
    roughness: 0.48,
    metalness: 0.52,
  });

  const expandedMeshMat = new THREE.MeshStandardMaterial({
    map: expandedMeshTex,
    color: 0x26292d,
    roughness: 0.56,
    metalness: 0.45,
    transparent: true,
    alphaTest: 0.12,
    side: THREE.DoubleSide,
  });

  const woodDarkMat = new THREE.MeshStandardMaterial({
    color: 0x624028,
    roughness: 0.72,
    metalness: 0.04,
  });

  const woodWarmMat = new THREE.MeshStandardMaterial({
    color: 0x9f724a,
    roughness: 0.74,
    metalness: 0.03,
  });

  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xa2c8d8,
    roughness: 0.14,
    metalness: 0.12,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });

  const glassActiveMat = new THREE.MeshStandardMaterial({
    color: 0x73b9da,
    roughness: 0.14,
    metalness: 0.12,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
  });

  const solarFilmGlassMat = new THREE.MeshStandardMaterial({
    color: 0x527d99,
    roughness: 0.12,
    metalness: 0.28,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });

  const frostedGlassMat = new THREE.MeshStandardMaterial({
    color: 0xd3e0e5,
    roughness: 0.42,
    metalness: 0.04,
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
  });

  const upvcRawMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      map: upvcRawTex,
      roughness: 0.54,
      metalness: 0.12,
      emissive: new THREE.Color(0x6e2408),
      emissiveIntensity: 0.16,
    }),
    { normalOpacity: 1, xrayOpacity: 0.24, normalTransparent: false, normalDepthWrite: true }
  );

  const upvcWhiteMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      map: upvcWhiteTex,
      roughness: 0.44,
      metalness: 0.08,
    }),
    { normalOpacity: 1, xrayOpacity: 0.24, normalTransparent: false, normalDepthWrite: true }
  );

  const pvcSoffitMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xc29e78,
      roughness: 0.72,
      metalness: 0.02,
    }),
    { normalOpacity: 1, xrayOpacity: 0.22, normalTransparent: false, normalDepthWrite: true }
  );

  const ceilingMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xf7f4ee,
      roughness: 0.86,
      metalness: 0.0,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    { normalOpacity: 0.58, xrayOpacity: 0.18, normalTransparent: true, normalDepthWrite: false }
  );

  const foilMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      map: foilTex,
      color: 0xeef4fa,
      roughness: 0.22,
      metalness: 0.84,
      emissive: new THREE.Color(0x1b374c),
      emissiveIntensity: 0.08,
      side: THREE.DoubleSide,
    }),
    { normalOpacity: 0.96, xrayOpacity: 0.54, normalTransparent: false, normalDepthWrite: true }
  );

  const weatherHoodMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xc8d0d8,
      roughness: 0.32,
      metalness: 0.74,
    }),
    { normalOpacity: 1, xrayOpacity: 0.86, normalTransparent: false, normalDepthWrite: true, xrayDepthWrite: true }
  );

  const hoodInteriorMat = new THREE.MeshStandardMaterial({
    color: 0x181a1d,
    roughness: 0.95,
    metalness: 0.1,
  });

  const voidSkylightMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xa6d2e6,
      roughness: 0.22,
      metalness: 0.14,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    { normalOpacity: 0.44, xrayOpacity: 0.22, normalTransparent: true, normalDepthWrite: false }
  );

  const shadingFinMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x3a3f46,
      roughness: 0.52,
      metalness: 0.28,
    }),
    { normalOpacity: 1, xrayOpacity: 0.48, normalTransparent: false, normalDepthWrite: true }
  );

  const floorGraniteMat = new THREE.MeshStandardMaterial({
    map: graniteTileTex,
    roughness: 0.62,
    metalness: 0.04,
  });

  const carportFloorMat = new THREE.MeshStandardMaterial({
    map: carportPavingTex,
    roughness: 0.88,
    metalness: 0.04,
  });

  const terasStoneMat = new THREE.MeshStandardMaterial({
    color: 0xd3ccc0,
    roughness: 0.9,
  });

  const wetTileMat = new THREE.MeshStandardMaterial({
    color: 0xcfd6d5,
    roughness: 0.82,
  });

  const gravelMat = new THREE.MeshStandardMaterial({
    map: gravelTex,
    roughness: 0.96,
  });

  const steppingStoneMat = new THREE.MeshStandardMaterial({
    color: 0xd8d4cc,
    roughness: 0.9,
  });

  const lawnMat = new THREE.MeshStandardMaterial({
    color: 0x7d9e58,
    roughness: 0.96,
  });

  const foliageDarkMat = new THREE.MeshStandardMaterial({ color: 0x3b6935, roughness: 0.88 });
  const foliageLightMat = new THREE.MeshStandardMaterial({ color: 0x558c44, roughness: 0.86 });
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x5e4633, roughness: 0.92 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x4b3b2c, roughness: 0.98 });

  const furnitureWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf6f3ec, roughness: 0.72 });
  const furnitureLinenMat = new THREE.MeshStandardMaterial({ color: 0xd8cfc2, roughness: 0.9 });
  const furnitureSlateMat = new THREE.MeshStandardMaterial({ color: 0x5c636b, roughness: 0.84 });
  const furnitureWarmMat = new THREE.MeshStandardMaterial({ color: 0xc29972, roughness: 0.84 });
  const fanBladeMat = new THREE.MeshStandardMaterial({ color: 0x2c2927, roughness: 0.44, metalness: 0.25 });
  const fanGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff3d8,
    emissive: new THREE.Color(0xffe1a8),
    emissiveIntensity: 0.45,
    roughness: 0.35,
  });
  const trussMat = new THREE.MeshStandardMaterial({ color: 0x8e969e, roughness: 0.46, metalness: 0.62 });

  function addPlantCluster(parent, x, y, z, scale = 1) {
    const cluster = new THREE.Group();
    cluster.position.set(x, y, z);
    const blobs = [
      [0, 0.22 * scale, 0, 0.24 * scale, foliageDarkMat],
      [-0.14 * scale, 0.18 * scale, 0.1 * scale, 0.17 * scale, foliageLightMat],
      [0.14 * scale, 0.16 * scale, -0.09 * scale, 0.16 * scale, foliageLightMat],
      [0.04 * scale, 0.32 * scale, 0.06 * scale, 0.14 * scale, foliageLightMat],
    ];
    for (const [bx, by, bz, r, mat] of blobs) {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), mat);
      puff.position.set(bx, by, bz);
      puff.scale.set(1.1, 0.82, 1.05);
      puff.castShadow = true;
      cluster.add(puff);
    }
    parent.add(cluster);
    return cluster;
  }

  function addCeilingFan(parent, x, y, z, speed) {
    const fanGroup = new THREE.Group();
    fanGroup.position.set(x, y, z);

    const rodLen = Math.max(0.12, Y_CEIL1 - y);
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.045, 16), darkMetalMat);
    canopy.position.y = rodLen;
    fanGroup.add(canopy);

    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, rodLen, 10), darkMetalMat);
    rod.position.y = rodLen * 0.5;
    fanGroup.add(rod);

    const bladeHub = new THREE.Group();
    const motorHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.06, 18), darkMetalMat);
    bladeHub.add(motorHousing);

    const lightCap = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.025, 16), fanGlowMat);
    lightCap.position.y = -0.038;
    bladeHub.add(lightCap);

    const bladeCount = 5;
    for (let i = 0; i < bladeCount; i++) {
      const angle = (i / bladeCount) * Math.PI * 2;
      const arm = new THREE.Group();
      arm.rotation.y = angle;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.012, 0.105), fanBladeMat);
      blade.position.set(0.36, 0.004, 0);
      blade.rotation.x = 0.14;
      blade.castShadow = false;
      arm.add(blade);
      bladeHub.add(arm);
    }

    fanGroup.add(bladeHub);
    parent.add(fanGroup);
    ceilingFans.push({ fanGroup, bladeHub, speed });
    return fanGroup;
  }

  function addCasementWindow(parent, opts) {
    // Axis 'z' places frame on a constant-Z wall; axis 'x' places frame on a constant-X wall.
    const { axis, pos, spanStart, spanEnd, y1, y2, leaves = 2, swingDir = 1, solarFilm = false } = opts;
    const width = spanEnd - spanStart;
    const height = y2 - y1;
    const centerSpan = (spanStart + spanEnd) * 0.5;
    const centerY = (y1 + y2) * 0.5;
    const frameDepth = 0.12;
    const bar = 0.045;
    const winGroup = new THREE.Group();
    const pivots = [];

    if (axis === 'z') {
      makeBox(width, bar, frameDepth, darkMetalMat, centerSpan, y1 + bar * 0.5, pos, { parent: winGroup });
      makeBox(width, bar, frameDepth, darkMetalMat, centerSpan, y2 - bar * 0.5, pos, { parent: winGroup });
      makeBox(bar, height, frameDepth, darkMetalMat, spanStart + bar * 0.5, centerY, pos, { parent: winGroup });
      makeBox(bar, height, frameDepth, darkMetalMat, spanEnd - bar * 0.5, centerY, pos, { parent: winGroup });

      const innerW = width - bar * 2;
      const leafW = innerW / leaves;
      const innerH = height - bar * 2;

      for (let i = 0; i < leaves; i++) {
        const lx1 = spanStart + bar + i * leafW;
        const lx2 = lx1 + leafW;
        const isSwingable = leaves === 1 || i === leaves - 1 || (leaves >= 4 && (i === 1 || i === 2));

        if (i > 0) {
          makeBox(0.036, innerH, 0.08, darkMetalMat, lx1, centerY, pos, { parent: winGroup });
        }

        if (!isSwingable) {
          const pane = makeBox(leafW - 0.04, innerH - 0.04, 0.02, glassMat, (lx1 + lx2) * 0.5, centerY, pos, {
            parent: winGroup,
            castShadow: false,
          });
          if (solarFilm) solarFilmPanes.push(pane);
        } else {
          const pivot = new THREE.Group();
          const hingeOnRight = i % 2 === 1 || leaves === 1;
          const hingeX = hingeOnRight ? lx2 - 0.015 : lx1 + 0.015;
          const dirX = hingeOnRight ? -1 : 1;
          pivot.position.set(hingeX, centerY, pos + swingDir * 0.02);

          makeBox(leafW - 0.03, 0.035, 0.035, darkMetalMat, dirX * (leafW * 0.5 - 0.015), innerH * 0.5 - 0.02, 0, { parent: pivot });
          makeBox(leafW - 0.03, 0.035, 0.035, darkMetalMat, dirX * (leafW * 0.5 - 0.015), -innerH * 0.5 + 0.02, 0, { parent: pivot });
          makeBox(0.035, innerH - 0.03, 0.035, darkMetalMat, dirX * 0.018, 0, 0, { parent: pivot });
          makeBox(0.035, innerH - 0.03, 0.035, darkMetalMat, dirX * (leafW - 0.048), 0, 0, { parent: pivot });

          const pane = makeBox(leafW - 0.1, innerH - 0.1, 0.02, glassMat, dirX * (leafW * 0.5 - 0.015), 0, 0, {
            parent: pivot,
            castShadow: false,
          });
          if (solarFilm) solarFilmPanes.push(pane);

          winGroup.add(pivot);
          const openAngle = (hingeOnRight ? 1 : -1) * swingDir * 1.05;
          pivots.push({ pivot, openAngle, closedAngle: 0.04 * (hingeOnRight ? 1 : -1) * swingDir, pane, solarFilm });
        }
      }
    } else {
      makeBox(frameDepth, bar, width, darkMetalMat, pos, y1 + bar * 0.5, centerSpan, { parent: winGroup });
      makeBox(frameDepth, bar, width, darkMetalMat, pos, y2 - bar * 0.5, centerSpan, { parent: winGroup });
      makeBox(frameDepth, height, bar, darkMetalMat, pos, centerY, spanStart + bar * 0.5, { parent: winGroup });
      makeBox(frameDepth, height, bar, darkMetalMat, pos, centerY, spanEnd - bar * 0.5, { parent: winGroup });

      const innerW = width - bar * 2;
      const leafW = innerW / leaves;
      const innerH = height - bar * 2;

      for (let i = 0; i < leaves; i++) {
        const lz1 = spanStart + bar + i * leafW;
        const lz2 = lz1 + leafW;
        const isSwingable = leaves === 1 || i === leaves - 1;

        if (i > 0) {
          makeBox(0.08, innerH, 0.036, darkMetalMat, pos, centerY, lz1, { parent: winGroup });
        }

        if (!isSwingable) {
          const pane = makeBox(0.02, innerH - 0.04, leafW - 0.04, glassMat, pos, centerY, (lz1 + lz2) * 0.5, {
            parent: winGroup,
            castShadow: false,
          });
          if (solarFilm) solarFilmPanes.push(pane);
        } else {
          const pivot = new THREE.Group();
          const hingeZ = lz1 + 0.015;
          pivot.position.set(pos + swingDir * 0.02, centerY, hingeZ);

          makeBox(0.035, 0.035, leafW - 0.03, darkMetalMat, 0, innerH * 0.5 - 0.02, leafW * 0.5 - 0.015, { parent: pivot });
          makeBox(0.035, 0.035, leafW - 0.03, darkMetalMat, 0, -innerH * 0.5 + 0.02, leafW * 0.5 - 0.015, { parent: pivot });
          makeBox(0.035, innerH - 0.03, 0.035, darkMetalMat, 0, 0, 0.018, { parent: pivot });
          makeBox(0.035, innerH - 0.03, 0.035, darkMetalMat, 0, 0, leafW - 0.048, { parent: pivot });

          const pane = makeBox(0.02, innerH - 0.1, leafW - 0.1, glassMat, 0, 0, leafW * 0.5 - 0.015, {
            parent: pivot,
            castShadow: false,
          });
          if (solarFilm) solarFilmPanes.push(pane);

          winGroup.add(pivot);
          pivots.push({ pivot, openAngle: swingDir * 1.05, closedAngle: swingDir * 0.04, pane, solarFilm });
        }
      }
    }

    parent.add(winGroup);
    return { group: winGroup, pivots };
  }

  function addBovenVent(parent, axis, pos, spanStart, spanEnd, y1, y2) {
    const holder = new THREE.Group();
    const w = spanEnd - spanStart;
    const h = y2 - y1;
    const cSpan = (spanStart + spanEnd) * 0.5;
    const cy = (y1 + y2) * 0.5;
    const slatCount = Math.max(3, Math.round(h / 0.08));

    if (axis === 'z') {
      makeBox(w, 0.03, 0.1, darkMetalMat, cSpan, y1 + 0.015, pos, { parent: holder, castShadow: false });
      makeBox(w, 0.03, 0.1, darkMetalMat, cSpan, y2 - 0.015, pos, { parent: holder, castShadow: false });
      makeBox(0.03, h, 0.1, darkMetalMat, spanStart + 0.015, cy, pos, { parent: holder, castShadow: false });
      makeBox(0.03, h, 0.1, darkMetalMat, spanEnd - 0.015, cy, pos, { parent: holder, castShadow: false });
      for (let i = 0; i < slatCount; i++) {
        const sy = y1 + 0.05 + (i / Math.max(1, slatCount - 1)) * (h - 0.1);
        const slat = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, 0.016, 0.08), glassActiveMat);
        slat.position.set(cSpan, sy, pos);
        slat.rotation.x = 0.55;
        holder.add(slat);
      }
    } else {
      makeBox(0.1, 0.03, w, darkMetalMat, pos, y1 + 0.015, cSpan, { parent: holder, castShadow: false });
      makeBox(0.1, 0.03, w, darkMetalMat, pos, y2 - 0.015, cSpan, { parent: holder, castShadow: false });
      makeBox(0.1, h, 0.03, darkMetalMat, pos, cy, spanStart + 0.015, { parent: holder, castShadow: false });
      makeBox(0.1, h, 0.03, darkMetalMat, pos, cy, spanEnd - 0.015, { parent: holder, castShadow: false });
      for (let i = 0; i < slatCount; i++) {
        const sy = y1 + 0.05 + (i / Math.max(1, slatCount - 1)) * (h - 0.1);
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.016, w - 0.06), glassActiveMat);
        slat.position.set(pos, sy, cSpan);
        slat.rotation.z = -0.55;
        holder.add(slat);
      }
    }

    parent.add(holder);
    return holder;
  }

  function addWestWeatherHood(parent, cx, cy, zWall, size = 0.34) {
    const hood = new THREE.Group();
    const w = size;
    const h = size;
    const cowlDepth = size * 0.62;
    const zFlangeFront = zWall - 0.02;

    makeBox(w + 0.08, h + 0.08, 0.026, darkMetalMat, cx, cy, zWall - 0.01, {
      parent: hood,
      edges: true,
      edgeMat: hoodEdgeMat,
    });
    makeBox(w - 0.05, h - 0.05, 0.025, hoodInteriorMat, cx, cy, zWall - 0.028, {
      parent: hood,
      castShadow: false,
    });

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(size * 0.28, size * 0.28, 0.18, 14), darkMetalMat);
    collar.rotation.x = Math.PI * 0.5;
    collar.position.set(cx, cy, zWall + 0.07);
    hood.add(collar);

    const yTop = cy + h * 0.5;
    const yFront = yTop - cowlDepth;
    const zFront = zFlangeFront - cowlDepth;
    const cowlLen = Math.hypot(cowlDepth, cowlDepth);
    const cowlRoof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.024, 0.02, cowlLen), weatherHoodMat);
    cowlRoof.position.set(cx, (yTop + yFront) * 0.5, (zFlangeFront + zFront) * 0.5);
    cowlRoof.rotation.x = -Math.PI * 0.25;
    cowlRoof.castShadow = true;
    addEdges(cowlRoof, hoodEdgeMat);
    hood.add(cowlRoof);

    makeBox(w + 0.024, 0.045, 0.02, weatherHoodMat, cx, yFront - 0.022, zFront + 0.004, {
      parent: hood,
      edges: true,
      edgeMat: hoodEdgeMat,
    });

    const cheekShape = new THREE.Shape();
    cheekShape.moveTo(0, h * 0.5);
    cheekShape.lineTo(cowlDepth, h * 0.5 - cowlDepth);
    cheekShape.lineTo(cowlDepth, h * 0.5 - cowlDepth - 0.045);
    cheekShape.lineTo(0, -h * 0.5);
    cheekShape.closePath();
    const cheekGeo = new THREE.ExtrudeGeometry(cheekShape, { depth: 0.018, bevelEnabled: false });
    for (const cheekX of [cx - w * 0.5 - 0.012, cx + w * 0.5 - 0.006]) {
      const cheek = new THREE.Mesh(cheekGeo, weatherHoodMat);
      cheek.rotation.y = Math.PI * 0.5;
      cheek.position.set(cheekX, cy, zFlangeFront);
      cheek.castShadow = true;
      addEdges(cheek, hoodEdgeMat, 25);
      hood.add(cheek);
    }

    for (const dy of [-0.09, -0.03, 0.03, 0.09]) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, 0.012, 0.055), darkMetalMat);
      slat.position.set(cx, cy + dy, zWall - 0.065);
      slat.rotation.x = -0.62;
      hood.add(slat);
    }

    parent.add(hood);
    return hood;
  }

  // Layer: context (street, neighbors, empty West lot, irrigation canal, sawah, compass).
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0xe6e0d4,
    roughness: 0.98,
    metalness: 0.0,
  });
  const groundPlane = new THREE.Mesh(new THREE.PlaneGeometry(76, 76), groundMat);
  groundPlane.rotation.x = -Math.PI * 0.5;
  groundPlane.position.set(0, Y_GROUND, -2);
  groundPlane.receiveShadow = true;
  layers.context.add(groundPlane);

  const siteGridLight = new THREE.GridHelper(50, 50, 0xbab2a4, 0xd8d1c4);
  siteGridLight.position.set(0, Y_GROUND + 0.008, -2);
  layers.context.add(siteGridLight);

  const siteGridDark = new THREE.GridHelper(50, 50, 0x3f3a34, 0x26231f);
  siteGridDark.position.set(0, Y_GROUND + 0.008, -2);
  siteGridDark.visible = false;
  layers.context.add(siteGridDark);

  const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0xd5cfc4, roughness: 0.94 });
  const streetMat = new THREE.MeshStandardMaterial({ color: 0xbfb9ae, roughness: 0.95 });
  makeSpanBox(-15, 15, Y_GROUND, -0.15, Z_FRONT, 12.1, sidewalkMat, {
    parent: layers.context,
    castShadow: false,
    receiveShadow: true,
  });
  makeSpanBox(-15, 15, Y_GROUND, -0.175, 12.1, 17.6, streetMat, {
    parent: layers.context,
    castShadow: false,
    receiveShadow: true,
  });

  const roadDashMat = new THREE.MeshBasicMaterial({ color: 0xf4f0e8 });
  for (let x = -12; x <= 12; x += 3.4) {
    makeBox(1.5, 0.01, 0.12, roadDashMat, x, -0.168, 14.85, {
      parent: layers.context,
      castShadow: false,
      receiveShadow: false,
    });
  }

  // Neighbors run the full 21.85 m on both sides, so one of them always sits between the camera
  // and our Lt 1. Keep them faint and depthWrite-free so rooms and airflow stay readable.
  const neighborWallMat = new THREE.MeshStandardMaterial({
    color: 0xd5cec1,
    roughness: 0.94,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
  });
  const neighborRoofMat = new THREE.MeshStandardMaterial({
    color: 0xbda99a,
    roughness: 0.92,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
  });

  // North neighbor (+X > +3.00): 1-story full house leaving our Lt 2 North wall exposed above y = 3.60.
  const northNeighborGroup = new THREE.Group();
  makePolygonSlab(
    [
      [3.08, Z_FRONT - 0.1],
      [8.8, Z_FRONT - 0.1],
      [8.8, Z_REAR + 0.1],
      [northBoundX(Z_REAR) + 0.08, Z_REAR + 0.1],
      [3.08, Z_TAPER_START],
    ],
    Y_GROUND,
    3.6,
    neighborWallMat,
    { parent: northNeighborGroup, edges: true, castShadow: false, receiveShadow: true }
  );

  const northRoofShape = new THREE.Shape();
  northRoofShape.moveTo(3.05, 3.6);
  northRoofShape.lineTo(5.92, 4.9);
  northRoofShape.lineTo(8.82, 3.6);
  northRoofShape.closePath();
  const northRoofMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(northRoofShape, { depth: 21.6, bevelEnabled: false }),
    neighborRoofMat
  );
  northRoofMesh.position.z = Z_REAR + 0.1;
  northRoofMesh.receiveShadow = true;
  addEdges(northRoofMesh, structEdgeMat, 25);
  northNeighborGroup.add(northRoofMesh);
  layers.context.add(northNeighborGroup);

  // South neighbor (-X < -3.00): 2-story full house shading our South wall up to y = 7.20+.
  const southNeighborGroup = new THREE.Group();
  makeSpanBox(-8.9, -3.08, Y_GROUND, 7.2, Z_REAR + 0.1, Z_FRONT - 0.1, neighborWallMat, {
    parent: southNeighborGroup,
    edges: true,
    castShadow: false,
    receiveShadow: true,
  });
  const southRoofShape = new THREE.Shape();
  southRoofShape.moveTo(-8.92, 7.2);
  southRoofShape.lineTo(-6.0, 8.6);
  southRoofShape.lineTo(-3.06, 7.2);
  southRoofShape.closePath();
  const southRoofMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(southRoofShape, { depth: 21.6, bevelEnabled: false }),
    neighborRoofMat
  );
  southRoofMesh.position.z = Z_REAR + 0.1;
  southRoofMesh.receiveShadow = true;
  addEdges(southRoofMesh, structEdgeMat, 25);
  southNeighborGroup.add(southRoofMesh);
  layers.context.add(southNeighborGroup);

  // West open lot (-Z < -10.925), Kali Irigasi Sawah, and rice fields (sawah).
  const emptyLotMat = new THREE.MeshStandardMaterial({ color: 0xc5cca9, roughness: 0.98 });
  makeSpanBox(-15, 15, Y_GROUND, -0.175, -16.2, Z_REAR, emptyLotMat, {
    parent: layers.context,
    castShadow: false,
    receiveShadow: true,
  });
  for (const [tx, tz, sc] of [
    [-6.2, -13.4, 1.15],
    [-1.4, -14.8, 0.9],
    [4.6, -13.1, 1.05],
    [8.2, -15.0, 1.2],
  ]) {
    addPlantCluster(layers.context, tx, -0.175, tz, sc);
  }

  const canalBankMat = new THREE.MeshStandardMaterial({ color: 0xb7b1a6, roughness: 0.94 });
  const canalWaterMat = new THREE.MeshStandardMaterial({
    map: waterTex,
    roughness: 0.22,
    metalness: 0.12,
  });
  makeSpanBox(-15, 15, Y_GROUND, 0.04, -16.46, -16.16, canalBankMat, {
    parent: layers.context,
    edges: true,
    castShadow: false,
    receiveShadow: true,
  });
  makeSpanBox(-15, 15, Y_GROUND, 0.04, -18.66, -18.36, canalBankMat, {
    parent: layers.context,
    edges: true,
    castShadow: false,
    receiveShadow: true,
  });
  makeSpanBox(-15, 15, Y_GROUND, -0.12, -18.36, -16.46, canalWaterMat, {
    parent: layers.context,
    castShadow: false,
    receiveShadow: true,
  });

  const sawahMat = new THREE.MeshStandardMaterial({
    map: sawahTex,
    roughness: 0.94,
  });
  makeSpanBox(-15, 15, Y_GROUND, -0.16, -22.5, -18.66, sawahMat, {
    parent: layers.context,
    castShadow: false,
    receiveShadow: true,
  });
  for (const bz of [-19.8, -21.2]) {
    makeSpanBox(-15, 15, -0.16, -0.08, bz - 0.12, bz + 0.12, canalBankMat, {
      parent: layers.context,
      castShadow: false,
    });
  }

  // Ground compass rose with North arrow pointing strictly along +X (Utara).
  const compassRingGroup = new THREE.Group();
  compassRingGroup.position.set(7.4, -0.145, 13.6);
  const ringMesh = new THREE.Mesh(
    new THREE.RingGeometry(0.82, 0.92, 32),
    new THREE.MeshBasicMaterial({ color: 0x7c7366, side: THREE.DoubleSide })
  );
  ringMesh.rotation.x = -Math.PI * 0.5;
  compassRingGroup.add(ringMesh);

  const northArrowShape = new THREE.Shape();
  northArrowShape.moveTo(0.74, 0);
  northArrowShape.lineTo(-0.18, 0.22);
  northArrowShape.lineTo(0.02, 0);
  northArrowShape.lineTo(-0.18, -0.22);
  northArrowShape.closePath();
  const northArrow = new THREE.Mesh(
    new THREE.ShapeGeometry(northArrowShape),
    new THREE.MeshBasicMaterial({ color: 0xb43809, side: THREE.DoubleSide })
  );
  northArrow.rotation.x = -Math.PI * 0.5;
  northArrow.position.y = 0.012;
  compassRingGroup.add(northArrow);
  layers.context.add(compassRingGroup);

  function createTextSprite(initialText, options = {}) {
    const isCompass = Boolean(options.isCompass);
    const width = isCompass ? 400 : 620;
    const height = isCompass ? 96 : 112;
    const canvas = createCanvas(width, height);
    const texture = new THREE.CanvasTexture(canvas);
    setTextureColorSpace(THREE, texture);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;

    const spriteMat = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthTest: isCompass,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(spriteMat);
    const scaleH = options.worldHeight ?? (isCompass ? 0.62 : 0.48);
    sprite.scale.set(scaleH * (width / height), scaleH, 1);
    sprite.renderOrder = isCompass ? 5 : 22;

    const entry = {
      sprite,
      canvas,
      texture,
      text: initialText,
      accent: options.accent ?? 'neutral',
      isCompass,
      draw(dark) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, width, height);

        const bg = dark ? 'rgba(26, 28, 32, 0.94)' : 'rgba(250, 248, 244, 0.95)';
        const border = dark ? '#8a867e' : '#7a7368';
        const fg = dark ? '#f4f2ec' : '#1b1a18';
        const accentColors = {
          hot: dark ? '#f2723c' : '#b43809',
          cool: dark ? '#5cb8e6' : '#036094',
          neutral: dark ? '#a8a298' : '#7a7368',
        };
        const pipColor = accentColors[entry.accent] ?? accentColors.neutral;

        const padX = isCompass ? 14 : 18;
        const padY = isCompass ? 14 : 16;
        const boxW = width - padX * 2;
        const boxH = height - padY * 2;

        drawRoundedRect(ctx, padX, padY, boxW, boxH, isCompass ? 10 : 12);
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = entry.accent === 'neutral' ? border : pipColor;
        ctx.stroke();

        ctx.font = isCompass
          ? '600 30px "IBM Plex Mono", ui-monospace, SFMono-Regular, monospace'
          : '600 29px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (!isCompass) {
          ctx.beginPath();
          ctx.arc(padX + 28, height * 0.5, 9, 0, Math.PI * 2);
          ctx.fillStyle = pipColor;
          ctx.fill();
          ctx.fillStyle = fg;
          ctx.fillText(entry.text, width * 0.5 + 12, height * 0.5 + 1);
        } else {
          ctx.fillStyle = fg;
          ctx.fillText(entry.text, width * 0.5, height * 0.5 + 1);
        }

        texture.needsUpdate = true;
      },
    };

    entry.draw(isDarkTheme);
    if (isCompass) {
      compassEntries.push(entry);
    } else {
      labelEntries.push(entry);
    }
    return entry;
  }

  const cardinalDefs = [
    { text: 'T / Depan (Timur)', pos: [0, 0.45, 14.8], accent: 'cool' },
    { text: 'B / Belakang (Barat)', pos: [0, 0.45, -14.2], accent: 'hot' },
    { text: 'U / Tetangga 1 Lt', pos: [10.6, 0.45, 0.0], accent: 'neutral' },
    { text: 'S / Tetangga 2 Lt', pos: [-10.6, 0.45, 0.0], accent: 'neutral' },
  ];
  for (const item of cardinalDefs) {
    const spriteEntry = createTextSprite(item.text, {
      isCompass: true,
      accent: item.accent,
      worldHeight: 0.62,
    });
    spriteEntry.sprite.position.set(...item.pos);
    layers.context.add(spriteEntry.sprite);
  }

  // Layer: floor1 (carport, foyer, living room, stairs, courtyard, dapur, toilet, backyard).
  makeSpanBox(X_SOUTH, 3.0, Y_GROUND, Y_CARPORT, Z_CARPORT_BACK, Z_FRONT, carportFloorMat, {
    parent: layers.floor1,
    edges: true,
    castShadow: false,
  });

  // Main Floor 1 concrete slabs split by exact room elevations.
  makeSpanBox(X_SOUTH, 0.5, Y_GROUND, Y_FL1, Z_FOYER_BACK, Z_CARPORT_BACK, slabMat, {
    parent: layers.floor1,
    edges: true,
  });
  makeSpanBox(X_SOUTH, 2.0, Y_GROUND, Y_FL1, Z_TERAS_FRONT, Z_FOYER_BACK, slabMat, {
    parent: layers.floor1,
    edges: true,
  });
  makeSpanBox(X_SOUTH, 0.5, Y_GROUND, Y_FL1, Z_KITCHEN_BACK, Z_TERAS_FRONT, slabMat, {
    parent: layers.floor1,
    edges: true,
  });

  // Finished interior granite tile overlays (Living Room, Foyer, Gudang, Dapur).
  makeSpanBox(-1.26, 0.46, 0.002, 0.01, Z_FOYER_BACK + 0.04, Z_CARPORT_BACK - 0.06, floorGraniteMat, {
    parent: layers.floor1,
    castShadow: false,
  });
  makeSpanBox(-2.06, 1.96, 0.002, 0.01, Z_TERAS_FRONT + 0.04, Z_FOYER_BACK - 0.04, floorGraniteMat, {
    parent: layers.floor1,
    castShadow: false,
  });
  makeSpanBox(-2.86, 0.46, 0.002, 0.01, Z_KITCHEN_BACK + 0.08, Z_TERAS_FRONT + 0.04, floorGraniteMat, {
    parent: layers.floor1,
    castShadow: false,
  });

  // Teras Depan (FFL -0.05) and North stepping-stone corridor (gravel + 8 stepping stones).
  makeSpanBox(0.5, 3.0, Y_GROUND, Y_TERAS, Z_FOYER_BACK, Z_CARPORT_BACK, terasStoneMat, {
    parent: layers.floor1,
    edges: true,
  });
  makeSpanBox(2.0, 3.0, Y_GROUND, Y_TERAS - 0.02, Z_TERAS_FRONT, Z_FOYER_BACK, gravelMat, {
    parent: layers.floor1,
    castShadow: false,
  });
  for (let i = 0; i < 8; i++) {
    const sz = Z_FOYER_BACK - 0.34 - i * 0.6;
    makeBox(0.56, 0.045, 0.34, steppingStoneMat, 2.48, Y_TERAS, sz, {
      parent: layers.floor1,
      edges: true,
      castShadow: false,
    });
  }

  // Inner Courtyard / Teras Tengah (FFL -0.05) following the tapered North lot edge.
  makePolygonSlab(
    [
      [0.5, Z_TERAS_FRONT],
      [3.0, Z_TERAS_FRONT],
      [3.0, Z_TAPER_START],
      [northBoundX(-5.15), -5.15],
      [0.5, -5.15],
    ],
    Y_GROUND,
    Y_TERAS,
    terasStoneMat,
    { parent: layers.floor1, edges: true, castShadow: false }
  );

  // Toilet Lt 1 (FFL -0.05) tucked beside Dapur along the tapered North boundary.
  makePolygonSlab(
    [
      [0.5, -5.15],
      [northBoundX(-5.15), -5.15],
      [northBoundX(Z_KITCHEN_BACK), Z_KITCHEN_BACK],
      [0.5, Z_KITCHEN_BACK],
    ],
    Y_GROUND,
    Y_TERAS,
    wetTileMat,
    { parent: layers.floor1, edges: true, castShadow: false }
  );

  // Open 4.20m Backyard (tapered from 5.58m wide at kitchen back to 5.00m wide at rear fence).
  makePolygonSlab(
    [
      [X_SOUTH, Z_KITCHEN_BACK],
      [northBoundX(Z_KITCHEN_BACK), Z_KITCHEN_BACK],
      [northBoundX(Z_REAR), Z_REAR],
      [X_SOUTH, Z_REAR],
    ],
    Y_GROUND,
    Y_CARPORT + 0.04,
    lawnMat,
    { parent: layers.floor1, castShadow: false }
  );
  for (let i = 0; i < 4; i++) {
    makeBox(0.68, 0.035, 0.44, steppingStoneMat, -0.5, Y_CARPORT + 0.06, Z_KITCHEN_BACK - 0.58 - i * 0.78, {
      parent: layers.floor1,
      castShadow: false,
    });
  }

  // Front tree planter box and tall Ketapang/Palm tree passing cleanly through Carport canopy cutout.
  makeSpanBox(0.92, 2.86, Y_CARPORT, 0.24, 9.08, 10.76, extParapetMat, { parent: layers.floor1, edges: true });
  makeSpanBox(1.04, 2.74, 0.14, 0.22, 9.2, 10.64, soilMat, { parent: layers.floor1, castShadow: false });
  const frontTreeGroup = new THREE.Group();
  frontTreeGroup.position.set(1.85, 0.2, 9.9);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.115, 3.55, 10), barkMat);
  trunk.position.y = 1.78;
  trunk.castShadow = true;
  frontTreeGroup.add(trunk);
  const canopyTiers = [
    [0, 3.55, 0, 0.88, 0.34, foliageDarkMat],
    [0.24, 3.88, 0.16, 0.72, 0.28, foliageLightMat],
    [-0.22, 4.02, -0.14, 0.68, 0.26, foliageDarkMat],
    [0.04, 4.32, 0.02, 0.56, 0.24, foliageLightMat],
  ];
  for (const [cx, cy, cz, rx, ry, mat] of canopyTiers) {
    const tier = new THREE.Mesh(new THREE.DodecahedronGeometry(rx, 1), mat);
    tier.position.set(cx, cy, cz);
    tier.scale.set(1, ry / rx, 1);
    tier.castShadow = true;
    frontTreeGroup.add(tier);
  }
  layers.floor1.add(frontTreeGroup);

  // Front expanded-metal perforated black sliding gate at z = +10.925.
  makeSpanBox(X_SOUTH, -2.76, Y_CARPORT, 2.15, Z_FRONT - 0.18, Z_FRONT, extParapetMat, {
    parent: layers.floor1,
    edges: true,
  });
  makeSpanBox(2.76, 3.0, Y_CARPORT, 2.15, Z_FRONT - 0.18, Z_FRONT, extParapetMat, {
    parent: layers.floor1,
    edges: true,
  });
  makeSpanBox(0.86, 2.76, Y_CARPORT, 1.35, Z_FRONT - 0.16, Z_FRONT, extParapetMat, {
    parent: layers.floor1,
    edges: true,
  });
  makeSpanBox(0.86, 2.76, 1.35, 1.98, Z_FRONT - 0.1, Z_FRONT - 0.05, expandedMeshMat, {
    parent: layers.floor1,
    castShadow: false,
  });
  // Main sliding gate frame + perforated mesh panels spanning carport entrance.
  makeSpanBox(-2.76, 0.86, 0.04, 1.98, Z_FRONT - 0.12, Z_FRONT - 0.08, expandedMeshMat, {
    parent: layers.floor1,
    castShadow: false,
  });
  makeSpanBox(-2.76, 0.86, 1.94, 2.02, Z_FRONT - 0.14, Z_FRONT - 0.06, darkMetalMat, { parent: layers.floor1 });
  makeSpanBox(-2.76, 0.86, -0.02, 0.06, Z_FRONT - 0.14, Z_FRONT - 0.06, darkMetalMat, { parent: layers.floor1 });
  for (const gx of [-2.74, -1.55, -0.35, 0.84]) {
    makeBox(0.06, 2.04, 0.08, darkMetalMat, gx, 1.0, Z_FRONT - 0.1, { parent: layers.floor1 });
  }

  // Stylized parked compact SUV in Carport at (x: -1.45, z: +7.80).
  const carGroup = new THREE.Group();
  carGroup.position.set(-1.45, Y_CARPORT, 7.8);
  const carBodyMat = new THREE.MeshStandardMaterial({ color: 0xeae8e3, roughness: 0.34, metalness: 0.16 });
  const carGlassMat = new THREE.MeshStandardMaterial({ color: 0x2c3238, roughness: 0.18, metalness: 0.28 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x222325, roughness: 0.86 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xc8cdd2, roughness: 0.34, metalness: 0.65 });

  makeBox(1.68, 0.64, 3.96, carBodyMat, 0, 0.62, 0, { parent: carGroup, edges: true });
  makeBox(1.52, 0.56, 2.32, carBodyMat, 0, 1.18, -0.22, { parent: carGroup });
  makeBox(1.54, 0.44, 2.12, carGlassMat, 0, 1.2, -0.22, { parent: carGroup, castShadow: false });
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.58, 0.06), carGlassMat);
  windshield.position.set(0, 1.14, 1.04);
  windshield.rotation.x = -0.56;
  carGroup.add(windshield);

  const wheelGeo = new THREE.CylinderGeometry(0.31, 0.31, 0.22, 16);
  wheelGeo.rotateZ(Math.PI * 0.5);
  const hubGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.24, 12);
  hubGeo.rotateZ(Math.PI * 0.5);
  for (const [wx, wy, wz] of [
    [-0.78, 0.31, 1.22],
    [0.78, 0.31, 1.22],
    [-0.78, 0.31, -1.24],
    [0.78, 0.31, -1.24],
  ]) {
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    tire.position.set(wx, wy, wz);
    tire.castShadow = true;
    carGroup.add(tire);
    const hub = new THREE.Mesh(hubGeo, rimMat);
    hub.position.set(wx, wy, wz);
    carGroup.add(hub);
  }
  layers.floor1.add(carGroup);

  // Exterior perimeter walls on Floor 1.
  makeSpanBox(X_SOUTH, X_SOUTH + WALL_EXT, Y_CARPORT, 2.35, Z_CARPORT_BACK, Z_FRONT, extWallSecondaryMat, {
    parent: layers.floor1,
    edges: true,
  });
  makeSpanBox(X_SOUTH, X_SOUTH + WALL_EXT, Y_FL1, Y_FL2, Z_KITCHEN_BACK, Z_CARPORT_BACK, extWallSecondaryMat, {
    parent: layers.floor1,
    edges: true,
  });
  makeSpanBox(X_SOUTH, X_SOUTH + WALL_EXT, Y_CARPORT, 2.4, Z_REAR, Z_KITCHEN_BACK, extWallSecondaryMat, {
    parent: layers.floor1,
    edges: true,
  });

  // North perimeter wall (carport, lightwell corridor, tapered courtyard/toilet, tapered backyard).
  makeSpanBox(3.0 - WALL_EXT, 3.0, Y_CARPORT, 2.35, Z_CARPORT_BACK, Z_FRONT, extWallExposedMat, {
    parent: layers.floor1,
    edges: true,
  });
  makeSpanBox(3.0 - WALL_EXT, 3.0, Y_TERAS, 3.55, Z_TAPER_START, Z_CARPORT_BACK, extWallExposedMat, {
    parent: layers.floor1,
    edges: true,
  });
  makeWallSegment(
    3.0 - WALL_EXT * 0.5,
    Z_TAPER_START,
    northBoundX(Z_KITCHEN_BACK) - WALL_EXT * 0.5,
    Z_KITCHEN_BACK,
    Y_TERAS,
    3.3,
    WALL_EXT,
    extWallExposedMat,
    { parent: layers.floor1, edges: true }
  );
  makeWallSegment(
    northBoundX(Z_KITCHEN_BACK) - WALL_EXT * 0.5,
    Z_KITCHEN_BACK,
    northBoundX(Z_REAR) - WALL_EXT * 0.5,
    Z_REAR,
    Y_CARPORT,
    2.4,
    WALL_EXT,
    extWallExposedMat,
    { parent: layers.floor1, edges: true }
  );
  // Rear backyard perimeter wall at z = -10.925.
  makeSpanBox(X_SOUTH, northBoundX(Z_REAR), Y_CARPORT, 2.4, Z_REAR, Z_REAR + WALL_EXT, extWallExposedMat, {
    parent: layers.floor1,
    edges: true,
  });

  // Gudang (x: -3.00..-1.325, z: +2.475..+4.925) + Foyer (x: -1.325..+0.50, z: +2.475..+4.925).
  makeSpanBox(X_SOUTH + WALL_EXT, -2.42, Y_FL1, Y_FL2, Z_CARPORT_BACK - WALL_EXT, Z_CARPORT_BACK, extWallExposedMat, {
    parent: layers.floor1,
  });
  makeSpanBox(-1.62, -1.28, Y_FL1, Y_FL2, Z_CARPORT_BACK - WALL_EXT, Z_CARPORT_BACK, extWallExposedMat, {
    parent: layers.floor1,
  });
  makeSpanBox(-2.42, -1.62, 2.15, Y_FL2, Z_CARPORT_BACK - WALL_EXT, Z_CARPORT_BACK, extWallExposedMat, {
    parent: layers.floor1,
  });
  // Gudang steel swing door + vertical WPC facade slats on carport-facing front.
  makeSpanBox(-2.4, -1.64, Y_FL1, 2.12, Z_CARPORT_BACK - 0.08, Z_CARPORT_BACK - 0.02, darkMetalMat, {
    parent: layers.floor1,
    edges: true,
  });
  makeSpanBox(-2.95, -2.42, 0.05, 3.12, Z_CARPORT_BACK, Z_CARPORT_BACK + 0.04, wpcFacadeMat, {
    parent: layers.floor1,
    castShadow: false,
  });
  makeSpanBox(-1.62, -1.32, 0.05, 3.12, Z_CARPORT_BACK, Z_CARPORT_BACK + 0.04, wpcFacadeMat, {
    parent: layers.floor1,
    castShadow: false,
  });
  makeSpanBox(-2.42, -1.62, 2.16, 3.12, Z_CARPORT_BACK, Z_CARPORT_BACK + 0.04, wpcFacadeMat, {
    parent: layers.floor1,
    castShadow: false,
  });

  // Foyer front entry wall (z = +4.925, x = -1.28..+0.50) with main timber door & transom.
  makeSpanBox(-1.28, -0.96, Y_FL1, Y_FL2, Z_CARPORT_BACK - WALL_EXT, Z_CARPORT_BACK, extWallExposedMat, {
    parent: layers.floor1,
  });
  makeSpanBox(-0.04, 0.5, Y_FL1, Y_FL2, Z_CARPORT_BACK - WALL_EXT, Z_CARPORT_BACK, extWallExposedMat, {
    parent: layers.floor1,
  });
  makeSpanBox(-0.96, -0.04, 2.68, Y_FL2, Z_CARPORT_BACK - WALL_EXT, Z_CARPORT_BACK, extWallExposedMat, {
    parent: layers.floor1,
  });
  makeSpanBox(-0.94, -0.06, Y_FL1, 2.18, Z_CARPORT_BACK - 0.08, Z_CARPORT_BACK - 0.01, woodDarkMat, {
    parent: layers.floor1,
    edges: true,
  });
  makeBox(0.03, 0.24, 0.06, darkMetalMat, -0.18, 1.05, Z_CARPORT_BACK + 0.02, { parent: layers.floor1 });
  makeSpanBox(-0.94, -0.06, 2.22, 2.66, Z_CARPORT_BACK - 0.07, Z_CARPORT_BACK - 0.04, glassMat, {
    parent: layers.floor1,
    castShadow: false,
  });

  // Foyer-to-Teras Depan wall (x = +0.50) with side window.
  makeSpanBox(0.45, 0.55, Y_FL1, 0.85, Z_FOYER_BACK, Z_CARPORT_BACK, extWallExposedMat, { parent: layers.floor1 });
  makeSpanBox(0.45, 0.55, 2.25, Y_FL2, Z_FOYER_BACK, Z_CARPORT_BACK, extWallExposedMat, { parent: layers.floor1 });
  makeSpanBox(0.45, 0.55, 0.85, 2.25, Z_FOYER_BACK, 3.05, extWallExposedMat, { parent: layers.floor1 });
  makeSpanBox(0.45, 0.55, 0.85, 2.25, 4.35, Z_CARPORT_BACK, extWallExposedMat, { parent: layers.floor1 });
  makeSpanBox(0.48, 0.52, 0.88, 2.22, 3.08, 4.32, glassMat, { parent: layers.floor1, castShadow: false });
  makeSpanBox(0.44, 0.56, 0.85, 0.9, 3.05, 4.35, darkMetalMat, { parent: layers.floor1 });
  makeSpanBox(0.44, 0.56, 2.2, 2.25, 3.05, 4.35, darkMetalMat, { parent: layers.floor1 });

  // Gudang/Foyer interior partitions and 1.225m Living Room opening at z = +2.475.
  makeSpanBox(-1.375, -1.275, Y_FL1, Y_CEIL1, Z_FOYER_BACK, Z_CARPORT_BACK - WALL_EXT, intWallMat, {
    parent: layers.floor1,
  });
  makeSpanBox(X_SOUTH + WALL_EXT, -0.92, Y_FL1, Y_CEIL1, Z_FOYER_BACK - 0.05, Z_FOYER_BACK + 0.05, intWallMat, {
    parent: layers.floor1,
  });
  makeSpanBox(0.305, 2.0, Y_FL1, Y_CEIL1, Z_FOYER_BACK - 0.05, Z_FOYER_BACK + 0.05, intWallMat, {
    parent: layers.floor1,
  });
  makeSpanBox(-0.92, 0.305, 2.45, Y_CEIL1, Z_FOYER_BACK - 0.05, Z_FOYER_BACK + 0.05, intWallMat, {
    parent: layers.floor1,
  });

  // Teras Depan concrete bench and breezeway entry into North corridor.
  makeSpanBox(0.56, 1.94, Y_TERAS, 0.42, Z_FOYER_BACK + 0.08, Z_FOYER_BACK + 0.56, terasStoneMat, {
    parent: layers.floor1,
    edges: true,
  });
  addPlantCluster(layers.floor1, 2.55, Y_TERAS, 4.45, 0.85);

  // Huge 3200x2000 black-aluminum glass wall between Living Room and North lightwell corridor (x = +2.00).
  makeSpanBox(1.94, 2.06, Y_FL1, Y_CEIL1, 1.62, Z_FOYER_BACK, intWallMat, { parent: layers.floor1 });
  makeSpanBox(1.94, 2.06, Y_FL1, Y_CEIL1, Z_TERAS_FRONT, -1.62, intWallMat, { parent: layers.floor1 });
  makeSpanBox(1.94, 2.06, 2.18, Y_CEIL1, -1.62, 1.62, intWallMat, { parent: layers.floor1 });
  makeSpanBox(1.94, 2.06, Y_FL1, 0.16, -1.62, 1.62, intWallMat, { parent: layers.floor1 });

  makeSpanBox(1.94, 2.06, 0.16, 0.21, -1.62, 1.62, darkMetalMat, { parent: layers.floor1 });
  makeSpanBox(1.94, 2.06, 2.13, 2.18, -1.62, 1.62, darkMetalMat, { parent: layers.floor1 });
  for (const gz of [-1.6, -0.54, 0.54, 1.6]) {
    makeBox(0.08, 2.02, 0.045, darkMetalMat, 2.0, 1.17, gz, { parent: layers.floor1 });
  }
  makeSpanBox(1.98, 2.02, 0.21, 2.13, -1.58, 1.58, glassMat, { parent: layers.floor1, castShadow: false });

  // Folding/sliding glass door between Living Room and Inner Courtyard at z = -2.425 (x: +0.50..+2.00).
  makeSpanBox(0.5, 2.0, 2.28, Y_CEIL1, Z_TERAS_FRONT - 0.06, Z_TERAS_FRONT + 0.06, intWallMat, {
    parent: layers.floor1,
  });
  makeSpanBox(0.5, 2.0, 2.23, 2.28, Z_TERAS_FRONT - 0.07, Z_TERAS_FRONT + 0.07, darkMetalMat, { parent: layers.floor1 });
  makeSpanBox(0.5, 0.55, Y_FL1, 2.28, Z_TERAS_FRONT - 0.07, Z_TERAS_FRONT + 0.07, darkMetalMat, { parent: layers.floor1 });
  makeSpanBox(1.95, 2.0, Y_FL1, 2.28, Z_TERAS_FRONT - 0.07, Z_TERAS_FRONT + 0.07, darkMetalMat, { parent: layers.floor1 });

  const terasDoorLeaf1 = new THREE.Group();
  const terasDoorLeaf2 = new THREE.Group();
  for (const [leaf, lx] of [
    [terasDoorLeaf1, 0.78],
    [terasDoorLeaf2, 1.24],
  ]) {
    leaf.position.set(lx, 1.12, Z_TERAS_FRONT);
    makeBox(0.46, 2.18, 0.04, darkMetalMat, 0, 0, 0, { parent: leaf });
    makeBox(0.38, 2.06, 0.02, glassActiveMat, 0, 0, 0, { parent: leaf, castShadow: false });
    layers.floor1.add(leaf);
  }
  // Fixed end glass leaf on Teras Tengah door.
  makeBox(0.46, 2.18, 0.04, darkMetalMat, 1.72, 1.12, Z_TERAS_FRONT - 0.03, { parent: layers.floor1 });
  makeBox(0.38, 2.06, 0.02, glassMat, 1.72, 1.12, Z_TERAS_FRONT - 0.03, {
    parent: layers.floor1,
    castShadow: false,
  });

  // Straight 20-step staircase ascending along South wall (x: -3.00..-2.10, z: +2.475 -> -3.225).
  const stairGroup = new THREE.Group();
  const stairSteps = 20;
  const stairZStart = Z_FOYER_BACK;
  const stairZEnd = Z_LIVING_BACK;
  const stepRun = (stairZStart - stairZEnd) / stairSteps;
  const stepRise = Y_FL2 / stairSteps;

  for (let i = 0; i < stairSteps; i++) {
    const zCenter = stairZStart - (i + 0.5) * stepRun;
    const yTop = (i + 1) * stepRise;
    makeBox(0.84, 0.06, stepRun + 0.03, woodWarmMat, -2.52, yTop - 0.03, zCenter, { parent: stairGroup });
  }
  const stringerLen = Math.hypot(stairZStart - stairZEnd, Y_FL2);
  const stringerAngle = Math.atan2(Y_FL2, stairZStart - stairZEnd);
  for (const sx of [-2.84, -2.14]) {
    const stringer = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, stringerLen), darkMetalMat);
    stringer.position.set(sx, Y_FL2 * 0.5 - 0.12, (stairZStart + stairZEnd) * 0.5);
    stringer.rotation.x = stringerAngle;
    stringer.castShadow = true;
    stairGroup.add(stringer);
  }
  const handrail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, stringerLen), darkMetalMat);
  handrail.position.set(-2.1, Y_FL2 * 0.5 + 0.88, (stairZStart + stairZEnd) * 0.5);
  handrail.rotation.x = stringerAngle;
  stairGroup.add(handrail);

  const stairMeshRail = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.84, stringerLen - 0.15), expandedMeshMat);
  stairMeshRail.position.set(-2.1, Y_FL2 * 0.5 + 0.42, (stairZStart + stairZEnd) * 0.5);
  stairMeshRail.rotation.x = stringerAngle;
  stairGroup.add(stairMeshRail);
  layers.floor1.add(stairGroup);

  // Living Room furniture + Ceiling Fan #1 at (-0.05, 3.05, -0.35).
  makeBox(0.84, 0.62, 2.35, furnitureSlateMat, 1.32, 0.31, -0.35, { parent: layers.floor1 });
  makeBox(0.18, 0.78, 2.35, furnitureSlateMat, 1.66, 0.39, -0.35, { parent: layers.floor1 });
  makeBox(0.68, 0.34, 1.28, woodWarmMat, 0.18, 0.17, -0.35, { parent: layers.floor1 });
  makeBox(1.85, 0.015, 2.3, furnitureLinenMat, 0.25, 0.014, -0.35, { parent: layers.floor1, castShadow: false });
  makeBox(0.42, 0.46, 1.85, woodDarkMat, -1.78, 0.23, -0.35, { parent: layers.floor1 });
  makeBox(0.06, 0.68, 1.18, darkMetalMat, -1.96, 1.08, -0.35, { parent: layers.floor1 });
  addCeilingFan(layers.floor1, -0.05, 3.05, -0.35, 3.2);

  // Inner Courtyard concrete L-bench and tropical planting.
  makeSpanBox(0.64, 1.9, Y_TERAS, 0.4, -5.04, -4.54, terasStoneMat, { parent: layers.floor1, edges: true });
  makeSpanBox(0.64, 1.12, Y_TERAS, 0.4, -4.54, -3.55, terasStoneMat, { parent: layers.floor1, edges: true });
  addPlantCluster(layers.floor1, 2.52, Y_TERAS, -2.95, 1.05);
  addPlantCluster(layers.floor1, 2.48, Y_TERAS, -4.15, 1.15);
  addPlantCluster(layers.floor1, 2.35, Y_TERAS, -4.82, 0.85);

  // Dapur-to-Teras Tengah wall (x = +0.50, z = -5.15..-2.425) with pass-through ventilation window.
  makeSpanBox(0.45, 0.55, Y_FL1, 1.02, -5.15, Z_TERAS_FRONT, intWallMat, { parent: layers.floor1 });
  makeSpanBox(0.45, 0.55, 2.08, Y_CEIL1, -5.15, Z_TERAS_FRONT, intWallMat, { parent: layers.floor1 });
  makeSpanBox(0.45, 0.55, 1.02, 2.08, -3.45, Z_TERAS_FRONT, intWallMat, { parent: layers.floor1 });
  makeSpanBox(0.45, 0.55, 1.02, 2.08, -5.15, -4.65, intWallMat, { parent: layers.floor1 });
  const dapurPassWindow = addCasementWindow(layers.floor1, {
    axis: 'x',
    pos: 0.5,
    spanStart: -4.65,
    spanEnd: -3.45,
    y1: 1.02,
    y2: 2.08,
    leaves: 2,
    swingDir: 1,
  });

  // Dapur West rear wall (z = -6.725, x = -3.00..+0.50) with kitchen window + backyard service door.
  makeSpanBox(X_SOUTH + WALL_EXT, -2.45, Y_FL1, 3.25, Z_KITCHEN_BACK, Z_KITCHEN_BACK + WALL_EXT, extWallExposedMat, {
    parent: layers.floor1,
    edges: true,
  });
  makeSpanBox(-2.45, -1.15, Y_FL1, 1.05, Z_KITCHEN_BACK, Z_KITCHEN_BACK + WALL_EXT, extWallExposedMat, {
    parent: layers.floor1,
  });
  makeSpanBox(-2.45, -1.15, 2.15, 3.25, Z_KITCHEN_BACK, Z_KITCHEN_BACK + WALL_EXT, extWallExposedMat, {
    parent: layers.floor1,
  });
  makeSpanBox(-1.15, -0.92, Y_FL1, 3.25, Z_KITCHEN_BACK, Z_KITCHEN_BACK + WALL_EXT, extWallExposedMat, {
    parent: layers.floor1,
  });
  makeSpanBox(-0.92, -0.08, 2.15, 3.25, Z_KITCHEN_BACK, Z_KITCHEN_BACK + WALL_EXT, extWallExposedMat, {
    parent: layers.floor1,
  });
  makeSpanBox(-0.08, 0.5, Y_FL1, 3.25, Z_KITCHEN_BACK, Z_KITCHEN_BACK + WALL_EXT, extWallExposedMat, {
    parent: layers.floor1,
  });

  const dapurWestWindow = addCasementWindow(layers.floor1, {
    axis: 'z',
    pos: Z_KITCHEN_BACK + 0.06,
    spanStart: -2.45,
    spanEnd: -1.15,
    y1: 1.05,
    y2: 2.15,
    leaves: 2,
    swingDir: -1,
  });

  const rearDoorPivot = new THREE.Group();
  rearDoorPivot.position.set(-0.9, 1.07, Z_KITCHEN_BACK + 0.05);
  makeBox(0.8, 2.1, 0.05, woodDarkMat, 0.4, 0, 0, { parent: rearDoorPivot, edges: true });
  makeBox(0.46, 0.62, 0.02, glassMat, 0.4, 0.46, 0, { parent: rearDoorPivot, castShadow: false });
  layers.floor1.add(rearDoorPivot);

  // Dapur L-shaped concrete counter, stovetop, dining set, and Ceiling Fan #2 at (-1.10, 3.05, -4.65).
  makeSpanBox(-2.85, -1.0, Y_FL1, 0.85, Z_KITCHEN_BACK + 0.16, -6.02, furnitureWhiteMat, {
    parent: layers.floor1,
    edges: true,
  });
  makeSpanBox(-2.85, -2.25, Y_FL1, 0.85, -6.02, -4.35, furnitureWhiteMat, {
    parent: layers.floor1,
    edges: true,
  });
  makeBox(0.72, 0.03, 0.46, darkMetalMat, -1.9, 0.87, -6.32, { parent: layers.floor1 });
  makeBox(0.54, 0.03, 0.42, weatherHoodMat, -2.54, 0.86, -5.25, { parent: layers.floor1 });

  makeBox(1.18, 0.74, 0.82, woodWarmMat, -0.78, 0.37, -4.45, { parent: layers.floor1 });
  for (const [cx, cz] of [
    [-1.12, -3.9],
    [-0.44, -3.9],
    [-1.12, -5.0],
    [-0.44, -5.0],
  ]) {
    makeBox(0.38, 0.46, 0.38, furnitureLinenMat, cx, 0.23, cz, { parent: layers.floor1 });
  }
  addCeilingFan(layers.floor1, -1.1, 3.05, -4.65, 2.9);

  // Toilet Lt 1 partitions, rear window, and sanitary fixtures.
  makeSpanBox(0.5, northBoundX(-5.15), Y_TERAS, 3.3, -5.2, -5.1, intWallMat, { parent: layers.floor1 });
  makeSpanBox(0.5, northBoundX(Z_KITCHEN_BACK), Y_TERAS, 1.85, Z_KITCHEN_BACK, Z_KITCHEN_BACK + WALL_EXT, extWallExposedMat, {
    parent: layers.floor1,
  });
  makeSpanBox(0.5, northBoundX(Z_KITCHEN_BACK), 2.45, 3.25, Z_KITCHEN_BACK, Z_KITCHEN_BACK + WALL_EXT, extWallExposedMat, {
    parent: layers.floor1,
  });
  makeSpanBox(0.95, 1.95, 1.85, 2.45, Z_KITCHEN_BACK + 0.04, Z_KITCHEN_BACK + 0.08, frostedGlassMat, {
    parent: layers.floor1,
    castShadow: false,
  });
  makeSpanBox(0.45, 0.55, Y_TERAS, 3.2, -5.58, -5.15, intWallMat, { parent: layers.floor1 });
  makeSpanBox(0.45, 0.55, Y_TERAS, 3.2, Z_KITCHEN_BACK + WALL_EXT, -6.32, intWallMat, { parent: layers.floor1 });
  makeSpanBox(0.45, 0.55, 2.05, 3.2, -6.32, -5.58, intWallMat, { parent: layers.floor1 });
  makeSpanBox(0.47, 0.52, Y_TERAS, 2.02, -6.3, -5.6, furnitureWhiteMat, { parent: layers.floor1 });
  makeBox(0.44, 0.44, 0.62, furnitureWhiteMat, 1.88, 0.22, -6.12, { parent: layers.floor1 });

  // Lv 2+ Kitchen cooker hood + West wall exhaust duct (mounted inside floor1 so layer toggle clips cleanly).
  const kitchenExhaustGroup = new THREE.Group();
  kitchenExhaustGroup.name = 'kitchen-exhaust-group';
  makeBox(0.84, 0.14, 0.5, darkMetalMat, -1.9, 1.62, -6.32, { parent: kitchenExhaustGroup, edges: true });
  makeBox(0.28, 0.72, 0.26, weatherHoodMat, -1.9, 2.04, -6.42, { parent: kitchenExhaustGroup, edges: true });
  makeBox(0.22, 0.22, 0.34, weatherHoodMat, -1.9, 2.34, -6.58, { parent: kitchenExhaustGroup });
  addWestWeatherHood(kitchenExhaustGroup, -1.9, 2.34, Z_KITCHEN_BACK, 0.26);
  kitchenExhaustGroup.visible = false;
  layers.floor1.add(kitchenExhaustGroup);

  // Lv 4 Rear West backyard pergola with green climbing vine canopy (z = -10.5..-7.0).
  const westPergolaGroup = new THREE.Group();
  westPergolaGroup.name = 'west-pergola-group';
  const pergolaY = 2.68;
  const pergolaPosts = [
    [-2.82, -7.1],
    [-2.82, -10.35],
    [0.05, -7.1],
    [0.05, -10.35],
    [northBoundX(-7.1) - 0.22, -7.1],
    [northBoundX(-10.35) - 0.22, -10.35],
  ];
  for (const [px, pz] of pergolaPosts) {
    makeBox(0.09, pergolaY + 0.12, 0.09, darkMetalMat, px, pergolaY * 0.5 - 0.06, pz, {
      parent: westPergolaGroup,
    });
  }
  for (let i = 0; i < 8; i++) {
    const rz = -7.08 - i * 0.48;
    const xMax = northBoundX(rz) - 0.18;
    makeSpanBox(-2.86, xMax, pergolaY - 0.06, pergolaY + 0.04, rz - 0.035, rz + 0.035, woodDarkMat, {
      parent: westPergolaGroup,
    });
  }
  for (const bx of [-2.82, -1.38, 0.05, 1.65]) {
    makeSpanBox(bx - 0.045, bx + 0.045, pergolaY + 0.02, pergolaY + 0.1, -10.45, -7.02, darkMetalMat, {
      parent: westPergolaGroup,
    });
  }
  // Lush green vine canopy shading the backyard and West kitchen facade while keeping wind open underneath.
  const vinePatches = [
    [-2.1, -7.8, 1.35],
    [-0.7, -8.2, 1.48],
    [0.85, -7.9, 1.32],
    [-1.95, -9.45, 1.42],
    [-0.45, -9.65, 1.52],
    [0.95, -9.4, 1.25],
    [-1.25, -8.85, 1.3],
    [0.25, -8.75, 1.34],
  ];
  for (const [vx, vz, sc] of vinePatches) {
    const vine = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.42 * sc, 1),
      (Math.abs(vx + vz) * 10) % 2 > 1 ? foliageLightMat : foliageDarkMat
    );
    vine.position.set(vx, pergolaY + 0.14, vz);
    vine.scale.set(1.55, 0.34, 1.35);
    vine.castShadow = true;
    westPergolaGroup.add(vine);
  }
  westPergolaGroup.visible = false;
  layers.floor1.add(westPergolaGroup);

  // Layer: floor2 (slabs with 3 voids, Kamar Utama overhang, Corridor, Kamar Anak 01 & 02, Toilet Lt 2).
  // Split concrete slabs keep Stairwell Void, North Side Void, and Center Teras Void strictly open.
  makeSpanBox(X_SOUTH, 3.0, 3.46, Y_FL2, Z_FOYER_BACK, Z_LT2_FRONT, slabMat, {
    parent: layers.floor2,
    edges: true,
  });
  makeSpanBox(-2.0, 2.3, 3.46, Y_FL2, Z_LIVING_BACK, Z_FOYER_BACK, slabMat, {
    parent: layers.floor2,
    edges: true,
  });
  makeSpanBox(X_SOUTH, 1.05, 3.46, Y_FL2, Z_LT2_BACK, Z_LIVING_BACK, slabMat, {
    parent: layers.floor2,
    edges: true,
  });

  // Floor 2 granite and wet-room finishes.
  makeSpanBox(-1.16, 2.86, Y_FL2 + 0.002, Y_FL2 + 0.01, Z_FOYER_BACK + 0.06, Z_LT2_FRONT - 0.14, floorGraniteMat, {
    parent: layers.floor2,
    castShadow: false,
  });
  makeSpanBox(-2.86, -1.24, Y_FL2 + 0.002, Y_FL2 + 0.01, 4.22, Z_LT2_FRONT - 0.14, wetTileMat, {
    parent: layers.floor2,
    castShadow: false,
  });
  makeSpanBox(-1.96, 2.22, Y_FL2 + 0.002, Y_FL2 + 0.01, Z_LIVING_BACK + 0.06, Z_FOYER_BACK - 0.06, floorGraniteMat, {
    parent: layers.floor2,
    castShadow: false,
  });
  makeSpanBox(-2.86, -0.74, Y_FL2 + 0.002, Y_FL2 + 0.01, Z_LT2_BACK + 0.14, Z_LIVING_BACK + 0.04, floorGraniteMat, {
    parent: layers.floor2,
    castShadow: false,
  });
  makeSpanBox(-0.66, 0.96, Y_FL2 + 0.002, Y_FL2 + 0.01, Z_LT2_BACK + 0.14, Z_LIVING_BACK - 0.04, wetTileMat, {
    parent: layers.floor2,
    castShadow: false,
  });

  // South exterior wall Lt 2 (full depth from rear landing to Kamar Utama overhang).
  makeSpanBox(X_SOUTH, X_SOUTH + WALL_EXT, Y_FL2, Y_CEIL2, Z_LT2_BACK, Z_LT2_FRONT, extWallSecondaryMat, {
    parent: layers.floor2,
    edges: true,
  });

  // North exterior wall of Kamar Utama (z = +2.475..+6.675, x = +3.00).
  makeSpanBox(3.0 - WALL_EXT, 3.0, Y_FL2, Y_CEIL2, Z_FOYER_BACK, Z_LT2_FRONT, extWallExposedMat, {
    parent: layers.floor2,
    edges: true,
  });
  // Return wall connecting Kamar Utama North edge inward to Kamar Anak North wall (x = +2.30..+3.00 at z = +2.475).
  makeSpanBox(2.3, 3.0, Y_FL2, Y_CEIL2, Z_FOYER_BACK - WALL_EXT, Z_FOYER_BACK, extWallExposedMat, {
    parent: layers.floor2,
    edges: true,
  });

  // Kamar Utama East Front Facade (z = +6.675) with WPC wood louver panel & wide 4-bay East window.
  makeSpanBox(X_SOUTH, -0.95, Y_FL2, Y_CEIL2, Z_LT2_FRONT - WALL_EXT, Z_LT2_FRONT, extParapetMat, {
    parent: layers.floor2,
    edges: true,
  });
  makeSpanBox(-0.95, 3.0, Y_FL2, 4.15, Z_LT2_FRONT - WALL_EXT, Z_LT2_FRONT, extParapetMat, {
    parent: layers.floor2,
    edges: true,
  });
  makeSpanBox(-0.95, 3.0, 6.15, Y_CEIL2, Z_LT2_FRONT - WALL_EXT, Z_LT2_FRONT, extParapetMat, {
    parent: layers.floor2,
    edges: true,
  });
  makeSpanBox(2.45, 3.0, 4.15, 6.15, Z_LT2_FRONT - WALL_EXT, Z_LT2_FRONT, extParapetMat, {
    parent: layers.floor2,
    edges: true,
  });

  // Modern minimalist projecting surround frame on front facade box.
  makeSpanBox(X_SOUTH, 3.0, 3.46, 3.68, Z_LT2_FRONT, Z_LT2_FRONT + 0.24, extParapetMat, {
    parent: layers.floor2,
    edges: true,
  });
  makeSpanBox(2.82, 3.0, 3.68, Y_CEIL2 + 0.1, Z_LT2_FRONT, Z_LT2_FRONT + 0.24, extParapetMat, {
    parent: layers.floor2,
    edges: true,
  });
  makeSpanBox(X_SOUTH, -2.84, 3.68, Y_CEIL2 + 0.1, Z_LT2_FRONT, Z_LT2_FRONT + 0.24, extParapetMat, {
    parent: layers.floor2,
    edges: true,
  });

  // WPC vertical wood louver facade panel on left/South side of Kamar Utama front facade (x: -2.85..-1.05).
  makeSpanBox(-2.84, -1.04, 3.7, 6.72, Z_LT2_FRONT, Z_LT2_FRONT + 0.04, wpcFacadeMat, {
    parent: layers.floor2,
    castShadow: false,
  });
  for (let i = 0; i < 12; i++) {
    const sx = -2.78 + i * 0.155;
    makeBox(0.045, 3.0, 0.075, wpcSlatSolidMat, sx, 5.21, Z_LT2_FRONT + 0.07, {
      parent: layers.floor2,
    });
  }

  const kamarUtamaWindow = addCasementWindow(layers.floor2, {
    axis: 'z',
    pos: Z_LT2_FRONT - 0.05,
    spanStart: -0.95,
    spanEnd: 2.45,
    y1: 4.15,
    y2: 6.15,
    leaves: 4,
    swingDir: 1,
    solarFilm: true,
  });

  // Kamar Utama interior partitions, Toilet Utama, and bedroom furniture.
  makeSpanBox(-1.25, -1.15, Y_FL2, Y_CEIL2, 4.175, Z_LT2_FRONT - WALL_EXT, intWallMat, { parent: layers.floor2 });
  makeSpanBox(X_SOUTH + WALL_EXT, -2.06, Y_FL2, Y_CEIL2, 4.125, 4.225, intWallMat, { parent: layers.floor2 });
  makeSpanBox(-1.34, -1.15, Y_FL2, Y_CEIL2, 4.125, 4.225, intWallMat, { parent: layers.floor2 });
  makeSpanBox(-2.06, -1.34, 5.68, Y_CEIL2, 4.125, 4.225, intWallMat, { parent: layers.floor2 });

  // Kamar Utama rear partition at z = +2.475 with doorway into Corridor (x = -1.90..-1.10).
  makeSpanBox(X_SOUTH + WALL_EXT, -1.9, Y_FL2, Y_CEIL2, Z_FOYER_BACK - 0.05, Z_FOYER_BACK + 0.05, intWallMat, {
    parent: layers.floor2,
  });
  makeSpanBox(-1.1, 2.3, Y_FL2, Y_CEIL2, Z_FOYER_BACK - 0.05, Z_FOYER_BACK + 0.05, intWallMat, {
    parent: layers.floor2,
  });
  makeSpanBox(-1.9, -1.1, 5.7, Y_CEIL2, Z_FOYER_BACK - 0.05, Z_FOYER_BACK + 0.05, intWallMat, {
    parent: layers.floor2,
  });

  // Kamar Utama king bed, wardrobe, AC split, and Toilet Utama fixtures.
  makeBox(1.86, 0.44, 1.72, furnitureWhiteMat, 1.88, Y_FL2 + 0.22, 4.65, { parent: layers.floor2 });
  makeBox(1.38, 0.12, 1.66, furnitureWarmMat, 1.62, Y_FL2 + 0.48, 4.65, { parent: layers.floor2 });
  makeBox(0.32, 0.14, 0.52, furnitureLinenMat, 2.58, Y_FL2 + 0.51, 4.28, { parent: layers.floor2 });
  makeBox(0.32, 0.14, 0.52, furnitureLinenMat, 2.58, Y_FL2 + 0.51, 5.02, { parent: layers.floor2 });
  makeBox(2.1, 2.15, 0.58, woodWarmMat, 0.25, Y_FL2 + 1.075, 2.86, { parent: layers.floor2 });
  makeBox(0.86, 0.24, 0.2, furnitureWhiteMat, 0.65, 6.22, 2.62, { parent: layers.floor2, edges: true });

  makeBox(0.44, 0.44, 0.62, furnitureWhiteMat, -2.55, Y_FL2 + 0.22, 5.15, { parent: layers.floor2 });
  makeBox(0.55, 0.78, 1.05, furnitureWhiteMat, -1.56, Y_FL2 + 0.39, 5.95, { parent: layers.floor2 });
  makeSpanBox(-2.86, -2.15, Y_FL2, 5.75, 5.78, 5.82, glassMat, { parent: layers.floor2, castShadow: false });

  // Corridor stairwell safety railing (x = -2.00, z = -3.225..+2.475).
  makeSpanBox(-2.04, -1.96, Y_FL2 + 0.94, Y_FL2 + 0.99, Z_LIVING_BACK, Z_FOYER_BACK, darkMetalMat, {
    parent: layers.floor2,
  });
  makeSpanBox(-2.01, -1.99, Y_FL2 + 0.04, Y_FL2 + 0.94, Z_LIVING_BACK, Z_FOYER_BACK, expandedMeshMat, {
    parent: layers.floor2,
    castShadow: false,
  });
  for (let rz = Z_LIVING_BACK; rz <= Z_FOYER_BACK + 0.01; rz += 1.425) {
    makeBox(0.05, 0.98, 0.05, darkMetalMat, -2.0, Y_FL2 + 0.49, rz, { parent: layers.floor2 });
  }

  // Spine partition separating Corridor from Kamar Anak 01 & 02 (x = -1.00, z = -3.225..+2.475).
  makeSpanBox(-1.05, -0.95, Y_FL2, Y_CEIL2, 1.62, Z_FOYER_BACK, intWallMat, { parent: layers.floor2 });
  makeSpanBox(-1.05, -0.95, 5.7, Y_CEIL2, 0.82, 1.62, intWallMat, { parent: layers.floor2 });
  makeSpanBox(-1.05, -0.95, Y_FL2, Y_CEIL2, -1.2, 0.82, intWallMat, { parent: layers.floor2 });
  makeSpanBox(-1.05, -0.95, 5.7, Y_CEIL2, -2.0, -1.2, intWallMat, { parent: layers.floor2 });
  makeSpanBox(-1.05, -0.95, Y_FL2, Y_CEIL2, Z_LIVING_BACK, -2.0, intWallMat, { parent: layers.floor2 });

  // Divider between Kamar Anak 01 & 02 (z = -0.375) and rear wall of Kamar Anak 02 (z = -3.225).
  makeSpanBox(-0.95, 2.3 - WALL_EXT, Y_FL2, Y_CEIL2, Z_KA_MID - 0.05, Z_KA_MID + 0.05, intWallMat, {
    parent: layers.floor2,
  });
  makeSpanBox(-1.0, 2.3, Y_FL2, Y_CEIL2, Z_LIVING_BACK, Z_LIVING_BACK + WALL_EXT, extWallExposedMat, {
    parent: layers.floor2,
    edges: true,
  });

  // North wall of Kamar Anak 01 & 02 (x = +2.30) facing the open North Void above the 1-story neighbor.
  makeSpanBox(2.3 - WALL_EXT, 2.3, Y_FL2, 4.55, Z_LIVING_BACK, Z_FOYER_BACK, extWallExposedMat, {
    parent: layers.floor2,
    edges: true,
  });
  makeSpanBox(2.3 - WALL_EXT, 2.3, 6.05, Y_CEIL2, Z_LIVING_BACK, Z_FOYER_BACK, extWallExposedMat, {
    parent: layers.floor2,
    edges: true,
  });
  makeSpanBox(2.3 - WALL_EXT, 2.3, 4.55, 6.05, 1.65, Z_FOYER_BACK, extWallExposedMat, { parent: layers.floor2 });
  makeSpanBox(2.3 - WALL_EXT, 2.3, 4.55, 6.05, -1.2, 0.45, extWallExposedMat, { parent: layers.floor2 });
  makeSpanBox(2.3 - WALL_EXT, 2.3, 4.55, 6.05, Z_LIVING_BACK, -2.4, extWallExposedMat, { parent: layers.floor2 });

  const ka1Window = addCasementWindow(layers.floor2, {
    axis: 'x',
    pos: 2.24,
    spanStart: 0.45,
    spanEnd: 1.65,
    y1: 4.55,
    y2: 6.05,
    leaves: 2,
    swingDir: 1,
  });
  const ka2Window = addCasementWindow(layers.floor2, {
    axis: 'x',
    pos: 2.24,
    spanStart: -2.4,
    spanEnd: -1.2,
    y1: 4.55,
    y2: 6.05,
    leaves: 2,
    swingDir: 1,
  });

  // Kamar Anak 01 & 02 furniture.
  makeBox(1.85, 0.42, 1.18, furnitureWhiteMat, 1.15, Y_FL2 + 0.21, 0.55, { parent: layers.floor2 });
  makeBox(1.32, 0.1, 1.12, furnitureLinenMat, 0.92, Y_FL2 + 0.46, 0.55, { parent: layers.floor2 });
  makeBox(0.55, 1.95, 1.15, woodWarmMat, -0.62, Y_FL2 + 0.975, 0.22, { parent: layers.floor2 });
  makeBox(1.05, 0.72, 0.52, woodWarmMat, 1.32, Y_FL2 + 0.36, 2.08, { parent: layers.floor2 });

  makeBox(1.85, 0.42, 1.18, furnitureWhiteMat, 1.15, Y_FL2 + 0.21, -2.28, { parent: layers.floor2 });
  makeBox(1.32, 0.1, 1.12, furnitureWarmMat, 0.92, Y_FL2 + 0.46, -2.28, { parent: layers.floor2 });
  makeBox(0.55, 1.95, 1.15, woodWarmMat, -0.62, Y_FL2 + 0.975, -2.52, { parent: layers.floor2 });
  makeBox(1.05, 0.72, 0.52, woodWarmMat, 1.32, Y_FL2 + 0.36, -0.78, { parent: layers.floor2 });

  // Rear Landing & Toilet Lt 2 West wall (z = -5.10, x = -3.00..+1.05) with large 1200x1500 West Corridor window.
  makeSpanBox(X_SOUTH + WALL_EXT, -2.45, Y_FL2, Y_CEIL2, Z_LT2_BACK, Z_LT2_BACK + WALL_EXT, extWallExposedMat, {
    parent: layers.floor2,
    edges: true,
  });
  makeSpanBox(-2.45, -1.25, Y_FL2, 4.55, Z_LT2_BACK, Z_LT2_BACK + WALL_EXT, extWallExposedMat, {
    parent: layers.floor2,
  });
  makeSpanBox(-2.45, -1.25, 6.05, Y_CEIL2, Z_LT2_BACK, Z_LT2_BACK + WALL_EXT, extWallExposedMat, {
    parent: layers.floor2,
  });
  makeSpanBox(-1.25, 1.05, Y_FL2, Y_CEIL2, Z_LT2_BACK, Z_LT2_BACK + WALL_EXT, extWallExposedMat, {
    parent: layers.floor2,
    edges: true,
  });

  const westCorridorWindow = addCasementWindow(layers.floor2, {
    axis: 'z',
    pos: Z_LT2_BACK + 0.06,
    spanStart: -2.45,
    spanEnd: -1.25,
    y1: 4.55,
    y2: 6.05,
    leaves: 2,
    swingDir: -1,
    solarFilm: true,
  });

  // Toilet Lt 2 partitions, Void Tengah window (x = +1.05), and fixtures.
  makeSpanBox(-0.75, -0.65, Y_FL2, Y_CEIL2, Z_LT2_BACK + WALL_EXT, -4.52, intWallMat, { parent: layers.floor2 });
  makeSpanBox(-0.75, -0.65, Y_FL2, Y_CEIL2, -3.78, Z_LIVING_BACK, intWallMat, { parent: layers.floor2 });
  makeSpanBox(-0.75, -0.65, 5.65, Y_CEIL2, -4.52, -3.78, intWallMat, { parent: layers.floor2 });
  makeSpanBox(1.05 - WALL_EXT, 1.05, Y_FL2, 5.2, Z_LT2_BACK, Z_LIVING_BACK, extWallExposedMat, {
    parent: layers.floor2,
    edges: true,
  });
  makeSpanBox(1.05 - WALL_EXT, 1.05, 5.95, Y_CEIL2, Z_LT2_BACK, Z_LIVING_BACK, extWallExposedMat, {
    parent: layers.floor2,
    edges: true,
  });
  makeSpanBox(1.05 - WALL_EXT, 1.05, 5.2, 5.95, Z_LT2_BACK, -4.55, extWallExposedMat, { parent: layers.floor2 });
  makeSpanBox(1.05 - WALL_EXT, 1.05, 5.2, 5.95, -3.75, Z_LIVING_BACK, extWallExposedMat, { parent: layers.floor2 });
  makeSpanBox(0.95, 1.0, 5.22, 5.92, -4.52, -3.78, frostedGlassMat, { parent: layers.floor2, castShadow: false });
  makeBox(0.44, 0.44, 0.62, furnitureWhiteMat, 0.42, Y_FL2 + 0.22, -4.65, { parent: layers.floor2 });
  makeBox(0.46, 0.72, 0.56, furnitureWhiteMat, 0.52, Y_FL2 + 0.36, -3.65, { parent: layers.floor2 });

  // Lv 1+ Boven/louver transom vents (floor1 and floor2 split cleanly per layer).
  const bovenFloor1Group = new THREE.Group();
  bovenFloor1Group.name = 'boven-floor1-group';
  addBovenVent(bovenFloor1Group, 'x', 2.0, -1.4, 1.4, 2.24, 2.6);
  addBovenVent(bovenFloor1Group, 'z', Z_CARPORT_BACK - 0.06, -0.92, -0.08, 2.24, 2.64);
  bovenFloor1Group.visible = false;
  layers.floor1.add(bovenFloor1Group);

  const bovenFloor2Group = new THREE.Group();
  bovenFloor2Group.name = 'boven-floor2-group';
  addBovenVent(bovenFloor2Group, 'z', Z_LT2_FRONT - 0.06, -0.85, 2.35, 6.22, 6.55);
  addBovenVent(bovenFloor2Group, 'x', 2.24, 0.5, 1.6, 6.14, 6.46);
  addBovenVent(bovenFloor2Group, 'x', 2.24, -2.35, -1.25, 6.14, 6.46);
  addBovenVent(bovenFloor2Group, 'x', -1.0, 0.85, 1.58, 5.78, 6.12);
  addBovenVent(bovenFloor2Group, 'x', -1.0, -1.96, -1.24, 5.78, 6.12);
  addBovenVent(bovenFloor2Group, 'z', Z_LT2_BACK + 0.06, -2.4, -1.3, 6.14, 6.46);
  bovenFloor2Group.visible = false;
  layers.floor2.add(bovenFloor2Group);

  // Lv 2+ Subtle toilet exhaust grilles (Toilet Utama, Toilet Lt 2, Toilet Lt 1).
  const toiletExhaustF1 = new THREE.Group();
  makeBox(0.24, 0.24, 0.05, weatherHoodMat, 1.42, 2.55, Z_KITCHEN_BACK - 0.02, { parent: toiletExhaustF1 });
  toiletExhaustF1.visible = false;
  layers.floor1.add(toiletExhaustF1);

  const toiletExhaustF2 = new THREE.Group();
  makeBox(0.05, 0.24, 0.24, weatherHoodMat, 1.07, 6.18, -4.15, { parent: toiletExhaustF2 });
  makeBox(0.24, 0.24, 0.05, weatherHoodMat, -2.15, 6.22, Z_LT2_FRONT + 0.05, { parent: toiletExhaustF2 });
  toiletExhaustF2.visible = false;
  layers.floor2.add(toiletExhaustF2);

  // Lv 3+ Cantilevered shading fins (topi-topi) over West & North Lt 2 windows and Dapur West window.
  const shadingFinsF1 = new THREE.Group();
  makeSpanBox(-2.6, -1.02, 2.22, 2.3, Z_KITCHEN_BACK - 0.62, Z_KITCHEN_BACK + 0.04, shadingFinMat, {
    parent: shadingFinsF1,
    edges: true,
  });
  shadingFinsF1.visible = false;
  layers.floor1.add(shadingFinsF1);

  const shadingFinsF2 = new THREE.Group();
  makeSpanBox(-2.62, -1.08, 6.14, 6.23, Z_LT2_BACK - 0.68, Z_LT2_BACK + 0.04, shadingFinMat, {
    parent: shadingFinsF2,
    edges: true,
  });
  makeSpanBox(2.26, 2.86, 6.14, 6.22, 0.3, 1.8, shadingFinMat, { parent: shadingFinsF2, edges: true });
  makeSpanBox(2.26, 2.86, 6.14, 6.22, -2.55, -1.05, shadingFinMat, { parent: shadingFinsF2, edges: true });
  makeSpanBox(-1.05, 2.58, 6.24, 6.32, Z_LT2_FRONT + 0.04, Z_LT2_FRONT + 0.58, shadingFinMat, {
    parent: shadingFinsF2,
    edges: true,
  });
  shadingFinsF2.visible = false;
  layers.floor2.add(shadingFinsF2);

  // Lv 4 Stairwell upper stack-booster exhaust unit & WPC thermal louver cladding screen on West wall.
  const stackBoosterGroup = new THREE.Group();
  stackBoosterGroup.name = 'stack-booster-group';
  addWestWeatherHood(stackBoosterGroup, -1.85, 6.42, Z_LT2_BACK, 0.36);
  makeBox(0.42, 0.28, 0.22, darkMetalMat, -1.85, 6.42, Z_LT2_BACK + 0.22, { parent: stackBoosterGroup, edges: true });
  stackBoosterGroup.visible = false;
  layers.floor2.add(stackBoosterGroup);

  const westCladdingGroup = new THREE.Group();
  westCladdingGroup.name = 'west-cladding-group';
  const westBattenX = [-2.9, -2.74, -2.58, -1.1, -0.92, -0.74, -0.56, -0.38, -0.2, -0.02, 0.16, 0.34, 0.52, 0.7, 0.88];
  for (const bx of westBattenX) {
    makeBox(0.055, 3.08, 0.06, wpcSlatSolidMat, bx, 5.2, Z_LT2_BACK - 0.09, { parent: westCladdingGroup });
  }
  for (const railY of [3.85, 5.2, 6.55]) {
    makeSpanBox(-2.94, -2.52, railY - 0.025, railY + 0.025, Z_LT2_BACK - 0.055, Z_LT2_BACK - 0.015, darkMetalMat, {
      parent: westCladdingGroup,
    });
    makeSpanBox(-1.14, 0.94, railY - 0.025, railY + 0.025, Z_LT2_BACK - 0.055, Z_LT2_BACK - 0.015, darkMetalMat, {
      parent: westCladdingGroup,
    });
  }
  westCladdingGroup.visible = false;
  layers.floor2.add(westCladdingGroup);

  // Layer: ceiling (Lt 1 gypsum, Lt 2 gypsum, Lv 2-4 silver aluminium bubble foil).
  makeSpanBox(X_SOUTH, 0.5, Y_CEIL1, Y_CEIL1 + 0.04, Z_FOYER_BACK, Z_CARPORT_BACK, ceilingMat, {
    parent: layers.ceiling,
    edges: true,
    edgeMat: ceilingEdgeMat,
    castShadow: false,
    receiveShadow: false,
  });
  makeSpanBox(-2.0, 2.0, Y_CEIL1, Y_CEIL1 + 0.04, Z_TERAS_FRONT, Z_FOYER_BACK, ceilingMat, {
    parent: layers.ceiling,
    edges: true,
    edgeMat: ceilingEdgeMat,
    castShadow: false,
    receiveShadow: false,
  });
  makeSpanBox(X_SOUTH, 0.5, Y_CEIL1, Y_CEIL1 + 0.04, Z_KITCHEN_BACK, Z_TERAS_FRONT, ceilingMat, {
    parent: layers.ceiling,
    edges: true,
    edgeMat: ceilingEdgeMat,
    castShadow: false,
    receiveShadow: false,
  });
  makePolygonSlab(
    [
      [0.5, -5.15],
      [northBoundX(-5.15), -5.15],
      [northBoundX(Z_KITCHEN_BACK), Z_KITCHEN_BACK],
      [0.5, Z_KITCHEN_BACK],
    ],
    Y_CEIL1,
    Y_CEIL1 + 0.04,
    ceilingMat,
    { parent: layers.ceiling, castShadow: false, receiveShadow: false }
  );

  // Lt 2 gypsum ceiling slab over Kamar Utama, Corridor/Stairwell, Kamar Anak 01 & 02, and Toilet Lt 2.
  makeSpanBox(X_SOUTH, 3.0, Y_CEIL2, Y_CEIL2 + 0.04, Z_FOYER_BACK, Z_LT2_FRONT, ceilingMat, {
    parent: layers.ceiling,
    edges: true,
    edgeMat: ceilingEdgeMat,
    castShadow: false,
    receiveShadow: false,
  });
  makeSpanBox(X_SOUTH, 2.3, Y_CEIL2, Y_CEIL2 + 0.04, Z_LIVING_BACK, Z_FOYER_BACK, ceilingMat, {
    parent: layers.ceiling,
    edges: true,
    edgeMat: ceilingEdgeMat,
    castShadow: false,
    receiveShadow: false,
  });
  makeSpanBox(X_SOUTH, 1.05, Y_CEIL2, Y_CEIL2 + 0.04, Z_LT2_BACK, Z_LIVING_BACK, ceilingMat, {
    parent: layers.ceiling,
    edges: true,
    edgeMat: ceilingEdgeMat,
    castShadow: false,
    receiveShadow: false,
  });

  // Lv 2-4 Silver Aluminium Bubble Foil over Lt 2 ceiling and beneath the monopitch UPVC roof.
  const ceilingFoilGroup = new THREE.Group();
  ceilingFoilGroup.name = 'ceiling-foil-group';
  makeSpanBox(X_SOUTH + 0.12, 2.88, Y_CEIL2 + 0.055, Y_CEIL2 + 0.08, Z_FOYER_BACK + 0.04, Z_LT2_FRONT - 0.12, foilMat, {
    parent: ceilingFoilGroup,
    edges: true,
    edgeMat: foilEdgeMat,
    castShadow: false,
  });
  makeSpanBox(X_SOUTH + 0.12, 2.18, Y_CEIL2 + 0.055, Y_CEIL2 + 0.08, Z_LIVING_BACK + 0.12, Z_FOYER_BACK + 0.04, foilMat, {
    parent: ceilingFoilGroup,
    edges: true,
    edgeMat: foilEdgeMat,
    castShadow: false,
  });

  const roofSlopeAngle = Math.atan2(Y_ROOF_FRONT - Y_ROOF_REAR, Z_LT2_FRONT - Z_LIVING_BACK);
  function addSlopedMainRoofPlanes(targetGroup, thickness, material, yOffset, opts = {}) {
    // Section 1: Front full-width span over Kamar Utama (z = +2.475..+6.675, x = -3.00..+3.00).
    const z1a = Z_FOYER_BACK;
    const z1b = Z_LT2_FRONT;
    const len1 = (z1b - z1a) / Math.cos(roofSlopeAngle);
    const midZ1 = (z1a + z1b) * 0.5;
    const midY1 = mainRoofY(midZ1) + yOffset;
    const m1 = new THREE.Mesh(new THREE.BoxGeometry(6.0 - (opts.insetX ?? 0) * 2, thickness, len1), material);
    m1.position.set(0, midY1, midZ1);
    m1.rotation.x = -roofSlopeAngle;
    m1.castShadow = opts.castShadow ?? true;
    m1.receiveShadow = opts.receiveShadow ?? true;
    if (opts.edges) addEdges(m1, opts.edgeMat ?? roofEdgeMat);
    targetGroup.add(m1);

    // Section 2: Mid/rear span leaving North Void (x = +2.30..+3.00) strictly open to sky.
    const z2a = Z_LIVING_BACK;
    const z2b = Z_FOYER_BACK;
    const len2 = (z2b - z2a) / Math.cos(roofSlopeAngle);
    const midZ2 = (z2a + z2b) * 0.5;
    const midY2 = mainRoofY(midZ2) + yOffset;
    const w2 = 5.3 - (opts.insetX ?? 0) * 2;
    const m2 = new THREE.Mesh(new THREE.BoxGeometry(w2, thickness, len2), material);
    m2.position.set(-0.35, midY2, midZ2);
    m2.rotation.x = -roofSlopeAngle;
    m2.castShadow = opts.castShadow ?? true;
    m2.receiveShadow = opts.receiveShadow ?? true;
    if (opts.edges) addEdges(m2, opts.edgeMat ?? roofEdgeMat);
    targetGroup.add(m2);
  }

  addSlopedMainRoofPlanes(ceilingFoilGroup, 0.022, foilMat, -0.11, {
    insetX: 0.14,
    edges: true,
    edgeMat: foilEdgeMat,
    castShadow: false,
    receiveShadow: false,
  });
  ceilingFoilGroup.visible = false;
  layers.ceiling.add(ceilingFoilGroup);

  // Layer: roof (monopitch UPVC roof, parapets, Dak Beton Toren, water tank, 3 AC units, canopies, upgrades).
  const rawUpvcRoofGroup = new THREE.Group();
  addSlopedMainRoofPlanes(rawUpvcRoofGroup, 0.055, upvcRawMat, 0, { edges: true });
  layers.roof.add(rawUpvcRoofGroup);

  const whiteUpvcRoofGroup = new THREE.Group();
  addSlopedMainRoofPlanes(whiteUpvcRoofGroup, 0.055, upvcWhiteMat, 0, { edges: true });
  whiteUpvcRoofGroup.visible = false;
  layers.roof.add(whiteUpvcRoofGroup);

  // Light-steel roof purlins visible under the monopitch roof in X-Ray mode.
  for (const pz of [5.8, 4.1, 2.5, 0.7, -1.1, -2.7]) {
    const xMax = pz >= Z_FOYER_BACK ? 2.86 : 2.16;
    const width = xMax - (X_SOUTH + 0.14);
    makeBox(width, 0.06, 0.05, trussMat, (X_SOUTH + 0.14 + xMax) * 0.5, mainRoofY(pz) - 0.17, pz, {
      parent: layers.roof,
      castShadow: false,
    });
  }

  // Tall minimalist front parapet (y = 6.75..9.10), sloped side parapets, and rear plenum wall.
  makeSpanBox(X_SOUTH, 3.0, Y_CEIL2, Y_PARAPET_FRONT, Z_LT2_FRONT - 0.18, Z_LT2_FRONT + 0.24, extParapetMat, {
    parent: layers.roof,
    edges: true,
  });
  makeSpanBox(X_SOUTH - 0.02, 3.02, Y_PARAPET_FRONT, Y_PARAPET_FRONT + 0.06, Z_LT2_FRONT - 0.2, Z_LT2_FRONT + 0.26, darkMetalMat, {
    parent: layers.roof,
  });

  // South sloped parapet (x = -3.00..-2.86).
  makeYZProfileWall(
    [
      [Z_LIVING_BACK, Y_CEIL2],
      [Z_LT2_FRONT, Y_CEIL2],
      [Z_LT2_FRONT, Y_PARAPET_FRONT],
      [Z_LIVING_BACK, Y_ROOF_REAR + 0.42],
    ],
    X_SOUTH,
    X_SOUTH + WALL_EXT,
    extParapetMat,
    { parent: layers.roof, edges: true }
  );

  // North Kamar Utama parapet (x = +2.86..+3.00, z = +2.475..+6.675).
  makeYZProfileWall(
    [
      [Z_FOYER_BACK, Y_CEIL2],
      [Z_LT2_FRONT, Y_CEIL2],
      [Z_LT2_FRONT, Y_PARAPET_FRONT],
      [Z_FOYER_BACK, mainRoofY(Z_FOYER_BACK) + 0.48],
    ],
    3.0 - WALL_EXT,
    3.0,
    extParapetMat,
    { parent: layers.roof, edges: true }
  );

  // North Void inner parapet (x = +2.16..+2.30, z = -3.225..+2.475) keeping North Void open to sky.
  makeYZProfileWall(
    [
      [Z_LIVING_BACK, Y_CEIL2],
      [Z_FOYER_BACK, Y_CEIL2],
      [Z_FOYER_BACK, mainRoofY(Z_FOYER_BACK) + 0.24],
      [Z_LIVING_BACK, Y_ROOF_REAR + 0.24],
    ],
    2.3 - WALL_EXT,
    2.3,
    extWallExposedMat,
    { parent: layers.roof, edges: true }
  );

  // Rear vertical plenum closure wall at z = -3.225 above Dak Toren (supports Lv 2+ zero-roof-hole hoods).
  makeSpanBox(X_SOUTH + WALL_EXT, 2.3, Y_CEIL2, Y_ROOF_REAR + 0.16, Z_LIVING_BACK, Z_LIVING_BACK + WALL_EXT, extWallExposedMat, {
    parent: layers.roof,
    edges: true,
  });

  // Dak Beton Toren (14 m2: x = -3.00..+1.05, z = -5.10..-3.225, y = 6.90) + parapet to y = 7.45.
  makeSpanBox(X_SOUTH, 1.05, Y_CEIL2, Y_DAK, Z_LT2_BACK, Z_LIVING_BACK, dakBaseMat, {
    parent: layers.roof,
    edges: true,
  });
  const dakCoolCoatMesh = makeSpanBox(X_SOUTH + 0.14, 0.92, Y_DAK + 0.004, Y_DAK + 0.025, Z_LT2_BACK + 0.14, Z_LIVING_BACK - 0.02, dakCoolCoatMat, {
    parent: layers.roof,
    castShadow: false,
  });
  dakCoolCoatMesh.visible = false;

  makeSpanBox(X_SOUTH, 1.05, Y_DAK, Y_DAK_PARAPET, Z_LT2_BACK, Z_LT2_BACK + WALL_EXT, extWallExposedMat, {
    parent: layers.roof,
    edges: true,
  });
  makeSpanBox(X_SOUTH, X_SOUTH + WALL_EXT, Y_DAK, Y_DAK_PARAPET, Z_LT2_BACK + WALL_EXT, Z_LIVING_BACK, extWallSecondaryMat, {
    parent: layers.roof,
    edges: true,
  });
  makeSpanBox(1.05 - WALL_EXT, 1.05, Y_DAK, Y_DAK_PARAPET, -4.45, Z_LIVING_BACK, extWallExposedMat, {
    parent: layers.roof,
    edges: true,
  });

  // Orange Penguin water tank at (x: +0.35, y: 6.95, z: -4.15).
  const torenGroup = new THREE.Group();
  torenGroup.position.set(0.35, Y_DAK, -4.15);
  const torenOrangeMat = new THREE.MeshStandardMaterial({ color: 0xe36216, roughness: 0.4, metalness: 0.06 });
  const torenLidMat = new THREE.MeshStandardMaterial({ color: 0x3b281c, roughness: 0.62 });
  makeBox(0.96, 0.08, 0.96, dakBaseMat, 0, 0.04, 0, { parent: torenGroup });
  const tankBody = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.46, 1.08, 20), torenOrangeMat);
  tankBody.position.y = 0.62;
  tankBody.castShadow = true;
  torenGroup.add(tankBody);
  const tankShoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.44, 0.2, 20), torenOrangeMat);
  tankShoulder.position.y = 1.26;
  tankShoulder.castShadow = true;
  torenGroup.add(tankShoulder);
  const tankLid = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.07, 16), torenLidMat);
  tankLid.position.y = 1.39;
  torenGroup.add(tankLid);
  layers.roof.add(torenGroup);

  // Three Outdoor AC condenser units mounted on rear upper wall facing West (-Z).
  const acUnitMat = new THREE.MeshStandardMaterial({ color: 0xe9e7e1, roughness: 0.52, metalness: 0.14 });
  const acFanGrilleMat = new THREE.MeshStandardMaterial({ color: 0x26292d, roughness: 0.72 });
  for (const acX of [-2.35, -1.55, -0.75]) {
    const ac = new THREE.Group();
    ac.position.set(acX, 7.45, -3.38);
    makeBox(0.68, 0.5, 0.28, acUnitMat, 0, 0, 0, { parent: ac, edges: true });
    const grille = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.025, 18), acFanGrilleMat);
    grille.rotation.x = Math.PI * 0.5;
    grille.position.set(-0.08, 0, -0.145);
    ac.add(grille);
    makeBox(0.05, 0.04, 0.34, darkMetalMat, -0.24, -0.27, 0.04, { parent: ac });
    makeBox(0.05, 0.04, 0.34, darkMetalMat, 0.24, -0.27, 0.04, { parent: ac });
    layers.roof.add(ac);
  }

  // Vertical steel maintenance ladder descending along the courtyard/North edge of Dak Toren.
  const ladderGroup = new THREE.Group();
  const ladderX = 1.12;
  const ladderZ = -4.76;
  for (const dz of [-0.2, 0.2]) {
    makeBox(0.04, 3.65, 0.04, darkMetalMat, ladderX, 5.75, ladderZ + dz, { parent: ladderGroup });
  }
  for (let ly = 4.1; ly <= 7.4; ly += 0.32) {
    makeBox(0.03, 0.03, 0.42, darkMetalMat, ladderX, ly, ladderZ, { parent: ladderGroup });
  }
  layers.roof.add(ladderGroup);

  // Carport Alderon canopy (z = +6.675..+10.925) with rectangular cutout around front tree planter.
  const carportCanopyGroup = new THREE.Group();
  const cpSlopeAngle = Math.atan2(3.15 - 2.95, Z_FRONT - Z_LT2_FRONT);
  function addCarportCanopyStrip(x1, x2, z1, z2) {
    const w = x2 - x1;
    const dz = z2 - z1;
    const len = dz / Math.cos(cpSlopeAngle);
    const cz = (z1 + z2) * 0.5;
    const t = (cz - Z_LT2_FRONT) / (Z_FRONT - Z_LT2_FRONT);
    const cy = 3.15 - t * 0.2;

    const topSheet = new THREE.Mesh(new THREE.BoxGeometry(w, 0.045, len), upvcWhiteMat);
    topSheet.position.set((x1 + x2) * 0.5, cy + 0.03, cz);
    topSheet.rotation.x = cpSlopeAngle;
    topSheet.castShadow = true;
    topSheet.receiveShadow = true;
    addEdges(topSheet, roofEdgeMat);
    carportCanopyGroup.add(topSheet);

    const soffit = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, 0.025, len - 0.04), pvcSoffitMat);
    soffit.position.set((x1 + x2) * 0.5, cy - 0.025, cz);
    soffit.rotation.x = cpSlopeAngle;
    carportCanopyGroup.add(soffit);
  }
  // Full-width strip behind tree cutout + South strip beside tree cutout + narrow rim outside planter.
  addCarportCanopyStrip(X_SOUTH, 3.0, Z_LT2_FRONT, 8.95);
  addCarportCanopyStrip(X_SOUTH, 0.8, 8.95, Z_FRONT);
  addCarportCanopyStrip(2.9, 3.0, 8.95, Z_FRONT);
  addCarportCanopyStrip(0.8, 2.9, 10.85, Z_FRONT);

  // Dark steel perimeter fascia & front support columns for Carport canopy.
  makeBox(0.09, 3.1, 0.09, darkMetalMat, -2.92, 1.4, Z_FRONT - 0.14, { parent: carportCanopyGroup });
  makeBox(0.09, 3.1, 0.09, darkMetalMat, 2.92, 1.4, Z_FRONT - 0.14, { parent: carportCanopyGroup });
  makeBox(6.02, 0.14, 0.09, darkMetalMat, 0, 2.95, Z_FRONT - 0.04, { parent: carportCanopyGroup });
  makeBox(0.09, 0.12, 1.92, darkMetalMat, 0.8, 3.0, 9.9, { parent: carportCanopyGroup });
  makeBox(2.14, 0.12, 0.09, darkMetalMat, 1.85, 3.04, 8.95, { parent: carportCanopyGroup });
  layers.roof.add(carportCanopyGroup);

  // Rear Alderon canopy over Dapur & Toilet Lt 1 (z = -6.725..-5.10, sloping 3.55 -> 3.15).
  const rearCanopyGroup = new THREE.Group();
  const rearSlopeAngle = Math.atan2(3.55 - 3.15, Z_LT2_BACK - Z_KITCHEN_BACK);
  const rearCanopyShape = new THREE.Shape();
  rearCanopyShape.moveTo(X_SOUTH, -Z_LT2_BACK);
  rearCanopyShape.lineTo(northBoundX(Z_LT2_BACK), -Z_LT2_BACK);
  rearCanopyShape.lineTo(northBoundX(Z_KITCHEN_BACK), -Z_KITCHEN_BACK);
  rearCanopyShape.lineTo(X_SOUTH, -Z_KITCHEN_BACK);
  rearCanopyShape.closePath();

  const rearCanopyGeo = new THREE.ExtrudeGeometry(rearCanopyShape, { depth: 0.055, bevelEnabled: false });
  rearCanopyGeo.rotateX(-Math.PI * 0.5);
  // Pivot around z = -5.9125 so front edge sits at y = 3.55 and rear edge drops cleanly to y = 3.15.
  const rearMidZ = (Z_LT2_BACK + Z_KITCHEN_BACK) * 0.5;
  rearCanopyGeo.translate(0, 0, -rearMidZ);
  rearCanopyGeo.rotateX(-rearSlopeAngle);
  rearCanopyGeo.translate(0, 3.35, rearMidZ);
  const rearCanopyMesh = new THREE.Mesh(rearCanopyGeo, upvcWhiteMat);
  rearCanopyMesh.castShadow = true;
  rearCanopyMesh.receiveShadow = true;
  addEdges(rearCanopyMesh, roofEdgeMat, 25);
  rearCanopyGroup.add(rearCanopyMesh);
  layers.roof.add(rearCanopyGroup);

  // Lv 1+ Sunshade canopy protecting the 3 Outdoor AC units from direct West afternoon sun.
  const acCanopyGroup = new THREE.Group();
  acCanopyGroup.name = 'ac-sunshade-canopy';
  const acShadeRoof = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.04, 0.78), shadingFinMat);
  acShadeRoof.position.set(-1.55, 7.96, -3.58);
  acShadeRoof.rotation.x = -0.16;
  acShadeRoof.castShadow = true;
  addEdges(acShadeRoof, hoodEdgeMat);
  acCanopyGroup.add(acShadeRoof);
  for (const bx of [-2.62, -1.55, -0.48]) {
    makeBox(0.04, 0.04, 0.72, darkMetalMat, bx, 7.92, -3.56, { parent: acCanopyGroup });
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.56), darkMetalMat);
    strut.position.set(bx, 7.72, -3.42);
    strut.rotation.x = -0.68;
    acCanopyGroup.add(strut);
  }
  acCanopyGroup.visible = false;
  layers.roof.add(acCanopyGroup);

  // Lv 2+ Vertical West wall plenum exhaust weather hoods (mounted on z = -3.225 below roof, zero roof cuts).
  const westPlenumHoodsGroup = new THREE.Group();
  westPlenumHoodsGroup.name = 'west-plenum-hoods';
  addWestWeatherHood(westPlenumHoodsGroup, 0.18, 7.08, Z_LIVING_BACK, 0.34);
  addWestWeatherHood(westPlenumHoodsGroup, 1.42, 7.08, Z_LIVING_BACK, 0.34);
  westPlenumHoodsGroup.visible = false;
  layers.roof.add(westPlenumHoodsGroup);

  // Lv 3+ Raised vented skylight / high canopy over Void Tengah & Void Samping Utara with 45cm airflow gap.
  const voidCanopyGroup = new THREE.Group();
  voidCanopyGroup.name = 'void-vented-canopy';

  // Void Tengah raised canopy at y = 7.55 (leaves clear 45cm perimeter vent gap above parapet y = 7.10/6.90).
  const vtPosts = [
    [1.08, -5.06],
    [northBoundX(-5.06) - 0.08, -5.06],
    [1.08, Z_LIVING_BACK - 0.06],
    [2.92, Z_LIVING_BACK - 0.06],
  ];
  for (const [px, pz] of vtPosts) {
    makeBox(0.06, 0.78, 0.06, darkMetalMat, px, 7.16, pz, { parent: voidCanopyGroup });
  }
  const vtPoints = [
    [0.95, Z_LIVING_BACK + 0.14],
    [3.12, Z_LIVING_BACK + 0.14],
    [3.12, Z_TAPER_START],
    [northBoundX(-5.24) + 0.12, -5.24],
    [0.95, -5.24],
  ];
  makePolygonSlab(vtPoints, 7.55, 7.6, voidSkylightMat, {
    parent: voidCanopyGroup,
    edges: true,
    edgeMat: roofEdgeMat,
    castShadow: false,
  });
  // Perimeter steel frame beams around Void Tengah skylight.
  makeSpanBox(0.95, 3.12, 7.52, 7.58, Z_LIVING_BACK + 0.08, Z_LIVING_BACK + 0.14, darkMetalMat, {
    parent: voidCanopyGroup,
  });
  makeSpanBox(0.95, northBoundX(-5.24) + 0.12, 7.52, 7.58, -5.24, -5.18, darkMetalMat, {
    parent: voidCanopyGroup,
  });
  makeSpanBox(0.95, 1.01, 7.52, 7.58, -5.24, Z_LIVING_BACK + 0.14, darkMetalMat, {
    parent: voidCanopyGroup,
  });

  // Void Samping Utara raised canopy (x: +2.24..+3.12, z: -3.225..+2.52) elevated 45cm above main roof edge.
  const vuLen = (Z_FOYER_BACK + 0.06 - Z_LIVING_BACK) / Math.cos(roofSlopeAngle);
  const vuMidZ = (Z_FOYER_BACK + 0.06 + Z_LIVING_BACK) * 0.5;
  const vuMidY = mainRoofY(vuMidZ) + 0.45;
  const vuGlass = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.045, vuLen), voidSkylightMat);
  vuGlass.position.set(2.68, vuMidY, vuMidZ);
  vuGlass.rotation.x = -roofSlopeAngle;
  addEdges(vuGlass, roofEdgeMat);
  voidCanopyGroup.add(vuGlass);

  for (const bz of [2.35, 0.55, -1.25, -3.05]) {
    const topY = mainRoofY(bz) + 0.43;
    const baseY = mainRoofY(bz) - 0.12;
    makeBox(0.055, topY - baseY, 0.055, darkMetalMat, 2.24, (topY + baseY) * 0.5, bz, {
      parent: voidCanopyGroup,
    });
    makeBox(0.055, topY - 3.55, 0.055, darkMetalMat, 2.94, (topY + 3.55) * 0.5, bz, {
      parent: voidCanopyGroup,
    });
    makeBox(0.84, 0.05, 0.05, darkMetalMat, 2.62, topY, bz, { parent: voidCanopyGroup });
  }
  voidCanopyGroup.visible = false;
  layers.roof.add(voidCanopyGroup);

  // Layer: labels (architectural callout pills with leader stems).
  const stemMat = new THREE.LineBasicMaterial({ color: 0x7a7368, transparent: true, opacity: 0.65 });

  function addCallout(text, badgePos, anchorPos, accent = 'neutral') {
    const holder = new THREE.Group();
    const entry = createTextSprite(text, { accent, worldHeight: 0.48 });
    entry.sprite.position.set(...badgePos);
    holder.add(entry.sprite);

    if (anchorPos) {
      const pts = [new THREE.Vector3(...anchorPos), new THREE.Vector3(...badgePos)];
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), stemMat);
      holder.add(line);
    }

    layers.labels.add(holder);
    return { holder, entry };
  }

  const kamarUtamaLabel = addCallout(
    'Kamar Utama (Timur)',
    [1.35, 6.2, 8.2],
    [1.1, 5.1, 5.4],
    'hot'
  );
  const kamarAnakLabel = addCallout(
    'Kamar Anak 01 & 02 (Utara)',
    [4.45, 6.45, -0.35],
    [1.75, 5.1, -0.35],
    'hot'
  );
  addCallout(
    'Void Tengah & Samping',
    [4.65, 4.95, -3.95],
    [2.15, 3.65, -3.95],
    'cool'
  );
  addCallout(
    'Living + 2 Kipas Plafon',
    [-4.35, 2.95, -0.35],
    [-0.1, 2.7, -0.35],
    'cool'
  );
  const dapurLabel = addCallout(
    'Dapur (Barat)',
    [-4.45, 2.7, -5.45],
    [-1.4, 1.85, -5.45],
    'hot'
  );
  const dakTorenLabel = addCallout(
    'Dak Toren & 3 AC (Barat)',
    [-4.35, 8.75, -4.35],
    [-1.4, 7.65, -3.85],
    'hot'
  );
  addCallout(
    'Tetangga 1 Lt (Utara)',
    [6.1, 5.75, 4.8],
    [5.9, 4.85, 4.8],
    'neutral'
  );
  addCallout(
    'Tetangga 2 Lt (Selatan)',
    [-6.1, 9.45, 3.4],
    [-6.0, 8.55, 3.4],
    'neutral'
  );
  addCallout(
    'Lahan Kosong & Kali Sawah (Barat)',
    [0.0, 1.65, -17.4],
    [0.0, 0.05, -17.4],
    'hot'
  );

  const roofLabel = addCallout(
    'Atap UPVC (Tanpa Foil)',
    [0.15, 9.85, 1.85],
    [0.15, 8.15, 1.85],
    'hot'
  );

  const plenumHoodsLabel = addCallout(
    'Plenum Exhaust Barat (0 Lubang)',
    [1.65, 8.75, -3.8],
    [0.85, 7.12, -3.35],
    'cool'
  );
  plenumHoodsLabel.holder.visible = false;

  const voidCanopyLabel = addCallout(
    'Kanopi Void Berongga 45cm',
    [4.65, 8.95, -2.65],
    [2.45, 7.65, -2.65],
    'cool'
  );
  voidCanopyLabel.holder.visible = false;

  const pergolaLabel = addCallout(
    'Pergola Peneduh Barat',
    [-4.1, 4.05, -8.8],
    [-1.2, 2.85, -8.8],
    'cool'
  );
  pergolaLabel.holder.visible = false;

  const allCasementWindows = [kamarUtamaWindow, ka1Window, ka2Window, westCorridorWindow, dapurWestWindow, dapurPassWindow];

  function syncMaterialAppearance() {
    for (const item of xrayMaterials) {
      const mat = item.material;
      if (isXRay) {
        mat.transparent = true;
        mat.opacity = item.xrayOpacity;
        mat.depthWrite = item.xrayDepthWrite;
      } else {
        mat.transparent = item.normalTransparent;
        mat.opacity = item.normalOpacity;
        mat.depthWrite = item.normalDepthWrite;
      }
      mat.needsUpdate = true;
    }

    for (const entry of edgeEntries) {
      entry.material.color.setHex(isDarkTheme ? entry.darkColor : entry.lightColor);
      entry.material.opacity = isXRay ? entry.xrayOpacity : entry.normalOpacity;
      entry.material.needsUpdate = true;
    }

    // Live exterior paint palette toggle ('original3d' dark charcoal vs 'recommended' bright warm off-white).
    if (paintPalette === 'recommended') {
      extParapetMat.color.setHex(isDarkTheme ? 0xcac5ba : 0xd8d3c8);
      extWallExposedMat.color.setHex(isDarkTheme ? 0xded9cf : 0xeeeae0);
      extWallSecondaryMat.color.setHex(isDarkTheme ? 0xd4cfc4 : 0xe4dfd4);
      wpcSlatSolidMat.color.setHex(0xa4724a);
      shadingFinMat.color.setHex(isDarkTheme ? 0xc2bdb2 : 0xd4cfc4);
    } else {
      extParapetMat.color.setHex(isDarkTheme ? 0x484d56 : 0x3d4148);
      extWallExposedMat.color.setHex(isDarkTheme ? 0x5c626d : 0x525760);
      extWallSecondaryMat.color.setHex(isDarkTheme ? 0x656b76 : 0x5d626b);
      wpcSlatSolidMat.color.setHex(0x9c6a43);
      shadingFinMat.color.setHex(isDarkTheme ? 0x454a52 : 0x3a3f46);
    }

    groundMat.color.setHex(isDarkTheme ? 0x191816 : 0xe6e0d4);
    sidewalkMat.color.setHex(isDarkTheme ? 0x2a2926 : 0xd5cfc4);
    streetMat.color.setHex(isDarkTheme ? 0x22211e : 0xbfb9ae);
    emptyLotMat.color.setHex(isDarkTheme ? 0x262c20 : 0xc5cca9);
    neighborWallMat.color.setHex(isDarkTheme ? 0x3a3733 : 0xd5cec1);
    neighborRoofMat.color.setHex(isDarkTheme ? 0x4c4039 : 0xbda99a);
    neighborWallMat.opacity = isXRay ? 0.12 : 0.26;
    neighborRoofMat.opacity = isXRay ? 0.14 : 0.3;
    canalBankMat.color.setHex(isDarkTheme ? 0x3b3935 : 0xb7b1a6);
    stemMat.color.setHex(isDarkTheme ? 0xa8a298 : 0x7a7368);
    siteGridLight.visible = !isDarkTheme;
    siteGridDark.visible = isDarkTheme;

    upvcRawMat.emissiveIntensity = currentScenario === 0 ? 0.18 : 0.0;
  }

  function redrawAllSprites() {
    for (const entry of labelEntries) {
      entry.draw(isDarkTheme);
    }
    for (const entry of compassEntries) {
      entry.draw(isDarkTheme);
    }
  }

  function setLayerVisibility(name, visible) {
    if (Object.prototype.hasOwnProperty.call(layers, name)) {
      layers[name].visible = Boolean(visible);
    }
  }

  function setXRayMode(enabled) {
    isXRay = Boolean(enabled);
    syncMaterialAppearance();
  }

  function setPaintPalette(mode) {
    paintPalette = mode === 'recommended' ? 'recommended' : 'original3d';
    syncMaterialAppearance();
  }

  function setTheme(isDark) {
    isDarkTheme = Boolean(isDark);
    syncMaterialAppearance();
    redrawAllSprites();
  }

  function applyScenarioStructure(scenarioIndex) {
    const idx = Math.max(0, Math.min(4, Number(scenarioIndex) || 0));
    currentScenario = idx;

    const lv1 = idx >= 1;
    const lv2 = idx >= 2;
    const lv3 = idx >= 3;
    const lv4 = idx >= 4;

    rawUpvcRoofGroup.visible = !lv1;
    whiteUpvcRoofGroup.visible = lv1;

    bovenFloor1Group.visible = lv1;
    bovenFloor2Group.visible = lv1;
    acCanopyGroup.visible = lv1;

    ceilingFoilGroup.visible = lv2;
    westPlenumHoodsGroup.visible = lv2;
    kitchenExhaustGroup.visible = lv2;
    toiletExhaustF1.visible = lv2;
    toiletExhaustF2.visible = lv2;

    voidCanopyGroup.visible = lv3;
    shadingFinsF1.visible = lv3;
    shadingFinsF2.visible = lv3;
    dakCoolCoatMesh.visible = lv3;

    stackBoosterGroup.visible = lv4;
    westCladdingGroup.visible = lv4;
    westPergolaGroup.visible = lv4;

    // Swing casement windows & rear service door wide open in Lv 1+ and slide courtyard doors aside.
    for (const win of allCasementWindows) {
      for (const p of win.pivots) {
        p.pivot.rotation.y = lv1 ? p.openAngle : p.closedAngle;
        if (!p.solarFilm) {
          p.pane.material = lv1 ? glassActiveMat : glassMat;
        }
      }
    }
    for (const pane of solarFilmPanes) {
      pane.material = lv3 ? solarFilmGlassMat : lv1 ? glassActiveMat : glassMat;
    }

    rearDoorPivot.rotation.y = lv1 ? 1.15 : 0.04;
    terasDoorLeaf1.position.x = lv1 ? 1.56 : 0.78;
    terasDoorLeaf1.position.z = lv1 ? Z_TERAS_FRONT + 0.05 : Z_TERAS_FRONT;
    terasDoorLeaf2.position.x = lv1 ? 1.64 : 1.24;
    terasDoorLeaf2.position.z = lv1 ? Z_TERAS_FRONT + 0.01 : Z_TERAS_FRONT;

    // Update dynamic callout texts & accent badges per scenario.
    if (lv2) {
      roofLabel.entry.text = 'UPVC Putih + Foil 8-10mm';
      roofLabel.entry.accent = 'cool';
    } else if (lv1) {
      roofLabel.entry.text = 'Atap UPVC Putih + Boven';
      roofLabel.entry.accent = 'neutral';
    } else {
      roofLabel.entry.text = 'Atap UPVC (Tanpa Foil)';
      roofLabel.entry.accent = 'hot';
    }
    roofLabel.entry.draw(isDarkTheme);

    kamarUtamaLabel.entry.accent = lv3 ? 'cool' : lv1 ? 'neutral' : 'hot';
    kamarUtamaLabel.entry.draw(isDarkTheme);

    kamarAnakLabel.entry.accent = lv3 ? 'cool' : lv1 ? 'neutral' : 'hot';
    kamarAnakLabel.entry.draw(isDarkTheme);

    dapurLabel.entry.accent = lv2 ? 'cool' : lv1 ? 'neutral' : 'hot';
    dapurLabel.entry.draw(isDarkTheme);

    dakTorenLabel.entry.accent = lv1 ? 'cool' : 'hot';
    dakTorenLabel.entry.draw(isDarkTheme);

    plenumHoodsLabel.holder.visible = lv2;
    voidCanopyLabel.holder.visible = lv3;
    pergolaLabel.holder.visible = lv4;

    syncMaterialAppearance();
  }

  function update(deltaSeconds) {
    const dt = Math.min(0.1, Math.max(0, Number(deltaSeconds) || 0));
    if (dt <= 0) return;
    for (const fan of ceilingFans) {
      fan.bladeHub.rotation.y += fan.speed * dt;
    }
  }

  const roomAnchors = {
    carport: new THREE.Vector3(-0.6, 1.35, 7.8),
    foyer: new THREE.Vector3(-0.4, 1.5, 3.7),
    terasDepan: new THREE.Vector3(1.75, 1.4, 3.7),
    northCorridor: new THREE.Vector3(2.5, 1.45, 0.0),
    livingRoom: new THREE.Vector3(-0.05, 1.55, -0.35),
    ceilingFan1: new THREE.Vector3(-0.05, 3.05, -0.35),
    stairwell: new THREE.Vector3(-2.5, 2.25, -0.35),
    terasTengah: new THREE.Vector3(1.7, 1.45, -3.75),
    dapur: new THREE.Vector3(-1.2, 1.55, -5.0),
    ceilingFan2: new THREE.Vector3(-1.1, 3.05, -4.65),
    toiletLt1: new THREE.Vector3(1.5, 1.4, -5.9),
    backyard: new THREE.Vector3(-0.5, 1.25, -8.8),
    kamarUtama: new THREE.Vector3(0.85, 4.95, 4.55),
    kamarUtamaWindow: new THREE.Vector3(0.75, 5.15, Z_LT2_FRONT),
    toiletUtama: new THREE.Vector3(-2.1, 4.9, 5.4),
    corridorLt2: new THREE.Vector3(-1.5, 4.95, -0.35),
    rearLanding: new THREE.Vector3(-1.85, 4.95, -4.15),
    westCorridorWindow: new THREE.Vector3(-1.85, 5.3, Z_LT2_BACK),
    kamarAnak1: new THREE.Vector3(0.65, 4.95, 1.05),
    kamarAnak2: new THREE.Vector3(0.65, 4.95, -1.8),
    toiletLt2: new THREE.Vector3(0.18, 4.9, -4.15),
    voidTengah: new THREE.Vector3(2.05, 5.15, -4.15),
    voidUtara: new THREE.Vector3(2.65, 5.35, -0.35),
    dakToren: new THREE.Vector3(-0.95, 7.35, -4.15),
    acUnits: new THREE.Vector3(-1.55, 7.45, -3.38),
    westPlenumHoods: new THREE.Vector3(0.8, 7.08, Z_LIVING_BACK - 0.15),
    stackBooster: new THREE.Vector3(-1.85, 6.42, Z_LT2_BACK - 0.15),
    westPergola: new THREE.Vector3(-0.5, 2.7, -8.75),
    kaliIrigasi: new THREE.Vector3(0.0, 0.2, -17.4),
  };

  function getRoomAnchors() {
    const copy = {};
    for (const [key, vec] of Object.entries(roomAnchors)) {
      copy[key] = vec.clone();
    }
    return copy;
  }

  applyScenarioStructure(0);

  return {
    group,
    layers,
    setLayerVisibility,
    setXRayMode,
    applyScenarioStructure,
    setPaintPalette,
    setTheme,
    getRoomAnchors,
    update,
  };
}
