const WALL_EXT = 0.14;
const WALL_INT = 0.1;
const FLOOR2_Y = 3.5;
const CEILING_Y = 6.75;
const EAVES_Y = 7.1;
const RIDGE_Y = 8.95;
const SLIDING_HEADER_Y = 5.95;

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

function createMetalRoofTexture(THREE) {
  const canvas = createCanvas(512, 512);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#9e472d';
  ctx.fillRect(0, 0, 512, 512);

  // Vertical standing ribs typical of thin Indonesian galvalume metal roof sheets.
  const ribSpacing = 24;
  for (let x = 0; x < 512; x += ribSpacing) {
    const grad = ctx.createLinearGradient(x, 0, x + ribSpacing, 0);
    grad.addColorStop(0, '#7a311d');
    grad.addColorStop(0.28, '#ba5a3c');
    grad.addColorStop(0.55, '#d07352');
    grad.addColorStop(0.82, '#8b3a23');
    grad.addColorStop(1, '#6f2b19');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, ribSpacing, 512);
  }

  // Horizontal white waterproof sealant bands matching the actual front roof photo.
  const sealantY = [92, 256, 420];
  for (const y of sealantY) {
    ctx.fillStyle = 'rgba(244, 240, 232, 0.86)';
    ctx.fillRect(0, y, 512, 16);
    ctx.fillStyle = 'rgba(182, 174, 160, 0.55)';
    ctx.fillRect(0, y + 14, 512, 4);
  }

  ctx.fillStyle = 'rgba(255, 236, 220, 0.08)';
  for (let i = 0; i < 42; i++) {
    ctx.fillRect((i * 73) % 512, (i * 131) % 512, 34, 4);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.6, 1.5);
  setTextureColorSpace(THREE, texture);
  return texture;
}

function createClayTileTexture(THREE) {
  const canvas = createCanvas(512, 512);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#b4583a';
  ctx.fillRect(0, 0, 512, 512);

  const rowH = 36;
  const colW = 32;
  const tones = ['#b55a3c', '#a94f34', '#be6243', '#ae5437', '#c2694a'];

  for (let row = 0; row * rowH < 512; row++) {
    const y = row * rowH;
    for (let col = 0; col * colW < 512; col++) {
      const x = col * colW;
      const base = tones[(row * 7 + col * 3) % tones.length];
      const grad = ctx.createLinearGradient(x, y, x + colW, y);
      grad.addColorStop(0, '#7d3622');
      grad.addColorStop(0.25, base);
      grad.addColorStop(0.7, '#cb7253');
      grad.addColorStop(1, '#7a3520');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, colW, rowH);
    }
    ctx.fillStyle = 'rgba(58, 22, 12, 0.42)';
    ctx.fillRect(0, y + rowH - 5, 512, 5);
    ctx.fillStyle = 'rgba(240, 198, 174, 0.16)';
    ctx.fillRect(0, y, 512, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2.0, 2.0);
  setTextureColorSpace(THREE, texture);
  return texture;
}

function createFoilTexture(THREE) {
  const canvas = createCanvas(256, 256);
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 256, 256);
  bg.addColorStop(0, '#cfd6de');
  bg.addColorStop(0.5, '#eef3f7');
  bg.addColorStop(1, '#aeb8c4');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  const step = 16;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      ctx.beginPath();
      ctx.arc(x + step * 0.5, y + step * 0.5, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(110, 122, 136, 0.42)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4.5, 4.5);
  setTextureColorSpace(THREE, texture);
  return texture;
}

