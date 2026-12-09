// ==================== BOSAS.EU SLAPTASIS TĖČIO VALDYMO PULTELIS ====================
import {
  PROFILES,
  CATEGORIES,
  SUBJECTS,
  INPUT_TYPES,
  INPUT_TYPE_LABELS,
  GRADES,
  HISTORY_STORAGE_KEY,
  CONFIG_STORAGE_KEY,
  MAX_HISTORY_SIZE,
  getCategorySummary,
  generateTaskBatch,
  renderTaskVisual,
  getEduConfig,
  setProfileDifficulty,
  toggleCategoryDisabled,
  getEduHistoryCount,
  clearEduHistory
} from '../shared/edu-bank.js?v=20261209d';
import {
  DEFAULT_DAILY_TIME_LIMIT_SECONDS,
  loadGlobalPlaytime,
  saveGlobalPlaytime,
  getRemainingPlaytimeSeconds,
  setRemainingPlaytimeSeconds,
  formatMMSS
} from '../shared/playtime-timer.js?v=20261209d';
import {
  DEBT_STORAGE_KEY,
  readDebtStore,
  writeDebtStore,
  getDebtSummary
} from '../shared/edu-gate.js?v=20261209d';
import {
  PROFILE_GRADES_KEY,
  getGrade,
  setGrade
} from '../shared/profile-config.js?v=20261209d';
import {
  STATS_STORAGE_KEY,
  getStats,
  getWeakestTopics,
  clearStats
} from '../shared/edu-stats.js?v=20261209d';
import {
  generatePowerQuizSet,
  generatePowerQuizQuestion
} from '../games/pinbolas/js/power-quiz.js?v=20261209d';
import { TABLES } from '../games/pinbolas/js/tables/registry.js?v=20261209b';
import { SECRET_ROOMS } from '../games/pinbolas/js/secret-rooms.js?v=20261209b';
import { PinballPhysics } from '../games/pinbolas/js/physics.js?v=20261209b';
import { PinballRenderer } from '../games/pinbolas/js/renderer.js?v=20261209b';
import { preloadTableSkin, getSkinAssetName } from '../games/pinbolas/js/art.js?v=20261209b';

const ADMIN_AUTH_KEY = 'bosas_admin_auth_v1';
const ADMIN_SESSION_KEY = 'bosas_admin_session_v1';
const ADMIN_USERNAME = 'tomas';
const DOC_CACHE_VER = '20261209d';

const BACKUP_EXACT_KEYS = new Set([
  'bosas_edu_debt_v1',
  HISTORY_STORAGE_KEY,
  CONFIG_STORAGE_KEY,
  STATS_STORAGE_KEY,
  PROFILE_GRADES_KEY,
  'skaiciu_karalyste_save_linas_v2',
  'skaiciu_karalyste_save_lukas_v2',
  'skaiciu_karalyste_meta_v2',
  'lenktynes_save_linas',
  'lenktynes_save_lukas',
  'lenktynes_active_driver',
  'proto_lab_progress',
  'proto_lab_sound_enabled',
  'gynyba_save_v1',
  'pinbolas_save_v1'
]);
const BACKUP_PREFIXES = ['bosas_global_time_', 'bosas_playtime_'];

// ==================== 1. SAUGUMAS IR SHA-256 AUTENTIFIKACIJA ====================
function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function generateSaltHex(len = 16) {
  const arr = new Uint8Array(len);
  if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
    window.crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < len; i += 1) arr[i] = Math.floor(Math.random() * 256);
  }
  return bytesToHex(arr);
}

