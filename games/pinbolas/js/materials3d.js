// ==================== THREE.JS PBR MEDŽIAGOS, PROCEDŪRINĖS TEKSTŪROS IR PMREM APLINKA ====================
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const _playfieldMatCache = new Map();
const _cabinetMatCache = new Map();

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function makePrng(seed = 20261208) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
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

function drawBacklitInsert(ctx, text, x, y, w, h, bgCol, textCol, strokeCol) {
  ctx.save();
  ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
  rRect(ctx, x - w * 0.5 - 3, y - h * 0.5 - 3, w + 6, h + 6, 8);
  ctx.fill();

  const g = ctx.createRadialGradient(x, y, 2, x, y, w * 0.65);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.28, bgCol);
  g.addColorStop(1, strokeCol || '#0f172a');
  ctx.fillStyle = g;
  ctx.strokeStyle = strokeCol || '#fde047';
  ctx.lineWidth = 2;
  rRect(ctx, x - w * 0.5, y - h * 0.5, w, h, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = textCol || '#020617';
  ctx.font = '800 13px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  ctx.restore();
}

function configureTexture(canvas, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Sukuria realistišką HDR aplinkos atspindžių žemėlapį chromui, metalui ir stiklui.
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
 */
export function createSharedMaterials() {
  return {
    chrome: new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      metalness: 1.0,
      roughness: 0.05,
      envMapIntensity: 1.45
    }),
    gold: new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      metalness: 0.96,
      roughness: 0.12,
      envMapIntensity: 1.35
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.88,
      roughness: 0.22,
      envMapIntensity: 1.2
    }),
    copper: new THREE.MeshStandardMaterial({
      color: 0xc2410c,
      metalness: 0.85,
      roughness: 0.26,
      envMapIntensity: 1.15
    }),
    gunmetal: new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.82,
      roughness: 0.34,
      envMapIntensity: 1.0
    }),
    darkWood: new THREE.MeshStandardMaterial({
      color: 0x3f2112,
      metalness: 0.05,
      roughness: 0.55
    }),
    acrylicClear: new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.28,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      depthWrite: false
    }),
    ballSkins: {
      chrome: new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        metalness: 1.0,
        roughness: 0.05,
        envMapIntensity: 1.55
      }),
      gold: new THREE.MeshStandardMaterial({
        color: 0xfde047,
        metalness: 1.0,
        roughness: 0.08,
        emissive: 0x713f12,
        emissiveIntensity: 0.2,
        envMapIntensity: 1.5
      }),
      crystal: new THREE.MeshPhysicalMaterial({
        color: 0x7dd3fc,
        metalness: 0.35,
        roughness: 0.05,
        clearcoat: 1.0,
        emissive: 0x0369a1,
        emissiveIntensity: 0.45,
        envMapIntensity: 1.6
      }),
      neon_steel: new THREE.MeshStandardMaterial({
        color: 0xe879f9,
        metalness: 0.92,
        roughness: 0.1,
        emissive: 0x701a75,
        emissiveIntensity: 0.55,
        envMapIntensity: 1.45
      })
    },
    powerSkins: {
      fire: new THREE.MeshStandardMaterial({
        color: 0xfdba74,
        metalness: 0.45,
        roughness: 0.2,
        emissive: 0xf97316,
        emissiveIntensity: 1.55
      }),
      magnet: new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        metalness: 0.85,
        roughness: 0.12,
        emissive: 0x0284c7,
        emissiveIntensity: 1.25
      }),
      lightning: new THREE.MeshStandardMaterial({
        color: 0xfef9c3,
        metalness: 0.65,
        roughness: 0.12,
        emissive: 0xfacc15,
        emissiveIntensity: 1.65
      }),
      shield: new THREE.MeshStandardMaterial({
        color: 0xa7f3d0,
        metalness: 0.7,
        roughness: 0.15,
        emissive: 0x10b981,
        emissiveIntensity: 1.3
      }),
      rainbow_multiball: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0.75,
        roughness: 0.1,
        emissive: 0xe879f9,
        emissiveIntensity: 1.5
      })
    }
  };
}

