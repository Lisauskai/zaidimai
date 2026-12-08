// ==================== THREE.JS PBR MEDŽIAGOS, STERN TEKSTŪROS, PNG/WEBP KROVIKLIS IR PMREM APLINKA ====================
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { paintPlayfieldArt } from './art.js?v=20261208a';

const _playfieldMatCache = new Map();
const _cabinetMatCache = new Map();
const _bumperTexCache = new Map();
const _apronTexCache = new Map();
const _backboardTexCache = new Map();

const RASTER_PLAYFIELD_TABLES = new Set(['station', 'workshop', 'volcano']);

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function rRect(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x + rad, y + h);
  ctx.arcTo(x, y + h, x, y + h - rad, rad);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.closePath();
}

function configureTexture(canvas, isColor = true, anisotropy = 8) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function resolveAssetUrl(relPath) {
  try {
    return new URL(relPath, import.meta.url).href;
  } catch (e) {
    return relPath;
  }
}

/**
 * Automatiškai bando užkrauti aukštos raiškos rastrinę playfield tekstūrą
 * (`./assets/playfield_${tableId}.webp` arba `.png`) ir pritaiko ją 3D lentai be jokio kodo keitimo.
 */
function attachRasterPlayfieldLoader(mat, tableId, maxAniso) {
  if (!RASTER_PLAYFIELD_TABLES.has(tableId) || typeof Image === 'undefined') return;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  let triedPng = false;

  img.onload = () => {
    if (!img.naturalWidth || !img.naturalHeight) return;
    const prevMap = mat.map;
    const tex = new THREE.Texture(img);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    tex.needsUpdate = true;
    mat.map = tex;
    mat.needsUpdate = true;
    if (prevMap && prevMap !== tex && typeof prevMap.dispose === 'function') {
      prevMap.dispose();
    }
  };

  img.onerror = () => {
    if (!triedPng) {
      triedPng = true;
      img.src = resolveAssetUrl(`../assets/playfield_${tableId}.png`);
    }
  };

  img.src = resolveAssetUrl(`../assets/playfield_${tableId}.webp`);
}

/**
 * Sukuria realistišką HDR aplinkos atspindžių žemėlapį tik chromuotiems paviršiams ir kamuoliukui.
 */
export function createEnvironmentMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new RoomEnvironment();
  const rt = pmrem.fromScene(envScene, 0.04);
  envScene.dispose();
  pmrem.dispose();
  return rt.texture;
}

/**
 * Bendros vieną kartą sukuriamos PBR medžiagos visam 3D varikliui.
 * Veidrodinis chromas paliktas TIK plieniniam kamuoliukui, rampų vielos bėgiams ir metaliniams stulpeliams.
 */