// Grynas JS SHA-256 atsarginis variantas tik tam atvejui, jei atidaryta be HTTPS (pvz. vietiniame tinkle)
function sha256FallbackHex(asciiStr) {
  const bytes = new TextEncoder().encode(asciiStr);
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  const H = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
  ];
  const l = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const buf = new Uint8Array(paddedLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(paddedLen - 8, Math.floor(l / 0x100000000), false);
  view.setUint32(paddedLen - 4, l >>> 0, false);

  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  const w = new Uint32Array(64);
  for (let i = 0; i < paddedLen; i += 64) {
    for (let j = 0; j < 16; j += 1) w[j] = view.getUint32(i + j * 4, false);
    for (let j = 16; j < 64; j += 1) {
      const s0 = rotr(w[j - 15], 7) ^ rotr(w[j - 15], 18) ^ (w[j - 15] >>> 3);
      const s1 = rotr(w[j - 2], 17) ^ rotr(w[j - 2], 19) ^ (w[j - 2] >>> 10);
      w[j] = (w[j - 16] + s0 + w[j - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let j = 0; j < 64; j += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[j] + w[j]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }
  return H.map((x) => x.toString(16).padStart(8, '0')).join('');
}

async function sha256Hex(text) {
  if (window.crypto && window.crypto.subtle && typeof window.crypto.subtle.digest === 'function') {
    const data = new TextEncoder().encode(text);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return bytesToHex(new Uint8Array(digest));
  }
  return sha256FallbackHex(text);
}

async function hashPasswordWithSalt(salt, password) {
  return sha256Hex(`${salt}:${password}`);
}

function readAdminAuthRecord() {
  try {
    const raw = localStorage.getItem(ADMIN_AUTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return parsed;
    }
    return null;
  } catch (e) {
    return null;
  }
}

function writeAdminAuthRecord(record) {
  localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify(record));
}

function hasActiveSession() {
  try {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
  } catch (e) {
    return false;
  }
}

function setActiveSession(active) {
  try {
    if (active) sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
    else sessionStorage.removeItem(ADMIN_SESSION_KEY);
  } catch (e) {}
}

// ==================== 2. ŽAIDIMŲ ŽINYNO DUOMENYS (PAGAL REALŲ KODĄ) ====================
const GAMES_CATALOG = [
  {
    id: 'math-rpg',
    title: 'Skaičių Karalystė',
    icon: '⚔️',
    badge: '2D Platforminis RPG • 50 lygių',
    summary: '5 pasaulių (po 10 lygių) nuotykių RPG su 56 įrangos daiktais, boso rinkiniais, spalvų sinergijomis ir slaptais bonus kambariais.',
    controls: [
      '<strong>Kompiuteris:</strong> Judėjimas <code>←/→</code> arba <code>A/D</code>, šuolis <code>Space/↑/W</code>, pasilenkimas <code>↓/S</code>, ataka <code>F/Z/Enter</code>.',
      '<strong>Telefonas:</strong> Ekraniniai valdymo ir smūgio mygtukai.',
      '<strong>Progresas saugomas:</strong> <code>skaiciu_karalyste_save_linas_v2</code> ir <code>skaiciu_karalyste_save_lukas_v2</code>.'
    ],
    eduGate: [
      '<strong>Prieš lygį:</strong> 3 privalomi uždaviniai (<code>requireGate(..., 3, "Pasirengimas lygiui")</code>).',
      '<strong>Po lygio / išėjus į meniu:</strong> 3 uždaviniai (Pergalės vartai / Pamoka po lygio).',
      '<strong>Kovų ir skrynių klausimai:</strong> vidinis <code>mathEngine.js</code> („Shuffle Bag“ – 28 tipai 1 kl. + 28 tipai 3 kl., nesikartoja kol neišnaudojami visi).'
    ],
    secrets: [
      '<strong>Slaptas bonus kambarys (18 % šansas kiekviename lygyje):</strong> įėjimas prieš pat boso areną vienu iš 3 būdų: <code>high_arch</code> (aukšta arka – reikia dvigubo šuolio), <code>hidden_wall_door</code> (paslėptos durys sienoje) arba <code>ancient_pipe</code>.',
      '<strong>3 Boso rinkiniai (4/4 dalys):</strong> 🛡️ Geležinio Karžygio (+1 ❤️, +1 ⚔️), 🔥 Ugnies Drakono (+2 ❤️, +2 ⚔️, ½ žalos šarvai), 🌌 Audros ir Galaktikos (+3 ❤️, +3 ⚔️, „Ekskaliburas“ 4 DMG).',
      '<strong>5 „Mados Sielos“ spalvų sinergijos:</strong> 🔥 Raudona (+1 ⚔️), ✨ Auksinė (+10 % 🪙), 🥷 Tamsi (greitas pasilenkimas), 🍃 Žalia (+1 ❤️), ❄️ Mėlyna (+1 🫧 apsauga).'
    ],
    tableTitle: '5 Pasauliai, mechanikos ir Bosai',
    tableHeaders: ['Pasaulis', 'Pavadinimas', 'Pagrindinė mechanika', 'Bosas', 'HP'],
    tableRows: [
      ['1', '🌲 Žaliasis Miškas', 'Batutai, svyruojantys kirviai, paslėpti kambariai', '🌳 Didžiulis Miško Medis', '20'],
      ['2', '💎 Kristalų Urvai', 'Greitai trupantys kristalai po kojomis, Šikšnosparniai', '🐉 Krištolinis Slibinas', '22'],
      ['3', '❄️ Ledo Karalystė', 'Slidžios ledo platformos, Sniego seniai, Pingvinai', '☃️ Sniego Karalius', '25'],
      ['4', '🌋 Lavos Ugnikalnis', 'Lavos duobės (-1 ❤️ ir atmetimas), Elementaliai', '👹 Ugnies Demonas', '28'],
      ['5', '🚀 Kosmoso Stotis', 'Maža gravitacija (1.5× šuolis), Ateiviai, UFO', '🛸 Ateivių Motininis Laivas', '30']
    ]
  },
  {
    id: 'lenktynes',
    title: 'Bulių Kautynių Lenktynės',
    icon: '🏎️',
    badge: 'Kovinės 2D Lenktynės • 50 lyg. garažas',
    summary: 'Lenktynės ir taranavimo arena su 3 biomų trasomis, 3 kėbulais, 7 stogo ginklais, 4 padangomis ir Mechaniko matematikos nuolaidomis.',
    controls: [
      '<strong>Kompiuteris:</strong> Vairavimas <code>↑↓←→</code> arba <code>WASD</code>, pagrindinis ginklas <code>Space</code>, antrinis super-ginklas <code>Shift/Enter</code>.',
      '<strong>Telefonas:</strong> Ekraninis valdymas ir ginklų mygtukai.',
      '<strong>Progresas saugomas:</strong> <code>lenktynes_save_linas</code> ir <code>lenktynes_save_lukas</code>.'
    ],
    eduGate: [
      '<strong>Prieš ir po lenktynių:</strong> po 3 privalomus uždavinius (<code>Pasirengimas lenktynėms</code> / <code>Lenktynių užbaigimas</code>).',
      '<strong>Remontas garaže:</strong> 3 uždaviniai (<code>Bolido remontas garaže</code>).',
      '<strong>Mechaniko iššūkis (<code>PitStopMath</code>):</strong> 5 tipų uždaviniai garaže, kurių metu 20 min. taimeris sustabdomas (<code>lenktynes_garage_math</code>).'
    ],
    secrets: [
      '<strong>−60 % Mechaniko iššūkio nuolaida:</strong> pirkdamas bet kurią dalį ar tobulinimą vaikas gali išspręsti 1 uždavinį ir sutaupyti net 60 % kainos!',
      '<strong>Pozicinės paslapčių dėžės:</strong> 1–2 vieta gauna 🛢️ tepalo balą arba 💣 miną, o 3+ vieta – Super Ginklus: 🎯 Raketą-Persekėtoją arba 🛡️ 5 s <strong>Tanko režimą</strong> (2× greitis + nepažeidžiamumas, toliau šaudant <code>Space</code>).',
      '<strong>Aukščiausias ginklų/dalių lygis – 50:</strong> Gladiatoriaus ratlankiai su ašmenimis pjauna priešininkus šonuose!'
    ],
    tableTitle: 'Trasos, Kėbulai ir Stogo Ginklai',
    tableHeaders: ['Kategorija', 'Elementai / Pavadinimai', 'Ypatumai / Kaina'],
    tableRows: [
      ['Trasos (3 + Random)', 'Miestas / Žiedas • Žiema / Zigzagas • Dykuma / Aštuoniukė', '0 🪙 / 2000 🪙 / 3000 🪙 (Dykumoje centrinis susikirtimas ir tramplinas)'],
      ['3 Kėbulai', 'Lengvasis Bagis • Sportinė Mašina • Šarvuotas Sunkvežimis', '85 HP off-road • 75 HP +18 % asfaltas • 220 HP ×3 taranavimo žala'],
      ['4 Bamperiai', 'Gamyklinis • Sniego Valytuvas • Plieniniai Spygliai • Traukinio Taranas', '0 / 550 / 950 / 1650 🪙 (didina smūgio žalą ir HP iki 50 lyg.)'],
      ['7 Stogo Ginklai', 'Kulkosvaidis • Šratinis • Liepsnasvaidis • Tepalas • Minos • Lazeris • Raketsvaidis', '500 – 1800 🪙 (Lazeris be skrydžio laiko, Raketsvaidis su AoE sprogimu)']
    ]
  },
  {
    id: 'logika',
    title: 'Proto Laboratorija',
    icon: '🧪',
    badge: '12 zonų • 240 lygių • 24 išradimai',
    summary: 'Inžinerinių ir dedukcinių galvosūkių laboratorija: po 10 lygių 1 klasei ir 3 klasei kiekvienoje iš 12 zonų.',
    controls: [
      '<strong>Valdymas:</strong> Pelė arba lietimas ekrane (priklausomai nuo zonos: kaiščių traukimas, dėžių stūmimas rodyklėmis/braukimu, veidrodžių sukimas, kodų blokeliai).',
      '<strong>Pagalba:</strong> Robotas-patarėjas (<code>hints.js</code>) paaiškina žingsnius.',
      '<strong>Progresas saugomas:</strong> <code>proto_lab_progress</code> (<code>grade1</code> ir <code>grade3</code>).'
    ],
    eduGate: [
      '<strong>Atrakinant naują lygį:</strong> 1 uždavinys (<code>requireGate(..., 1, "Lygio atrakinimas")</code>).',
      '<strong>Užbaigus / perkrovus lygį:</strong> 1 uždavinys (<code>Lygio užbaigimas</code>).',
      '<strong>Įėjus su skola:</strong> privaloma <code>enforcePendingDebt</code>.'
    ],
    secrets: [
      '<strong>24 Išradimų lentyna (<code>inventions.js</code>):</strong> kiekviena zona turi po 2 unikalius prizus!',
      '<strong>🥈 Sidabrinis išradimas:</strong> atsirakina išsprendus <strong>5 iš 10</strong> tos zonos lygių.',
      '<strong>🥇 Auksinis išradimas:</strong> atsirakina išsprendus visus <strong>10 iš 10</strong> zonos lygių.'
    ],
    tableTitle: '12 Logikos Zonų ir jų Išradimai',
    tableHeaders: ['Zona', 'Mechanika', '🥈 Sidabrinis (5/10)', '🥇 Auksinis (10/10)'],
    tableRows: [
      ['1. 🔩 Kaiščių bokštas', 'Fizikos ir gravito kaiščiai', '🧯 Hidro-sklendės valdiklis', '⛲ Slėgio fontanas'],
      ['2. 🤖 Robo sandėlis', 'Sokoban dėžės ir vienkrypčiai vartai', '🦾 Magnetinis stumtuvas', '🛸 Antigravitacinis krautuvas'],
      ['3. 🔦 Lazerių salė', 'Veidrodžiai ir spinduliai', '🪞 Krištolo prizmė', '🛡️ Lazerinis skydas'],
      ['4. 🚂 Grandinių dirbtuvės', 'Bėgiai ir elektros grandinės', '🔌 Turbo sujungiklis', '🚄 Hiper-ekspreso relė'],
      ['5. ⚖️ Kosminės svarstyklės', 'Svorių ir lygybių dedukcija', '🪨 Tikslumo etalonas', '🪐 Planetų svėriklis'],
      ['6. 🧩 IQ šifrų kompiuteris', 'Raštų matricos ir atminties šifras', '🔐 Šifrų dekoderis', '🧠 Kvantinis superkompiuteris'],
      ['7. 🧑‍💻 Algoritmų trasa', 'Programavimo blokeliai ir ciklai', '📟 Ciklų procesorius', '🛰️ Autonominis pilotas'],
      ['8. ⚙️ Krumpliaračių variklis', 'Kryptys, perdavimas ir diržai', '⛓️ Titaninis diržas', '♾️ Amžinasis variklis'],
      ['9. 🧊 Gravitacijos labirintas', 'Slydimas ledu ir portalai', '🧭 Ledo stabilizatorius', '🌀 Gravitacijos generatorius'],
      ['10. 🔢 Skaičių kryžiažodžiai', 'Kryžiažodžiai ir magiški trikampiai', '📐 Magiškasis trikampis', '🧮 Auksinis abakas'],
      ['11. 🌉 Energijos tiltai', 'Dedukciniai salų tinklai (Hashi)', '🗼 Plazmos pilonas', '🌌 Žvaigždžių tinklo šerdis'],
      ['12. 🧪 Kolbų laboratorija', 'Spalvų perpylimo uždaviniai', '🫧 Spalvų sklendė', '⚗️ Alchemiko kolba']
    ]
  },
  {
    id: 'gynyba',
    title: 'Bubių Tvirtovė',
    icon: '🏰',
    badge: 'Bokštelių Gynyba • 8 Zonos / 30 lygių',
    summary: 'Strateginė gynyba su 6 bokšteliais (12 Tier-4 evoliucijų), 12 priešų tipų, 8 Zonos Bosais + 30 lygio Dvigubu Bosu, Žvaigždučių medžiu ir Veterano režimu.',
    controls: [
      '<strong>Valdymas:</strong> Bokštelių statymas ant aikštelių, taikymo prioriteto pasirinkimas (🥇 Pirmas, 💪 Stipriausias, 🐢 Paskutinis, 🎯 Arčiausias), pardavimas su 75 % grąžinimu.',
      '<strong>Aktyvi kova:</strong> įjungtas <code>setActiveGameplay(true)</code> – pasibaigus 20 min. leidžiama užbaigti pradėtą bangą/kovą.',
      '<strong>Progresas saugomas:</strong> <code>gynyba_save_v1</code>.'
    ],
    eduGate: [
      '<strong>Prieš lygį ir po kovos:</strong> po 3 privalomus uždavinius.',
      '<strong>🧠 Išmanusis tobulinimas (<code>smart_upgrade</code>):</strong> bokštelio tobulinimas su nuolaida per neuždaromą užduotį (taimeris sustabdomas).'
    ],
    secrets: [
      '<strong>💀 Veterano režimas:</strong> atrakinamas perėjus lygį – tik <strong>10 širdelių</strong> (vietoje 20), priešai turi <strong>×1.35 HP</strong>.',
      '<strong>⭐ 7 Žvaigždučių technologijų medžio šakos:</strong> Saulės efektyvumas (+30 % aukso), Tvirtesni barakai (+65 % HP), Akustika (+35 % nuotolio), Dronų turbina (+50 % greičio), Avarinė baterija (iki 30 ❤️), Lazerio lęšiai (+30 % žalos), Sunkios šilauogės (+30 % sprogimo).',
      '<strong>Priešų imunitetai:</strong> 🪲 Šarvuotas Vabalas (70 % fizinių šarvų → Lazeris/Garsas), 🪞 Veidrodinis Kristalas (80 % energijos atsparumas → Katapulta/Barakai/Dronai), 👤 Miško Šešėlis Camo (tik Dronų radaras), 🪨 7 zonos bosas Klinčių Kolosas keičia fizinį/veidrodinį skydą kas 8 sek.!',
      '<strong>30 lygio Dvigubas Bosas:</strong> 🦾 Geležinis Mega-Titanas + 👁️ Šešėlių Architektas (tampa Camo ir užtildo bokštus).'
    ],
    tableTitle: '6 Bokšteliai, 12 Evoliucijų ir Zonos Bosai',
    tableHeaders: ['Bokštelis (Kaina)', 'Tipas • Oras / Camo', 'Tier-4 Evoliucijos', 'Zonos Bosų santrauka'],
    tableRows: [
      ['☀️ Saulės Lazeris (75)', 'Energija (2.5×) • ✈️ / ❌', '🔥 Plazmos Degiklis • 🌈 Prizmės Švyturys', 'Z1 (3): 🐌 Šliužų Karalius • Z2 (6): ⛏️ Geležinis Kurmis'],
      ['🎵 Garso Bokštas (90)', 'Garsas (+15 % aura) • ✈️ / ❌', '🎶 Choro Harmonija • 🔊 Boso Smūgis', 'Z3 (9): 🌑 Šešėlių Valdovas (Camo) • Z4 (12): 🎺 Klaidingų Natų Baubas'],
      ['🛸 Dronų Angaras (95)', 'Fizinė • ✈️ / 👁️ Camo', '📡 Žvalgas-Skeneris • 🚀 Raketinis Dronas', 'Z5 (15): 🤖 Kibernetinis Mega-Bosukas • Z6 (20): 🌿 Pelkių Valdovas (Camo)'],
      ['🤖 Vejapjovių Barakai (100)', 'Fizinė (žemė) • ❌ / ❌', '🛡️ Šarvuoti Sargai • ⚡ Elektros Pjovėjai', 'Z7 (25): 🪨 Klinčių Kolosas (keičia skydus kas 8s)'],
      ['🫐 Šilauogių Katapulta (105)', 'Fizinė (AoE + lėtina) • ❌ / ❌', '❄️ Arktinė Patranka • 🫐 Dviguba Svaidyklė', 'Z8 (30): 🦾 Mega-Titanas + 👁️ Šešėlių Architektas'],
      ['🔋 Saulės Stotis (85)', 'Auksas +12 % nuotolio • ✈️ / ❌', '🏭 10 kW Elektrinė • 🌩️ Super-Akumuliatorius', '—']
    ]
  },
  {
    id: 'pinbolas',
    title: 'Antigravitacijos Pinbolas',
    icon: '⚡',
    badge: '2D Arkada (Stern stilius) • 12× Fizika',
    summary: 'Itin aštrus top-down 2D arkadinis pinbolas („Stern / Demon’s Tilt“ stilius su 60 FPS viewport blit ir 32×32 LED švytėjimo sprite’ais be shadowBlur, optimizuotais playfield_*.webp ir secret_*.webp fonais, skaidriomis akrilo rampomis, Jewel įdėklais ir sandaria 12× sub-step + swept CCD fizika) su 3 stalais (880×1650, 800×1880, 920×1780), Turbo Plazmos greitintuvu (boostPads) Kosminėje Stotyje, 3 smūgių slingshot kilpos apsauga, 3 judančiais žaislais, Warp Ring greitintuvu, 4 misijomis + Wizard Mode ir 6 slaptais kambariais su sandariu centriniu dugno batutu (bounceFloor, x: 245–555) bei mentelėmis.',
    controls: [
      '<strong>Kompiuteris ir Telefonas:</strong> Kairės mentelės <code>←/A</code>, dešinės mentelės <code>→/D</code>, paleidiklis <code>Space/↓</code>, Nudge <code>↑/Shift</code>.',
      '<strong>Kompaktiškas žaidimo ekranas:</strong> <code>100dvh</code> su maksimaliu vertikaliu stalo aukščiu kompiuteryje ir plona 40 px viršutine juosta bei 52 px DMD telefonuose.',
      '<strong>Progresas saugomas:</strong> <code>pinbolas_save_v1</code> (TOP 5 rekordai, misijos, <code>0/2–2/2</code> slapti kambariai, apvalkalai; senas <code>cybercity</code> progresas automatiškai migruojamas į <code>volcano</code>).'
    ],
    eduGate: [
      '<strong>Paleidžiant stalą:</strong> 3 uždaviniai (<code>Pinbolo paleidimas</code>).',
      '<strong>Pasibaigus 3 kamuoliukams / išėjus po 1 šūvio:</strong> 3 uždaviniai (<code>Rezultato įrašymas</code>).',
      '<strong>⚡ Galių Viktorina (<code>power-quiz.js</code>):</strong> iškart sustabdo 20 min. taimerį (<code>pinball_quiz</code>); 4/5 → Tier-1 galia, 8/10 → 🌈 Vaivorykštės Super-Multiball (3 kamuoliukai, ×3 taškai).'
    ],
    secrets: [
      '<strong>3 Gyvi stalo žaislai (3× smūgiai → 2-asis slaptas kambarys):</strong> 🛸 Skraidanti NSO lėkštė (+600, numeta 3 žvaigždes), 🚂 Garvežys su 2 vagonėliais (+550, dūmai + švilpukas), 🏴‍☠️ Piratų laivas lagūnoje (+600, apsisuka + patranka).',
      '<strong>Mechanikos, Daugikliai & Galios:</strong> 🌀 Warp Ring, 🛡️ Center Post, 🔔 Captive Ball, 💰 Judanti Skrynia (+350), 🔒 3× Ball Lock, 🌋 Lavos katapultos; daugiklis <code>×1–×5</code> (max <code>×10</code>, praradus kamuoliuką grįžta į <code>×1</code>), <code>MAX_ACTIVE_BALLS=3</code>, <code>12 s</code> Multiball ir <code>0.35 s</code> smūgių cooldown; Boso Multiball tik 4-ojoje misijoje.',
      '<strong>4 Atrakinami apvalkalai:</strong> ⚪ Chromas (0), 🟡 Auksas (60 000), 💎 Kosminis Krištolas (180 000), 🟣 Neoninis Plienas (350 000 sukauptų taškų).'
    ],
    tableTitle: '3 Skirtingų Išmatavimų Staliukai (0 / 100k / 250k tšk.) ir 6 Slapti Kambariai',
    tableHeaders: ['Stalas ir Dydis', 'Unikalūs elementai ir judantis žaislas', 'Stalo Bosas', '2 Slapti kambariai (Misijų / Žaislo 3×)'],
    tableRows: [
      ['1. Kosminė Stotis (0 tšk.)<br><strong>880×1650 • 2 aukštai</strong>', 'Išorinė 180° Orbita su 2 suktukais, 3 „Jet“ bamperių lizdas dešinėje viršuje, kairysis Boss Doko skydų bankas, V-formos X-Hyper rampos, dešinė D3 mentelė → 3× Lock + 3 bankai, 🌀 Warp Ring, 🛸 NSO lėkštė (3× → Asteroidai)', 'Plazmos Reaktorius kairėje (245,265) (6 smūgiai)', '1) ⚡ Zero-G Reaktorius (+5k)<br>2) ☄️ Asteroidų Šaudykla (3× NSO, +6k už bangą)'],
      ['2. Bubių Dirbtuvės (100 000 tšk.)<br><strong>800×1880 • 3 aukštų bokštas</strong>', 'B-U-B-I-A-I juostos, 2 viršutinės mentelės, kairysis Kickback + Center Post (15 s), Įkalintas kamuoliukas, Žalvario Krumpliaratis + 5 Teslos penkiakampis, greitasis suktukas ir 2 taikinių bankai, 🚂 Garvežys (3× → Tunelis)', 'Geležinis Golemas (372,325) (pro besisukantį skydą)', '1) ⚙️ Krumpliaračių Seifas (2 kamuoliukai, +5k)<br>2) 🚂 Garvežio Tunelis (3× Garvežys, vagonai +600×, Auksinis +3k)'],
      ['3. Ugnikalnio Sala (250 000 tšk.)<br><strong>920×1780 • Asimetrinis Krateris</strong>', 'Kairysis 3 Tiki bamperių lizdas + spiralės suktukas + vienintelė viršutinė kairioji snaiperio mentelė, sustiprintos apatinės mentelės į 2 rampas (2/4), įrėminta Lagūna su 4 Tiki kaukėmis, 2 Tiki uolų atmuštuvai + 2 Lavos katapultos, 🏴‍☠️ Piratų laivas (3× → Kasykla), Judanti Skrynia', 'Ugnikalnio Krateris dešinėje (615,270) (6 smūgiai → Išsiveržimo 3× Multiball)', '1) 🐚 Koralų Urvas (×5 perlai, +5k)<br>2) ⛏️ Lavos Kasyklos Vagonėliai (3× Piratų laivas, tiltas + magmos burbulai)']
    ]
  }
];

const CATEGORY_DESCRIPTIONS = {
  linas: {
    clock: 'Analoginis ciferblatas: pilnos valandos ir pusvalandžiai (SVG).',
    money: 'Eurai, monetos ir grąža perkant prekes iki 20 € (SVG).',
    inequality: 'Krokodilo ženklai <, >, = lyginant skaičius ir paprastus veiksmus.',
    missing: 'Nežinomas dėmuo arba atėminys lygtyse iki 20.',
    sequence: 'Didėjančios ir mažėjančios skaičių sekos kas 1, 2 ar 3.',
    geometry: 'Trikampis, kvadratas, stačiakampis, skritulys, kampų skaičiavimas (SVG).',
    double_half_scale: 'Dvigubai daugiau / pusė skaičiaus ir svarstyklių pusiausvyra (SVG).',
    word_problem: '1 veiksmo tekstiniai uždaviniai (obuoliai, paukščiai, balionai).',
    calendar: 'Savaitės dienos, mėnesių tvarka, metų laikai.',
    verbal_logic: 'Kas netinka eilėje, priešingi žodžiai (antonimai), logika.',
    nature: 'Lietuvos gyvūnai, paukščiai, medžiai ir metų laikų požymiai.',
    safety: 'Šviesoforo spalvos, saugus elgesys gatvėje ir namuose.',
    music_english: 'Anglų k. pagrindai (spalvos, gyvūnai, skaičiai) ir muzikos instrumentai.'
  },
  lukas: {
    clock_time: 'Tikslios minutės, 24 val. formatas (popietė) ir laiko trukmė (SVG).',
    units: 'Ilgio, masės ir tūrio matavimo vienetų vertimas (mm, cm, dm, m, kg, l).',
    perimeter_area: 'Stačiakampio ir kvadrato perimetras P bei plotas S (SVG).',
    fractions: 'Trupmenos skritulyje (pvz., 3/4) ir dalies radimas iš skaičiaus (SVG).',
    order_of_ops: 'Veiksmų tvarka (×, ÷ prieš +, −) ir skliausteliai.',
    division_remainder: 'Dalyba su liekana ir dalumo požymiai.',
    sequences_equations: 'Sudėtingesnės sekos ir lygtys su nežinomu dauginamuoju/dalikliu.',
    word_problem_2step: 'Dviejų veiksmų tekstiniai uždaviniai.',
    compass: 'Kompaso kryptys (Š, R, P, V, ŠR, PV) ir pasisukimai 90°/180° (SVG).',
    deduction_analogies: 'Žodžių analogijos (Žiema : šalta = vasara : ?) ir dedukcija.',
    geography_nature: 'Lietuvos upės, miestai, žemynai ir gamtos dėsniai.',
    music_english_3: 'Angliškos frazės, natos ir instrumentų šeimos.',
    digital_safety: 'Slaptažodžių sauga, elgesys internete ir sveika gyvensena.'
  }
};

const RESTORE_CHECKLIST_ITEMS = [
  'Nuklonuota arba nukopijuota repozitorija (git clone https://github.com/Lisauskai/zaidimai.git)',
  'Patikrintas šakninis CNAME failas (turi būti įrašyta bosas.eu)',
  'GitHub Settings → Pages nustatyta main / (root) ir pažymėta Enforce HTTPS',
  'Cloudflare DNS suvesti 4 GitHub Pages A įrašai (@) ir www CNAME į lisauskai.github.io',
  'Cloudflare SSL/TLS nustatyta Full arba Full (strict)',
  'Patikrinta, kad lokalus AGENTS.md lieka .gitignore sąraše (git check-ignore -v AGENTS.md)'
];

// ==================== 3. BŪSENA IR PAGALBINIAI ====================
const state = {
  activeTab: 'games',
  activeGameId: 'math-rpg',
  statsProfile: 'linas',
  mistakesSubject: 'all',
  mistakesGame: 'all',
  quizProfile: 'linas',
  quizGrade: 1,
  quizSubject: 'all',
  quizCategory: 'all',
  quizTableSubject: 'all',
  quizFormat: 'all',
  activeDoc: 'manual',
  docsCache: {},
  checklistDone: new Set(),
  blueprintsFilter: 'all',
  blueprintsOverlay: true,
  blueprintsCleanFrame: false
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function readJsonSafe(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function showBanner(el, msg, isError = false) {
  if (!el) return;
  if (!msg) {
    el.classList.add('hidden');
    el.textContent = '';
    return;
  }
  el.textContent = msg;
  el.className = `status-banner ${isError ? 'is-error' : 'is-success'}`;
}

// ==================== 4. AUTH UI LOGIKA ====================
const authScreen = document.getElementById('auth-screen');
const dashboardShell = document.getElementById('dashboard-shell');
const authModeBadge = document.getElementById('auth-mode-badge');
const authTitle = document.getElementById('auth-title');
const authSubtitle = document.getElementById('auth-subtitle');
const setupForm = document.getElementById('setup-form');
const loginForm = document.getElementById('login-form');
const authMessage = document.getElementById('auth-message');

function renderAuthScreen() {
  const existing = readAdminAuthRecord();
  showBanner(authMessage, '');

  if (!existing) {
    authModeBadge.textContent = '✨ Pirmas paleidimas šiame įrenginyje';
    authTitle.textContent = 'Pirmas prisijungimas – susikurk slaptažodį';
    authSubtitle.textContent =
      'Įveskite vartotoją „tomas“ ir susigalvokite slaptažodį (min. 4 simboliai).';
    setupForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
    document.getElementById('setup-password').value = '';
    document.getElementById('setup-password-repeat').value = '';
  } else {
    authModeBadge.textContent = '🔐 Tėčio zona';
    authTitle.textContent = 'Administratoriaus prisijungimas';
    authSubtitle.textContent = 'Įveskite vartotojo vardą „tomas“ ir savo slaptažodį.';
    setupForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
    document.getElementById('login-password').value = '';
  }
}

function openDashboard() {
  authScreen.classList.add('hidden');
  dashboardShell.classList.remove('hidden');
  initDashboardViews();
}

function lockToAuthScreen() {
  setActiveSession(false);
  dashboardShell.classList.add('hidden');
  authScreen.classList.remove('hidden');
  renderAuthScreen();
}

setupForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const user = document.getElementById('setup-username').value.trim().toLowerCase();
  const pwd = document.getElementById('setup-password').value;
  const pwd2 = document.getElementById('setup-password-repeat').value;

  if (user !== ADMIN_USERNAME) {
    showBanner(authMessage, 'Leidžiamas tik vartotojo vardas „tomas“.', true);
    return;
  }
  if (pwd.length < 4) {
    showBanner(authMessage, 'Slaptažodis turi būti bent 4 simbolių ilgio.', true);
    return;
  }
  if (pwd !== pwd2) {
    showBanner(authMessage, 'Slaptažodžiai nesutampa.', true);
    return;
  }

  const salt = generateSaltHex(16);
  const hash = await hashPasswordWithSalt(salt, pwd);
  const now = new Date().toISOString();
  writeAdminAuthRecord({
    username: ADMIN_USERNAME,
    salt,
    hash,
    createdAt: now,
    updatedAt: now
  });
  setActiveSession(true);
  openDashboard();
});

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const record = readAdminAuthRecord();
  if (!record) {
    renderAuthScreen();
    return;
  }
  const user = document.getElementById('login-username').value.trim().toLowerCase();
  const pwd = document.getElementById('login-password').value;

  if (user !== ADMIN_USERNAME) {
    showBanner(authMessage, 'Neteisingas vartotojo vardas.', true);
    return;
  }
  const candidateHash = await hashPasswordWithSalt(record.salt, pwd);
  if (candidateHash !== record.hash) {
    showBanner(authMessage, 'Neteisingas slaptažodis.', true);
    return;
  }

  setActiveSession(true);
  openDashboard();
});

