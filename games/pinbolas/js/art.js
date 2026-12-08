// ==================== ANTIGRAVITACIJOS PINBOLAS – STALO LENTOS MENAS (OFFSCREEN CACHE) ====================
// Nulinės DOM priklausomybės: tinka tiek OffscreenCanvas, tiek <canvas>, tiek Node.js auditui.

import { FLOORS, getTableFloors } from './camera.js?v=20261208a';

const MAIN_RASTER_TABLES = new Set(['station', 'workshop', 'volcano']);
const _skinImages = new Map();
const _skinVersions = new Map();
const _skinMissing = new Set();

export function getTableSkinVersion(tableId) {
  return _skinVersions.get(tableId) || 0;
}

export function preloadTableSkin(tableId) {
  if (!MAIN_RASTER_TABLES.has(tableId) || _skinMissing.has(tableId) || typeof Image === 'undefined') {
    return null;
  }
  const existing = _skinImages.get(tableId);
  if (existing) return existing;

  const img = new Image();
  _skinImages.set(tableId, img);
  img.onload = () => {
    _skinVersions.set(tableId, (_skinVersions.get(tableId) || 0) + 1);
  };
  img.onerror = () => {
    if (!img._triedPng) {
      img._triedPng = true;
      const pngRel = `../assets/playfield_${tableId}.png`;
      try {
        img.src = new URL(pngRel, import.meta.url).href;
      } catch (e) {
        img.src = pngRel;
      }
    } else {
      _skinMissing.add(tableId);
      _skinImages.delete(tableId);
    }
  };

  const webpRel = `../assets/playfield_${tableId}.webp`;
  try {
    img.src = new URL(webpRel, import.meta.url).href;
  } catch (e) {
    img.src = webpRel;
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

const JEWEL_PALETTES = {
  ruby: { inner: '#ef4444', mid: '#dc2626', outer: '#7f1d1d', spec: 'rgba(254, 202, 202, 0.55)' },
  emerald: { inner: '#10b981', mid: '#059669', outer: '#064e3b', spec: 'rgba(167, 243, 208, 0.55)' },
  blue: { inner: '#0ea5e9', mid: '#0284c7', outer: '#1e3a8a', spec: 'rgba(186, 230, 253, 0.55)' },
  amber: { inner: '#f59e0b', mid: '#d97706', outer: '#78350f', spec: 'rgba(253, 230, 138, 0.55)' }
};

/**
 * Piešia brangakmenio stiliaus šviesos įdėklą (Stern Jewel Backlit Insert) su 2.5–3 px juodu rėmeliu.
 */
export function drawJewelInsert(ctx, shape, x, y, opts = {}) {
  const palette = JEWEL_PALETTES[opts.tone] || {
    inner: opts.inner || '#0ea5e9',
    mid: opts.mid || '#0284c7',
    outer: opts.outer || '#1e3a8a',
    spec: 'rgba(226, 232, 240, 0.45)'
  };
  const r = opts.radius || 22;
  const w = opts.width || r * 2.8;
  const h = opts.height || r * 1.15;
  const ang = opts.angle || 0;
  const borderWidth = opts.borderWidth || 3;

  ctx.save();
  ctx.translate(x, y);
  if (ang) ctx.rotate(ang);

  const tracePath = () => {
    if (shape === 'arrow') {
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.18);
      ctx.lineTo(r * 0.78, -r * 0.08);
      ctx.lineTo(r * 0.36, -r * 0.08);
      ctx.lineTo(r * 0.36, r * 0.95);
      ctx.lineTo(-r * 0.36, r * 0.95);
      ctx.lineTo(-r * 0.36, -r * 0.08);
      ctx.lineTo(-r * 0.78, -r * 0.08);
      ctx.closePath();
    } else if (shape === 'star') {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const sr = i % 2 === 0 ? r : r * 0.46;
        const a = (i * Math.PI) / 5 - Math.PI * 0.5;
        const px = Math.cos(a) * sr;
        const py = Math.sin(a) * sr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    } else if (shape === 'pill') {
      rRect(ctx, -w * 0.5, -h * 0.5, w, h, h * 0.45);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
    }
  };

  const gradR = shape === 'pill' ? Math.max(w, h) * 0.6 : r * 1.1;
  const g = ctx.createRadialGradient(0, -r * 0.15, 2, 0, 0, gradR);
  g.addColorStop(0, palette.inner);
  g.addColorStop(0.62, palette.mid);
  g.addColorStop(1, palette.outer);

  // Juodas įdėklo rėmelis (2.5-3 px)
  tracePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineJoin = 'round';
  ctx.lineWidth = borderWidth;
  ctx.strokeStyle = '#05070b';
  ctx.stroke();

  // Subtilus briaunos blyksnis (be balto išdegimo)
  ctx.save();
  tracePath();
  ctx.clip();
  ctx.fillStyle = palette.spec;
  ctx.beginPath();
  ctx.ellipse(-r * 0.18, -r * 0.36, r * 0.36, r * 0.14, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (opts.label) {
    if (ang) ctx.rotate(-ang);
    ctx.font = opts.font || '800 11px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#05070b';
    ctx.strokeText(opts.label, 0, 0.5);
    ctx.fillStyle = opts.labelColor || '#f8fafc';
    ctx.fillText(opts.label, 0, 0.5);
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
  ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
  ctx.beginPath();
  ctx.arc(4, 6, outerR, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createRadialGradient(-radius * 0.25, -radius * 0.25, 4, 0, 0, outerR);
  grad.addColorStop(0, colorCore);
  grad.addColorStop(1, colorRim);
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#05070b';
  ctx.lineWidth = 3;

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
  ctx.fillStyle = 'rgba(10, 6, 3, 0.78)';
  ctx.strokeStyle = '#05070b';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * radius * 0.52, Math.sin(a) * radius * 0.52, radius * 0.19, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = '#120a05';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawScrew(ctx, 0, 0, 4.5, '#d97706');
  ctx.restore();
}

// ==================== 1 STALAS: KOSMINĖ STOTIS (STERN DIDELIO KONTRASTO PALETĖ) ====================
function paintStationArtwork(ctx, w, h, physics = null) {
  const rand = makePrng(10101);
  const cx = physics?.playCenterX ?? (h >= 1500 ? (w - 56) * 0.5 : w * 0.5);
  const laneLeft = physics?.plunger?.laneLeft ?? w - 80;

  // 0. Sodrus tamsus kosminis fonas
  const spaceBg = ctx.createLinearGradient(0, 0, 0, h);
  spaceBg.addColorStop(0, '#060b18');
  spaceBg.addColorStop(0.5, '#0b1633');
  spaceBg.addColorStop(1, '#050812');
  ctx.fillStyle = spaceBg;
  ctx.fillRect(24, 0, laneLeft - 24, h);

  // 1. Daugiaspalvės sodrios kosminės ūkanos
  const nebulae = [
    [cx - 90, h * 0.18, 250, 'rgba(14, 165, 233, 0.24)'],
    [cx + 120, h * 0.26, 220, 'rgba(124, 58, 237, 0.22)'],
    [cx, h * 0.48, 290, 'rgba(16, 185, 129, 0.18)'],
    [cx - 110, h * 0.65, 210, 'rgba(225, 29, 72, 0.18)'],
    [cx + 40, h * 0.82, 240, 'rgba(14, 165, 233, 0.22)']
  ];
  for (const [nx, ny, nr, col] of nebulae) {
    const g = ctx.createRadialGradient(nx, ny, 8, nx, ny, nr);
    g.addColorStop(0, col);
    g.addColorStop(0.55, col.replace(/[\d.]+\)$/, '0.07)'));
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(nx, ny, nr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Žvaigždžių laukas
  for (let i = 0; i < 160; i++) {
    const sx = 30 + rand() * (laneLeft - 48);
    const sy = 24 + rand() * (h - 60);
    const sr = 0.7 + rand() * 1.5;
    const alpha = 0.28 + rand() * 0.62;
    ctx.fillStyle = i % 9 === 0 ? `rgba(56, 189, 248, ${alpha})` : `rgba(226, 232, 240, ${alpha})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Tamsios šarvuotos kosminės plokštės su aiškiais juodais kontūrais
  ctx.save();
  for (let y = 70; y < h - 90; y += 260) {
    const plateH = 224;
    ctx.fillStyle = 'rgba(6, 10, 22, 0.56)';
    rRect(ctx, 34, y, laneLeft - 48, plateH, 16);
    ctx.fill();
    ctx.strokeStyle = '#02050c';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.26)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    drawScrew(ctx, 48, y + 14, 3);
    drawScrew(ctx, laneLeft - 28, y + 14, 3);
    drawScrew(ctx, 48, y + plateH - 14, 3);
    drawScrew(ctx, laneLeft - 28, y + plateH - 14, 3);
  }
  ctx.restore();

  if (h >= 1500) {
    // 4. Planeta su žiedais ir tamsiu kontūru
    const px = cx;
    const py = Math.round(h * 0.2);
    ctx.save();
    const pGrad = ctx.createRadialGradient(px - 32, py - 34, 12, px, py, 104);
    pGrad.addColorStop(0, '#0ea5e9');
    pGrad.addColorStop(0.5, '#1e3a8a');
    pGrad.addColorStop(1, '#040814');
    ctx.fillStyle = pGrad;
    ctx.strokeStyle = '#02050c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(px, py, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#02050c';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.ellipse(px, py + 6, 174, 40, -0.22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.72)';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(14, 165, 233, 0.7)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(px, py + 6, 192, 48, -0.22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 5. Centrinis Reaktoriaus medalionas
    const my = Math.round(h * 0.48);
    ctx.save();
    const medG = ctx.createRadialGradient(cx, my, 16, cx, my, 154);
    medG.addColorStop(0, 'rgba(14, 165, 233, 0.3)');
    medG.addColorStop(0.65, 'rgba(6, 11, 24, 0.85)');
    medG.addColorStop(1, 'rgba(5, 8, 18, 0.15)');
    ctx.fillStyle = medG;
    ctx.strokeStyle = '#02050c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, my, 148, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(14, 165, 233, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(16, 185, 129, 0.5)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([14, 8]);
    ctx.beginPath();
    ctx.arc(cx, my, 120, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 6. Brangakmenio stiliaus šviesos įdėklai su juodais kontūrais
    drawJewelInsert(ctx, 'arrow', cx - 185, Math.round(h * 0.56), { tone: 'blue', radius: 21, angle: -0.22 });
    drawJewelInsert(ctx, 'arrow', cx + 185, Math.round(h * 0.56), { tone: 'emerald', radius: 21, angle: 0.22 });
    drawJewelInsert(ctx, 'pill', cx - 190, Math.round(h * 0.46), { tone: 'blue', width: 112, height: 28, label: 'HYPER LOCK' });
    drawJewelInsert(ctx, 'pill', cx + 190, Math.round(h * 0.62), { tone: 'emerald', width: 112, height: 28, label: 'WARP RAMP' });
    drawJewelInsert(ctx, 'star', cx, Math.round(h * 0.72), { tone: 'ruby', radius: 42, label: 'JACKPOT' });
    drawJewelInsert(ctx, 'circle', cx, Math.round(h * 0.83), { tone: 'amber', radius: 26, label: '×2' });

    drawCallout(ctx, 'MULTIPLIER', cx, 78, { color: '#7dd3fc', font: '800 12px Fredoka, Outfit, sans-serif' });
    drawCallout(ctx, 'PLASMA CORE', cx, Math.round(h * 0.14), { color: '#fda4af', font: '800 12px Fredoka, Outfit, sans-serif' });
    drawCallout(ctx, '0G PORTAL', 124, Math.round(h * 0.29), { color: '#6ee7b7', font: '800 11px Outfit, sans-serif' });
    drawCallout(ctx, 'BALL LOCK', 98, Math.round(h * 0.5), { color: '#7dd3fc', font: '800 11px Fredoka, Outfit, sans-serif' });
    drawCallout(ctx, 'GRAVITY VORTEX', cx, Math.round(h * 0.59), { color: '#7dd3fc', font: '800 12px Fredoka, Outfit, sans-serif' });
  } else {
    drawJewelInsert(ctx, 'star', w * 0.5, h * 0.5, { tone: 'blue', radius: 74 });
    drawCallout(ctx, 'ZERO-G REACTOR', w * 0.5, h * 0.5, { color: '#7dd3fc', font: '800 18px Fredoka, Outfit, sans-serif' });
  }
}

// ==================== 2 STALAS: BUBIŲ IŠRADĖJO DIRBTUVĖS (SODRUS TAMSUS RIEŠUTMEDIS #4a2e19) ====================
function paintWorkshopArtwork(ctx, w, h, physics = null) {
  const rand = makePrng(20202);
  const cx = physics?.playCenterX ?? (h >= 1500 ? (w - 56) * 0.5 : w * 0.5);
  const laneLeft = physics?.plunger?.laneLeft ?? w - 80;

  // 1. Sodrus tamsus riešutmedis (#4a2e19) – maksimalus kontrastas geltonoms mentelėms ir chromo kamuoliukui!
  const plankW = 74;
  const walnutPalettes = [
    ['#4a2e19', '#3d2413', '#321c0e'],
    ['#3f2614', '#4e311b', '#331d0f'],
    ['#54351e', '#452a16', '#362010'],
    ['#382111', '#482c18', '#2c180b']
  ];
  for (let x = 24, idx = 0; x < laneLeft; x += plankW, idx++) {
    const pw = Math.min(plankW, laneLeft - x);
    const pal = walnutPalettes[idx % walnutPalettes.length];
    const pGrad = ctx.createLinearGradient(x, 0, x + pw, 0);
    pGrad.addColorStop(0, pal[0]);
    pGrad.addColorStop(0.55, pal[1]);
    pGrad.addColorStop(1, pal[2]);
    ctx.fillStyle = pGrad;
    ctx.fillRect(x, 0, pw, h);

    // Sodrios tamsios medienos rievės
    ctx.save();
    ctx.strokeStyle = 'rgba(20, 9, 3, 0.45)';
    ctx.lineWidth = 1.4;
    for (let g = 0; g < 6; g++) {
      const gx = x + 8 + g * 11;
      if (gx >= x + pw - 2) break;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      for (let y = 80; y <= h; y += 120) {
        const wave = Math.sin(y * 0.008 + idx + g) * 3.5;
        ctx.lineTo(gx + wave, y);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Tamsi lentos sandūra
    ctx.strokeStyle = '#180b04';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  // Subtilus tamsus vinjetinis perėjimas kraštuose (jokio balto/geltono išdegimo!)
  const vignette = ctx.createRadialGradient(cx, h * 0.48, 80, cx, h * 0.48, 520);
  vignette.addColorStop(0, 'rgba(90, 54, 28, 0.16)');
  vignette.addColorStop(1, 'rgba(12, 6, 2, 0.34)');
  ctx.fillStyle = vignette;
  ctx.fillRect(24, 0, laneLeft - 24, h);

  // 2. Tamsaus vario šoninės juostos su juodais kontūrais ir žalvario varžtais
  for (const bx of [26, laneLeft - 34]) {
    const bGrad = ctx.createLinearGradient(bx, 0, bx + 30, 0);
    bGrad.addColorStop(0, '#2a1306');
    bGrad.addColorStop(0.5, '#6b3414');
    bGrad.addColorStop(1, '#1e0d04');
    ctx.fillStyle = bGrad;
    ctx.fillRect(bx, 24, 30, h - 48);
    ctx.strokeStyle = '#05070b';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(bx, 24, 30, h - 48);
    for (let y = 75; y < h - 60; y += 135) {
      drawScrew(ctx, bx + 15, y, 3.5, '#d97706');
    }
  }

  // 3. Tamsiai žalia brėžinio plokštė su auksiniu ir juodu rėmeliu
  const gridTop = h >= 1500 ? 810 : 120;
  const gridBot = h >= 1500 ? 1270 : h - 120;
  ctx.save();
  const bpG = ctx.createLinearGradient(0, gridTop, 0, gridBot);
  bpG.addColorStop(0, '#064e3b');
  bpG.addColorStop(1, '#042f24');
  ctx.fillStyle = bpG;
  rRect(ctx, 118, gridTop, laneLeft - 212, gridBot - gridTop, 18);
  ctx.fill();
  ctx.strokeStyle = '#05070b';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(110, 231, 183, 0.16)';
  ctx.lineWidth = 1;
  for (let x = 140; x < laneLeft - 110; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, gridTop + 12);
    ctx.lineTo(x, gridBot - 12);
    ctx.stroke();
  }
  for (let y = gridTop + 20; y <= gridBot - 12; y += 36) {
    ctx.beginPath();
    ctx.moveTo(130, y);
    ctx.lineTo(laneLeft - 106, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(cx, h >= 1500 ? (gridTop + gridBot) * 0.5 : h * 0.5, 154, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // 4. Dideli mechaniniai krumpliaračiai po stiklu su aiškiais juodais kontūrais
  const underGears = h >= 1500
    ? [
        [210, 480, 72, 14, '#d97706', '#6b3410'],
        [525, 515, 56, 12, '#b45309', '#451a03'],
        [240, 1085, 76, 14, '#eab308', '#713f12'],
        [505, 1015, 86, 16, '#d97706', '#451a03'],
        [372, 1680, 74, 14, '#f59e0b', '#78350f']
      ]
    : [
        [220, h * 0.45, 78, 14, '#d97706', '#6b3410'],
        [560, h * 0.55, 84, 16, '#b45309', '#451a03']
      ];
  for (const [gx, gy, gr, gt, c1, c2] of underGears) {
    drawUnderGlassGear(ctx, gx, gy, gr, gt, c1, c2);
  }

  // 5. Variniai garo vamzdžiai su tamsiu kontūru
  const drawSteamPipe = (x, y1, y2) => {
    ctx.save();
    const pg = ctx.createLinearGradient(x - 7, 0, x + 7, 0);
    pg.addColorStop(0, '#431407');
    pg.addColorStop(0.45, '#c2410c');
    pg.addColorStop(1, '#290d05');
    ctx.fillStyle = pg;
    ctx.strokeStyle = '#05070b';
    ctx.lineWidth = 2.5;
    ctx.fillRect(x - 6, y1, 12, y2 - y1);
    ctx.strokeRect(x - 6, y1, 12, y2 - y1);
    for (let y = y1 + 40; y < y2 - 20; y += 140) {
      ctx.fillStyle = '#d97706';
      rRect(ctx, x - 10, y - 4, 20, 8, 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  };
  drawSteamPipe(78, 240, h - 280);
  if (h >= 1500) drawSteamPipe(676, 280, h - 280);

  // Vakuuminės lempos (sodri gintarinė šviesa, be balto išdegimo)
  const tubes = h >= 1500 ? [[135, 290], [608, 290], [118, 1320], [625, 1320]] : [[115, 210], [685, 210]];
  for (const [tx, ty] of tubes) {
    ctx.save();
    const glow = ctx.createRadialGradient(tx, ty - 10, 2, tx, ty - 10, 26);
    glow.addColorStop(0, 'rgba(245, 158, 11, 0.38)');
    glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(tx, ty - 10, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#92400e';
    ctx.strokeStyle = '#05070b';
    ctx.lineWidth = 2;
    rRect(ctx, tx - 9, ty + 2, 18, 11, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(217, 119, 6, 0.35)';
    rRect(ctx, tx - 7, ty - 22, 14, 25, 7);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tx - 3, ty);
    ctx.lineTo(tx, ty - 14);
    ctx.lineTo(tx + 3, ty);
    ctx.stroke();
    ctx.restore();
  }

  if (h >= 1500) {
    // 6. Brangakmenio stiliaus šviesos įdėklai
    drawJewelInsert(ctx, 'arrow', 165, 1525, { tone: 'amber', radius: 22, angle: -0.2 });
    drawJewelInsert(ctx, 'arrow', 595, 1215, { tone: 'emerald', radius: 20, angle: 0.25 });
    drawJewelInsert(ctx, 'pill', cx, 1480, { tone: 'blue', width: 136, height: 30, label: 'TESLA CHARGE' });
    drawJewelInsert(ctx, 'star', cx, 1705, { tone: 'ruby', radius: 40, label: 'JACKPOT' });
    drawJewelInsert(ctx, 'pill', cx, 1815, { tone: 'amber', width: 130, height: 28, label: 'DIRBTUVĖS' });

    drawCallout(ctx, 'B-U-B-I-A-I', cx, 76, { color: '#fde68a', font: '800 12px Fredoka, Outfit, sans-serif' });
    drawCallout(ctx, 'GOLEM FORGE', cx, 255, { color: '#fdba74', font: '800 12px Fredoka, Outfit, sans-serif' });
    drawCallout(ctx, 'SEIFO LIUKAS', 602, 545, { color: '#6ee7b7', font: '800 11px Outfit, sans-serif' });
    drawCallout(ctx, 'TESLA PENTAGON', cx, 955, { color: '#7dd3fc', font: '800 12px Fredoka, Outfit, sans-serif' });
    drawCallout(ctx, 'CAPTIVE BELL', 605, 1265, { color: '#fde047', font: '800 11px Outfit, sans-serif' });
    drawCallout(ctx, 'QUIZ GEAR', 132, 1110, { color: '#7dd3fc', font: '800 11px Outfit, sans-serif' });
    drawCallout(ctx, 'SPIRAL PIPE', 162, 1575, { color: '#fdba74', font: '800 11px Outfit, sans-serif' });
    drawCallout(ctx, 'CENTER POST', cx, 2052, { color: '#fbbf24', font: '800 10px Outfit, sans-serif' });
  } else {
    drawJewelInsert(ctx, 'star', w * 0.5, h * 0.5, { tone: 'amber', radius: 64 });
    drawCallout(ctx, 'GEAR VAULT • ×2 BALLS', w * 0.5, 58, { color: '#fde68a', font: '800 16px Fredoka, Outfit, sans-serif' });
  }
  void rand;
}

// ==================== 3 STALAS: UGNIKALNIO LOBIŲ SALA IR KORALŲ URVAS ====================
function paintVolcanoArtwork(ctx, w, h, physics = null) {
  const rand = makePrng(30303);
  const cx = physics?.playCenterX ?? (h >= 1500 ? (w - 56) * 0.5 : w * 0.5);
  const laneLeft = physics?.plunger?.laneLeft ?? w - 80;

  if (h < 1500) {
    for (let i = 0; i < 5; i++) {
      const rx = 120 + i * 140;
      const beam = ctx.createLinearGradient(rx, 0, rx + 80, h * 0.85);
      beam.addColorStop(0, 'rgba(14, 165, 233, 0.16)');
      beam.addColorStop(1, 'rgba(16, 185, 129, 0)');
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
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawJewelInsert(ctx, 'star', w * 0.5, h * 0.48, { tone: 'emerald', radius: 74 });
    drawCallout(ctx, 'CORAL CAVE • ×5 PEARLS', w * 0.5, 64, { color: '#67e8f9', font: '800 16px Fredoka, Outfit, sans-serif' });
    return;
  }

  const rockBottom = Math.round(h * 0.37);
  const lagBottom = Math.round(h * 0.76);

  // 1. Bazalto uoliena viršuje, gili turkio lagūna viduryje ir sodrus tamsiai auksinis paplūdimys apačioje (be akinančios šviesios spalvos!)
  const topRock = ctx.createLinearGradient(0, 0, 0, rockBottom);
  topRock.addColorStop(0, '#1a0d0a');
  topRock.addColorStop(0.7, '#2e150e');
  topRock.addColorStop(1, '#123822');
  ctx.fillStyle = topRock;
  ctx.fillRect(24, 0, laneLeft - 24, rockBottom);

  const lagoonG = ctx.createLinearGradient(0, rockBottom, 0, lagBottom);
  lagoonG.addColorStop(0, '#0a4f68');
  lagoonG.addColorStop(0.55, '#087f8c');
  lagoonG.addColorStop(1, '#0d9488');
  ctx.fillStyle = lagoonG;
  ctx.fillRect(24, rockBottom, laneLeft - 24, lagBottom - rockBottom);

  const sandG = ctx.createLinearGradient(0, lagBottom, 0, h);
  sandG.addColorStop(0, '#6b3410');
  sandG.addColorStop(0.5, '#854414');
  sandG.addColorStop(1, '#4a2209');
  ctx.fillStyle = sandG;
  ctx.fillRect(24, lagBottom, laneLeft - 24, h - lagBottom);

  // Zonų skiriamieji juodi kontūrai
  ctx.strokeStyle = '#05070b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(24, rockBottom);
  ctx.lineTo(laneLeft, rockBottom);
  ctx.moveTo(24, lagBottom);
  ctx.lineTo(laneLeft, lagBottom);
  ctx.stroke();

  // 2. Tekančios magmos upės su juodu kontūru nuo kraterio žemyn
  ctx.save();
  ctx.lineCap = 'round';
  const lavaStreams = [
    [[cx, 290], [cx - 120, 410], [cx - 210, 560], [cx - 260, rockBottom + 40]],
    [[cx, 290], [cx + 120, 410], [cx + 210, 560], [cx + 260, rockBottom + 40]],
    [[cx, 305], [cx - 34, 480], [cx, rockBottom + 10]]
  ];
  for (const pts of lavaStreams) {
    ctx.strokeStyle = '#090403';
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();

    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 10;
    ctx.stroke();

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }
  ctx.restore();

  // 3. Džiunglių smaragdiniai palmės lapai su tamsiais kontūrais
  ctx.save();
  const fronds = [
    [62, Math.round(h * 0.56), 0.35],
    [62, Math.round(h * 0.72), 0.25],
    [62, Math.round(h * 0.84), 0.4],
    [laneLeft - 42, Math.round(h * 0.54), Math.PI - 0.35],
    [laneLeft - 42, Math.round(h * 0.7), Math.PI - 0.25],
    [laneLeft - 42, Math.round(h * 0.86), Math.PI - 0.4]
  ];
  for (const [fx, fy, ang] of fronds) {
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(ang);
    ctx.fillStyle = 'rgba(6, 95, 70, 0.72)';
    ctx.strokeStyle = '#05070b';
    ctx.lineWidth = 2.5;
    for (let k = -2; k <= 2; k++) {
      ctx.save();
      ctx.rotate(k * 0.24);
      ctx.beginPath();
      ctx.ellipse(56, 0, 54, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.restore();

  // 4. Judančios Lobių Skrynios bėgio griovelis lagūnoje
  const trackY = Math.round(h * 0.61);
  ctx.save();
  ctx.strokeStyle = '#05070b';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = -20; i <= 20; i++) {
    const t = (i / 20) * (Math.PI * 0.5);
    const px = cx + Math.sin(t) * 175;
    const py = trackY + (1 - Math.cos(t * 2)) * 14;
    if (i === -20) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.restore();

  // 5. Brangakmenio stiliaus šviesos įdėklai (Jewel Inserts)
  drawJewelInsert(ctx, 'pill', cx, rockBottom + 32, { tone: 'ruby', width: 124, height: 28, label: 'LAVA RUSH' });
  drawJewelInsert(ctx, 'arrow', cx - 225, Math.round(h * 0.75), { tone: 'emerald', radius: 22, angle: -0.22 });
  drawJewelInsert(ctx, 'arrow', cx + 225, Math.round(h * 0.72), { tone: 'amber', radius: 22, angle: 0.22 });
  drawJewelInsert(ctx, 'pill', cx, Math.round(h * 0.78), { tone: 'emerald', width: 120, height: 28, label: 'TIKI LOBIS' });
  drawJewelInsert(ctx, 'star', cx, Math.round(h * 0.85), { tone: 'amber', radius: 42, label: 'JACKPOT' });

  // 6. Aiškūs lentos užrašai
  drawCallout(ctx, 'L-A-V-A', cx, 74, { color: '#fbbf24', font: '800 12px Fredoka, Outfit, sans-serif' });
  drawCallout(ctx, 'VOLCANO CRATER', cx, 224, { color: '#fca5a5', font: '800 12px Fredoka, Outfit, sans-serif' });
  drawCallout(ctx, 'TREASURE TRACK', cx, trackY + 46, { color: '#fde68a', font: '800 12px Fredoka, Outfit, sans-serif' });
  drawCallout(ctx, 'VINE RAMP', 152, Math.round(h * 0.83), { color: '#6ee7b7', font: '800 11px Outfit, sans-serif' });
  drawCallout(ctx, 'MAGMA RAMP', laneLeft - 148, Math.round(h * 0.79), { color: '#fdba74', font: '800 11px Outfit, sans-serif' });
  drawCallout(ctx, 'JUNGLE QUIZ', laneLeft - 115, Math.round(h * 0.89), { color: '#fde68a', font: '800 11px Outfit, sans-serif' });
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
export function paintPlayfieldArt(ctx, physics, opts = {}) {
  const w = physics.width;
  const h = physics.height;
  const id = physics.table?.id || 'station';
  const theme = physics.table?.theme || {};
  const for3D = Boolean(opts?.for3D);

  // 1. Pagrindinis kabinos fonas (sodrus, be išdegimo)
  const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
  baseGrad.addColorStop(0, theme.bgTop || '#0b132b');
  baseGrad.addColorStop(0.5, theme.bgMid || '#0a1024');
  baseGrad.addColorStop(1, theme.bgBot || '#05070e');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. Rastrinė PNG/WebP tekstūra (tik 2D atsarginiam režimui; 3D režime krauna materials3d.js)
  const rasterImg = !for3D && h >= 1500 ? preloadTableSkin(id) : null;
  if (rasterImg && rasterImg.complete && rasterImg.naturalWidth > 0) {
    ctx.drawImage(rasterImg, 0, 0, w, h);
  } else {
    if (id === 'station' || id === 'zero_g_reactor') {
      paintStationArtwork(ctx, w, h, physics);
    } else if (id === 'workshop' || id === 'gear_vault') {
      paintWorkshopArtwork(ctx, w, h, physics);
    } else if (id === 'asteroid_shooter') {
      paintAsteroidShooterArtwork(ctx, w, h);
    } else if (id === 'train_tunnel') {
      paintTrainTunnelArtwork(ctx, w, h);
    } else if (id === 'lava_minecarts') {
      paintLavaMinecartsArtwork(ctx, w, h);
    } else {
      paintVolcanoArtwork(ctx, w, h, physics);
    }

    // 6. Apatinė dekoratyvinė pinbolo panelė (Apron), kai piešiama 2D versija
    if (!for3D && h >= 1500) {
      paintLowerApron(ctx, physics);
    }
  }

  // 3. Šoninės kabinos juostos (tik 2D režimui; 3D režime jas pakeičia matinis juodas korpusas)
  if (!for3D) {
    for (const sx of [0, w - 24]) {
      const railG = ctx.createLinearGradient(sx, 0, sx + 24, 0);
      railG.addColorStop(0, '#070a12');
      railG.addColorStop(0.5, '#111827');
      railG.addColorStop(1, '#05070c');
      ctx.fillStyle = railG;
      ctx.fillRect(sx, 0, 24, h);

      ctx.fillStyle = '#03050a';
      ctx.fillRect(sx + 6, 220, 12, h - 280);
    }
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
