// ==================== ANTIGRAVITACIJOS PINBOLAS – STALO LENTOS MENAS (OFFSCREEN CACHE) ====================
// Nulinės DOM priklausomybės: tinka tiek OffscreenCanvas, tiek <canvas>, tiek Node.js auditui.

import { FLOORS, getTableFloors } from './camera.js?v=20261207q';

const TABLE_SKIN_FILES = {
  station: '../assets/table_station.svg?v=20261207m',
  workshop: '../assets/table_workshop.svg?v=20261207m',
  volcano: '../assets/table_volcano.svg?v=20261207m'
};

const _skinImages = new Map();
const _skinVersions = new Map();

export function getTableSkinVersion(tableId) {
  return _skinVersions.get(tableId) || 0;
}

export function preloadTableSkin(tableId) {
  const relPath = TABLE_SKIN_FILES[tableId];
  if (!relPath || typeof Image === 'undefined') return null;
  const existing = _skinImages.get(tableId);
  if (existing) return existing;

  const img = new Image();
  _skinImages.set(tableId, img);
  img.onload = () => {
    _skinVersions.set(tableId, (_skinVersions.get(tableId) || 0) + 1);
  };
  try {
    img.src = new URL(relPath, import.meta.url).href;
  } catch (e) {
    img.src = relPath;
  }
  return img;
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

function makePrng(seed = 20261207) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function drawScrew(ctx, x, y, r = 3.6, metalColor = '#94a3b8') {
  ctx.save();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(x, y, r + 0.8, 0, Math.PI * 2);
  ctx.fill();

  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0.5, x, y, r);
  g.addColorStop(0, '#f8fafc');
  g.addColorStop(0.55, metalColor);
  g.addColorStop(1, '#334155');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(x - r * 0.55, y - r * 0.35);
  ctx.lineTo(x + r * 0.55, y + r * 0.35);
  ctx.stroke();
  ctx.restore();
}