export function createSharedMaterials() {
  return {
    chrome: new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      metalness: 1.0,
      roughness: 0.08,
      envMapIntensity: 1.3
    }),
    wireformChrome: new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      metalness: 1.0,
      roughness: 0.1,
      envMapIntensity: 1.3
    }),
    aluminumTrim: new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.85,
      roughness: 0.22,
      envMapIntensity: 0.85
    }),
    gold: new THREE.MeshStandardMaterial({
      color: 0xeab308,
      metalness: 0.88,
      roughness: 0.22,
      envMapIntensity: 0.65
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xc27803,
      metalness: 0.82,
      roughness: 0.28,
      envMapIntensity: 0.55
    }),
    copper: new THREE.MeshStandardMaterial({
      color: 0xb45309,
      metalness: 0.8,
      roughness: 0.3,
      envMapIntensity: 0.5
    }),
    gunmetal: new THREE.MeshStandardMaterial({
      color: 0x161b26,
      metalness: 0.72,
      roughness: 0.42,
      envMapIntensity: 0.35
    }),
    rubberBlack: new THREE.MeshStandardMaterial({
      color: 0x0a0d14,
      metalness: 0.0,
      roughness: 0.85,
      envMapIntensity: 0.08
    }),
    rubberRed: new THREE.MeshStandardMaterial({
      color: 0x8b1122,
      metalness: 0.0,
      roughness: 0.78,
      envMapIntensity: 0.1
    }),
    darkWood: new THREE.MeshStandardMaterial({
      color: 0x3b2212,
      metalness: 0.0,
      roughness: 0.68,
      envMapIntensity: 0.12
    }),
    acrylicClear: new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8,
      transparent: true,
      opacity: 0.18,
      roughness: 0.2,
      metalness: 0.05,
      clearcoat: 0.0,
      envMapIntensity: 0.2,
      depthWrite: false
    }),
    ballSkins: {
      chrome: new THREE.MeshStandardMaterial({
        color: 0xf1f5f9,
        metalness: 1.0,
        roughness: 0.08,
        envMapIntensity: 1.3
      }),
      gold: new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        metalness: 0.96,
        roughness: 0.1,
        emissive: 0x713f12,
        emissiveIntensity: 0.18,
        envMapIntensity: 1.25
      }),
      crystal: new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        metalness: 0.45,
        roughness: 0.08,
        clearcoat: 0.5,
        emissive: 0x0369a1,
        emissiveIntensity: 0.4,
        envMapIntensity: 1.2
      }),
      neon_steel: new THREE.MeshStandardMaterial({
        color: 0xd946ef,
        metalness: 0.9,
        roughness: 0.12,
        emissive: 0x701a75,
        emissiveIntensity: 0.45,
        envMapIntensity: 1.2
      })
    },
    powerSkins: {
      fire: new THREE.MeshStandardMaterial({
        color: 0xfb923c,
        metalness: 0.45,
        roughness: 0.22,
        emissive: 0xea580c,
        emissiveIntensity: 1.55
      }),
      magnet: new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        metalness: 0.85,
        roughness: 0.14,
        emissive: 0x0284c7,
        emissiveIntensity: 1.55
      }),
      lightning: new THREE.MeshStandardMaterial({
        color: 0xfde047,
        metalness: 0.65,
        roughness: 0.14,
        emissive: 0xeab308,
        emissiveIntensity: 1.65
      }),
      shield: new THREE.MeshStandardMaterial({
        color: 0x6ee7b7,
        metalness: 0.7,
        roughness: 0.18,
        emissive: 0x059669,
        emissiveIntensity: 1.55
      }),
      rainbow_multiball: new THREE.MeshStandardMaterial({
        color: 0xf5d0fe,
        metalness: 0.75,
        roughness: 0.12,
        emissive: 0xd946ef,
        emissiveIntensity: 1.7
      })
    }
  };
}

function buildFallbackPhysicsMock(tableId, width, height) {
  const laneRight = width - 24;
  const laneLeft = laneRight - 56;
  return {
    width,
    height,
    hasPlunger: height >= 1500,
    playCenterX: (24 + laneLeft) * 0.5,
    plunger: {
      x: laneLeft + 28,
      laneLeft,
      laneRight,
      laneTop: 180
    },
    table: {
      id: tableId,
      theme: {}
    }
  };
}

/**
 * Grąžina pusiau matinę stalo lentos medžiagą (roughness: 0.72, metalness: 0.0, clearcoat: 0.0, envMapIntensity: 0.12).
 * Pirmiausia bando užkrauti `./assets/playfield_${tableId}.webp` arba `.png`, o neradus naudoja didelio kontrasto `art.js` foną.
 */
export function createPlayfieldMaterial(tableId = 'station', width = 800, height = 2200, renderer = null, physics = null) {
  const key = `${tableId}_${width}_${height}`;
  if (_playfieldMatCache.has(key)) return _playfieldMatCache.get(key);

  const maxAniso = renderer?.capabilities?.getMaxAnisotropy
    ? Math.max(1, renderer.capabilities.getMaxAnisotropy())
    : 8;

  const texW = 768;
  const texH = Math.min(2048, Math.max(512, Math.round(texW * (height / Math.max(200, width)))));
  const albedo = createCanvas(texW, texH);
  const aCtx = albedo.getContext('2d');
  const sx = texW / width;
  const sy = texH / height;

  aCtx.save();
  aCtx.scale(sx, sy);
  paintPlayfieldArt(aCtx, physics || buildFallbackPhysicsMock(tableId, width, height), { for3D: true });
  aCtx.restore();

  const map = configureTexture(albedo, true, maxAniso);
  const mat = new THREE.MeshPhysicalMaterial({
    map,
    roughness: 0.72,
    metalness: 0.0,
    clearcoat: 0.0,
    envMapIntensity: 0.12
  });

  attachRasterPlayfieldLoader(mat, tableId, maxAniso);

  _playfieldMatCache.set(key, mat);
  return mat;
}