document.getElementById('btn-logout').addEventListener('click', lockToAuthScreen);

// Slaptažodžio keitimo modalas
const pwdModal = document.getElementById('password-modal');
const pwdModalMsg = document.getElementById('pwd-modal-message');
const changePwdForm = document.getElementById('change-password-form');

function closePwdModal() {
  pwdModal.classList.add('hidden');
  changePwdForm.reset();
  showBanner(pwdModalMsg, '');
}

document.getElementById('btn-change-password').addEventListener('click', () => {
  showBanner(pwdModalMsg, '');
  changePwdForm.reset();
  pwdModal.classList.remove('hidden');
});
document.getElementById('btn-close-pwd-modal').addEventListener('click', closePwdModal);
document.getElementById('btn-cancel-pwd-modal').addEventListener('click', closePwdModal);

changePwdForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const record = readAdminAuthRecord();
  if (!record) return;

  const cur = document.getElementById('pwd-current').value;
  const nw = document.getElementById('pwd-new').value;
  const rp = document.getElementById('pwd-repeat').value;

  const curHash = await hashPasswordWithSalt(record.salt, cur);
  if (curHash !== record.hash) {
    showBanner(pwdModalMsg, 'Dabartinis slaptažodis neteisingas.', true);
    return;
  }
  if (nw.length < 4) {
    showBanner(pwdModalMsg, 'Naujas slaptažodis turi būti bent 4 simbolių ilgio.', true);
    return;
  }
  if (nw !== rp) {
    showBanner(pwdModalMsg, 'Nauji slaptažodžiai nesutampa.', true);
    return;
  }

  const newSalt = generateSaltHex(16);
  const newHash = await hashPasswordWithSalt(newSalt, nw);
  writeAdminAuthRecord({
    username: ADMIN_USERNAME,
    salt: newSalt,
    hash: newHash,
    createdAt: record.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });
  showBanner(pwdModalMsg, 'Slaptažodis sėkmingai atnaujintas!', false);
  setTimeout(closePwdModal, 900);
});

// ==================== 5. PENKIOS SKILTYS ====================
function switchTab(tabId) {
  state.activeTab = tabId;
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    const active = btn.dataset.tab === tabId;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.classList.toggle('hidden', panel.id !== `panel-${tabId}`);
  });

  if (tabId === 'stats') renderStatsTab();
  if (tabId === 'device') renderDeviceTab();
  if (tabId === 'blueprints') ensureBlueprintsLoaded();
  if (tabId === 'docs') ensureDocsLoaded();
  if (tabId === 'restore') ensureRestoreLoaded();
}

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

// ==================== SKILTIS 1: ŽAIDIMŲ ŽINYNAS ====================
function renderGamesSubnav() {
  const wrap = document.getElementById('games-subnav');
  wrap.innerHTML = GAMES_CATALOG.map(
    (g) => `
      <button type="button" class="game-pill ${g.id === state.activeGameId ? 'is-active' : ''}" data-game-id="${escapeHtml(g.id)}">
        <span>${g.icon}</span>
        <span>${escapeHtml(g.title)}</span>
      </button>
    `
  ).join('');

  wrap.querySelectorAll('.game-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeGameId = btn.dataset.gameId;
      renderGamesSubnav();
      renderSelectedGame();
    });
  });
}

function renderSelectedGame() {
  const g = GAMES_CATALOG.find((x) => x.id === state.activeGameId) || GAMES_CATALOG[0];
  const container = document.getElementById('game-detail-view');

  container.innerHTML = `
    <div class="glass-card game-hero">
      <div class="game-hero-title">
        <span class="game-hero-icon">${g.icon}</span>
        <div>
          <h3>${escapeHtml(g.title)}</h3>
          <p>${escapeHtml(g.summary)}</p>
        </div>
      </div>
      <div class="meta-badges">
        <span class="badge-pill is-cyan">${escapeHtml(g.badge)}</span>
        <a href="../games/${escapeHtml(g.id)}/index.html" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-cyan-soft">
          ↗️ Atidaryti žaidimą
        </a>
      </div>
    </div>

    <div class="game-grid-2">
      <div class="glass-card info-card">
        <h4>🕹️ Valdymas ir saugojimas</h4>
        <ul class="info-list">${g.controls.map((item) => `<li>${item}</li>`).join('')}</ul>
      </div>
      <div class="glass-card info-card">
        <h4>🎓 Edukaciniai vartai ir taimeris</h4>
        <ul class="info-list">${g.eduGate.map((item) => `<li>${item}</li>`).join('')}</ul>
      </div>
    </div>

    <div class="glass-card info-card">
      <h4>🗝️ Paslaptys, prizai ir paslėptos mechanikos</h4>
      <ul class="info-list">${g.secrets.map((item) => `<li>${item}</li>`).join('')}</ul>
    </div>

    <div class="glass-card info-card">
      <h4>📊 ${escapeHtml(g.tableTitle)}</h4>
      <div class="table-scroll">
        <table class="admin-table">
          <thead>
            <tr>${g.tableHeaders.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${g.tableRows
              .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`)
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// ==================== SKILTIS 2: STATISTIKA IR KLAIDOS ====================
const SUBJECT_UI = Object.freeze({
  math: { icon: '📐', label: 'Matematika' },
  economics: { icon: '💰', label: 'Ekonomika ir finansai' },
  lithuanian: { icon: '✍️', label: 'Lietuvių kalba' },
  science: { icon: '🌿', label: 'Gamta ir mokslas' },
  logic: { icon: '🧩', label: 'Logika' }
});

const GAME_LABELS = Object.freeze({
  'math-rpg': '⚔️ Skaičių Karalystė',
  lenktynes: '🏎️ Bulių Lenktynės',
  logika: '🧪 Proto Laboratorija',
  gynyba: '🏰 Bubių Tvirtovė',
  pinbolas: '⚡ Pinbolas',
  portal: '🌐 Portalas',
  admin: '🛡️ Admin'
});

function accuracyTone(pct) {
  if (pct >= 80) return 'is-good';
  if (pct >= 60) return 'is-warn';
  return 'is-bad';
}

