// ==================== ANTIGRAVITACIJOS PINBOLAS – 12x SUB-STEP FIZIKOS VARIKLIS ====================
// Švarus, matematiškai stabilus 2D pinbolo variklis be išorinių bibliotekų ir be DOM priklausomybių.
// Palaiko 12 fizikos sub-žingsnių, kapsulines menteles su swept CCD, dviaukštes rampas (layer 0 <-> 1),
// besisukančius krumpliaračius, teleportus, kickback, bosus, kristalus ir slaptuosius kambarius.

export const TABLE_WIDTH = 800;
export const TABLE_HEIGHT = 2200;
export const SUB_STEPS = 12;
export const MAX_DT = 1 / 60;
export const DEFAULT_BALL_RADIUS = 13;
export const DEFAULT_MAX_SPEED = 2600;
export const DEFAULT_GRAVITY_Y = 900;
export const MAX_ACTIVE_BALLS = 3;
export const MULTIBALL_COOLDOWN = 12;
export const QUIZ_HOLE_COOLDOWN = 120;
export const QUIZ_HOLE_WARMUP = 35;
export const QUIZ_RECHARGING_SCORE = 500;
export const MOVING_TOY_ROOM_COOLDOWN = 90;
export const MOVING_TOY_HIT_STEPS = Object.freeze([3, 5, 7]);

export function getMovingToyHitsRequired(unlockedCount = 0, steps = MOVING_TOY_HIT_STEPS) {
  const list = Array.isArray(steps) && steps.length > 0 ? steps : MOVING_TOY_HIT_STEPS;
  const idx = Math.max(0, Math.min(list.length - 1, Math.floor(Number(unlockedCount) || 0)));
  return Math.max(1, Number(list[idx]) || 3);
}

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function isFiniteNum(v) {
  return typeof v === 'number' && Number.isFinite(v);
}

/**
 * Sugeneruoja lanko atkarpų masyvą (apskritimui arba elipsei) fizikos sienelėms.
 */
export function arcToSegments(cx, cy, rx, ry, startAngle, endAngle, steps = 24, opts = {}) {
  const segs = [];
  const count = Math.max(2, Math.floor(steps));
  let prevX = cx + Math.cos(startAngle) * rx;
  let prevY = cy + Math.sin(startAngle) * ry;
  for (let i = 1; i <= count; i++) {
    const t = i / count;
    const ang = startAngle + (endAngle - startAngle) * t;
    const x = cx + Math.cos(ang) * rx;
    const y = cy + Math.sin(ang) * ry;
    segs.push({
      x1: prevX,
      y1: prevY,
      x2: x,
      y2: y,
      restitution: opts.restitution ?? 0.55,
      friction: opts.friction ?? 0.02,
      layer: opts.layer ?? 0,
      color: opts.color || null,
      isArch: Boolean(opts.isArch)
    });
    prevX = x;
    prevY = y;
  }
  return segs;
}

/**
 * Sugeneruoja dinaminės 2 arba 3 aukštų pinbolo kabinos sienas, lanką, spyruoklės takelį ir vienpusius vartelius.
 */
export function createStandardCabinet(themeColor = '#38bdf8', width = TABLE_WIDTH, height = TABLE_HEIGHT) {
  const w = Math.max(400, Number(width) || TABLE_WIDTH);
  const h = Math.max(900, Number(height) || TABLE_HEIGHT);
  const laneRight = w - 24;
  const laneLeft = laneRight - 56;
  const plungerX = laneLeft + 28;
  const playCenterX = (24 + laneLeft) * 0.5;
  const archRx = (w - 48) * 0.5;
  const archRy = Math.min(232, Math.round(h * 0.13));
  const archCy = archRy + 28;

  const topArch = arcToSegments(w * 0.5, archCy, archRx, archRy, Math.PI, Math.PI * 2, 32, {
    restitution: 0.52,
    friction: 0.015,
    isArch: true,
    color: themeColor
  });

  const walls = [
    ...topArch,
    // Išorinės kabinos sienos
    { x1: 24, y1: archCy, x2: 24, y2: h - 60, restitution: 0.48, color: themeColor },
    { x1: laneRight, y1: archCy, x2: laneRight, y2: h - 60, restitution: 0.48, color: themeColor },
    // Spyruoklės takelis (sandariai sujungtas su dešiniuoju piltuvu ties h - 60)
    { x1: laneLeft, y1: archCy + 30, x2: laneLeft, y2: h - 60, restitution: 0.45, color: '#818cf8' },
    { x1: laneLeft, y1: h - 80, x2: laneRight, y2: h - 80, restitution: 0.3, color: '#818cf8' },
    // Dugno piltuvas
    { x1: 24, y1: h - 60, x2: playCenterX - 127, y2: h + 10, restitution: 0.3, color: '#1e293b' },
    { x1: laneLeft, y1: h - 60, x2: playCenterX + 128, y2: h + 10, restitution: 0.3, color: '#1e293b' }
  ];

  const oneWayGates = [
    {
      x1: laneLeft,
      y1: archCy + 30,
      x2: laneRight,
      y2: archCy,
      allowDir: { x: -0.47, y: -0.88 },
      restitution: 0.45,
      layer: 0
    }
  ];

  const plunger = {
    x: plungerX,
    y: h - 175,
    wallLeft: 24,
    laneLeft,
    laneRight,
    laneTop: archCy + 20,
    restY: h - 175,
    maxPull: 85,
    minLaunchSpeed: 1150,
    maxLaunchSpeed: 2350
  };

  return {
    walls,
    oneWayGates,
    plunger,
    drainY: h - 15,
    playCenterX,
    wallLeft: 24,
    laneLeft,
    laneRight,
    archCy,
    archRx,
    archRy
  };
}

/**
 * Apskaičiuoja tikslią liestinę (tangent) kreipiančiojo bėgio atkarpą nuo startX tiesiai ant
 * siaurėjančios mentelės paviršiaus be jokio laiptelio ar kišenės.
 */
export function createFlipperGuideWall(flipper, startX, opts = {}) {
  const R0 = flipper.baseRadius ?? 14;
  const R1 = flipper.tipRadius ?? 8;
  const L = Math.max(20, flipper.length ?? 110);
  const delta = Math.asin(clamp((R0 - R1) / L, -0.5, 0.5));
  const isLeft = flipper.side === 'left';
  const inverted = Boolean(opts.inverted);

  let alpha;
  if (isLeft) {
    alpha = inverted ? -flipper.restAngle : flipper.restAngle;
  } else {
    alpha = inverted ? flipper.restAngle - Math.PI : Math.PI - flipper.restAngle;
  }
  const theta = alpha + delta;
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const tanT = Math.tan(theta);

  const tx = isLeft ? flipper.x + R0 * sinT : flipper.x - R0 * sinT;
  const ty = inverted ? flipper.y + R0 * cosT : flipper.y - R0 * cosT;
  const dx = isLeft ? tx - startX : startX - tx;
  const y1 = inverted ? ty + dx * tanT : ty - dx * tanT;

  return {
    x1: startX,
    y1: Number(y1.toFixed(2)),
    x2: Number(tx.toFixed(2)),
    y2: Number(ty.toFixed(2)),
    restitution: opts.restitution ?? 0.38,
    friction: opts.friction ?? 0.015,
    layer: opts.layer ?? (flipper.layer ?? 0),
    isFlipperGuide: true,
    color: opts.color || flipper.color || '#38bdf8'
  };
}

/**
 * Pagal dviaukštės rampos centro linijos taškus sugeneruoja kairiąją ir dešiniąją layer: 1 apsaugines sieneles.
 */
export function polylineToRampWalls(points, width, opts = {}) {
  if (!Array.isArray(points) || points.length < 2) return [];
  const half = Math.max(16, (Number(width) || 44) * 0.5);
  const leftPts = [];
  const rightPts = [];

  const segNormals = [];
  for (let i = 0; i < points.length - 1; i++) {
    const dx = points[i + 1].x - points[i].x;
    const dy = points[i + 1].y - points[i].y;
    const len = Math.hypot(dx, dy) || 1;
    segNormals.push({ x: -dy / len, y: dx / len });
  }

  for (let i = 0; i < points.length; i++) {
    let nx = 0;
    let ny = 0;
    if (i === 0) {
      nx = segNormals[0].x;
      ny = segNormals[0].y;
    } else if (i === points.length - 1) {
      nx = segNormals[segNormals.length - 1].x;
      ny = segNormals[segNormals.length - 1].y;
    } else {
      const n1 = segNormals[i - 1];
      const n2 = segNormals[i];
      const mx = n1.x + n2.x;
      const my = n1.y + n2.y;
      const mLen = Math.hypot(mx, my);
      if (mLen > 0.001) {
        const ux = mx / mLen;
        const uy = my / mLen;
        const dot = ux * n1.x + uy * n1.y;
        const scale = clamp(1 / Math.max(0.55, dot), 1, 1.75);
        nx = ux * scale;
        ny = uy * scale;
      } else {
        nx = n1.x;
        ny = n1.y;
      }
    }
    leftPts.push({ x: points[i].x + nx * half, y: points[i].y + ny * half });
    rightPts.push({ x: points[i].x - nx * half, y: points[i].y - ny * half });
  }

  const walls = [];
  const baseProps = {
    restitution: opts.restitution ?? 0.45,
    friction: opts.friction ?? 0.02,
    layer: opts.layer ?? 1,
    isRampWall: true,
    rampId: opts.rampId || null,
    color: opts.color || '#38bdf8'
  };

  for (let i = 0; i < points.length - 1; i++) {
    walls.push({
      x1: leftPts[i].x,
      y1: leftPts[i].y,
      x2: leftPts[i + 1].x,
      y2: leftPts[i + 1].y,
      ...baseProps
    });
    walls.push({
      x1: rightPts[i].x,
      y1: rightPts[i].y,
      x2: rightPts[i + 1].x,
      y2: rightPts[i + 1].y,
      ...baseProps
    });
  }

  return walls;
}

function closestPointOnSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-8) {
    return { x: x1, y: y1, t: 0, dx: 0, dy: 0, lenSq: 0 };
  }
  const t = clamp(((px - x1) * dx + (py - y1) * dy) / lenSq, 0, 1);
  return {
    x: x1 + dx * t,
    y: y1 + dy * t,
    t,
    dx,
    dy,
    lenSq
  };
}

function distanceToPolyline(px, py, points) {
  let minDistSq = Infinity;
  let bestSegIdx = -1;
  let bestT = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const cp = closestPointOnSegment(px, py, points[i].x, points[i].y, points[i + 1].x, points[i + 1].y);
    const dx = px - cp.x;
    const dy = py - cp.y;
    const dSq = dx * dx + dy * dy;
    if (dSq < minDistSq) {
      minDistSq = dSq;
      bestSegIdx = i;
      bestT = cp.t;
    }
  }
  return {
    dist: minDistSq === Infinity ? Infinity : Math.sqrt(minDistSq),
    segIdx: bestSegIdx,
    t: bestT
  };
}

function segmentsIntersect(ax, ay, bx, by, cx, cy, dx, dy) {
  const rX = bx - ax;
  const rY = by - ay;
  const sX = dx - cx;
  const sY = dy - cy;
  const denom = rX * sY - rY * sX;
  if (Math.abs(denom) < 1e-8) return false;
  const qpx = cx - ax;
  const qpy = cy - ay;
  const t = (qpx * sY - qpy * sX) / denom;
  const u = (qpx * rY - qpy * rX) / denom;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1;
}