function createCeilingFoilTexture(THREE) {
  const canvas = createCanvas(256, 256);
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 256, 256);
  bg.addColorStop(0, '#dde4ec');
  bg.addColorStop(0.45, '#f4f7fa');
  bg.addColorStop(0.75, '#cfd8e2');
  bg.addColorStop(1, '#e8eef5');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  // Quilted PE foam and bubble-foil dimple grid.
  const step = 24;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      ctx.beginPath();
      ctx.arc(x + step * 0.5, y + step * 0.5, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(116, 130, 146, 0.36)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  ctx.strokeStyle = 'rgba(104, 118, 134, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(256, 256);
  ctx.moveTo(256, 0);
  ctx.lineTo(0, 256);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(0.95, 0.95);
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
  group.name = 'house-root';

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

  const xrayMaterials = [];
  const edgeEntries = [];
  const labelEntries = [];
  const compassEntries = [];

  function registerXrayMaterial(material, opts) {
    xrayMaterials.push({
      material,
      normalOpacity: opts.normalOpacity ?? 1,
      xrayOpacity: opts.xrayOpacity ?? 0.18,
      normalTransparent: opts.normalTransparent ?? (opts.normalOpacity !== undefined && opts.normalOpacity < 1),
      normalDepthWrite: opts.normalDepthWrite ?? true,
      xrayDepthWrite: opts.xrayDepthWrite ?? false,
    });
    return material;
  }

  function createEdgeMaterial(opts = {}) {
    const mat = new THREE.LineBasicMaterial({
      color: opts.lightColor ?? 0x5c554b,
      transparent: true,
      opacity: opts.normalOpacity ?? 0.38,
    });
    edgeEntries.push({
      material: mat,
      lightColor: opts.lightColor ?? 0x5c554b,
      darkColor: opts.darkColor ?? 0xa89f92,
      normalOpacity: opts.normalOpacity ?? 0.38,
      xrayOpacity: opts.xrayOpacity ?? 0.72,
    });
    return mat;
  }

  const structEdgeMat = createEdgeMaterial({
    lightColor: 0x5b5449,
    darkColor: 0xb6aea2,
    normalOpacity: 0.34,
    xrayOpacity: 0.72,
  });
  const roofEdgeMat = createEdgeMaterial({
    lightColor: 0x552718,
    darkColor: 0xe39e82,
    normalOpacity: 0.42,
    xrayOpacity: 0.78,
  });
  const ceilingEdgeMat = createEdgeMaterial({
    lightColor: 0x7a7165,
    darkColor: 0xd0c8bc,
    normalOpacity: 0.55,
    xrayOpacity: 0.76,
  });
  const ceilingFoilEdgeMat = createEdgeMaterial({
    lightColor: 0x566573,
    darkColor: 0xb8cad8,
    normalOpacity: 0.58,
    xrayOpacity: 0.82,
  });
  const manholeEdgeMat = createEdgeMaterial({
    lightColor: 0x1e2226,
    darkColor: 0xe6eef5,
    normalOpacity: 0.88,
    xrayOpacity: 0.94,
  });
  const hoodEdgeMat = createEdgeMaterial({
    lightColor: 0x262b30,
    darkColor: 0xd0d9e2,
    normalOpacity: 0.72,
    xrayOpacity: 0.88,
  });
  const hotspotBorderMat = new THREE.LineBasicMaterial({
    color: 0xb43809,
    transparent: true,
    opacity: 0.85,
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

  // Span helper builds an axis-aligned box directly from architectural [min, max] meter coordinates.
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

  const extWallSolidMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xe8e2d6,
      roughness: 0.88,
      metalness: 0.02,
    }),
    { normalOpacity: 1, xrayOpacity: 0.24, normalTransparent: false, normalDepthWrite: true }
  );

  const extWallXrayMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xe8e2d6,
      roughness: 0.88,
      metalness: 0.02,
    }),
    { normalOpacity: 1, xrayOpacity: 0.14, normalTransparent: false, normalDepthWrite: true }
  );

  const intWallMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xf4efe6,
      roughness: 0.9,
      metalness: 0.0,
    }),
    { normalOpacity: 1, xrayOpacity: 0.42, normalTransparent: false, normalDepthWrite: true }
  );

  const slabMat = new THREE.MeshStandardMaterial({
    color: 0xc5bdb0,
    roughness: 0.92,
    metalness: 0.02,
  });

  const dakMat = new THREE.MeshStandardMaterial({
    color: 0xb9b1a4,
    roughness: 0.9,
    metalness: 0.03,
  });

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x2b2927,
    roughness: 0.52,
    metalness: 0.45,
  });

  const woodDarkMat = new THREE.MeshStandardMaterial({
    color: 0x5d3c25,
    roughness: 0.72,
    metalness: 0.04,
  });

  const woodAccentMat = new THREE.MeshStandardMaterial({
    color: 0x875a38,
    roughness: 0.76,
    metalness: 0.04,
  });

  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x9fc4d4,
    roughness: 0.14,
    metalness: 0.1,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });

  const glassActiveMat = new THREE.MeshStandardMaterial({
    color: 0x73b7d8,
    roughness: 0.14,
    metalness: 0.1,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });

  const curtainMat = new THREE.MeshStandardMaterial({
    color: 0x9b958c,
    roughness: 0.92,
    metalness: 0.0,
  });

  const canopyGlassMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xaab4b8,
      roughness: 0.28,
      metalness: 0.08,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    }),
    { normalOpacity: 0.38, xrayOpacity: 0.14, normalTransparent: true, normalDepthWrite: false }
  );

  const ceilingMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xf7f4ed,
      roughness: 0.85,
      metalness: 0.0,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    { normalOpacity: 0.56, xrayOpacity: 0.2, normalTransparent: true, normalDepthWrite: false }
  );

  const metalRoofTexture = createMetalRoofTexture(THREE);
  const clayTileTexture = createClayTileTexture(THREE);
  const foilTexture = createFoilTexture(THREE);
  const ceilingFoilTexture = createCeilingFoilTexture(THREE);

  const frontMetalRoofMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      map: metalRoofTexture,
      roughness: 0.34,
      metalness: 0.56,
      emissive: new THREE.Color(0x6e1a05),
      emissiveIntensity: 0.22,
    }),
    { normalOpacity: 1, xrayOpacity: 0.2, normalTransparent: false, normalDepthWrite: true }
  );

  const rearClayRoofMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      map: clayTileTexture,
      roughness: 0.88,
      metalness: 0.03,
    }),
    { normalOpacity: 1, xrayOpacity: 0.2, normalTransparent: false, normalDepthWrite: true }
  );

  const upgradedFrontRoofMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      map: clayTileTexture,
      color: 0xf0dcd0,
      roughness: 0.86,
      metalness: 0.04,
    }),
    { normalOpacity: 1, xrayOpacity: 0.2, normalTransparent: false, normalDepthWrite: true }
  );

  const foilMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      map: foilTexture,
      color: 0xe8eef4,
      roughness: 0.24,
      metalness: 0.84,
      side: THREE.DoubleSide,
    }),
    { normalOpacity: 0.96, xrayOpacity: 0.42, normalTransparent: false, normalDepthWrite: true }
  );

  const ceilingFoilMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      map: ceilingFoilTexture,
      color: 0xeaf1f7,
      roughness: 0.24,
      metalness: 0.76,
      emissive: new THREE.Color(0x1b3446),
      emissiveIntensity: 0.08,
      side: THREE.DoubleSide,
    }),
    { normalOpacity: 0.96, xrayOpacity: 0.65, normalTransparent: false, normalDepthWrite: true, xrayDepthWrite: false }
  );

  const ceilingFoilSeamMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x9aa9b8,
      roughness: 0.3,
      metalness: 0.85,
    }),
    { normalOpacity: 0.96, xrayOpacity: 0.72, normalTransparent: false, normalDepthWrite: true, xrayDepthWrite: false }
  );

  const manholePanelMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xeef2f5,
      roughness: 0.72,
      metalness: 0.08,
    }),
    { normalOpacity: 0.96, xrayOpacity: 0.55, normalTransparent: false, normalDepthWrite: true, xrayDepthWrite: false }
  );

  const weatherHoodMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xc2cbd4,
      roughness: 0.34,
      metalness: 0.72,
    }),
    { normalOpacity: 1, xrayOpacity: 0.86, normalTransparent: false, normalDepthWrite: true, xrayDepthWrite: true }
  );

  const hoodInteriorMat = new THREE.MeshStandardMaterial({
    color: 0x191b1d,
    roughness: 0.95,
    metalness: 0.1,
  });

  const coolCoatWestMat = registerXrayMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xd9eef7,
      emissive: new THREE.Color(0x036094),
      emissiveIntensity: 0.14,
      roughness: 0.45,
      metalness: 0.06,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    { normalOpacity: 0.34, xrayOpacity: 0.12, normalTransparent: true, normalDepthWrite: false }
  );

  const coolCoatSouthMat = new THREE.MeshStandardMaterial({
    color: 0xd9eef7,
    emissive: new THREE.Color(0x036094),
    emissiveIntensity: 0.14,
    roughness: 0.45,
    metalness: 0.06,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const hotspotFloorMat = new THREE.MeshStandardMaterial({
    color: 0xd9683f,
    emissive: new THREE.Color(0xb43809),
    emissiveIntensity: 0.18,
    roughness: 0.9,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  });

  const zoneColors = {
    living: new THREE.MeshStandardMaterial({ color: 0xeee8dc, roughness: 0.92 }),
    bedroom: new THREE.MeshStandardMaterial({ color: 0xe3d6c5, roughness: 0.92 }),
    study: new THREE.MeshStandardMaterial({ color: 0xd6d9cf, roughness: 0.92 }),
    wet: new THREE.MeshStandardMaterial({ color: 0xd2d8d6, roughness: 0.9 }),
    balcony: new THREE.MeshStandardMaterial({ color: 0xc9c2b5, roughness: 0.92 }),
    carport: new THREE.MeshStandardMaterial({ color: 0xc7c1b7, roughness: 0.94 }),
  };

  const furnitureWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf6f3ec, roughness: 0.72 });
  const furnitureLinenMat = new THREE.MeshStandardMaterial({ color: 0xd8cfc1, roughness: 0.9 });
  const furnitureWarmMat = new THREE.MeshStandardMaterial({ color: 0xc49a76, roughness: 0.85 });
  const furnitureSlateMat = new THREE.MeshStandardMaterial({ color: 0x676d70, roughness: 0.85 });

  const groundMat = new THREE.MeshStandardMaterial({
    color: 0xe7e1d5,
    roughness: 0.98,
    metalness: 0.0,
  });
  const groundPlane = new THREE.Mesh(new THREE.PlaneGeometry(52, 52), groundMat);
  groundPlane.rotation.x = -Math.PI * 0.5;
  groundPlane.position.set(0, -0.15, 0);
  groundPlane.receiveShadow = true;
  layers.context.add(groundPlane);

  const siteGridLight = new THREE.GridHelper(28, 28, 0xbdb5a7, 0xd8d1c4);
  siteGridLight.position.set(0, -0.142, 0);
  layers.context.add(siteGridLight);

  const siteGridDark = new THREE.GridHelper(28, 28, 0x3f3a34, 0x26231f);
  siteGridDark.position.set(0, -0.142, 0);
  siteGridDark.visible = false;
  layers.context.add(siteGridDark);

  const streetMat = new THREE.MeshStandardMaterial({ color: 0xcfc9be, roughness: 0.95 });
  makeSpanBox(-14, 14, -0.145, -0.115, 5.85, 10.2, streetMat, {
    parent: layers.context,
    castShadow: false,
    receiveShadow: true,
  });

  const roadDashMat = new THREE.MeshBasicMaterial({ color: 0xf4f0e8 });
  for (let x = -11; x <= 11; x += 3.2) {
    makeBox(1.5, 0.01, 0.12, roadDashMat, x, -0.11, 8.0, {
      parent: layers.context,
      castShadow: false,
      receiveShadow: false,
    });
  }

  // East neighbor is attached at Lt 1 only, leaving our Lt 2 East bedroom wall exposed above y=3.6.
  const neighborWallMat = new THREE.MeshStandardMaterial({
    color: 0xd5cec1,
    roughness: 0.94,
    transparent: true,
    opacity: 0.62,
  });
  const neighborRoofMat = new THREE.MeshStandardMaterial({
    color: 0xbda99a,
    roughness: 0.92,
    transparent: true,
    opacity: 0.66,
  });
  const neighborGroup = new THREE.Group();
  makeSpanBox(-8.25, -2.78, -0.14, 3.55, -5.5, 3.05, neighborWallMat, {
    parent: neighborGroup,
    edges: true,
    castShadow: false,
    receiveShadow: true,
  });

  const neighborRoofShape = new THREE.Shape();
  neighborRoofShape.moveTo(-8.25, 3.55);
  neighborRoofShape.lineTo(-5.52, 4.88);
  neighborRoofShape.lineTo(-2.78, 3.55);
  neighborRoofShape.closePath();
  const neighborRoofGeo = new THREE.ExtrudeGeometry(neighborRoofShape, {
    depth: 8.55,
    bevelEnabled: false,
  });
  const neighborRoofMesh = new THREE.Mesh(neighborRoofGeo, neighborRoofMat);
  neighborRoofMesh.position.z = -5.5;
  neighborRoofMesh.receiveShadow = true;
  addEdges(neighborRoofMesh, structEdgeMat, 25);
  neighborGroup.add(neighborRoofMesh);
  layers.context.add(neighborGroup);

  const emptyLotMat = new THREE.MeshStandardMaterial({
    color: 0xd1d4bf,
    roughness: 0.98,
  });
  makeSpanBox(2.85, 9.4, -0.145, -0.105, -5.5, 5.75, emptyLotMat, {
    parent: layers.context,
    castShadow: false,
    receiveShadow: true,
  });
  const lotOutlineGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(6.55, 0.04, 11.25));
  const lotOutline = new THREE.LineSegments(lotOutlineGeo, structEdgeMat);
  lotOutline.position.set(6.125, -0.09, 0.125);
  layers.context.add(lotOutline);

  const rearYardMat = new THREE.MeshStandardMaterial({
    color: 0xdcd6c8,
    roughness: 0.96,
  });
  makeSpanBox(-8.2, 9.4, -0.145, -0.108, -11.4, -5.58, rearYardMat, {
    parent: layers.context,
    castShadow: false,
    receiveShadow: true,
  });
  makeSpanBox(-8.2, 9.4, -0.14, 1.35, -11.55, -11.38, neighborWallMat, {
    parent: layers.context,
    castShadow: false,
    receiveShadow: true,
  });

  const compassRingGroup = new THREE.Group();
  compassRingGroup.position.set(6.5, -0.09, 7.6);
  const ringMesh = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 0.84, 32),
    new THREE.MeshBasicMaterial({ color: 0x7c7366, side: THREE.DoubleSide })
  );
  ringMesh.rotation.x = -Math.PI * 0.5;
  compassRingGroup.add(ringMesh);
  const northArrowShape = new THREE.Shape();
  northArrowShape.moveTo(0, 0.68);
  northArrowShape.lineTo(-0.2, -0.15);
  northArrowShape.lineTo(0, 0.02);
  northArrowShape.lineTo(0.2, -0.15);
  northArrowShape.closePath();
  const northArrow = new THREE.Mesh(
    new THREE.ShapeGeometry(northArrowShape),
    new THREE.MeshBasicMaterial({ color: 0xb43809, side: THREE.DoubleSide })
  );
  northArrow.rotation.x = Math.PI * 0.5;
  northArrow.position.y = 0.01;
  compassRingGroup.add(northArrow);
  layers.context.add(compassRingGroup);

  function createTextSprite(initialText, options = {}) {
    const isCompass = Boolean(options.isCompass);
    const width = isCompass ? 360 : 560;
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
    const scaleH = options.worldHeight ?? (isCompass ? 0.55 : 0.44);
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

        const bg = dark ? 'rgba(30, 28, 26, 0.94)' : 'rgba(250, 248, 244, 0.95)';
        const border = dark ? '#8a8175' : '#7c7366';
        const fg = dark ? '#f5f2eb' : '#1b1917';
        const accentColors = {
          hot: dark ? '#f2723c' : '#b43809',
          cool: dark ? '#5cb8e6' : '#036094',
          neutral: dark ? '#a89f92' : '#7c7366',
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
          ? '600 32px "IBM Plex Mono", ui-monospace, SFMono-Regular, monospace'
          : '600 30px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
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
    { text: 'U / Depan', pos: [0, 0.36, 9.6], accent: 'cool' },
    { text: 'S / Belakang', pos: [0, 0.36, -9.8], accent: 'hot' },
    { text: 'T / Tetangga', pos: [-9.8, 0.36, -0.5], accent: 'neutral' },
    { text: 'B / Lahan Kosong', pos: [10.4, 0.36, -0.5], accent: 'hot' },
  ];
  for (const item of cardinalDefs) {
    const spriteEntry = createTextSprite(item.text, {
      isCompass: true,
      accent: item.accent,
      worldHeight: 0.58,
    });
    spriteEntry.sprite.position.set(...item.pos);
    layers.context.add(spriteEntry.sprite);
  }

  makeSpanBox(-2.75, 2.75, -0.14, 0.0, -5.5, 0.05, slabMat, {
    parent: layers.floor1,
    edges: true,
  });
  makeSpanBox(-2.75, -0.25, -0.14, 0.0, 0.05, 2.7, slabMat, {
    parent: layers.floor1,
    edges: true,
  });

  // Angled front carport and garden slab matching the PDF front lot boundary.
  const frontSlabShape = new THREE.Shape();
  frontSlabShape.moveTo(-2.75, -2.7);
  frontSlabShape.lineTo(-0.25, -2.7);
  frontSlabShape.lineTo(-0.25, -0.05);
  frontSlabShape.lineTo(2.75, -0.05);
  frontSlabShape.lineTo(2.75, -5.75);
  frontSlabShape.lineTo(-2.75, -4.72);
  frontSlabShape.closePath();
  const frontSlabGeo = new THREE.ExtrudeGeometry(frontSlabShape, {
    depth: 0.12,
    bevelEnabled: false,
  });
  const frontSlabMesh = new THREE.Mesh(frontSlabGeo, zoneColors.carport);
  frontSlabMesh.rotation.x = -Math.PI * 0.5;
  frontSlabMesh.position.y = -0.14;
  frontSlabMesh.receiveShadow = true;
  addEdges(frontSlabMesh, structEdgeMat, 25);
  layers.floor1.add(frontSlabMesh);

  makeSpanBox(-2.68, 0.7, 0.002, 0.008, -5.42, -3.02, zoneColors.living, { parent: layers.floor1, castShadow: false });
  makeSpanBox(0.8, 2.68, 0.002, 0.008, -5.42, -3.55, zoneColors.wet, { parent: layers.floor1, castShadow: false });
  makeSpanBox(-2.68, -0.32, 0.002, 0.008, -2.96, 0.94, zoneColors.bedroom, { parent: layers.floor1, castShadow: false });
  makeSpanBox(-2.68, -0.32, 0.002, 0.008, 1.06, 2.64, zoneColors.study, { parent: layers.floor1, castShadow: false });
  makeSpanBox(-0.2, 2.68, 0.002, 0.008, -3.45, 0.0, zoneColors.living, { parent: layers.floor1, castShadow: false });

  makeSpanBox(-2.75, -2.75 + WALL_EXT, 0, FLOOR2_Y, -5.5, 2.7, extWallSolidMat, {
    parent: layers.floor1,
    edges: true,
  });
  makeSpanBox(-2.75, 2.75, 0, FLOOR2_Y, -5.5, -5.5 + WALL_EXT, extWallSolidMat, {
    parent: layers.floor1,
    edges: true,
  });
  makeSpanBox(2.75 - WALL_EXT, 2.75, 0, FLOOR2_Y, -5.5, 0.05, extWallXrayMat, {
    parent: layers.floor1,
    edges: true,
  });

  makeSpanBox(2.75 - WALL_EXT, 2.75, -0.02, 1.45, 0.05, 5.75, extWallXrayMat, {
    parent: layers.floor1,
    edges: true,
  });
  makeSpanBox(-2.75, -2.75 + WALL_EXT, -0.02, 1.45, 2.7, 4.72, extWallSolidMat, {
    parent: layers.floor1,
    edges: true,
  });

  // R. Kerja front wall (z = +2.70) with North bay window.
  makeSpanBox(-2.75, -0.25, 0, 0.85, 2.7 - WALL_EXT, 2.7, extWallXrayMat, { parent: layers.floor1, edges: true });
  makeSpanBox(-2.75, -0.25, 2.35, FLOOR2_Y, 2.7 - WALL_EXT, 2.7, extWallXrayMat, { parent: layers.floor1, edges: true });
  makeSpanBox(-2.75, -2.35, 0.85, 2.35, 2.7 - WALL_EXT, 2.7, extWallXrayMat, { parent: layers.floor1 });
  makeSpanBox(-0.65, -0.25, 0.85, 2.35, 2.7 - WALL_EXT, 2.7, extWallXrayMat, { parent: layers.floor1 });
  makeSpanBox(-2.35, -0.65, 0.85, 2.35, 2.62, 2.66, glassMat, { parent: layers.floor1, castShadow: false });
  makeSpanBox(-2.35, -0.65, 0.85, 0.91, 2.59, 2.71, darkMetalMat, { parent: layers.floor1 });
  makeSpanBox(-2.35, -0.65, 2.29, 2.35, 2.59, 2.71, darkMetalMat, { parent: layers.floor1 });
  makeSpanBox(-1.52, -1.48, 0.91, 2.29, 2.61, 2.69, darkMetalMat, { parent: layers.floor1 });

  // R. Kerja carport-side wall (x = -0.25) with its own entrance door into carport.
  makeSpanBox(-0.25 - WALL_INT * 0.5, -0.25 + WALL_INT * 0.5, 0, FLOOR2_Y, 0.05, 1.35, extWallXrayMat, {
    parent: layers.floor1,
  });
  makeSpanBox(-0.25 - WALL_INT * 0.5, -0.25 + WALL_INT * 0.5, 0, FLOOR2_Y, 2.2, 2.7, extWallXrayMat, {
    parent: layers.floor1,
  });
  makeSpanBox(-0.25 - WALL_INT * 0.5, -0.25 + WALL_INT * 0.5, 2.1, FLOOR2_Y, 1.35, 2.2, extWallXrayMat, {
    parent: layers.floor1,
  });
  makeSpanBox(-0.27, -0.21, 0, 2.08, 1.38, 2.17, woodDarkMat, { parent: layers.floor1 });

  // Front wall behind carport (z = +0.05): closed main door, closed fixed glass, and 2 tilted open awning transoms.
  makeSpanBox(1.85, 2.75, 0, FLOOR2_Y, 0.05 - WALL_EXT, 0.05, extWallXrayMat, {
    parent: layers.floor1,
    edges: true,
  });
  makeSpanBox(-0.25, 1.85, 2.68, FLOOR2_Y, 0.05 - WALL_EXT, 0.05, extWallXrayMat, {
    parent: layers.floor1,
    edges: true,
  });
  makeSpanBox(-0.25, -0.17, 0, 2.68, 0.05 - WALL_EXT, 0.05, extWallXrayMat, { parent: layers.floor1 });

  makeSpanBox(-0.17, 0.84, 0, 2.1, -0.02, 0.04, woodDarkMat, { parent: layers.floor1, edges: true });
  makeBox(0.03, 0.16, 0.06, darkMetalMat, 0.72, 1.02, 0.06, { parent: layers.floor1, castShadow: false });

  makeSpanBox(0.84, 1.85, 0, 2.1, -0.01, 0.03, glassMat, { parent: layers.floor1, castShadow: false });
  makeSpanBox(0.84, 0.89, 0, 2.68, -0.04, 0.05, darkMetalMat, { parent: layers.floor1 });
  makeSpanBox(1.8, 1.85, 0, 2.68, -0.04, 0.05, darkMetalMat, { parent: layers.floor1 });
  makeSpanBox(-0.17, 1.85, 2.08, 2.15, -0.04, 0.05, darkMetalMat, { parent: layers.floor1 });
  makeSpanBox(-0.17, 1.85, 2.63, 2.68, -0.04, 0.05, darkMetalMat, { parent: layers.floor1 });
  makeSpanBox(0.9, 1.78, 0.08, 2.04, -0.1, -0.04, curtainMat, { parent: layers.floor1, castShadow: false });

  // Two visibly tilted awning transoms (boven jungkit) hinged at top and opened 35 deg toward +Z.
  const transomHighlightMeshes = [];
  const transomSpecs = [
    { x1: -0.14, x2: 0.82 },
    { x1: 0.9, x2: 1.79 },
  ];
  for (const spec of transomSpecs) {
    const w = spec.x2 - spec.x1;
    const h = 0.46;
    const pivot = new THREE.Group();
    pivot.position.set((spec.x1 + spec.x2) * 0.5, 2.62, 0.02);
    pivot.rotation.x = -35 * (Math.PI / 180);

    makeBox(w, 0.04, 0.04, darkMetalMat, 0, -0.02, 0, { parent: pivot });
    makeBox(w, 0.04, 0.04, darkMetalMat, 0, -h + 0.02, 0, { parent: pivot });
    makeBox(0.04, h, 0.04, darkMetalMat, -w * 0.5 + 0.02, -h * 0.5, 0, { parent: pivot });
    makeBox(0.04, h, 0.04, darkMetalMat, w * 0.5 - 0.02, -h * 0.5, 0, { parent: pivot });
    const pane = makeBox(w - 0.08, h - 0.08, 0.02, glassActiveMat, 0, -h * 0.5, 0, {
      parent: pivot,
      castShadow: false,
    });
    transomHighlightMeshes.push(pane);
    layers.floor1.add(pivot);
  }

  // Floor 1 interior partitions (z = +1.00 is fully solid separating R. Tidur Lt 1 from R. Kerja).
  makeSpanBox(-2.75 + WALL_EXT, -0.25, 0, 3.32, 1.0 - WALL_INT * 0.5, 1.0 + WALL_INT * 0.5, intWallMat, {
    parent: layers.floor1,
  });
  makeSpanBox(-2.75 + WALL_EXT, -0.25, 0, 3.32, -3.0 - WALL_INT * 0.5, -3.0 + WALL_INT * 0.5, intWallMat, {
    parent: layers.floor1,
  });
  makeSpanBox(-0.25 - WALL_INT * 0.5, -0.25 + WALL_INT * 0.5, 0, 3.32, -1.85, 0.05, intWallMat, {
    parent: layers.floor1,
  });
  makeSpanBox(-0.25 - WALL_INT * 0.5, -0.25 + WALL_INT * 0.5, 0, 3.32, -3.0, -2.65, intWallMat, {
    parent: layers.floor1,
  });
  makeSpanBox(-0.25 - WALL_INT * 0.5, -0.25 + WALL_INT * 0.5, 2.1, 3.32, -2.65, -1.85, intWallMat, {
    parent: layers.floor1,
  });

  makeSpanBox(0.75 - WALL_INT * 0.5, 0.75 + WALL_INT * 0.5, 0, 3.32, -5.5 + WALL_EXT, -3.5, intWallMat, {
    parent: layers.floor1,
  });
  makeSpanBox(1.72, 2.75 - WALL_EXT, 0, 3.32, -3.5 - WALL_INT * 0.5, -3.5 + WALL_INT * 0.5, intWallMat, {
    parent: layers.floor1,
  });
  makeSpanBox(0.75, 1.02, 0, 3.32, -3.5 - WALL_INT * 0.5, -3.5 + WALL_INT * 0.5, intWallMat, {
    parent: layers.floor1,
  });
  makeSpanBox(1.02, 1.72, 2.05, 3.32, -3.5 - WALL_INT * 0.5, -3.5 + WALL_INT * 0.5, intWallMat, {
    parent: layers.floor1,
  });

  // L-shaped staircase rising from Dapur East corner along the rear -Z wall up into the Lt 2 hallway.
  const stairGroup = new THREE.Group();
  const stairWoodMat = new THREE.MeshStandardMaterial({ color: 0xb78b62, roughness: 0.78 });
  for (let i = 0; i < 3; i++) {
    const zPos = -3.65 - i * 0.28;
    const yTop = (i + 1) * 0.22;
    makeBox(0.84, yTop, 0.28, stairWoodMat, -2.22, yTop * 0.5, zPos, { parent: stairGroup });
  }
  makeSpanBox(-2.64, -1.8, 0, 0.7, -5.36, -4.5, stairWoodMat, { parent: stairGroup, edges: true });

  const mainSteps = 12;
  const runStart = -1.8;
  const runEnd = 0.6;
  const stepW = (runEnd - runStart) / mainSteps;
  for (let i = 0; i < mainSteps; i++) {
    const xCenter = runStart + (i + 0.5) * stepW;
    const yTop = 0.7 + ((i + 1) / mainSteps) * (FLOOR2_Y - 0.7);
    makeBox(stepW + 0.01, 0.14, 0.86, stairWoodMat, xCenter, yTop - 0.07, -4.93, {
      parent: stairGroup,
    });
  }
  layers.floor1.add(stairGroup);

  makeBox(0.6, 0.85, 1.55, furnitureWhiteMat, 0.35, 0.425, -3.9, { parent: layers.floor1 });
  makeBox(1.25, 0.74, 0.78, woodAccentMat, 1.65, 0.37, -2.45, { parent: layers.floor1 });
  makeBox(1.55, 0.65, 0.72, furnitureLinenMat, 1.75, 0.325, -0.95, { parent: layers.floor1 });
  makeBox(1.35, 0.48, 1.85, furnitureLinenMat, -1.85, 0.24, -1.25, { parent: layers.floor1 });
  makeBox(1.15, 0.74, 0.58, woodAccentMat, -1.65, 0.37, 2.05, { parent: layers.floor1 });

  const canopyGroup = new THREE.Group();
  makeSpanBox(-0.25, 2.75, 2.98, 3.03, 0.05, 5.02, canopyGlassMat, {
    parent: canopyGroup,
    castShadow: false,
  });
  makeBox(0.08, 3.0, 0.08, darkMetalMat, 2.66, 1.5, 4.92, { parent: canopyGroup });
  makeBox(0.08, 3.0, 0.08, darkMetalMat, -0.18, 1.5, 4.92, { parent: canopyGroup });
  makeSpanBox(-0.25, 2.75, 2.94, 3.02, 4.92, 5.02, darkMetalMat, { parent: canopyGroup });
  makeSpanBox(-0.25, 2.75, 2.94, 3.02, 0.05, 0.14, darkMetalMat, { parent: canopyGroup });
  for (let z = 0.9; z <= 4.3; z += 0.85) {
    makeBox(2.96, 0.05, 0.04, darkMetalMat, 1.25, 2.96, z, { parent: canopyGroup });
  }
  layers.floor1.add(canopyGroup);

  const carGroup = new THREE.Group();
  carGroup.position.set(1.25, 0, 2.62);
  const carBodyMat = new THREE.MeshStandardMaterial({ color: 0xf4f2ed, roughness: 0.35, metalness: 0.12 });
  const carGlassMat = new THREE.MeshStandardMaterial({ color: 0x353b40, roughness: 0.2, metalness: 0.25 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x252423, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xc8ccd0, roughness: 0.35, metalness: 0.6 });

  makeBox(1.66, 0.64, 3.92, carBodyMat, 0, 0.62, 0, { parent: carGroup, edges: true });
  makeBox(1.52, 0.56, 2.38, carBodyMat, 0, 1.2, -0.25, { parent: carGroup });
  makeBox(1.54, 0.44, 2.18, carGlassMat, 0, 1.22, -0.24, { parent: carGroup, castShadow: false });

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.58, 0.06), carGlassMat);
  windshield.position.set(0, 1.16, 1.06);
  windshield.rotation.x = -0.56;
  carGroup.add(windshield);

  const wheelGeo = new THREE.CylinderGeometry(0.31, 0.31, 0.22, 16);
  wheelGeo.rotateZ(Math.PI * 0.5);
  const hubGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.24, 12);
  hubGeo.rotateZ(Math.PI * 0.5);
  const wheelCoords = [
    [-0.78, 0.31, 1.22],
    [0.78, 0.31, 1.22],
    [-0.78, 0.31, -1.24],
    [0.78, 0.31, -1.24],
  ];
  for (const [wx, wy, wz] of wheelCoords) {
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    tire.position.set(wx, wy, wz);
    tire.castShadow = true;
    carGroup.add(tire);
    const hub = new THREE.Mesh(hubGeo, rimMat);
    hub.position.set(wx, wy, wz);
    carGroup.add(hub);
  }
  layers.floor1.add(carGroup);

  // Angled front fence and slatted iron gate (z = +4.72 East to z = +5.75 West).
  const fenceGroup = new THREE.Group();
  const dxFence = 5.5;
  const dzFence = 5.75 - 4.72;
  const fenceLen = Math.hypot(dxFence, dzFence);
  const fenceAngle = -Math.atan2(dzFence, dxFence);
  fenceGroup.position.set(0, 0, (4.72 + 5.75) * 0.5);
  fenceGroup.rotation.y = fenceAngle;

  makeBox(fenceLen, 0.38, 0.14, extWallSolidMat, 0, 0.19, 0, { parent: fenceGroup, edges: true });
  makeBox(0.24, 1.55, 0.22, extWallSolidMat, -fenceLen * 0.5 + 0.12, 0.775, 0, { parent: fenceGroup });
  makeBox(0.24, 1.55, 0.22, extWallSolidMat, fenceLen * 0.5 - 0.12, 0.775, 0, { parent: fenceGroup });
  makeBox(0.2, 1.55, 0.2, extWallSolidMat, -0.25, 0.775, 0, { parent: fenceGroup });

  const slatCount = 24;
  for (let i = 0; i < slatCount; i++) {
    const t = -fenceLen * 0.46 + (i / (slatCount - 1)) * (fenceLen * 0.92);
    makeBox(0.05, 1.05, 0.04, darkMetalMat, t, 0.92, 0, { parent: fenceGroup, castShadow: false });
  }
  makeBox(fenceLen - 0.3, 0.05, 0.05, darkMetalMat, 0, 1.44, 0, { parent: fenceGroup });
  layers.floor1.add(fenceGroup);

  // Split Floor 2 slab leaves the exact open stairwell shaft at x: -2.75..+0.75, z: -5.50..-4.50.
  makeSpanBox(-2.75, 2.75, 3.32, FLOOR2_Y, -4.5, 3.05, slabMat, {
    parent: layers.floor2,
    edges: true,
  });
  makeSpanBox(0.75, 2.75, 3.32, FLOOR2_Y, -5.5, -4.5, slabMat, {
    parent: layers.floor2,
    edges: true,
  });

  const hotspotFloorMesh = makeSpanBox(-2.68, -0.32, 3.504, 3.512, -0.66, 2.98, hotspotFloorMat, {
    parent: layers.floor2,
    castShadow: false,
  });
  const hotspotBorderGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(2.36, 0.02, 3.64));
  const hotspotBorder = new THREE.LineSegments(hotspotBorderGeo, hotspotBorderMat);
  hotspotBorder.position.set(-1.5, 3.52, 1.16);
  layers.floor2.add(hotspotBorder);

  makeSpanBox(-2.68, -0.32, 3.502, 3.508, -4.44, -0.78, zoneColors.bedroom, { parent: layers.floor2, castShadow: false });
  makeSpanBox(-0.2, 2.68, 3.502, 3.508, -2.95, 1.15, zoneColors.living, { parent: layers.floor2, castShadow: false });
  makeSpanBox(-0.2, 0.7, 3.502, 3.508, -4.48, -2.95, zoneColors.living, { parent: layers.floor2, castShadow: false });
  makeSpanBox(-0.2, 2.68, 3.502, 3.508, 1.25, 2.98, zoneColors.balcony, { parent: layers.floor2, castShadow: false });
  makeSpanBox(0.8, 2.68, 3.502, 3.508, -5.42, -3.05, zoneColors.wet, { parent: layers.floor2, castShadow: false });

  makeSpanBox(-2.75, -2.75 + WALL_EXT, FLOOR2_Y, EAVES_Y, -5.5, 3.05, extWallSolidMat, {
    parent: layers.floor2,
    edges: true,
  });
  makeSpanBox(-2.75, 2.75, FLOOR2_Y, EAVES_Y, -5.5, -5.5 + WALL_EXT, extWallSolidMat, {
    parent: layers.floor2,
    edges: true,
  });
  makeSpanBox(2.75 - WALL_EXT, 2.75, FLOOR2_Y, EAVES_Y, -5.5, 1.2, extWallXrayMat, {
    parent: layers.floor2,
    edges: true,
  });

  // Kamar Tidur Depan Lt 2 front wall (z = +3.05) with North window and modern wood accent strip.
  makeSpanBox(-2.75, -0.25, FLOOR2_Y, 4.35, 3.05 - WALL_EXT, 3.05, extWallXrayMat, {
    parent: layers.floor2,
    edges: true,
  });
  makeSpanBox(-2.75, -0.25, 5.95, EAVES_Y, 3.05 - WALL_EXT, 3.05, extWallXrayMat, {
    parent: layers.floor2,
    edges: true,
  });
  makeSpanBox(-2.75, -2.25, 4.35, 5.95, 3.05 - WALL_EXT, 3.05, extWallXrayMat, { parent: layers.floor2 });
  makeSpanBox(-0.75, -0.25, 4.35, 5.95, 3.05 - WALL_EXT, 3.05, extWallXrayMat, { parent: layers.floor2 });

  makeSpanBox(-0.62, -0.26, FLOOR2_Y, EAVES_Y, 3.04, 3.1, woodAccentMat, {
    parent: layers.floor2,
    edges: true,
  });

  makeSpanBox(-2.25, -0.75, 4.35, 4.41, 2.92, 3.06, darkMetalMat, { parent: layers.floor2 });
  makeSpanBox(-2.25, -0.75, 5.89, 5.95, 2.92, 3.06, darkMetalMat, { parent: layers.floor2 });
  makeSpanBox(-2.25, -2.19, 4.35, 5.95, 2.92, 3.06, darkMetalMat, { parent: layers.floor2 });
  makeSpanBox(-0.81, -0.75, 4.35, 5.95, 2.92, 3.06, darkMetalMat, { parent: layers.floor2 });
  makeSpanBox(-1.53, -1.47, 4.41, 5.89, 2.94, 3.04, darkMetalMat, { parent: layers.floor2 });
  makeSpanBox(-2.19, -1.53, 4.41, 5.89, 2.97, 3.01, glassMat, { parent: layers.floor2, castShadow: false });

  // Hinged at x = -0.81 so positive Y rotation swings the leaf outward toward +Z street side.
  const bedroomWindowPivot = new THREE.Group();
  bedroomWindowPivot.position.set(-0.81, 5.15, 3.0);
  const leafW = 0.66;
  const leafH = 1.46;
  makeBox(leafW, 0.04, 0.04, darkMetalMat, -leafW * 0.5, leafH * 0.5 - 0.02, 0, { parent: bedroomWindowPivot });
  makeBox(leafW, 0.04, 0.04, darkMetalMat, -leafW * 0.5, -leafH * 0.5 + 0.02, 0, { parent: bedroomWindowPivot });
  makeBox(0.04, leafH, 0.04, darkMetalMat, -0.02, 0, 0, { parent: bedroomWindowPivot });
  makeBox(0.04, leafH, 0.04, darkMetalMat, -leafW + 0.02, 0, 0, { parent: bedroomWindowPivot });
  const bedroomLeafGlass = makeBox(leafW - 0.08, leafH - 0.08, 0.02, glassActiveMat, -leafW * 0.5, 0, 0, {
    parent: bedroomWindowPivot,
    castShadow: false,
  });
  layers.floor2.add(bedroomWindowPivot);

  // Balkon Lt 2 front parapet, corner column, and vertical dark iron louvers on West edge.
  makeSpanBox(-0.25, 2.75, FLOOR2_Y, 4.5, 3.05 - WALL_EXT, 3.05, extWallXrayMat, {
    parent: layers.floor2,
    edges: true,
  });
  makeSpanBox(-0.25, 2.75, 4.5, 4.55, 2.9, 3.07, darkMetalMat, { parent: layers.floor2 });
  makeSpanBox(2.61, 2.75, 4.5, EAVES_Y, 2.91, 3.05, extWallXrayMat, { parent: layers.floor2, edges: true });
  makeSpanBox(2.61, 2.75, FLOOR2_Y, 4.35, 1.2, 3.05, extWallXrayMat, { parent: layers.floor2, edges: true });
  makeSpanBox(2.61, 2.75, CEILING_Y, EAVES_Y, 1.2, 3.05, extWallXrayMat, { parent: layers.floor2 });

  const louverCount = 11;
  for (let i = 0; i < louverCount; i++) {
    const zLouver = 1.32 + (i / (louverCount - 1)) * 1.56;
    const louver = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.4, 0.1), darkMetalMat);
    louver.position.set(2.69, 5.55, zLouver);
    louver.rotation.y = 0.42;
    louver.castShadow = true;
    layers.floor2.add(louver);
  }

  // Sliding glass door at z = +1.20 with top header strictly at y = 5.95, leaving a 0.80m pocket to ceiling.
  makeSpanBox(-0.25, 2.75, SLIDING_HEADER_Y, EAVES_Y, 1.2 - WALL_EXT * 0.5, 1.2 + WALL_EXT * 0.5, extWallXrayMat, {
    parent: layers.floor2,
    edges: true,
  });
  makeSpanBox(-0.25, 2.75, SLIDING_HEADER_Y - 0.05, SLIDING_HEADER_Y, 1.13, 1.27, darkMetalMat, {
    parent: layers.floor2,
  });
  makeSpanBox(-0.25, 2.75, FLOOR2_Y, FLOOR2_Y + 0.04, 1.13, 1.27, darkMetalMat, { parent: layers.floor2 });
  makeSpanBox(-0.25, -0.19, FLOOR2_Y, SLIDING_HEADER_Y, 1.13, 1.27, darkMetalMat, { parent: layers.floor2 });
  makeSpanBox(2.69, 2.75, FLOOR2_Y, SLIDING_HEADER_Y, 1.13, 1.27, darkMetalMat, { parent: layers.floor2 });

  function addSlidingPanel(x1, x2, zCenter) {
    const panelGroup = new THREE.Group();
    const w = x2 - x1;
    const h = SLIDING_HEADER_Y - FLOOR2_Y - 0.06;
    const cx = (x1 + x2) * 0.5;
    const cy = FLOOR2_Y + 0.03 + h * 0.5;
    makeBox(w, 0.05, 0.04, darkMetalMat, cx, FLOOR2_Y + 0.06, zCenter, { parent: panelGroup });
    makeBox(w, 0.05, 0.04, darkMetalMat, cx, SLIDING_HEADER_Y - 0.06, zCenter, { parent: panelGroup });
    makeBox(0.05, h, 0.04, darkMetalMat, x1 + 0.025, cy, zCenter, { parent: panelGroup });
    makeBox(0.05, h, 0.04, darkMetalMat, x2 - 0.025, cy, zCenter, { parent: panelGroup });
    makeBox(w - 0.1, h - 0.1, 0.02, glassMat, cx, cy, zCenter, { parent: panelGroup, castShadow: false });
    layers.floor2.add(panelGroup);
  }

  // Panel 1 fixed East, panel 2 slid open behind panel 3, leaving x: +0.75..+1.75 clear.
  addSlidingPanel(-0.21, 0.75, 1.18);
  addSlidingPanel(1.75, 2.7, 1.22);
  addSlidingPanel(1.75, 2.7, 1.16);

  makeBox(2.9, 0.03, 0.03, darkMetalMat, 1.25, 5.91, 1.07, { parent: layers.floor2, castShadow: false });
  const curtainGeo = new THREE.CylinderGeometry(0.11, 0.15, 2.34, 10);
  const leftCurtain = new THREE.Mesh(curtainGeo, curtainMat);
  leftCurtain.position.set(-0.08, 4.71, 1.06);
  leftCurtain.scale.set(1.1, 1, 0.55);
  layers.floor2.add(leftCurtain);
  const rightCurtain = new THREE.Mesh(curtainGeo, curtainMat);
  rightCurtain.position.set(2.58, 4.71, 1.06);
  rightCurtain.scale.set(1.1, 1, 0.55);
  layers.floor2.add(rightCurtain);

  // Exterior side of Kamar Depan facing Balkon (x = -0.25, z = +1.20..+3.05).
  makeSpanBox(-0.25 - WALL_EXT * 0.5, -0.25 + WALL_EXT * 0.5, FLOOR2_Y, EAVES_Y, 1.2, 3.05, extWallSolidMat, {
    parent: layers.floor2,
    edges: true,
  });

  // Interior East-West spine wall (x = -0.25, z = -4.50..+1.20) with both bedroom doorways.
  makeSpanBox(-0.25 - WALL_INT * 0.5, -0.25 + WALL_INT * 0.5, FLOOR2_Y, CEILING_Y, 0.32, 1.2, intWallMat, {
    parent: layers.floor2,
  });
  makeSpanBox(-0.25 - WALL_INT * 0.5, -0.25 + WALL_INT * 0.5, 5.6, CEILING_Y, -0.52, 0.32, intWallMat, {
    parent: layers.floor2,
  });
  makeSpanBox(-0.25 - WALL_INT * 0.5, -0.25 + WALL_INT * 0.5, FLOOR2_Y, CEILING_Y, -2.7, -0.52, intWallMat, {
    parent: layers.floor2,
  });
  makeSpanBox(-0.25 - WALL_INT * 0.5, -0.25 + WALL_INT * 0.5, 5.6, CEILING_Y, -3.5, -2.7, intWallMat, {
    parent: layers.floor2,
  });
  makeSpanBox(-0.25 - WALL_INT * 0.5, -0.25 + WALL_INT * 0.5, FLOOR2_Y, CEILING_Y, -4.5, -3.5, intWallMat, {
    parent: layers.floor2,
  });

  const frontDoorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.08, 0.8), woodDarkMat);
  frontDoorLeaf.position.set(-0.63, 4.54, -0.49);
  frontDoorLeaf.rotation.y = Math.PI * 0.45;
  layers.floor2.add(frontDoorLeaf);

  const rearDoorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.08, 0.78), woodDarkMat);
  rearDoorLeaf.position.set(-0.58, 4.54, -3.44);
  rearDoorLeaf.rotation.y = Math.PI * 0.36;
  layers.floor2.add(rearDoorLeaf);

  // Partition between Kamar Depan and Kamar Belakang (z = -0.72), and Kamar Belakang rear wall (z = -4.50).
  makeSpanBox(-2.75 + WALL_EXT, -0.25, FLOOR2_Y, CEILING_Y, -0.72 - WALL_INT * 0.5, -0.72 + WALL_INT * 0.5, intWallMat, {
    parent: layers.floor2,
  });
  makeSpanBox(-2.75 + WALL_EXT, -0.25, FLOOR2_Y, CEILING_Y, -4.5 - WALL_INT * 0.5, -4.5 + WALL_INT * 0.5, intWallMat, {
    parent: layers.floor2,
  });

  makeSpanBox(0.75 - WALL_INT * 0.5, 0.75 + WALL_INT * 0.5, FLOOR2_Y, CEILING_Y, -5.5 + WALL_EXT, -3.7, intWallMat, {
    parent: layers.floor2,
  });
  makeSpanBox(0.75 - WALL_INT * 0.5, 0.75 + WALL_INT * 0.5, 5.55, CEILING_Y, -3.7, -3.0, intWallMat, {
    parent: layers.floor2,
  });
  makeSpanBox(0.75, 2.75 - WALL_EXT, FLOOR2_Y, CEILING_Y, -3.0 - WALL_INT * 0.5, -3.0 + WALL_INT * 0.5, intWallMat, {
    parent: layers.floor2,
  });
  makeSpanBox(1.72, 2.75 - WALL_EXT, FLOOR2_Y, CEILING_Y, -3.85 - WALL_INT * 0.5, -3.85 + WALL_INT * 0.5, intWallMat, {
    parent: layers.floor2,
  });
  makeSpanBox(0.75, 1.0, FLOOR2_Y, CEILING_Y, -3.85 - WALL_INT * 0.5, -3.85 + WALL_INT * 0.5, intWallMat, {
    parent: layers.floor2,
  });
  makeSpanBox(1.0, 1.72, 5.55, CEILING_Y, -3.85 - WALL_INT * 0.5, -3.85 + WALL_INT * 0.5, intWallMat, {
    parent: layers.floor2,
  });

  makeBox(0.04, 0.92, 0.04, darkMetalMat, -0.2, 3.96, -4.52, { parent: layers.floor2 });
  makeBox(0.04, 0.92, 0.04, darkMetalMat, 0.68, 3.96, -4.52, { parent: layers.floor2 });

  // Clothes drying rack on Balkon Lt 2 (moves aside in scenarios 1-4 to unblock sliding door exit).
  const dryingRackGroup = new THREE.Group();
  const rackMetalMat = new THREE.MeshStandardMaterial({ color: 0xbcc2c8, roughness: 0.35, metalness: 0.7 });
  const clothColors = [0xe8e2d4, 0x6f97b0, 0x4b4e54, 0xd4b698, 0xc36a4a];

  const legPositions = [
    [-0.64, -0.22],
    [-0.64, 0.22],
    [0.64, -0.22],
    [0.64, 0.22],
  ];
  for (const [lx, lz] of legPositions) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.24, 0.03), rackMetalMat);
    leg.position.set(lx, 0.62, lz);
    leg.rotation.x = lz > 0 ? -0.16 : 0.16;
    dryingRackGroup.add(leg);
  }
  makeBox(1.38, 0.03, 0.03, rackMetalMat, 0, 1.22, -0.11, { parent: dryingRackGroup });
  makeBox(1.38, 0.03, 0.03, rackMetalMat, 0, 1.22, 0.11, { parent: dryingRackGroup });
  makeBox(1.34, 0.03, 0.03, rackMetalMat, 0, 0.68, 0, { parent: dryingRackGroup });

  clothColors.forEach((hex, idx) => {
    const clothMat = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.92 });
    const xOffset = -0.46 + idx * 0.23;
    const zBar = idx % 2 === 0 ? -0.11 : 0.11;
    const clothH = 0.56 + (idx % 3) * 0.08;
    makeBox(0.19, clothH, 0.06, clothMat, xOffset, 1.22 - clothH * 0.5, zBar, {
      parent: dryingRackGroup,
    });
  });

  dryingRackGroup.position.set(1.2, FLOOR2_Y, 2.35);
  layers.floor2.add(dryingRackGroup);

  makeBox(1.75, 0.44, 1.48, furnitureWhiteMat, -1.68, FLOOR2_Y + 0.22, 1.48, { parent: layers.floor2 });
  makeBox(1.25, 0.12, 1.44, furnitureWarmMat, -1.42, FLOOR2_Y + 0.48, 1.48, { parent: layers.floor2 });
  makeBox(0.32, 0.14, 0.52, furnitureLinenMat, -2.35, FLOOR2_Y + 0.51, 1.15, { parent: layers.floor2 });
  makeBox(0.32, 0.14, 0.52, furnitureLinenMat, -2.35, FLOOR2_Y + 0.51, 1.81, { parent: layers.floor2 });
  makeBox(0.18, 0.26, 0.86, furnitureWhiteMat, -2.51, 6.08, 1.45, { parent: layers.floor2, edges: true });

  makeBox(1.5, 0.44, 1.2, furnitureWhiteMat, -1.8, FLOOR2_Y + 0.22, -3.78, { parent: layers.floor2 });
  makeBox(1.02, 0.1, 1.15, furnitureLinenMat, -1.56, FLOOR2_Y + 0.47, -3.78, { parent: layers.floor2 });
  makeBox(0.55, 1.95, 1.15, woodAccentMat, -2.3, FLOOR2_Y + 0.975, -1.42, { parent: layers.floor2 });

  makeBox(0.82, 0.62, 1.85, furnitureSlateMat, 2.12, FLOOR2_Y + 0.31, -1.35, { parent: layers.floor2 });
  makeBox(0.68, 0.34, 1.05, woodAccentMat, 1.12, FLOOR2_Y + 0.17, -1.35, { parent: layers.floor2 });

  makeBox(0.6, 0.82, 0.6, furnitureWhiteMat, 2.25, FLOOR2_Y + 0.41, -3.42, { parent: layers.floor2, edges: true });
  makeBox(0.42, 0.46, 0.62, furnitureWhiteMat, 2.25, FLOOR2_Y + 0.23, -4.95, { parent: layers.floor2 });

  const scenario1Markers = new THREE.Group();
  scenario1Markers.name = 'scenario1-markers';
  const guideMat = new THREE.MeshBasicMaterial({
    color: 0x036094,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });
  function addFanGuideRing(x, z, rotY) {
    const holder = new THREE.Group();
    holder.position.set(x, FLOOR2_Y + 0.025, z);
    holder.rotation.y = rotY;
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.31, 24), guideMat);
    ring.rotation.x = -Math.PI * 0.5;
    holder.add(ring);
    const arrowShape = new THREE.Shape();
    arrowShape.moveTo(0, 0.56);
    arrowShape.lineTo(-0.14, 0.34);
    arrowShape.lineTo(0.14, 0.34);
    arrowShape.closePath();
    const arrow = new THREE.Mesh(new THREE.ShapeGeometry(arrowShape), guideMat);
    arrow.rotation.x = Math.PI * 0.5;
    holder.add(arrow);
    scenario1Markers.add(holder);
  }
  addFanGuideRing(-0.52, -0.1, Math.PI * 0.5);
  addFanGuideRing(1.25, 0.82, 0);
  scenario1Markers.visible = false;
  layers.floor2.add(scenario1Markers);

  // Drop ceiling cut around x: -1.40..+0.50, z: -5.20..-4.00 so Scenario 3 opens a full stairwell shaft.
  makeSpanBox(-2.75, 2.75, CEILING_Y, CEILING_Y + 0.04, -4.0, 3.05, ceilingMat, {
    parent: layers.ceiling,
    edges: true,
    edgeMat: ceilingEdgeMat,
    castShadow: false,
    receiveShadow: false,
  });
  makeSpanBox(-2.75, -1.4, CEILING_Y, CEILING_Y + 0.04, -5.5, -4.0, ceilingMat, {
    parent: layers.ceiling,
    castShadow: false,
    receiveShadow: false,
  });
  makeSpanBox(0.5, 2.75, CEILING_Y, CEILING_Y + 0.04, -5.5, -4.0, ceilingMat, {
    parent: layers.ceiling,
    castShadow: false,
    receiveShadow: false,
  });
  makeSpanBox(-1.4, 0.5, CEILING_Y, CEILING_Y + 0.04, -5.5, -5.2, ceilingMat, {
    parent: layers.ceiling,
    castShadow: false,
    receiveShadow: false,
  });

  const ceilingHatchClosed = makeSpanBox(-1.4, 0.5, CEILING_Y, CEILING_Y + 0.04, -5.2, -4.0, ceilingMat, {
    parent: layers.ceiling,
    castShadow: false,
    receiveShadow: false,
  });

  // Recessed tray drop-ceiling detail over R. Keluarga (y = 6.75..6.88).
  const trayGroup = new THREE.Group();
  makeSpanBox(0.15, 2.35, 6.86, 6.9, -2.4, 0.82, ceilingMat, {
    parent: trayGroup,
    edges: true,
    edgeMat: ceilingEdgeMat,
    castShadow: false,
    receiveShadow: false,
  });
  makeSpanBox(0.15, 2.35, CEILING_Y, 6.88, 0.8, 0.84, ceilingMat, { parent: trayGroup, castShadow: false });
  makeSpanBox(0.15, 2.35, CEILING_Y, 6.88, -2.42, -2.38, ceilingMat, { parent: trayGroup, castShadow: false });
  makeSpanBox(0.13, 0.17, CEILING_Y, 6.88, -2.4, 0.82, ceilingMat, { parent: trayGroup, castShadow: false });
  makeSpanBox(2.33, 2.37, CEILING_Y, 6.88, -2.4, 0.82, ceilingMat, { parent: trayGroup, castShadow: false });
  layers.ceiling.add(trayGroup);

  // Scenario 4 flat PE foam / bubble foil laid directly on top of the gypsum ceiling via the manhole.
  const ceilingFoilGroup = new THREE.Group();
  ceilingFoilGroup.name = 'ceiling-foil-group';

  const manholeCx = 1.1;
  const manholeCz = -1.6;
  const manholeHalf = 0.325;
  const manholeX1 = manholeCx - manholeHalf;
  const manholeX2 = manholeCx + manholeHalf;
  const manholeZ1 = manholeCz - manholeHalf;
  const manholeZ2 = manholeCz + manholeHalf;

  // Shape coordinates map (sx, sy) -> world (sx, 6.80 + sz, -sy) after rotation.x = -PI/2.
  const ceilingFoilShape = new THREE.Shape();
  ceilingFoilShape.moveTo(-2.65, -2.95);
  ceilingFoilShape.lineTo(2.65, -2.95);
  ceilingFoilShape.lineTo(2.65, 3.4);
  ceilingFoilShape.lineTo(-2.65, 3.4);
  ceilingFoilShape.closePath();

  const manholeCutout = new THREE.Path();
  manholeCutout.moveTo(manholeX1, -manholeZ2);
  manholeCutout.lineTo(manholeX1, -manholeZ1);
  manholeCutout.lineTo(manholeX2, -manholeZ1);
  manholeCutout.lineTo(manholeX2, -manholeZ2);
  manholeCutout.closePath();
  ceilingFoilShape.holes.push(manholeCutout);

  const ceilingFoilGeo = new THREE.ExtrudeGeometry(ceilingFoilShape, {
    depth: 0.024,
    bevelEnabled: false,
  });
  const ceilingFoilMesh = new THREE.Mesh(ceilingFoilGeo, ceilingFoilMat);
  ceilingFoilMesh.rotation.x = -Math.PI * 0.5;
  ceilingFoilMesh.position.y = 6.8;
  ceilingFoilMesh.castShadow = false;
  ceilingFoilMesh.receiveShadow = true;
  addEdges(ceilingFoilMesh, ceilingFoilEdgeMat, 25);
  ceilingFoilGroup.add(ceilingFoilMesh);

  // Roll-seam foil tape strips and hairline joints splitting the 5.30m span into five 1.06m rolls.
  const seamLinePts = [];
  for (const seamX of [-1.59, -0.53, 0.53, 1.59]) {
    makeSpanBox(seamX - 0.018, seamX + 0.018, 6.824, 6.829, -3.4, 2.95, ceilingFoilSeamMat, {
      parent: ceilingFoilGroup,
      castShadow: false,
      receiveShadow: false,
    });
    seamLinePts.push(new THREE.Vector3(seamX, 6.831, -3.4), new THREE.Vector3(seamX, 6.831, 2.95));
  }
  for (const seamZ of [-0.72, 1.1]) {
    seamLinePts.push(new THREE.Vector3(-2.65, 6.831, seamZ), new THREE.Vector3(2.65, 6.831, seamZ));
  }
  const seamLines = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(seamLinePts),
    ceilingFoilEdgeMat
  );
  ceilingFoilGroup.add(seamLines);

  // Framed 0.65m x 0.65m Manhole Akses on R. Keluarga ceiling so installers enter from below.
  const manholeGroup = new THREE.Group();
  manholeGroup.name = 'manhole-access';
  const frameW = 0.036;
  const frameY1 = 6.735;
  const frameY2 = 6.832;
  makeSpanBox(manholeX1, manholeX2, frameY1, frameY2, manholeZ2 - frameW, manholeZ2, darkMetalMat, {
    parent: manholeGroup,
    edges: true,
    edgeMat: manholeEdgeMat,
    castShadow: false,
  });
  makeSpanBox(manholeX1, manholeX2, frameY1, frameY2, manholeZ1, manholeZ1 + frameW, darkMetalMat, {
    parent: manholeGroup,
    edges: true,
    edgeMat: manholeEdgeMat,
    castShadow: false,
  });
  makeSpanBox(manholeX1, manholeX1 + frameW, frameY1, frameY2, manholeZ1 + frameW, manholeZ2 - frameW, darkMetalMat, {
    parent: manholeGroup,
    edges: true,
    edgeMat: manholeEdgeMat,
    castShadow: false,
  });
  makeSpanBox(manholeX2 - frameW, manholeX2, frameY1, frameY2, manholeZ1 + frameW, manholeZ2 - frameW, darkMetalMat, {
    parent: manholeGroup,
    edges: true,
    edgeMat: manholeEdgeMat,
    castShadow: false,
  });
  makeSpanBox(
    manholeX1 + frameW,
    manholeX2 - frameW,
    6.746,
    6.784,
    manholeZ1 + frameW,
    manholeZ2 - frameW,
    manholePanelMat,
    {
      parent: manholeGroup,
      edges: true,
      edgeMat: manholeEdgeMat,
      castShadow: false,
      receiveShadow: false,
    }
  );
  makeBox(0.03, 0.014, 0.1, darkMetalMat, manholeX2 - 0.095, 6.739, manholeCz, {
    parent: manholeGroup,
    castShadow: false,
  });
  ceilingFoilGroup.add(manholeGroup);

  ceilingFoilGroup.visible = false;
  layers.ceiling.add(ceilingFoilGroup);

  const halfSpan = 2.75;
  const roofRise = RIDGE_Y - EAVES_Y;
  const slopeLen = Math.hypot(halfSpan, roofRise);
  const slopeAngle = Math.atan2(roofRise, halfSpan);
  const slopeMidY = (EAVES_Y + RIDGE_Y) * 0.5;

  function addGableSlopes(targetGroup, zStart, zEnd, thickness, material, opts = {}) {
    const lengthZ = zEnd - zStart;
    const centerZ = (zStart + zEnd) * 0.5;
    const normalOffset = opts.normalOffset ?? 0;

    // East slope ascends from (-2.75, 7.10) to ridge (0, 8.95).
    const eastMesh = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, thickness, lengthZ), material);
    eastMesh.position.set(
      -halfSpan * 0.5 + normalOffset * Math.sin(slopeAngle),
      slopeMidY - normalOffset * Math.cos(slopeAngle),
      centerZ
    );
    eastMesh.rotation.z = slopeAngle;
    eastMesh.castShadow = opts.castShadow ?? true;
    eastMesh.receiveShadow = opts.receiveShadow ?? true;
    if (opts.edges) {
      addEdges(eastMesh, opts.edgeMat ?? roofEdgeMat);
    }
    targetGroup.add(eastMesh);

    // West slope descends from ridge (0, 8.95) to (+2.75, 7.10).
    const westMesh = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, thickness, lengthZ), material);
    westMesh.position.set(
      halfSpan * 0.5 - normalOffset * Math.sin(slopeAngle),
      slopeMidY - normalOffset * Math.cos(slopeAngle),
      centerZ
    );
    westMesh.rotation.z = -slopeAngle;
    westMesh.castShadow = opts.castShadow ?? true;
    westMesh.receiveShadow = opts.receiveShadow ?? true;
    if (opts.edges) {
      addEdges(westMesh, opts.edgeMat ?? roofEdgeMat);
    }
    targetGroup.add(westMesh);
  }

  // Front roof (z = -0.50..+3.05): thin metal sheet except clay/UPVC tiles in scenario 3.
  const frontMetalRoofGroup = new THREE.Group();
  frontMetalRoofGroup.name = 'front-metal-roof-group';
  addGableSlopes(frontMetalRoofGroup, -0.5, 3.05, 0.045, frontMetalRoofMat, { edges: true });
  makeSpanBox(-0.12, 0.12, RIDGE_Y - 0.02, RIDGE_Y + 0.08, -0.5, 3.05, frontMetalRoofMat, {
    parent: frontMetalRoofGroup,
    castShadow: false,
  });
  layers.roof.add(frontMetalRoofGroup);

  const frontUpgradedRoofGroup = new THREE.Group();
  frontUpgradedRoofGroup.name = 'front-upgraded-roof-group';
  addGableSlopes(frontUpgradedRoofGroup, -0.5, 3.05, 0.08, upgradedFrontRoofMat, { edges: true });
  makeSpanBox(-0.14, 0.14, RIDGE_Y - 0.02, RIDGE_Y + 0.1, -0.5, 3.05, upgradedFrontRoofMat, {
    parent: frontUpgradedRoofGroup,
    castShadow: false,
  });
  frontUpgradedRoofGroup.visible = false;
  layers.roof.add(frontUpgradedRoofGroup);

  const foilGroup = new THREE.Group();
  foilGroup.name = 'roof-foil-group';
  addGableSlopes(foilGroup, -0.48, 2.98, 0.025, foilMat, {
    normalOffset: 0.095,
    castShadow: false,
    receiveShadow: false,
  });
  foilGroup.visible = false;
  layers.roof.add(foilGroup);

  const rearClayRoofGroup = new THREE.Group();
  addGableSlopes(rearClayRoofGroup, -3.85, -0.5, 0.08, rearClayRoofMat, { edges: true });
  makeSpanBox(-0.14, 0.14, RIDGE_Y - 0.02, RIDGE_Y + 0.1, -3.85, -0.5, rearClayRoofMat, {
    parent: rearClayRoofGroup,
    castShadow: false,
  });
  layers.roof.add(rearClayRoofGroup);

  // Front triangular gable parapet rises 0.16m proud of the roof ridge.
  const frontGableShape = new THREE.Shape();
  frontGableShape.moveTo(-2.75, EAVES_Y);
  frontGableShape.lineTo(0, RIDGE_Y + 0.16);
  frontGableShape.lineTo(2.75, EAVES_Y);
  frontGableShape.closePath();
  const frontGableGeo = new THREE.ExtrudeGeometry(frontGableShape, {
    depth: 0.16,
    bevelEnabled: false,
  });
  const frontGableMesh = new THREE.Mesh(frontGableGeo, extWallXrayMat);
  frontGableMesh.position.z = 2.91;
  frontGableMesh.castShadow = true;
  frontGableMesh.receiveShadow = true;
  addEdges(frontGableMesh, structEdgeMat, 25);
  layers.roof.add(frontGableMesh);

  const copingLen = Math.hypot(halfSpan, roofRise + 0.16);
  const copingAngle = Math.atan2(roofRise + 0.16, halfSpan);
  const copingMidY = (EAVES_Y + RIDGE_Y + 0.16) * 0.5;
  const copingEast = new THREE.Mesh(new THREE.BoxGeometry(copingLen, 0.06, 0.2), darkMetalMat);
  copingEast.position.set(-halfSpan * 0.5, copingMidY + 0.02, 2.99);
  copingEast.rotation.z = copingAngle;
  layers.roof.add(copingEast);
  const copingWest = new THREE.Mesh(new THREE.BoxGeometry(copingLen, 0.06, 0.2), darkMetalMat);
  copingWest.position.set(halfSpan * 0.5, copingMidY + 0.02, 2.99);
  copingWest.rotation.z = -copingAngle;
  layers.roof.add(copingWest);

  const rearGableShape = new THREE.Shape();
  rearGableShape.moveTo(-2.75, EAVES_Y);
  rearGableShape.lineTo(0, RIDGE_Y);
  rearGableShape.lineTo(2.75, EAVES_Y);
  rearGableShape.closePath();
  const rearGableGeo = new THREE.ExtrudeGeometry(rearGableShape, {
    depth: WALL_EXT,
    bevelEnabled: false,
  });
  const rearGableMesh = new THREE.Mesh(rearGableGeo, extWallXrayMat);
  rearGableMesh.position.z = -3.85;
  addEdges(rearGableMesh, structEdgeMat, 25);
  layers.roof.add(rearGableMesh);

  // Scenario 4 vertical rear gable exhaust hoods discharging over the rear dak with zero roof cuts.
  const rearWallExhaustGroup = new THREE.Group();
  rearWallExhaustGroup.name = 'rear-wall-exhaust-group';

  function addDuctWeatherHood(parent, cx, cy, zWall) {
    const hood = new THREE.Group();
    const w = 0.28;
    const h = 0.28;
    const cowlDepth = 0.18;
    const zFlangeFront = zWall - 0.024;

    makeBox(w + 0.08, h + 0.08, 0.028, darkMetalMat, cx, cy, zWall - 0.01, {
      parent: hood,
      edges: true,
      edgeMat: hoodEdgeMat,
    });
    makeBox(w - 0.04, h - 0.04, 0.03, hoodInteriorMat, cx, cy, zWall - 0.03, {
      parent: hood,
      castShadow: false,
    });

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.18, 14), darkMetalMat);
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

    // Extruded side cheeks rotated +PI/2 around Y map local +X outward toward -Z.
    const cheekShape = new THREE.Shape();
    cheekShape.moveTo(0, h * 0.5);
    cheekShape.lineTo(cowlDepth, h * 0.5 - cowlDepth);
    cheekShape.lineTo(cowlDepth, h * 0.5 - cowlDepth - 0.045);
    cheekShape.lineTo(0, -h * 0.5);
    cheekShape.closePath();
    const cheekGeo = new THREE.ExtrudeGeometry(cheekShape, {
      depth: 0.018,
      bevelEnabled: false,
    });
    for (const cheekX of [cx - w * 0.5 - 0.012, cx + w * 0.5 - 0.006]) {
      const cheek = new THREE.Mesh(cheekGeo, weatherHoodMat);
      cheek.rotation.y = Math.PI * 0.5;
      cheek.position.set(cheekX, cy, zFlangeFront);
      cheek.castShadow = true;
      addEdges(cheek, hoodEdgeMat, 25);
      hood.add(cheek);
    }

    for (const dy of [-0.095, -0.048, -0.001, 0.046]) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(w - 0.03, 0.012, 0.055), darkMetalMat);
      slat.position.set(cx, cy + dy, zWall - 0.064);
      slat.rotation.x = -0.62;
      hood.add(slat);
    }

    parent.add(hood);
    return hood;
  }

  function addSopiSopiHood(parent, cx, cy, zWall) {
    const hood = new THREE.Group();
    const w = 0.62;
    const h = 0.42;
    const boxDepth = 0.13;
    const zFlangeFront = zWall - 0.024;
    const zBoxCenter = zFlangeFront - boxDepth * 0.5;

    makeBox(w + 0.08, h + 0.08, 0.028, darkMetalMat, cx, cy, zWall - 0.01, {
      parent: hood,
      edges: true,
      edgeMat: hoodEdgeMat,
    });
    makeBox(w - 0.06, h - 0.06, 0.025, hoodInteriorMat, cx, cy, zWall - 0.03, {
      parent: hood,
      castShadow: false,
    });
    makeBox(w - 0.04, h - 0.04, 0.18, darkMetalMat, cx, cy, zWall + 0.08, {
      parent: hood,
      edges: true,
      edgeMat: hoodEdgeMat,
    });

    makeBox(w, 0.022, boxDepth, weatherHoodMat, cx, cy + h * 0.5 - 0.011, zBoxCenter, {
      parent: hood,
      edges: true,
      edgeMat: hoodEdgeMat,
    });
    makeBox(w, 0.022, boxDepth + 0.02, weatherHoodMat, cx, cy - h * 0.5 + 0.011, zBoxCenter - 0.01, {
      parent: hood,
      edges: true,
      edgeMat: hoodEdgeMat,
    });
    makeBox(0.022, h, boxDepth, weatherHoodMat, cx - w * 0.5 + 0.011, cy, zBoxCenter, {
      parent: hood,
      edges: true,
      edgeMat: hoodEdgeMat,
    });
    makeBox(0.022, h, boxDepth, weatherHoodMat, cx + w * 0.5 - 0.011, cy, zBoxCenter, {
      parent: hood,
      edges: true,
      edgeMat: hoodEdgeMat,
    });
    makeBox(0.022, h - 0.04, 0.06, darkMetalMat, cx, cy, zWall - 0.09, {
      parent: hood,
      castShadow: false,
    });

    const visorDepth = 0.24;
    const visorDrop = 0.13;
    const visorLen = Math.hypot(visorDepth, visorDrop);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, 0.022, visorLen), weatherHoodMat);
    visor.position.set(cx, cy + h * 0.5 + 0.015 - visorDrop * 0.5, zFlangeFront - visorDepth * 0.5);
    visor.rotation.x = -Math.atan2(visorDrop, visorDepth);
    visor.castShadow = true;
    addEdges(visor, hoodEdgeMat);
    hood.add(visor);

    const gussetShape = new THREE.Shape();
    gussetShape.moveTo(0, h * 0.5 + 0.015);
    gussetShape.lineTo(visorDepth, h * 0.5 + 0.015 - visorDrop);
    gussetShape.lineTo(boxDepth, h * 0.5 - 0.12);
    gussetShape.lineTo(0, h * 0.5 - 0.12);
    gussetShape.closePath();
    const gussetGeo = new THREE.ExtrudeGeometry(gussetShape, {
      depth: 0.018,
      bevelEnabled: false,
    });
    for (const gx of [cx - w * 0.5 - 0.018, cx + w * 0.5]) {
      const gusset = new THREE.Mesh(gussetGeo, weatherHoodMat);
      gusset.rotation.y = Math.PI * 0.5;
      gusset.position.set(gx, cy, zFlangeFront);
      addEdges(gusset, hoodEdgeMat, 25);
      hood.add(gusset);
    }

    for (const dy of [-0.14, -0.07, 0.0, 0.07, 0.14]) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(w - 0.05, 0.014, 0.07), darkMetalMat);
      slat.position.set(cx, cy + dy, zWall - 0.105);
      slat.rotation.x = -0.62;
      hood.add(slat);
    }

    parent.add(hood);
    return hood;
  }

  // Hood 1 (Kamar Depan duct), Hood 2 (Tangga/R. Keluarga duct), and high Sopi-Sopi attic louver.
  addDuctWeatherHood(rearWallExhaustGroup, -1.25, 7.42, -3.85);
  addDuctWeatherHood(rearWallExhaustGroup, -0.25, 7.42, -3.85);
  addSopiSopiHood(rearWallExhaustGroup, 0.0, 8.15, -3.85);

  rearWallExhaustGroup.visible = false;
  layers.roof.add(rearWallExhaustGroup);

  const trussMat = new THREE.MeshStandardMaterial({ color: 0x8f969c, roughness: 0.45, metalness: 0.6 });
  for (const zTruss of [1.6, -0.5, -2.35]) {
    makeBox(5.2, 0.05, 0.05, trussMat, 0, EAVES_Y - 0.04, zTruss, { parent: layers.roof, castShadow: false });
    makeBox(0.05, 1.72, 0.05, trussMat, 0, 7.98, zTruss, { parent: layers.roof, castShadow: false });
  }

  // Rear concrete dak (z = -5.50..-3.85, y = 7.10) framed around the Scenario 3 stairwell chimney cutout.
  makeSpanBox(-2.75, -1.4, 6.92, EAVES_Y, -5.5, -3.85, dakMat, { parent: layers.roof, edges: true });
  makeSpanBox(0.5, 2.75, 6.92, EAVES_Y, -5.5, -3.85, dakMat, { parent: layers.roof, edges: true });
  makeSpanBox(-1.4, 0.5, 6.92, EAVES_Y, -5.5, -5.2, dakMat, { parent: layers.roof, edges: true });
  makeSpanBox(-1.4, 0.5, 6.92, EAVES_Y, -4.0, -3.85, dakMat, { parent: layers.roof, edges: true });

  const dakClosedCap = makeSpanBox(-1.4, 0.5, 6.92, EAVES_Y, -5.2, -4.0, dakMat, {
    parent: layers.roof,
    edges: true,
  });

  makeSpanBox(-2.75, 2.75, EAVES_Y, 7.46, -5.5, -5.36, extWallSolidMat, { parent: layers.roof, edges: true });
  makeSpanBox(-2.75, -2.61, EAVES_Y, 7.46, -5.36, -3.85, extWallSolidMat, { parent: layers.roof, edges: true });
  makeSpanBox(2.61, 2.75, EAVES_Y, 7.46, -5.36, -3.85, extWallXrayMat, { parent: layers.roof, edges: true });

  const torenGroup = new THREE.Group();
  torenGroup.position.set(1.85, EAVES_Y, -4.65);
  const torenOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xe26318,
    roughness: 0.42,
    metalness: 0.05,
  });
  const torenLidMat = new THREE.MeshStandardMaterial({
    color: 0x3b281c,
    roughness: 0.6,
  });
  makeBox(1.06, 0.14, 1.06, dakMat, 0, 0.07, 0, { parent: torenGroup });
  const tankBody = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.5, 1.12, 18), torenOrangeMat);
  tankBody.position.y = 0.7;
  tankBody.castShadow = true;
  torenGroup.add(tankBody);
  const tankShoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 0.22, 18), torenOrangeMat);
  tankShoulder.position.y = 1.37;
  tankShoulder.castShadow = true;
  torenGroup.add(tankShoulder);
  const tankLid = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 16), torenLidMat);
  tankLid.position.y = 1.51;
  torenGroup.add(tankLid);
  layers.roof.add(torenGroup);

  const stackChimneyGroup = new THREE.Group();
  stackChimneyGroup.name = 'stack-chimney-group';
  const chimneyCx = -0.45;
  const chimneyCz = -4.6;
  const chW = 1.9;
  const chD = 1.2;

  makeSpanBox(-1.42, 0.52, EAVES_Y, 7.48, -5.22, -5.12, extWallSolidMat, { parent: stackChimneyGroup, edges: true });
  makeSpanBox(-1.42, 0.52, EAVES_Y, 7.48, -4.08, -3.98, extWallSolidMat, { parent: stackChimneyGroup, edges: true });
  makeSpanBox(-1.42, -1.32, EAVES_Y, 7.48, -5.12, -4.08, extWallSolidMat, { parent: stackChimneyGroup, edges: true });
  makeSpanBox(0.42, 0.52, EAVES_Y, 7.48, -5.12, -4.08, extWallSolidMat, { parent: stackChimneyGroup, edges: true });

  const postOffsets = [
    [-chW * 0.47, -chD * 0.45],
    [chW * 0.47, -chD * 0.45],
    [-chW * 0.47, chD * 0.45],
    [chW * 0.47, chD * 0.45],
  ];
  for (const [px, pz] of postOffsets) {
    makeBox(0.07, 0.78, 0.07, darkMetalMat, chimneyCx + px, 7.84, chimneyCz + pz, {
      parent: stackChimneyGroup,
    });
  }

  // Four-sided rain-shielded exhaust louvers between y = 7.56 and 8.12.
  for (let row = 0; row < 4; row++) {
    const ly = 7.6 + row * 0.14;
    const northLouver = new THREE.Mesh(new THREE.BoxGeometry(chW - 0.14, 0.025, 0.1), darkMetalMat);
    northLouver.position.set(chimneyCx, ly, chimneyCz + chD * 0.45);
    northLouver.rotation.x = 0.48;
    stackChimneyGroup.add(northLouver);

    const southLouver = new THREE.Mesh(new THREE.BoxGeometry(chW - 0.14, 0.025, 0.1), darkMetalMat);
    southLouver.position.set(chimneyCx, ly, chimneyCz - chD * 0.45);
    southLouver.rotation.x = -0.48;
    stackChimneyGroup.add(southLouver);

    const eastLouver = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.025, chD - 0.14), darkMetalMat);
    eastLouver.position.set(chimneyCx - chW * 0.47, ly, chimneyCz);
    eastLouver.rotation.z = 0.48;
    stackChimneyGroup.add(eastLouver);

    const westLouver = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.025, chD - 0.14), darkMetalMat);
    westLouver.position.set(chimneyCx + chW * 0.47, ly, chimneyCz);
    westLouver.rotation.z = -0.48;
    stackChimneyGroup.add(westLouver);
  }

  const capEaveMat = new THREE.MeshStandardMaterial({ color: 0x3b3835, roughness: 0.65, metalness: 0.25 });
  const skylightMat = new THREE.MeshStandardMaterial({
    color: 0xb7dff0,
    roughness: 0.18,
    metalness: 0.1,
    transparent: true,
    opacity: 0.58,
  });
  const capFront = new THREE.Mesh(new THREE.BoxGeometry(chW + 0.56, 0.06, 0.92), capEaveMat);
  capFront.position.set(chimneyCx, 8.31, chimneyCz + 0.41);
  capFront.rotation.x = 0.26;
  capFront.castShadow = true;
  addEdges(capFront, structEdgeMat);
  stackChimneyGroup.add(capFront);

  const capRear = new THREE.Mesh(new THREE.BoxGeometry(chW + 0.56, 0.06, 0.92), capEaveMat);
  capRear.position.set(chimneyCx, 8.31, chimneyCz - 0.41);
  capRear.rotation.x = -0.26;
  capRear.castShadow = true;
  addEdges(capRear, structEdgeMat);
  stackChimneyGroup.add(capRear);

  makeBox(chW + 0.58, 0.07, 0.16, capEaveMat, chimneyCx, 8.44, chimneyCz, { parent: stackChimneyGroup });
  makeBox(chW - 0.24, 0.04, 0.72, skylightMat, chimneyCx, 8.2, chimneyCz, {
    parent: stackChimneyGroup,
    castShadow: false,
  });

  stackChimneyGroup.visible = false;
  layers.roof.add(stackChimneyGroup);

  // Scenarios 2 and 4 cool-reflective exterior coat split by floor so hiding Floor 2 clips cleanly.
  const coolCoatFloor1 = new THREE.Group();
  coolCoatFloor1.name = 'cool-coat-floor1';
  const westCoatF1 = new THREE.Mesh(new THREE.PlaneGeometry(5.55, 3.45), coolCoatWestMat);
  westCoatF1.rotation.y = Math.PI * 0.5;
  westCoatF1.position.set(2.775, 1.75, -2.725);
  coolCoatFloor1.add(westCoatF1);

  const southCoatF1 = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 3.45), coolCoatSouthMat);
  southCoatF1.rotation.y = Math.PI;
  southCoatF1.position.set(0, 1.75, -5.525);
  coolCoatFloor1.add(southCoatF1);
  coolCoatFloor1.visible = false;
  layers.floor1.add(coolCoatFloor1);

  const coolCoatFloor2 = new THREE.Group();
  coolCoatFloor2.name = 'cool-coat-floor2';
  const westCoatF2 = new THREE.Mesh(new THREE.PlaneGeometry(6.7, 3.55), coolCoatWestMat);
  westCoatF2.rotation.y = Math.PI * 0.5;
  westCoatF2.position.set(2.775, 5.3, -2.15);
  coolCoatFloor2.add(westCoatF2);

  const southCoatF2 = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 3.55), coolCoatSouthMat);
  southCoatF2.rotation.y = Math.PI;
  southCoatF2.position.set(0, 5.3, -5.525);
  coolCoatFloor2.add(southCoatF2);
  coolCoatFloor2.visible = false;
  layers.floor2.add(coolCoatFloor2);

  const stemMat = new THREE.LineBasicMaterial({ color: 0x7c7366, transparent: true, opacity: 0.65 });

  function addCallout(text, badgePos, anchorPos, accent = 'neutral') {
    const holder = new THREE.Group();
    const entry = createTextSprite(text, { accent, worldHeight: 0.42 });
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

  const bedroomLabel = addCallout(
    'Kamar Depan Lt 2 (Titik Terpanas)',
    [-1.65, 6.22, 2.35],
    [-1.5, 5.1, 1.55],
    'hot'
  );
  const frontRoofLabel = addCallout(
    'Atap Metal (Tanpa Foil)',
    [-1.15, 9.52, 1.35],
    [-1.15, 8.25, 1.35],
    'hot'
  );
  addCallout('Atap Tanah Liat', [-1.15, 9.48, -2.2], [-1.15, 8.25, -2.2], 'neutral');
  addCallout('Drop Ceiling (+6.75m)', [1.45, 7.18, -0.35], [1.25, 6.75, -0.35], 'hot');
  addCallout('Sliding Balkon & Jemuran', [1.45, 5.45, 2.85], [1.25, 4.45, 2.2], 'neutral');
  addCallout('2 Boven Lt 1 (Pintu Tutup)', [0.85, 2.88, 0.72], [0.85, 2.42, 0.12], 'cool');
  addCallout('Tangga Belakang', [-1.25, 4.35, -5.2], [-0.85, 3.6, -4.95], 'neutral');
  addCallout('Dak & Toren', [1.95, 9.15, -4.65], [1.85, 8.55, -4.65], 'neutral');
  addCallout('Lahan Kosong (Barat)', [6.1, 1.05, -0.5], [6.1, 0.05, -0.5], 'hot');
  addCallout('Tetangga 1 Lt (Timur)', [-5.6, 5.55, -0.8], [-5.5, 4.85, -0.8], 'neutral');

  const stackChimneyLabel = addCallout(
    'Cerobong Stack Vent',
    [-0.45, 9.2, -4.65],
    [-0.45, 8.45, -4.6],
    'cool'
  );
  stackChimneyLabel.holder.name = 'label-stack-chimney';
  stackChimneyLabel.holder.visible = false;

  const ceilingFoilLabel = addCallout(
    'Foil Atas Plafon (Lewat Manhole)',
    [-2.1, 7.65, 0.8],
    [-1.2, 6.82, 0.8],
    'cool'
  );
  ceilingFoilLabel.holder.name = 'label-ceiling-foil';
  ceilingFoilLabel.holder.visible = false;

  const rearHoodsLabel = addCallout(
    'Hood Buang Tembok Belakang',
    [-2.3, 8.15, -4.4],
    [-0.85, 7.42, -3.95],
    'cool'
  );
  rearHoodsLabel.holder.name = 'label-rear-hoods';
  rearHoodsLabel.holder.visible = false;

  const sopiSopiLabel = addCallout(
    'Exhaust Sopi-Sopi Attic',
    [0.0, 9.35, -4.2],
    [0.0, 8.18, -3.95],
    'cool'
  );
  sopiSopiLabel.holder.name = 'label-sopi-sopi';
  sopiSopiLabel.holder.visible = false;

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

    groundMat.color.setHex(isDarkTheme ? 0x1a1816 : 0xe7e1d5);
    streetMat.color.setHex(isDarkTheme ? 0x262421 : 0xcfc9be);
    emptyLotMat.color.setHex(isDarkTheme ? 0x25271f : 0xd1d4bf);
    rearYardMat.color.setHex(isDarkTheme ? 0x24221e : 0xdcd6c8);
    extWallSolidMat.color.setHex(isDarkTheme ? 0xd9d2c5 : 0xe8e2d6);
    extWallXrayMat.color.setHex(isDarkTheme ? 0xd9d2c5 : 0xe8e2d6);
    neighborWallMat.color.setHex(isDarkTheme ? 0x3b3732 : 0xd5cec1);
    neighborRoofMat.color.setHex(isDarkTheme ? 0x4c4039 : 0xbda99a);
    stemMat.color.setHex(isDarkTheme ? 0xa89f92 : 0x7c7366);
    siteGridLight.visible = !isDarkTheme;
    siteGridDark.visible = isDarkTheme;

    if (currentScenario === 0) {
      frontMetalRoofMat.emissiveIntensity = 0.24;
      hotspotFloorMat.color.setHex(0xd9683f);
      hotspotFloorMat.emissive.setHex(0xb43809);
      hotspotFloorMat.opacity = 0.34;
      hotspotFloorMat.emissiveIntensity = 0.22;
      hotspotBorderMat.color.setHex(isDarkTheme ? 0xf2723c : 0xb43809);
    } else if (currentScenario === 1) {
      frontMetalRoofMat.emissiveIntensity = 0.18;
      hotspotFloorMat.color.setHex(0xd98a3f);
      hotspotFloorMat.emissive.setHex(0x9a4d00);
      hotspotFloorMat.opacity = 0.26;
      hotspotFloorMat.emissiveIntensity = 0.15;
      hotspotBorderMat.color.setHex(isDarkTheme ? 0xf2b650 : 0x9a4d00);
    } else if (currentScenario === 2) {
      frontMetalRoofMat.emissiveIntensity = 0.06;
      hotspotFloorMat.color.setHex(0x5da9cf);
      hotspotFloorMat.emissive.setHex(0x036094);
      hotspotFloorMat.opacity = 0.12;
      hotspotFloorMat.emissiveIntensity = 0.04;
      hotspotBorderMat.color.setHex(isDarkTheme ? 0x5cb8e6 : 0x036094);
    } else if (currentScenario === 3) {
      frontMetalRoofMat.emissiveIntensity = 0.0;
      hotspotFloorMat.color.setHex(0x5da9cf);
      hotspotFloorMat.emissive.setHex(0x036094);
      hotspotFloorMat.opacity = 0.08;
      hotspotFloorMat.emissiveIntensity = 0.02;
      hotspotBorderMat.color.setHex(isDarkTheme ? 0x5cb8e6 : 0x036094);
    } else if (currentScenario === 4) {
      // Metal roof above remains mildly warm, while ceiling-top foil keeps the bedroom cool below.
      frontMetalRoofMat.emissiveIntensity = 0.12;
      hotspotFloorMat.color.setHex(0x5da9cf);
      hotspotFloorMat.emissive.setHex(0x036094);
      hotspotFloorMat.opacity = 0.14;
      hotspotFloorMat.emissiveIntensity = 0.05;
      hotspotBorderMat.color.setHex(isDarkTheme ? 0x5cb8e6 : 0x036094);
    } else {
      // Ceiling-top foil blocks top radiation, while bedroom air still warms moderately without exhaust.
      frontMetalRoofMat.emissiveIntensity = 0.16;
      hotspotFloorMat.color.setHex(0xd99b4a);
      hotspotFloorMat.emissive.setHex(0x9a4d00);
      hotspotFloorMat.opacity = 0.19;
      hotspotFloorMat.emissiveIntensity = 0.08;
      hotspotBorderMat.color.setHex(isDarkTheme ? 0xf2b650 : 0x9a4d00);
    }

    hotspotFloorMesh.material.needsUpdate = true;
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

  function setTheme(isDark) {
    isDarkTheme = Boolean(isDark);
    syncMaterialAppearance();
    redrawAllSprites();
  }

  function applyScenarioStructure(scenarioIndex) {
    const idx = Math.max(0, Math.min(5, Number(scenarioIndex) || 0));
    currentScenario = idx;

    const isTurbineRoof = idx === 2;
    const isUpgradedRoof = idx === 3;
    const isSafeLeak = idx === 4;
    const isFoilOnly = idx === 5;
    const hasCeilingFoil = isSafeLeak || isFoilOnly;
    const hasCoolCoat = isTurbineRoof || isSafeLeak;

    frontMetalRoofGroup.visible = !isUpgradedRoof;
    frontUpgradedRoofGroup.visible = isUpgradedRoof;
    ceilingFoilGroup.visible = hasCeilingFoil;
    rearWallExhaustGroup.visible = isSafeLeak;
    foilGroup.visible = isTurbineRoof;
    coolCoatFloor1.visible = hasCoolCoat;
    coolCoatFloor2.visible = hasCoolCoat;
    scenario1Markers.visible = idx === 1;

    dakClosedCap.visible = !isUpgradedRoof;
    ceilingHatchClosed.visible = !isUpgradedRoof;
    stackChimneyGroup.visible = isUpgradedRoof;
    stackChimneyLabel.holder.visible = isUpgradedRoof;
    ceilingFoilLabel.holder.visible = hasCeilingFoil;
    rearHoodsLabel.holder.visible = isSafeLeak;
    sopiSopiLabel.holder.visible = isSafeLeak;

    // Open Kamar Depan window wide and shift drying rack aside in airflow-active scenarios (Lv 1-4).
    const hasActiveFlow = idx >= 1 && idx <= 4;
    bedroomWindowPivot.rotation.y = hasActiveFlow ? 1.08 : 0.12;
    bedroomLeafGlass.material = hasActiveFlow ? glassActiveMat : glassMat;

    for (const pane of transomHighlightMeshes) {
      pane.material = hasActiveFlow ? glassActiveMat : glassMat;
    }

    if (!hasActiveFlow) {
      dryingRackGroup.position.set(1.2, FLOOR2_Y, 2.35);
      dryingRackGroup.rotation.y = 0;
    } else {
      dryingRackGroup.position.set(0.18, FLOOR2_Y, 2.09);
      dryingRackGroup.rotation.y = Math.PI * 0.5;
    }

    if (isTurbineRoof) {
      frontRoofLabel.entry.text = 'Atap Metal + Foil + Turbin';
      frontRoofLabel.entry.accent = 'cool';
    } else if (isUpgradedRoof) {
      frontRoofLabel.entry.text = 'Atap Tanah Liat / UPVC';
      frontRoofLabel.entry.accent = 'cool';
    } else if (isSafeLeak || isFoilOnly) {
      frontRoofLabel.entry.text = 'Atap Metal Utuh (0 Lubang)';
      frontRoofLabel.entry.accent = 'cool';
    } else {
      frontRoofLabel.entry.text = 'Atap Metal (Tanpa Foil)';
      frontRoofLabel.entry.accent = 'hot';
    }
    frontRoofLabel.entry.draw(isDarkTheme);

    if (isFoilOnly) {
      bedroomLabel.entry.accent = 'neutral';
    } else {
      bedroomLabel.entry.accent = idx >= 2 ? 'cool' : 'hot';
    }
    bedroomLabel.entry.draw(isDarkTheme);

    syncMaterialAppearance();
  }

  const roomAnchors = {
    bedroomFrontLt2: new THREE.Vector3(-1.5, 4.95, 1.15),
    bedroomFrontWindow: new THREE.Vector3(-1.14, 5.15, 3.05),
    bedroomFrontDoor: new THREE.Vector3(-0.25, 4.55, -0.1),
    bedroomRearLt2: new THREE.Vector3(-1.5, 4.95, -2.6),
    familyRoomLt2: new THREE.Vector3(1.25, 4.95, -0.9),
    ceilingPocket: new THREE.Vector3(1.25, 6.4, 0.25),
    slidingDoorOpen: new THREE.Vector3(1.25, 4.85, 1.2),
    balcony: new THREE.Vector3(1.25, 4.65, 2.15),
    clothesRack: new THREE.Vector3(1.2, 4.25, 2.35),
    stairwellShaft: new THREE.Vector3(-0.5, 3.6, -4.95),
    stackChimney: new THREE.Vector3(-0.45, 7.95, -4.6),
    atticFront: new THREE.Vector3(-0.8, 7.65, 1.25),
    atticRear: new THREE.Vector3(-0.8, 7.65, -2.15),
    ceilingFoil: new THREE.Vector3(-1.2, 6.82, 0.8),
    manholeAccess: new THREE.Vector3(1.1, 6.77, -1.6),
    rearWallHood1: new THREE.Vector3(-1.25, 7.42, -3.92),
    rearWallHood2: new THREE.Vector3(-0.25, 7.42, -3.92),
    sopiSopiExhaust: new THREE.Vector3(0.0, 8.15, -3.92),
    rearDak: new THREE.Vector3(1.85, 7.75, -4.65),
    transomsLt1: new THREE.Vector3(0.85, 2.4, 0.15),
    livingDiningLt1: new THREE.Vector3(1.25, 1.65, -1.7),
    kitchenLt1: new THREE.Vector3(-0.85, 1.65, -4.1),
    studyLt1: new THREE.Vector3(-1.5, 1.65, 1.85),
    carport: new THREE.Vector3(1.25, 1.5, 2.65),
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
    setTheme,
    getRoomAnchors,
  };
}