function getLocalDateKeyOffset(daysAgo = 0) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function renderStatsTab() {
  const profile = state.statsProfile;
  const stats = getStats(profile);
  const overallPct = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : null;

  const todayKey = getLocalDateKeyOffset(0);
  const todayCount = Number(stats.daily?.[todayKey]?.total || 0);
  let last7Count = 0;
  for (let i = 0; i < 7; i += 1) {
    const k = getLocalDateKeyOffset(i);
    last7Count += Number(stats.daily?.[k]?.total || 0);
  }

  // 1. KPI kortelės
  document.getElementById('stats-kpi-grid').innerHTML = `
    <div class="glass-card kpi-card">
      <div class="kpi-label">Iš viso uždavinių</div>
      <div class="kpi-value">${stats.total}</div>
      <div class="kpi-sub">✅ Teisingai: ${stats.correct} • ❌ Klaidos: ${stats.wrong}</div>
    </div>
    <div class="glass-card kpi-card">
      <div class="kpi-label">Bendras tikslumas</div>
      <div class="kpi-value ${overallPct !== null ? accuracyTone(overallPct) : ''}">
        ${overallPct !== null ? `${overallPct} %` : '—'}
      </div>
      <div class="kpi-sub">Žalia ≥80 %, geltona 60–79 %, raudona &lt;60 %</div>
    </div>
    <div class="glass-card kpi-card">
      <div class="kpi-label">Ilgiausia serija</div>
      <div class="kpi-value is-good">🔥 ${stats.bestStreak}</div>
      <div class="kpi-sub">Dabartinė serija: ${stats.currentStreak} iš eilės</div>
    </div>
    <div class="glass-card kpi-card">
      <div class="kpi-label">Šiandien / 7 dienos</div>
      <div class="kpi-value">${todayCount} / ${last7Count}</div>
      <div class="kpi-sub">Šiandien (${todayKey}) / per savaitę</div>
    </div>
  `;

  // 2. Tikslumo juostos pagal dalykus
  document.getElementById('stats-subject-bars').innerHTML = Object.entries(SUBJECT_UI)
    .map(([subKey, meta]) => {
      const s = stats.bySubject?.[subKey] || { total: 0, correct: 0, wrong: 0 };
      const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : null;
      const tone = pct !== null ? accuracyTone(pct) : 'is-empty';
      return `
        <div class="subject-bar-row">
          <div class="subject-bar-head">
            <span>${meta.icon} ${escapeHtml(meta.label)}</span>
            <span>
              ${pct !== null ? `<strong>${pct} %</strong> (${s.correct}/${s.total})` : '<span class="muted-note">Dar nėra duomenų</span>'}
            </span>
          </div>
          <div class="subject-bar-track">
            <div class="subject-bar-fill ${tone}" style="width: ${pct !== null ? pct : 0}%"></div>
          </div>
        </div>
      `;
    })
    .join('');

  // 3. Top 5 silpniausios temos
  const weakest = getWeakestTopics(profile, 5);
  const weakEl = document.getElementById('stats-weak-topics');
  if (weakest.length === 0) {
    weakEl.innerHTML = '<p class="muted-note">Kol kas nėra užfiksuotų klaidų – puiku! 🎉</p>';
  } else {
    weakEl.innerHTML = weakest
      .map((item) => {
        const pct = Math.round((item.correct / item.total) * 100);
        const subMeta = SUBJECT_UI[item.subject] || { icon: '📘', label: item.subject };
        return `
          <div class="weak-topic-row">
            <div>
              <strong>${subMeta.icon} ${escapeHtml(item.topicLabel)}</strong>
              <div class="muted-note">Teisingai: ${item.correct}/${item.total} • Klaidų: ${item.wrong}</div>
            </div>
            <span class="badge-pill ${pct < 60 ? 'is-amber' : 'is-violet'}">${pct} % tikslumas</span>
          </div>
        `;
      })
      .join('');
  }

  // 4. Klaidų žurnalas su filtrais
  const subFilter = state.mistakesSubject;
  const gameFilter = state.mistakesGame;
  const filteredMistakes = (stats.recentMistakes || []).filter((m) => {
    if (subFilter !== 'all' && m.subject !== subFilter) return false;
    if (gameFilter !== 'all' && m.gameId !== gameFilter) return false;
    return true;
  });

  const listEl = document.getElementById('stats-mistakes-list');
  if (filteredMistakes.length === 0) {
    listEl.innerHTML = '<p class="muted-note">Pagal pasirinktus filtrus klaidų nerasta.</p>';
    return;
  }

  listEl.innerHTML = filteredMistakes
    .map((m) => {
      const dt = m.ts ? new Date(m.ts).toLocaleString('lt-LT') : '';
      const subMeta = SUBJECT_UI[m.subject] || { icon: '📘', label: m.subject };
      const gameName = GAME_LABELS[m.gameId] || m.gameId;
      return `
        <article class="mistake-card">
          <div class="mistake-meta">
            <span class="badge-pill is-cyan">${escapeHtml(dt)}</span>
            <span class="badge-pill is-violet">${escapeHtml(gameName)}</span>
            <span class="badge-pill is-amber">${m.grade} kl. • ${subMeta.icon} ${escapeHtml(m.topicLabel)}</span>
          </div>
          <div class="mistake-prompt">${escapeHtml(m.prompt)}</div>
          <div class="mistake-answers">
            <span class="ans-pill is-wrong">❌ Vaiko atsakymas: ${escapeHtml(m.userAnswer || '—')}</span>
            <span class="ans-pill is-correct">✅ Teisingas atsakymas: ${escapeHtml(m.correctAnswer)}</span>
          </div>
          ${m.explanation ? `<div class="quiz-explanation">💡 ${escapeHtml(m.explanation)}</div>` : ''}
        </article>
      `;
    })
    .join('');
}

function initStatsTab() {
  document.querySelectorAll('#stats-profile-switch .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.statsProfile = btn.dataset.profile;
      document.querySelectorAll('#stats-profile-switch .seg-btn').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      renderStatsTab();
    });
  });

  document.getElementById('mistakes-subject-filter').addEventListener('change', (e) => {
    state.mistakesSubject = e.target.value;
    renderStatsTab();
  });

  document.getElementById('mistakes-game-filter').addEventListener('change', (e) => {
    state.mistakesGame = e.target.value;
    renderStatsTab();
  });

  document.getElementById('btn-refresh-stats').addEventListener('click', renderStatsTab);

  document.getElementById('btn-clear-stats').addEventListener('click', () => {
    const label = state.statsProfile === 'linas' ? 'Linas' : 'Lukas';
    if (window.confirm(`Ar tikrai išvalyti visą „${label}“ mokymosi statistiką ir klaidų žurnalą šiame įrenginyje?`)) {
      clearStats(state.statsProfile);
      renderStatsTab();
    }
  });
}

// ==================== SKILTIS 3: KLAUSIMŲ STUDIJA IR EDU-BANK (1–4 KL.) ====================
const GRADE_TITLES = Object.freeze({
  1: '1 klasė — 2 veiksmų aritmetika per 10, ekonomika ir lietuvių k.',
  2: '2 klasė — veiksmai iki 100, pradinė daugyba ir lietuvių k.',
  3: '3 klasė — veiksmų tvarka, lygtys, geometrija (SVG) ir pasaulio pažinimas',
  4: '4 klasė — veiksmai iki 10 000, trupmenos, procentai ir gamtos mokslai'
});

function syncQuizProfileControls() {
  const cfg = getEduConfig(state.quizProfile);
  const memCount = getEduHistoryCount(state.quizProfile);

  document.querySelectorAll('#quiz-profile-switch .seg-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.profile === state.quizProfile);
  });
  document.querySelectorAll('#quiz-difficulty-switch .seg-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.diff === cfg.difficulty);
  });
  document.querySelectorAll('#quiz-grade-switch .seg-btn').forEach((btn) => {
    btn.classList.toggle('is-active', Number(btn.dataset.grade) === state.quizGrade);
  });

  const memPill = document.getElementById('quiz-memory-pill');
  if (memPill) {
    memPill.textContent = `Atmintis (${PROFILES[state.quizProfile]?.label || state.quizProfile}): ${memCount} / ${MAX_HISTORY_SIZE} kl.`;
  }
}

function populateCategoryDropdown() {
  const selectEl = document.getElementById('quiz-category-select');
  if (!selectEl) return;

  const summary = getCategorySummary(state.quizGrade, state.quizProfile);
  const prevVal = state.quizCategory;
  selectEl.innerHTML = `<option value="all">Visos įjungtos kategorijos (be dubliavimosi rinkinyje)</option>`;

  for (const cat of summary) {
    const opt = document.createElement('option');
    opt.value = cat.id;
    const subMeta = SUBJECT_UI[cat.subject] || { icon: '📘', label: cat.subject };
    opt.textContent = `${subMeta.icon} ${cat.label} (${cat.approxLabel})`;
    selectEl.appendChild(opt);
  }

  const hasPrev = prevVal === 'all' || summary.some((c) => c.id === prevVal);
  state.quizCategory = hasPrev ? prevVal : 'all';
  selectEl.value = state.quizCategory;
}

function renderCoverageTable() {
  syncQuizProfileControls();
  populateCategoryDropdown();

  const summary = getCategorySummary(state.quizGrade, state.quizProfile);
  const enabledCount = summary.filter((c) => c.enabled).length;
  const title = GRADE_TITLES[state.quizGrade] || GRADE_TITLES[1];

  const subjectCounts = {};
  summary.forEach((c) => {
    subjectCounts[c.subject] = (subjectCounts[c.subject] || 0) + 1;
  });

  if (state.quizTableSubject !== 'all' && !subjectCounts[state.quizTableSubject]) {
    state.quizTableSubject = 'all';
  }

  const filterPills = [
    `<button type="button" class="table-filter-pill ${state.quizTableSubject === 'all' ? 'is-active' : ''}" data-table-sub="all">Visos (${summary.length})</button>`,
    ...Object.entries(SUBJECT_UI)
      .filter(([subId]) => subjectCounts[subId])
      .map(([subId, meta]) => {
        const active = state.quizTableSubject === subId ? 'is-active' : '';
        return `<button type="button" class="table-filter-pill ${active}" data-table-sub="${escapeHtml(subId)}">${meta.icon} ${escapeHtml(meta.label)} (${subjectCounts[subId]})</button>`;
      })
  ].join('');

  const visibleRows =
    state.quizTableSubject === 'all'
      ? summary
      : summary.filter((c) => c.subject === state.quizTableSubject);

  const rowsHtml = visibleRows
    .map((cat) => {
      const subMeta = SUBJECT_UI[cat.subject] || { icon: '📘', label: cat.subject };
      const typeBadge =
        cat.kind === 'procedural'
          ? `<span class="cat-type-badge is-proc">⚙️ ${escapeHtml(cat.approxLabel)}</span>`
          : `<span class="cat-type-badge is-bank">📚 ${escapeHtml(cat.approxLabel)}</span>`;
      const rowCls = cat.enabled ? '' : 'class="cat-disabled-row"';

      return `
        <tr ${rowCls}>
          <td>
            <strong>${escapeHtml(cat.label)}</strong>
            <div class="muted-note">${escapeHtml(cat.desc)}</div>
          </td>
          <td>${subMeta.icon} ${escapeHtml(subMeta.label)}</td>
          <td>${typeBadge}</td>
          <td>
            <label class="cat-toggle">
              <input type="checkbox" data-cat-toggle="${escapeHtml(cat.id)}" ${cat.enabled ? 'checked' : ''} />
              <span>${cat.enabled ? 'Įjungta' : 'Išjungta'}</span>
            </label>
          </td>
          <td>
            <button type="button" class="btn btn-outline btn-xs" data-cat-sample="${escapeHtml(cat.id)}">
              🔍 Rodyti 5 pavyzdžius
            </button>
          </td>
        </tr>
      `;
    })
    .join('');

  const tableHost = document.getElementById('quiz-coverage-table');
  tableHost.innerHTML = `
    <div class="coverage-head">
      <div>
        <h3>${escapeHtml(title)}</h3>
        <span class="muted-note">Kiekviename 3/5/8/10 kl. rinkinyje kategorijos nesikartoja, o paskutiniai ${MAX_HISTORY_SIZE} klausimų praleidžiami (${PROFILES[state.quizProfile]?.label || state.quizProfile}).</span>
      </div>
      <div class="meta-badges">
        <span class="badge-pill is-cyan">Įjungta temų: ${enabledCount} / ${summary.length}</span>
        <span class="badge-pill is-emerald">Nulinis dubliavimasis</span>
      </div>
    </div>
    <div class="table-subject-filter">${filterPills}</div>
    <div class="table-scroll">
      <table class="admin-table is-compact">
        <thead>
          <tr>
            <th>Kategorija ir temos aprašymas</th>
            <th>Dalykas</th>
            <th>Tipas ir įvairovė</th>
            <th>Būsena (${escapeHtml(PROFILES[state.quizProfile]?.label || state.quizProfile)})</th>
            <th>Greita patikra</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
  `;

  tableHost.querySelectorAll('[data-table-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.quizTableSubject = btn.dataset.tableSub || 'all';
      renderCoverageTable();
    });
  });

  tableHost.querySelectorAll('[data-cat-toggle]').forEach((cb) => {
    cb.addEventListener('change', () => {
      const catId = cb.dataset.catToggle;
      toggleCategoryDisabled(state.quizProfile, catId, !cb.checked);
      renderCoverageTable();
    });
  });

  tableHost.querySelectorAll('[data-cat-sample]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const catId = btn.dataset.catSample;
      state.quizCategory = catId;
      const catSel = document.getElementById('quiz-category-select');
      if (catSel) catSel.value = catId;
      generateAndRenderEduBankSamples(5, catId, true);
    });
  });
}