export class PinballPhysics {
  constructor(tableDef, options = {}) {
    this.table = tableDef || {};
    const geo = this.table.geometry || this.table;

    this.width = Number(this.table.width ?? geo.width) || TABLE_WIDTH;
    this.height = Number(this.table.height ?? geo.height) || TABLE_HEIGHT;
    this.ballRadius = Number(options.ballRadius ?? this.table.ballRadius ?? geo.ballRadius) || DEFAULT_BALL_RADIUS;
    this.maxSpeed = Number(options.maxSpeed ?? this.table.maxSpeed ?? geo.maxSpeed) || DEFAULT_MAX_SPEED;
    this.gravityX = Number(options.gravityX ?? this.table.gravityX ?? geo.gravityX ?? 0);
    this.gravityY = Number(options.gravityY ?? this.table.gravity ?? geo.gravityY ?? DEFAULT_GRAVITY_Y);
    this.fluidDrag = Number(this.table.fluidDrag ?? geo.fluidDrag ?? 0);
    this.noDrain = Boolean(this.table.noDrain || geo.noDrain);
    this.drainY = Number(this.table.drainY ?? geo.drainY) || this.height - 15;
    this.simTime = 0;
    this.multiballCooldown = 0;
    this.maxActiveBalls = Number(options.maxActiveBalls) || MAX_ACTIVE_BALLS;

    const rawBF = geo.bounceFloor || this.table.bounceFloor || null;
    this.bounceFloor = rawBF
      ? {
          y: Number(rawBF.y) || this.height - 68,
          x1: Number(rawBF.x1 ?? rawBF.xMin) || 245,
          x2: Number(rawBF.x2 ?? rawBF.xMax) || 555,
          minSpeedY: Number(rawBF.minSpeedY) || 1080,
          maxSpeedY: Number(rawBF.maxSpeedY) || 1180,
          color: rawBF.color || '#38bdf8',
          label: rawBF.label || '⚡ ENERGIJOS BATUTAS ⚡',
          flash: 0,
          lastHitX: this.width * 0.5
        }
      : null;

    const rawPlunger = geo.plunger || this.table.plunger;
    this.hasPlunger = rawPlunger !== null && rawPlunger !== undefined;
    const pCfg = rawPlunger || {};
    this.wallLeft = Number(geo.wallLeft ?? pCfg.wallLeft) || 24;
    this.archRx = (this.width - 48) * 0.5;
    this.archRy = Math.min(232, Math.round(this.height * 0.13));
    this.archCy = this.archRy + 28;
    this.plunger = {
      x: Number(pCfg.x) || this.width - 52,
      y: Number(pCfg.y) || this.height - 175,
      laneLeft: Number(pCfg.laneLeft) || this.width - 80,
      laneRight: Number(pCfg.laneRight) || this.width - 24,
      laneTop: Number(pCfg.laneTop) || 280,
      restY: Number(pCfg.restY) || this.height - 175,
      maxPull: Number(pCfg.maxPull) || 85,
      minLaunchSpeed: Number(pCfg.minLaunchSpeed) || 1150,
      maxLaunchSpeed: Number(pCfg.maxLaunchSpeed) || 2350,
      pull: 0,
      charging: false
    };
    this.playCenterX = this.hasPlunger ? (this.wallLeft + this.plunger.laneLeft) * 0.5 : this.width * 0.5;

    this.boostPads = (geo.boostPads || []).map((bp, idx) => ({
      id: bp.id || `boost_${idx}`,
      x: Number(bp.x) || this.playCenterX,
      y: Number(bp.y) || this.height * 0.72,
      radius: Number(bp.radius) || 34,
      boostVy: Number(bp.boostVy) || -1320,
      vxDamp: Number.isFinite(bp.vxDamp) ? bp.vxDamp : 0.45,
      maxTriggerVy: Number.isFinite(bp.maxTriggerVy) ? bp.maxTriggerVy : 180,
      cooldownTime: Number(bp.cooldownTime) || 0.45,
      score: Number(bp.score) || 350,
      color: bp.color || '#22d3ee',
      label: bp.label || 'TURBO',
      layer: bp.layer ?? 0,
      cooldown: 0,
      flash: 0
    }));

    this.ramps = (geo.ramps || []).map((r) => {
      const rawDx = r.entry?.dirX ?? 0;
      const rawDy = r.entry?.dirY ?? -1;
      const dirLen = Math.hypot(rawDx, rawDy) || 1;
      const width = Number(r.width) || 48;
      return {
        ...r,
        width,
        halfWidth: Math.max(16, width * 0.5),
        points: (r.points || []).map((p) => ({ x: p.x, y: p.y })),
        entry: {
          x: r.entry?.x ?? 0,
          y: r.entry?.y ?? 0,
          radius: r.entry?.radius ?? 30,
          minSpeed: r.entry?.minSpeed ?? 180,
          dirX: rawDx / dirLen,
          dirY: rawDy / dirLen
        },
        exit: {
          x: r.exit?.x ?? 0,
          y: r.exit?.y ?? 0,
          radius: r.exit?.radius ?? 32,
          dirX: r.exit?.dirX,
          dirY: r.exit?.dirY
        },
        score: Number(r.score) || 350,
        flash: 0
      };
    });
    this._rampMap = new Map(this.ramps.map((r) => [r.id, r]));

    const baseWalls = (geo.walls || []).map((w) => ({
      x1: w.x1,
      y1: w.y1,
      x2: w.x2,
      y2: w.y2,
      restitution: w.restitution ?? 0.55,
      friction: w.friction ?? 0.02,
      layer: w.layer ?? 0,
      color: w.color || null,
      isArch: Boolean(w.isArch),
      isRampWall: Boolean(w.isRampWall),
      isFlipperGuide: Boolean(w.isFlipperGuide),
      rampId: w.rampId || null
    }));

    const autoRampWalls = [];
    for (const ramp of this.ramps) {
      if (ramp.autoWalls !== false && ramp.points.length >= 2) {
        autoRampWalls.push(
          ...polylineToRampWalls(ramp.points, ramp.width || 48, {
            layer: 1,
            rampId: ramp.id,
            color: ramp.color || '#38bdf8',
            restitution: 0.2,
            friction: 0.005
          })
        );
      }
    }
    this.walls = [...baseWalls, ...autoRampWalls];

    this.posts = (geo.posts || []).map((p) => ({
      id: p.id || 'post',
      x: p.x,
      y: p.y,
      radius: p.radius || 15,
      restitution: p.restitution ?? 0.85,
      impulse: p.impulse ?? 380,
      score: Number(p.score) || 40,
      color: p.color || '#f59e0b',
      layer: p.layer ?? 0,
      flash: 0,
      cooldown: 0
    }));

    const rawCP = geo.centerPost || null;
    this.centerPost = rawCP
      ? {
          id: rawCP.id || 'center_post',
          x: rawCP.x ?? 372,
          y: rawCP.y ?? 2088,
          radius: rawCP.radius || 15,
          duration: Number(rawCP.duration) || 15,
          chargeGoal: Number(rawCP.chargeGoal) || 3,
          impulse: Number(rawCP.impulse) || 580,
          score: Number(rawCP.score) || 80,
          color: rawCP.color || '#fbbf24',
          layer: rawCP.layer ?? 0,
          active: Boolean(rawCP.active),
          timeLeft: rawCP.active ? Number(rawCP.duration) || 15 : 0,
          charge: 0,
          rise: rawCP.active ? 1 : 0,
          flash: 0,
          hitCooldown: 0
        }
      : null;

    this.captiveBalls = (geo.captiveBalls || []).map((cb) => {
      const dx = cb.x2 - cb.x1;
      const dy = cb.y2 - cb.y1;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const px = -uy;
      const py = ux;
      const radius = cb.radius || 13;
      const laneWidth = cb.laneWidth || 36;
      const halfW = laneWidth * 0.5;
      const restT = clamp(cb.restT ?? 0.22, 0.1, 0.5);
      const minS = restT * len;
      const maxS = Math.max(minS + 16, len - radius - 4);
      const layer = cb.layer ?? 0;
      const wallCol = cb.color || '#fbbf24';

      this.walls.push(
        {
          x1: cb.x1 + px * halfW,
          y1: cb.y1 + py * halfW,
          x2: cb.x2 + px * halfW,
          y2: cb.y2 + py * halfW,
          restitution: 0.45,
          friction: 0.015,
          layer,
          color: wallCol
        },
        {
          x1: cb.x1 - px * halfW,
          y1: cb.y1 - py * halfW,
          x2: cb.x2 - px * halfW,
          y2: cb.y2 - py * halfW,
          restitution: 0.45,
          friction: 0.015,
          layer,
          color: wallCol
        },
        {
          x1: cb.x2 + px * halfW,
          y1: cb.y2 + py * halfW,
          x2: cb.x2 - px * halfW,
          y2: cb.y2 - py * halfW,
          restitution: 0.45,
          friction: 0.015,
          layer,
          color: wallCol
        }
      );

      return {
        id: cb.id || 'captive',
        x1: cb.x1,
        y1: cb.y1,
        x2: cb.x2,
        y2: cb.y2,
        len,
        ux,
        uy,
        px,
        py,
        halfW,
        radius,
        laneWidth,
        minS,
        maxS,
        s: minS,
        vs: 0,
        bx: cb.x1 + ux * minS,
        by: cb.y1 + uy * minS,
        bellScore: Number(cb.bellScore) || 500,
        multBoost: Number(cb.multBoost) || 1,
        color: wallCol,
        label: cb.label || 'VARPAS',
        layer,
        flash: 0,
        bellFlash: 0,
        hitCooldown: 0,
        bellCooldown: 0,
        hitCount: 0
      };
    });

    this.movingTargets = (geo.movingTargets || []).map((mt) => ({
      id: mt.id || 'moving_target',
      x: mt.x,
      y: mt.y,
      width: mt.width || 86,
      height: mt.height || 34,
      rangeX: mt.rangeX ?? 160,
      arcY: mt.arcY ?? 24,
      speed: mt.speed ?? 1.4,
      phase: mt.phase ?? 0,
      score: Number(mt.score) || 500,
      impulse: Number(mt.impulse) || 740,
      color: mt.color || '#fbbf24',
      label: mt.label || 'LOBIS',
      layer: mt.layer ?? 0,
      currX: mt.x,
      currY: mt.y,
      vx: 0,
      vy: 0,
      flash: 0,
      hitCooldown: 0,
      hits: 0
    }));

    this.movingToys = (geo.movingToys || []).map((mt) => {
      const hitSteps =
        Array.isArray(mt.hitSteps) && mt.hitSteps.length > 0
          ? mt.hitSteps.map((n) => Math.max(1, Number(n) || 3))
          : [...MOVING_TOY_HIT_STEPS];
      return {
        id: mt.id || 'moving_toy',
        kind: mt.kind || 'train',
        name: mt.name || 'Mechanizmas',
        x: mt.x,
        y: mt.y,
        minX: mt.minX ?? 140,
        maxX: mt.maxX ?? 600,
        width: mt.width || 110,
        height: mt.height || 36,
        wagons: Number(mt.wagons) || 0,
        speed: mt.speed ?? 120,
        dir: mt.dir === -1 ? -1 : 1,
        waveAmp: mt.waveAmp ?? 0,
        waveFreq: mt.waveFreq ?? 0,
        phase: mt.phase ?? 0,
        score: Number(mt.score) || 600,
        impulse: Number(mt.impulse) || 740,
        hitSteps,
        roomCooldownDuration: Number(mt.roomCooldownDuration) || MOVING_TOY_ROOM_COOLDOWN,
        hitsRequired: Number(mt.hitsRequired) || getMovingToyHitsRequired(0, hitSteps),
        hits: 0,
        unlockedCount: 0,
        unlockRoomId: mt.unlockRoomId || null,
        dropStars: Boolean(mt.dropStars),
        reverseOnHit: Boolean(mt.reverseOnHit),
        color: mt.color || '#fbbf24',
        layer: mt.layer ?? 0,
        currX: mt.x,
        currY: mt.y,
        vx: 0,
        vy: 0,
        flash: 0,
        wobble: 0,
        cannonFlash: 0,
        hitCooldown: 0,
        roomCooldown: 0
      };
    });

    this.toyPickups = [];
    this._nextToyPickupId = 1;

    this.asteroids = (geo.asteroids || []).map((ast) => {
      const hp = Math.max(1, Number(ast.hp) || 1);
      return {
        id: ast.id || 'ast',
        x: ast.x,
        y: ast.y,
        baseX: ast.x,
        baseY: ast.y,
        radius: ast.radius || 30,
        hp,
        maxHp: hp,
        vy: Number(ast.vy ?? 11),
        swayAmp: Number(ast.swayAmp ?? 12),
        swayFreq: Number(ast.swayFreq ?? 1.2),
        phase: Number(ast.phase ?? 0),
        score: Number(ast.score) || 2000,
        crackScore: Number(ast.crackScore) || 500,
        color: ast.color || '#38bdf8',
        layer: ast.layer ?? 0,
        destroyed: false,
        flash: 0,
        hitCooldown: 0
      };
    });

    this.tunnelTrains = (geo.tunnelTrains || []).map((tr) => {
      const carCount = Math.max(1, Number(tr.carCount) || 3);
      const carSpacing = Number(tr.carSpacing ?? 62);
      const currX = Number(tr.currX ?? 400);
      const trackY = Number(tr.trackY) || 250;
      const dir = tr.dir === -1 ? -1 : 1;
      return {
        id: tr.id || 'tunnel_train',
        kind: tr.kind || 'train',
        trackY,
        minX: Number(tr.minX ?? 110),
        maxX: Number(tr.maxX ?? 690),
        currX,
        dir,
        speed: Number(tr.speed ?? 140),
        carCount,
        carSpacing,
        carRadius: Number(tr.carRadius ?? 20),
        isGolden: Boolean(tr.isGolden),
        locoScore: Number(tr.locoScore) || 10000,
        wagonScore: Number(tr.wagonScore) || 2500,
        color: tr.color || '#fbbf24',
        layer: tr.layer ?? 0,
        cars: Array.from({ length: carCount }, (_, idx) => ({
          idx,
          isLoco: idx === 0,
          opened: false,
          flash: 0,
          hitCooldown: 0,
          x: currX - dir * (idx - (carCount - 1) * 0.5) * carSpacing,
          y: trackY
        }))
      };
    });

    this.magmaBubbles = (geo.magmaBubbles || []).map((mb) => ({
      id: mb.id || 'magma_bubble',
      x: mb.x,
      baseX: mb.x,
      y: mb.y,
      minY: Number(mb.minY ?? 150),
      maxY: Number(mb.maxY ?? 780),
      radius: Number(mb.radius ?? 28),
      vy: Number(mb.vy ?? -58),
      swayAmp: Number(mb.swayAmp ?? 24),
      swayFreq: Number(mb.swayFreq ?? 1.8),
      phase: Number(mb.phase ?? 0),
      impulse: Number(mb.impulse ?? 720),
      score: Number(mb.score) || 1200,
      color: mb.color || '#f97316',
      layer: mb.layer ?? 0,
      popped: false,
      respawnTimer: 0,
      flash: 0
    }));

    this.ballLocks = (geo.ballLocks || []).map((bl) => ({
      id: bl.id || 'ball_lock',
      x: bl.x,
      y: bl.y,
      radius: bl.radius || 26,
      maxLocks: Number(bl.maxLocks) || 3,
      ejectAngle: bl.ejectAngle ?? 0.55,
      ejectSpeed: bl.ejectSpeed ?? 780,
      scorePerLock: Number(bl.scorePerLock) || 400,
      multiballBonus: Number(bl.multiballBonus) || 1600,
      color: bl.color || '#38bdf8',
      label: bl.label || 'LOCK',
      layer: bl.layer ?? 0,
      lockedCount: 0,
      cooldown: 0,
      flash: 0,
      releaseQueue: 0,
      releaseTimer: 0
    }));

    this.kickers = (geo.kickers || []).map((k) => ({
      id: k.id || 'kicker',
      x: k.x,
      y: k.y,
      radius: k.radius || 24,
      holdTime: k.holdTime ?? 0.4,
      ejectAngle: k.ejectAngle ?? -0.55,
      ejectSpeed: k.ejectSpeed ?? 1220,
      score: Number(k.score) || 240,
      color: k.color || '#f97316',
      label: k.label || 'KICKER',
      layer: k.layer ?? 0,
      capturedBallId: null,
      timer: 0,
      cooldown: 0,
      flash: 0
    }));

    this.oneWayGates = (geo.oneWayGates || []).map((g) => {
      const len = Math.hypot(g.allowDir?.x || 0, g.allowDir?.y || -1) || 1;
      return {
        x1: g.x1,
        y1: g.y1,
        x2: g.x2,
        y2: g.y2,
        allowDir: {
          x: (g.allowDir?.x ?? 0) / len,
          y: (g.allowDir?.y ?? -1) / len
        },
        restitution: g.restitution ?? 0.45,
        layer: g.layer ?? 0,
        flapOpen: 0
      };
    });

    this.flippers = (geo.flippers || []).map((f) => ({
      id: f.id || `${f.side}_${f.floor || 1}`,
      side: f.side === 'right' ? 'right' : 'left',
      floor: f.floor || 1,
      x: f.x,
      y: f.y,
      length: f.length || 114,
      baseRadius: f.baseRadius || 13,
      tipRadius: f.tipRadius || 8,
      restAngle: f.restAngle,
      activeAngle: f.activeAngle,
      upSpeed: f.upSpeed || 25,
      downSpeed: f.downSpeed || 18,
      restitution: f.restitution ?? 0.75,
      layer: f.layer ?? 0,
      color: f.color || null,
      angle: f.restAngle,
      prevAngle: f.restAngle,
      omega: 0
    }));

    this.bumpers = (geo.bumpers || []).map((b) => ({
      id: b.id,
      x: b.x,
      y: b.y,
      radius: b.radius || 25,
      impulse: b.impulse || 680,
      score: Number(b.score) || 100,
      color: b.color || '#f472b6',
      label: b.label || '',
      layer: b.layer ?? 0,
      flash: 0
    }));

    this.slingshots = (geo.slingshots || []).map((s) => {
      const p0 = s.p0;
      const p1 = s.p1;
      const p2 = s.p2;
      const ex = p1.x - p0.x;
      const ey = p1.y - p0.y;
      const len = Math.hypot(ex, ey) || 1;
      let nx = -ey / len;
      let ny = ex / len;
      const toP2x = p2.x - p0.x;
      const toP2y = p2.y - p0.y;
      if (nx * toP2x + ny * toP2y > 0) {
        nx = -nx;
        ny = -ny;
      }
      return {
        id: s.id,
        p0: { ...p0 },
        p1: { ...p1 },
        p2: { ...p2 },
        activeNormal: { x: nx, y: ny },
        impulse: s.impulse || 580,
        score: Number(s.score) || 75,
        color: s.color || '#38bdf8',
        layer: s.layer ?? 0,
        flash: 0,
        cooldown: 0
      };
    });

    this.dropTargets = (geo.dropTargets || []).map((dt) => ({
      id: dt.id,
      groupId: dt.groupId || 'default',
      x1: dt.x1,
      y1: dt.y1,
      x2: dt.x2,
      y2: dt.y2,
      score: Number(dt.score) || 140,
      groupBonus: Number(dt.groupBonus) || 450,
      color: dt.color || '#fbbf24',
      layer: dt.layer ?? 0,
      down: false,
      flash: 0,
      resetTimer: 0
    }));

    this.rollovers = (geo.rollovers || []).map((ro) => ({
      id: ro.id,
      groupId: ro.groupId || 'top',
      x: ro.x,
      y: ro.y,
      radius: ro.radius || 18,
      score: Number(ro.score) || 60,
      groupBonus: Number(ro.groupBonus) || 400,
      label: ro.label || '',
      color: ro.color || '#34d399',
      layer: ro.layer ?? 0,
      lit: false,
      cooldown: 0,
      flash: 0
    }));

    this.spinners = (geo.spinners || []).map((sp) => ({
      id: sp.id,
      x: sp.x,
      y: sp.y,
      width: sp.width || 48,
      angle: sp.angle ?? 0,
      scorePerRev: Number(sp.scorePerRev) || 45,
      color: sp.color || '#c084fc',
      layer: sp.layer ?? 0,
      spinVel: 0,
      spinAngle: 0,
      revAccum: 0,
      flash: 0,
      insideBalls: new Set()
    }));

    this.sinkholes = (geo.sinkholes || []).map((sh) => {
      const mode = sh.mode || 'eject';
      const initialQuizCd =
        mode === 'quiz'
          ? Number.isFinite(sh.initialCooldown)
            ? Math.max(0, Number(sh.initialCooldown))
            : QUIZ_HOLE_WARMUP
          : 0;
      return {
        id: sh.id,
        x: sh.x,
        y: sh.y,
        radius: sh.radius || 22,
        holdTime: sh.holdTime ?? 0.6,
        ejectAngle: sh.ejectAngle ?? Math.PI * 0.6,
        ejectSpeed: sh.ejectSpeed ?? 700,
        score: Number(sh.score) || 250,
        mode, // 'eject' | 'quiz' | 'secret_portal'
        unlocked: Boolean(sh.unlocked),
        color: sh.color || '#a855f7',
        label: sh.label || '',
        layer: sh.layer ?? 0,
        capturedBallId: null,
        timer: 0,
        cooldown: 0,
        quizCooldownDuration: Number(sh.quizCooldownDuration) || QUIZ_HOLE_COOLDOWN,
        quizCooldown: initialQuizCd,
        quizMaxCooldown: initialQuizCd > 0 ? initialQuizCd : Number(sh.quizCooldownDuration) || QUIZ_HOLE_COOLDOWN,
        externalHold: false,
        flash: 0
      };
    });

    this.gravityZones = (geo.gravityZones || []).map((gz) => ({
      id: gz.id,
      x: gz.x,
      y: gz.y,
      w: gz.w,
      h: gz.h,
      gx: gz.gx ?? 0,
      gy: gz.gy ?? 200,
      layer: gz.layer ?? 0,
      label: gz.label || '',
      color: gz.color || 'rgba(56, 189, 248, 0.12)'
    }));

    this.magnets = (geo.magnets || []).map((m) => ({
      id: m.id,
      x: m.x,
      y: m.y,
      radius: m.radius || 125,
      strength: m.strength ?? 420,
      mode: m.mode || 'attract',
      active: m.active !== false,
      layer: m.layer ?? 0,
      color: m.color || '#22d3ee',
      pulse: 0
    }));

    this.kickbacks = (geo.kickbacks || []).map((kb) => ({
      id: kb.id,
      x: kb.x,
      y: kb.y,
      w: kb.w || 46,
      h: kb.h || 160,
      impulseY: kb.impulseY ?? -1350,
      impulseX: kb.impulseX ?? 60,
      active: kb.active !== false,
      cooldown: 0,
      rechargeTime: kb.rechargeTime ?? 5.0,
      flash: 0,
      score: Number(kb.score) || 150,
      color: kb.color || '#38bdf8',
      layer: kb.layer ?? 0
    }));

    this.gears = (geo.gears || []).map((g) => ({
      id: g.id,
      x: g.x,
      y: g.y,
      radius: g.radius || 52,
      teeth: g.teeth || 12,
      toothHeight: g.toothHeight ?? 9,
      omega: g.omega ?? 1.65,
      angle: g.angle ?? 0,
      color: g.color || '#f59e0b',
      layer: g.layer ?? 0,
      flash: 0,
      hitCooldown: 0
    }));

    this.teleporters = (geo.teleporters || []).map((tp) => ({
      id: tp.id,
      targetId: tp.targetId,
      x: tp.x,
      y: tp.y,
      radius: tp.radius || 24,
      exitAngle: tp.exitAngle ?? Math.PI * 0.5,
      exitSpeed: tp.exitSpeed ?? 780,
      color: tp.color || '#22d3ee',
      label: tp.label || '',
      layer: tp.layer ?? 0,
      cooldown: 0,
      flash: 0
    }));

    const rawBoss = geo.boss || this.table.boss || null;
    this.boss = rawBoss
      ? {
          id: rawBoss.id || 'boss',
          name: rawBoss.name || 'Stalo Bosas',
          type: rawBoss.type || 'reactor', // 'reactor' | 'golem' | 'sphere'
          x: rawBoss.x,
          y: rawBoss.y,
          radius: rawBoss.radius || 42,
          maxHp: Number(rawBoss.maxHp) || 6,
          hp: Number(rawBoss.maxHp) || 6,
          vulnerable: Boolean(rawBoss.vulnerable),
          shieldAngle: rawBoss.shieldAngle ?? 0,
          shieldArc: rawBoss.shieldArc ?? 1.35,
          shieldSpeed: rawBoss.shieldSpeed ?? 1.8,
          barriers: (rawBoss.barriers || []).map((b) => ({ ...b })),
          barriersActive: Boolean(rawBoss.barriersActive),
          barrierTimer: 0,
          barrierPeriod: rawBoss.barrierPeriod ?? 3.2,
          barrierHitCooldown: 0,
          flash: 0,
          hitCooldown: 0,
          scorePerHit: Number(rawBoss.scorePerHit) || 400,
          defeatBonus: Number(rawBoss.defeatBonus) || 2500,
          color: rawBoss.color || '#f43f5e',
          layer: rawBoss.layer ?? 0
        }
      : null;

    this.crystals = (geo.crystals || []).map((c) => ({
      id: c.id,
      x: c.x,
      y: c.y,
      baseX: c.x,
      baseY: c.y,
      orbitCenter: c.orbitCenter ? { ...c.orbitCenter } : null,
      orbitRadius: c.orbitRadius || 0,
      orbitAngle: c.orbitAngle || 0,
      orbitSpeed: c.orbitSpeed || 0,
      radius: c.radius || 18,
      score: Number(c.score) || 300,
      mult: Number(c.mult) || 1,
      collected: false,
      color: c.color || '#fbbf24',
      layer: c.layer ?? 0
    }));

    this.centerShield = {
      active: false,
      x1: this.playCenterX - 54,
      y1: this.height - 98,
      x2: this.playCenterX + 54,
      y2: this.height - 98,
      flash: 0
    };

    this.warpRings = (geo.warpRings || []).map((wr) => ({
      id: wr.id || 'warp_ring',
      x: wr.x,
      y: wr.y,
      radius: wr.radius || 36,
      spinTime: wr.spinTime ?? 0.42,
      targetX: wr.targetX ?? this.playCenterX,
      targetY: wr.targetY ?? 265,
      ejectSpeed: wr.ejectSpeed ?? 1580,
      score: Number(wr.score) || 450,
      color: wr.color || '#22d3ee',
      label: wr.label || 'WARP RING',
      layer: wr.layer ?? 0,
      capturedBallId: null,
      timer: 0,
      spinAngle: 0,
      cooldown: 0,
      flash: 0
    }));

    this.pulseEffects = [];
    this.balls = [];
    this.nextBallId = 1;
    this.leftPressed = false;
    this.rightPressed = false;

    this.tiltWarnings = 0;
    this.tilted = false;
    this.tiltDecayTimer = 0;
    this.nudgeCooldown = 0;

    this._events = [];
    this._flipperHitCooldowns = new Map();
  }