function paintStationMaps(aCtx, bCtx, rCtx, w, h) {
  const rng = makePrng(101);
  const cx = (w - 56) * 0.5;
  // Kosminio metalo plokštės ir ūkana
  const bg = aCtx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0f172a');
  bg.addColorStop(0.45, '#172554');
  bg.addColorStop(1, '#090d1f');
  aCtx.fillStyle = bg;
  aCtx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);
  rCtx.fillStyle = '#585858';
  rCtx.fillRect(0, 0, w, h);

  // Anizotropinės metalo siūlės ir plokštės
  aCtx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
  aCtx.lineWidth = 2;
  bCtx.strokeStyle = '#383838';
  bCtx.lineWidth = 3;
  rCtx.strokeStyle = '#9a9a9a';
  rCtx.lineWidth = 3;
  for (let y = 120; y < h - 80; y += 160) {
    aCtx.strokeRect(36, y, w - 116, 148);
    bCtx.strokeRect(36, y, w - 116, 148);
    rCtx.strokeRect(36, y, w - 116, 148);
  }

  // Galaktikos ūkana centre + žvaigždės
  const neb = aCtx.createRadialGradient(cx, h * 0.45, 30, cx, h * 0.45, 320);
  neb.addColorStop(0, 'rgba(56, 189, 248, 0.36)');
  neb.addColorStop(0.5, 'rgba(139, 92, 246, 0.24)');
  neb.addColorStop(1, 'rgba(15, 23, 42, 0)');
  aCtx.fillStyle = neb;
  aCtx.fillRect(24, h * 0.24, w - 104, h * 0.46);

  for (let i = 0; i < 160; i++) {
    aCtx.fillStyle = i % 5 === 0 ? '#7dd3fc' : i % 8 === 0 ? '#f472b6' : '#ffffff';
    aCtx.globalAlpha = 0.25 + rng() * 0.7;
    aCtx.beginPath();
    aCtx.arc(40 + rng() * (w - 130), 60 + rng() * (h - 220), 0.9 + rng() * 1.8, 0, Math.PI * 2);
    aCtx.fill();
  }
  aCtx.globalAlpha = 1;

  // Švarūs šviečiantys stiklinių įdėklų užrašai laisvose vietose (jokio dubliavimo!)
  drawBacklitInsert(aCtx, 'HYPER LOCK', cx - 205, h * 0.52, 114, 28, '#38bdf8', '#020617', '#7dd3fc');
  drawBacklitInsert(aCtx, 'SUPERNOVA', cx, h * 0.73, 128, 30, '#f472b6', '#ffffff', '#fbcfe8');
  drawBacklitInsert(aCtx, 'WARP RAMP', cx + 195, h * 0.58, 112, 28, '#34d399', '#020617', '#a7f3d0');
}

function paintWorkshopMaps(aCtx, bCtx, rCtx, w, h) {
  const rng = makePrng(202);
  // Šiltas medaus/ąžuolo parketo lentų fonas
  const plankCount = 9;
  const pw = w / plankCount;
  const tones = ['#c8873a', '#b8762e', '#d19244', '#bf7c33'];
  for (let i = 0; i < plankCount; i++) {
    const x = i * pw;
    aCtx.fillStyle = tones[i % tones.length];
    aCtx.fillRect(x, 0, pw + 1, h);
    bCtx.fillStyle = '#888888';
    bCtx.fillRect(x, 0, pw + 1, h);
    rCtx.fillStyle = i % 2 === 0 ? '#323232' : '#3d3d3d';
    rCtx.fillRect(x, 0, pw + 1, h);

    // Medienos rievės
    aCtx.strokeStyle = 'rgba(105, 56, 12, 0.25)';
    bCtx.strokeStyle = '#6e6e6e';
    for (let g = 0; g < 18; g++) {
      const gx = x + rng() * pw;
      aCtx.lineWidth = 1 + rng() * 1.8;
      aCtx.beginPath();
      aCtx.moveTo(gx, 0);
      aCtx.bezierCurveTo(gx + (rng() - 0.5) * 14, h * 0.33, gx + (rng() - 0.5) * 14, h * 0.66, gx, h);
      aCtx.stroke();
      bCtx.lineWidth = 1.2;
      bCtx.beginPath();
      bCtx.moveTo(gx, 0);
      bCtx.lineTo(gx, h);
      bCtx.stroke();
    }

    // Lentos sandūra
    aCtx.fillStyle = 'rgba(69, 26, 3, 0.5)';
    aCtx.fillRect(x, 0, 2, h);
    bCtx.fillStyle = '#383838';
    bCtx.fillRect(x, 0, 3, h);
  }

  // Žalia brėžinio plokštė centre po stiklu
  aCtx.save();
  aCtx.fillStyle = 'rgba(6, 78, 59, 0.88)';
  aCtx.strokeStyle = '#fbbf24';
  aCtx.lineWidth = 3;
  rRect(aCtx, 130, 845, 484, 370, 20);
  aCtx.fill();
  aCtx.stroke();
  aCtx.strokeStyle = 'rgba(167, 243, 208, 0.16)';
  aCtx.lineWidth = 1;
  for (let gx = 150; gx < 600; gx += 32) {
    aCtx.beginPath();
    aCtx.moveTo(gx, 860);
    aCtx.lineTo(gx, 1200);
    aCtx.stroke();
  }
  aCtx.restore();

  // Švarūs emaliuoti įdėklai (jokių SEIFAS/SEIFO LIUKAS dubliavimų!)
  drawBacklitInsert(aCtx, 'TESLA CHARGE', 372, 1495, 132, 30, '#38bdf8', '#020617', '#bae6fd');
  drawBacklitInsert(aCtx, 'DIRBTUVĖS', 372, 1790, 128, 30, '#fbbf24', '#451a03', '#fef08a');
}