function drawCallout(ctx, text, x, y, opts = {}) {
  const color = opts.color || '#e0f2fe';
  const stroke = opts.stroke || '#020617';
  const font = opts.font || '800 13px Outfit, sans-serif';
  const rot = opts.rot || 0;
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.font = font;
  ctx.textAlign = opts.align || 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = opts.outlineWidth ?? 4;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = stroke;
  ctx.strokeText(text, 0, 0);
  ctx.fillStyle = color;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

function drawStarburst(ctx, cx, cy, outerR, innerR, spikes, fillStyle, strokeStyle = null) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const ang = (i * Math.PI) / spikes - Math.PI * 0.5;
    const x = cx + Math.cos(ang) * r;
    const y = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();
  if (strokeStyle) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawUnderGlassGear(ctx, gx, gy, radius, teeth, colorCore, colorRim) {
  ctx.save();
  ctx.translate(gx, gy);
  const step = (Math.PI * 2) / teeth;
  const outerR = radius + 8;
  const innerR = radius - 3;

  // Šešėlis po stiklu
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.arc(4, 6, outerR, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createRadialGradient(-radius * 0.25, -radius * 0.25, 4, 0, 0, outerR);
  grad.addColorStop(0, colorCore);
  grad.addColorStop(1, colorRim);
  ctx.fillStyle = grad;
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.35)';
  ctx.lineWidth = 1.6;

  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.55;
    const a3 = a0 + step * 0.77;
    if (i === 0) ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Stipinai ir vidinis žiedas
  ctx.fillStyle = 'rgba(18, 9, 4, 0.65)';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * radius * 0.52, Math.sin(a) * radius * 0.52, radius * 0.19, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#1c1008';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
  ctx.fill();
  drawScrew(ctx, 0, 0, 4.5, '#fbbf24');
  ctx.restore();
}

// ==================== 1 STALAS: ANTIGRAVITACIJOS STOTIS ====================
function paintStationArtwork(ctx, w, h) {
  const rand = makePrng(10101);
  const cx = h >= 1500 ? 372 : w * 0.5;

  // 1. Daugiaspalvės kosminės ūkanos
  const nebulae = [
    [cx - 80, h * 0.16, 260, 'rgba(56, 189, 248, 0.20)'],
    [cx + 120, h * 0.22, 220, 'rgba(167, 139, 250, 0.16)'],
    [cx, h * 0.47, 300, 'rgba(52, 211, 153, 0.15)'],
    [cx - 110, h * 0.62, 210, 'rgba(244, 114, 182, 0.13)'],
    [cx + 40, h * 0.82, 250, 'rgba(56, 189, 248, 0.18)']
  ];
  for (const [nx, ny, nr, col] of nebulae) {
    const g = ctx.createRadialGradient(nx, ny, 8, nx, ny, nr);
    g.addColorStop(0, col);
    g.addColorStop(0.55, col.replace(/[\d.]+\)$/, '0.06)'));
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(nx, ny, nr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Žvaigždžių laukas (180 sėklinių žvaigždžių + kelios 4-spindulės žvaigždės)
  for (let i = 0; i < 180; i++) {
    const sx = 28 + rand() * (w - 56);
    const sy = 24 + rand() * (h - 60);
    const sr = 0.6 + rand() * 1.7;
    const alpha = 0.25 + rand() * 0.68;
    ctx.fillStyle = i % 9 === 0 ? `rgba(125, 211, 252, ${alpha})` : `rgba(248, 250, 252, ${alpha})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
    if (i % 22 === 0) {
      ctx.strokeStyle = `rgba(186, 230, 253, ${alpha * 0.7})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx - 6, sy);
      ctx.lineTo(sx + 6, sy);
      ctx.moveTo(sx, sy - 6);
      ctx.lineTo(sx, sy + 6);
      ctx.stroke();
    }
  }

  // 3. Šlifuoto safyro-metalo korpuso plokštės ir mikro-tekstūra
  ctx.save();
  for (let y = 70; y < h - 80; y += 260) {
    const plateH = 228;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
    rRect(ctx, 34, y, w - 98, plateH, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    drawScrew(ctx, 48, y + 14, 3);
    drawScrew(ctx, w - 78, y + 14, 3);
    drawScrew(ctx, 48, y + plateH - 14, 3);
    drawScrew(ctx, w - 78, y + plateH - 14, 3);
  }
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.022)';
  ctx.lineWidth = 1;
  for (let y = 24; y < h; y += 14) {
    ctx.beginPath();
    ctx.moveTo(28, y);
    ctx.lineTo(w - 60, y);
    ctx.stroke();
  }
  ctx.restore();

  if (h >= 1500) {
    // 4. 3 AUKŠTAS: Planeta su žiedais ir orbitiniais lankais
    const px = 372;
    const py = 355;
    ctx.save();
    // Planeta
    const pGrad = ctx.createRadialGradient(px - 36, py - 38, 12, px, py, 108);
    pGrad.addColorStop(0, '#7dd3fc');
    pGrad.addColorStop(0.45, '#1d4ed8');
    pGrad.addColorStop(0.85, '#0f172a');
    pGrad.addColorStop(1, '#020617');
    ctx.globalAlpha = 0.52;
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.arc(px, py, 96, 0, Math.PI * 2);
    ctx.fill();

    // Žiedai aplink planetą
    ctx.globalAlpha = 0.75;
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.42)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.ellipse(px, py + 6, 178, 42, -0.22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.48)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(px, py + 6, 196, 50, -0.22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // A-N-T-I skydelis viršuje
    drawCallout(ctx, 'MULTIPLIER', 372, 82, { color: '#7dd3fc', font: '800 12px Fredoka, Outfit, sans-serif' });

    // 5. 2 AUKŠTAS: Futuristinis Reaktoriaus / Erdvėlaivio medalionas centre
    const my = 1030;
    ctx.save();
    const medG = ctx.createRadialGradient(cx, my, 18, cx, my, 165);
    medG.addColorStop(0, 'rgba(34, 211, 238, 0.25)');
    medG.addColorStop(0.6, 'rgba(15, 23, 42, 0.72)');
    medG.addColorStop(1, 'rgba(56, 189, 248, 0.04)');
    ctx.fillStyle = medG;
    ctx.beginPath();
    ctx.arc(cx, my, 155, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, my, 148, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(52, 211, 153, 0.34)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([14, 8]);
    ctx.beginPath();
    ctx.arc(cx, my, 122, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Šarvuoto erdvėlaivio sparnai / energijos gyslos
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.28)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, 760);
    ctx.lineTo(cx, 1340);
    ctx.moveTo(cx - 145, my - 110);
    ctx.lineTo(cx, my);
    ctx.lineTo(cx + 145, my - 110);
    ctx.moveTo(cx - 135, my + 110);
    ctx.lineTo(cx, my);
    ctx.lineTo(cx + 135, my + 110);
    ctx.stroke();

    // Kniedės aplink medalioną
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      drawScrew(ctx, cx + Math.cos(a) * 140, my + Math.sin(a) * 140, 2.8);
    }
    ctx.restore();

    // 6. 1 AUKŠTAS: JACKPOT žvaigždė, kreipiamosios juostos ir žymėjimai
    drawStarburst(ctx, 372, 1720, 68, 36, 12, 'rgba(251, 191, 36, 0.16)', 'rgba(253, 224, 71, 0.38)');
    // Ryškios nukreipiamosios juostos link inlanes
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(50, 1730);
    ctx.lineTo(50, 1875);
    ctx.moveTo(692, 1730);
    ctx.lineTo(692, 1875);
    ctx.stroke();

    // Kickback įspėjamieji dryžiai
    ctx.fillStyle = 'rgba(251, 191, 36, 0.2)';
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(30, 1860 + i * 11, 38, 5);
    }
    ctx.restore();

    // Aiškūs lentos užrašai
    drawCallout(ctx, 'PLASMA CORE', 372, 245, { color: '#fda4af', font: '800 12px Fredoka, Outfit, sans-serif' });
    drawCallout(ctx, '0G PORTAL', 126, 495, { color: '#86efac', font: '800 11px Outfit, sans-serif' });
    drawCallout(ctx, 'QUIZ POD', 628, 610, { color: '#fde68a', font: '800 11px Outfit, sans-serif' });
    drawCallout(ctx, 'BALL LOCK', 96, 995, { color: '#7dd3fc', font: '800 11px Fredoka, Outfit, sans-serif' });
    drawCallout(ctx, 'GRAVITY VORTEX', 372, 1235, { color: '#7dd3fc', font: '800 13px Fredoka, Outfit, sans-serif' });
    drawCallout(ctx, 'HYPER RAMP', 138, 1280, { color: '#7dd3fc', font: '800 11px Outfit, sans-serif' });
    drawCallout(ctx, 'ORBIT RAMP', 575, 1475, { color: '#6ee7b7', font: '800 11px Outfit, sans-serif' });
    drawCallout(ctx, 'JACKPOT', 372, 1692, { color: '#fde047', font: '800 15px Fredoka, Outfit, sans-serif' });
    drawCallout(ctx, 'MULTIPLIER', 372, 1940, { color: '#38bdf8', font: '800 12px Fredoka, Outfit, sans-serif' });
  } else {
    // 0G Slaptas kambarys: Reaktoriaus žvaigždė centre
    drawStarburst(ctx, w * 0.5, h * 0.5, 130, 72, 12, 'rgba(56, 189, 248, 0.14)', 'rgba(251, 191, 36, 0.3)');
    drawCallout(ctx, 'ZERO-G REACTOR', w * 0.5, h * 0.5, { color: '#7dd3fc', font: '800 18px Fredoka, Outfit, sans-serif' });
  }
}