  _emit(evt) {
    this._events.push(evt);
  }

  _dropBallFromRamp(ball, emitRollback = true) {
    if (!ball) return;
    const prevRampId = ball.activeRampId;
    ball.layer = 0;
    ball.activeRampId = null;
    ball.rampGrace = 0;
    ball.rampTime = 0;
    ball.rampEntrySpeed = 0;
    ball.rampReenterCooldown = 0.18;
    if (emitRollback && prevRampId) {
      this._emit({
        type: 'ramp_rollback',
        rampId: prevRampId,
        ballId: ball.id
      });
    }
  }

  _pickBounceFloorTarget(ball) {
    const candidates = [];
    for (const c of this.crystals) {
      if (!c.collected && c.y < ball.y - 120) candidates.push({ x: c.x, y: c.y });
    }
    for (const ast of this.asteroids) {
      if (!ast.destroyed && ast.y < ball.y - 120) candidates.push({ x: ast.x, y: ast.y });
    }
    for (const dt of this.dropTargets) {
      if (!dt.down && dt.y1 < ball.y - 120) {
        candidates.push({ x: (dt.x1 + dt.x2) * 0.5, y: (dt.y1 + dt.y2) * 0.5 });
      }
    }
    for (const tr of this.tunnelTrains) {
      for (const car of tr.cars) {
        if (car.y < ball.y - 120) candidates.push({ x: car.x, y: car.y });
      }
    }
    for (const mb of this.magmaBubbles) {
      if (!mb.popped && mb.y < ball.y - 120) candidates.push({ x: mb.x, y: mb.y });
    }
    if (candidates.length === 0) {
      for (const b of this.bumpers) {
        if (b.y < ball.y - 120) candidates.push({ x: b.x, y: b.y });
      }
    }
    if (candidates.length === 0) {
      return { x: this.width * 0.5 + (Math.random() - 0.5) * 180, y: Math.min(340, ball.y - 360) };
    }
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  _enforceRampContainment(ball) {
    if (!ball || ball.layer !== 1 || ball.capturedBy) return;
    const ramp = ball.activeRampId ? this._rampMap.get(ball.activeRampId) : null;
    const lowerFloorY = this.height - 290;

    // 3 saugiklis: absoliuti apatinės zonos riba (žemiau rampų ties apatinėmis mentelėmis) arba dingusi rampa
    if (!ramp || ramp.points.length < 2 || ball.y > lowerFloorY) {
      this._dropBallFromRamp(ball, true);
      return;
    }

    // 2a saugiklis: koridoriaus ribų kontrolė pagal aktyvios rampos centrinę liniją
    const poly = distanceToPolyline(ball.x, ball.y, ramp.points);
    if (poly.dist > ramp.halfWidth + ball.r + 14) {
      this._dropBallFromRamp(ball, true);
      return;
    }

    // 2b saugiklis: atgalinio nuriedėjimo per įėjimą detektorius
    const distEntry = Math.hypot(ball.x - ramp.entry.x, ball.y - ramp.entry.y);
    const vAlong = ball.vx * ramp.entry.dirX + ball.vy * ramp.entry.dirY;
    if (
      (ball.rampTime >= 0.15 && distEntry <= ramp.entry.radius + 10 && (ball.vy > 40 || vAlong < -40)) ||
      (distEntry <= ramp.entry.radius * 1.6 && ball.y > ramp.entry.y + ramp.entry.radius * 0.6 && ball.vy > 40)
    ) {
      this._dropBallFromRamp(ball, true);
    }
  }

  setGravity(gx, gy) {
    this.gravityX = Number(gx) || 0;
    this.gravityY = Number(gy) || 0;
  }

  setBossVulnerable(isVulnerable) {
    if (this.boss) {
      this.boss.vulnerable = Boolean(isVulnerable);
    }
  }

  resetBoss() {
    if (this.boss) {
      this.boss.hp = this.boss.maxHp;
      this.boss.vulnerable = false;
      this.boss.flash = 0;
    }
  }

  setSecretPortalUnlocked(unlocked) {
    for (const sh of this.sinkholes) {
      if (sh.mode === 'secret_portal') {
        sh.unlocked = Boolean(unlocked);
      }
    }
  }

  setCenterShield(active) {
    this.centerShield.active = Boolean(active);
  }

  activateCenterPost(duration = null) {
    if (!this.centerPost) return false;
    const dur = Math.max(3, Number(duration ?? this.centerPost.duration) || 15);
    this.centerPost.active = true;
    this.centerPost.timeLeft = dur;
    this.centerPost.charge = 0;
    this.centerPost.flash = 1;
    this._emit({
      type: 'center_post_up',
      id: this.centerPost.id,
      duration: dur,
      x: this.centerPost.x,
      y: this.centerPost.y
    });
    return true;
  }

  chargeCenterPost(amount = 1) {
    if (!this.centerPost || this.centerPost.active) return false;
    this.centerPost.charge += Math.max(1, Number(amount) || 1);
    if (this.centerPost.charge >= this.centerPost.chargeGoal) {
      return this.activateCenterPost();
    }
    return false;
  }

  setQuizCooldown(sinkholeId = null, seconds = QUIZ_HOLE_COOLDOWN) {
    for (const sh of this.sinkholes) {
      if (sh.mode === 'quiz' && (!sinkholeId || sh.id === sinkholeId)) {
        const dur = Math.max(0, Number(seconds) || 0);
        sh.quizCooldown = dur;
        if (dur > 0) {
          sh.quizMaxCooldown = dur;
        }
      }
    }
  }

  triggerMagneticPulse(side) {
    const emitterX = side === 'left' ? 75 : this.width - 75;
    const emitterY = this.height * 0.52;
    const centerX = this.width * 0.5;
    const centerY = this.height * 0.5;

    this.pulseEffects.push({
      side,
      x: emitterX,
      y: emitterY,
      life: 0.45,
      maxLife: 0.45
    });

    for (const ball of this.balls) {
      if (ball.capturedBy) continue;
      // Nustumiame kamuoliuką nuo impulso šaltinio ir įsukame link centro kristalų
      const dxE = ball.x - emitterX;
      const dyE = ball.y - emitterY;
      const dE = Math.max(40, Math.hypot(dxE, dyE));
      const dxC = centerX - ball.x;
      const dyC = centerY - ball.y;
      const dC = Math.max(30, Math.hypot(dxC, dyC));

      const pushX = (dxE / dE) * 190 + (dxC / dC) * 150;
      const pushY = (dyE / dE) * 140 + (dyC / dC) * 160;
      ball.vx = clamp(ball.vx + pushX, -900, 900);
      ball.vy = clamp(ball.vy + pushY, -900, 900);
    }
  }

  isBallInPlungerLane(ball) {
    if (!this.hasPlunger) return false;
    return Boolean(
      ball.inPlungerLane &&
      ball.layer === 0 &&
      ball.x >= this.plunger.laneLeft - 2 &&
      ball.y >= this.plunger.laneTop - 10
    );
  }

  hasBallWaitingInPlunger() {
    if (!this.hasPlunger) return false;
    return this.balls.some(
      (b) => !b.capturedBy && this.isBallInPlungerLane(b) && b.y >= this.plunger.restY - 65
    );
  }

  spawnToyPickup(cfg = {}) {
    while (this.toyPickups.length >= 14) {
      this.toyPickups.shift();
    }
    const maxW = this.hasPlunger ? this.width - 80 : this.width - 48;
    const item = {
      id: `tpk_${this._nextToyPickupId++}`,
      kind: cfg.kind || 'energy_star',
      x: clamp(Number(cfg.x) || this.width * 0.5, 48, maxW),
      y: clamp(Number(cfg.y) || this.height * 0.4, 110, this.height - 160),
      vx: Number(cfg.vx) || 0,
      vy: Number(cfg.vy) || 0,
      radius: Number(cfg.radius) || 16,
      score: Number(cfg.score) || 500,
      color: cfg.color || '#34d399',
      layer: cfg.layer ?? 0,
      life: Number(cfg.life ?? 10),
      maxLife: Number(cfg.life ?? 10),
      collected: false
    };
    this.toyPickups.push(item);
    return item;
  }

  getActiveBallCount() {
    return this.balls.filter((b) => !b._lockedConsumed).length;
  }

  spawnBall(x = null, y = null, opts = {}) {
    if (!opts.ignoreCap && this.getActiveBallCount() >= this.maxActiveBalls) {
      return null;
    }
    const r = Number(opts.radius) || this.ballRadius;
    const spawnX = x !== null ? x : this.plunger.x;
    const spawnY = y !== null ? y : this.plunger.restY - r - 2;
    const inPlungerLane = Boolean(
      this.hasPlunger &&
      spawnX >= this.plunger.laneLeft - 2 &&
      spawnX <= this.plunger.laneRight + 2 &&
      spawnY >= this.plunger.laneTop - 40
    );
    const ball = {
      id: this.nextBallId++,
      x: spawnX,
      y: spawnY,
      prevX: spawnX,
      prevY: spawnY,
      vx: Number(opts.vx) || 0,
      vy: Number(opts.vy) || 0,
      r,
      layer: opts.layer ?? 0,
      inPlungerLane,
      activeRampId: opts.activeRampId || null,
      rampGrace: 0,
      rampTime: 0,
      rampEntrySpeed: 0,
      rampReenterCooldown: 0,
      anchorX: spawnX,
      anchorY: spawnY,
      stuckTime: 0,
      bandAnchorY: spawnY,
      bandStuckTime: 0,
      bounceHistory: [],
      slingshotWindowHits: [],
      bounceFloorImmunity: 0,
      _wallHitThisSub: false,
      _lockedConsumed: false,
      capturedBy: null,
      trail: []
    };
    this.balls.push(ball);
    this._emit({ type: 'ball_spawned', ballId: ball.id });
    return ball;
  }

  spawnMultiball(count = 2, origin = null, opts = {}) {
    if (!opts.force && this.multiballCooldown > 0) {
      return [];
    }
    const allowed = Math.max(0, this.maxActiveBalls - this.getActiveBallCount());
    const toSpawn = Math.min(Math.max(0, Number(count) || 0), allowed);
    if (toSpawn <= 0) {
      return [];
    }
    const spawned = [];
    const baseX = origin?.x ?? 380;
    const baseY = origin?.y ?? 480;
    for (let i = 0; i < toSpawn; i++) {
      const spread = (i - (toSpawn - 1) / 2) * 150;
      const b = this.spawnBall(baseX + (i - 0.5) * 20, baseY, {
        vx: spread + (Math.random() - 0.5) * 50,
        vy: -190 - i * 35,
        layer: origin?.layer ?? 0
      });
      if (b) spawned.push(b);
    }
    if (spawned.length > 0) {
      this.multiballCooldown = MULTIBALL_COOLDOWN;
      this._emit({
        type: 'multiball_started',
        count: spawned.length,
        totalBalls: this.getActiveBallCount()
      });
    }
    return spawned;
  }

  setFlippers(leftPressed, rightPressed) {
    this.leftPressed = Boolean(leftPressed);
    this.rightPressed = Boolean(rightPressed);
  }

  setLeftFlipper(pressed) {
    this.leftPressed = Boolean(pressed);
  }

  setRightFlipper(pressed) {
    this.rightPressed = Boolean(pressed);
  }

  setPlungerCharging(charging) {
    if (this.hasPlunger) this.plunger.charging = Boolean(charging);
  }

  setPlungerPull(pull01) {
    if (this.hasPlunger) this.plunger.pull = clamp(Number(pull01) || 0, 0, 1);
  }

  releasePlunger() {
    if (!this.hasPlunger) return false;
    const power = clamp(this.plunger.pull, 0, 1);
    this.plunger.charging = false;
    this.plunger.pull = 0;
    if (power < 0.03) return false;

    let launched = false;
    const launchSpeed =
      this.plunger.minLaunchSpeed +
      power * (this.plunger.maxLaunchSpeed - this.plunger.minLaunchSpeed);

    for (const ball of this.balls) {
      if (ball.capturedBy) continue;
      if (this.isBallInPlungerLane(ball) && ball.y >= this.plunger.restY - this.plunger.maxPull - 80) {
        ball.vy = -launchSpeed;
        ball.vx = (Math.random() - 0.5) * 14;
        ball.anchorX = ball.x;
        ball.anchorY = ball.y;
        ball.stuckTime = 0;
        ball.bandAnchorY = ball.y;
        ball.bandStuckTime = 0;
        ball.bounceHistory = [];
        ball.slingshotWindowHits = [];
        launched = true;
        this._emit({ type: 'plunger_launch', ballId: ball.id, power, speed: launchSpeed });
      }
    }
    return launched;
  }

  nudge(dirX = 0, dirY = -1) {
    if (this.tilted || this.nudgeCooldown > 0) return false;
    this.nudgeCooldown = 0.35;
    this.tiltWarnings += 1;
    this.tiltDecayTimer = 0;

    if (this.tiltWarnings >= 3) {
      this.tilted = true;
      this.leftPressed = false;
      this.rightPressed = false;
      this._emit({ type: 'tilt', warnings: this.tiltWarnings });
      return true;
    }

    const len = Math.hypot(dirX, dirY) || 1;
    const ux = dirX / len;
    const uy = dirY / len;
    const strength = 155;

    for (const ball of this.balls) {
      if (ball.capturedBy || this.isBallInPlungerLane(ball)) continue;
      ball.vx = clamp(ball.vx + ux * strength, -this.maxSpeed, this.maxSpeed);
      ball.vy = clamp(ball.vy + uy * strength, -this.maxSpeed, this.maxSpeed);
      ball.anchorX = ball.x;
      ball.anchorY = ball.y;
      ball.stuckTime = 0;
      ball.bandAnchorY = ball.y;
      ball.bandStuckTime = 0;
    }

    this._emit({
      type: 'nudge',
      warnings: this.tiltWarnings,
      dirX: ux,
      dirY: uy
    });
    return true;
  }

  releaseSinkhole(sinkholeId) {
    const sh = this.sinkholes.find((s) => s.id === sinkholeId);
    if (!sh) return false;
    sh.externalHold = false;
    sh.timer = 0;
    return true;
  }

  _getPistonY() {
    return this.plunger.restY + this.plunger.pull * this.plunger.maxPull;
  }

  _sanitizeBall(ball) {
    if (!isFiniteNum(ball.x) || !isFiniteNum(ball.y)) {
      ball.x = this.playCenterX;
      ball.y = 420;
      ball.inPlungerLane = false;
    }
    if (!isFiniteNum(ball.vx) || !isFiniteNum(ball.vy)) {
      ball.vx = 0;
      ball.vy = 0;
    }
    const speed = Math.hypot(ball.vx, ball.vy);
    if (speed > this.maxSpeed) {
      const k = this.maxSpeed / speed;
      ball.vx *= k;
      ball.vy *= k;
    }

    const r = ball.r;
    if (this.hasPlunger) {
      // Kai kamuoliukas išvažiuoja iš spyruoklės takelio į žaidimo lauką, atgal į takelį niekada nebeįkrenta
      if (ball.inPlungerLane && ball.x < this.plunger.laneLeft - r - 2) {
        ball.inPlungerLane = false;
      }

      if (ball.inPlungerLane) {
        if (ball.y >= this.plunger.laneTop + 10) {
          if (ball.x < this.plunger.laneLeft + r) {
            ball.x = this.plunger.laneLeft + r;
            if (ball.vx < 0) ball.vx = Math.abs(ball.vx) * 0.45;
          }
          if (ball.x > this.plunger.laneRight - r) {
            ball.x = this.plunger.laneRight - r;
            if (ball.vx > 0) ball.vx = -Math.abs(ball.vx) * 0.45;
          }
          const chuteFloor = this.height - 80 - r;
          if (ball.y > chuteFloor) {
            ball.y = chuteFloor;
            if (ball.vy > 0) ball.vy = -Math.abs(ball.vy) * 0.25;
          }
        } else {
          if (ball.x < this.wallLeft + r) {
            ball.x = this.wallLeft + r;
            if (ball.vx < 0) ball.vx = Math.abs(ball.vx) * 0.55;
          }
          if (ball.x > this.plunger.laneRight - r) {
            ball.x = this.plunger.laneRight - r;
            if (ball.vx > 0) ball.vx = -Math.abs(ball.vx) * 0.55;
          }
        }
      } else {
        // Geležinė kairės ir dešinės pertvaros apsauga aktyviam žaidimo kamuoliukui
        if (ball.x < this.wallLeft + r) {
          ball.x = this.wallLeft + r;
          if (ball.vx < 0) ball.vx = Math.abs(ball.vx) * 0.55;
        }
        if (ball.x > this.plunger.laneLeft - r) {
          ball.x = this.plunger.laneLeft - r;
          if (ball.vx > 0) ball.vx = -Math.abs(ball.vx) * 0.55;
        }
      }

      // Viršutinio lanko (arch) elipsinė apsauga
      if (ball.y < this.archCy) {
        const cx = this.width * 0.5;
        const cy = this.archCy;
        const irx = Math.max(40, this.archRx - r);
        const iry = Math.max(40, this.archRy - r);
        const ex = (ball.x - cx) / irx;
        const ey = (ball.y - cy) / iry;
        const normSq = ex * ex + ey * ey;
        if (normSq > 1) {
          const norm = Math.sqrt(normSq);
          ball.x = cx + (ex / norm) * irx;
          ball.y = cy + (ey / norm) * iry;
          let nx = -(ex / irx);
          let ny = -(ey / iry);
          const nLen = Math.hypot(nx, ny) || 1;
          nx /= nLen;
          ny /= nLen;
          const vn = ball.vx * nx + ball.vy * ny;
          if (vn < 0) {
            ball.vx -= 1.55 * vn * nx;
            ball.vy -= 1.55 * vn * ny;
          }
          if (!ball.inPlungerLane && ball.x > this.plunger.laneLeft - r) {
            ball.x = this.plunger.laneLeft - r;
            if (ball.vx > 0) ball.vx = -Math.abs(ball.vx) * 0.55;
          }
        }
      }

      if (ball.y < 28 + r) {
        ball.y = 28 + r;
        if (ball.vy < 0) ball.vy = Math.abs(ball.vy) * 0.55;
      }
      if (this.noDrain && ball.y > this.height - r) {
        ball.y = this.height - r;
        if (ball.vy > 0) ball.vy = -Math.abs(ball.vy) * 0.6;
      }
    } else {
      // Slaptųjų kambarių uždaros sienos
      if (ball.x < this.wallLeft + r) {
        ball.x = this.wallLeft + r;
        if (ball.vx < 0) ball.vx = Math.abs(ball.vx) * 0.6;
      }
      if (ball.x > this.width - this.wallLeft - r) {
        ball.x = this.width - this.wallLeft - r;
        if (ball.vx > 0) ball.vx = -Math.abs(ball.vx) * 0.6;
      }
      if (ball.y < 24 + r) {
        ball.y = 24 + r;
        if (ball.vy < 0) ball.vy = Math.abs(ball.vy) * 0.6;
      }
      if (this.noDrain && ball.y > this.height - r) {
        ball.y = this.height - r;
        if (ball.vy > 0) ball.vy = -Math.abs(ball.vy) * 0.6;
      }
    }
  }

  _computeAcceleration(ball) {
    let ax = this.gravityX;
    let ay = ball.layer === 1 ? this.gravityY * 0.28 : this.gravityY;

    // 4 saugiklis: švelni kilimo ir bėgio pagalba užšautam kamuoliukui ant rampos
    if (ball.layer === 1 && ball.activeRampId) {
      const ramp = this._rampMap.get(ball.activeRampId);
      if (ramp && ramp.points.length >= 2 && ball.rampEntrySpeed >= 300) {
        const poly = distanceToPolyline(ball.x, ball.y, ramp.points);
        if (poly.segIdx >= 0) {
          const p0 = ramp.points[poly.segIdx];
          const p1 = ramp.points[poly.segIdx + 1];
          const dx = p1.x - p0.x;
          const dy = p1.y - p0.y;
          const len = Math.hypot(dx, dy) || 1;
          const tx = dx / len;
          const ty = dy / len;
          const vTan = ball.vx * tx + ball.vy * ty;
          if (vTan > 40) {
            if (ty < -0.05 && vTan < 580) {
              ax += tx * 480;
              ay += ty * 480;
            } else if (ty >= -0.05 && vTan < 420) {
              ax += tx * 240;
              ay += ty * 240;
            }
          }
        }
      }
    }

    for (const gz of this.gravityZones) {
      if (
        ball.layer === gz.layer &&
        ball.x >= gz.x &&
        ball.x <= gz.x + gz.w &&
        ball.y >= gz.y &&
        ball.y <= gz.y + gz.h
      ) {
        ax = gz.gx;
        ay = gz.gy;
        break;
      }
    }

    for (const m of this.magnets) {
      if (!m.active || ball.layer !== m.layer) continue;
      const dx = m.x - ball.x;
      const dy = m.y - ball.y;
      const distSq = dx * dx + dy * dy;
      if (distSq > m.radius * m.radius) continue;
      const dist = Math.max(24, Math.sqrt(distSq));
      const falloff = 1 - dist / m.radius;
      const force = m.strength * (0.4 + 0.6 * falloff);
      const ux = dx / dist;
      const uy = dy / dist;

      if (m.mode === 'repel') {
        ax -= ux * force;
        ay -= uy * force;
      } else if (m.mode === 'vortex') {
        ax += ux * force * 0.45 + -uy * force * 0.85;
        ay += uy * force * 0.45 + ux * force * 0.85;
      } else {
        ax += ux * force;
        ay += uy * force;
      }
    }

    return { ax, ay };
  }

  _collideSegment(
    ball,
    x1,
    y1,
    x2,
    y2,
    restitution,
    friction,
    onHit = null,
    subDt = MAX_DT / SUB_STEPS,
    isGuideWall = false
  ) {
    const cp = closestPointOnSegment(ball.x, ball.y, x1, y1, x2, y2);
    const dx = ball.x - cp.x;
    const dy = ball.y - cp.y;
    const distSq = dx * dx + dy * dy;
    if (distSq >= ball.r * ball.r) return false;

    const dist = Math.sqrt(distSq);
    let nx;
    let ny;
    if (dist > 1e-6) {
      nx = dx / dist;
      ny = dy / dist;
    } else {
      const segLen = Math.sqrt(cp.lenSq) || 1;
      nx = -cp.dy / segLen;
      ny = cp.dx / segLen;
      const relX = ball.prevX - cp.x;
      const relY = ball.prevY - cp.y;
      if (nx * relX + ny * relY < 0) {
        nx = -nx;
        ny = -ny;
      }
    }

    const pen = ball.r - dist;
    ball.x += nx * pen;
    ball.y += ny * pen;

    const vn = ball.vx * nx + ball.vy * ny;
    if (vn < 0) {
      const isRealImpact = Math.abs(vn) > 45;
      const e = vn > -32 ? 0 : restitution;
      const tx = -ny;
      const ty = nx;
      const vt = ball.vx * tx + ball.vy * ty;
      const vnNew = -e * vn;
      const vtNew = isRealImpact ? vt * (1 - friction) : vt * Math.pow(0.96, subDt);
      ball.vx = nx * vnNew + tx * vtNew;
      ball.vy = ny * vnNew + ty * vtNew;

      if (isGuideWall && !isRealImpact && ny < -0.25) {
        const dtx = ty >= 0 ? tx : -tx;
        const dty = ty >= 0 ? ty : -ty;
        const vDown = ball.vx * dtx + ball.vy * dty;
        if (vDown >= -15 && vDown < 210) {
          const boost = Math.min(210 - vDown, 360 * subDt);
          ball.vx += dtx * boost;
          ball.vy += dty * boost;
        }
      }

      if (onHit) onHit(-vn, nx, ny, cp.x, cp.y);
    }
    return true;
  }

  _flipperBasis(f, angle) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const upNx = f.side === 'left' ? sin : -sin;
    const upNy = f.side === 'left' ? -cos : cos;
    return { cos, sin, upNx, upNy };
  }