function renderPreviewTaskCards(tasks, metaText, isPowerQuiz = false) {
  const metaEl = document.getElementById('quiz-preview-meta');
  const grid = document.getElementById('quiz-preview-grid');

  metaEl.textContent = metaText;
  metaEl.classList.remove('hidden');
  grid.innerHTML = '';

  tasks.forEach((task, idx) => {
    const card = document.createElement('article');
    card.className = 'glass-card quiz-card';

    const subMeta = SUBJECT_UI[task.subject] || { icon: '📘', label: task.subject };
    const rawFormat = task.format || task.inputType || 'choice';
    const formatLabel = task.formatLabel || INPUT_TYPE_LABELS[rawFormat] || 'Pasirinkimas';

    const opts = Array.isArray(task.options) ? task.options : [];
    const correctAns =
      task.correctValue !== undefined
        ? String(task.correctValue)
        : task.answer !== undefined
          ? String(task.answer)
          : String(opts[task.correctIndex] ?? '');

    const optsHtml = opts.length
      ? `
        <div class="options-list">
          ${opts
            .map((opt, oIdx) => {
              const isCorrect = oIdx === task.correctIndex;
              return `
                <div class="option-item ${isCorrect ? 'is-correct' : ''}">
                  ${isCorrect ? '✅ ' : ''}${escapeHtml(opt)}
                </div>
              `;
            })
            .join('')}
        </div>
      `
      : '';

    const badgeClass = isPowerQuiz ? 'is-violet' : 'is-cyan';
    card.innerHTML = `
      <div class="quiz-card-top">
        <span class="badge-pill ${badgeClass}">#${idx + 1} • ${subMeta.icon} ${escapeHtml(task.topicLabel)}</span>
        <span class="badge-pill is-amber">${escapeHtml(formatLabel)}</span>
      </div>
      <div class="quiz-prompt">${escapeHtml(task.prompt)}</div>
      <div class="quiz-visual hidden"></div>
      ${optsHtml}
      <div class="typed-answer-box">✅ Teisingas atsakymas: ${escapeHtml(correctAns)}</div>
      ${task.explanation ? `<div class="quiz-explanation">💡 ${escapeHtml(task.explanation)}</div>` : ''}
    `;

    const visual = task.visualSpec || task.visual;
    if (visual) {
      const visualBox = card.querySelector('.quiz-visual');
      if (renderTaskVisual(visualBox, visual)) {
        visualBox.classList.remove('hidden');
      }
    }
    grid.appendChild(card);
  });
}

function generateAndRenderEduBankSamples(count = 10, forcedCategory = null, ignoreConfig = false) {
  const safeCount = typeof count === 'number' && count > 0 ? count : 10;
  const activeCat = forcedCategory !== null ? forcedCategory : state.quizCategory;
  const cfg = getEduConfig(state.quizProfile);

  const options = {
    recordHistory: false,
    ignoreHistory: true,
    difficulty: cfg.difficulty,
    ignoreConfig: Boolean(ignoreConfig)
  };
  if (activeCat && activeCat !== 'all') {
    options.category = activeCat;
    options.ignoreConfig = true;
  } else {
    if (state.quizSubject !== 'all') options.subject = state.quizSubject;
    if (state.quizFormat !== 'all') options.inputType = state.quizFormat;
  }

  const targetProfileOrGrade =
    getGrade(state.quizProfile) === state.quizGrade ? state.quizProfile : state.quizGrade;
  const tasks = generateTaskBatch(targetProfileOrGrade, safeCount, options);

  const diffLabel = cfg.difficulty === 'hard' ? 'Sustiprintas' : 'Standartinis';
  const catNote = activeCat && activeCat !== 'all' ? ` • Kategorija: ${activeCat}` : ' • Skirtingos kategorijos';
  renderPreviewTaskCards(
    tasks,
    `Sugeneruota ${tasks.length} uždavinių (${state.quizGrade} kl., ${diffLabel} režimas${catNote}) iš shared/edu-bank.js`
  );
}

function generateAndRenderPowerQuizSamples() {
  const cfg = getEduConfig(state.quizProfile);
  const questions = generatePowerQuizSet(state.quizProfile, 8, {
    recordHistory: false,
    ignoreHistory: true,
    difficulty: cfg.difficulty
  });
  renderPreviewTaskCards(
    questions,
    `Sugeneruoti ${questions.length} Pinbolo „Galių Viktorinos“ klausimai (${PROFILES[state.quizProfile]?.label || state.quizProfile}, unifikuota su edu-bank.js)`,
    true
  );
}

function initQuizTab() {
  document.querySelectorAll('#quiz-profile-switch .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.quizProfile = btn.dataset.profile === 'lukas' ? 'lukas' : 'linas';
      state.quizGrade = getGrade(state.quizProfile) || (state.quizProfile === 'lukas' ? 3 : 1);
      state.quizCategory = 'all';
      renderCoverageTable();
      generateAndRenderEduBankSamples(10);
    });
  });

  document.querySelectorAll('#quiz-difficulty-switch .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const diff = btn.dataset.diff === 'hard' ? 'hard' : 'standard';
      setProfileDifficulty(state.quizProfile, diff);
      syncQuizProfileControls();
      generateAndRenderEduBankSamples(10);
    });
  });

  document.getElementById('btn-clear-edu-history')?.addEventListener('click', () => {
    clearEduHistory(state.quizProfile);
    syncQuizProfileControls();
    const metaEl = document.getElementById('quiz-preview-meta');
    if (metaEl) {
      metaEl.textContent = `🧹 Išvalyta ${PROFILES[state.quizProfile]?.label || state.quizProfile} naudotų klausimų atmintis (0 / ${MAX_HISTORY_SIZE}).`;
      metaEl.classList.remove('hidden');
    }
  });

  document.querySelectorAll('#quiz-grade-switch .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.quizGrade = Number(btn.dataset.grade) || 1;
      state.quizCategory = 'all';
      renderCoverageTable();
      generateAndRenderEduBankSamples(10);
    });
  });

  document.getElementById('quiz-subject-select').addEventListener('change', (e) => {
    state.quizSubject = e.target.value;
    generateAndRenderEduBankSamples(10);
  });

  document.getElementById('quiz-category-select')?.addEventListener('change', (e) => {
    state.quizCategory = e.target.value;
    generateAndRenderEduBankSamples(10);
  });

  document.getElementById('quiz-format-select').addEventListener('change', (e) => {
    state.quizFormat = e.target.value;
    generateAndRenderEduBankSamples(10);
  });

  document.getElementById('btn-gen-edubank').addEventListener('click', () => generateAndRenderEduBankSamples(10));
  document.getElementById('btn-gen-powerquiz').addEventListener('click', generateAndRenderPowerQuizSamples);

  state.quizGrade = getGrade(state.quizProfile) || 1;
  renderCoverageTable();
}

// ==================== SKILTIS 3: ŠIO ĮRENGINIO KONTROLĖ ====================
function summarizeChildProgress(childId) {
  const mathSave = readJsonSafe(
    childId === 'linas' ? 'skaiciu_karalyste_save_linas_v2' : 'skaiciu_karalyste_save_lukas_v2'
  );
  const raceSave = readJsonSafe(
    childId === 'linas' ? 'lenktynes_save_linas' : 'lenktynes_save_lukas'
  );
  const labSave = readJsonSafe('proto_lab_progress');
  const labBucket = childId === 'linas' ? labSave?.grade1 : labSave?.grade3;
  const defSave = readJsonSafe('gynyba_save_v1');
  const defBucket = defSave?.[childId];
  const pinSave = readJsonSafe('pinbolas_save_v1');
  const pinBucket = pinSave?.[childId];

  const mathText = mathSave
    ? `Lygis ${mathSave.unlockedLevel || 1}/50 • 🪙 ${Number(mathSave.coins || 0).toLocaleString('lt-LT')} • 💎 ${mathSave.crystals || 0}`
    : 'Dar nežaista';

  const raceText = raceSave
    ? `🪙 ${Number(raceSave.coins || 0).toLocaleString('lt-LT')} • 🏆 ${raceSave.wins || 0} perg.`
    : 'Dar nežaista';

  const labSolved = Array.isArray(labBucket?.solvedLevels) ? labBucket.solvedLevels.length : 0;
  const labText = labBucket
    ? `🧩 ${labSolved}/120 lygių • 💎 ${labBucket.crystals || 0}`
    : 'Dar nežaista';

  const defCompleted = Array.isArray(defBucket?.completedLevels) ? defBucket.completedLevels.length : 0;
  const defText = defBucket
    ? `⭐ ${defBucket.stars || 0} • 🛡️ ${defCompleted}/30 lygių`
    : 'Dar nežaista';

  const pinBestList = Object.values(pinBucket?.bestScores || {}).map((v) => Number(v) || 0);
  const pinBest = pinBestList.length ? Math.max(...pinBestList) : 0;
  const pinText = pinBucket
    ? `🏆 Rekordas ${pinBest.toLocaleString('lt-LT')} • 🎯 Misijos ${pinBucket.missionsCompleted || 0}/4`
    : 'Dar nežaista';

  return [
    ['⚔️ Skaičių Karalystė', mathText],
    ['🏎️ Bulių Lenktynės', raceText],
    ['🧪 Proto Laboratorija', labText],
    ['🏰 Bubių Tvirtovė', defText],
    ['⚡ Antigrav. Pinbolas', pinText]
  ];
}

function clearProfileDebt(childId) {
  const store = readDebtStore();
  if (store[childId]) {
    store[childId] = {
      active: false,
      remaining: 0,
      totalTarget: 0,
      mistakes: 0,
      title: '',
      currentTask: null,
      recentIds: store[childId].recentIds || [],
      reloadPenalties: 0,
      updatedAt: Date.now()
    };
    writeDebtStore(store);
  }
}

function adjustChildTimer(childId, action) {
  const rem = getRemainingPlaytimeSeconds(childId);
  if (action === 'add5') {
    setRemainingPlaytimeSeconds(childId, rem + 300);
  } else if (action === 'add10') {
    setRemainingPlaytimeSeconds(childId, rem + 600);
  } else if (action === 'reset20') {
    const data = loadGlobalPlaytime(childId);
    saveGlobalPlaytime(childId, {
      lastPlayedDate: data.lastPlayedDate,
      dailyTimeLimitSeconds: DEFAULT_DAILY_TIME_LIMIT_SECONDS,
      timePlayedTodaySeconds: 0
    });
  } else if (action === 'lock') {
    setRemainingPlaytimeSeconds(childId, 0);
  }
  renderDeviceTab();
}

