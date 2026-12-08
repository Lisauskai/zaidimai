// ==================== 3 AUKŠTŲ SKLANDŽIAI SEKANTI KAMERA IR MINI-ŽEMĖLAPIS ====================
import { TABLE_WIDTH, TABLE_HEIGHT } from './physics.js?v=20261207q';

export const FLOORS = [
  { id: 3, name: '3 aukštas', shortLabel: '3A', yMin: 0, yMax: 750, color: '#34d399' },
  { id: 2, name: '2 aukštas', shortLabel: '2A', yMin: 750, yMax: 1450, color: '#a78bfa' },
  { id: 1, name: '1 aukštas', shortLabel: '1A', yMin: 1450, yMax: 2200, color: '#38bdf8' }
];

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

export function getTableFloors(tableOrFloors, height = TABLE_HEIGHT) {
  if (Array.isArray(tableOrFloors) && tableOrFloors.length > 0) return tableOrFloors;
  if (Array.isArray(tableOrFloors?.floorZones) && tableOrFloors.floorZones.length > 0) {
    return tableOrFloors.floorZones;
  }
  const h = Number(tableOrFloors?.geometry?.height ?? height) || TABLE_HEIGHT;
  if (h >= 2000) return FLOORS;
  const mid = Math.round(h * 0.46);
  return [
    { id: 2, name: '2 aukštas', shortLabel: '2A', yMin: 0, yMax: mid, color: '#34d399' },
    { id: 1, name: '1 aukštas', shortLabel: '1A', yMin: mid, yMax: h, color: '#38bdf8' }
  ];
}

export function getFloorForY(y, floors = FLOORS) {
  const list = Array.isArray(floors) && floors.length > 0 ? floors : FLOORS;
  for (const fl of list) {
    if (y >= fl.yMin && y < fl.yMax) return fl;
  }
  return list[list.length - 1];
}

export class PinballCamera {
  constructor(tableWidth = TABLE_WIDTH, tableHeight = TABLE_HEIGHT, floorZones = null) {
    this.tableWidth = tableWidth;
    this.tableHeight = tableHeight;
    this.floors = getTableFloors(floorZones, tableHeight);
    this.viewW = 600;
    this.viewH = 820;
    this.scale = this.viewW / this.tableWidth;
    this.visibleWorldH = this.viewH / this.scale;

    this.y = Math.max(0, this.tableHeight - this.visibleWorldH);
    this.shakeX = 0;
    this.shakeY = 0;
    this.shakeTime = 0;
    this.shakeDuration = 0.2;
    this.shakeIntensity = 0;
  }

  setTableBounds(tableWidth, tableHeight, floorZones = null) {
    this.tableWidth = Math.max(200, Number(tableWidth) || TABLE_WIDTH);
    this.tableHeight = Math.max(200, Number(tableHeight) || TABLE_HEIGHT);
    this.floors = getTableFloors(floorZones, this.tableHeight);
    this.resize(this.viewW, this.viewH);
  }

  resize(viewW, viewH) {
    this.viewW = Math.max(120, Number(viewW) || 600);
    this.viewH = Math.max(160, Number(viewH) || 820);
    this.scale = Math.min(this.viewW / this.tableWidth, this.viewH / Math.min(this.tableHeight, this.viewH / (this.viewW / this.tableWidth)));
    // Pagrindinis pritaikymas pagal plotį, o kompaktiškuose slaptuose kambariuose telpa visas aukštis
    if (this.tableHeight <= 1150) {
      this.scale = Math.min(this.viewW / this.tableWidth, this.viewH / this.tableHeight);
    } else {
      this.scale = this.viewW / this.tableWidth;
    }
    this.visibleWorldH = this.viewH / this.scale;
    const maxY = Math.max(0, this.tableHeight - this.visibleWorldH);
    this.y = clamp(this.y, 0, maxY);
  }

  snapToBottom() {
    const maxY = Math.max(0, this.tableHeight - this.visibleWorldH);
    this.y = maxY;
  }