  _applyFlipperSurfaceImpulse(ball, f, contactX, contactY, nx, ny, subDt) {
    const rx = contactX - f.x;
    const ry = contactY - f.y;
    const vSurfX = -f.omega * ry;
    const vSurfY = f.omega * rx;

    const rvx = ball.vx - vSurfX;
    const rvy = ball.vy - vSurfY;
    const rvn = rvx * nx + rvy * ny;
    const isSwinging = Math.abs(f.omega) > 1.5;

    if (rvn < 0) {
      const e = isSwinging ? f.restitution : rvn > -35 ? 0 : 0.32;
      const j = -(1 + e) * rvn;
      ball.vx += nx * j;
      ball.vy += ny * j;

      const tx = -ny;
      const ty = nx;
      const rvt = rvx * tx + rvy * ty;
      const tangTransfer = isSwinging
        ? 0.16
        : Math.abs(rvn) > 45
        ? 0.04
        : 1 - Math.pow(0.96, subDt);
      ball.vx -= tx * rvt * tangTransfer;
      ball.vy -= ty * rvt * tangTransfer;

      const key = `${f.id}_${ball.id}`;
      if (-rvn > 90 && !this._flipperHitCooldowns.has(key)) {
        ball.bounceHistory = [];
        ball.slingshotWindowHits = [];
        this._flipperHitCooldowns.set(key, 0.08);
        this._emit({
          type: 'flipper_hit',
          flipperId: f.id,
          side: f.side,
          floor: f.floor,
          ballId: ball.id,
          impact: -rvn
        });
      }
    }
    return isSwinging;
  }

  _collideFlipperCapsule(ball, f, angle, subDt = MAX_DT / SUB_STEPS) {
    const { cos, sin, upNx, upNy } = this._flipperBasis(f, angle);
    const tipX = f.x + cos * f.length;
    const tipY = f.y + sin * f.length;
    const cp = closestPointOnSegment(ball.x, ball.y, f.x, f.y, tipX, tipY);
    const localR = f.baseRadius + (f.tipRadius - f.baseRadius) * cp.t;
    const minDist = ball.r + localR;

    const dx = ball.x - cp.x;
    const dy = ball.y - cp.y;
    const distSq = dx * dx + dy * dy;
    if (distSq >= minDist * minDist) return;

    const dist = Math.sqrt(distSq);
    let nx;
    let ny;
    if (dist > 1e-6) {
      nx = dx / dist;
      ny = dy / dist;
    } else {
      nx = upNx;
      ny = upNy;
    }

    const pen = minDist - dist;
    ball.x += nx * pen;
    ball.y += ny * pen;

    const contactX = cp.x + nx * localR;
    const contactY = cp.y + ny * localR;
    const isSwinging = this._applyFlipperSurfaceImpulse(ball, f, contactX, contactY, nx, ny, subDt);

    // Anti-Pinch apsauga: kai kylanti mentelė spaudžia kamuoliuką prie ašies ir bėgio
    const swingingActive = isSwinging && Math.sign(f.omega) === Math.sign(f.activeAngle - f.restAngle);
    if (swingingActive && cp.t < 0.35 && (ball._wallHitThisSub || dist < minDist * 0.995)) {
      const nyUp = (f.activeAngle - f.restAngle) * (f.side === 'left' ? 1 : -1) < 0 ? -1 : 1;
      ball.x += cos * 3.5;
      ball.y += sin * 3.5 + nyUp * 2.5;
      const dirSpeed = ball.vx * cos + ball.vy * sin;
      if (dirSpeed < 220) {
        const boost = 220 - dirSpeed;
        ball.vx += cos * boost;
        ball.vy += sin * boost;
      }
      if (nyUp < 0) {
        ball.vy = Math.min(ball.vy, -240);
      }
    }
  }

  _collideFlipper(ball, f, subDt = MAX_DT / SUB_STEPS) {
    // Swept CCD patikra: neleidžia greitam kamuoliukui ar staigiai kylančiai mentelei praskristi kiaurai ašies linijos
    const prevAng = Number.isFinite(f.prevAngle) ? f.prevAngle : f.angle;
    const prevB = this._flipperBasis(f, prevAng);
    const currB = this._flipperBasis(f, f.angle);

    const prevRelX = ball.prevX - f.x;
    const prevRelY = ball.prevY - f.y;
    const prevProj = prevRelX * prevB.cos + prevRelY * prevB.sin;
    const prevSignedDist = prevRelX * prevB.upNx + prevRelY * prevB.upNy;

    const currRelX = ball.x - f.x;
    const currRelY = ball.y - f.y;
    const currProj = currRelX * currB.cos + currRelY * currB.sin;
    const currSignedDist = currRelX * currB.upNx + currRelY * currB.upNy;

    const minSpan = -f.baseRadius * 0.8;
    const maxSpan = f.length + f.tipRadius * 0.5;

    if (prevSignedDist > 0 && currSignedDist <= 0) {
      const denom = prevSignedDist - currSignedDist;
      const alpha = denom > 1e-6 ? prevSignedDist / denom : 0.5;
      const crossProj = prevProj + (currProj - prevProj) * alpha;
      if (crossProj >= minSpan && crossProj <= maxSpan) {
        const t = clamp(crossProj / f.length, 0, 1);
        const localR = f.baseRadius + (f.tipRadius - f.baseRadius) * t;
        const minDist = ball.r + localR;
        const clampedProj = clamp(currProj, 0, f.length);
        const onBladeX = f.x + currB.cos * clampedProj;
        const onBladeY = f.y + currB.sin * clampedProj;
        ball.x = onBladeX + currB.upNx * minDist;
        ball.y = onBladeY + currB.upNy * minDist;
        const contactX = onBladeX + currB.upNx * localR;
        const contactY = onBladeY + currB.upNy * localR;
        this._applyFlipperSurfaceImpulse(ball, f, contactX, contactY, currB.upNx, currB.upNy, subDt);
      }
    } else if (prevSignedDist < -2 && currSignedDist >= 0) {
      const denom = currSignedDist - prevSignedDist;
      const alpha = denom > 1e-6 ? -prevSignedDist / denom : 0.5;
      const crossProj = prevProj + (currProj - prevProj) * alpha;
      if (crossProj >= minSpan && crossProj <= maxSpan) {
        const t = clamp(crossProj / f.length, 0, 1);
        const localR = f.baseRadius + (f.tipRadius - f.baseRadius) * t;
        const minDist = ball.r + localR;
        const clampedProj = clamp(currProj, 0, f.length);
        const onBladeX = f.x + currB.cos * clampedProj;
        const onBladeY = f.y + currB.sin * clampedProj;
        const downNx = -currB.upNx;
        const downNy = -currB.upNy;
        ball.x = onBladeX + downNx * minDist;
        ball.y = onBladeY + downNy * minDist;
        const contactX = onBladeX + downNx * localR;
        const contactY = onBladeY + downNy * localR;
        this._applyFlipperSurfaceImpulse(ball, f, contactX, contactY, downNx, downNy, subDt);
      }
    }

    this._collideFlipperCapsule(ball, f, f.angle, subDt);
  }

  _collideCircleBody(ball, cx, cy, bodyR, restitution, minImpulse = 0) {
    const dx = ball.x - cx;
    const dy = ball.y - cy;
    const minDist = ball.r + bodyR;
    const distSq = dx * dx + dy * dy;
    if (distSq >= minDist * minDist) return null;

    const dist = Math.sqrt(distSq);
    const nx = dist > 1e-6 ? dx / dist : 0;
    const ny = dist > 1e-6 ? dy / dist : -1;
    const pen = minDist - dist;
    ball.x += nx * pen;
    ball.y += ny * pen;

    const vn = ball.vx * nx + ball.vy * ny;
    if (vn < 0) {
      const tx = -ny;
      const ty = nx;
      const vt = ball.vx * tx + ball.vy * ty;
      const vnOut = Math.max(-vn * restitution, minImpulse);
      ball.vx = nx * vnOut + tx * vt * 0.96;
      ball.vy = ny * vnOut + ty * vt * 0.96;
    } else if (minImpulse > 0) {
      if (vn < minImpulse) {
        ball.vx += nx * (minImpulse - vn);
        ball.vy += ny * (minImpulse - vn);
      }
    }

    return { nx, ny };
  }

  _applyBounceJitter(nx, ny, impulse) {
    const dAng = (Math.random() - 0.5) * ((10 * Math.PI) / 180);
    const cos = Math.cos(dAng);
    const sin = Math.sin(dAng);
    const rnx = nx * cos - ny * sin;
    const rny = nx * sin + ny * cos;
    const len = Math.hypot(rnx, rny) || 1;
    const spdScale = 1 + (Math.random() - 0.5) * 0.12;
    return {
      nx: rnx / len,
      ny: rny / len,
      impulse: impulse * spdScale
    };
  }

  _registerBounceAndCheckLoop(ball, kind, id, baseNx, baseNy, baseImpulse) {
    if (!Array.isArray(ball.bounceHistory)) ball.bounceHistory = [];
    const last = ball.bounceHistory[ball.bounceHistory.length - 1];
    if (last && this.simTime - last.t > 2.5) {
      ball.bounceHistory = [];
    }
    ball.bounceHistory.push({ kind, id, t: this.simTime });

    if (ball.bounceHistory.length >= 4) {
      const recent = ball.bounceHistory.slice(-4);
      const allSlings = recent.every((e) => e.kind === 'slingshot');
      const twoBumpers =
        recent.every((e) => e.kind === 'bumper') && new Set(recent.map((e) => e.id)).size <= 2;

      if (allSlings || twoBumpers) {
        ball.bounceHistory = [];
        const centerX = this.playCenterX;
        const toCenter = ball.x < centerX ? 1 : -1;
        const shiftRad = (25 * Math.PI) / 180;
        const baseAng = Math.atan2(baseNy, baseNx);
        const rotAng = baseAng + (baseNx >= 0 ? -shiftRad : shiftRad);
        let nx = Math.cos(rotAng);
        let ny = Math.sin(rotAng);
        if (Math.abs(ball.x - centerX) > 40 && nx * toCenter < 0) {
          nx = Math.abs(nx) * toCenter;
        }
        if (ny > -0.82) {
          ny = -0.84;
        }
        const nLen = Math.hypot(nx, ny) || 1;
        nx /= nLen;
        ny /= nLen;
        const boosted = baseImpulse * 1.15;
        this._emit({
          type: 'loop_breaker',
          kind,
          id,
          ballId: ball.id,
          x: ball.x,
          y: ball.y
        });
        return { triggered: true, nx, ny, impulse: boosted };
      }
    }

    return {
      triggered: false,
      nx: baseNx,
      ny: baseNy,
      impulse: baseImpulse
    };
  }