function renderDeviceTab() {
  const grid = document.getElementById('device-cards-grid');
  const children = [
    { id: 'linas', label: '🟢 Linas' },
    { id: 'lukas', label: '🔵 Lukas' }
  ];

  grid.innerHTML = children
    .map((child) => {
      const currentGrade = getGrade(child.id);
      const timeData = loadGlobalPlaytime(child.id);
      const rem = getRemainingPlaytimeSeconds(child.id);
      const debt = getDebtSummary(child.id);
      const hasDebt = debt.active && debt.remaining > 0;
      const rows = summarizeChildProgress(child.id);

      return `
        <article class="glass-card child-card" data-child="${child.id}">
          <div class="child-card-head">
            <div class="child-name">${child.label} (${currentGrade} klasė)</div>
            <span class="badge-pill ${rem > 0 ? 'is-emerald' : 'is-amber'}">
              ${rem > 0 ? '🟢 Gali žaisti' : '🔒 Laikas baigėsi'}
            </span>
          </div>

          <div class="grade-switcher-box">
            <div>
              <div class="control-label">Aktyvi klasė (${PROFILE_GRADES_KEY})</div>
              <div class="muted-note">Parenka uždavinių sunkumą visuose 5 žaidimuose</div>
            </div>
            <div class="grade-pills">
              ${GRADES.map(
                (g) => `<button type="button" class="grade-pill-btn ${g === currentGrade ? 'is-active' : ''}" data-set-grade="${g}" data-child="${child.id}">${g} kl.</button>`
              ).join('')}
            </div>
          </div>

          <div class="timer-box">
            <div class="timer-readout">
              <div>
                <div class="control-label">Likęs šiandienos laikas</div>
                <div class="timer-big ${rem <= 0 ? 'is-locked' : ''}">${formatMMSS(rem)}</div>
              </div>
              <div class="muted-note">
                Limitas: ${formatMMSS(timeData.dailyTimeLimitSeconds)} • Pražaista: ${formatMMSS(timeData.timePlayedTodaySeconds)}
              </div>
            </div>
            <div class="btn-row">
              <button type="button" class="btn btn-sm btn-emerald" data-timer-action="add5" data-child="${child.id}">+5 min</button>
              <button type="button" class="btn btn-sm btn-primary" data-timer-action="add10" data-child="${child.id}">+10 min</button>
              <button type="button" class="btn btn-sm btn-amber" data-timer-action="reset20" data-child="${child.id}">Atstatyti 20:00</button>
              <button type="button" class="btn btn-sm btn-danger-soft" data-timer-action="lock" data-child="${child.id}">Užrakinti (00:00)</button>
            </div>
          </div>

          <div class="debt-box ${hasDebt ? 'has-debt' : ''}">
            <div>
              <div class="control-label">Užduočių skola (${DEBT_STORAGE_KEY})</div>
              <div>
                ${
                  hasDebt
                    ? `⚠️ Liko <strong>${debt.remaining} užd.</strong> (klaidų: ${debt.mistakes || 0})`
                    : '✅ Skolos nėra'
                }
              </div>
            </div>
            <button type="button" class="btn btn-sm ${hasDebt ? 'btn-amber' : 'btn-ghost'}" data-clear-debt="${child.id}">
              🧹 Nuimti skolą
            </button>
          </div>

          <div>
            <div class="control-label" style="margin-bottom:8px;">Sukauptas progresas šiame įrenginyje</div>
            <div class="progress-grid">
              ${rows
                .map(([name, val]) => `<div class="prog-row"><span>${name}</span><span>${escapeHtml(val)}</span></div>`)
                .join('')}
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('[data-timer-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      adjustChildTimer(btn.dataset.child, btn.dataset.timerAction);
    });
  });

  grid.querySelectorAll('[data-clear-debt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      clearProfileDebt(btn.dataset.clearDebt);
      renderDeviceTab();
    });
  });

  grid.querySelectorAll('[data-set-grade]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setGrade(btn.dataset.child, Number(btn.dataset.setGrade));
      renderDeviceTab();
    });
  });
}

function isAllowedBackupKey(key) {
  if (key === ADMIN_AUTH_KEY) return false;
  if (BACKUP_EXACT_KEYS.has(key)) return true;
  return BACKUP_PREFIXES.some((prefix) => key.startsWith(prefix));
}

function collectDeviceBackup() {
  const keys = {};
  for (let i = 0; i < localStorage.length; i += 1) {
    const k = localStorage.key(i);
    if (k && isAllowedBackupKey(k)) {
      keys[k] = localStorage.getItem(k);
    }
  }
  return {
    exportedAt: new Date().toISOString(),
    source: 'bosas.eu/admin',
    keys
  };
}

function initDeviceControls() {
  document.getElementById('btn-refresh-device').addEventListener('click', renderDeviceTab);
  const backupStatus = document.getElementById('backup-status');

  document.getElementById('btn-export-backup').addEventListener('click', () => {
    const payload = collectDeviceBackup();
    const count = Object.keys(payload.keys).length;
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bosas_eu_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showBanner(backupStatus, `Eksportuota ${count} progreso / taimerio raktų į JSON failą.`, false);
  });

  const fileInput = document.getElementById('input-import-backup');
  document.getElementById('btn-trigger-import').addEventListener('click', () => {
    fileInput.value = '';
    fileInput.click();
  });

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const sourceMap = parsed && typeof parsed.keys === 'object' && parsed.keys !== null ? parsed.keys : parsed;
      if (!sourceMap || typeof sourceMap !== 'object') {
        throw new Error('Neteisingas JSON formatas.');
      }
      let restored = 0;
      for (const [k, v] of Object.entries(sourceMap)) {
        if (isAllowedBackupKey(k) && typeof v === 'string') {
          localStorage.setItem(k, v);
          restored += 1;
        }
      }
      renderDeviceTab();
      showBanner(backupStatus, `Sėkmingai atkurta raktų: ${restored}.`, false);
    } catch (err) {
      showBanner(backupStatus, `Nepavyko atkurti kopijos: ${err.message}`, true);
    }
  });
}

// ==================== SKILTIS 5: PINBOLO BRĖŽINIAI (1:1 PNG IR KOORDINATĖS) ====================
const CANONICAL_SECRET_ROOM_IDS = [
  'zero_g_reactor',
  'asteroid_shooter',
  'gear_vault',
  'train_tunnel',
  'coral_cave',
  'lava_minecarts'
];

const blueprintRenderer = new PinballRenderer();
let blueprintsInitialized = false;

function getBlueprintItems() {
  const items = [];
  for (const tbl of TABLES) {
    items.push({
      kind: 'table',
      categoryLabel: 'STALAS',
      id: tbl.id,
      name: tbl.name,
      subtitle: tbl.badge || `${tbl.geometry?.width || 800}×${tbl.geometry?.height || 2200}`,
      assetFilename: getSkinAssetName(tbl.id, 'webp') || `playfield_${tbl.id}.webp`,
      downloadFilename: `blueprint_${tbl.id}.png`,
      def: tbl
    });
  }
  const roomParentMap = new Map();
  for (const tbl of TABLES) {
    for (const rid of tbl.secretRooms || (tbl.secretRoom ? [tbl.secretRoom] : [])) {
      roomParentMap.set(rid, tbl.name);
    }
  }
  for (const roomId of CANONICAL_SECRET_ROOM_IDS) {
    const factory = SECRET_ROOMS[roomId];
    if (typeof factory !== 'function') continue;
    const def = factory();
    items.push({
      kind: 'secret',
      categoryLabel: 'SLAPTAS KAMBARYS',
      id: def.id,
      name: def.name,
      subtitle: `Stalas: ${roomParentMap.get(def.id) || 'Slaptas kambarys'}`,
      assetFilename: getSkinAssetName(def.id, 'webp') || `secret_${def.id}.webp`,
      downloadFilename: `blueprint_secret_${def.id}.png`,
      def
    });
  }
  return items;
}

function createBlueprintPhysics(def) {
  const phys = new PinballPhysics(def);
  if (phys.hasPlunger && phys.centerShield) {
    phys.centerShield.active = true;
  }
  if (phys.centerPost) {
    phys.centerPost.active = true;
    phys.centerPost.rise = 1;
  }
  for (const sh of phys.sinkholes || []) {
    if (sh.mode === 'secret_portal') {
      sh.unlocked = true;
    }
  }
  return phys;
}

function rRectOverlay(ctx, x, y, w, h, r) {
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

function collectBlueprintLabels(phys) {
  const labels = [];
  const w = phys.width;
  const h = phys.height;
  const fmt = (x, y) => `(${Math.round(x)},${Math.round(y)})`;

  if (phys.boss) {
    labels.push({
      ax: phys.boss.x,
      ay: phys.boss.y,
      text: `BOSAS ${fmt(phys.boss.x, phys.boss.y)}`,
      color: '#fda4af',
      priority: 100
    });
  }

  for (const sh of phys.sinkholes || []) {
    const tag = sh.mode === 'quiz' ? 'VIKTORINA' : sh.mode === 'secret_portal' ? 'PORTALAS' : 'LIUKAS';
    const col = sh.mode === 'quiz' ? '#fde047' : sh.mode === 'secret_portal' ? '#4ade80' : '#c084fc';
    labels.push({
      ax: sh.x,
      ay: sh.y,
      text: `${tag} ${fmt(sh.x, sh.y)}`,
      color: col,
      priority: 95
    });
  }

  for (const mt of phys.movingToys || []) {
    const tag = mt.kind === 'train' ? 'TRAUKINYS' : mt.kind === 'ufo' ? 'NSO' : mt.kind === 'ship' ? 'LAIVAS' : 'ŽAISLAS';
    labels.push({
      ax: mt.x,
      ay: mt.y,
      text: `${tag} ${fmt(mt.x, mt.y)} [${Math.round(mt.minX)}..${Math.round(mt.maxX)}]`,
      color: '#fde047',
      priority: 92
    });
  }

  (phys.tunnelTrains || []).forEach((tr, idx) => {
    const tag = tr.kind === 'minecart' ? 'VAGONĖLIAI' : 'TRAUKINYS';
    labels.push({
      ax: tr.currX,
      ay: tr.trackY,
      text: `${tag} #${idx + 1} ${fmt(tr.currX, tr.trackY)}`,
      color: '#fde047',
      priority: 90
    });
  });

  for (const bl of phys.ballLocks || []) {
    labels.push({
      ax: bl.x,
      ay: bl.y,
      text: `LOCK ${fmt(bl.x, bl.y)}`,
      color: '#7dd3fc',
      priority: 88
    });
  }

  for (const wr of phys.warpRings || []) {
    labels.push({
      ax: wr.x,
      ay: wr.y,
      text: `WARP RING ${fmt(wr.x, wr.y)}`,
      color: '#67e8f9',
      priority: 87
    });
  }

  (phys.kickers || []).forEach((k, idx) => {
    labels.push({
      ax: k.x,
      ay: k.y,
      text: `KATAPULTA #${idx + 1} ${fmt(k.x, k.y)}`,
      color: '#fdba74',
      priority: 82
    });
  });

  for (const kb of phys.kickbacks || []) {
    const kx = kb.x + kb.w * 0.5;
    const ky = kb.y + kb.h * 0.5;
    labels.push({
      ax: kx,
      ay: ky,
      text: `KICKBACK ${fmt(kx, ky)}`,
      color: '#7dd3fc',
      priority: 80
    });
  }

  (phys.gears || []).forEach((g, idx) => {
    labels.push({
      ax: g.x,
      ay: g.y,
      text: `KRUMPLIARATIS #${idx + 1} ${fmt(g.x, g.y)}`,
      color: '#fbbf24',
      priority: 76
    });
  });

  for (const mt of phys.movingTargets || []) {
    labels.push({
      ax: mt.x,
      ay: mt.y,
      text: `SKRYNIA ${fmt(mt.x, mt.y)}`,
      color: '#fde047',
      priority: 75
    });
  }

  for (const cb of phys.captiveBalls || []) {
    const mx = (cb.x1 + cb.x2) * 0.5;
    const my = (cb.y1 + cb.y2) * 0.5;
    labels.push({
      ax: mx,
      ay: my,
      text: `VARPAS ${fmt(mx, my)}`,
      color: '#fde047',
      priority: 74
    });
  }

  (phys.ramps || []).forEach((r, idx) => {
    labels.push({
      ax: r.entry.x,
      ay: r.entry.y,
      text: `RAMPA ${idx + 1} IN ${fmt(r.entry.x, r.entry.y)}`,
      color: '#67e8f9',
      priority: 72
    });
    labels.push({
      ax: r.exit.x,
      ay: r.exit.y,
      text: `RAMPA ${idx + 1} OUT ${fmt(r.exit.x, r.exit.y)}`,
      color: '#a5f3fc',
      priority: 70
    });
  });

  (phys.flippers || []).forEach((f, idx) => {
    const sideLabel = f.side === 'left' ? 'K' : 'D';
    labels.push({
      ax: f.x,
      ay: f.y,
      text: `MENTELĖ ${sideLabel}${idx + 1} ${fmt(f.x, f.y)}`,
      color: '#bae6fd',
      priority: 68
    });
  });

  (phys.bumpers || []).forEach((b, idx) => {
    labels.push({
      ax: b.x,
      ay: b.y,
      text: `BAMPERIS #${idx + 1} ${fmt(b.x, b.y)}`,
      color: '#f9a8d4',
      priority: 62
    });
  });

  (phys.slingshots || []).forEach((s, idx) => {
    const cx = (s.p0.x + s.p1.x + s.p2.x) / 3;
    const cy = (s.p0.y + s.p1.y + s.p2.y) / 3;
    labels.push({
      ax: cx,
      ay: cy,
      text: `SLINGSHOT #${idx + 1} ${fmt(cx, cy)}`,
      color: '#7dd3fc',
      priority: 60
    });
  });

  if (phys.centerPost) {
    labels.push({
      ax: phys.centerPost.x,
      ay: phys.centerPost.y,
      text: `CENTER POST ${fmt(phys.centerPost.x, phys.centerPost.y)}`,
      color: '#fde047',
      priority: 66
    });
  }

  if (phys.hasPlunger && phys.centerShield) {
    const sx = (phys.centerShield.x1 + phys.centerShield.x2) * 0.5;
    const sy = phys.centerShield.y1;
    labels.push({
      ax: sx,
      ay: sy,
      text: `SKYDAS ${fmt(sx, sy)}`,
      color: '#6ee7b7',
      priority: 64
    });
  }

  if (phys.hasPlunger) {
    const apronX = phys.playCenterX ?? w * 0.5;
    const apronY = h - 34;
    labels.push({
      ax: apronX,
      ay: apronY,
      text: `APRON (Y:${h - 76}..${h})`,
      color: '#e2e8f0',
      priority: 58
    });
  }

  if (phys.asteroids?.length) {
    const minY = Math.min(...phys.asteroids.map((a) => a.y));
    const maxY = Math.max(...phys.asteroids.map((a) => a.y));
    labels.push({
      ax: w * 0.5,
      ay: (minY + maxY) * 0.5,
      text: `ASTEROIDAI ×${phys.asteroids.length} (Y:${Math.round(minY)}..${Math.round(maxY)})`,
      color: '#c4b5fd',
      priority: 85
    });
  }

  if (phys.crystals?.length) {
    const avgX = phys.crystals.reduce((s, c) => s + c.x, 0) / phys.crystals.length;
    const avgY = phys.crystals.reduce((s, c) => s + c.y, 0) / phys.crystals.length;
    labels.push({
      ax: avgX,
      ay: avgY,
      text: `KRISTALAI / PERLAI ×${phys.crystals.length} ${fmt(avgX, avgY)}`,
      color: '#67e8f9',
      priority: 84
    });
  }

  if (phys.magmaBubbles?.length) {
    const avgX = phys.magmaBubbles.reduce((s, b) => s + b.x, 0) / phys.magmaBubbles.length;
    const avgY = phys.magmaBubbles.reduce((s, b) => s + b.y, 0) / phys.magmaBubbles.length;
    labels.push({
      ax: avgX,
      ay: avgY,
      text: `MAGMOS BURBULAI ×${phys.magmaBubbles.length}`,
      color: '#fdba74',
      priority: 83
    });
  }

  if (phys.dropTargets?.length && !phys.hasPlunger) {
    labels.push({
      ax: w * 0.5,
      ay: 148,
      text: `TAIKINIAI ×${phys.dropTargets.length}`,
      color: '#fde047',
      priority: 83
    });
  }

  return labels.sort((a, b) => b.priority - a.priority);
}

