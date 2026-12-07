// ==================== ANTIGRAVITACIJOS PINBOLAS – 10x SUB-STEP FIZIKOS VARIKLIS ====================
// Švarus, matematiškai stabilus 2D pinbolo variklis be išorinių bibliotekų ir be DOM priklausomybių.
// Palaiko 10 fizikos sub-žingsnių per kadrą, kapsulines menteles su kampiniu impulsu,
// dviaukštes stiklines rampas (layer 0 <-> 1), gravitacijos zonas, magnetus, TILT ir Auto-Unstuck.

export const TABLE_WIDTH = 800;
export const TABLE_HEIGHT = 2200;
export const SUB_STEPS = 10;
export const MAX_DT = 1 / 60;
export const DEFAULT_BALL_RADIUS = 13;
export const DEFAULT_MAX_SPEED = 2600;
export const DEFAULT_GRAVITY_Y = 900;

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
    this.width = Number(this.table.width) || TABLE_WIDTH;
    this.height = Number(this.table.height) || TABLE_HEIGHT;
    this.ballRadius = Number(options.ballRadius ?? this.table.ballRadius) || DEFAULT_BALL_RADIUS;
    this.maxSpeed = Number(options.maxSpeed ?? this.table.maxSpeed) || DEFAULT_MAX_SPEED;
    this.gravityY = Number(options.gravityY ?? this.table.gravityY) || DEFAULT_GRAVITY_Y;
    this.drainY = Number(this.table.drainY) || this.height - 15;

    const rawPlunger = this.table.plunger || {};
    this.plunger = {
      x: Number(rawPlunger.x) || 748,
      y: Number(rawPlunger.y) || 2070,
      laneLeft: Number(rawPlunger.laneLeft) || 720,
      laneRight: Number(rawPlunger.laneRight) || 776,
      laneTop: Number(rawPlunger.laneTop) || 280,
      restY: Number(rawPlunger.restY) || 2070,
      maxPull: Number(rawPlunger.maxPull) || 120,
      minLaunchSpeed: Number(rawPlunger.minLaunchSpeed) || 1050,
      maxLaunchSpeed: Number(rawPlunger.maxLaunchSpeed) || 2350,
      pull: 0,
      charging: false
    };

    this.ramps = (this.table.ramps || []).map((r) => ({
      ...r,
      points: (r.points || []).map((p) => ({ x: p.x, y: p.y })),
      entry: {
        x: r.entry?.x ?? 0,
        y: r.entry?.y ?? 0,
        radius: r.entry?.radius ?? 28,
        minSpeed: r.entry?.minSpeed ?? 220,
        dirX: r.entry?.dirX ?? 0,
        dirY: r.entry?.dirY ?? -1
      },
      exit: {
        x: r.exit?.x ?? 0,
        y: r.exit?.y ?? 0,
        radius: r.exit?.radius ?? 30
      },
      score: Number(r.score) || 250,
      flash: 0
    }));

    const baseWalls = (this.table.walls || []).map((w) => ({
      x1: w.x1,
      y1: w.y1,
      x2: w.x2,
      y2: w.y2,
      restitution: w.restitution ?? 0.55,
      friction: w.friction ?? 0.02,
      layer: w.layer ?? 0,
      color: w.color || null,
      isArch: Boolean(w.isArch),
      isRampWall: Boolean(w.isRampWall)
    }));

    const autoRampWalls = [];
    for (const ramp of this.ramps) {
      if (ramp.autoWalls !== false && ramp.points.length >= 2) {
        autoRampWalls.push(
          ...polylineToRampWalls(ramp.points, ramp.width || 44, {
            layer: 1,
            rampId: ramp.id,
            color: ramp.color || '#38bdf8',
            restitution: 0.42
          })
        );
      }
    }
    this.walls = [...baseWalls, ...autoRampWalls];

    this.oneWayGates = (this.table.oneWayGates || []).map((g) => {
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

    this.flippers = (this.table.flippers || []).map((f) => ({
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
      upSpeed: f.upSpeed || 24,
      downSpeed: f.downSpeed || 18,
      restitution: f.restitution ?? 0.72,
      layer: f.layer ?? 0,
      color: f.color || null,
      angle: f.restAngle,
      prevAngle: f.restAngle,
      omega: 0
    }));

    this.bumpers = (this.table.bumpers || []).map((b) => ({
      id: b.id,
      x: b.x,
      y: b.y,
      radius: b.radius || 28,
      impulse: b.impulse || 680,
      score: Number(b.score) || 100,
      color: b.color || '#f472b6',
      label: b.label || '',
      layer: b.layer ?? 0,
      flash: 0
    }));

    this.slingshots = (this.table.slingshots || []).map((s) => {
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
        score: Number(s.score) || 60,
        color: s.color || '#38bdf8',
        layer: s.layer ?? 0,
        flash: 0,
        cooldown: 0
      };
    });

    this.dropTargets = (this.table.dropTargets || []).map((dt) => ({
      id: dt.id,
      groupId: dt.groupId || 'default',
      x1: dt.x1,
      y1: dt.y1,
      x2: dt.x2,
      y2: dt.y2,
      score: Number(dt.score) || 120,
      groupBonus: Number(dt.groupBonus) || 400,
      color: dt.color || '#fbbf24',
      layer: dt.layer ?? 0,
      down: false,
      flash: 0,
      resetTimer: 0
    }));

    this.rollovers = (this.table.rollovers || []).map((ro) => ({
      id: ro.id,
      groupId: ro.groupId || 'top',
      x: ro.x,
      y: ro.y,
      radius: ro.radius || 18,
      score: Number(ro.score) || 50,
      groupBonus: Number(ro.groupBonus) || 350,
      label: ro.label || '',
      color: ro.color || '#34d399',
      layer: ro.layer ?? 0,
      lit: false,
      cooldown: 0,
      flash: 0
    }));

    this.spinners = (this.table.spinners || []).map((sp) => ({
      id: sp.id,
      x: sp.x,
      y: sp.y,
      width: sp.width || 44,
      angle: sp.angle ?? 0,
      scorePerRev: Number(sp.scorePerRev) || 40,
      color: sp.color || '#c084fc',
      layer: sp.layer ?? 0,
      spinVel: 0,
      spinAngle: 0,
      revAccum: 0,
      flash: 0,
      insideBalls: new Set()
    }));

    this.sinkholes = (this.table.sinkholes || []).map((sh) => ({
      id: sh.id,
      x: sh.x,
      y: sh.y,
      radius: sh.radius || 22,
      holdTime: sh.holdTime ?? 0.65,
      ejectAngle: sh.ejectAngle ?? Math.PI * 0.6,
      ejectSpeed: sh.ejectSpeed ?? 650,
      score: Number(sh.score) || 200,
      mode: sh.mode || 'eject', // 'eject' | 'quiz' | 'secret'
      color: sh.color || '#a855f7',
      label: sh.label || '',
      layer: sh.layer ?? 0,
      capturedBallId: null,
      timer: 0,
      cooldown: 0,
      externalHold: false,
      flash: 0
    }));

    this.gravityZones = (this.table.gravityZones || []).map((gz) => ({
      id: gz.id,
      x: gz.x,
      y: gz.y,
      w: gz.w,
      h: gz.h,
      gx: gz.gx ?? 0,
      gy: gz.gy ?? 200,
      layer: gz.layer ?? 0,
      label: gz.label || '',
      color: gz.color || 'rgba(56, 189, 248, 0.14)'
    }));

    this.magnets = (this.table.magnets || []).map((m) => ({
      id: m.id,
      x: m.x,
      y: m.y,
      radius: m.radius || 120,
      strength: m.strength ?? 500,
      mode: m.mode || 'attract', // 'attract' | 'repel' | 'vortex'
      active: m.active !== false,
      layer: m.layer ?? 0,
      color: m.color || '#22d3ee',
      pulse: 0
    }));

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

  isBallInPlungerLane(ball) {
    return (
      ball.layer === 0 &&
      ball.x >= this.plunger.laneLeft - 2 &&
      ball.x <= this.plunger.laneRight + 2 &&
      ball.y >= this.plunger.laneTop
    );
  }

  hasBallWaitingInPlunger() {
    return this.balls.some(
      (b) => !b.capturedBy && this.isBallInPlungerLane(b) && b.y >= this.plunger.restY - 65
    );
  }

  spawnBall(x = null, y = null, opts = {}) {
    const r = Number(opts.radius) || this.ballRadius;
    const spawnX = x !== null ? x : this.plunger.x;
    const spawnY = y !== null ? y : this.plunger.restY - r - 2;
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
      activeRampId: opts.activeRampId || null,
      rampGrace: 0,
      stuckTime: 0,
      capturedBy: null,
      trail: []
    };
    this.balls.push(ball);
    this._emit({ type: 'ball_spawned', ballId: ball.id });
    return ball;
  }

  spawnMultiball(count = 2, origin = null) {
    const spawned = [];
    const baseX = origin?.x ?? 400;
    const baseY = origin?.y ?? 420;
    for (let i = 0; i < count; i++) {
      const spread = (i - (count - 1) / 2) * 140;
      const b = this.spawnBall(baseX + (i - 0.5) * 18, baseY, {
        vx: spread + (Math.random() - 0.5) * 60,
        vy: -220 - i * 40,
        layer: origin?.layer ?? 0
      });
      spawned.push(b);
    }
    this._emit({ type: 'multiball_started', count: spawned.length });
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
    this.plunger.charging = Boolean(charging);
  }

  setPlungerPull(pull01) {
    this.plunger.pull = clamp(Number(pull01) || 0, 0, 1);
  }

  releasePlunger() {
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
        ball.stuckTime = 0;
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
      ball.stuckTime = 0;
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
      ball.x = this.plunger.x;
      ball.y = 420;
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
    ball.x = clamp(ball.x, ball.r, this.width - ball.r);
    if (ball.y < ball.r) {
      ball.y = ball.r;
      if (ball.vy < 0) ball.vy = -ball.vy * 0.5;
    }
  }

  _computeAcceleration(ball) {
    let ax = 0;
    let ay = this.gravityY;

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
        // Švelni trauka į centrą + sukamasis tangentinis pagreitis
        ax += ux * force * 0.45 + -uy * force * 0.85;
        ay += uy * force * 0.45 + ux * force * 0.85;
      } else {
        ax += ux * force;
        ay += uy * force;
      }
    }

    return { ax, ay };
  }

  _collideSegment(ball, x1, y1, x2, y2, restitution, friction, onHit = null) {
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
      const e = vn > -32 ? 0 : restitution;
      const tx = -ny;
      const ty = nx;
      const vt = ball.vx * tx + ball.vy * ty;
      const vnNew = -e * vn;
      const vtNew = vt * (1 - friction);
      ball.vx = nx * vnNew + tx * vtNew;
      ball.vy = ny * vnNew + ty * vtNew;
      if (onHit) onHit(-vn, nx, ny, cp.x, cp.y);
    }
    return true;
  }

  _collideFlipper(ball, f) {
    const cos = Math.cos(f.angle);
    const sin = Math.sin(f.angle);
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
      nx = -sin;
      ny = cos;
      if (f.side === 'left' && ny > 0) {
        nx = -nx;
        ny = -ny;
      }
    }

    const pen = minDist - dist;
    ball.x += nx * pen;
    ball.y += ny * pen;

    // Svirties peties tangentinis greitis smūgio taške: v = omega × r
    const contactX = cp.x + nx * localR;
    const contactY = cp.y + ny * localR;
    const rx = contactX - f.x;
    const ry = contactY - f.y;
    const vSurfX = -f.omega * ry;
    const vSurfY = f.omega * rx;

    const rvx = ball.vx - vSurfX;
    const rvy = ball.vy - vSurfY;
    const rvn = rvx * nx + rvy * ny;

    if (rvn < 0) {
      const isSwinging = Math.abs(f.omega) > 1.5;
      const e = isSwinging ? f.restitution : rvn > -35 ? 0 : 0.32;
      const j = -(1 + e) * rvn;
      ball.vx += nx * j;
      ball.vy += ny * j;

      // Subtilus tangentinis trinties perdavimas tiksliam taikymui
      const tx = -ny;
      const ty = nx;
      const rvt = rvx * tx + rvy * ty;
      const tangTransfer = isSwinging ? 0.16 : 0.04;
      ball.vx -= tx * rvt * tangTransfer;
      ball.vy -= ty * rvt * tangTransfer;

      const key = `${f.id}_${ball.id}`;
      if (-rvn > 90 && !this._flipperHitCooldowns.has(key)) {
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
      const currentOut = vn;
      if (currentOut < minImpulse) {
        ball.vx += nx * (minImpulse - currentOut);
        ball.vy += ny * (minImpulse - currentOut);
      }
    }

    return { nx, ny };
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
    // 1. Atnaujiname visas menteles (kairės ir dešinės kartu visuose 3 aukštuose)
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

    const pistonY = this._getPistonY();

    // 2. Atnaujiname kiekvieną aktyvų kamuoliuką
    for (const ball of this.balls) {
      if (ball.capturedBy) continue;
      if (ball.rampGrace > 0) {
        ball.rampGrace = Math.max(0, ball.rampGrace - subDt);
      }

      ball.prevX = ball.x;
      ball.prevY = ball.y;

      const { ax, ay } = this._computeAcceleration(ball);
      ball.vx += ax * subDt;
      ball.vy += ay * subDt;

      // Lengvas oro / stalo pasipriešinimas
      ball.vx *= 0.9997;
      ball.vy *= 0.9997;

      const speed = Math.hypot(ball.vx, ball.vy);
      if (speed > this.maxSpeed) {
        const k = this.maxSpeed / speed;
        ball.vx *= k;
        ball.vy *= k;
      }

      ball.x += ball.vx * subDt;
      ball.y += ball.vy * subDt;

      // Spyruoklės stūmoklio dugnas (kai kamuoliukas spyruoklės takelyje)
      if (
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

      // Sienos ir lankai (pagal aktyvų sluoksnį)
      for (const w of this.walls) {
        if (w.layer !== ball.layer) continue;
        this._collideSegment(ball, w.x1, w.y1, w.x2, w.y2, w.restitution, w.friction);
      }

      // Vienpusiai varteliai (one-way gates)
      for (const g of this.oneWayGates) {
        if (g.layer !== ball.layer) continue;
        const mx = (g.x1 + g.x2) * 0.5;
        const my = (g.y1 + g.y2) * 0.5;
        const sideDot = (ball.x - mx) * g.allowDir.x + (ball.y - my) * g.allowDir.y;
        const vDot = ball.vx * g.allowDir.x + ball.vy * g.allowDir.y;

        if (sideDot <= 4 && vDot >= 0) {
          // Kamuoliukas skrieja leidžiama kryptimi – varteliai praleidžia
          const cp = closestPointOnSegment(ball.x, ball.y, g.x1, g.y1, g.x2, g.y2);
          if ((ball.x - cp.x) ** 2 + (ball.y - cp.y) ** 2 < (ball.r + 4) ** 2) {
            g.flapOpen = 0.2;
          }
        } else if (sideDot > 0 && vDot < 0) {
          // Kamuoliukas bando grįžti atgal – varteliai blokuoja
          this._collideSegment(ball, g.x1, g.y1, g.x2, g.y2, g.restitution, 0.02);
        }
      }

      // Mentelės (Flippers)
      for (const f of this.flippers) {
        if (f.layer !== ball.layer) continue;
        this._collideFlipper(ball, f);
      }

      // Pop-Bumpers
      for (const b of this.bumpers) {
        if (b.layer !== ball.layer) continue;
        const kick = this.tilted ? 0 : b.impulse;
        const hit = this._collideCircleBody(ball, b.x, b.y, b.radius, 0.85, kick);
        if (hit && !this.tilted) {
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

      // Slingshots
      for (const s of this.slingshots) {
        if (s.layer !== ball.layer) continue;
        // Aktyvi kraštinė p0 -> p1
        this._collideSegment(ball, s.p0.x, s.p0.y, s.p1.x, s.p1.y, 0.72, 0.02, (impact, nx, ny) => {
          if (!this.tilted && s.cooldown <= 0 && impact > 45) {
            const outwardDot = nx * s.activeNormal.x + ny * s.activeNormal.y;
            if (outwardDot > 0.35) {
              ball.vx = s.activeNormal.x * s.impulse + ball.vx * 0.25;
              ball.vy = s.activeNormal.y * s.impulse + ball.vy * 0.25;
              s.flash = 1;
              s.cooldown = 0.1;
              this._emit({
                type: 'slingshot',
                id: s.id,
                score: s.score,
                x: (s.p0.x + s.p1.x) * 0.5,
                y: (s.p0.y + s.p1.y) * 0.5,
                ballId: ball.id
              });
            }
          }
        });
        // Pasyvios trikampio kraštinės
        this._collideSegment(ball, s.p1.x, s.p1.y, s.p2.x, s.p2.y, 0.52, 0.02);
        this._collideSegment(ball, s.p2.x, s.p2.y, s.p0.x, s.p0.y, 0.52, 0.02);
      }

      // Drop Targets
      for (const dt of this.dropTargets) {
        if (dt.down || dt.layer !== ball.layer) continue;
        this._collideSegment(ball, dt.x1, dt.y1, dt.x2, dt.y2, 0.6, 0.02, () => {
          dt.down = true;
          dt.flash = 1;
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

      // Sinkholes
      for (const sh of this.sinkholes) {
        if (sh.layer !== ball.layer || sh.capturedBallId !== null || sh.cooldown > 0) continue;
        const dist = Math.hypot(ball.x - sh.x, ball.y - sh.y);
        if (dist <= sh.radius * 0.85) {
          sh.capturedBallId = ball.id;
          sh.timer = sh.holdTime;
          sh.flash = 1;
          ball.capturedBy = sh.id;
          ball.x = sh.x;
          ball.y = sh.y;
          ball.vx = 0;
          ball.vy = 0;
          ball.stuckTime = 0;
          this._emit({
            type: 'sinkhole_capture',
            id: sh.id,
            mode: sh.mode,
            score: sh.score,
            x: sh.x,
            y: sh.y,
            ballId: ball.id
          });
          break;
        }
      }

      // Dviaukštės stiklinės rampos (layer 0 <-> layer 1)
      for (const ramp of this.ramps) {
        if (ball.layer === 0 && !ball.capturedBy) {
          const distEntry = Math.hypot(ball.x - ramp.entry.x, ball.y - ramp.entry.y);
          if (distEntry <= ramp.entry.radius) {
            const vAlong = ball.vx * ramp.entry.dirX + ball.vy * ramp.entry.dirY;
            if (vAlong >= ramp.entry.minSpeed) {
              ball.layer = 1;
              ball.activeRampId = ramp.id;
              ball.rampGrace = 0.25;
              ramp.flash = 1;
              this._emit({
                type: 'ramp_enter',
                rampId: ramp.id,
                name: ramp.name,
                ballId: ball.id
              });
              break;
            }
          }
        } else if (ball.layer === 1 && ball.activeRampId === ramp.id) {
          const distExit = Math.hypot(ball.x - ramp.exit.x, ball.y - ramp.exit.y);
          if (distExit <= ramp.exit.radius) {
            ball.layer = 0;
            ball.activeRampId = null;
            ramp.flash = 1;
            this._emit({
              type: 'ramp_exit',
              rampId: ramp.id,
              name: ramp.name,
              score: ramp.score,
              x: ramp.exit.x,
              y: ramp.exit.y,
              ballId: ball.id
            });
            break;
          }
          // Jei pritrūko greičio ir rieda atgal pro įvažiavimą -> grįžta į layer 0
          if (ball.rampGrace <= 0) {
            const distEntry = Math.hypot(ball.x - ramp.entry.x, ball.y - ramp.entry.y);
            const vAlong = ball.vx * ramp.entry.dirX + ball.vy * ramp.entry.dirY;
            if (distEntry <= ramp.entry.radius && vAlong < -120) {
              ball.layer = 0;
              ball.activeRampId = null;
              this._emit({
                type: 'ramp_rollback',
                rampId: ramp.id,
                ballId: ball.id
              });
              break;
            }
          }
        }
      }

      this._sanitizeBall(ball);
    }

    // 3. Kamuoliukų tarpusavio elastingi susidūrimai (Multiball)
    if (this.balls.length > 1) {
      for (let i = 0; i < this.balls.length; i++) {
        for (let j = i + 1; j < this.balls.length; j++) {
          this._collideTwoBalls(this.balls[i], this.balls[j]);
        }
      }
    }
  }

  step(rawDt) {
    const dt = clamp(Number(rawDt) || 0, 0, MAX_DT);
    if (dt <= 0) return [];

    // Laikmačiai ir efektų gesimas
    if (this.plunger.charging) {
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
    for (const b of this.bumpers) {
      if (b.flash > 0) b.flash = Math.max(0, b.flash - dt * 5);
    }
    for (const s of this.slingshots) {
      if (s.flash > 0) s.flash = Math.max(0, s.flash - dt * 5);
      if (s.cooldown > 0) s.cooldown = Math.max(0, s.cooldown - dt);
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

    // Suktukai (Spinners)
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

    // Angos (Sinkholes)
    for (const sh of this.sinkholes) {
      if (sh.flash > 0) sh.flash = Math.max(0, sh.flash - dt * 3);
      if (sh.cooldown > 0) sh.cooldown = Math.max(0, sh.cooldown - dt);
      if (sh.capturedBallId !== null) {
        if (!sh.externalHold) {
          sh.timer -= dt;
          if (sh.timer <= 0) {
            const ball = this.balls.find((b) => b.id === sh.capturedBallId);
            if (ball) {
              const jitter = (Math.random() - 0.5) * 0.12;
              const ang = sh.ejectAngle + jitter;
              ball.capturedBy = null;
              ball.x = sh.x + Math.cos(ang) * (sh.radius + ball.r + 3);
              ball.y = sh.y + Math.sin(ang) * (sh.radius + ball.r + 3);
              ball.vx = Math.cos(ang) * sh.ejectSpeed;
              ball.vy = Math.sin(ang) * sh.ejectSpeed;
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
    }

    // 10 fizikos sub-žingsnių
    const subDt = dt / SUB_STEPS;
    for (let s = 0; s < SUB_STEPS; s++) {
      this._stepSub(subDt);
    }

    // Auto-Unstuck saugiklis, pėdsakai ir iškritimo patikra
    const remainingBalls = [];
    for (const ball of this.balls) {
      if (!ball.capturedBy) {
        const inLane = this.isBallInPlungerLane(ball);
        const speed = Math.hypot(ball.vx, ball.vy);
        if (!inLane && speed < 28) {
          ball.stuckTime += dt;
          if (ball.stuckTime >= 4.0) {
            // Jei įstrigo ant rampos -> grąžiname į pagrindinį stalą
            if (ball.layer === 1) {
              ball.layer = 0;
              ball.activeRampId = null;
            }
            ball.vx += (ball.x < this.width * 0.5 ? 1 : -1) * 190;
            ball.vy -= 260;
            ball.stuckTime = 0;
            this._emit({
              type: 'auto_unstuck',
              ballId: ball.id,
              x: ball.x,
              y: ball.y
            });
          }
        } else {
          ball.stuckTime = 0;
        }

        // Pėdsakas (trail) atvaizdavimui
        ball.trail.push({ x: ball.x, y: ball.y, layer: ball.layer });
        if (ball.trail.length > 10) ball.trail.shift();

        if (!inLane && ball.y - ball.r > this.drainY) {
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