  _collideTwoBalls(a, b) {
    if (a.layer !== b.layer || a.capturedBy || b.capturedBy) return;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const minDist = a.r + b.r;
    const distSq = dx * dx + dy * dy;
    if (distSq >= minDist * minDist || distSq < 1e-8) return;

    const dist = Math.sqrt(distSq);
    const nx = dx / dist;
    const ny = dy / dist;
    const pen = (minDist - dist) * 0.5;
    a.x -= nx * pen;
    a.y -= ny * pen;
    b.x += nx * pen;
    b.y += ny * pen;

    const rvx = b.vx - a.vx;
    const rvy = b.vy - a.vy;
    const rvn = rvx * nx + rvy * ny;
    if (rvn > 0) return;

    const e = 0.9;
    const j = -(1 + e) * rvn * 0.5;
    a.vx -= nx * j;
    a.vy -= ny * j;
    b.vx += nx * j;
    b.vy += ny * j;
  }

  _stepSub(subDt) {
    for (const f of this.flippers) {
      f.prevAngle = f.angle;
      const pressed = !this.tilted && (f.side === 'left' ? this.leftPressed : this.rightPressed);
      const target = pressed ? f.activeAngle : f.restAngle;
      const diff = target - f.angle;
      const rate = pressed ? f.upSpeed : f.downSpeed;
      const maxDelta = rate * subDt;
      if (Math.abs(diff) <= maxDelta) {
        f.angle = target;
      } else {
        f.angle += Math.sign(diff) * maxDelta;
      }
      f.omega = (f.angle - f.prevAngle) / subDt;
    }

    for (const g of this.gears) {
      g.angle = (g.angle + g.omega * subDt) % (Math.PI * 2);
    }

    for (const mt of this.movingTargets) {
      const prevX = mt.currX;
      const prevY = mt.currY;
      mt.phase += mt.speed * subDt;
      mt.currX = mt.x + Math.sin(mt.phase) * mt.rangeX;
      mt.currY = mt.y + (1 - Math.cos(mt.phase * 2)) * 0.5 * mt.arcY;
      mt.vx = (mt.currX - prevX) / subDt;
      mt.vy = (mt.currY - prevY) / subDt;
    }

    for (const toy of this.movingToys) {
      const prevX = toy.currX;
      const prevY = toy.currY;
      toy.phase += toy.waveFreq * subDt;
      toy.currX += toy.dir * toy.speed * subDt;
      if (toy.currX <= toy.minX) {
        toy.currX = toy.minX;
        toy.dir = 1;
      } else if (toy.currX >= toy.maxX) {
        toy.currX = toy.maxX;
        toy.dir = -1;
      }
      toy.currY = toy.y + Math.sin(toy.phase) * toy.waveAmp;
      toy.vx = (toy.currX - prevX) / subDt;
      toy.vy = (toy.currY - prevY) / subDt;
    }

    for (const tr of this.tunnelTrains) {
      const halfSpan = ((tr.carCount - 1) * 0.5) * tr.carSpacing + tr.carRadius;
      const minCenter = Math.max(tr.minX, 75 + halfSpan);
      const maxCenter = Math.min(tr.maxX, 725 - halfSpan);
      tr.currX += tr.dir * tr.speed * subDt;
      if (tr.currX <= minCenter) {
        tr.currX = minCenter;
        tr.dir = 1;
      } else if (tr.currX >= maxCenter) {
        tr.currX = maxCenter;
        tr.dir = -1;
      }
      for (const c of tr.cars) {
        c.x = tr.currX - tr.dir * (c.idx - (tr.carCount - 1) * 0.5) * tr.carSpacing;
        c.y = tr.trackY;
      }
    }

    for (const cb of this.captiveBalls) {
      const gravAlong = this.gravityX * cb.ux + this.gravityY * cb.uy;
      const returnAcc = -Math.max(240, Math.abs(gravAlong) + 180);
      cb.vs += returnAcc * subDt;
      cb.vs *= Math.exp(-1.1 * subDt);
      cb.s += cb.vs * subDt;
      if (cb.s <= cb.minS) {
        cb.s = cb.minS;
        if (cb.vs < 0) cb.vs = -cb.vs * 0.25;
      } else if (cb.s >= cb.maxS) {
        cb.s = cb.maxS;
        if (cb.vs > 110 && cb.bellCooldown <= 0) {
          cb.bellCooldown = 0.22;
          cb.bellFlash = 1;
          cb.hitCount += 1;
          this._emit({
            type: 'captive_bell',
            id: cb.id,
            score: cb.bellScore,
            multBoost: cb.multBoost,
            hitCount: cb.hitCount,
            x: cb.x2,
            y: cb.y2
          });
        }
        if (cb.vs > 0) cb.vs = -cb.vs * 0.65;
      }
      cb.bx = cb.x1 + cb.ux * cb.s;
      cb.by = cb.y1 + cb.uy * cb.s;
    }

    const pistonY = this._getPistonY();

    for (const ball of this.balls) {
      if (ball.capturedBy || ball._lockedConsumed) continue;
      if (ball.rampGrace > 0) {
        ball.rampGrace = Math.max(0, ball.rampGrace - subDt);
      }
      if (ball.rampReenterCooldown > 0) {
        ball.rampReenterCooldown = Math.max(0, ball.rampReenterCooldown - subDt);
      }
      if (ball.bounceFloorImmunity > 0) {
        ball.bounceFloorImmunity = Math.max(0, ball.bounceFloorImmunity - subDt);
      }
      ball.rampTime = ball.layer === 1 ? (ball.rampTime || 0) + subDt : 0;

      ball.prevX = ball.x;
      ball.prevY = ball.y;

      const { ax, ay } = this._computeAcceleration(ball);
      ball.vx += ax * subDt;
      ball.vy += ay * subDt;

      const damping = ball.layer === 1 && ball.rampEntrySpeed >= 300 ? 0.99995 : 0.9997;
      ball.vx *= damping;
      ball.vy *= damping;
      if (this.fluidDrag > 0) {
        const drag = Math.exp(-this.fluidDrag * subDt);
        ball.vx *= drag;
        ball.vy *= drag;
      }

      const speed = Math.hypot(ball.vx, ball.vy);
      if (speed > this.maxSpeed) {
        const k = this.maxSpeed / speed;
        ball.vx *= k;
        ball.vy *= k;
      }

      ball.x += ball.vx * subDt;
      ball.y += ball.vy * subDt;
      if (ball.y < this.height * 0.58 && ball.slingshotWindowHits?.length > 0) {
        ball.slingshotWindowHits = [];
      }

      // Spyruoklės stūmoklis
      if (
        this.hasPlunger &&
        ball.layer === 0 &&
        ball.x >= this.plunger.laneLeft &&
        ball.x <= this.plunger.laneRight &&
        ball.y >= this.plunger.laneTop &&
        ball.y + ball.r > pistonY
      ) {
        ball.y = pistonY - ball.r;
        if (ball.vy > 0) {
          ball.vy = ball.vy > 45 ? -ball.vy * 0.25 : 0;
        }
        ball.vx *= 0.92;
      }

      // Sienos (susikertančios rampos ant layer: 1 filtruojamos pagal activeRampId)
      ball._wallHitThisSub = false;
      for (const w of this.walls) {
        if (w.layer !== ball.layer) continue;
        if (ball.layer === 1 && w.isRampWall && w.rampId && ball.activeRampId && w.rampId !== ball.activeRampId) {
          continue;
        }
        if (
          this._collideSegment(
            ball,
            w.x1,
            w.y1,
            w.x2,
            w.y2,
            w.restitution,
            w.friction,
            null,
            subDt,
            w.isFlipperGuide
          )
        ) {
          ball._wallHitThisSub = true;
        }
      }

      // Vienpusiai varteliai
      for (const g of this.oneWayGates) {
        if (g.layer !== ball.layer) continue;
        const mx = (g.x1 + g.x2) * 0.5;
        const my = (g.y1 + g.y2) * 0.5;
        const sideDot = (ball.x - mx) * g.allowDir.x + (ball.y - my) * g.allowDir.y;
        const vDot = ball.vx * g.allowDir.x + ball.vy * g.allowDir.y;

        if (sideDot <= 4 && vDot >= 0) {
          const cp = closestPointOnSegment(ball.x, ball.y, g.x1, g.y1, g.x2, g.y2);
          if ((ball.x - cp.x) ** 2 + (ball.y - cp.y) ** 2 < (ball.r + 4) ** 2) {
            g.flapOpen = 0.2;
          }
        } else if (sideDot > 0 && vDot < 0) {
          this._collideSegment(ball, g.x1, g.y1, g.x2, g.y2, g.restitution, 0.02);
        }
      }

      // Prieš tikrindami menteles įsitikiname, kad nuo rampos iškritęs kamuoliukas jau grąžintas į layer: 0
      if (ball.layer === 1) {
        this._enforceRampContainment(ball);
      }

      // Mentelės (tikrinama tiek prieš judėjimą, tiek su swept CCD + galutiniu kampu)
      if (!(ball.bounceFloorImmunity > 0 && ball.vy < 0)) {
        for (const f of this.flippers) {
          if (f.layer !== ball.layer) continue;
          if (Math.abs(f.angle - f.prevAngle) > 1e-5) {
            this._collideFlipperCapsule(ball, f, f.prevAngle, subDt);
          }
          this._collideFlipper(ball, f, subDt);
        }
      }

      // Momentinis slaptųjų kambarių dugno batutas (tik centrinis tarpas 245..555 + kišenių saugiklis!)
      if (this.bounceFloor && ball.layer === 0 && !ball.capturedBy) {
        const bf = this.bounceFloor;
        const outsideGapTrap = ball.y > 930 && (ball.x < bf.x1 || ball.x > bf.x2);
        const normalHit =
          ball.y >= bf.y &&
          ball.x >= bf.x1 - ball.r &&
          ball.x <= bf.x2 + ball.r &&
          ball.vy > -120;
        if (outsideGapTrap || normalHit) {
          if (outsideGapTrap) {
            ball.x = this.width * 0.5;
            ball.y = 965;
          }
          const launchVy = -(bf.minSpeedY + Math.random() * Math.max(0, bf.maxSpeedY - bf.minSpeedY));
          const centerPull = clamp((this.width * 0.5 - ball.x) * 0.75, -80, 80);
          const spreadSign = Math.random() < 0.5 ? -1 : 1;
          const spread = spreadSign * (65 + Math.random() * 70);
          ball.vx = clamp(centerPull + spread, -140, 140);
          ball.vy = launchVy;
          ball.y = Math.min(ball.y, bf.y - 3);
          ball.bounceFloorImmunity = 0.12;
          ball.stuckTime = 0;
          ball.bandStuckTime = 0;
          ball.bounceHistory = [];
          ball.slingshotWindowHits = [];
          bf.flash = 1.0;
          bf.lastHitX = ball.x;
          this._emit({
            type: 'bounce_floor',
            x: ball.x,
            y: bf.y,
            color: bf.color,
            ballId: ball.id
          });
        }
      }

      // Vienpusiai plazmos greitintuvai (Boost Pads – tik kylant aukštyn arba skersai!)
      for (const bp of this.boostPads) {
        if (ball.layer !== bp.layer || bp.cooldown > 0 || ball.capturedBy) continue;
        if (ball.vy >= bp.maxTriggerVy) continue;
        const dx = ball.x - bp.x;
        const dy = ball.y - bp.y;
        const triggerR = bp.radius + ball.r * 0.4;
        if (dx * dx + dy * dy <= triggerR * triggerR) {
          ball.vy = Math.min(ball.vy, bp.boostVy);
          ball.vx *= bp.vxDamp;
          ball.stuckTime = 0;
          ball.bandStuckTime = 0;
          bp.cooldown = bp.cooldownTime;
          bp.flash = 1.0;
          this._emit({
            type: 'boost_pad',
            id: bp.id,
            x: bp.x,
            y: bp.y,
            score: bp.score,
            color: bp.color,
            label: bp.label,
            ballId: ball.id
          });
        }
      }

      // Skydo Galios apsauginis energijos barjeras tarp apatinių mentelių
      if (this.centerShield.active && this.hasPlunger && ball.layer === 0) {
        const cs = this.centerShield;
        this._collideSegment(ball, cs.x1, cs.y1, cs.x2, cs.y2, 0.9, 0.01, () => {
          ball.vy = Math.min(ball.vy, -660);
          cs.flash = 1;
          this._emit({
            type: 'shield_save',
            x: (cs.x1 + cs.x2) * 0.5,
            y: cs.y1,
            ballId: ball.id
          });
        });
      }

      // Iššokantis apsauginis centrinis stulpelis (Center Post)
      if (
        this.centerPost &&
        this.centerPost.active &&
        ball.layer === this.centerPost.layer &&
        !(ball.bounceFloorImmunity > 0 && ball.vy < 0)
      ) {
        const cp = this.centerPost;
        const hit = this._collideCircleBody(ball, cp.x, cp.y, cp.radius, 0.88, cp.impulse);
        if (hit) {
          if (hit.ny < 0.35) {
            ball.vy = Math.min(ball.vy, -Math.max(360, cp.impulse * 0.92));
          }
          cp.flash = 1;
          if (cp.hitCooldown <= 0) {
            cp.hitCooldown = 0.15;
            this._emit({
              type: 'center_post_save',
              id: cp.id,
              score: cp.score,
              x: cp.x,
              y: cp.y,
              ballId: ball.id
            });
          }
        }
      }

      // Guminiai stulpeliai (Posts)
      for (const p of this.posts) {
        if (p.layer !== ball.layer) continue;
        const kick = this.tilted ? 0 : p.impulse;
        const hit = this._collideCircleBody(ball, p.x, p.y, p.radius, p.restitution, kick);
        if (hit && !this.tilted) {
          p.flash = 1;
          if (p.cooldown <= 0) {
            p.cooldown = 0.12;
            this._emit({
              type: 'post_hit',
              id: p.id,
              score: p.score,
              x: p.x,
              y: p.y,
              ballId: ball.id
            });
          }
        }
      }

      // Judantis taikinys (Moving Target / Treasure Chest)
      for (const mt of this.movingTargets) {
        if (mt.layer !== ball.layer) continue;
        const halfW = Math.max(8, mt.width * 0.5 - mt.height * 0.5);
        const capR = mt.height * 0.5;
        const cp = closestPointOnSegment(ball.x, ball.y, mt.currX - halfW, mt.currY, mt.currX + halfW, mt.currY);
        const dx = ball.x - cp.x;
        const dy = ball.y - cp.y;
        const minDist = ball.r + capR;
        const distSq = dx * dx + dy * dy;
        if (distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq);
          const nx = dist > 1e-6 ? dx / dist : 0;
          const ny = dist > 1e-6 ? dy / dist : 1;
          const pen = minDist - dist;
          ball.x += nx * pen;
          ball.y += ny * pen;
          const rvx = ball.vx - mt.vx;
          const rvy = ball.vy - mt.vy;
          const rvn = rvx * nx + rvy * ny;
          if (rvn < 0) {
            const tx = -ny;
            const ty = nx;
            const rvt = rvx * tx + rvy * ty;
            const vnOut = Math.max(-rvn * 0.9, mt.impulse);
            ball.vx = mt.vx * 0.35 + nx * vnOut + tx * rvt * 0.94;
            ball.vy = mt.vy * 0.35 + ny * vnOut + ty * rvt * 0.94;
          }
          mt.flash = 1;
          if (mt.hitCooldown <= 0) {
            mt.hitCooldown = 0.35;
            mt.hits += 1;
            this._emit({
              type: 'moving_target',
              id: mt.id,
              score: mt.score,
              hits: mt.hits,
              x: mt.currX,
              y: mt.currY,
              ballId: ball.id
            });
          }
        }
      }

      // Gyvi judantys stalo „žaislai“ (Garvežys, NSO lėkštė, Piratų laivas)
      for (const toy of this.movingToys) {
        if (toy.layer !== ball.layer) continue;
        const halfSpan = Math.max(12, toy.width * 0.5 - toy.height * 0.5);
        const capR = toy.height * 0.5;
        const cp = closestPointOnSegment(
          ball.x,
          ball.y,
          toy.currX - halfSpan,
          toy.currY,
          toy.currX + halfSpan,
          toy.currY
        );
        const dx = ball.x - cp.x;
        const dy = ball.y - cp.y;
        const minDist = ball.r + capR;
        const distSq = dx * dx + dy * dy;
        if (distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq);
          const nx = dist > 1e-6 ? dx / dist : 0;
          const ny = dist > 1e-6 ? dy / dist : 1;
          const pen = minDist - dist;
          ball.x += nx * pen;
          ball.y += ny * pen;
          const rvx = ball.vx - toy.vx;
          const rvy = ball.vy - toy.vy;
          const rvn = rvx * nx + rvy * ny;
          if (rvn < 0) {
            const tx = -ny;
            const ty = nx;
            const rvt = rvx * tx + rvy * ty;
            const vnOut = Math.max(-rvn * 0.9, toy.impulse);
            ball.vx = toy.vx * 0.3 + nx * vnOut + tx * rvt * 0.94;
            ball.vy = toy.vy * 0.3 + ny * vnOut + ty * rvt * 0.94;
          }
          toy.flash = 1;
          if (toy.hitCooldown <= 0) {
            toy.hitCooldown = 0.35;
            toy.wobble = 1;
            if (toy.reverseOnHit) {
              toy.dir *= -1;
              toy.cannonFlash = 1;
            }
            if (toy.dropStars) {
              for (const dxOff of [-75, 0, 75]) {
                this.spawnToyPickup({
                  kind: 'energy_star',
                  x: toy.currX + dxOff,
                  y: toy.currY + 55,
                  vx: dxOff * 1.4,
                  vy: 90,
                  radius: 17,
                  score: 250,
                  color: '#34d399',
                  layer: toy.layer,
                  life: 12
                });
              }
            }
            if (toy.roomCooldown > 0) {
              toy.hits = 0;
              this._emit({
                type: 'moving_toy_hit',
                id: toy.id,
                kind: toy.kind,
                name: toy.name,
                score: toy.score,
                hits: 0,
                hitsRequired: toy.hitsRequired,
                nextHitsRequired: toy.hitsRequired,
                recharging: true,
                roomCooldown: toy.roomCooldown,
                unlockRoomId: null,
                x: toy.currX,
                y: toy.currY,
                ballId: ball.id
              });
            } else {
              toy.hits += 1;
              const requiredNow = toy.hitsRequired;
              let unlockedRoom = null;
              let reportedHits = toy.hits;
              if (toy.hits >= requiredNow) {
                unlockedRoom = toy.unlockRoomId || null;
                if (unlockedRoom) {
                  toy.roomCooldown = toy.roomCooldownDuration || MOVING_TOY_ROOM_COOLDOWN;
                  toy.unlockedCount += 1;
                  toy.hitsRequired = getMovingToyHitsRequired(toy.unlockedCount, toy.hitSteps);
                }
                reportedHits = requiredNow;
                toy.hits = 0;
              }
              this._emit({
                type: 'moving_toy_hit',
                id: toy.id,
                kind: toy.kind,
                name: toy.name,
                score: toy.score,
                hits: reportedHits,
                hitsRequired: requiredNow,
                nextHitsRequired: toy.hitsRequired,
                recharging: false,
                roomCooldown: toy.roomCooldown,
                unlockRoomId: unlockedRoom,
                x: toy.currX,
                y: toy.currY,
                ballId: ball.id
              });
            }
          }
        }
      }