  centerOnRoom() {
    this.y = 0;
    this.shakeX = 0;
    this.shakeY = 0;
    this.shakeTime = 0;
    this.shakeIntensity = 0;
  }

  snapToY(worldY) {
    const maxY = Math.max(0, this.tableHeight - this.visibleWorldH);
    this.y = clamp((Number(worldY) || 0) - this.visibleWorldH * 0.45, 0, maxY);
  }

  addShake(intensity = 6, duration = 0.2) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeDuration = Math.max(0.05, duration);
    this.shakeTime = this.shakeDuration;
  }

  pickTargetBall(balls) {
    if (!Array.isArray(balls) || balls.length === 0) return null;
    if (balls.length === 1) return balls[0];
    let lowest = balls[0];
    for (let i = 1; i < balls.length; i++) {
      if (balls[i].y > lowest.y) lowest = balls[i];
    }
    return lowest;
  }

  update(balls, dt) {
    const maxY = Math.max(0, this.tableHeight - this.visibleWorldH);
    if (maxY <= 0) {
      this.y = 0;
    } else {
      const targetBall = this.pickTargetBall(balls);
      let desiredY = maxY;
      if (targetBall) {
        const leadY = clamp(targetBall.vy * 0.18, -145, 175);
        const focusY = targetBall.y + leadY;
        desiredY = clamp(focusY - this.visibleWorldH * 0.58, 0, maxY);
      }
      const smooth = 1 - Math.exp(-8.5 * Math.min(dt || 0.016, 0.05));
      this.y += (desiredY - this.y) * smooth;
      this.y = clamp(this.y, 0, maxY);
    }

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - (dt || 0.016));
      const ratio = this.shakeTime / this.shakeDuration;
      const mag = this.shakeIntensity * ratio;
      this.shakeX = (Math.random() - 0.5) * 2 * mag;
      this.shakeY = (Math.random() - 0.5) * 2 * mag;
      if (this.shakeTime <= 0) {
        this.shakeIntensity = 0;
        this.shakeX = 0;
        this.shakeY = 0;
      }
    }
  }

  applyTransform(ctx) {
    const offsetX = Math.max(0, (this.viewW - this.tableWidth * this.scale) * 0.5);
    const offsetY =
      this.tableHeight <= 1150
        ? Math.max(0, (this.viewH - this.tableHeight * this.scale) * 0.5)
        : 0;
    ctx.translate(offsetX, offsetY);
    ctx.scale(this.scale, this.scale);
    ctx.translate(this.shakeX, -this.y + this.shakeY);
  }

  drawMiniMap(ctx, balls) {
    if (this.tableHeight < 1500) return;

    const mapW = clamp(this.viewW * 0.055, 22, 34);
    const mapH = Math.min(186, Math.max(120, this.viewH * 0.28));
    const padRight = 10;
    const padTop = 14;
    const x0 = this.viewW - mapW - padRight;
    const y0 = padTop;

    ctx.save();

    ctx.fillStyle = 'rgba(8, 15, 36, 0.78)';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x0, y0, mapW, mapH, 8);
    ctx.fill();
    ctx.stroke();

    for (const fl of this.floors || FLOORS) {
      const fy1 = y0 + (fl.yMin / this.tableHeight) * mapH;
      const fy2 = y0 + (fl.yMax / this.tableHeight) * mapH;
      ctx.fillStyle = `${fl.color}1a`;
      ctx.fillRect(x0 + 2, fy1 + 1, mapW - 4, fy2 - fy1 - 2);

      if (fl.yMin > 0) {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x0 + 3, fy1);
        ctx.lineTo(x0 + mapW - 3, fy1);
        ctx.stroke();
      }

      ctx.fillStyle = fl.color;
      ctx.font = '700 9px Outfit, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(fl.shortLabel, x0 + mapW * 0.5, (fy1 + fy2) * 0.5);
    }

    const vpY = y0 + (this.y / this.tableHeight) * mapH;
    const vpH = Math.min(mapH, (this.visibleWorldH / this.tableHeight) * mapH);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(x0 + 1.5, vpY + 1, mapW - 3, Math.max(10, vpH - 2), 4);
    ctx.fill();
    ctx.stroke();

    if (Array.isArray(balls)) {
      for (const b of balls) {
        const bx = x0 + clamp(b.x / this.tableWidth, 0.08, 0.92) * mapW;
        const by = y0 + clamp(b.y / this.tableHeight, 0.02, 0.98) * mapH;
        ctx.fillStyle = b.layer === 1 ? '#22d3ee' : '#fde047';
        ctx.shadowColor = b.layer === 1 ? '#22d3ee' : '#fde047';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(bx, by, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }
}

/**
 * Apskaičiuoja 3D perspektyvinės kameros atstumą ir griežtas Z ribas, kad
 * viršutinis korpuso skydas (Backboard) remtųsi į ekrano viršų ir niekada
 * nesimatytų tuščios erdvės virš stalo.
 */
export function computeCamera3DBounds(opts = {}) {
  const tableWidth = Math.max(200, Number(opts.tableWidth) || TABLE_WIDTH);
  const tableHeight = Math.max(200, Number(opts.tableHeight) || TABLE_HEIGHT);
  const viewW = Math.max(120, Number(opts.viewW) || 600);
  const viewH = Math.max(160, Number(opts.viewH) || 820);
  const fovDeg = Number(opts.fovDeg) || 40;
  const tiltDeg = Number(opts.tiltDeg) || 44;
  const backboardTopY = Number.isFinite(opts.backboardTopY) ? opts.backboardTopY : 1.85;
  const lookY = Number.isFinite(opts.lookY) ? opts.lookY : 0.12;
  const lookOffsetZ = Number.isFinite(opts.lookOffsetZ) ? opts.lookOffsetZ : 0.55;
  const scale = Number(opts.scale) || 0.01;

  const aspect = Math.max(0.42, viewW / Math.max(1, viewH));
  const halfFov = ((fovDeg * Math.PI) / 180) * 0.5;
  const tanHalfFov = Math.tan(halfFov);
  const halfTableW = tableWidth * scale * 0.5 + 0.34;
  const halfTableH = tableHeight * scale * 0.5;
  const minWidthDist = halfTableW / (aspect * tanHalfFov);

  let dist;
  if (tableHeight <= 1150) {
    const fitHeightDist = (tableHeight * scale * 0.55) / tanHalfFov;
    dist = clamp(Math.max(minWidthDist, fitHeightDist), 10.0, 21.5);
  } else {
    dist = clamp(minWidthDist, 9.8, 20.5);
  }

  const tiltRad = (tiltDeg * Math.PI) / 180;
  const camY = dist * Math.cos(tiltRad);
  const camZOffset = dist * Math.sin(tiltRad);
  const pitch = Math.atan2(camY - lookY, camZOffset + lookOffsetZ);
  const topAngle = Math.max(0.08, pitch - halfFov);
  const botAngle = Math.min(Math.PI * 0.495, pitch + halfFov);

  const topReach = Math.max(0, (camY - backboardTopY) / Math.tan(topAngle) - camZOffset);
  const botReach = Math.max(0, camZOffset - (camY - 0.22) / Math.tan(botAngle));

  const zBackboard = -halfTableH - 0.12;
  const zApron = halfTableH + 0.32;
  const minZ = zBackboard + topReach + 0.08;
  const maxZ = zApron - botReach;

  const clampZ = (rawZ) => {
    const val = Number.isFinite(rawZ) ? rawZ : minZ;
    if (minZ <= maxZ) return clamp(val, minZ, maxZ);
    return minZ;
  };

  return {
    dist,
    minZ,
    maxZ,
    camY,
    camZOffset,
    pitch,
    topAngle,
    botAngle,
    topReach,
    botReach,
    zBackboard,
    zApron,
    clampZ
  };
}
