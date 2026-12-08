// ==================== THREE.JS WEBGL 3D PINBOLO VARIKLIS (PBR + BLOOM + DINAMINĖ ŠVIESA) ====================
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import {
  createEnvironmentMap,
  createSharedMaterials,
  createPlayfieldMaterial,
  createCabinetMaterial,
  createBumperCapTexture,
  createApronCardTexture,
  createBackboardTexture
} from './materials3d.js?v=20261208a';
import { computeCamera3DBounds } from './camera.js?v=20261208a';

const S = 0.01; // 100 px = 1 Three.js vienetas
const MAX_SPARKS = 160;
const MAX_TRAILS = 80;
const MAX_BALL_POOL = 8;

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

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function parseHexColor(hex, fallback = 0x38bdf8) {
  if (typeof hex === 'number') return hex;
  if (typeof hex !== 'string') return fallback;
  const clean = hex.trim().replace('#', '');
  const n = parseInt(clean.slice(0, 6), 16);
  return Number.isFinite(n) ? n : fallback;
}

function makeGearShape(outerR, innerR, teeth) {
  const shape = new THREE.Shape();
  const total = teeth * 2;
  for (let i = 0; i < total; i++) {
    const a1 = (i / total) * Math.PI * 2;
    const a2 = ((i + 0.45) / total) * Math.PI * 2;
    const a3 = ((i + 0.55) / total) * Math.PI * 2;
    const r = i % 2 === 0 ? outerR : innerR;
    if (i === 0) shape.moveTo(Math.cos(a1) * r, Math.sin(a1) * r);
    else shape.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
    shape.lineTo(Math.cos(a2) * r, Math.sin(a2) * r);
    shape.lineTo(Math.cos(a3) * r, Math.sin(a3) * r);
  }
  shape.closePath();
  return shape;
}

function makeFlipperShape(length, rBase, rTip) {
  const shape = new THREE.Shape();
  const steps = 10;
  for (let i = 0; i <= steps; i++) {
    const a = Math.PI * 0.5 + (i / steps) * Math.PI;
    const px = Math.cos(a) * rBase;
    const py = Math.sin(a) * rBase;
    if (i === 0) shape.moveTo(px, py);
    else shape.lineTo(px, py);
  }
  for (let i = 0; i <= steps; i++) {
    const a = -Math.PI * 0.5 + (i / steps) * Math.PI;
    shape.lineTo(length + Math.cos(a) * rTip, Math.sin(a) * rTip);
  }
  shape.closePath();
  return shape;
}

function makeStarShape(outerR, innerR, spikes) {
  const shape = new THREE.Shape();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / spikes;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) shape.moveTo(px, py);
    else shape.lineTo(px, py);
  }
  shape.closePath();
  return shape;
}

function disposeObjectTree(root) {
  if (!root) return;
  root.traverse((obj) => {
    if (obj.geometry && typeof obj.geometry.dispose === 'function') {
      obj.geometry.dispose();
    }
    if (obj.material) {
      if (Array.isArray(obj.material)) {
        for (const m of obj.material) {
          if (m && !m._sharedMat && typeof m.dispose === 'function') m.dispose();
        }
      } else if (!obj.material._sharedMat && typeof obj.material.dispose === 'function') {
        obj.material.dispose();
      }
    }
  });
}

export class PinballRenderer3D {
  constructor(webglCanvas) {
    if (!webglCanvas) throw new Error('WebGL canvas missing');
    this.canvas = webglCanvas;

    this.renderer = new THREE.WebGLRenderer({
      canvas: webglCanvas,
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false
    });
    const testCtx = this.renderer.getContext?.();
    if (!testCtx) throw new Error('WebGL context unavailable');

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.92;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x05070c);
    this.scene.fog = null;
    this.scene.environment = createEnvironmentMap(this.renderer);

    this.camera3d = new THREE.PerspectiveCamera(40, 1, 0.2, 85);
    this.cameraMode = 'arcade'; // 'arcade' (~44 deg) | 'tactical' (~24 deg from vertical)
    this._camFocusX = 0;
    this._camFocusZ = 6.5;
    this._snapCamNextFrame = true;