      // Žaislų ir asteroidų numetami prizai (Energijos žvaigždės / Deimantai)
      for (const pk of this.toyPickups) {
        if (pk.collected || pk.layer !== ball.layer) continue;
        const dist = Math.hypot(ball.x - pk.x, ball.y - pk.y);
        if (dist <= ball.r + pk.radius) {
          pk.collected = true;
          this._emit({
            type: 'toy_pickup',
            id: pk.id,
            kind: pk.kind,
            score: pk.score,
            color: pk.color,
            x: pk.x,
            y: pk.y,
            ballId: ball.id
          });
        }
      }

      // Asteroidų šaudyklos asteroidai (Slaptas kambarys)
      for (const ast of this.asteroids) {
        if (ast.destroyed || ast.layer !== ball.layer) continue;
        const hit = this._collideCircleBody(ball, ast.x, ast.y, ast.radius, 0.85, 560);
        if (hit && ast.hitCooldown <= 0) {
          ast.hitCooldown = 0.14;
          ast.flash = 1;
          ast.hp -= 1;
          if (ast.hp > 0) {
            this._emit({
              type: 'asteroid_crack',
              id: ast.id,
              score: ast.crackScore,
              hp: ast.hp,
              x: ast.x,
              y: ast.y,
              color: ast.color,
              ballId: ball.id
            });
          } else {
            ast.destroyed = true;
            for (const dirSign of [-1, 1]) {
              this.spawnToyPickup({
                kind: 'diamond',
                x: ast.x + dirSign * 18,
                y: ast.y + 12,
                vx: dirSign * 95,
                vy: 140,
                radius: 15,
                score: 250,
                color: '#67e8f9',
                layer: ast.layer,
                life: 8
              });
            }
            this._emit({
              type: 'asteroid_destroy',
              id: ast.id,
              score: ast.score,
              x: ast.x,
              y: ast.y,
              color: ast.color,
              ballId: ball.id
            });
          }
        }
      }

      // Tunelio traukinukai ir kasyklos vagonėliai (Slaptieji kambariai)
      for (const tr of this.tunnelTrains) {
        if (tr.layer !== ball.layer) continue;
        for (const c of tr.cars) {
          const hit = this._collideCircleBody(ball, c.x, c.y, tr.carRadius, 0.86, 650);
          if (hit && c.hitCooldown <= 0) {
            c.hitCooldown = 0.35;
            c.flash = 1;
            if (tr.isGolden && c.isLoco) {
              this._emit({
                type: 'tunnel_train_jackpot',
                id: `${tr.id}_loco`,
                score: tr.locoScore,
                x: c.x,
                y: c.y,
                color: '#fde047',
                ballId: ball.id
              });
            } else {
              c.opened = true;
              const wagons = tr.isGolden ? tr.cars.filter((car) => !car.isLoco) : tr.cars;
              const allOpened = wagons.length > 0 && wagons.every((car) => car.opened);
              this._emit({
                type: 'tunnel_wagon_hit',
                id: `${tr.id}_${c.idx}`,
                trainKind: tr.kind,
                score: tr.wagonScore,
                x: c.x,
                y: c.y,
                color: tr.color,
                ballId: ball.id
              });
              if (allOpened) {
                for (const car of wagons) car.opened = false;
              }
            }
          }
        }
      }

      // Kylančių magmos burbulų bamperiai (Slaptas kambarys)
      for (const mb of this.magmaBubbles) {
        if (mb.popped || mb.layer !== ball.layer) continue;
        const hit = this._collideCircleBody(ball, mb.x, mb.y, mb.radius, 0.9, mb.impulse);
        if (hit) {
          mb.popped = true;
          mb.respawnTimer = 1.8;
          mb.flash = 1;
          this._emit({
            type: 'magma_bubble_pop',
            id: mb.id,
            score: mb.score,
            x: mb.x,
            y: mb.y,
            color: mb.color,
            ballId: ball.id
          });
        }
      }

      // Įkalintas kamuoliukas (Captive Ball)
      for (const cb of this.captiveBalls) {
        if (cb.layer !== ball.layer) continue;
        const relX = ball.x - cb.x1;
        const relY = ball.y - cb.y1;
        const sAlong = relX * cb.ux + relY * cb.uy;
        const perp = relX * cb.px + relY * cb.py;

        const dx = ball.x - cb.bx;
        const dy = ball.y - cb.by;
        const minDist = ball.r + cb.radius;
        const distSq = dx * dx + dy * dy;
        if (distSq < minDist * minDist && distSq > 1e-8) {
          const dist = Math.sqrt(distSq);
          const nx = dx / dist;
          const ny = dy / dist;
          const pen = minDist - dist;
          ball.x += nx * pen;
          ball.y += ny * pen;

          const cbVx = cb.vs * cb.ux;
          const cbVy = cb.vs * cb.uy;
          const rvx = ball.vx - cbVx;
          const rvy = ball.vy - cbVy;
          const rvn = rvx * nx + rvy * ny;
          if (rvn < 0) {
            const impulseMag = -(1 + 0.88) * rvn;
            ball.vx += nx * impulseMag * 0.72;
            ball.vy += ny * impulseMag * 0.72;
            const intoLane = -(nx * cb.ux + ny * cb.uy) * impulseMag;
            cb.vs = Math.max(cb.vs, intoLane * 1.45, 580);
            cb.flash = 1;
            if (cb.hitCooldown <= 0) {
              cb.hitCooldown = 0.16;
              this._emit({
                type: 'captive_hit',
                id: cb.id,
                score: 140,
                x: cb.bx,
                y: cb.by,
                ballId: ball.id
              });
            }
          }
        }

        // Neleidžiame žaidėjo kamuoliukui giliai įlįsti į captive takelio vidų
        if (Math.abs(perp) <= cb.halfW + 4 && sAlong > cb.minS + 6 && sAlong < cb.len + 12) {
          const pushBack = sAlong - (cb.minS + 6);
          ball.x -= cb.ux * pushBack;
          ball.y -= cb.uy * pushBack;
          const vAlong = ball.vx * cb.ux + ball.vy * cb.uy;
          if (vAlong > 0) {
            ball.vx -= cb.ux * vAlong * 1.6;
            ball.vy -= cb.uy * vAlong * 1.6;
          }
        }
      }

      // Pop-Bumpers (su ±5° / ±6% variacija ir Loop Breaker apsauga)
      for (const b of this.bumpers) {
        if (b.layer !== ball.layer) continue;
        const kick = this.tilted ? 0 : b.impulse;
        const hit = this._collideCircleBody(ball, b.x, b.y, b.radius, 0.85, kick);
        if (hit && !this.tilted) {
          const jittered = this._applyBounceJitter(hit.nx, hit.ny, b.impulse);
          const loopRes = this._registerBounceAndCheckLoop(
            ball,
            'bumper',
            b.id,
            jittered.nx,
            jittered.ny,
            jittered.impulse
          );
          const outSpeed = loopRes.triggered
            ? loopRes.impulse
            : Math.max(Math.hypot(ball.vx, ball.vy), loopRes.impulse);
          ball.vx = loopRes.nx * outSpeed;
          ball.vy = loopRes.ny * outSpeed;
          b.flash = 1;
          this._emit({
            type: 'bumper',
            id: b.id,
            score: b.score,
            x: b.x,
            y: b.y,
            ballId: ball.id
          });
        }
      }