function paintVolcanoMaps(aCtx, bCtx, rCtx, w, h) {
  const cx = (w - 56) * 0.5;
  const rockBottom = Math.round(h * 0.37);
  const lagBottom = Math.round(h * 0.76);

  // Viršus: tamsios uolos ir lavos gyslos
  const topG = aCtx.createLinearGradient(0, 0, 0, rockBottom);
  topG.addColorStop(0, '#1f1210');
  topG.addColorStop(1, '#3b1d14');
  aCtx.fillStyle = topG;
  aCtx.fillRect(0, 0, w, rockBottom);

  // Vidurys: ryški turkio lagūna
  const lagG = aCtx.createLinearGradient(0, rockBottom, 0, lagBottom);
  lagG.addColorStop(0, '#0284c7');
  lagG.addColorStop(0.5, '#06b6d4');
  lagG.addColorStop(1, '#2dd4bf');
  aCtx.fillStyle = lagG;
  aCtx.fillRect(0, rockBottom, w, lagBottom - rockBottom);

  // Apačia: šiltas auksinis smėlio paplūdimys
  const sandG = aCtx.createLinearGradient(0, lagBottom, 0, h);
  sandG.addColorStop(0, '#fde68a');
  sandG.addColorStop(0.45, '#f59e0b');
  sandG.addColorStop(1, '#b45309');
  aCtx.fillStyle = sandG;
  aCtx.fillRect(0, lagBottom, w, h - lagBottom);

  // Lavos gyslos viršuje aplink Kraterį
  aCtx.strokeStyle = '#f97316';
  aCtx.lineWidth = 6;
  aCtx.beginPath();
  aCtx.moveTo(120, 175);
  aCtx.quadraticCurveTo(cx - 120, 260, cx, 265);
  aCtx.quadraticCurveTo(cx + 120, 275, w - 160, 185);
  aCtx.stroke();

  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, w, rockBottom);
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, rockBottom, w, lagBottom - rockBottom);
  bCtx.fillStyle = '#989898';
  bCtx.fillRect(0, lagBottom, w, h - lagBottom);

  rCtx.fillStyle = '#888888';
  rCtx.fillRect(0, 0, w, rockBottom);
  rCtx.fillStyle = '#202020'; // Lagūna labai blizgi
  rCtx.fillRect(0, rockBottom, w, lagBottom - rockBottom);
  rCtx.fillStyle = '#b0b0b0';
  rCtx.fillRect(0, lagBottom, w, h - lagBottom);

  // Švarūs įdėklai (jokių URVAS / CORAL CAVE dubliavimų!)
  drawBacklitInsert(aCtx, 'TIKI LOBIS', cx, h * 0.78, 118, 28, '#10b981', '#022c22', '#a7f3d0');
  drawBacklitInsert(aCtx, 'LAVA RUSH', cx, rockBottom + 36, 118, 28, '#f97316', '#ffffff', '#fde047');
}

function paintSecretRoomMaps(id, aCtx, bCtx, rCtx, w, h) {
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);
  rCtx.fillStyle = id === 'coral_cave' ? '#242424' : '#555555';
  rCtx.fillRect(0, 0, w, h);

  if (id === 'zero_g_reactor') {
    const g = aCtx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, 480);
    g.addColorStop(0, '#0c4a6e');
    g.addColorStop(1, '#040a1a');
    aCtx.fillStyle = g;
    aCtx.fillRect(0, 0, w, h);
    aCtx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    aCtx.lineWidth = 2;
    aCtx.beginPath();
    aCtx.arc(w * 0.5, h * 0.5, 175, 0, Math.PI * 2);
    aCtx.stroke();
  } else if (id === 'asteroid_shooter') {
    const g = aCtx.createRadialGradient(w * 0.5, 300, 30, w * 0.5, 450, 560);
    g.addColorStop(0, '#1e3a8a');
    g.addColorStop(0.55, '#1e1b4b');
    g.addColorStop(1, '#050716');
    aCtx.fillStyle = g;
    aCtx.fillRect(0, 0, w, h);
    aCtx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
    aCtx.lineWidth = 1.5;
    for (let y = 120; y <= 760; y += 90) {
      aCtx.beginPath();
      aCtx.moveTo(40, y);
      aCtx.lineTo(w - 40, y);
      aCtx.stroke();
    }
  } else if (id === 'gear_vault') {
    paintWorkshopMaps(aCtx, bCtx, rCtx, w, h);
  } else if (id === 'train_tunnel') {
    const g = aCtx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#2c1810');
    g.addColorStop(1, '#120b09');
    aCtx.fillStyle = g;
    aCtx.fillRect(0, 0, w, h);
    aCtx.strokeStyle = 'rgba(245, 158, 11, 0.22)';
    aCtx.lineWidth = 3;
    for (let r = 180; r <= 440; r += 85) {
      aCtx.beginPath();
      aCtx.arc(w * 0.5, 290, r, Math.PI, 0);
      aCtx.stroke();
    }
  } else if (id === 'coral_cave') {
    const g = aCtx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#042f2e');
    g.addColorStop(0.5, '#075985');
    g.addColorStop(1, '#041424');
    aCtx.fillStyle = g;
    aCtx.fillRect(0, 0, w, h);
  } else {
    // lava_minecarts
    const g = aCtx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#240b08');
    g.addColorStop(0.72, '#1c0b08');
    g.addColorStop(1, '#9a3412');
    aCtx.fillStyle = g;
    aCtx.fillRect(0, 0, w, h);
  }
}