/**
 * Grąžina sodriai juodą matinio „Stern“ stiliaus korpuso (Cabinet) medžiagą (#0d1017, roughness: 0.65).
 */
export function createCabinetMaterial(tableId = 'station') {
  const key = `stern_cab_${tableId}`;
  if (_cabinetMatCache.has(key)) return _cabinetMatCache.get(key);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x0d1017,
    roughness: 0.65,
    metalness: 0.12,
    envMapIntensity: 0.2
  });
  _cabinetMatCache.set(key, mat);
  return mat;
}

/**
 * Sukuria sodraus emalio Pop-Bamperio viršaus tekstūrą su juodu kontūru ir žvaigždės emblema (be balto išdegimo).
 */
export function createBumperCapTexture(colorHexStr = '#ef4444', label = '150') {
  const key = `${colorHexStr}_${label}`;
  if (_bumperTexCache.has(key)) return _bumperTexCache.get(key);

  const size = 256;
  const c = createCanvas(size, size);
  const ctx = c.getContext('2d');
  const cx = size * 0.5;
  const cy = size * 0.5;

  // Sodrus emalio fonas
  const bg = ctx.createRadialGradient(cx, cy - 18, 12, cx, cy, size * 0.5);
  bg.addColorStop(0, colorHexStr);
  bg.addColorStop(0.78, colorHexStr);
  bg.addColorStop(1, '#090b10');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Tamsus išorinis rėmas
  ctx.strokeStyle = '#05070b';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.44, 0, Math.PI * 2);
  ctx.stroke();

  // Kontrastingas juodas žvaigždės raštas
  ctx.fillStyle = '#05070b';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? size * 0.34 : size * 0.17;
    const a = (i * Math.PI) / 5 - Math.PI * 0.5;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  // Vidinis auksinis/kontrastinis žiedas + taškų skaičius
  ctx.fillStyle = colorHexStr;
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.145, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.font = '900 34px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#05070b';
  ctx.strokeText(String(label || '150'), cx, cy + 2);
  ctx.fillStyle = '#fde047';
  ctx.fillText(String(label || '150'), cx, cy + 2);

  const tex = configureTexture(c, true, 8);
  _bumperTexCache.set(key, tex);
  return tex;
}

/**
 * Sukuria apatinio Stern skydo (Apron) kairiosios arba dešiniosios instrukcijų / stalo kortelės tekstūrą.
 */
export function createApronCardTexture(side = 'left', tableName = 'PINBALL', badge = '3 AUKŠTAI', primaryHex = '#38bdf8', secondaryHex = '#fbbf24') {
  const key = `${side}_${tableName}_${primaryHex}_${secondaryHex}`;
  if (_apronTexCache.has(key)) return _apronTexCache.get(key);

  const w = 512;
  const h = 256;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  const borderCol = side === 'left' ? primaryHex : secondaryHex;

  ctx.fillStyle = '#070a12';
  ctx.fillRect(0, 0, w, h);

  // Išorinis tamsus ir vidinis ryškus rėmelis
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 8;
  rRect(ctx, 14, 14, w - 28, h - 28, 18);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 2;
  rRect(ctx, 26, 26, w - 52, h - 52, 12);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (side === 'left') {
    ctx.fillStyle = primaryHex;
    ctx.font = '800 26px Fredoka, Outfit, sans-serif';
    ctx.fillText('BOSAS.EU • VALDYMAS', w * 0.5, 62);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 21px Outfit, sans-serif';
    ctx.fillText('◀ / A  KAIRĖ  •  ▶ / D  DEŠINĖ', w * 0.5, 118);
    ctx.fillText('SPACE / ↓  SPYRUOKLĖ', w * 0.5, 158);

    ctx.fillStyle = '#fde047';
    ctx.font = '800 18px Outfit, sans-serif';
    ctx.fillText('↑ / SHIFT • STUMTELĖTI STALĄ', w * 0.5, 204);
  } else {
    ctx.fillStyle = secondaryHex;
    ctx.font = '800 22px Outfit, sans-serif';
    ctx.fillText(String(badge || 'ARCADE PINBALL').slice(0, 32), w * 0.5, 64);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 32px Fredoka, Outfit, sans-serif';
    ctx.fillText(String(tableName || 'PINBOLAS').toUpperCase().slice(0, 24), w * 0.5, 128);

    ctx.fillStyle = primaryHex;
    ctx.font = '800 19px Outfit, sans-serif';
    ctx.fillText('WIZARD MODE • QUIZ POWERS', w * 0.5, 194);
  }

  const tex = configureTexture(c, true, 8);
  _apronTexCache.set(key, tex);
  return tex;
}