      // Besisukantys krumpliaračiai (Gears)
      for (const g of this.gears) {
        if (g.layer !== ball.layer) continue;
        const effectiveR = g.radius + g.toothHeight * 0.45;
        const dx = ball.x - g.x;
        const dy = ball.y - g.y;
        const minDist = ball.r + effectiveR;
        const distSq = dx * dx + dy * dy;
        if (distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq);
          const nx = dist > 1e-6 ? dx / dist : 0;
          const ny = dist > 1e-6 ? dy / dist : -1;
          const pen = minDist - dist;
          ball.x += nx * pen;
          ball.y += ny * pen;

          const rx = nx * effectiveR;
          const ry = ny * effectiveR;
          const vSurfX = -g.omega * ry;
          const vSurfY = g.omega * rx;
          const rvx = ball.vx - vSurfX;
          const rvy = ball.vy - vSurfY;
          const rvn = rvx * nx + rvy * ny;
          if (rvn < 0) {
            const j = -(1 + 0.72) * rvn;
            ball.vx += nx * j;
            ball.vy += ny * j;
            const tx = -ny;
            const ty = nx;
            ball.vx += tx * g.omega * 65;
            ball.vy += ty * g.omega * 65;
            g.flash = 1;
            if (g.hitCooldown <= 0) {
              g.hitCooldown = 0.16;
              this._emit({
                type: 'gear_hit',
                id: g.id,
                x: g.x,
                y: g.y,
                score: 65,
                ballId: ball.id
              });
            }
          }
        }
      }

      // Slingshots (kylantis įstrižas atmušimas ny <= -0.74 ir 3 smūgių / 4.0 s Loop Breaker be klaidingų nusinulinimų)
      for (const s of this.slingshots) {
        if (s.layer !== ball.layer) continue;
        this._collideSegment(ball, s.p0.x, s.p0.y, s.p1.x, s.p1.y, 0.72, 0.02, (impact, nx, ny) => {
          if (!this.tilted && s.cooldown <= 0 && impact > 45) {
            const outwardDot = nx * s.activeNormal.x + ny * s.activeNormal.y;
            if (outwardDot > 0.35) {
              const midX = (s.p0.x + s.p1.x) * 0.5;
              const inwardSign = midX < this.playCenterX ? 1 : -1;
              let dirX = Math.abs(s.activeNormal.x) * inwardSign;
              let dirY = Math.min(s.activeNormal.y, -0.76);
              const dLen = Math.hypot(dirX, dirY) || 1;
              dirX /= dLen;
              dirY /= dLen;

              const jittered = this._applyBounceJitter(dirX, dirY, s.impulse);
              if (jittered.ny > -0.74) {
                jittered.ny = -0.74;
                jittered.nx = inwardSign * Math.sqrt(1 - 0.74 * 0.74);
              } else {
                const jLen = Math.hypot(jittered.nx, jittered.ny) || 1;
                jittered.nx /= jLen;
                jittered.ny /= jLen;
              }

              if (!Array.isArray(ball.slingshotWindowHits)) ball.slingshotWindowHits = [];
              ball.slingshotWindowHits = ball.slingshotWindowHits.filter(
                (t) => this.simTime - t <= 4.0
              );
              ball.slingshotWindowHits.push(this.simTime);

              if (ball.slingshotWindowHits.length >= 3) {
                ball.slingshotWindowHits = [];
                ball.bounceHistory = [];
                const toCenterVx = clamp((this.playCenterX - ball.x) * 1.1, -240, 240);
                ball.vx = toCenterVx + (Math.random() - 0.5) * 280;
                ball.vy = -1260;
                s.flash = 1;
                s.cooldown = 0.1;
                this._emit({
                  type: 'slingshot',
                  id: s.id,
                  score: s.score,
                  x: midX,
                  y: (s.p0.y + s.p1.y) * 0.5,
                  ballId: ball.id
                });
                this._emit({
                  type: 'loop_breaker',
                  kind: 'slingshot',
                  id: s.id,
                  ballId: ball.id,
                  x: ball.x,
                  y: ball.y
                });
              } else {
                const tx = -jittered.ny;
                const ty = jittered.nx;
                const vt = (ball.vx * tx + ball.vy * ty) * 0.18;
                ball.vx = jittered.nx * jittered.impulse + tx * vt;
                ball.vy = jittered.ny * jittered.impulse + ty * vt;
                s.flash = 1;
                s.cooldown = 0.1;
                this._emit({
                  type: 'slingshot',
                  id: s.id,
                  score: s.score,
                  x: midX,
                  y: (s.p0.y + s.p1.y) * 0.5,
                  ballId: ball.id
                });
              }
            }
          }
        });
        this._collideSegment(ball, s.p1.x, s.p1.y, s.p2.x, s.p2.y, 0.52, 0.02);
        this._collideSegment(ball, s.p2.x, s.p2.y, s.p0.x, s.p0.y, 0.52, 0.02);
      }

      // Kickbacks
      for (const kb of this.kickbacks) {
        if (!kb.active || kb.cooldown > 0 || ball.layer !== kb.layer) continue;
        if (
          ball.x >= kb.x &&
          ball.x <= kb.x + kb.w &&
          ball.y >= kb.y &&
          ball.y <= kb.y + kb.h &&
          ball.vy > 0
        ) {
          ball.vy = kb.impulseY;
          ball.vx = kb.impulseX;
          kb.cooldown = kb.rechargeTime;
          kb.flash = 1;
          this._emit({
            type: 'kickback',
            id: kb.id,
            x: kb.x + kb.w * 0.5,
            y: kb.y + kb.h * 0.5,
            score: kb.score,
            ballId: ball.id
          });
        }
      }

      // Drop Targets
      for (const dt of this.dropTargets) {
        if (dt.down || dt.layer !== ball.layer) continue;
        this._collideSegment(ball, dt.x1, dt.y1, dt.x2, dt.y2, 0.6, 0.02, () => {
          dt.down = true;
          dt.flash = 1;
          this.chargeCenterPost(1);
          this._emit({
            type: 'drop_target',
            id: dt.id,
            groupId: dt.groupId,
            score: dt.score,
            x: (dt.x1 + dt.x2) * 0.5,
            y: (dt.y1 + dt.y2) * 0.5,
            ballId: ball.id
          });

          const group = this.dropTargets.filter((t) => t.groupId === dt.groupId);
          if (group.length > 0 && group.every((t) => t.down)) {
            for (const t of group) t.resetTimer = 1.6;
            this._emit({
              type: 'drop_target_group',
              groupId: dt.groupId,
              score: dt.groupBonus,
              x: (dt.x1 + dt.x2) * 0.5,
              y: (dt.y1 + dt.y2) * 0.5,
              ballId: ball.id
            });
          }
        });
      }

      // Rollover Lanes
      for (const ro of this.rollovers) {
        if (ro.layer !== ball.layer || ro.cooldown > 0) continue;
        const distSq = (ball.x - ro.x) ** 2 + (ball.y - ro.y) ** 2;
        if (distSq <= (ro.radius + ball.r * 0.45) ** 2) {
          ro.cooldown = 0.45;
          const wasLit = ro.lit;
          ro.lit = true;
          ro.flash = 1;
          if (!wasLit) {
            this.chargeCenterPost(1);
          }
          this._emit({
            type: 'rollover',
            id: ro.id,
            groupId: ro.groupId,
            score: ro.score,
            newlyLit: !wasLit,
            x: ro.x,
            y: ro.y,
            ballId: ball.id
          });

          const group = this.rollovers.filter((r) => r.groupId === ro.groupId);
          if (group.length > 0 && group.every((r) => r.lit)) {
            for (const r of group) r.lit = false;
            this._emit({
              type: 'rollover_group',
              groupId: ro.groupId,
              score: ro.groupBonus,
              x: ro.x,
              y: ro.y,
              ballId: ball.id
            });
          }
        }
      }

      // Spinners
      for (const sp of this.spinners) {
        if (sp.layer !== ball.layer) continue;
        const halfW = sp.width * 0.5;
        const cos = Math.cos(sp.angle);
        const sin = Math.sin(sp.angle);
        const sx1 = sp.x - cos * halfW;
        const sy1 = sp.y - sin * halfW;
        const sx2 = sp.x + cos * halfW;
        const sy2 = sp.y + sin * halfW;
        const crossed = segmentsIntersect(ball.prevX, ball.prevY, ball.x, ball.y, sx1, sy1, sx2, sy2);
        const cp = closestPointOnSegment(ball.x, ball.y, sx1, sy1, sx2, sy2);
        const near = (ball.x - cp.x) ** 2 + (ball.y - cp.y) ** 2 <= (ball.r + 3) ** 2;

        if (crossed || near) {
          if (!sp.insideBalls.has(ball.id)) {
            sp.insideBalls.add(ball.id);
            const spd = Math.hypot(ball.vx, ball.vy);
            if (spd > 60) {
              sp.spinVel += clamp(spd * 0.045, 10, 52);
              sp.flash = 1;
              this._emit({
                type: 'spinner_hit',
                id: sp.id,
                x: sp.x,
                y: sp.y,
                ballId: ball.id
              });
            }
          }
        } else {
          sp.insideBalls.delete(ball.id);
        }
      }

      // Teleporters
      for (const tp of this.teleporters) {
        if (tp.layer !== ball.layer || tp.cooldown > 0) continue;
        const dist = Math.hypot(ball.x - tp.x, ball.y - tp.y);
        if (dist <= tp.radius + ball.r * 0.35) {
          const target = this.teleporters.find((t) => t.id === tp.targetId);
          if (target) {
            tp.cooldown = 1.1;
            target.cooldown = 1.1;
            tp.flash = 1;
            target.flash = 1;
            const ang = tp.exitAngle;
            ball.x = target.x + Math.cos(ang) * (target.radius + ball.r + 5);
            ball.y = target.y + Math.sin(ang) * (target.radius + ball.r + 5);
            ball.vx = Math.cos(ang) * tp.exitSpeed;
            ball.vy = Math.sin(ang) * tp.exitSpeed;
            ball.inPlungerLane = false;
            this._sanitizeBall(ball);
            ball.trail = [];
            ball.anchorX = ball.x;
            ball.anchorY = ball.y;
            ball.stuckTime = 0;
            ball.bandAnchorY = ball.y;
            ball.bandStuckTime = 0;
            ball.bounceHistory = [];
            ball.slingshotWindowHits = [];
            this._emit({
              type: 'teleport',
              fromId: tp.id,
              toId: target.id,
              x: target.x,
              y: target.y,
              score: 250,
              ballId: ball.id
            });
            break;
          }
        }
      }

      // Sinkholes (įprasta anga, Viktorinos anga, Slapto kambario portalas)
      for (const sh of this.sinkholes) {
        if (sh.layer !== ball.layer || sh.capturedBallId !== null || sh.cooldown > 0) continue;
        const dist = Math.hypot(ball.x - sh.x, ball.y - sh.y);
        const catchR = sh.mode === 'secret_portal' && sh.unlocked ? sh.radius * 0.85 + 6 : sh.radius * 0.85;
        if (dist <= catchR) {
          sh.capturedBallId = ball.id;
          sh.flash = 1;
          ball.capturedBy = sh.id;
          ball.x = sh.x;
          ball.y = sh.y;
          ball.vx = 0;
          ball.vy = 0;
          ball.anchorX = ball.x;
          ball.anchorY = ball.y;
          ball.stuckTime = 0;
          ball.bandAnchorY = ball.y;
          ball.bandStuckTime = 0;
          ball.bounceHistory = [];
          ball.slingshotWindowHits = [];

          if (sh.mode === 'quiz') {
            if (sh.quizCooldown > 0) {
              sh.externalHold = false;
              sh.timer = 0.2;
              this._emit({
                type: 'quiz_hole_recharging',
                id: sh.id,
                score: QUIZ_RECHARGING_SCORE,
                remaining: sh.quizCooldown,
                x: sh.x,
                y: sh.y,
                ballId: ball.id
              });
            } else {
              sh.externalHold = true;
              sh.timer = 0;
              this._emit({
                type: 'quiz_hole_enter',
                id: sh.id,
                score: sh.score,
                x: sh.x,
                y: sh.y,
                ballId: ball.id
              });
            }
          } else if (sh.mode === 'secret_portal') {
            if (sh.unlocked) {
              sh.externalHold = true;
              sh.timer = 0;
              this._emit({
                type: 'secret_portal_enter',
                id: sh.id,
                score: sh.score,
                x: sh.x,
                y: sh.y,
                ballId: ball.id
              });
            } else {
              sh.externalHold = false;
              sh.timer = 0.45;
              this._emit({
                type: 'secret_portal_locked',
                id: sh.id,
                score: 80,
                x: sh.x,
                y: sh.y,
                ballId: ball.id
              });
            }
          } else {
            sh.externalHold = false;
            sh.timer = sh.holdTime;
            this._emit({
              type: 'sinkhole_capture',
              id: sh.id,
              mode: sh.mode,
              score: sh.score,
              x: sh.x,
              y: sh.y,
              ballId: ball.id
            });
          }
          break;
        }
      }

      // Kamuoliukų užrakinimo kapsulės (Ball Lock)
      for (const bl of this.ballLocks) {
        if (
          ball.layer !== bl.layer ||
          ball.capturedBy ||
          ball._lockedConsumed ||
          bl.cooldown > 0 ||
          bl.releaseQueue > 0
        ) {
          continue;
        }
        const dist = Math.hypot(ball.x - bl.x, ball.y - bl.y);
        if (dist <= bl.radius * 0.9) {
          bl.lockedCount += 1;
          bl.flash = 1;
          bl.cooldown = 0.85;
          ball._lockedConsumed = true;
          ball.capturedBy = bl.id;
          ball.vx = 0;
          ball.vy = 0;
          if (bl.lockedCount < bl.maxLocks) {
            this._emit({
              type: 'ball_locked',
              id: bl.id,
              lockedCount: bl.lockedCount,
              maxLocks: bl.maxLocks,
              score: bl.scorePerLock,
              x: bl.x,
              y: bl.y,
              ballId: ball.id
            });
            const otherActive = this.balls.some((b) => b !== ball && !b._lockedConsumed);
            if (!otherActive) {
              this.spawnBall();
            }
          } else {
            bl.lockedCount = 0;
            bl.cooldown = 1.6;
            const remainingActive = this.balls.filter((b) => b !== ball && !b._lockedConsumed).length;
            if (this.multiballCooldown <= 0) {
              this.multiballCooldown = MULTIBALL_COOLDOWN;
              bl.releaseQueue = Math.max(1, Math.min(bl.maxLocks, this.maxActiveBalls - remainingActive));
              bl.releaseTimer = 0.05;
              this._emit({
                type: 'ball_lock_multiball',
                id: bl.id,
                count: bl.releaseQueue,
                score: bl.multiballBonus,
                x: bl.x,
                y: bl.y,
                ballId: ball.id
              });
            } else {
              bl.releaseQueue = remainingActive === 0 ? 1 : 0;
              bl.releaseTimer = 0.05;
              this._emit({
                type: 'ball_locked',
                id: bl.id,
                lockedCount: bl.maxLocks,
                maxLocks: bl.maxLocks,
                score: bl.scorePerLock,
                x: bl.x,
                y: bl.y,
                ballId: ball.id
              });
            }
          }
          break;
        }
      }

      if (ball._lockedConsumed || ball.capturedBy) {
        this._sanitizeBall(ball);
        continue;
      }

      // Šoninės katapultos (Kickers)
      for (const k of this.kickers) {
        if (k.layer !== ball.layer || k.capturedBallId !== null || k.cooldown > 0) continue;
        const dist = Math.hypot(ball.x - k.x, ball.y - k.y);
        if (dist <= k.radius * 0.92) {
          k.capturedBallId = ball.id;
          k.timer = k.holdTime;
          k.flash = 1;
          ball.capturedBy = k.id;
          ball.x = k.x;
          ball.y = k.y;
          ball.vx = 0;
          ball.vy = 0;
          ball.anchorX = ball.x;
          ball.anchorY = ball.y;
          ball.stuckTime = 0;
          ball.bandAnchorY = ball.y;
          ball.bandStuckTime = 0;
          ball.bounceHistory = [];
          ball.slingshotWindowHits = [];
          this._emit({
            type: 'kicker_capture',
            id: k.id,
            score: Math.round(k.score * 0.35),
            x: k.x,
            y: k.y,
            ballId: ball.id
          });
          break;
        }
      }

      if (ball.capturedBy) {
        this._sanitizeBall(ball);
        continue;
      }

      // Centriniai magnetiniai greitintuvai (Warp Rings)
      for (const wr of this.warpRings) {
        if (wr.layer !== ball.layer || wr.capturedBallId !== null || wr.cooldown > 0) continue;
        const dist = Math.hypot(ball.x - wr.x, ball.y - wr.y);
        if (dist <= wr.radius * 0.95) {
          wr.capturedBallId = ball.id;
          wr.timer = wr.spinTime;
          wr.spinAngle = Math.atan2(ball.y - wr.y, ball.x - wr.x);
          wr.flash = 1;
          ball.capturedBy = wr.id;
          ball.vx = 0;
          ball.vy = 0;
          ball.anchorX = wr.x;
          ball.anchorY = wr.y;
          ball.stuckTime = 0;
          ball.bandAnchorY = wr.y;
          ball.bandStuckTime = 0;
          ball.bounceHistory = [];
          ball.slingshotWindowHits = [];
          this._emit({
            type: 'warp_ring_capture',
            id: wr.id,
            score: Math.round(wr.score * 0.35),
            x: wr.x,
            y: wr.y,
            ballId: ball.id
          });
          break;
        }
      }

      if (ball.capturedBy) {
        this._sanitizeBall(ball);
        continue;
      }

      // Stalo Bosas
      if (this.boss && ball.layer === this.boss.layer) {
        const boss = this.boss;
        if (boss.type === 'sphere' && boss.barriersActive) {
          for (const bar of boss.barriers) {
            this._collideSegment(ball, bar.x1, bar.y1, bar.x2, bar.y2, 0.78, 0.02, () => {
              if (boss.barrierHitCooldown <= 0) {
                boss.barrierHitCooldown = 0.2;
                this._emit({
                  type: 'boss_barrier_hit',
                  id: boss.id,
                  x: (bar.x1 + bar.x2) * 0.5,
                  y: (bar.y1 + bar.y2) * 0.5,
                  score: 50,
                  ballId: ball.id
                });
              }
            });
          }
        }

        const hit = this._collideCircleBody(ball, boss.x, boss.y, boss.radius, 0.85, 700);
        if (hit && boss.hitCooldown <= 0) {
          boss.hitCooldown = 0.35;
          let shieldBlocked = false;
          if (boss.type === 'golem') {
            const ang = Math.atan2(hit.ny, hit.nx);
            const diff = Math.atan2(
              Math.sin(ang - boss.shieldAngle),
              Math.cos(ang - boss.shieldAngle)
            );
            if (Math.abs(diff) <= boss.shieldArc * 0.5) {
              shieldBlocked = true;
            }
          }

          if (shieldBlocked) {
            this._emit({
              type: 'boss_shield_hit',
              id: boss.id,
              x: boss.x,
              y: boss.y,
              score: 80,
              ballId: ball.id
            });
          } else {
            boss.flash = 1;
            if (boss.vulnerable && boss.hp > 0) {
              boss.hp -= 1;
              this._emit({
                type: 'boss_hit',
                id: boss.id,
                hp: boss.hp,
                maxHp: boss.maxHp,
                score: boss.scorePerHit,
                x: boss.x,
                y: boss.y,
                ballId: ball.id
              });
              if (boss.hp === 0) {
                boss.vulnerable = false;
                this._emit({
                  type: 'boss_defeated',
                  id: boss.id,
                  name: boss.name,
                  score: boss.defeatBonus,
                  x: boss.x,
                  y: boss.y,
                  ballId: ball.id
                });
              }
            } else {
              this._emit({
                type: 'boss_bump',
                id: boss.id,
                score: 150,
                x: boss.x,
                y: boss.y,
                ballId: ball.id
              });
            }
          }
        }
      }

      // Kristalai (Slaptuosiuose kambariuose)
      if (this.crystals.length > 0) {
        let anyCollected = false;
        for (const c of this.crystals) {
          if (c.collected || c.layer !== ball.layer) continue;
          const dist = Math.hypot(ball.x - c.x, ball.y - c.y);
          if (dist <= c.radius + ball.r) {
            c.collected = true;
            anyCollected = true;
            this._emit({
              type: 'crystal',
              id: c.id,
              score: c.score,
              mult: c.mult,
              x: c.x,
              y: c.y,
              ballId: ball.id
            });
          }
        }
        if (anyCollected && this.crystals.every((c) => c.collected)) {
          for (const c of this.crystals) c.collected = false;
          this._emit({
            type: 'crystals_wave_clear',
            score: 1500,
            x: this.width * 0.5,
            y: this.height * 0.5,
            ballId: ball.id
          });
        }
      }

      // Dviaukštės stiklinės rampos (layer 0 <-> layer 1)
      for (const ramp of this.ramps) {
        if (ball.layer === 0 && !ball.capturedBy && (ball.rampReenterCooldown || 0) <= 0) {
          if (ball.y <= this.height - 290) {
            const distEntry = Math.hypot(ball.x - ramp.entry.x, ball.y - ramp.entry.y);
            if (distEntry <= ramp.entry.radius) {
              const vAlong = ball.vx * ramp.entry.dirX + ball.vy * ramp.entry.dirY;
              if (ball.vy < -185 && vAlong > Math.max(180, Math.min(180, ramp.entry.minSpeed))) {
                ball.layer = 1;
                ball.activeRampId = ramp.id;
                ball.rampGrace = 0.15;
                ball.rampTime = 0;
                if (ramp.points.length >= 2) {
                  const p0 = ramp.points[0];
                  const p1 = ramp.points[1];
                  const rdx = p1.x - p0.x;
                  const rdy = p1.y - p0.y;
                  const rLen = Math.hypot(rdx, rdy) || 1;
                  const ux = rdx / rLen;
                  const uy = rdy / rLen;
                  const nx = -uy;
                  const ny = ux;
                  const relX = ball.x - p0.x;
                  const relY = ball.y - p0.y;
                  const along = clamp(relX * ux + relY * uy, 4, Math.min(36, rLen * 0.45));
                  const maxLat = Math.max(2, ramp.halfWidth - ball.r - 3);
                  const lat = clamp(relX * nx + relY * ny, -maxLat, maxLat);
                  ball.x = p0.x + ux * along + nx * lat;
                  ball.y = p0.y + uy * along + ny * lat;
                  ball.prevX = ball.x;
                  ball.prevY = ball.y;

                  const vTrack = Math.max(vAlong, Math.hypot(ball.vx, ball.vy) * 0.72);
                  const vLat = (ball.vx * nx + ball.vy * ny) * 0.25;
                  ball.vx = ux * vTrack + nx * vLat;
                  ball.vy = uy * vTrack + ny * vLat;
                  ball.rampEntrySpeed = vTrack;
                } else {
                  ball.rampEntrySpeed = vAlong;
                }
                ball.bounceHistory = [];
                ball.slingshotWindowHits = [];
                ramp.flash = 1;
                this._emit({
                  type: 'ramp_enter',
                  rampId: ramp.id,
                  name: ramp.name,
                  x: ramp.entry.x,
                  y: ramp.entry.y,
                  ballId: ball.id
                });
                break;
              }
            }
          }
        } else if (ball.layer === 1 && ball.activeRampId === ramp.id) {
          const distExit = Math.hypot(ball.x - ramp.exit.x, ball.y - ramp.exit.y);
          if (distExit <= ramp.exit.radius) {
            ball.layer = 0;
            ball.activeRampId = null;
            ball.rampGrace = 0.15;
            ball.rampTime = 0;
            ball.rampEntrySpeed = 0;
            ball.rampReenterCooldown = 0.18;
            ball.inPlungerLane = false;
            const minX = this.wallLeft + ball.r + 2;
            const maxX = this.hasPlunger ? this.plunger.laneLeft - ball.r - 2 : this.width - this.wallLeft - ball.r - 2;
            ball.x = clamp(ramp.exit.x, minX, maxX);
            ball.y = clamp(ramp.exit.y, 40 + ball.r, this.drainY - 60);
            let ux = ramp.exit.dirX;
            let uy = ramp.exit.dirY;
            if (!isFiniteNum(ux) || !isFiniteNum(uy)) {
              const pts = ramp.points;
              if (pts.length >= 2) {
                ux = pts[pts.length - 1].x - pts[pts.length - 2].x;
                uy = pts[pts.length - 1].y - pts[pts.length - 2].y;
              } else {
                ux = 0;
                uy = 1;
              }
            }
            const uLen = Math.hypot(ux, uy) || 1;
            ux /= uLen;
            uy /= uLen;
            const spd = clamp(Math.hypot(ball.vx, ball.vy), 260, 680);
            ball.vx = ux * spd;
            ball.vy = uy * spd;
            this._sanitizeBall(ball);
            ramp.flash = 1;
            this._emit({
              type: 'ramp_exit',
              rampId: ramp.id,
              name: ramp.name,
              score: ramp.score,
              x: ball.x,
              y: ball.y,
              ballId: ball.id
            });
            break;
          }
          this._enforceRampContainment(ball);
          if (ball.layer !== 1) break;
        }
      }
      if (ball.layer === 1) {
        this._enforceRampContainment(ball);
      }

      this._sanitizeBall(ball);
    }

    // Kamuoliukų tarpusavio susidūrimai (Multiball)
    if (this.balls.length > 1) {
      for (let i = 0; i < this.balls.length; i++) {
        for (let j = i + 1; j < this.balls.length; j++) {
          this._collideTwoBalls(this.balls[i], this.balls[j]);
          this._sanitizeBall(this.balls[i]);
          this._sanitizeBall(this.balls[j]);
        }
      }
    }
  }

  step(rawDt) {
    const dt = clamp(Number(rawDt) || 0, 0, MAX_DT);
    if (dt <= 0) return [];
    this.simTime += dt;
    if (this.multiballCooldown > 0) this.multiballCooldown = Math.max(0, this.multiballCooldown - dt);

    if (this.hasPlunger && this.plunger.charging) {
      this.plunger.pull = clamp(this.plunger.pull + dt * 1.15, 0, 1);
    }
    if (this.nudgeCooldown > 0) this.nudgeCooldown = Math.max(0, this.nudgeCooldown - dt);
    if (!this.tilted && this.tiltWarnings > 0) {
      this.tiltDecayTimer += dt;
      if (this.tiltDecayTimer >= 8) {
        this.tiltWarnings -= 1;
        this.tiltDecayTimer = 0;
      }
    }

    for (const [k, cd] of this._flipperHitCooldowns.entries()) {
      const next = cd - dt;
      if (next <= 0) this._flipperHitCooldowns.delete(k);
      else this._flipperHitCooldowns.set(k, next);
    }

    for (const g of this.oneWayGates) {
      if (g.flapOpen > 0) g.flapOpen = Math.max(0, g.flapOpen - dt);
    }
    if (this.centerShield.flash > 0) {
      this.centerShield.flash = Math.max(0, this.centerShield.flash - dt * 4);
    }
    if (this.bounceFloor && this.bounceFloor.flash > 0) {
      this.bounceFloor.flash = Math.max(0, this.bounceFloor.flash - dt * 3.5);
    }
    if (this.centerPost) {
      const cp = this.centerPost;
      if (cp.flash > 0) cp.flash = Math.max(0, cp.flash - dt * 4);
      if (cp.hitCooldown > 0) cp.hitCooldown = Math.max(0, cp.hitCooldown - dt);
      if (cp.active) {
        cp.timeLeft = Math.max(0, cp.timeLeft - dt);
        cp.rise = Math.min(1, cp.rise + dt * 8);
        if (cp.timeLeft <= 0) {
          cp.active = false;
          this._emit({ type: 'center_post_down', id: cp.id, x: cp.x, y: cp.y });
        }
      } else {
        cp.rise = Math.max(0, cp.rise - dt * 6);
      }
    }
    for (const p of this.posts) {
      if (p.flash > 0) p.flash = Math.max(0, p.flash - dt * 5);
      if (p.cooldown > 0) p.cooldown = Math.max(0, p.cooldown - dt);
    }
    for (const cb of this.captiveBalls) {
      if (cb.flash > 0) cb.flash = Math.max(0, cb.flash - dt * 4);
      if (cb.bellFlash > 0) cb.bellFlash = Math.max(0, cb.bellFlash - dt * 3);
      if (cb.hitCooldown > 0) cb.hitCooldown = Math.max(0, cb.hitCooldown - dt);
      if (cb.bellCooldown > 0) cb.bellCooldown = Math.max(0, cb.bellCooldown - dt);
    }
    for (const mt of this.movingTargets) {
      if (mt.flash > 0) mt.flash = Math.max(0, mt.flash - dt * 4);
      if (mt.hitCooldown > 0) mt.hitCooldown = Math.max(0, mt.hitCooldown - dt);
    }
    for (const toy of this.movingToys) {
      if (toy.flash > 0) toy.flash = Math.max(0, toy.flash - dt * 4);
      if (toy.wobble > 0) toy.wobble = Math.max(0, toy.wobble - dt * 3.5);
      if (toy.cannonFlash > 0) toy.cannonFlash = Math.max(0, toy.cannonFlash - dt * 4.5);
      if (toy.hitCooldown > 0) toy.hitCooldown = Math.max(0, toy.hitCooldown - dt);
      if (toy.roomCooldown > 0) toy.roomCooldown = Math.max(0, toy.roomCooldown - dt);
    }
    if (this.toyPickups.length > 0) {
      const maxX = this.hasPlunger ? this.width - 80 : this.width - 48;
      const damp = Math.exp(-2.2 * dt);
      const alivePickups = [];
      for (const pk of this.toyPickups) {
        if (pk.collected) continue;
        pk.life -= dt;
        if (pk.life <= 0) continue;
        pk.x = clamp(pk.x + pk.vx * dt, 48, maxX);
        pk.y = clamp(pk.y + pk.vy * dt, 110, this.height - 160);
        pk.vx *= damp;
        pk.vy *= damp;
        alivePickups.push(pk);
      }
      this.toyPickups = alivePickups;
    }
    for (const ast of this.asteroids) {
      if (ast.flash > 0) ast.flash = Math.max(0, ast.flash - dt * 4);
      if (ast.hitCooldown > 0) ast.hitCooldown = Math.max(0, ast.hitCooldown - dt);
      if (!ast.destroyed) {
        ast.y += ast.vy * dt;
        if (ast.y > 690) ast.y = 120;
        ast.x = clamp(
          ast.baseX + Math.sin(this.simTime * ast.swayFreq + ast.phase) * ast.swayAmp,
          65,
          this.width - 65
        );
      }
    }
    for (const tr of this.tunnelTrains) {
      for (const c of tr.cars) {
        if (c.flash > 0) c.flash = Math.max(0, c.flash - dt * 4);
        if (c.hitCooldown > 0) c.hitCooldown = Math.max(0, c.hitCooldown - dt);
      }
    }
    for (const mb of this.magmaBubbles) {
      if (mb.flash > 0) mb.flash = Math.max(0, mb.flash - dt * 4);
      if (mb.popped) {
        mb.respawnTimer -= dt;
        if (mb.respawnTimer <= 0) {
          mb.popped = false;
          mb.respawnTimer = 0;
          mb.y = mb.maxY;
        }
      } else {
        mb.y += mb.vy * dt;
        if (mb.y < mb.minY) mb.y = mb.maxY;
        mb.x = clamp(
          mb.baseX + Math.sin(this.simTime * mb.swayFreq + mb.phase) * mb.swayAmp,
          75,
          this.width - 75
        );
      }
    }
    for (const bl of this.ballLocks) {
      if (bl.flash > 0) bl.flash = Math.max(0, bl.flash - dt * 3);
      if (bl.cooldown > 0) bl.cooldown = Math.max(0, bl.cooldown - dt);
      if (bl.releaseQueue > 0) {
        bl.releaseTimer -= dt;
        if (bl.releaseTimer <= 0) {
          bl.releaseTimer = 0.28;
          const idx = bl.maxLocks - bl.releaseQueue;
          const spread = (idx - (bl.maxLocks - 1) * 0.5) * 0.18;
          const ang = bl.ejectAngle + spread;
          this.spawnBall(
            bl.x + Math.cos(ang) * (bl.radius + 16),
            bl.y + Math.sin(ang) * (bl.radius + 16),
            {
              vx: Math.cos(ang) * bl.ejectSpeed,
              vy: Math.sin(ang) * bl.ejectSpeed,
              layer: bl.layer
            }
          );
          bl.releaseQueue -= 1;
        }
      }
    }
    for (const k of this.kickers) {
      if (k.flash > 0) k.flash = Math.max(0, k.flash - dt * 4);
      if (k.cooldown > 0) k.cooldown = Math.max(0, k.cooldown - dt);
      if (k.capturedBallId !== null) {
        k.timer -= dt;
        if (k.timer <= 0) {
          const ball = this.balls.find((b) => b.id === k.capturedBallId);
          if (ball) {
            const jitter = (Math.random() - 0.5) * ((8 * Math.PI) / 180);
            const ang = k.ejectAngle + jitter;
            ball.capturedBy = null;
            ball.x = k.x + Math.cos(ang) * (k.radius + ball.r + 5);
            ball.y = k.y + Math.sin(ang) * (k.radius + ball.r + 5);
            ball.vx = Math.cos(ang) * k.ejectSpeed;
            ball.vy = Math.sin(ang) * k.ejectSpeed;
            ball.inPlungerLane = false;
            this._sanitizeBall(ball);
            ball.anchorX = ball.x;
            ball.anchorY = ball.y;
            ball.stuckTime = 0;
            ball.bandAnchorY = ball.y;
            ball.bandStuckTime = 0;
            ball.bounceHistory = [];
            this._emit({
              type: 'kicker_fire',
              id: k.id,
              score: k.score,
              ballId: ball.id,
              x: k.x,
              y: k.y
            });
          }
          k.capturedBallId = null;
          k.cooldown = 0.7;
          k.flash = 1;
        }
      }
    }
    for (const wr of this.warpRings) {
      if (wr.flash > 0) wr.flash = Math.max(0, wr.flash - dt * 4);
      if (wr.cooldown > 0) wr.cooldown = Math.max(0, wr.cooldown - dt);
      if (wr.capturedBallId !== null) {
        wr.timer -= dt;
        wr.spinAngle += 18 * dt;
        const ball = this.balls.find((b) => b.id === wr.capturedBallId);
        if (ball) {
          if (wr.timer > 0) {
            ball.x = wr.x + Math.cos(wr.spinAngle) * (wr.radius * 0.56);
            ball.y = wr.y + Math.sin(wr.spinAngle) * (wr.radius * 0.56);
          } else {
            const baseAng = Math.atan2(wr.targetY - wr.y, wr.targetX - wr.x);
            const jitter = (Math.random() - 0.5) * ((6 * Math.PI) / 180);
            const ang = baseAng + jitter;
            ball.capturedBy = null;
            ball.x = wr.x + Math.cos(ang) * (wr.radius + ball.r + 4);
            ball.y = wr.y + Math.sin(ang) * (wr.radius + ball.r + 4);
            ball.vx = Math.cos(ang) * wr.ejectSpeed;
            ball.vy = Math.sin(ang) * wr.ejectSpeed;
            ball.inPlungerLane = false;
            this._sanitizeBall(ball);
            ball.anchorX = ball.x;
            ball.anchorY = ball.y;
            ball.stuckTime = 0;
            ball.bandAnchorY = ball.y;
            ball.bandStuckTime = 0;
            ball.bounceHistory = [];
            this._emit({
              type: 'warp_ring_fire',
              id: wr.id,
              score: wr.score,
              ballId: ball.id,
              x: wr.x,
              y: wr.y
            });
            wr.capturedBallId = null;
            wr.cooldown = 1.0;
            wr.flash = 1;
          }
        } else {
          wr.capturedBallId = null;
        }
      }
    }
    for (const b of this.bumpers) {
      if (b.flash > 0) b.flash = Math.max(0, b.flash - dt * 5);
    }
    for (const s of this.slingshots) {
      if (s.flash > 0) s.flash = Math.max(0, s.flash - dt * 5);
      if (s.cooldown > 0) s.cooldown = Math.max(0, s.cooldown - dt);
    }
    for (const kb of this.kickbacks) {
      if (kb.flash > 0) kb.flash = Math.max(0, kb.flash - dt * 4);
      if (kb.cooldown > 0) kb.cooldown = Math.max(0, kb.cooldown - dt);
    }
    for (const bp of this.boostPads) {
      if (bp.flash > 0) bp.flash = Math.max(0, bp.flash - dt * 3.5);
      if (bp.cooldown > 0) bp.cooldown = Math.max(0, bp.cooldown - dt);
    }
    for (const g of this.gears) {
      if (g.flash > 0) g.flash = Math.max(0, g.flash - dt * 4);
      if (g.hitCooldown > 0) g.hitCooldown = Math.max(0, g.hitCooldown - dt);
    }
    for (const tp of this.teleporters) {
      if (tp.flash > 0) tp.flash = Math.max(0, tp.flash - dt * 3);
      if (tp.cooldown > 0) tp.cooldown = Math.max(0, tp.cooldown - dt);
    }
    for (const dtTarget of this.dropTargets) {
      if (dtTarget.flash > 0) dtTarget.flash = Math.max(0, dtTarget.flash - dt * 4);
      if (dtTarget.down && dtTarget.resetTimer > 0) {
        dtTarget.resetTimer -= dt;
        if (dtTarget.resetTimer <= 0) {
          dtTarget.down = false;
          dtTarget.resetTimer = 0;
        }
      }
    }
    for (const ro of this.rollovers) {
      if (ro.flash > 0) ro.flash = Math.max(0, ro.flash - dt * 4);
      if (ro.cooldown > 0) ro.cooldown = Math.max(0, ro.cooldown - dt);
    }
    for (const r of this.ramps) {
      if (r.flash > 0) r.flash = Math.max(0, r.flash - dt * 3.5);
    }
    for (const m of this.magnets) {
      m.pulse = (m.pulse + dt * 2.4) % (Math.PI * 2);
    }

    if (this.boss) {
      if (this.boss.flash > 0) this.boss.flash = Math.max(0, this.boss.flash - dt * 4);
      if (this.boss.hitCooldown > 0) this.boss.hitCooldown = Math.max(0, this.boss.hitCooldown - dt);
      if (this.boss.barrierHitCooldown > 0) {
        this.boss.barrierHitCooldown = Math.max(0, this.boss.barrierHitCooldown - dt);
      }
      if (this.boss.type === 'golem') {
        this.boss.shieldAngle = (this.boss.shieldAngle + this.boss.shieldSpeed * dt) % (Math.PI * 2);
      } else if (this.boss.type === 'sphere') {
        this.boss.barrierTimer += dt;
        if (this.boss.barrierTimer >= this.boss.barrierPeriod) {
          this.boss.barrierTimer = 0;
          this.boss.barriersActive = !this.boss.barriersActive;
        }
      }
    }

    for (const c of this.crystals) {
      if (c.orbitCenter && c.orbitRadius > 0) {
        c.orbitAngle = (c.orbitAngle + c.orbitSpeed * dt) % (Math.PI * 2);
        c.x = c.orbitCenter.x + Math.cos(c.orbitAngle) * c.orbitRadius;
        c.y = c.orbitCenter.y + Math.sin(c.orbitAngle) * c.orbitRadius;
      }
    }

    for (let i = this.pulseEffects.length - 1; i >= 0; i--) {
      this.pulseEffects[i].life -= dt;
      if (this.pulseEffects[i].life <= 0) this.pulseEffects.splice(i, 1);
    }

    for (const sp of this.spinners) {
      if (sp.flash > 0) sp.flash = Math.max(0, sp.flash - dt * 4);
      if (sp.spinVel > 0.1) {
        const dAngle = sp.spinVel * dt;
        sp.spinAngle += dAngle;
        sp.revAccum += dAngle;
        sp.spinVel *= Math.exp(-2.8 * dt);
        if (sp.revAccum >= Math.PI * 2) {
          const revs = Math.floor(sp.revAccum / (Math.PI * 2));
          sp.revAccum -= revs * Math.PI * 2;
          this._emit({
            type: 'spinner_rev',
            id: sp.id,
            revs,
            score: sp.scorePerRev * revs,
            x: sp.x,
            y: sp.y
          });
        }
      } else {
        sp.spinVel = 0;
      }
    }

    for (const sh of this.sinkholes) {
      if (sh.flash > 0) sh.flash = Math.max(0, sh.flash - dt * 3);
      if (sh.cooldown > 0) sh.cooldown = Math.max(0, sh.cooldown - dt);
      if (sh.quizCooldown > 0) sh.quizCooldown = Math.max(0, sh.quizCooldown - dt);
      if (sh.capturedBallId !== null && !sh.externalHold) {
        sh.timer -= dt;
        if (sh.timer <= 0) {
          const ball = this.balls.find((b) => b.id === sh.capturedBallId);
          if (ball) {
            const jitter = (Math.random() - 0.5) * 0.12;
            const ang = sh.ejectAngle + jitter;
            ball.capturedBy = null;
            ball.x = sh.x + Math.cos(ang) * (sh.radius + ball.r + 4);
            ball.y = sh.y + Math.sin(ang) * (sh.radius + ball.r + 4);
            ball.vx = Math.cos(ang) * sh.ejectSpeed;
            ball.vy = Math.sin(ang) * sh.ejectSpeed;
            ball.inPlungerLane = false;
            this._sanitizeBall(ball);
            ball.anchorX = ball.x;
            ball.anchorY = ball.y;
            ball.stuckTime = 0;
            this._emit({
              type: 'sinkhole_eject',
              id: sh.id,
              ballId: ball.id,
              x: sh.x,
              y: sh.y
            });
          }
          sh.capturedBallId = null;
          sh.cooldown = 0.65;
        }
      }
    }

    const subDt = dt / SUB_STEPS;
    for (let s = 0; s < SUB_STEPS; s++) {
      this._stepSub(subDt);
    }

    const remainingBalls = [];
    for (const ball of this.balls) {
      if (ball._lockedConsumed) continue;
      if (!ball.capturedBy) {
        const inLane = this.isBallInPlungerLane(ball);
        if (!inLane) {
          if (!isFiniteNum(ball.anchorX) || !isFiniteNum(ball.anchorY)) {
            ball.anchorX = ball.x;
            ball.anchorY = ball.y;
          }
          if (!isFiniteNum(ball.bandAnchorY)) {
            ball.bandAnchorY = ball.y;
          }
          const moved = Math.hypot(ball.x - ball.anchorX, ball.y - ball.anchorY);
          const centerX = this.playCenterX;
          const towardCenter = ball.x < centerX ? 1 : -1;

          if (moved > 12) {
            ball.anchorX = ball.x;
            ball.anchorY = ball.y;
            ball.stuckTime = 0;
          } else {
            ball.stuckTime += dt;
            if (ball.stuckTime >= 2.0) {
              if (ball.layer === 1) {
                ball.layer = 0;
                ball.activeRampId = null;
              }
              ball.x += towardCenter * 4;
              ball.y -= 4;
              ball.vx = towardCenter * Math.max(240, Math.abs(ball.vx) + 180);
              ball.vy = Math.min(ball.vy - 340, -320);
              this._sanitizeBall(ball);
              ball.anchorX = ball.x;
              ball.anchorY = ball.y;
              ball.stuckTime = 0;
              ball.bandAnchorY = ball.y;
              ball.bandStuckTime = 0;
              ball.bounceHistory = [];
              ball.slingshotWindowHits = [];
              this._emit({
                type: 'auto_unstuck',
                reason: 'point_stuck',
                ballId: ball.id,
                x: ball.x,
                y: ball.y
              });
            }
          }

          // Horizontalios juostos apsauga: jei per 3.5 s Y pasislenka <= 55 px
          if (Math.abs(ball.y - ball.bandAnchorY) > 55) {
            ball.bandAnchorY = ball.y;
            ball.bandStuckTime = 0;
          } else {
            ball.bandStuckTime += dt;
            if (ball.bandStuckTime >= 3.5) {
              if (ball.layer === 1) {
                ball.layer = 0;
                ball.activeRampId = null;
              }
              ball.vx = towardCenter * Math.max(260, Math.abs(ball.vx) * 0.65 + 160);
              ball.vy = Math.min(ball.vy - 360, -340);
              this._sanitizeBall(ball);
              ball.anchorX = ball.x;
              ball.anchorY = ball.y;
              ball.stuckTime = 0;
              ball.bandAnchorY = ball.y;
              ball.bandStuckTime = 0;
              ball.bounceHistory = [];
              ball.slingshotWindowHits = [];
              this._emit({
                type: 'auto_unstuck',
                reason: 'horizontal_band',
                ballId: ball.id,
                x: ball.x,
                y: ball.y
              });
            }
          }
        } else {
          ball.anchorX = ball.x;
          ball.anchorY = ball.y;
          ball.stuckTime = 0;
          ball.bandAnchorY = ball.y;
          ball.bandStuckTime = 0;
          ball.bounceHistory = [];
        }

        if (ball.layer === 1 && ball.y > this.height - 290) {
          this._dropBallFromRamp(ball, true);
        }

        ball.trail.push({ x: ball.x, y: ball.y, layer: ball.layer });
        if (ball.trail.length > 10) ball.trail.shift();

        if (!this.noDrain && !inLane && ball.y - ball.r > this.drainY) {
          this._emit({ type: 'ball_drained', ballId: ball.id });
          continue;
        }
      }
      remainingBalls.push(ball);
    }
    this.balls = remainingBalls;

    const outEvents = this._events;
    this._events = [];
    return outEvents;
  }
}