function drawBlueprintOverlay(ctx, item, phys) {
  const w = phys.width;
  const h = phys.height;

  ctx.save();

  // 1. Tikslus 100 px koordinačių tinklelis
  for (let x = 0; x <= w; x += 100) {
    const isMajor = x % 500 === 0;
    ctx.strokeStyle = isMajor ? 'rgba(56, 189, 248, 0.48)' : 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = isMajor ? 1.4 : 1;
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, h);
    ctx.stroke();
  }
  for (let y = 0; y <= h; y += 100) {
    const isMajor = y % 500 === 0;
    ctx.strokeStyle = isMajor ? 'rgba(56, 189, 248, 0.48)' : 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = isMajor ? 1.4 : 1;
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(w, y + 0.5);
    ctx.stroke();
  }

  // Judančių žaislų / traukinių bėgių trajektorijos linijos
  ctx.save();
  ctx.setLineDash([7, 5]);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
  for (const mt of phys.movingToys || []) {
    ctx.beginPath();
    ctx.moveTo(mt.minX, mt.y);
    ctx.lineTo(mt.maxX, mt.y);
    ctx.stroke();
  }
  for (const tr of phys.tunnelTrains || []) {
    ctx.beginPath();
    ctx.moveTo(tr.minX, tr.trackY);
    ctx.lineTo(tr.maxX, tr.trackY);
    ctx.stroke();
  }
  ctx.restore();

  // 2. Skaičiai kraštuose (X: 0, 100...; Y: 0, 100...)
  ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const drawAxisChip = (txt, cx, cy) => {
    const tw = ctx.measureText(txt).width + 8;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.86)';
    ctx.fillRect(cx - tw * 0.5, cy - 8, tw, 16);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText(txt, cx, cy);
  };

  for (let x = 0; x <= w; x += 100) {
    const cx = Math.min(w - 20, Math.max(20, x));
    drawAxisChip(String(x), cx, 52);
    drawAxisChip(String(x), cx, h - 12);
  }
  for (let y = 100; y < h; y += 100) {
    drawAxisChip(String(y), 24, y);
    drawAxisChip(String(y), w - 24, y);
  }

  // 3. Antraštė viršuje su failo pavadinimu
  const headerText = `${item.categoryLabel} • ${item.id} • ${w}×${h} px  |  /games/pinbolas/assets/${item.assetFilename}`;
  ctx.font = '800 13px Outfit, sans-serif';
  const hdrW = Math.min(w - 20, Math.max(360, ctx.measureText(headerText).width + 28));
  const hdrX = (w - hdrW) * 0.5;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.92)';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.6;
  rRectOverlay(ctx, hdrX, 8, hdrW, 30, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.textAlign = 'center';
  ctx.fillText(headerText, w * 0.5, 23);

  // 4. Neuždengiančios viena kitos objektų etiketės
  const rawLabels = collectBlueprintLabels(phys);
  const placedBoxes = [
    { x: hdrX - 4, y: 4, w: hdrW + 8, h: 58 },
    { x: 0, y: h - 22, w, h: 22 }
  ];
  const pad = 4;
  const boxH = 20;
  ctx.font = '800 11px Outfit, sans-serif';

  const offsets = [
    [0, -24],
    [0, 24],
    [72, -18],
    [-72, -18],
    [72, 18],
    [-72, 18],
    [0, -48],
    [0, 48],
    [115, 0],
    [-115, 0],
    [115, -36],
    [-115, -36],
    [115, 36],
    [-115, 36],
    [0, -72],
    [0, 72]
  ];

  const overlapsAny = (rx, ry, rw, rh) => {
    for (const b of placedBoxes) {
      if (rx < b.x + b.w + pad && rx + rw + pad > b.x && ry < b.y + b.h + pad && ry + rh + pad > b.y) {
        return true;
      }
    }
    return false;
  };

  for (const lbl of rawLabels) {
    const tw = Math.ceil(ctx.measureText(lbl.text).width) + 12;
    let chosen = null;

    for (const [ox, oy] of offsets) {
      let rx = Math.round(lbl.ax + ox - tw * 0.5);
      let ry = Math.round(lbl.ay + oy - boxH * 0.5);
      rx = Math.max(40, Math.min(w - 40 - tw, rx));
      ry = Math.max(66, Math.min(h - 26 - boxH, ry));
      if (!overlapsAny(rx, ry, tw, boxH)) {
        chosen = { x: rx, y: ry, w: tw, h: boxH };
        break;
      }
    }

    if (!chosen) {
      for (let step = 1; step <= 12; step++) {
        for (const dirY of [-1, 1]) {
          let rx = Math.round(lbl.ax - tw * 0.5);
          let ry = Math.round(lbl.ay + dirY * (28 + step * 22) - boxH * 0.5);
          rx = Math.max(40, Math.min(w - 40 - tw, rx));
          ry = Math.max(66, Math.min(h - 26 - boxH, ry));
          if (!overlapsAny(rx, ry, tw, boxH)) {
            chosen = { x: rx, y: ry, w: tw, h: boxH };
            break;
          }
        }
        if (chosen) break;
      }
    }

    if (!chosen) continue;
    placedBoxes.push(chosen);

    const cx = chosen.x + chosen.w * 0.5;
    const cy = chosen.y + chosen.h * 0.5;

    ctx.strokeStyle = lbl.color;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(lbl.ax, lbl.ay);
    ctx.lineTo(cx, cy);
    ctx.stroke();

    ctx.fillStyle = lbl.color;
    ctx.beginPath();
    ctx.arc(lbl.ax, lbl.ay, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = 'rgba(2, 6, 23, 0.92)';
    ctx.strokeStyle = lbl.color;
    ctx.lineWidth = 1.5;
    rRectOverlay(ctx, chosen.x, chosen.y, chosen.w, chosen.h, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = lbl.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lbl.text, cx, cy + 0.5);
  }

  ctx.restore();
}

function renderBlueprintCanvas(item, showOverlay, cleanFrame = false) {
  const phys = createBlueprintPhysics(item.def);
  const cvs = document.createElement('canvas');
  cvs.width = phys.width;
  cvs.height = phys.height;
  const cctx = cvs.getContext('2d');
  if (cctx) {
    const flatCamera = {
      applyTransform: () => {},
      drawMiniMap: () => {}
    };
    blueprintRenderer.render(cctx, phys, flatCamera, phys.width, phys.height, {
      cleanBlueprintFrame: Boolean(cleanFrame)
    });
    if (showOverlay) {
      drawBlueprintOverlay(cctx, item, phys);
    }
  }
  return { canvas: cvs, phys };
}

function extractBlueprintCoordinates(item, phys) {
  const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
  return {
    id: item.id,
    kind: item.kind,
    name: item.name,
    targetAssetPath: `/games/pinbolas/assets/${item.assetFilename}`,
    blueprintFilename: item.downloadFilename,
    dimensions: { width: phys.width, height: phys.height },
    hasPlunger: Boolean(phys.hasPlunger),
    plunger: phys.hasPlunger
      ? {
          x: r2(phys.plunger.x),
          y: r2(phys.plunger.y),
          laneLeft: r2(phys.plunger.laneLeft),
          laneRight: r2(phys.plunger.laneRight),
          laneTop: r2(phys.plunger.laneTop)
        }
      : null,
    apronBounds: phys.hasPlunger
      ? {
          xMin: 24,
          xMax: r2(phys.plunger.laneRight),
          yMin: phys.height - 76,
          yMax: phys.height
        }
      : null,
    boss: phys.boss
      ? {
          id: phys.boss.id,
          name: phys.boss.name,
          type: phys.boss.type,
          x: r2(phys.boss.x),
          y: r2(phys.boss.y),
          radius: r2(phys.boss.radius)
        }
      : null,
    sinkholes: (phys.sinkholes || []).map((sh) => ({
      id: sh.id,
      mode: sh.mode,
      label: sh.label,
      x: r2(sh.x),
      y: r2(sh.y),
      radius: r2(sh.radius)
    })),
    movingToys: (phys.movingToys || []).map((mt) => ({
      id: mt.id,
      kind: mt.kind,
      name: mt.name,
      x: r2(mt.x),
      y: r2(mt.y),
      minX: r2(mt.minX),
      maxX: r2(mt.maxX),
      width: r2(mt.width),
      height: r2(mt.height),
      unlockRoomId: mt.unlockRoomId || null
    })),
    tunnelTrains: (phys.tunnelTrains || []).map((tr) => ({
      id: tr.id,
      kind: tr.kind,
      trackY: r2(tr.trackY),
      minX: r2(tr.minX),
      maxX: r2(tr.maxX),
      currX: r2(tr.currX),
      carCount: tr.carCount,
      carRadius: r2(tr.carRadius)
    })),
    movingTargets: (phys.movingTargets || []).map((mt) => ({
      id: mt.id,
      label: mt.label,
      x: r2(mt.x),
      y: r2(mt.y),
      rangeX: r2(mt.rangeX),
      width: r2(mt.width),
      height: r2(mt.height)
    })),
    ballLocks: (phys.ballLocks || []).map((bl) => ({
      id: bl.id,
      label: bl.label,
      x: r2(bl.x),
      y: r2(bl.y),
      radius: r2(bl.radius),
      maxLocks: bl.maxLocks
    })),
    warpRings: (phys.warpRings || []).map((wr) => ({
      id: wr.id,
      label: wr.label,
      x: r2(wr.x),
      y: r2(wr.y),
      radius: r2(wr.radius),
      targetX: r2(wr.targetX),
      targetY: r2(wr.targetY)
    })),
    ramps: (phys.ramps || []).map((r) => ({
      id: r.id,
      label: r.label || r.id,
      width: r2(r.width || 48),
      entry: { x: r2(r.entry.x), y: r2(r.entry.y), radius: r2(r.entry.radius) },
      exit: { x: r2(r.exit.x), y: r2(r.exit.y), radius: r2(r.exit.radius) },
      points: (r.points || []).map((p) => ({ x: r2(p.x), y: r2(p.y) }))
    })),
    flippers: (phys.flippers || []).map((f) => ({
      id: f.id,
      side: f.side,
      floor: f.floor,
      x: r2(f.x),
      y: r2(f.y),
      length: r2(f.length),
      baseRadius: r2(f.baseRadius),
      tipRadius: r2(f.tipRadius)
    })),
    bumpers: (phys.bumpers || []).map((b) => ({
      id: b.id,
      x: r2(b.x),
      y: r2(b.y),
      radius: r2(b.radius),
      label: b.label
    })),
    slingshots: (phys.slingshots || []).map((s) => ({
      id: s.id,
      p0: { x: r2(s.p0.x), y: r2(s.p0.y) },
      p1: { x: r2(s.p1.x), y: r2(s.p1.y) },
      p2: { x: r2(s.p2.x), y: r2(s.p2.y) }
    })),
    kickers: (phys.kickers || []).map((k) => ({
      id: k.id,
      label: k.label,
      x: r2(k.x),
      y: r2(k.y),
      radius: r2(k.radius)
    })),
    kickbacks: (phys.kickbacks || []).map((kb) => ({
      id: kb.id,
      x: r2(kb.x),
      y: r2(kb.y),
      w: r2(kb.w),
      h: r2(kb.h)
    })),
    gears: (phys.gears || []).map((g) => ({
      id: g.id,
      x: r2(g.x),
      y: r2(g.y),
      radius: r2(g.radius),
      teeth: g.teeth
    })),
    posts: (phys.posts || []).map((p) => ({
      id: p.id,
      x: r2(p.x),
      y: r2(p.y),
      radius: r2(p.radius)
    })),
    captiveBalls: (phys.captiveBalls || []).map((cb) => ({
      id: cb.id,
      label: cb.label,
      x1: r2(cb.x1),
      y1: r2(cb.y1),
      x2: r2(cb.x2),
      y2: r2(cb.y2)
    })),
    dropTargets: (phys.dropTargets || []).map((dt) => ({
      id: dt.id,
      groupId: dt.groupId,
      x1: r2(dt.x1),
      y1: r2(dt.y1),
      x2: r2(dt.x2),
      y2: r2(dt.y2)
    })),
    rollovers: (phys.rollovers || []).map((ro) => ({
      id: ro.id,
      label: ro.label,
      x: r2(ro.x),
      y: r2(ro.y),
      radius: r2(ro.radius)
    })),
    spinners: (phys.spinners || []).map((sp) => ({
      id: sp.id,
      x: r2(sp.x),
      y: r2(sp.y),
      width: r2(sp.width)
    })),
    teleporters: (phys.teleporters || []).map((tp) => ({
      id: tp.id,
      targetId: tp.targetId,
      x: r2(tp.x),
      y: r2(tp.y),
      radius: r2(tp.radius)
    })),
    crystals: (phys.crystals || []).map((c) => ({
      id: c.id,
      x: r2(c.x),
      y: r2(c.y),
      radius: r2(c.radius)
    })),
    asteroids: (phys.asteroids || []).map((a) => ({
      id: a.id,
      x: r2(a.x),
      y: r2(a.y),
      radius: r2(a.radius),
      hp: a.hp
    })),
    magmaBubbles: (phys.magmaBubbles || []).map((mb) => ({
      id: mb.id,
      x: r2(mb.x),
      y: r2(mb.y),
      radius: r2(mb.radius)
    })),
    centerPost: phys.centerPost
      ? { x: r2(phys.centerPost.x), y: r2(phys.centerPost.y), radius: r2(phys.centerPost.radius) }
      : null,
    centerShield: phys.hasPlunger && phys.centerShield
      ? {
          x1: r2(phys.centerShield.x1),
          y1: r2(phys.centerShield.y1),
          x2: r2(phys.centerShield.x2),
          y2: r2(phys.centerShield.y2)
        }
      : null
  };
}

function downloadCanvasAsPng(canvas, filename) {
  const trigger = (href, revoke = false) => {
    const a = document.createElement('a');
    a.href = href;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (revoke) setTimeout(() => URL.revokeObjectURL(href), 1000);
  };
  if (typeof canvas.toBlob === 'function') {
    canvas.toBlob((blob) => {
      if (blob) {
        trigger(URL.createObjectURL(blob), true);
      } else {
        trigger(canvas.toDataURL('image/png'));
      }
    }, 'image/png');
  } else {
    trigger(canvas.toDataURL('image/png'));
  }
}

async function copyTextSafe(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    await navigator.clipboard.writeText(text);
    return;
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  ta.remove();
}

function renderBlueprintsGrid() {
  const grid = document.getElementById('blueprints-grid');
  const statusEl = document.getElementById('bp-status');
  if (!grid) return;

  const allItems = getBlueprintItems();
  const visibleItems =
    state.blueprintsFilter === 'all'
      ? allItems
      : allItems.filter((it) => it.kind === state.blueprintsFilter);

  grid.innerHTML = '';

  for (const item of visibleItems) {
    const skinImg = preloadTableSkin(item.id);
    if (skinImg && !skinImg.complete) {
      skinImg.addEventListener(
        'load',
        () => {
          if (state.activeTab === 'blueprints') renderBlueprintsGrid();
        },
        { once: true }
      );
    }

    const { canvas: bpCanvas, phys } = renderBlueprintCanvas(
      item,
      state.blueprintsOverlay,
      state.blueprintsCleanFrame
    );
    bpCanvas.className = 'bp-preview-canvas';

    const dlName = state.blueprintsCleanFrame
      ? item.downloadFilename.replace(/^blueprint_/, 'blueprint_clean_')
      : item.downloadFilename;

    const card = document.createElement('article');
    card.className = 'glass-card bp-card';

    card.innerHTML = `
      <div class="bp-card-head">
        <div class="bp-card-badges">
          <span class="badge-pill">${escapeHtml(item.categoryLabel)}</span>
          <span class="badge-pill">${phys.width} × ${phys.height} px</span>
        </div>
        <h3>${escapeHtml(item.name)}</h3>
        <p class="bp-card-sub">${escapeHtml(item.subtitle)}</p>
        <div class="bp-asset-tag">📁 <code>/games/pinbolas/assets/${escapeHtml(item.assetFilename)}</code></div>
      </div>
      <div class="bp-preview-wrap"></div>
      <div class="bp-card-actions">
        <button type="button" class="btn btn-primary btn-full bp-btn-download">
          ⬇️ Atsisiųsti PNG (${escapeHtml(dlName)})
        </button>
        <button type="button" class="btn btn-cyan-soft btn-full bp-btn-copy">
          📋 Kopijuoti tikslias koordinates (JSON)
        </button>
      </div>
    `;

    card.querySelector('.bp-preview-wrap').appendChild(bpCanvas);

    const btnDownload = card.querySelector('.bp-btn-download');
    btnDownload.addEventListener('click', () => {
      const fresh = renderBlueprintCanvas(
        item,
        state.blueprintsOverlay,
        state.blueprintsCleanFrame
      );
      downloadCanvasAsPng(fresh.canvas, dlName);
      showBanner(statusEl, `⬇️ Sugeneruotas ir atsisiųstas 1:1 brėžinys ${dlName} (${fresh.phys.width}×${fresh.phys.height} px).`, false);
    });

    const btnCopy = card.querySelector('.bp-btn-copy');
    btnCopy.addEventListener('click', async () => {
      const coordsJson = JSON.stringify(extractBlueprintCoordinates(item, phys), null, 2);
      try {
        await copyTextSafe(coordsJson);
        const prevText = btnCopy.textContent;
        btnCopy.textContent = '✅ Koordinačių JSON nukopijuotas!';
        showBanner(statusEl, `📋 Nukopijuotos tikslios „${item.name}“ (${phys.width}×${phys.height} px) koordinatės į iškarpinę!`, false);
        setTimeout(() => {
          btnCopy.textContent = prevText;
        }, 1800);
      } catch (err) {
        showBanner(statusEl, `Nepavyko nukopijuoti JSON: ${err.message}`, true);
      }
    });

    grid.appendChild(card);
  }
}

function ensureBlueprintsLoaded() {
  if (!blueprintsInitialized) {
    blueprintsInitialized = true;
    document.querySelectorAll('#bp-filter-switch .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.blueprintsFilter = btn.dataset.bpFilter || 'all';
        document.querySelectorAll('#bp-filter-switch .seg-btn').forEach((b) => {
          b.classList.toggle('is-active', b === btn);
        });
        renderBlueprintsGrid();
      });
    });

    const toggleEl = document.getElementById('bp-toggle-overlay');
    if (toggleEl) {
      toggleEl.checked = state.blueprintsOverlay;
      toggleEl.addEventListener('change', () => {
        state.blueprintsOverlay = Boolean(toggleEl.checked);
        renderBlueprintsGrid();
      });
    }

    const cleanEl = document.getElementById('bp-toggle-clean');
    if (cleanEl) {
      cleanEl.checked = state.blueprintsCleanFrame;
      cleanEl.addEventListener('change', () => {
        state.blueprintsCleanFrame = Boolean(cleanEl.checked);
        renderBlueprintsGrid();
      });
    }

    const rerenderBtn = document.getElementById('btn-bp-rerender');
    rerenderBtn?.addEventListener('click', () => {
      renderBlueprintsGrid();
    });
  }
  renderBlueprintsGrid();
}