/**
 * Sukuria viršutinės korpuso sienelės (Backboard) apšviestą teminį mini-paveikslą.
 */
export function createBackboardTexture(tableId = 'station', tableName = 'KOSMINĖ STOTIS', primaryHex = '#38bdf8', secondaryHex = '#fbbf24') {
  const key = `${tableId}_${tableName}_${primaryHex}`;
  if (_backboardTexCache.has(key)) return _backboardTexCache.get(key);

  const w = 1024;
  const h = 256;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');

  // Sodrus teminis fonas
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  if (tableId === 'workshop' || tableId === 'gear_vault' || tableId === 'train_tunnel') {
    bg.addColorStop(0, '#2a160a');
    bg.addColorStop(0.55, '#4a2e19');
    bg.addColorStop(1, '#140b05');
  } else if (tableId === 'volcano' || tableId === 'lava_minecarts' || tableId === 'coral_cave') {
    bg.addColorStop(0, '#1f0b07');
    bg.addColorStop(0.55, '#5c1d0c');
    bg.addColorStop(1, '#0c0504');
  } else {
    bg.addColorStop(0, '#071128');
    bg.addColorStop(0.55, '#11224d');
    bg.addColorStop(1, '#040710');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Teminiai siluetai kairėje ir dešinėje
  ctx.save();
  if (tableId === 'workshop' || tableId === 'gear_vault' || tableId === 'train_tunnel') {
    for (const [gx, gy, gr] of [[135, 138, 62], [228, 172, 42], [888, 138, 62], [795, 172, 42]]) {
      ctx.fillStyle = '#92400e';
      ctx.strokeStyle = '#05070b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let i = 0; i < 24; i++) {
        const r = i % 2 === 0 ? gr : gr * 0.8;
        const a = (i / 24) * Math.PI * 2;
        const px = gx + Math.cos(a) * r;
        const py = gy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#070a12';
      ctx.beginPath();
      ctx.arc(gx, gy, gr * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (tableId === 'volcano' || tableId === 'lava_minecarts' || tableId === 'coral_cave') {
    // Ugnikalnio kalnų siluetas + lavos švytėjimas
    const glow = ctx.createRadialGradient(w * 0.5, 195, 10, w * 0.5, 195, 280);
    glow.addColorStop(0, 'rgba(249, 115, 22, 0.72)');
    glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#140906';
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(40, h);
    ctx.lineTo(185, 88);
    ctx.lineTo(295, 175);
    ctx.lineTo(w - 295, 175);
    ctx.lineTo(w - 185, 88);
    ctx.lineTo(w - 40, h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Kosminės planetos ir žvaigždės
    for (const [px, py, pr, col] of [[148, 132, 56, '#0284c7'], [876, 134, 48, '#7c3aed']]) {
      const pg = ctx.createRadialGradient(px - 16, py - 16, 6, px, py, pr);
      pg.addColorStop(0, '#38bdf8');
      pg.addColorStop(0.65, col);
      pg.addColorStop(1, '#040814');
      ctx.fillStyle = pg;
      ctx.strokeStyle = '#05070b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();

  // Tamsus Stern stiliaus rėmas
  ctx.strokeStyle = '#05070b';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, w - 14, h - 14);
  ctx.strokeStyle = primaryHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  // Centrinė vardinė plokštelė
  ctx.fillStyle = 'rgba(5, 7, 12, 0.84)';
  rRect(ctx, 250, 54, 524, 148, 18);
  ctx.fill();
  ctx.strokeStyle = secondaryHex;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 44px Fredoka, Outfit, sans-serif';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#020408';
  const title = String(tableName || 'BOSAS PINBALL').toUpperCase().slice(0, 24);
  ctx.strokeText(title, w * 0.5, 114);
  ctx.fillStyle = '#fde047';
  ctx.fillText(title, w * 0.5, 114);

  ctx.font = '800 20px Outfit, sans-serif';
  ctx.fillStyle = primaryHex;
  ctx.fillText('BOSAS.EU • STERN ARCADE EDITION', w * 0.5, 166);

  const tex = configureTexture(c, true, 8);
  _backboardTexCache.set(key, tex);
  return tex;
}