/**
 * Grąžina procedūriškai sugeneruotą stalo lentos PBR medžiagą (cached).
 */
export function createPlayfieldMaterial(tableId = 'station', width = 800, height = 2200) {
  const key = `${tableId}_${width}_${height}`;
  if (_playfieldMatCache.has(key)) return _playfieldMatCache.get(key);

  const texW = 512;
  const texH = height >= 1500 ? 1408 : 672;
  const albedo = createCanvas(texW, texH);
  const bump = createCanvas(texW, texH);
  const rough = createCanvas(texW, texH);

  const aCtx = albedo.getContext('2d');
  const bCtx = bump.getContext('2d');
  const rCtx = rough.getContext('2d');
  const sx = texW / width;
  const sy = texH / height;

  aCtx.save();
  bCtx.save();
  rCtx.save();
  aCtx.scale(sx, sy);
  bCtx.scale(sx, sy);
  rCtx.scale(sx, sy);

  if (tableId === 'station') {
    paintStationMaps(aCtx, bCtx, rCtx, width, height);
  } else if (tableId === 'workshop') {
    paintWorkshopMaps(aCtx, bCtx, rCtx, width, height);
  } else if (tableId === 'volcano') {
    paintVolcanoMaps(aCtx, bCtx, rCtx, width, height);
  } else {
    paintSecretRoomMaps(tableId, aCtx, bCtx, rCtx, width, height);
  }

  aCtx.restore();
  bCtx.restore();
  rCtx.restore();

  const map = configureTexture(albedo, true);
  const bumpMap = configureTexture(bump, false);
  const roughnessMap = configureTexture(rough, false);

  let mat;
  if (tableId === 'workshop' || tableId === 'gear_vault') {
    mat = new THREE.MeshPhysicalMaterial({
      map,
      bumpMap,
      bumpScale: 0.015,
      roughnessMap,
      roughness: 0.38,
      metalness: 0.06,
      clearcoat: 0.6,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.0
    });
  } else if (tableId === 'station' || tableId === 'asteroid_shooter' || tableId === 'zero_g_reactor') {
    mat = new THREE.MeshStandardMaterial({
      map,
      bumpMap,
      bumpScale: 0.012,
      roughnessMap,
      roughness: 0.42,
      metalness: 0.55,
      envMapIntensity: 1.15
    });
  } else {
    mat = new THREE.MeshStandardMaterial({
      map,
      bumpMap,
      bumpScale: 0.018,
      roughnessMap,
      roughness: 0.58,
      metalness: 0.12,
      envMapIntensity: 0.95
    });
  }

  _playfieldMatCache.set(key, mat);
  return mat;
}

/**
 * Grąžina 3D korpuso sienelių medžiagą pagal stalo temą.
 */
export function createCabinetMaterial(tableId = 'station') {
  if (_cabinetMatCache.has(tableId)) return _cabinetMatCache.get(tableId);
  let mat;
  if (tableId === 'workshop' || tableId === 'gear_vault') {
    mat = new THREE.MeshPhysicalMaterial({
      color: 0x4a2511,
      roughness: 0.36,
      metalness: 0.08,
      clearcoat: 0.55,
      clearcoatRoughness: 0.2
    });
  } else if (tableId === 'volcano' || tableId === 'lava_minecarts' || tableId === 'coral_cave') {
    mat = new THREE.MeshStandardMaterial({
      color: 0x291a16,
      roughness: 0.72,
      metalness: 0.14
    });
  } else {
    mat = new THREE.MeshStandardMaterial({
      color: 0x162038,
      roughness: 0.28,
      metalness: 0.78,
      envMapIntensity: 1.2
    });
  }
  _cabinetMatCache.set(tableId, mat);
  return mat;
}