// ==================== SKILTIS 4 ir 5: LENGVAS MARKDOWN RENDERERIS ====================
function highlightQuery(htmlEscapedText, query) {
  if (!query) return htmlEscapedText;
  const safeQ = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(${safeQ})`, 'gi');
  return htmlEscapedText.replace(re, '<mark>$1</mark>');
}

function formatInlineMd(raw, query = '') {
  const codeSpans = [];
  let work = String(raw).replace(/`([^`]+)`/g, (_, code) => {
    const idx = codeSpans.length;
    codeSpans.push(`<code>${escapeHtml(code)}</code>`);
    return `\u0000CODE${idx}\u0000`;
  });

  const links = [];
  work = work.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
    const cleanHref = href.trim();
    const safeUrl = /^(https?:\/\/|\.\/|\.\.\/|#)/.test(cleanHref) ? cleanHref : '#';
    const idx = links.length;
    const targetAttr = /^https?:\/\//.test(safeUrl) ? ' target="_blank" rel="noopener noreferrer"' : '';
    links.push(`<a href="${escapeHtml(safeUrl)}"${targetAttr}>${highlightQuery(escapeHtml(label), query)}</a>`);
    return `\u0000LINK${idx}\u0000`;
  });

  work = highlightQuery(escapeHtml(work), query);
  work = work.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  work = work.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  work = work.replace(/<br\s*\/?>/gi, '<br>');

  work = work.replace(/\u0000LINK(\d+)\u0000/g, (_, idx) => links[Number(idx)] || '');
  work = work.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeSpans[Number(idx)] || '');
  return work;
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 64);
}

function renderMarkdownDocument(mdText, searchQuery = '') {
  const lines = String(mdText || '').replace(/\r\n/g, '\n').split('\n');
  const out = [];
  const toc = [];
  const usedIds = new Map();
  let i = 0;

  const uniqueSlug = (rawTitle) => {
    const base = slugify(rawTitle) || 'skyrius';
    const count = usedIds.get(base) || 0;
    usedIds.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  };

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    const fenceMatch = line.match(/^```(.*)$/);
    if (fenceMatch) {
      const lang = fenceMatch[1].trim() || 'text';
      const codeLines = [];
      i += 1;
      while (i < lines.length && !/^```/.test(lines[i])) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      const rawCode = codeLines.join('\n');
      out.push(`
        <div class="code-block-wrap">
          <div class="code-block-head">
            <span>${escapeHtml(lang)}</span>
            <button type="button" class="copy-code-btn">📋 Kopijuoti</button>
          </div>
          <pre><code>${escapeHtml(rawCode)}</code></pre>
        </div>
      `);
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i += 1;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,})$/.test(line.trim())) {
      out.push('<hr>');
      i += 1;
      continue;
    }

    // Heading
    const hMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      const text = hMatch[2].trim();
      const id = uniqueSlug(text);
      if (level === 2 || level === 3) {
        toc.push({ level, id, text: text.replace(/`/g, '') });
      }
      out.push(`<h${level} id="${escapeHtml(id)}">${formatInlineMd(text, searchQuery)}</h${level}>`);
      i += 1;
      continue;
    }

    // Blockquote
    if (/^>\s?/.test(line)) {
      const quoteLines = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quoteLines.push(lines[i].replace(/^>\s?/, ''));
        i += 1;
      }
      out.push(`<blockquote>${formatInlineMd(quoteLines.join(' '), searchQuery)}</blockquote>`);
      continue;
    }

    // GFM Table
    if (line.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) {
      const parseRow = (r) =>
        r
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());
      const headers = parseRow(line);
      i += 2;
      const bodyRows = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
        bodyRows.push(parseRow(lines[i]));
        i += 1;
      }
      out.push(`
        <div class="table-scroll">
          <table class="admin-table">
            <thead><tr>${headers.map((h) => `<th>${formatInlineMd(h, searchQuery)}</th>`).join('')}</tr></thead>
            <tbody>
              ${bodyRows
                .map((r) => `<tr>${r.map((c) => `<td>${formatInlineMd(c, searchQuery)}</td>`).join('')}</tr>`)
                .join('')}
            </tbody>
          </table>
        </div>
      `);
      continue;
    }

    // Lists
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const isOrdered = /^\s*\d+\.\s+/.test(line);
      const tag = isOrdered ? 'ol' : 'ul';
      const items = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, ''));
        i += 1;
      }
      out.push(`<${tag}>${items.map((it) => `<li>${formatInlineMd(it, searchQuery)}</li>`).join('')}</${tag}>`);
      continue;
    }

    // Paragraph
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,4}\s+|```|>|[-*]\s+|\d+\.\s+|-{3,}$)/.test(lines[i]) &&
      !(lines[i].includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|/.test(lines[i + 1]))
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    if (paraLines.length) {
      out.push(`<p>${formatInlineMd(paraLines.join(' '), searchQuery)}</p>`);
    } else {
      i += 1;
    }
  }

  return { html: out.join('\n'), toc };
}

function attachCopyHandlers(containerEl) {
  containerEl.querySelectorAll('.copy-code-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const codeEl = btn.closest('.code-block-wrap')?.querySelector('pre code');
      if (!codeEl) return;
      try {
        await navigator.clipboard.writeText(codeEl.textContent || '');
        const prev = btn.textContent;
        btn.textContent = '✅ Nukopijuota!';
        setTimeout(() => {
          btn.textContent = prev;
        }, 1600);
      } catch (e) {
        btn.textContent = '⚠️ Nepavyko';
      }
    });
  });
}

async function fetchDocCached(docKey, url) {
  if (state.docsCache[docKey]) return state.docsCache[docKey];
  const resp = await fetch(`${url}?v=${DOC_CACHE_VER}`);
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const text = await resp.text();
  state.docsCache[docKey] = text;
  return text;
}

async function renderDocsTab() {
  const docKey = state.activeDoc;
  const url = docKey === 'manual' ? '../docs/MANUAL.md' : '../docs/ARCHITECTURE.md';
  const contentEl = document.getElementById('docs-content');
  const tocEl = document.getElementById('docs-toc');
  const searchVal = document.getElementById('docs-search-input').value.trim();
  const countEl = document.getElementById('docs-search-count');

  try {
    const mdText = await fetchDocCached(docKey, url);
    const { html, toc } = renderMarkdownDocument(mdText, searchVal);
    contentEl.innerHTML = html;
    attachCopyHandlers(contentEl);

    tocEl.innerHTML = toc
      .map(
        (item) => `
          <a href="#${escapeHtml(item.id)}" class="toc-link lvl-${item.level}" data-toc-target="${escapeHtml(item.id)}">
            ${escapeHtml(item.text)}
          </a>
        `
      )
      .join('');

    tocEl.querySelectorAll('.toc-link').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.getElementById(link.dataset.tocTarget);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    if (searchVal) {
      const matches = contentEl.querySelectorAll('mark').length;
      countEl.textContent = matches > 0 ? `Rasta: ${matches}` : 'Nerasta';
      const firstMark = contentEl.querySelector('mark');
      if (firstMark) firstMark.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      countEl.textContent = '';
    }
  } catch (err) {
    contentEl.innerHTML = `<p class="status-banner is-error">Nepavyko užkrauti dokumento (${escapeHtml(url)}): ${escapeHtml(err.message)}</p>`;
  }
}

let docsInitialized = false;
function ensureDocsLoaded() {
  if (!docsInitialized) {
    docsInitialized = true;
    document.querySelectorAll('#docs-doc-switch .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeDoc = btn.dataset.doc;
        document.querySelectorAll('#docs-doc-switch .seg-btn').forEach((b) => {
          b.classList.toggle('is-active', b === btn);
        });
        renderDocsTab();
      });
    });
    document.getElementById('docs-search-input').addEventListener('input', () => {
      renderDocsTab();
    });
  }
  renderDocsTab();
}

function renderRestoreChecklist() {
  const wrap = document.getElementById('restore-checklist');
  const pill = document.getElementById('checklist-progress-pill');

  wrap.innerHTML = RESTORE_CHECKLIST_ITEMS.map((text, idx) => {
    const checked = state.checklistDone.has(idx);
    return `
      <label class="check-item ${checked ? 'is-checked' : ''}">
        <input type="checkbox" data-check-idx="${idx}" ${checked ? 'checked' : ''} />
        <span>${escapeHtml(text)}</span>
      </label>
    `;
  }).join('');

  pill.textContent = `${state.checklistDone.size} / ${RESTORE_CHECKLIST_ITEMS.length}`;

  wrap.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener('change', () => {
      const idx = Number(cb.dataset.checkIdx);
      if (cb.checked) state.checklistDone.add(idx);
      else state.checklistDone.delete(idx);
      renderRestoreChecklist();
    });
  });
}

let restoreInitialized = false;
async function ensureRestoreLoaded() {
  if (!restoreInitialized) {
    restoreInitialized = true;
    renderRestoreChecklist();
  }
  const contentEl = document.getElementById('restore-content');
  try {
    const mdText = await fetchDocCached('restore', '../RESTORE.md');
    const { html } = renderMarkdownDocument(mdText, '');
    contentEl.innerHTML = html;
    attachCopyHandlers(contentEl);
  } catch (err) {
    contentEl.innerHTML = `<p class="status-banner is-error">Nepavyko užkrauti RESTORE.md: ${escapeHtml(err.message)}</p>`;
  }
}

// ==================== 6. PULTELIO INICIALIZAVIMAS ====================
let dashboardInitialized = false;
function initDashboardViews() {
  if (dashboardInitialized) {
    if (state.activeTab === 'stats') renderStatsTab();
    if (state.activeTab === 'device') renderDeviceTab();
    return;
  }
  dashboardInitialized = true;
  renderGamesSubnav();
  renderSelectedGame();
  initStatsTab();
  renderStatsTab();
  initQuizTab();
  initDeviceControls();
  renderDeviceTab();
}

// Paleidimas
if (hasActiveSession() && readAdminAuthRecord()) {
  openDashboard();
} else {
  renderAuthScreen();
}