    this.composer = new EffectComposer(this.renderer);
    this.renderPass = new RenderPass(this.scene, this.camera3d);
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(600, 800), 0.28, 0.25, 1.35);
    this.outputPass = new OutputPass();
    this.composer.addPass(this.renderPass);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(this.outputPass);

    // Bendros PBR medžiagos (pažymimos _sharedMat, kad nebūtų ištrintos keičiant stalą)
    this.mats = createSharedMaterials();
    for (const val of Object.values(this.mats)) {
      if (val?.isMaterial) val._sharedMat = true;
      else if (val && typeof val === 'object') {
        for (const sub of Object.values(val)) {
          if (sub?.isMaterial) sub._sharedMat = true;
        }
      }
    }

    // Švarus Stern kontrastinis apšvietimas (jokio baltumo išdegimo!)
    this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x0b0f19, 0.45);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xfffcf5, 1.35);
    this.dirLight.position.set(2.6, 15.5, 6.2);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(2048, 2048);
    this.dirLight.shadow.camera.near = 2;
    this.dirLight.shadow.camera.far = 36;
    this.dirLight.shadow.camera.left = -6.5;
    this.dirLight.shadow.camera.right = 6.5;
    this.dirLight.shadow.camera.top = 10;
    this.dirLight.shadow.camera.bottom = -10;
    this.dirLight.shadow.bias = -0.0005;
    this.scene.add(this.dirLight);
    this.scene.add(this.dirLight.target);

    this.ballLight = new THREE.PointLight(0x38bdf8, 0, 1.6, 2.0);
    this.scene.add(this.ballLight);

    this.accentLight = new THREE.PointLight(0xf97316, 0, 2.2, 2.0);
    this.scene.add(this.accentLight);

    this.impactLights = [];
    for (let i = 0; i < 4; i++) {
      const pl = new THREE.PointLight(0xffffff, 0, 1.6, 2.0);
      this.scene.add(pl);
      this.impactLights.push({ light: pl, timer: 0, maxTimer: 0.12, peak: 1.8 });
    }
    this._impactLightCursor = 0;

    // 2D overlay efektų būsena ir 3D instanced kibirkščių / uodegos baseinai
    this.time = 0;
    this.popups = [];
    this.particles = [];
    this.shockwaves = [];
    this.lightShow = { mode: 'chase', color: null, timer: 0, maxTimer: 0, originY: 1100 };
    this.screenStrobe = { timer: 0, maxTimer: 0, color: '#fde047' };
    this.glassFlare = 0;

    this._initDynamicPools();

    this.tableGroup = null;
    this.builtTableKey = null;
    this.view = {};
    this._projVec = new THREE.Vector3();
    this._tmpObj = new THREE.Object3D();
    this._tmpColor = new THREE.Color();
    this._lastViewW = 600;
    this._lastViewH = 820;
  }

  _initDynamicPools() {
    this.dynGroup = new THREE.Group();
    this.scene.add(this.dynGroup);

    // 1. 8 kamuoliukų baseinas + 8 rampos šešėliai
    const ballGeo = new THREE.SphereGeometry(0.13, 28, 28);
    const shadowGeo = new THREE.CircleGeometry(0.145, 20);
    shadowGeo.rotateX(-Math.PI * 0.5);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.48,
      depthWrite: false
    });
    shadowMat._sharedMat = true;

    this.ballPool = [];
    for (let i = 0; i < MAX_BALL_POOL; i++) {
      const mesh = new THREE.Mesh(ballGeo, this.mats.ballSkins.chrome);
      mesh.castShadow = true;
      mesh.visible = false;
      this.dynGroup.add(mesh);

      const shadow = new THREE.Mesh(shadowGeo, shadowMat);
      shadow.position.y = 0.008;
      shadow.visible = false;
      this.dynGroup.add(shadow);

      this.ballPool.push({ mesh, shadow });
    }

    // 2. 3D kibirkščių dalelės (InstancedMesh, zero-GC per frame)
    const sparkGeo = new THREE.OctahedronGeometry(0.045, 0);
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    sparkMat._sharedMat = true;
    this.sparkMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, MAX_SPARKS);
    this.sparkMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.sparkMesh.frustumCulled = false;
    this.dynGroup.add(this.sparkMesh);

    // 3. 3D greičio uodegos (InstancedMesh)
    const trailGeo = new THREE.SphereGeometry(0.08, 10, 10);
    const trailMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.35,
      depthWrite: false
    });
    trailMat._sharedMat = true;
    this.trailMesh = new THREE.InstancedMesh(trailGeo, trailMat, MAX_TRAILS);
    this.trailMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.trailMesh.frustumCulled = false;
    this.dynGroup.add(this.trailMesh);

    // 4. Dinaminiai pickup žvaigždžių / deimantų objektai (baseinas iki 14)
    const starGeo = new THREE.ExtrudeGeometry(makeStarShape(0.16, 0.075, 5), {
      depth: 0.04,
      bevelEnabled: true,
      bevelSize: 0.012,
      bevelThickness: 0.012
    });
    starGeo.rotateX(-Math.PI * 0.5);
    this.pickupPool = [];
    for (let i = 0; i < 14; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x10b981,
        emissiveIntensity: 1.4,
        roughness: 0.2,
        metalness: 0.5
      });
      const mesh = new THREE.Mesh(starGeo, mat);
      mesh.visible = false;
      this.dynGroup.add(mesh);
      this.pickupPool.push(mesh);
    }

    // 5. 3D šviesos smūgio bangos (shockwaves) ant lentos (baseinas iki 10)
    const swGeo = new THREE.RingGeometry(0.75, 1.0, 32);
    swGeo.rotateX(-Math.PI * 0.5);
    this.shockwaveMeshes = [];
    for (let i = 0; i < 10; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const m = new THREE.Mesh(swGeo, mat);
      m.position.y = 0.025;
      m.visible = false;
      this.dynGroup.add(m);
      this.shockwaveMeshes.push(m);
    }
  }

  setCameraMode(mode) {
    this.cameraMode = mode === 'tactical' ? 'tactical' : 'arcade';
    return this.cameraMode;
  }

  getCameraMode() {
    return this.cameraMode;
  }

  resize(viewW, viewH) {
    const w = Math.max(120, Math.floor(Number(viewW) || 600));
    const h = Math.max(160, Math.floor(Number(viewH) || 820));
    this._lastViewW = w;
    this._lastViewH = h;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.camera3d.aspect = w / h;
    this.camera3d.updateProjectionMatrix();
    this.composer.setSize(w, h);
    this.bloomPass.setSize(w, h);
  }

  dispose() {
    disposeObjectTree(this.tableGroup);
    disposeObjectTree(this.dynGroup);
    this.composer.dispose();
    this.renderer.dispose();
  }

  // ==================== EFEKTŲ API (100 % SUDERINAMA SU 2D RENDERER) ====================
  addPopup(x, y, text, color = '#fde047', scale = 1) {
    this.popups.push({
      x,
      y,
      text: String(text),
      color,
      scale: Number(scale) || 1,
      life: 1.0,
      maxLife: 1.0
    });
  }

  spawnBurst(x, y, color = '#fde047', count = 12) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= MAX_SPARKS) this.particles.shift();
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const spd = 95 + Math.random() * 220;
      this.particles.push({
        x,
        y,
        z: 14 + Math.random() * 14,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        vz: 85 + Math.random() * 165,
        r: 0.75 + Math.random() * 0.9,
        color,
        life: 0.4 + Math.random() * 0.28,
        maxLife: 0.65
      });
    }
  }

  _triggerImpactLight(xPx, yPx, color, peak = 1.8, dur = 0.12) {
    const slot = this.impactLights[this._impactLightCursor];
    this._impactLightCursor = (this._impactLightCursor + 1) % this.impactLights.length;
    const w = this.view.width || 800;
    const h = this.view.height || 2200;
    const cappedPeak = Math.min(Number(peak) || 1.8, 1.8);
    const cappedDur = Math.min(Number(dur) || 0.12, 0.12);
    slot.light.position.set((xPx - w * 0.5) * S, 0.48, (yPx - h * 0.5) * S);
    slot.light.color.setHex(parseHexColor(color, 0xfde047));
    slot.light.intensity = cappedPeak;
    slot.peak = cappedPeak;
    slot.timer = cappedDur;
    slot.maxTimer = cappedDur;
  }

  spawnShockwave(x, y, color = '#38bdf8', maxRadius = 105) {
    if (this.shockwaves.length >= 10) this.shockwaves.shift();
    this.shockwaves.push({
      x,
      y,
      color,
      maxRadius,
      life: 0.36,
      maxLife: 0.36
    });
    this._triggerImpactLight(x, y, color, 1.8, 0.12);
  }

  triggerScreenStrobe(color = '#fde047', duration = 0.65) {
    const dur = Math.max(0.2, Number(duration) || 0.65);
    this.screenStrobe.color = color;
    this.screenStrobe.timer = dur;
    this.screenStrobe.maxTimer = dur;
  }

  triggerLightShow(mode = 'flash', color = '#38bdf8', duration = 0.55, originY = 1100) {
    const dur = Math.max(0.2, Number(duration) || 0.55);
    const keepStrobe = this.lightShow.mode === 'strobe' && this.lightShow.timer > 0.15 && mode !== 'strobe';
    if (!keepStrobe) {
      this.lightShow.mode = mode;
      this.lightShow.color = color;
      this.lightShow.timer = dur;
      this.lightShow.maxTimer = dur;
      this.lightShow.originY = Number(originY) || 1100;
    }
    if (mode === 'strobe') {
      this.triggerScreenStrobe(color || '#fde047', dur);
    }
    this.glassFlare = Math.min(1, this.glassFlare + (mode === 'strobe' ? 0.55 : 0.22));
  }

  updateEffects(dt) {
    this.time += dt;
    if (this.lightShow.timer > 0) {
      this.lightShow.timer = Math.max(0, this.lightShow.timer - dt);
      if (this.lightShow.timer <= 0) {
        this.lightShow.mode = 'chase';
        this.lightShow.color = null;
      }
    }
    if (this.screenStrobe.timer > 0) {
      this.screenStrobe.timer = Math.max(0, this.screenStrobe.timer - dt);
    }
    if (this.glassFlare > 0) {
      this.glassFlare = Math.max(0, this.glassFlare - dt * 1.9);
    }

    for (const slot of this.impactLights) {
      if (slot.timer > 0) {
        slot.timer = Math.max(0, slot.timer - dt);
        slot.light.intensity = slot.peak * (slot.timer / Math.max(0.01, slot.maxTimer));
      } else {
        slot.light.intensity = 0;
      }
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.life -= dt;
      p.y -= 44 * dt;
      if (p.life <= 0) this.popups.splice(i, 1);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.z = Math.max(3, pt.z + pt.vz * dt);
      pt.vz -= 420 * dt;
      pt.vx *= 0.96;
      pt.vy *= 0.96;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) this.shockwaves.splice(i, 1);
    }
  }

  // ==================== VIENKARTINIS 3D STALO SCENOS SUKŪRIMAS ====================
  _buildSceneForPhysics(physics) {
    if (this.tableGroup) {
      this.scene.remove(this.tableGroup);
      disposeObjectTree(this.tableGroup);
    }

    const w = physics.width;
    const h = physics.height;
    const id = physics.table?.id || 'station';
    const theme = physics.table?.theme || {};
    const toX = (px) => (px - w * 0.5) * S;
    const toZ = (py) => (py - h * 0.5) * S;

    const grp = new THREE.Group();
    this.tableGroup = grp;
    this.scene.add(grp);

    const view = {
      width: w,
      height: h,
      tableId: id,
      toX,
      toZ,
      leds: [],
      flippers: new Map(),
      bumpers: new Map(),
      slingshots: new Map(),
      dropTargets: new Map(),
      rollovers: new Map(),
      spinners: new Map(),
      sinkholes: new Map(),
      ballLocks: new Map(),
      kickers: new Map(),
      warpRings: new Map(),
      gears: new Map(),
      captiveBalls: new Map(),
      movingTargets: new Map(),
      movingToys: new Map(),
      asteroids: new Map(),
      tunnelTrains: new Map(),
      magmaBubbles: new Map(),
      crystals: new Map(),
      posts: new Map(),
      gates: [],
      ramps: [],
      centerPost: null,
      centerShield: null,
      plunger: null,
      boss: null,
      waterMat: null,
      lavaMat: null
    };
    this.view = view;

    this.scene.background.setHex(0x05070c);

    // 1. Stalo lenta (pusiau matinė be veidrodinio blyksnio + automatinis PNG/WebP tekstūrų krovimas)
    const boardMat = createPlayfieldMaterial(id, w, h, this.renderer, physics);
    boardMat._sharedMat = true;
    const boardGeo = new THREE.BoxGeometry(w * S, 0.24, h * S);
    const boardMesh = new THREE.Mesh(boardGeo, boardMat);
    boardMesh.position.set(0, -0.12, 0);
    boardMesh.receiveShadow = true;
    grp.add(boardMesh);

    // 2. „Stern“ stiliaus matinis juodas korpusas (Cabinet) su siauru poliruoto aliuminio kraštu
    const cabMat = createCabinetMaterial(id);
    cabMat._sharedMat = true;
    const wallT = 0.32;
    const wallH = 0.92;
    const leftCab = new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH, h * S + 0.64), cabMat);
    leftCab.position.set(-w * 0.5 * S - wallT * 0.5 + 0.12, 0.28, 0);
    leftCab.castShadow = true;
    leftCab.receiveShadow = true;
    grp.add(leftCab);

    const rightCab = new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH, h * S + 0.64), cabMat);
    rightCab.position.set(w * 0.5 * S + wallT * 0.5 - 0.12, 0.28, 0);
    rightCab.castShadow = true;
    rightCab.receiveShadow = true;
    grp.add(rightCab);

    // Siauras poliruoto aliuminio korpuso viršutinis kraštas (be švytinčio rūko)
    for (const sideX of [-w * 0.5 * S + 0.12 - wallT * 0.5, w * 0.5 * S - 0.12 + wallT * 0.5]) {
      const capEdge = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.035, h * S + 0.64), this.mats.aluminumTrim);
      capEdge.position.set(sideX, 0.745, 0);
      grp.add(capEdge);
    }

    // Viršutinis apšviestas „Stern“ galinis skydas (Backboard) – užpildo 3 aukšto viršų ir eliminuoja tuščią erdvę!
    const topCab = new THREE.Mesh(new THREE.BoxGeometry(w * S + 0.56, 2.05, 0.28), cabMat);
    topCab.position.set(0, 0.88, -h * 0.5 * S - 0.14);
    topCab.receiveShadow = true;
    grp.add(topCab);

    const bbCapRail = new THREE.Mesh(new THREE.BoxGeometry(w * S + 0.58, 0.05, 0.3), this.mats.aluminumTrim);
    bbCapRail.position.set(0, 1.91, -h * 0.5 * S - 0.14);
    grp.add(bbCapRail);

    const bbTex = createBackboardTexture(
      id,
      physics.table?.name || id.toUpperCase(),
      theme.primary || '#38bdf8',
      theme.secondary || '#fbbf24'
    );
    const bbArtMat = new THREE.MeshStandardMaterial({
      map: bbTex,
      emissiveMap: bbTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.38,
      roughness: 0.55,
      metalness: 0.0,
      envMapIntensity: 0.1
    });
    const bbArt = new THREE.Mesh(new THREE.PlaneGeometry(w * S - 0.12, 1.54), bbArtMat);
    bbArt.position.set(0, 0.92, -h * 0.5 * S + 0.012);
    grp.add(bbArt);

    const botCab = new THREE.Mesh(new THREE.BoxGeometry(w * S + 0.56, 0.58, 0.28), cabMat);
    botCab.position.set(0, 0.14, h * 0.5 * S + 0.14);
    grp.add(botCab);

    const botCapRail = new THREE.Mesh(new THREE.BoxGeometry(w * S + 0.58, 0.04, 0.3), this.mats.aluminumTrim);
    botCapRail.position.set(0, 0.435, h * 0.5 * S + 0.14);
    grp.add(botCapRail);

    // Apatinis kontrastinis „Stern Apron“ skydas su kairiąja/dešiniąja kortelėmis ir šviečiančiu centriniu logotipu
    const trimCol = parseHexColor(theme.primary, 0x38bdf8);
    if (physics.hasPlunger) {
      const laneLeft = physics.plunger?.laneLeft ?? w - 80;
      const playCx = physics.playCenterX ?? (24 + laneLeft) * 0.5;
      const apronMat = new THREE.MeshStandardMaterial({
        color: 0x0b0e16,
        roughness: 0.55,
        metalness: 0.18,
        envMapIntensity: 0.15
      });

      const apronLeft = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.28, 0.82), apronMat);
      apronLeft.position.set(toX(playCx - 235), 0.14, toZ(h - 36));
      apronLeft.rotation.y = 0.18;
      apronLeft.castShadow = true;
      apronLeft.receiveShadow = true;
      grp.add(apronLeft);

      const apronLeftEdge = new THREE.Mesh(new THREE.BoxGeometry(2.77, 0.03, 0.04), this.mats.aluminumTrim);
      apronLeftEdge.position.set(toX(playCx - 235) + Math.sin(0.18) * 0.39, 0.285, toZ(h - 36) - Math.cos(0.18) * 0.39);
      apronLeftEdge.rotation.y = 0.18;
      grp.add(apronLeftEdge);

      const leftCardTex = createApronCardTexture(
        'left',
        physics.table?.name || id,
        physics.table?.badge || '',
        theme.primary || '#38bdf8',
        theme.secondary || '#fbbf24'
      );
      const leftCard = new THREE.Mesh(
        new THREE.PlaneGeometry(2.15, 0.72),
        new THREE.MeshStandardMaterial({ map: leftCardTex, roughness: 0.55, metalness: 0.0, envMapIntensity: 0.1 })
      );
      leftCard.rotation.x = -Math.PI * 0.5;
      leftCard.rotation.z = 0.18;
      leftCard.position.set(toX(playCx - 235), 0.292, toZ(h - 36));
      grp.add(leftCard);

      const apronRight = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.28, 0.82), apronMat);
      apronRight.position.set(toX(playCx + 265), 0.14, toZ(h - 36));
      apronRight.rotation.y = -0.18;
      apronRight.castShadow = true;
      apronRight.receiveShadow = true;
      grp.add(apronRight);

      const apronRightEdge = new THREE.Mesh(new THREE.BoxGeometry(2.47, 0.03, 0.04), this.mats.aluminumTrim);
      apronRightEdge.position.set(toX(playCx + 265) - Math.sin(0.18) * 0.39, 0.285, toZ(h - 36) - Math.cos(0.18) * 0.39);
      apronRightEdge.rotation.y = -0.18;
      grp.add(apronRightEdge);

      const rightCardTex = createApronCardTexture(
        'right',
        physics.table?.name || id,
        physics.table?.badge || '',
        theme.primary || '#38bdf8',
        theme.secondary || '#fbbf24'
      );
      const rightCard = new THREE.Mesh(
        new THREE.PlaneGeometry(1.98, 0.72),
        new THREE.MeshStandardMaterial({ map: rightCardTex, roughness: 0.55, metalness: 0.0, envMapIntensity: 0.1 })
      );
      rightCard.rotation.x = -Math.PI * 0.5;
      rightCard.rotation.z = -0.18;
      rightCard.position.set(toX(playCx + 265), 0.292, toZ(h - 36));
      grp.add(rightCard);

      // Šviečiantis centrinis Stern stiliaus logotipas tarp/po mentelių
      const centerHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.06, 24), this.mats.gunmetal);
      centerHousing.position.set(toX(playCx), 0.03, toZ(h - 24));
      grp.add(centerHousing);

      const centerEmblem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.03, 24),
        new THREE.MeshStandardMaterial({
          color: trimCol,
          emissive: trimCol,
          emissiveIntensity: 1.65,
          roughness: 0.2
        })
      );
      centerEmblem.position.set(toX(playCx), 0.068, toZ(h - 24));
      grp.add(centerEmblem);
    }

    // Mažyčiai HDR LED taškai palei šonus, lanką ir Backboard viršų (tik jie gauna subtilų Bloom!)
    const bulbGeo = new THREE.SphereGeometry(0.036, 10, 10);
    const bezelGeo = new THREE.CylinderGeometry(0.056, 0.056, 0.03, 12);
    const archRx = (w - 48) * 0.5;
    const archRy = Math.min(232, Math.round(h * 0.13));
    const archCy = archRy + 28;
    const sideCount = physics.hasPlunger ? 20 : 12;
    const yStart = physics.hasPlunger ? archCy : 120;
    const yEnd = physics.hasPlunger ? h - 120 : h - 100;
    let ledIdx = 0;
    const addLed = (px, py) => {
      const bz = new THREE.Mesh(bezelGeo, this.mats.gunmetal);
      bz.position.set(toX(px), 0.018, toZ(py));
      grp.add(bz);
      const mat = new THREE.MeshStandardMaterial({
        color: trimCol,
        emissive: trimCol,
        emissiveIntensity: 0.5,
        roughness: 0.2
      });
      const bulb = new THREE.Mesh(bulbGeo, mat);
      bulb.position.set(toX(px), 0.048, toZ(py));
      grp.add(bulb);
      view.leds.push({ mesh: bulb, mat, py, idx: ledIdx++ });
    };
    for (let i = 0; i < sideCount; i++) {
      const py = yStart + (i / Math.max(1, sideCount - 1)) * (yEnd - yStart);
      addLed(14, py);
      addLed(w - 14, py);
    }
    if (physics.hasPlunger) {
      for (let i = 0; i < 10; i++) {
        const ang = Math.PI + ((i + 0.5) / 10) * Math.PI;
        addLed(w * 0.5 + Math.cos(ang) * (archRx - 4), archCy + Math.sin(ang) * (archRy - 4));
      }
    }
    // Backboard viršutinė LED lempučių eilė
    for (let i = 0; i < 11; i++) {
      const lx = (-w * 0.5 * S + 0.55) + (i / 10) * (w * S - 1.1);
      const bz = new THREE.Mesh(bezelGeo, this.mats.gunmetal);
      bz.rotation.x = Math.PI * 0.5;
      bz.position.set(lx, 1.76, -h * 0.5 * S + 0.018);
      grp.add(bz);
      const mat = new THREE.MeshStandardMaterial({
        color: trimCol,
        emissive: trimCol,
        emissiveIntensity: 1.55,
        roughness: 0.2
      });
      const bulb = new THREE.Mesh(bulbGeo, mat);
      bulb.position.set(lx, 1.76, -h * 0.5 * S + 0.042);
      grp.add(bulb);
      view.leds.push({ mesh: bulb, mat, py: 0, idx: ledIdx++ });
    }

    // Animuotas vanduo (Ugnikalnio lagūna / Koralų urvas) be akinančio blyksnio arba lava
    if (id === 'volcano' || id === 'coral_cave') {
      const waterMat = new THREE.MeshPhysicalMaterial({
        color: 0x0891b2,
        roughness: 0.35,
        metalness: 0.0,
        clearcoat: 0.0,
        envMapIntensity: 0.15,
        transparent: true,
        opacity: 0.24
      });
      const laneLeft = physics.plunger?.laneLeft ?? w - 80;
      const wW = id === 'coral_cave' ? 7.2 : (laneLeft - 24) * S;
      const wCx = id === 'coral_cave' ? w * 0.5 : physics.playCenterX ?? 432;
      const wY = id === 'coral_cave' ? h * 0.5 : h * 0.56;
      const wH = id === 'coral_cave' ? (h - 80) * S : h * 0.42 * S;
      const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(wW, wH), waterMat);
      waterMesh.rotation.x = -Math.PI * 0.5;
      waterMesh.position.set(toX(wCx), 0.006, toZ(wY));
      grp.add(waterMesh);
      view.waterMat = waterMat;
    } else if (id === 'lava_minecarts') {
      const lavaMat = new THREE.MeshStandardMaterial({
        color: 0xea580c,
        emissive: 0xc2410c,
        emissiveIntensity: 0.95,
        roughness: 0.45
      });
      const lavaFloor = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 1.8), lavaMat);
      lavaFloor.rotation.x = -Math.PI * 0.5;
      lavaFloor.position.set(0, 0.006, toZ(h - 90));
      grp.add(lavaFloor);
      view.lavaMat = lavaMat;
    }

    // 3. Stalo sienelės (layer 0) ir vienpusiai varteliai
    const wallPostGeo = new THREE.CylinderGeometry(0.048, 0.052, 0.24, 10);
    for (const wall of physics.walls) {
      if (wall.layer !== 0) continue;
      const dx = (wall.x2 - wall.x1) * S;
      const dz = (wall.y2 - wall.y1) * S;
      const len = Math.hypot(dx, dz);
      if (len < 0.02) continue;
      const wc = parseHexColor(wall.color || theme.primary, 0x94a3b8);
      const wMat = wall.isArch
        ? this.mats.chrome
        : new THREE.MeshStandardMaterial({
            color: wc,
            metalness: 0.72,
            roughness: 0.34,
            emissive: wc,
            emissiveIntensity: 0.05
          });
      const bar = new THREE.Mesh(new THREE.BoxGeometry(len, 0.2, 0.065), wMat);
      bar.position.set((toX(wall.x1) + toX(wall.x2)) * 0.5, 0.1, (toZ(wall.y1) + toZ(wall.y2)) * 0.5);
      bar.rotation.y = Math.atan2(-dz, dx);
      bar.castShadow = true;
      grp.add(bar);

      if (!wall.isArch && len > 0.25) {
        const cap1 = new THREE.Mesh(wallPostGeo, this.mats.chrome);
        cap1.position.set(toX(wall.x1), 0.12, toZ(wall.y1));
        grp.add(cap1);
        const cap2 = new THREE.Mesh(wallPostGeo, this.mats.chrome);
        cap2.position.set(toX(wall.x2), 0.12, toZ(wall.y2));
        grp.add(cap2);
      }
    }

    for (const g of physics.oneWayGates) {
      const dx = (g.x2 - g.x1) * S;
      const dz = (g.y2 - g.y1) * S;
      const len = Math.hypot(dx, dz);
      const gate = new THREE.Mesh(new THREE.BoxGeometry(len, 0.18, 0.03), this.mats.gold);
      gate.position.set((toX(g.x1) + toX(g.x2)) * 0.5, 0.1, (toZ(g.y1) + toZ(g.y2)) * 0.5);
      gate.rotation.y = Math.atan2(-dz, dx);
      grp.add(gate);
      view.gates.push({ gate, baseRot: gate.rotation.y, g });
    }

    // 4. Itin ryškios „Stern“ 3D Mentelės (stora juoda/raudona guminė juosta + ryškus geltonas viršus + chromuotas varžtas)
    const capScrewGeo = new THREE.CylinderGeometry(0.062, 0.062, 0.27, 16);
    const screwRingGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.02, 16);
    const flipperTopHex = id === 'workshop' ? 0xfef9c3 : id === 'volcano' ? 0xfef08a : 0xfde047;
    const flipperRubberMat = id === 'station' ? this.mats.rubberRed : this.mats.rubberBlack;
    for (const f of physics.flippers) {
      const fPivot = new THREE.Group();
      fPivot.position.set(toX(f.x), 0.02, toZ(f.y));
      grp.add(fPivot);

      const bandGeo = new THREE.ExtrudeGeometry(
        makeFlipperShape(f.length * S, f.baseRadius * S + 0.036, f.tipRadius * S + 0.03),
        { depth: 0.175, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008 }
      );
      bandGeo.rotateX(-Math.PI * 0.5);
      const bandMesh = new THREE.Mesh(bandGeo, flipperRubberMat);
      bandMesh.castShadow = true;
      fPivot.add(bandMesh);

      const fShape = makeFlipperShape(f.length * S, Math.max(0.04, f.baseRadius * S - 0.01), Math.max(0.03, f.tipRadius * S - 0.01));
      const coreGeo = new THREE.ExtrudeGeometry(fShape, {
        depth: 0.055,
        bevelEnabled: true,
        bevelSize: 0.008,
        bevelThickness: 0.008
      });
      coreGeo.rotateX(-Math.PI * 0.5);
      const coreMat = new THREE.MeshStandardMaterial({
        color: flipperTopHex,
        metalness: 0.08,
        roughness: 0.32,
        emissive: flipperTopHex,
        emissiveIntensity: 0.06,
        envMapIntensity: 0.22
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      coreMesh.position.y = 0.175;
      coreMesh.castShadow = true;
      fPivot.add(coreMesh);

      const screwRing = new THREE.Mesh(screwRingGeo, this.mats.rubberBlack);
      screwRing.position.y = 0.232;
      fPivot.add(screwRing);

      const screw = new THREE.Mesh(capScrewGeo, this.mats.chrome);
      screw.position.y = 0.125;
      fPivot.add(screw);

      fPivot.rotation.y = -f.angle;
      view.flippers.set(f.id, fPivot);
    }

    // 5. Daugiasluoksniai „Stern“ 3D Pop-Bamperiai (tamsus korpusas + spalvotas žiedas + emaliuotas kupolas su juodu raštu)
    for (const b of physics.bumpers) {
      const bGrp = new THREE.Group();
      bGrp.position.set(toX(b.x), 0, toZ(b.y));
      grp.add(bGrp);

      const br = b.radius * S;
      const bColStr = b.color || '#ef4444';
      const bCol = parseHexColor(bColStr, 0xef4444);

      const housing = new THREE.Mesh(new THREE.CylinderGeometry(br * 1.14, br * 1.24, 0.08, 24), this.mats.gunmetal);
      housing.position.y = 0.04;
      bGrp.add(housing);

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(br * 0.54, br * 0.62, 0.22, 18), this.mats.chrome);
      stem.position.y = 0.15;
      stem.castShadow = true;
      bGrp.add(stem);

      const rubberImpact = new THREE.Mesh(new THREE.TorusGeometry(br * 0.88, 0.028, 10, 24), this.mats.rubberBlack);
      rubberImpact.rotation.x = Math.PI * 0.5;
      rubberImpact.position.y = 0.18;
      bGrp.add(rubberImpact);

      const domeGroup = new THREE.Group();
      bGrp.add(domeGroup);

      const skirtMat = new THREE.MeshStandardMaterial({
        color: bCol,
        emissive: bCol,
        emissiveIntensity: 0.4,
        roughness: 0.28
      });
      const collar = new THREE.Mesh(new THREE.TorusGeometry(br * 0.94, 0.032, 10, 24), skirtMat);
      collar.rotation.x = Math.PI * 0.5;
      collar.position.y = 0.255;
      domeGroup.add(collar);

      const capTex = createBumperCapTexture(bColStr, b.label || String(b.score || 150));
      const capSideMat = new THREE.MeshStandardMaterial({
        color: bCol,
        roughness: 0.34,
        metalness: 0.1,
        emissive: bCol,
        emissiveIntensity: 0.08,
        envMapIntensity: 0.2
      });
      const capMat = new THREE.MeshStandardMaterial({
        map: capTex,
        roughness: 0.28,
        metalness: 0.08,
        emissive: bCol,
        emissiveIntensity: 0.06,
        envMapIntensity: 0.22
      });
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(br * 0.92, br * 0.98, 0.11, 24), [capSideMat, capMat, capSideMat]);
      cap.position.y = 0.31;
      cap.castShadow = true;
      domeGroup.add(cap);

      view.bumpers.set(b.id, { domeGroup, skirtMat, capMat, baseEmissive: 0.06 });
    }

    // 6. 3D Slingshots (chromo stulpeliai + tamsi guminė juosta + sodrus spalvotas plastikas)
    const slingPostGeo = new THREE.CylinderGeometry(0.065, 0.075, 0.3, 14);
    for (const s of physics.slingshots) {
      const sCol = parseHexColor(s.color, 0x38bdf8);
      for (const p of [s.p0, s.p1, s.p2]) {
        const post = new THREE.Mesh(slingPostGeo, this.mats.chrome);
        post.position.set(toX(p.x), 0.15, toZ(p.y));
        post.castShadow = true;
        grp.add(post);
      }

      const cx = (s.p0.x + s.p1.x + s.p2.x) / 3;
      const cy = (s.p0.y + s.p1.y + s.p2.y) / 3;
      const shape = new THREE.Shape();
      shape.moveTo((s.p0.x - cx) * S, -(s.p0.y - cy) * S);
      shape.lineTo((s.p1.x - cx) * S, -(s.p1.y - cy) * S);
      shape.lineTo((s.p2.x - cx) * S, -(s.p2.y - cy) * S);
      shape.closePath();

      const coverGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.045, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.01 });
      coverGeo.rotateX(-Math.PI * 0.5);
      const coverMat = new THREE.MeshPhysicalMaterial({
        color: sCol,
        emissive: sCol,
        emissiveIntensity: 0.16,
        transparent: true,
        opacity: 0.88,
        roughness: 0.24,
        clearcoat: 0.2,
        envMapIntensity: 0.25
      });
      const cover = new THREE.Mesh(coverGeo, coverMat);
      cover.position.set(toX(cx), 0.27, toZ(cy));
      cover.castShadow = true;
      grp.add(cover);

      const dx = (s.p1.x - s.p0.x) * S;
      const dz = (s.p1.y - s.p0.y) * S;
      const activeBarMat = new THREE.MeshStandardMaterial({
        color: sCol,
        emissive: sCol,
        emissiveIntensity: 0.25,
        roughness: 0.6
      });
      const activeBar = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(dx, dz), 0.12, 0.07), activeBarMat);
      activeBar.position.set((toX(s.p0.x) + toX(s.p1.x)) * 0.5, 0.13, (toZ(s.p0.y) + toZ(s.p1.y)) * 0.5);
      activeBar.rotation.y = Math.atan2(-dz, dx);
      grp.add(activeBar);

      view.slingshots.set(s.id, { coverMat, activeBarMat, sCol });
    }

    // 7. Tikri ploni chromuoti vielos bėgiai (4-Wire Chrome Wireform Ramps) – 100 % pramatoma apačia!
    const wireRadius = 2.2 * S; // 0.022
    const legFlangeGeo = new THREE.CylinderGeometry(0.055, 0.06, 0.02, 10);
    const arrowShape = new THREE.Shape();
    arrowShape.moveTo(0, 0.19);
    arrowShape.lineTo(0.12, 0.02);
    arrowShape.lineTo(0.055, 0.02);
    arrowShape.lineTo(0.055, -0.15);
    arrowShape.lineTo(-0.055, -0.15);
    arrowShape.lineTo(-0.055, 0.02);
    arrowShape.lineTo(-0.12, 0.02);
    arrowShape.closePath();

    for (const ramp of physics.ramps) {
      if (!ramp.points || ramp.points.length < 2) continue;
      const nPts = ramp.points.length;
      const samplePts = [];
      for (let i = 0; i < nPts; i++) {
        const u = i / (nPts - 1);
        const elev = Math.pow(Math.sin(u * Math.PI), 0.62) * 58 * S;
        samplePts.push(new THREE.Vector3(toX(ramp.points[i].x), elev + 0.03, toZ(ramp.points[i].y)));
      }
      const curve = new THREE.CatmullRomCurve3(samplePts);
      const rCol = parseHexColor(ramp.color, 0x38bdf8);
      const halfW = (ramp.width || 48) * 0.5 * S;

      // 4 ploni lygiagretūs chromuoti strypai: 2 apačioje (bėgių pagrindas), 2 šonuose (apsauginiai kraštai)
      const steps = 32;
      const botLeftPts = [];
      const botRightPts = [];
      const sideLeftPts = [];
      const sideRightPts = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const p = curve.getPoint(u);
        const t = curve.getTangent(u);
        const perp = new THREE.Vector3(-t.z, 0, t.x).normalize();
        const bl = p.clone().addScaledVector(perp, halfW * 0.42).add(new THREE.Vector3(0, 0.01, 0));
        const br = p.clone().addScaledVector(perp, -halfW * 0.42).add(new THREE.Vector3(0, 0.01, 0));
        const sl = p.clone().addScaledVector(perp, halfW * 0.96).add(new THREE.Vector3(0, 0.125, 0));
        const sr = p.clone().addScaledVector(perp, -halfW * 0.96).add(new THREE.Vector3(0, 0.125, 0));
        botLeftPts.push(bl);
        botRightPts.push(br);
        sideLeftPts.push(sl);
        sideRightPts.push(sr);

        // Ploni U-rėmelio skersiniai laikikliai
        if (i > 1 && i < steps - 1 && i % 5 === 0) {
          const tieGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([sl, bl, br, sr]), 10, 0.014, 6, false);
          grp.add(new THREE.Mesh(tieGeo, this.mats.wireformChrome));
        }

        // Tamsios metalinės atramos (gunmetal) po rampa
        if (i > 2 && i < steps - 2 && i % 6 === 0 && p.y > 0.14) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, p.y, 8), this.mats.gunmetal);
          leg.position.set(p.x, p.y * 0.5, p.z);
          leg.castShadow = true;
          grp.add(leg);
          const flange = new THREE.Mesh(legFlangeGeo, this.mats.gunmetal);
          flange.position.set(p.x, 0.01, p.z);
          grp.add(flange);
        }
      }

      grp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(botLeftPts), 36, wireRadius, 8, false), this.mats.wireformChrome));
      grp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(botRightPts), 36, wireRadius, 8, false), this.mats.wireformChrome));
      grp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sideLeftPts), 36, wireRadius, 8, false), this.mats.wireformChrome));
      grp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sideRightPts), 36, wireRadius, 8, false), this.mats.wireformChrome));

      // Tamsus metalinis įvažiavimo lankas su sodriu spalvotu akcentu
      const p0 = ramp.points[0];
      const p1 = ramp.points[1];
      const entryRotY = Math.atan2(-(p1.y - p0.y), p1.x - p0.x) + Math.PI * 0.5;
      const entryTorus = new THREE.Mesh(
        new THREE.TorusGeometry(halfW * 1.04, 0.034, 10, 24, Math.PI),
        this.mats.gunmetal
      );
      entryTorus.position.set(toX(p0.x), 0.14, toZ(p0.y));
      entryTorus.rotation.y = entryRotY;
      grp.add(entryTorus);

      const entryAccentMat = new THREE.MeshStandardMaterial({
        color: rCol,
        emissive: rCol,
        emissiveIntensity: 0.65,
        roughness: 0.25
      });
      const entryAccent = new THREE.Mesh(
        new THREE.TorusGeometry(halfW * 1.04, 0.018, 8, 20, Math.PI * 0.55),
        entryAccentMat
      );
      entryAccent.position.set(toX(p0.x), 0.145, toZ(p0.y));
      entryAccent.rotation.y = entryRotY;
      entryAccent.rotation.z = Math.PI * 0.225;
      grp.add(entryAccent);

      // Juodai įrėmintas brangakmenio stiliaus įvažiavimo rodyklės įdėklas prieš rampą
      const dirX = p1.x - p0.x;
      const dirY = p1.y - p0.y;
      const dirLen = Math.hypot(dirX, dirY) || 1;
      const arrowX = toX(p0.x - (dirX / dirLen) * 34);
      const arrowZ = toZ(p0.y - (dirY / dirLen) * 34);
      const arrowGroup = new THREE.Group();
      arrowGroup.position.set(arrowX, 0.01, arrowZ);
      arrowGroup.rotation.y = entryRotY;

      const bezelMesh = new THREE.Mesh(
        new THREE.ShapeGeometry(arrowShape),
        new THREE.MeshBasicMaterial({ color: 0x05070b })
      );
      bezelMesh.rotation.x = -Math.PI * 0.5;
      bezelMesh.scale.set(1.22, 1.22, 1);
      arrowGroup.add(bezelMesh);

      const jewelMesh = new THREE.Mesh(
        new THREE.ShapeGeometry(arrowShape),
        new THREE.MeshStandardMaterial({ color: rCol, emissive: rCol, emissiveIntensity: 0.95, roughness: 0.2 })
      );
      jewelMesh.rotation.x = -Math.PI * 0.5;
      jewelMesh.position.y = 0.004;
      arrowGroup.add(jewelMesh);
      grp.add(arrowGroup);

      view.ramps.push({ ramp, railMat: entryAccentMat, rCol });
    }

    // 8. Drop Targets, Jewel Rollovers, Spinners, Sinkholes, Ball Locks, Kickers, Teleporters, Posts, Gears, Captives
    for (const dtT of physics.dropTargets) {
      const dx = (dtT.x2 - dtT.x1) * S;
      const dz = (dtT.y2 - dtT.y1) * S;
      const len = Math.max(0.24, Math.hypot(dx, dz));
      const c = parseHexColor(dtT.color, 0xfbbf24);
      const mat = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.22, roughness: 0.28 });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, 0.26, 0.075), mat);
      mesh.position.set((toX(dtT.x1) + toX(dtT.x2)) * 0.5, 0.13, (toZ(dtT.y1) + toZ(dtT.y2)) * 0.5);
      mesh.rotation.y = Math.atan2(-dz, dx);
      mesh.castShadow = true;
      grp.add(mesh);
      view.dropTargets.set(dtT.id, { mesh, mat, c });
    }

    const jewelBezelMat = new THREE.MeshBasicMaterial({ color: 0x05070b });
    jewelBezelMat._sharedMat = true;
    for (const ro of physics.rollovers) {
      const c = parseHexColor(ro.color, 0x10b981);
      const bezel = new THREE.Mesh(
        new THREE.CylinderGeometry(ro.radius * S + 0.032, ro.radius * S + 0.032, 0.016, 18),
        jewelBezelMat
      );
      bezel.position.set(toX(ro.x), 0.008, toZ(ro.y));
      grp.add(bezel);

      const mat = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.2, roughness: 0.22 });
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(ro.radius * S, ro.radius * S, 0.022, 18), mat);
      disc.position.set(toX(ro.x), 0.013, toZ(ro.y));
      grp.add(disc);
      view.rollovers.set(ro.id, { mat, c });
    }

    for (const sp of physics.spinners) {
      const spGrp = new THREE.Group();
      spGrp.position.set(toX(sp.x), 0.22, toZ(sp.y));
      grp.add(spGrp);
      const plate = new THREE.Mesh(new THREE.BoxGeometry(sp.width * S, 0.2, 0.025), this.mats.chrome);
      plate.castShadow = true;
      spGrp.add(plate);
      const arch = new THREE.Mesh(new THREE.TorusGeometry(sp.width * 0.5 * S, 0.02, 8, 20, Math.PI), this.mats.chrome);
      arch.position.set(toX(sp.x), 0.02, toZ(sp.y));
      arch.rotation.y = -sp.angle;
      grp.add(arch);
      view.spinners.set(sp.id, spGrp);
    }

    for (const sh of physics.sinkholes) {
      const shGrp = new THREE.Group();
      shGrp.position.set(toX(sh.x), 0.015, toZ(sh.y));
      grp.add(shGrp);
      const c = parseHexColor(sh.color, 0xa855f7);
      const outerBezel = new THREE.Mesh(
        new THREE.TorusGeometry(sh.radius * S + 0.038, 0.022, 8, 26),
        jewelBezelMat
      );
      outerBezel.rotation.x = Math.PI * 0.5;
      outerBezel.position.y = 0.015;
      shGrp.add(outerBezel);

      const ringMat = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.72, roughness: 0.22 });
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(sh.radius * S, sh.radius * S, 0.03, 24), this.mats.gunmetal);
      shGrp.add(hole);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(sh.radius * S, 0.034, 10, 26), ringMat);
      ring.rotation.x = Math.PI * 0.5;
      ring.position.y = 0.02;
      shGrp.add(ring);
      let vortex = null;
      if (sh.mode === 'secret_portal') {
        const vMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
        vortex = new THREE.Mesh(new THREE.RingGeometry(sh.radius * 0.4 * S, sh.radius * 1.45 * S, 24), vMat);
        vortex.rotation.x = -Math.PI * 0.5;
        vortex.position.y = 0.04;
        vortex.visible = false;
        shGrp.add(vortex);
      }
      view.sinkholes.set(sh.id, { ringMat, c, vortex });
    }

    for (const bl of physics.ballLocks) {
      const blGrp = new THREE.Group();
      blGrp.position.set(toX(bl.x), 0.02, toZ(bl.y));
      grp.add(blGrp);
      const c = parseHexColor(bl.color, 0x38bdf8);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(bl.radius * S, 0.04, 12, 26),
        new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.75 })
      );
      ring.rotation.x = Math.PI * 0.5;
      blGrp.add(ring);

      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.72, 16), this.mats.acrylicClear);
      tube.rotation.z = Math.PI * 0.5;
      tube.position.set(0, 0.16, 0.34);
      blGrp.add(tube);

      const slotBalls = [];
      for (let i = 0; i < bl.maxLocks; i++) {
        const sb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), this.mats.chrome);
        sb.position.set((i - (bl.maxLocks - 1) * 0.5) * 0.21, 0.16, 0.34);
        sb.visible = false;
        blGrp.add(sb);
        slotBalls.push(sb);
      }
      view.ballLocks.set(bl.id, { slotBalls });
    }

    for (const k of physics.kickers) {
      const kGrp = new THREE.Group();
      kGrp.position.set(toX(k.x), 0.02, toZ(k.y));
      grp.add(kGrp);
      const c = parseHexColor(k.color, 0xf97316);
      const bezel = new THREE.Mesh(new THREE.TorusGeometry(k.radius * S + 0.036, 0.022, 8, 24), jewelBezelMat);
      bezel.rotation.x = Math.PI * 0.5;
      kGrp.add(bezel);
      const ringMat = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.65 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(k.radius * S, 0.038, 12, 24), ringMat);
      ring.rotation.x = Math.PI * 0.5;
      kGrp.add(ring);
      view.kickers.set(k.id, { ringMat, c });
    }

    for (const wr of physics.warpRings || []) {
      const wrGrp = new THREE.Group();
      wrGrp.position.set(toX(wr.x), 0.03, toZ(wr.y));
      grp.add(wrGrp);
      const c = parseHexColor(wr.color, 0x22d3ee);
      const outerMat = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.78, roughness: 0.18 });
      const outer = new THREE.Mesh(new THREE.TorusGeometry(wr.radius * S, 0.045, 12, 28), outerMat);
      outer.rotation.x = Math.PI * 0.5;
      wrGrp.add(outer);

      const innerMat = new THREE.MeshStandardMaterial({ color: 0xa78bfa, emissive: 0xa78bfa, emissiveIntensity: 0.7, roughness: 0.22 });
      const inner = new THREE.Mesh(new THREE.TorusGeometry(wr.radius * 0.68 * S, 0.03, 10, 22), innerMat);
      inner.rotation.x = Math.PI * 0.5;
      wrGrp.add(inner);

      const coreMat = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.25 });
      const core = new THREE.Mesh(new THREE.CircleGeometry(wr.radius * 0.62 * S, 24), coreMat);
      core.rotation.x = -Math.PI * 0.5;
      wrGrp.add(core);
      view.warpRings.set(wr.id, { wrGrp, outer, inner, outerMat, coreMat });
    }

    for (const g of physics.gears) {
      const gearShape = makeGearShape((g.radius + g.toothHeight) * S, (g.radius - 2) * S, g.teeth || 12);
      const gGeo = new THREE.ExtrudeGeometry(gearShape, { depth: 0.14, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.01 });
      gGeo.rotateX(-Math.PI * 0.5);
      const mesh = new THREE.Mesh(gGeo, this.mats.brass);
      mesh.position.set(toX(g.x), 0.02, toZ(g.y));
      mesh.castShadow = true;
      grp.add(mesh);
      view.gears.set(g.id, mesh);
    }

    for (const cb of physics.captiveBalls) {
      const cBall = new THREE.Mesh(new THREE.SphereGeometry(cb.radius * S, 20, 20), this.mats.chrome);
      cBall.position.set(toX(cb.bx), cb.radius * S, toZ(cb.by));
      cBall.castShadow = true;
      grp.add(cBall);
      const bellMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.88, roughness: 0.2, emissive: 0xca8a04, emissiveIntensity: 0.25 });
      const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, 0.22, 16), bellMat);
      bell.position.set(toX(cb.x2), 0.14, toZ(cb.y2));
      grp.add(bell);
      view.captiveBalls.set(cb.id, { cBall, bellMat });
    }

    for (const mt of physics.movingTargets) {
      const cGrp = new THREE.Group();
      cGrp.position.set(toX(mt.currX), 0.16, toZ(mt.currY));
      grp.add(cGrp);
      const box = new THREE.Mesh(new THREE.BoxGeometry(mt.width * S, 0.28, mt.height * S), this.mats.darkWood);
      box.castShadow = true;
      cGrp.add(box);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(mt.width * S + 0.03, 0.08, mt.height * S + 0.03), this.mats.gold);
      trim.position.y = 0.06;
      cGrp.add(trim);
      view.movingTargets.set(mt.id, cGrp);
    }

    for (const p of physics.posts) {
      const c = parseHexColor(p.color, 0x10b981);
      const pMat = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.18 });
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(p.radius * S, p.radius * 1.1 * S, 0.26, 16), pMat);
      mesh.position.set(toX(p.x), 0.13, toZ(p.y));
      mesh.castShadow = true;
      grp.add(mesh);
      view.posts.set(p.id, { mesh, pMat, c });
    }

    if (physics.centerPost) {
      const cp = physics.centerPost;
      const cpMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0x22c55e, emissiveIntensity: 0.9, roughness: 0.25 });
      const cpMesh = new THREE.Mesh(new THREE.CylinderGeometry(cp.radius * S, cp.radius * 1.08 * S, 0.28, 18), cpMat);
      cpMesh.position.set(toX(cp.x), -0.1, toZ(cp.y));
      grp.add(cpMesh);
      view.centerPost = { mesh: cpMesh, mat: cpMat };
    }

    if (physics.hasPlunger) {
      const csMat = new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x10b981,
        emissiveIntensity: 1.5,
        transparent: true,
        opacity: 0.85
      });
      const cs = physics.centerShield;
      const csMesh = new THREE.Mesh(new THREE.BoxGeometry((cs.x2 - cs.x1) * S, 0.12, 0.08), csMat);
      csMesh.position.set(toX((cs.x1 + cs.x2) * 0.5), 0.1, toZ(cs.y1));
      csMesh.visible = false;
      grp.add(csMesh);
      view.centerShield = csMesh;
    }

    // 9. 3D Spyruoklė (Plunger)
    if (physics.hasPlunger) {
      const p = physics.plunger;
      const pGrp = new THREE.Group();
      pGrp.position.set(toX(p.x), 0.12, toZ(p.restY + 38));
      grp.add(pGrp);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 12), this.mats.chrome);
      rod.rotation.x = Math.PI * 0.5;
      pGrp.add(rod);
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 16), this.mats.gold);
      tip.rotation.x = Math.PI * 0.5;
      tip.position.z = -0.45;
      pGrp.add(tip);
      view.plunger = { pGrp, baseZ: toZ(p.restY + 38) };
    }

    // 10. 3D Judantys Stalo Žaislai (Garvežys, NSO Lėkštė, Piratų Laivas)
    for (const toy of physics.movingToys) {
      const tGrp = new THREE.Group();
      tGrp.position.set(toX(toy.currX), 0.04, toZ(toy.currY));
      grp.add(tGrp);

      if (toy.kind === 'train') {
        // Medinė estakada + bėgiai
        const bLen = (toy.maxX - toy.minX + 128) * S;
        const bCx = toX((toy.minX + toy.maxX) * 0.5);
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(bLen, 0.07, 0.42), this.mats.darkWood);
        bridge.position.set(bCx, 0.035, toZ(toy.y));
        bridge.receiveShadow = true;
        grp.add(bridge);
        for (const rz of [-0.12, 0.12]) {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(bLen - 0.1, 0.03, 0.03), this.mats.chrome);
          rail.position.set(bCx, 0.08, toZ(toy.y) + rz);
          grp.add(rail);
        }

        // Garvežys + 2 vagonėliai su kristalais
        const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.42, 16), this.mats.copper);
        boiler.rotation.z = Math.PI * 0.5;
        boiler.position.set(0.28, 0.24, 0);
        boiler.castShadow = true;
        tGrp.add(boiler);
        const cab = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.28), this.mats.brass);
        cab.position.set(0.05, 0.27, 0);
        cab.castShadow = true;
        tGrp.add(cab);
        const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.18, 12), this.mats.gold);
        stack.position.set(0.4, 0.42, 0);
        tGrp.add(stack);

        const crystalMat = new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.9, roughness: 0.15 });
        for (let wIdx = 0; wIdx < 2; wIdx++) {
          const wx = -0.24 - wIdx * 0.34;
          const wagon = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.24), this.mats.gunmetal);
          wagon.position.set(wx, 0.18, 0);
          wagon.castShadow = true;
          tGrp.add(wagon);
          const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), crystalMat);
          gem.position.set(wx, 0.31, 0);
          tGrp.add(gem);
        }

        // 3D garo dūmelių baseinas
        const puffs = [];
        const puffMat = new THREE.MeshBasicMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.65 });
        const puffGeo = new THREE.SphereGeometry(0.075, 10, 10);
        for (let p = 0; p < 5; p++) {
          const pm = new THREE.Mesh(puffGeo, puffMat);
          tGrp.add(pm);
          puffs.push(pm);
        }
        view.movingToys.set(toy.id, { tGrp, puffs, kind: 'train', dir: 1 });
      } else if (toy.kind === 'ufo') {
        const points = [
          new THREE.Vector2(0.01, -0.06),
          new THREE.Vector2(0.42, -0.02),
          new THREE.Vector2(0.46, 0.03),
          new THREE.Vector2(0.24, 0.09),
          new THREE.Vector2(0.01, 0.11)
        ];
        const saucer = new THREE.Mesh(new THREE.LatheGeometry(points, 24), this.mats.chrome);
        saucer.position.y = 0.28;
        saucer.castShadow = true;
        tGrp.add(saucer);

        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(0.2, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
          new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 1.1, transparent: true, opacity: 0.85 })
        );
        dome.position.y = 0.34;
        tGrp.add(dome);

        const beamMat = new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
        const beam = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.65, 18, 1, true), beamMat);
        beam.position.set(0, 0.16, 0.22);
        beam.rotation.x = Math.PI * 0.35;
        tGrp.add(beam);

        const rimLeds = [];
        for (let i = 0; i < 6; i++) {
          const led = new THREE.Mesh(
            new THREE.SphereGeometry(0.035, 8, 8),
            new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfde047 : 0x22d3ee })
          );
          tGrp.add(led);
          rimLeds.push(led);
        }
        view.movingToys.set(toy.id, { tGrp, rimLeds, kind: 'ufo' });
      } else {
        // Piratų laivas lagūnoje
        const hull = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.22, 0.34), this.mats.darkWood);
        hull.position.y = 0.14;
        hull.castShadow = true;
        tGrp.add(hull);
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.52, 8), this.mats.brass);
        mast.position.set(0, 0.42, 0);
        tGrp.add(mast);
        const sailMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5, side: THREE.DoubleSide });
        const sail = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.34), sailMat);
        sail.position.set(0.1, 0.46, 0);
        sail.rotation.y = Math.PI * 0.25;
        tGrp.add(sail);
        const flag = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.02), this.mats.gunmetal);
        flag.position.set(-0.08, 0.65, 0);
        tGrp.add(flag);
        const cannonFlash = new THREE.Mesh(
          new THREE.SphereGeometry(0.12, 10, 10),
          new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.9 })
        );
        cannonFlash.position.set(0.32, 0.2, 0.2);
        cannonFlash.visible = false;
        tGrp.add(cannonFlash);
        view.movingToys.set(toy.id, { tGrp, cannonFlash, kind: 'pirate_ship' });
      }
    }

    // 11. 3D Stalo Bosai
    if (physics.boss) {
      const b = physics.boss;
      const bGrp = new THREE.Group();
      bGrp.position.set(toX(b.x), 0.16, toZ(b.y));
      grp.add(bGrp);
      const bCol = parseHexColor(b.color, 0xf43f5e);
      if (b.type === 'reactor') {
        const core = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 20, 20),
          new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: 1.5 })
        );
        bGrp.add(core);
        const rings = [];
        for (let i = 0; i < 3; i++) {
          const rg = new THREE.Mesh(
            new THREE.TorusGeometry(0.34 + i * 0.07, 0.025, 10, 28),
            new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.9 })
          );
          bGrp.add(rg);
          rings.push(rg);
        }
        view.boss = { bGrp, core, rings, type: 'reactor' };
      } else if (b.type === 'golem') {
        const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.44, 12), this.mats.copper);
        torso.castShadow = true;
        bGrp.add(torso);
        const visor = new THREE.Mesh(
          new THREE.BoxGeometry(0.34, 0.09, 0.14),
          new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.6 })
        );
        visor.position.set(0, 0.14, 0.24);
        bGrp.add(visor);
        const shieldArc = new THREE.Mesh(
          new THREE.CylinderGeometry(0.54, 0.54, 0.34, 20, 1, true, -b.shieldArc * 0.5, b.shieldArc),
          new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.18, side: THREE.DoubleSide })
        );
        bGrp.add(shieldArc);
        view.boss = { bGrp, shieldArc, type: 'golem' };
      } else {
        // 3D Ugnikalnio Kalnas su švytinčia kraterio lava
        const baseCone = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.92, 0.34, 24), this.mats.darkWood);
        baseCone.position.y = 0.01;
        baseCone.castShadow = true;
        bGrp.add(baseCone);
        const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.52, 0.42, 22), this.mats.darkWood);
        cone.position.y = 0.24;
        cone.castShadow = true;
        bGrp.add(cone);
        const rimTorus = new THREE.Mesh(
          new THREE.TorusGeometry(0.24, 0.035, 10, 22),
          new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 1.3 })
        );
        rimTorus.rotation.x = Math.PI * 0.5;
        rimTorus.position.y = 0.45;
        bGrp.add(rimTorus);
        const magmaMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf97316, emissiveIntensity: 1.9 });
        const magma = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), magmaMat);
        magma.position.y = 0.44;
        bGrp.add(magma);
        view.boss = { bGrp, magma, magmaMat, type: 'volcano' };
      }
      void bCol;
    }

    // 12. 6 Slaptų Kambarių 3D Elementai (Kristalai, Asteroidai, Tunelio Traukinukai, Magmos Burbulai)
    for (const c of physics.crystals) {
      const col = parseHexColor(c.color, 0xfbbf24);
      const mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(c.radius * S, 0),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.2, roughness: 0.15, metalness: 0.35 })
      );
      mesh.position.set(toX(c.x), 0.22, toZ(c.y));
      mesh.castShadow = true;
      grp.add(mesh);
      view.crystals.set(c.id, mesh);
    }

    for (const ast of physics.asteroids) {
      const col = parseHexColor(ast.color, 0x38bdf8);
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.5,
        roughness: 0.65,
        flatShading: true
      });
      const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(ast.radius * S, 0), mat);
      mesh.position.set(toX(ast.x), 0.26, toZ(ast.y));
      mesh.castShadow = true;
      grp.add(mesh);
      view.asteroids.set(ast.id, { mesh, mat, col });
    }

    for (const tr of physics.tunnelTrains) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.04, 0.14), this.mats.gunmetal);
      rail.position.set(0, 0.02, toZ(tr.trackY));
      grp.add(rail);
      const col = parseHexColor(tr.color, 0xfbbf24);
      const carMeshes = tr.cars.map((c) => {
        const isGoldLoco = tr.isGolden && c.isLoco;
        const cMat = new THREE.MeshStandardMaterial({
          color: isGoldLoco ? 0xfacc15 : col,
          emissive: isGoldLoco ? 0xf59e0b : col,
          emissiveIntensity: isGoldLoco ? 1.2 : 0.45,
          metalness: isGoldLoco ? 0.92 : 0.45,
          roughness: 0.25
        });
        const geo =
          tr.kind === 'minecart'
            ? new THREE.CylinderGeometry(tr.carRadius * S, tr.carRadius * 0.72 * S, 0.24, 6)
            : new THREE.BoxGeometry(tr.carRadius * 1.9 * S, 0.26, tr.carRadius * 1.3 * S);
        const m = new THREE.Mesh(geo, cMat);
        m.position.set(toX(c.x), 0.16, toZ(c.y));
        m.castShadow = true;
        grp.add(m);
        return { mesh: m, mat: cMat, isGoldLoco, baseCol: isGoldLoco ? 0xfacc15 : col };
      });
      view.tunnelTrains.set(tr.id, carMeshes);
    }

    for (const mb of physics.magmaBubbles) {
      const col = parseHexColor(mb.color, 0xf97316);
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(mb.radius * S, 18, 18),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: col, emissiveIntensity: 1.5, roughness: 0.18 })
      );
      mesh.position.set(toX(mb.x), 0.2, toZ(mb.y));
      grp.add(mesh);
      view.magmaBubbles.set(mb.id, mesh);
    }

    return view;
  }

  _getRampElevationPx(ball, physics) {
    if (ball.layer !== 1 || !physics.ramps?.length) return 0;
    const ramp = physics.ramps.find((r) => r.id === ball.activeRampId) || physics.ramps[0];
    if (!ramp || !ramp.points || ramp.points.length < 2) return 44;

    const pts = ramp.points;
    let totalLen = 0;
    const cumLen = [0];
    for (let i = 0; i < pts.length - 1; i++) {
      totalLen += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      cumLen.push(totalLen);
    }
    if (totalLen < 1) return 44;

    let bestDistSq = Infinity;
    let bestS = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const ax = pts[i].x;
      const ay = pts[i].y;
      const bx = pts[i + 1].x;
      const by = pts[i + 1].y;
      const dx = bx - ax;
      const dy = by - ay;
      const segLenSq = dx * dx + dy * dy || 1;
      const t = clamp(((ball.x - ax) * dx + (ball.y - ay) * dy) / segLenSq, 0, 1);
      const px = ax + dx * t;
      const py = ay + dy * t;
      const dSq = (ball.x - px) ** 2 + (ball.y - py) ** 2;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestS = cumLen[i] + Math.sqrt(segLenSq) * t;
      }
    }
    const u = clamp(bestS / totalLen, 0, 1);
    return Math.pow(Math.sin(u * Math.PI), 0.62) * 58;
  }

  // ==================== PAGRINDINIS 3D + 2D OVERLAY KADRAS ====================
  render(overlayCtx, physics, camera2d, viewW, viewH, extra = {}) {
    if (!physics) return;
    if (viewW !== this._lastViewW || viewH !== this._lastViewH) {
      this.resize(viewW, viewH);
    }

    const tableId = physics.table?.id || 'station';
    const buildKey = `${tableId}_${physics.width}_${physics.height}`;
    if (this.builtTableKey !== buildKey) {
      this.builtTableKey = buildKey;
      this._buildSceneForPhysics(physics);
      this._camFocusX = 0;
      this._snapCamNextFrame = true;
    }

    const v = this.view;
    const toX = v.toX;
    const toZ = v.toZ;

    // 1. Atnaujiname animuotus 3D stalo elementus (be jokių naujų geometrijų kūrimo!)
    for (const f of physics.flippers) {
      const mesh = v.flippers.get(f.id);
      if (mesh) mesh.rotation.y = -f.angle;
    }

    for (const b of physics.bumpers) {
      const entry = v.bumpers.get(b.id);
      if (!entry) continue;
      const fl = b.flash || 0;
      entry.domeGroup.position.y = fl * 0.09;
      const sc = 1 + fl * 0.16;
      entry.domeGroup.scale.set(sc, 1, sc);
      entry.capMat.emissiveIntensity = entry.baseEmissive + fl * 0.4;
      entry.skirtMat.emissiveIntensity = 0.4 + fl * 1.1;
    }

    for (const s of physics.slingshots) {
      const entry = v.slingshots.get(s.id);
      if (!entry) continue;
      const fl = s.flash || 0;
      entry.coverMat.emissiveIntensity = 0.16 + fl * 0.7;
      entry.activeBarMat.emissiveIntensity = 0.25 + fl * 0.95;
    }

    for (const dtT of physics.dropTargets) {
      const entry = v.dropTargets.get(dtT.id);
      if (!entry) continue;
      entry.mesh.position.y = dtT.down ? -0.14 : 0.13;
      entry.mat.emissiveIntensity = dtT.down ? 0.06 : 0.22 + (dtT.flash || 0) * 0.8;
    }

    for (const ro of physics.rollovers) {
      const entry = v.rollovers.get(ro.id);
      if (!entry) continue;
      entry.mat.emissiveIntensity = ro.lit ? 1.65 : 0.18 + 0.06 * Math.sin(this.time * 4);
    }

    for (const sp of physics.spinners) {
      const spGrp = v.spinners.get(sp.id);
      if (spGrp) {
        spGrp.rotation.y = -sp.angle;
        spGrp.rotation.x = sp.spinAngle;
      }
    }

    for (const sh of physics.sinkholes) {
      const entry = v.sinkholes.get(sh.id);
      if (!entry) continue;
      entry.ringMat.emissiveIntensity = 0.65 + 0.2 * Math.sin(this.time * 5) + (sh.flash || 0) * 0.7;
      if (entry.vortex) {
        entry.vortex.visible = Boolean(sh.unlocked);
        if (sh.unlocked) {
          const ps = 0.95 + 0.16 * Math.sin(this.time * 7);
          entry.vortex.scale.set(ps, ps, ps);
          entry.vortex.rotation.z = this.time * 2.5;
        }
      }
    }

    for (const k of physics.kickers) {
      const entry = v.kickers.get(k.id);
      if (entry) {
        entry.ringMat.emissiveIntensity = 0.65 + (k.flash || 0) * 0.9;
      }
    }

    for (const wr of physics.warpRings || []) {
      const entry = v.warpRings.get(wr.id);
      if (entry) {
        entry.outer.rotation.z = this.time * 2.2;
        entry.inner.rotation.z = -this.time * 3.8;
        const activeBoost = wr.capturedBallId !== null ? 0.85 : (wr.flash || 0) * 0.65;
        entry.outerMat.emissiveIntensity = 0.78 + activeBoost;
        entry.coreMat.opacity = wr.capturedBallId !== null ? 0.55 : 0.22 + 0.08 * Math.sin(this.time * 6);
      }
    }

    for (const bl of physics.ballLocks) {
      const entry = v.ballLocks.get(bl.id);
      if (entry) {
        entry.slotBalls.forEach((sb, idx) => {
          sb.visible = idx < bl.lockedCount;
        });
      }
    }

    for (const g of physics.gears) {
      const gm = v.gears.get(g.id);
      if (gm) gm.rotation.y = -g.angle;
    }

    for (const cb of physics.captiveBalls) {
      const entry = v.captiveBalls.get(cb.id);
      if (entry) {
        entry.cBall.position.set(toX(cb.bx), cb.radius * S, toZ(cb.by));
        entry.bellMat.emissiveIntensity = 0.25 + (cb.bellFlash || 0) * 0.95;
      }
    }

    for (const mt of physics.movingTargets) {
      const m = v.movingTargets.get(mt.id);
      if (m) m.position.set(toX(mt.currX), 0.16, toZ(mt.currY));
    }

    for (const toy of physics.movingToys) {
      const entry = v.movingToys.get(toy.id);
      if (!entry) continue;
      entry.tGrp.position.set(toX(toy.currX), 0.04, toZ(toy.currY));
      entry.tGrp.rotation.z = toy.wobble > 0 ? Math.sin(this.time * 40) * 0.16 * toy.wobble : 0;
      if (entry.kind === 'train') {
        entry.tGrp.rotation.y = toy.dir < 0 ? Math.PI : 0;
        entry.puffs.forEach((pm, pIdx) => {
          const age = (this.time * 1.9 + pIdx * 0.2) % 1;
          pm.position.set(0.38 - age * 0.55, 0.52 + age * 0.42, 0);
          const sc = 0.65 + age * 1.3;
          pm.scale.set(sc, sc, sc);
        });
      } else if (entry.kind === 'ufo') {
        entry.rimLeds.forEach((led, idx) => {
          const ang = (idx / 6) * Math.PI * 2 + this.time * 4;
          led.position.set(Math.cos(ang) * 0.39, 0.29, Math.sin(ang) * 0.39);
        });
      } else if (entry.kind === 'pirate_ship') {
        entry.tGrp.rotation.y = toy.dir < 0 ? Math.PI : 0;
        entry.cannonFlash.visible = toy.cannonFlash > 0.05;
      }
    }

    if (v.centerPost && physics.centerPost) {
      const cp = physics.centerPost;
      v.centerPost.mesh.position.y = -0.14 + cp.rise * 0.27;
      v.centerPost.mat.emissiveIntensity = cp.active ? 0.75 + (cp.flash || 0) * 0.5 : 0.1;
    }

    if (v.centerShield) {
      v.centerShield.visible = Boolean(physics.centerShield?.active);
    }

    if (v.plunger && physics.hasPlunger) {
      v.plunger.pGrp.position.z = v.plunger.baseZ + (physics.plunger.pull || 0) * 0.9;
    }

    for (const g of v.gates) {
      g.gate.rotation.y = g.baseRot + (g.g.flapOpen > 0 ? 0.55 : 0);
    }

    if (v.boss && physics.boss) {
      const b = physics.boss;
      if (v.boss.type === 'reactor') {
        v.boss.rings.forEach((rg, idx) => {
          rg.rotation.x += (idx % 2 === 0 ? 0.028 : -0.022);
          rg.rotation.y += 0.018 * (idx + 1);
        });
        const p = 1 + (b.flash || 0) * 0.25 + 0.06 * Math.sin(this.time * 6);
        v.boss.core.scale.set(p, p, p);
      } else if (v.boss.type === 'golem') {
        v.boss.shieldArc.rotation.y = -b.shieldAngle + Math.PI * 0.5;
      } else if (v.boss.type === 'volcano') {
        v.boss.magmaMat.emissiveIntensity = 0.95 + 0.25 * Math.sin(this.time * 5.5) + (b.flash || 0) * 0.8;
      }
      this.accentLight.position.set(toX(b.x), 0.9, toZ(b.y));
      this.accentLight.color.setHex(parseHexColor(b.color, 0xf43f5e));
      this.accentLight.intensity = b.vulnerable ? 0.8 : 0.35;
    } else {
      this.accentLight.intensity = v.lavaMat ? 0.5 : 0;
    }

    // LED juostų šviesų šou (švyti tik mažyčiai HDR LED taškai, be aplinkinio rūko!)
    const isStrobe = Boolean(extra.wizardActive) || extra.powerState?.activeId === 'rainbow_multiball' || (this.lightShow.timer > 0 && this.lightShow.mode === 'strobe');
    for (const led of v.leds) {
      let bright = 0.15;
      let colHex = parseHexColor(physics.table?.theme?.primary, 0x38bdf8);
      if (isStrobe) {
        this._tmpColor.setHSL(((this.time * 0.8 + led.idx * 0.07) % 1), 1.0, 0.55);
        led.mat.color.copy(this._tmpColor);
        led.mat.emissive.copy(this._tmpColor);
        bright = 1.6 + 0.4 * Math.sin(this.time * 22 + led.idx);
      } else if (this.lightShow.timer > 0) {
        colHex = parseHexColor(this.lightShow.color, colHex);
        const dist = Math.abs(led.py - this.lightShow.originY);
        const wave = Math.max(0, 1 - dist / 460);
        bright = 0.2 + 1.65 * wave * (this.lightShow.timer / Math.max(0.05, this.lightShow.maxTimer));
        led.mat.color.setHex(colHex);
        led.mat.emissive.setHex(colHex);
      } else {
        const wave = Math.sin(this.time * 4.5 - led.idx * 0.55);
        bright = wave > 0.25 ? 0.95 + wave * 0.85 : 0.15;
        led.mat.color.setHex(colHex);
        led.mat.emissive.setHex(colHex);
      }
      led.mat.emissiveIntensity = Math.max(0.12, bright);
    }

    if (v.waterMat) {
      v.waterMat.opacity = 0.22 + 0.04 * Math.sin(this.time * 2.4);
    }

    // Slaptųjų kambarių elementai
    for (const c of physics.crystals) {
      const m = v.crystals.get(c.id);
      if (m) {
        m.visible = !c.collected;
        if (!c.collected) {
          m.position.set(toX(c.x), 0.22 + Math.sin(this.time * 4 + c.orbitAngle) * 0.04, toZ(c.y));
          m.rotation.y = this.time * 2.5 + c.orbitAngle;
        }
      }
    }

    for (const ast of physics.asteroids) {
      const entry = v.asteroids.get(ast.id);
      if (entry) {
        entry.mesh.visible = !ast.destroyed;
        if (!ast.destroyed) {
          entry.mesh.position.set(toX(ast.x), 0.26, toZ(ast.y));
          entry.mesh.rotation.x += 0.014;
          entry.mesh.rotation.y += 0.02;
          entry.mat.emissiveIntensity = (ast.hp < ast.maxHp ? 1.15 : 0.5) + (ast.flash || 0) * 1.4;
        }
      }
    }

    for (const tr of physics.tunnelTrains) {
      const cars = v.tunnelTrains.get(tr.id);
      if (cars) {
        tr.cars.forEach((c, idx) => {
          const item = cars[idx];
          if (item) {
            item.mesh.position.set(toX(c.x), 0.16, toZ(c.y));
            item.mat.emissiveIntensity = (item.isGoldLoco ? 1.25 : 0.45) + (c.flash || 0) * 1.8;
          }
        });
      }
    }

    for (const mb of physics.magmaBubbles) {
      const m = v.magmaBubbles.get(mb.id);
      if (m) {
        m.visible = !mb.popped;
        if (!mb.popped) {
          const sc = 0.95 + 0.08 * Math.sin(this.time * 7 + mb.phase);
          m.position.set(toX(mb.x), 0.2, toZ(mb.y));
          m.scale.set(sc, sc, sc);
        }
      }
    }

    // Toy pickups
    for (let i = 0; i < this.pickupPool.length; i++) {
      const pm = this.pickupPool[i];
      const pk = physics.toyPickups?.[i];
      if (pk && !pk.collected) {
        pm.visible = true;
        pm.position.set(toX(pk.x), 0.15, toZ(pk.y));
        pm.rotation.y = this.time * 3.5;
        const cHex = parseHexColor(pk.color, 0x34d399);
        pm.material.color.setHex(cHex);
        pm.material.emissive.setHex(cHex);
      } else {
        pm.visible = false;
      }
    }

    // 2. 3D Kamuoliukai + rampos aukštis + galių apšvietimas
    const skinId = extra.ballSkinId || 'chrome';
    const powerState = extra.powerState || null;
    const activePower = powerState?.activeId || null;
    const skinMat = this.mats.ballSkins[skinId] || this.mats.ballSkins.chrome;
    const powerMat = activePower ? this.mats.powerSkins[activePower] : null;
    const activeMat = powerMat || skinMat;

    let trailIdx = 0;
    let firstBallX = 0;
    let firstBallZ = 0;
    let hasBall = false;

    for (let i = 0; i < MAX_BALL_POOL; i++) {
      const slot = this.ballPool[i];
      const b = physics.balls[i];
      if (!b || !Number.isFinite(b.x) || !Number.isFinite(b.y)) {
        slot.mesh.visible = false;
        slot.shadow.visible = false;
        continue;
      }
      const elevPx = b.layer === 1 ? this._getRampElevationPx(b, physics) : 0;
      const bx = toX(b.x);
      const bz = toZ(b.y);
      const by = (b.r + elevPx) * S;

      slot.mesh.visible = true;
      slot.mesh.material = activeMat;
      slot.mesh.position.set(bx, by, bz);

      slot.shadow.visible = elevPx > 2;
      slot.shadow.position.set(bx + 0.08, 0.008, bz + 0.09);

      if (!hasBall) {
        hasBall = true;
        firstBallX = bx;
        firstBallZ = bz;
      }

      if (b.trail && b.trail.length > 0) {
        for (let ti = 0; ti < b.trail.length && trailIdx < MAX_TRAILS; ti += 2) {
          const pt = b.trail[ti];
          const sc = ((ti + 1) / b.trail.length) * (activePower ? 1.1 : 0.72);
          this._tmpObj.position.set(toX(pt.x), by * 0.9, toZ(pt.y));
          this._tmpObj.scale.setScalar(sc);
          this._tmpObj.updateMatrix();
          this.trailMesh.setMatrixAt(trailIdx, this._tmpObj.matrix);
          this._tmpColor.setHex(parseHexColor(powerState?.color, 0x94a3b8));
          this.trailMesh.setColorAt(trailIdx, this._tmpColor);
          trailIdx++;
        }
      }
    }
    this.trailMesh.count = trailIdx;
    this.trailMesh.instanceMatrix.needsUpdate = true;
    if (this.trailMesh.instanceColor) this.trailMesh.instanceColor.needsUpdate = true;

    if (hasBall && activePower) {
      this.ballLight.position.set(firstBallX, 0.4, firstBallZ);
      this.ballLight.color.setHex(parseHexColor(powerState?.color, 0x38bdf8));
      this.ballLight.intensity = 0.85;
    } else {
      this.ballLight.intensity = 0;
    }

    // 3. Instanced 3D kibirkštys ir 3D smūgio bangos
    let sparkCount = 0;
    for (let i = 0; i < this.particles.length && sparkCount < MAX_SPARKS; i++) {
      const pt = this.particles[i];
      const lifeRatio = clamp(pt.life / pt.maxLife, 0, 1);
      this._tmpObj.position.set(toX(pt.x), (pt.z || 14) * S, toZ(pt.y));
      this._tmpObj.scale.setScalar((pt.r || 1) * lifeRatio);
      this._tmpObj.rotation.set(this.time * 6 + i, this.time * 4, 0);
      this._tmpObj.updateMatrix();
      this.sparkMesh.setMatrixAt(sparkCount, this._tmpObj.matrix);
      this._tmpColor.setHex(parseHexColor(pt.color, 0xfde047));
      this.sparkMesh.setColorAt(sparkCount, this._tmpColor);
      sparkCount++;
    }
    this.sparkMesh.count = sparkCount;
    this.sparkMesh.instanceMatrix.needsUpdate = true;
    if (this.sparkMesh.instanceColor) this.sparkMesh.instanceColor.needsUpdate = true;

    for (let i = 0; i < this.shockwaveMeshes.length; i++) {
      const m = this.shockwaveMeshes[i];
      const sw = this.shockwaves[i];
      if (sw) {
        const prog = 1 - clamp(sw.life / sw.maxLife, 0, 1);
        const rad = Math.max(0.1, sw.maxRadius * S * prog);
        m.visible = true;
        m.position.set(toX(sw.x), 0.03, toZ(sw.y));
        m.scale.set(rad, 1, rad);
        m.material.color.setHex(parseHexColor(sw.color, 0x38bdf8));
        m.material.opacity = (1 - prog) * 0.8;
      } else {
        m.visible = false;
      }
    }

    // 4. Prisitaikanti ir griežtai apribota 3D Perspektyvinė kamera (jokios tuščios erdvės virš Backboard!)
    const tiltDeg = this.cameraMode === 'tactical' ? 24 : 44;
    const lookOffsetZ = this.cameraMode === 'arcade' ? 0.55 : 0.15;
    const camBounds = computeCamera3DBounds({
      tableWidth: physics.width,
      tableHeight: physics.height,
      viewW,
      viewH,
      fovDeg: 40,
      tiltDeg,
      backboardTopY: 1.85,
      lookY: 0.12,
      lookOffsetZ,
      scale: S
    });

    let desiredFocusX = 0;
    let rawFocusZ = physics.hasPlunger ? camBounds.maxZ : 0;
    if (physics.height > 1150) {
      const targetBall = camera2d.pickTargetBall(physics.balls);
      if (targetBall && Number.isFinite(targetBall.y)) {
        desiredFocusX = clamp(toX(targetBall.x) * 0.14, -0.55, 0.55);
        rawFocusZ = toZ(targetBall.y) + clamp(targetBall.vy * 0.0012, -1.1, 1.1);
      }
    }
    const desiredFocusZ = camBounds.clampZ(rawFocusZ);

    if (this._snapCamNextFrame) {
      this._camFocusX = desiredFocusX;
      this._camFocusZ = desiredFocusZ;
      this._snapCamNextFrame = false;
    } else {
      this._camFocusX += (desiredFocusX - this._camFocusX) * 0.14;
      this._camFocusZ = camBounds.clampZ(this._camFocusZ + (desiredFocusZ - this._camFocusZ) * 0.14);
    }

    const camY = camBounds.camY;
    const camZ = this._camFocusZ + camBounds.camZOffset;
    const shakeX = clamp((camera2d.shakeX || 0) * 0.01, -0.06, 0.06);
    const shakeZ = clamp((camera2d.shakeY || 0) * 0.01, -0.05, 0.05);

    this.camera3d.position.set(this._camFocusX + shakeX, camY, camZ + shakeZ);
    this.camera3d.lookAt(this._camFocusX * 0.65, 0.12, this._camFocusZ - lookOffsetZ);
    this.camera3d.updateMatrixWorld();

    this.dirLight.position.set(this._camFocusX + 2.6, 15.5, this._camFocusZ + 6.2);
    this.dirLight.target.position.set(this._camFocusX, 0, this._camFocusZ);
    this.dirLight.target.updateMatrixWorld();

    // 5. Renderiname realų WebGL 3D kadrą su Bloom!
    this.composer.render();

    // 6. Skaidrus 2D Overlay (projektuojami popups, kampų strobe, slapto kambario baneris, minizemėlapis)
    if (!overlayCtx) return;
    overlayCtx.save();
    overlayCtx.clearRect(0, 0, viewW, viewH);

    // Projektuojame kylančius taškų užrašus į ekraną
    for (const p of this.popups) {
      this._projVec.set(toX(p.x), 0.36, toZ(p.y));
      this._projVec.project(this.camera3d);
      if (this._projVec.z > 1) continue;
      const sx = (this._projVec.x * 0.5 + 0.5) * viewW;
      const sy = (-this._projVec.y * 0.5 + 0.5) * viewH;
      const alpha = Math.max(0, p.life / p.maxLife);
      const prog = 1 - alpha;
      const popBoost = prog < 0.14 ? 0.75 + (prog / 0.14) * 0.45 : 1;
      const sc = (p.scale || 1) * popBoost;

      overlayCtx.save();
      overlayCtx.globalAlpha = alpha;
      overlayCtx.translate(sx, sy);
      overlayCtx.scale(sc, sc);
      overlayCtx.font = '800 18px Fredoka, Outfit, sans-serif';
      overlayCtx.textAlign = 'center';
      overlayCtx.lineJoin = 'round';
      overlayCtx.lineWidth = 5;
      overlayCtx.strokeStyle = '#020617';
      overlayCtx.strokeText(p.text, 0, 0);
      overlayCtx.fillStyle = p.color;
      overlayCtx.fillText(p.text, 0, 0);
      overlayCtx.restore();
    }

    // 4 ekrano kampų strobe flasheriai
    if (this.screenStrobe.timer > 0) {
      const tFrac = Math.min(1, this.screenStrobe.timer / Math.max(0.05, this.screenStrobe.maxTimer));
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 36);
      const alpha = Math.min(0.8, tFrac * (0.42 + 0.42 * pulse));
      const col = this.screenStrobe.color || '#fde047';
      const corners = [[0, 0], [viewW, 0], [0, viewH], [viewW, viewH]];
      overlayCtx.save();
      overlayCtx.globalCompositeOperation = 'lighter';
      for (const [cx, cy] of corners) {
        const rad = Math.min(viewW, viewH) * 0.35;
        const g = overlayCtx.createRadialGradient(cx, cy, 4, cx, cy, rad);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.32, col);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        overlayCtx.globalAlpha = alpha;
        overlayCtx.fillStyle = g;
        overlayCtx.beginPath();
        overlayCtx.arc(cx, cy, rad, 0, Math.PI * 2);
        overlayCtx.fill();
      }
      overlayCtx.restore();
    }

    if (extra.secretRoom) {
      this._drawSecretRoomBanner(overlayCtx, extra.secretRoom, viewW);
    }

    if (physics.tilted) {
      overlayCtx.save();
      overlayCtx.fillStyle = 'rgba(220, 38, 38, 0.88)';
      overlayCtx.fillRect(0, viewH * 0.42, viewW, 64);
      overlayCtx.fillStyle = '#ffffff';
      overlayCtx.font = '800 28px Fredoka, Outfit, sans-serif';
      overlayCtx.textAlign = 'center';
      overlayCtx.textBaseline = 'middle';
      overlayCtx.fillText('⚠️ TILT! MENTELĖS UŽBLOKUOTOS', viewW * 0.5, viewH * 0.42 + 32);
      overlayCtx.restore();
    }

    camera2d.drawMiniMap(overlayCtx, physics.balls);

    if (extra.flashAlpha > 0) {
      overlayCtx.save();
      overlayCtx.fillStyle = `rgba(186, 230, 253, ${Math.min(1, extra.flashAlpha).toFixed(3)})`;
      overlayCtx.fillRect(0, 0, viewW, viewH);
      overlayCtx.restore();
    }

    overlayCtx.restore();
  }

  _drawSecretRoomBanner(ctx, info, viewW) {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2;
    rRect(ctx, 12, 10, viewW - 24, 52, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#86efac';
    ctx.font = '800 13px Outfit, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`🌀 SLAPTAS KAMBARYS: ${info.name.toUpperCase()}`, 24, 30);

    let sub = `Premija: +${info.roomScore.toLocaleString('lt-LT')} tšk.`;
    if (info.gravityFlipInterval > 0) {
      sub += info.gravityDir < 0 ? ' • ⬆️ GRAVITACIJA Į VIRŠŲ' : ' • ⬇️ GRAVITACIJA ŽEMYN';
    }
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 12px Outfit, sans-serif';
    ctx.fillText(sub, 24, 49);

    ctx.fillStyle = '#fde047';
    ctx.font = '800 20px Fredoka, Outfit, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`⏱️ ${Math.ceil(info.timeLeft)}s`, viewW - 24, 42);

    if (info.introTimer > 0 && info.ruleText) {
      ctx.globalAlpha = Math.min(1, info.introTimer * 2);
      ctx.fillStyle = 'rgba(6, 78, 59, 0.94)';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.5;
      rRect(ctx, 18, 74, viewW - 36, 56, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = '800 14px Fredoka, Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(info.ruleText, viewW * 0.5, 102);
    }
    ctx.restore();
  }
}