// ==================== 2 STALAS: BUBIŲ IŠRADĖJO DIRBTUVĖS (ŠVIESUS MEDAUS/ĄŽUOLO PARKETAS) ====================
function paintWorkshopArtwork(ctx, w, h) {
  const rand = makePrng(20202);
  const cx = h >= 1500 ? 372 : w * 0.5;

  // 1. Šiltos šviesios medaus / ąžuolo parketo lentos su rievių raštu
  const plankW = 74;
  for (let x = 24, idx = 0; x < w - 24; x += plankW, idx++) {
    const pw = Math.min(plankW, w - 24 - x);
    const pGrad = ctx.createLinearGradient(x, 0, x + pw, 0);
    pGrad.addColorStop(0, idx % 2 === 0 ? '#c68642' : '#b87634');
    pGrad.addColorStop(0.5, idx % 2 === 0 ? '#e5b37b' : '#d49553');
    pGrad.addColorStop(1, '#a16227');
    ctx.fillStyle = pGrad;
    ctx.fillRect(x, 24, pw, h - 24);

    // Medienos rievės
    ctx.save();
    ctx.strokeStyle = 'rgba(120, 53, 15, 0.2)';
    ctx.lineWidth = 1.3;
    for (let g = 0; g < 6; g++) {
      const gx = x + 8 + g * 11;
      if (gx >= x + pw - 2) break;
      ctx.beginPath();
      ctx.moveTo(gx, 24);
      for (let y = 80; y <= h; y += 120) {
        const wave = Math.sin(y * 0.008 + idx + g) * 3.5;
        ctx.lineTo(gx + wave, y);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Siūlė tarp lentų
    ctx.strokeStyle = 'rgba(92, 40, 10, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 24);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  // Šilto saulėto lako spindesys centre
  const varnish = ctx.createRadialGradient(cx, h * 0.45, 40, cx, h * 0.45, 420);
  varnish.addColorStop(0, 'rgba(254, 240, 138, 0.28)');
  varnish.addColorStop(0.6, 'rgba(245, 158, 11, 0.12)');
  varnish.addColorStop(1, 'rgba(120, 53, 15, 0.18)');
  ctx.fillStyle = varnish;
  ctx.fillRect(24, 24, w - 48, h - 24);

  // 2. Varinės ir žalvarinės šoninės plokštės su varžtais
  for (const bx of [26, w - 58]) {
    const bGrad = ctx.createLinearGradient(bx, 0, bx + 32, 0);
    bGrad.addColorStop(0, 'rgba(180, 83, 9, 0.36)');
    bGrad.addColorStop(0.5, 'rgba(251, 191, 36, 0.22)');
    bGrad.addColorStop(1, 'rgba(120, 53, 15, 0.38)');
    ctx.fillStyle = bGrad;
    ctx.fillRect(bx, 24, 32, h - 48);
    for (let y = 75; y < h - 60; y += 135) {
      drawScrew(ctx, bx + 16, y, 3.5, '#fbbf24');
    }
  }

  // 3. Išradėjo brėžinio tinklelis ir apskritimai centre
  ctx.save();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.10)';
  ctx.lineWidth = 1;
  const gridTop = h >= 1500 ? 790 : 120;
  const gridBot = h >= 1500 ? 1320 : h - 120;
  for (let x = 70; x < w - 90; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, gridTop);
    ctx.lineTo(x, gridBot);
    ctx.stroke();
  }
  for (let y = gridTop; y <= gridBot; y += 36) {
    ctx.beginPath();
    ctx.moveTo(70, y);
    ctx.lineTo(w - 90, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.18)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(cx, h >= 1500 ? 1055 : h * 0.5, 168, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // 4. Dideli mechaniniai krumpliaračiai po stiklu
  const underGears = h >= 1500
    ? [
        [210, 480, 72, 14, '#d97706', '#78350f'],
        [525, 515, 56, 12, '#b45309', '#451a03'],
        [240, 1085, 76, 14, '#f59e0b', '#78350f'],
        [505, 1015, 86, 16, '#d97706', '#451a03'],
        [372, 1680, 74, 14, '#fbbf24', '#78350f']
      ]
    : [
        [220, h * 0.45, 78, 14, '#f59e0b', '#78350f'],
        [560, h * 0.55, 84, 16, '#d97706', '#451a03']
      ];
  for (const [gx, gy, gr, gt, c1, c2] of underGears) {
    drawUnderGlassGear(ctx, gx, gy, gr, gt, c1, c2);
  }

  // 5. Variniai garo vamzdžiai su flanšais ir švytinčios Teslos vakuuminės lempos
  const drawSteamPipe = (x, y1, y2) => {
    ctx.save();
    const pg = ctx.createLinearGradient(x - 7, 0, x + 7, 0);
    pg.addColorStop(0, '#7c2d12');
    pg.addColorStop(0.45, '#fdba74');
    pg.addColorStop(1, '#431407');
    ctx.fillStyle = pg;
    ctx.fillRect(x - 6, y1, 12, y2 - y1);
    for (let y = y1 + 40; y < y2 - 20; y += 140) {
      ctx.fillStyle = '#fbbf24';
      rRect(ctx, x - 10, y - 4, 20, 8, 2);
      ctx.fill();
    }
    ctx.restore();
  };
  drawSteamPipe(78, 240, h - 280);
  if (h >= 1500) drawSteamPipe(676, 280, h - 280);

  // Vakuuminės lempos (viršuje ir viduryje)
  const tubes = h >= 1500 ? [[135, 290], [608, 290], [118, 1320], [625, 1320]] : [[115, 210], [685, 210]];
  for (const [tx, ty] of tubes) {
    ctx.save();
    const glow = ctx.createRadialGradient(tx, ty - 10, 2, tx, ty - 10, 34);
    glow.addColorStop(0, 'rgba(251, 146, 60, 0.55)');
    glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(tx, ty - 10, 34, 0, Math.PI * 2);
    ctx.fill();

    // Žalvario cokolis + stiklinė kolba
    ctx.fillStyle = '#d97706';
    rRect(ctx, tx - 9, ty + 2, 18, 11, 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(254, 215, 170, 0.3)';
    ctx.strokeStyle = 'rgba(253, 186, 116, 0.75)';
    ctx.lineWidth = 1.6;
    rRect(ctx, tx - 7, ty - 22, 14, 25, 7);
    ctx.fill();
    ctx.stroke();
    // Švytintis volframo siūlelis
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tx - 3, ty);
    ctx.lineTo(tx, ty - 14);
    ctx.lineTo(tx + 3, ty);
    ctx.stroke();
    ctx.restore();
  }

  if (h >= 1500) {
    drawCallout(ctx, 'B-U-B-I-A-I', 372, 76, { color: '#fde68a', font: '800 12px Fredoka, Outfit, sans-serif' });
    drawCallout(ctx, 'GOLEM FORGE', 372, 255, { color: '#fdba74', font: '800 12px Fredoka, Outfit, sans-serif' });
    drawCallout(ctx, 'SEIFO LIUKAS', 602, 545, { color: '#86efac', font: '800 11px Outfit, sans-serif' });
    drawCallout(ctx, 'TESLA PENTAGON', 372, 955, { color: '#7dd3fc', font: '800 12px Fredoka, Outfit, sans-serif' });
    drawCallout(ctx, 'CAPTIVE BELL', 605, 1265, { color: '#fde047', font: '800 11px Outfit, sans-serif' });
    drawCallout(ctx, 'QUIZ GEAR', 132, 1110, { color: '#7dd3fc', font: '800 11px Outfit, sans-serif' });
    drawCallout(ctx, 'SPIRAL PIPE', 162, 1575, { color: '#fdba74', font: '800 11px Outfit, sans-serif' });
    drawCallout(ctx, 'JACKPOT', 372, 1692, { color: '#fde047', font: '800 15px Fredoka, Outfit, sans-serif' });
    drawCallout(ctx, 'CENTER POST', 372, 2052, { color: '#fbbf24', font: '800 10px Outfit, sans-serif' });
  } else {
    drawCallout(ctx, 'GEAR VAULT • ×2 BALLS', w * 0.5, 58, { color: '#fde68a', font: '800 16px Fredoka, Outfit, sans-serif' });
  }
  void rand;
}

// ==================== 3 STALAS: UGNIKALNIO LOBIŲ SALA IR POVANDENINIS KORALŲ URVAS ====================
function paintVolcanoArtwork(ctx, w, h) {
  const rand = makePrng(30303);
  const cx = h >= 1500 ? 372 : w * 0.5;

  if (h < 1500) {
    // Povandeninis Koralų Urvas: šviesos spinduliai iš viršaus, koralai ir burbuliukai
    for (let i = 0; i < 5; i++) {
      const rx = 120 + i * 140;
      const beam = ctx.createLinearGradient(rx, 0, rx + 80, h * 0.85);
      beam.addColorStop(0, 'rgba(103, 232, 249, 0.16)');
      beam.addColorStop(1, 'rgba(45, 212, 191, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(rx - 30, 0);
      ctx.lineTo(rx + 45, 0);
      ctx.lineTo(rx + 125, h);
      ctx.lineTo(rx - 10, h);
      ctx.closePath();
      ctx.fill();
    }
    for (let i = 0; i < 42; i++) {
      const bx = 40 + rand() * (w - 80);
      const by = 40 + rand() * (h - 80);
      const br = 2 + rand() * 5;
      ctx.strokeStyle = 'rgba(165, 243, 252, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawStarburst(ctx, w * 0.5, h * 0.48, 125, 68, 10, 'rgba(45, 212, 191, 0.12)', 'rgba(103, 232, 249, 0.28)');
    drawCallout(ctx, 'CORAL CAVE • ×5 PEARLS', w * 0.5, 64, { color: '#67e8f9', font: '800 16px Fredoka, Outfit, sans-serif' });
    return;
  }

  // 1. Bazalto uolienos viršus, turkio lagūna viduryje ir šiltas smėlio paplūdimys apačioje
  const topRock = ctx.createLinearGradient(0, 0, 0, 760);
  topRock.addColorStop(0, '#451a03');
  topRock.addColorStop(0.7, '#7c2d12');
  topRock.addColorStop(1, '#14532d');
  ctx.fillStyle = topRock;
  ctx.fillRect(24, 0, w - 48, 760);

  const lagoonG = ctx.createLinearGradient(0, 750, 0, 1465);
  lagoonG.addColorStop(0, '#0d9488');
  lagoonG.addColorStop(0.5, '#06b6d4');
  lagoonG.addColorStop(1, '#67e8f9');
  ctx.fillStyle = lagoonG;
  ctx.fillRect(24, 750, w - 48, 715);

  const sandG = ctx.createLinearGradient(0, 1455, 0, h);
  sandG.addColorStop(0, '#fef08a');
  sandG.addColorStop(0.5, '#fcd34d');
  sandG.addColorStop(1, '#d97706');
  ctx.fillStyle = sandG;
  ctx.fillRect(24, 1455, w - 48, h - 1455);

  // 2. Tekančios magmos upės nuo 3 aukšto kraterio žemyn į 2 aukštą
  ctx.save();
  ctx.lineCap = 'round';
  const lavaStreams = [
    [[372, 310], [270, 440], [185, 640], [130, 860]],
    [[372, 310], [474, 440], [565, 640], [615, 860]],
    [[372, 330], [340, 520], [372, 740]]
  ];
  for (const pts of lavaStreams) {
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.22)';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.28)';
    ctx.lineWidth = 6;
    ctx.stroke();
  }
  ctx.restore();

  // 3. Džiunglių smaragdiniai palmės lapai šonuose ir apatinėje oloje
  ctx.save();
  const fronds = [
    [60, 1020, 0.35], [60, 1280, 0.25], [60, 1520, 0.4],
    [680, 980, Math.PI - 0.35], [680, 1260, Math.PI - 0.25], [680, 1680, Math.PI - 0.4]
  ];
  for (const [fx, fy, ang] of fronds) {
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(ang);
    ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.28)';
    ctx.lineWidth = 1.5;
    for (let k = -2; k <= 2; k++) {
      ctx.save();
      ctx.rotate(k * 0.24);
      ctx.beginPath();
      ctx.ellipse(58, 0, 56, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.restore();

  // 4. Judančios Lobių Skrynios bėgio griovelis 2 aukšte (y = 1095)
  ctx.save();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.25)';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = -20; i <= 20; i++) {
    const t = (i / 20) * (Math.PI * 0.5);
    const px = 372 + Math.sin(t) * 165;
    const py = 1095 + (1 - Math.cos(t * 2)) * 13;
    if (i === -20) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();

  // 5. Auksinė Lobių Salos rozetė 1 aukšto centre
  drawStarburst(ctx, 372, 1720, 74, 38, 12, 'rgba(251, 191, 36, 0.16)', 'rgba(249, 115, 22, 0.38)');

  // 6. Aiškūs lentos užrašai
  drawCallout(ctx, 'L-A-V-A', 372, 74, { color: '#fbbf24', font: '800 12px Fredoka, Outfit, sans-serif' });
  drawCallout(ctx, 'VOLCANO CRATER', 372, 236, { color: '#fca5a5', font: '800 12px Fredoka, Outfit, sans-serif' });
  drawCallout(ctx, 'TREASURE TRACK', 372, 1148, { color: '#fde68a', font: '800 12px Fredoka, Outfit, sans-serif' });
  drawCallout(ctx, 'VINE RAMP', 145, 1502, { color: '#6ee7b7', font: '800 11px Outfit, sans-serif' });
  drawCallout(ctx, 'MAGMA RAMP', 595, 1402, { color: '#fdba74', font: '800 11px Outfit, sans-serif' });
  drawCallout(ctx, 'JUNGLE QUIZ', 642, 1766, { color: '#fde68a', font: '800 11px Outfit, sans-serif' });
  drawCallout(ctx, 'TREASURE JACKPOT', 372, 1692, { color: '#fde047', font: '800 14px Fredoka, Outfit, sans-serif' });
  drawCallout(ctx, 'MULTIPLIER', 372, 1940, { color: '#f97316', font: '800 12px Fredoka, Outfit, sans-serif' });
}

// ==================== APATINĖ STALO PANELĖ (PINBALL APRON) ====================
function paintLowerApron(ctx, physics) {
  const theme = physics.table?.theme || {};
  const primary = theme.primary || '#38bdf8';
  const accent = theme.secondary || '#fbbf24';
  const w = physics.width || 800;
  const h = physics.height || 2200;
  const laneLeft = physics.plunger?.laneLeft ?? w - 80;
  const laneRight = physics.plunger?.laneRight ?? w - 24;
  const playCenterX = physics.playCenterX ?? (24 + laneLeft) * 0.5;
  const tableName = (physics.table?.name || 'ANTIGRAVITACIJA').toUpperCase();
  const floorLabel = `${getTableFloors(physics.table, h).length} AUKŠTŲ PINBOLAS`;

  ctx.save();

  // Kairysis dekoratyvinis Apron sparnas
  const leftGrad = ctx.createLinearGradient(24, h - 80, playCenterX - 130, h);
  leftGrad.addColorStop(0, '#334155');
  leftGrad.addColorStop(0.5, '#1e293b');
  leftGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = leftGrad;
  ctx.beginPath();
  ctx.moveTo(24, h - 76);
  ctx.lineTo(playCenterX - 132, h);
  ctx.lineTo(24, h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = primary;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Dešinysis dekoratyvinis Apron sparnas
  const rightGrad = ctx.createLinearGradient(laneLeft, h - 80, playCenterX + 128, h);
  rightGrad.addColorStop(0, '#334155');
  rightGrad.addColorStop(0.5, '#1e293b');
  rightGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = rightGrad;
  ctx.beginPath();
  ctx.moveTo(laneLeft, h - 76);
  ctx.lineTo(laneRight, h - 76);
  ctx.lineTo(laneRight, h);
  ctx.lineTo(playCenterX + 128, h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Kairė instrukcijų kortelė
  ctx.fillStyle = 'rgba(2, 6, 23, 0.9)';
  rRect(ctx, 32, h - 42, 128, 34, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '800 9px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BOSAS.EU • 3 BALLS', 96, h - 29);
  ctx.fillStyle = primary;
  ctx.fillText(floorLabel, 96, h - 17);

  // Dešinė stalo pavadinimo lentelė
  const rxBox = laneRight - 208;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.9)';
  rRect(ctx, rxBox, h - 42, 198, 34, 6);
  ctx.fill();
  ctx.strokeStyle = `${accent}99`;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#fde68a';
  ctx.font = '800 10px Fredoka, Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(tableName.slice(0, 25), rxBox + 99, h - 28);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 8px Outfit, sans-serif';
  ctx.fillText('QUIZ POWER EDITION', rxBox + 99, h - 16);

  drawScrew(ctx, 42, h - 55, 3);
  drawScrew(ctx, laneRight - 20, h - 58, 3);
  ctx.restore();
}

function paintAsteroidShooterArtwork(ctx, w, h) {
  const rng = makePrng(20261209);
  ctx.save();
  const neb = ctx.createRadialGradient(w * 0.5, 290, 40, w * 0.5, 420, 560);
  neb.addColorStop(0, '#1e3a8a');
  neb.addColorStop(0.5, '#1e1b4b');
  neb.addColorStop(1, '#060a1e');
  ctx.fillStyle = neb;
  ctx.fillRect(0, 0, w, h);

  // Žvaigždžių laukas ir lazerinis taikiklio tinklelis
  for (let i = 0; i < 110; i++) {
    ctx.fillStyle = i % 5 === 0 ? '#67e8f9' : i % 7 === 0 ? '#f472b6' : '#ffffff';
    ctx.globalAlpha = 0.28 + rng() * 0.68;
    ctx.beginPath();
    ctx.arc(30 + rng() * (w - 60), 30 + rng() * (h - 60), 1 + rng() * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.14;
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.5;
  for (let y = 120; y <= 760; y += 90) {
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(w - 40, y);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(w * 0.5, 480, 220, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  drawCallout(ctx, 'ASTEROID SHOOTER', w * 0.5, 76, {
    color: '#67e8f9',
    font: '800 18px Fredoka, Outfit, sans-serif'
  });
  ctx.restore();
}

function paintTrainTunnelArtwork(ctx, w, h) {
  ctx.save();
  const tun = ctx.createLinearGradient(0, 0, 0, h);
  tun.addColorStop(0, '#2c1810');
  tun.addColorStop(0.5, '#1f1410');
  tun.addColorStop(1, '#120b09');
  ctx.fillStyle = tun;
  ctx.fillRect(0, 0, w, h);

  // Tunelio plytų arkos ir šoniniai žibintai
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.16)';
  ctx.lineWidth = 3;
  for (let r = 180; r <= 440; r += 85) {
    ctx.beginPath();
    ctx.arc(w * 0.5, 290, r, Math.PI, 0);
    ctx.stroke();
  }
  for (const ly of [240, 440, 640]) {
    for (const lx of [58, w - 58]) {
      const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 48);
      g.addColorStop(0, 'rgba(253, 224, 71, 0.5)');
      g.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, ly, 48, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  drawCallout(ctx, 'STEAM TUNNEL EXPRESS', w * 0.5, 76, {
    color: '#fde047',
    font: '800 18px Fredoka, Outfit, sans-serif'
  });
  ctx.restore();
}

function paintLavaMinecartsArtwork(ctx, w, h) {
  ctx.save();
  const mine = ctx.createLinearGradient(0, 0, 0, h);
  mine.addColorStop(0, '#29120d');
  mine.addColorStop(0.7, '#1c0b08');
  mine.addColorStop(1, '#7c2d12');
  ctx.fillStyle = mine;
  ctx.fillRect(0, 0, w, h);

  // Medinės kasyklos sijos
  ctx.fillStyle = '#451a03';
  ctx.fillRect(36, 90, 22, h - 180);
  ctx.fillRect(w - 58, 90, 22, h - 180);
  ctx.fillRect(36, 95, w - 72, 20);

  // Švytinti lavos upė apačioje po apsauginiu tiltu
  const lavaG = ctx.createLinearGradient(0, h - 170, 0, h);
  lavaG.addColorStop(0, 'rgba(249, 115, 22, 0)');
  lavaG.addColorStop(0.55, 'rgba(234, 88, 12, 0.72)');
  lavaG.addColorStop(1, '#fbbf24');
  ctx.fillStyle = lavaG;
  ctx.fillRect(24, h - 170, w - 48, 170);

  drawCallout(ctx, 'LAVA GOLD MINE', w * 0.5, 72, {
    color: '#fdba74',
    font: '800 18px Fredoka, Outfit, sans-serif'
  });
  ctx.restore();
}

// ==================== PAGRINDINĖ KEPIMO FUNKCIJA ====================
export function paintPlayfieldArt(ctx, physics) {
  const w = physics.width;
  const h = physics.height;
  const id = physics.table?.id || 'station';
  const theme = physics.table?.theme || {};

  // 1. Pagrindinis kabinos fonas (ryškus ir 100 % nepermatomas)
  const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
  baseGrad.addColorStop(0, theme.bgTop || '#172554');
  baseGrad.addColorStop(0.5, theme.bgMid || '#1e1b4b');
  baseGrad.addColorStop(1, theme.bgBot || '#0f172a');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. Stalo unikalus iliustruotas SVG skinas (tik 800x2200 Dirbtuvių stalui; kiti turi dinaminį Canvas meną)
  const svgImg = h >= 2000 ? preloadTableSkin(id) : null;
  if (svgImg && svgImg.complete && svgImg.naturalWidth > 0) {
    ctx.drawImage(svgImg, 0, 0, w, h);
  } else {
    if (id === 'station' || id === 'zero_g_reactor') {
      paintStationArtwork(ctx, w, h);
    } else if (id === 'workshop' || id === 'gear_vault') {
      paintWorkshopArtwork(ctx, w, h);
    } else if (id === 'asteroid_shooter') {
      paintAsteroidShooterArtwork(ctx, w, h);
    } else if (id === 'train_tunnel') {
      paintTrainTunnelArtwork(ctx, w, h);
    } else if (id === 'lava_minecarts') {
      paintLavaMinecartsArtwork(ctx, w, h);
    } else {
      paintVolcanoArtwork(ctx, w, h);
    }

    // 6. Apatinė dekoratyvinė pinbolo panelė (Apron), kai piešiama Canvas atsarginė versija
    if (h >= 1500) {
      paintLowerApron(ctx, physics);
    }
  }

  // 3. Šoninės šlifuoto metalo kabinos juostos ir įgilinti LED kanalai
  for (const sx of [0, w - 24]) {
    const railG = ctx.createLinearGradient(sx, 0, sx + 24, 0);
    railG.addColorStop(0, '#0f172a');
    railG.addColorStop(0.5, '#1e293b');
    railG.addColorStop(1, '#090d1c');
    ctx.fillStyle = railG;
    ctx.fillRect(sx, 0, 24, h);

    // Įgilintas LED kanalas viduryje (x=7..17 arba w-17..w-7)
    ctx.fillStyle = '#030612';
    ctx.fillRect(sx + 6, 220, 12, h - 280);
  }

  // 4. Aukštų perėjimo juostos (pagrindiniuose staluose pagal table.floorZones)
  if (physics.hasPlunger) {
    const floorList = getTableFloors(physics.table, h);
    const laneLeft = physics.plunger?.laneLeft ?? w - 80;
    for (const fl of floorList) {
      if (fl.yMin > 0) {
        ctx.save();
        const sepGrad = ctx.createLinearGradient(28, fl.yMin, laneLeft - 6, fl.yMin);
        sepGrad.addColorStop(0, 'rgba(255,255,255,0)');
        sepGrad.addColorStop(0.5, `${fl.color}66`);
        sepGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = sepGrad;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([14, 8]);
        ctx.beginPath();
        ctx.moveTo(28, fl.yMin);
        ctx.lineTo(laneLeft - 6, fl.yMin);
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
      rRect(ctx, 32, fl.yMin + 10, 134, 22, 6);
      ctx.fill();
      ctx.strokeStyle = `${fl.color}66`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = fl.color;
      ctx.font = '800 11px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(fl.name.toUpperCase(), 99, fl.yMin + 21);
      ctx.restore();
    }
  }

  // 5. Įgilintas plieninis spyruoklės takelis
  if (physics.hasPlunger) {
    const p = physics.plunger;
    const laneBot = h - 80;
    const laneGrad = ctx.createLinearGradient(p.laneLeft, 0, p.laneRight, 0);
    laneGrad.addColorStop(0, '#050814');
    laneGrad.addColorStop(0.3, '#1e293b');
    laneGrad.addColorStop(0.5, '#334155');
    laneGrad.addColorStop(0.7, '#1e293b');
    laneGrad.addColorStop(1, '#050814');
    ctx.fillStyle = laneGrad;
    ctx.fillRect(p.laneLeft, p.laneTop, p.laneRight - p.laneLeft, laneBot - p.laneTop);

    // Atstumo padalos ir kilimo rodyklės
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 1.5;
    for (let y = p.laneTop + 90; y < laneBot - 60; y += 90) {
      ctx.beginPath();
      ctx.moveTo(p.laneLeft + 10, y);
      ctx.lineTo(p.laneRight - 10, y);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.font = '800 14px Outfit, sans-serif';
    ctx.textAlign = 'center';
    for (let y = p.laneTop + 220; y < laneBot - 140; y += 260) {
      ctx.fillText('▲', p.x, y);
    }
  }

  // 6. Vidinio stiklo gylio šoninis šešėlis (subtilus)
  const vig = ctx.createLinearGradient(24, 0, w - 24, 0);
  vig.addColorStop(0, 'rgba(0,0,0,0.28)');
  vig.addColorStop(0.05, 'rgba(0,0,0,0)');
  vig.addColorStop(0.95, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = vig;
  ctx.fillRect(24, 24, w - 48, h - 24);
}
