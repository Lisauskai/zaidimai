// ==================== 5–10 KLAUSIMŲ „GALIŲ VIKTORINA“ SU ĮRAŠOMAIS ATSAKYMAIS ====================
import {
  generateTask,
  renderTaskVisual,
  normalizeProfile
} from '../../../shared/edu-bank.js?v=20261207g';
import { setTaskPaused } from '../../../shared/playtime-timer.js?v=20261207g';
import { getGrade } from '../../../shared/profile-config.js?v=20261207g';
import { recordAnswer } from '../../../shared/edu-stats.js?v=20261207g';
import { BALL_POWERS, TIER1_POWER_IDS } from './powers.js?v=20261207e';

function randInt(min, max, rng = Math.random) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pick(arr, rng = Math.random) {
  return arr[Math.floor(rng() * arr.length)];
}

function shuffle(arr, rng = Math.random) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const LT_CHAR_MAP = {
  ą: 'a',
  č: 'c',
  ę: 'e',
  ė: 'e',
  į: 'i',
  š: 's',
  ų: 'u',
  ū: 'u',
  ž: 'z'
};

export function normalizeAnswerText(raw) {
  if (raw === null || raw === undefined) return '';
  return String(raw)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[ąčęėįšųūž]/g, (ch) => LT_CHAR_MAP[ch] || ch);
}

export function normalizeTimeText(raw) {
  if (raw === null || raw === undefined) return '';
  const cleaned = String(raw).trim().replace(/\s+/g, '').replace('.', ':');
  const match = /^(\d{1,2}):(\d{1,2})$/.exec(cleaned);
  if (match) {
    const h = Number(match[1]);
    const m = Number(match[2]);
    if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
      return `${h}:${String(m).padStart(2, '0')}`;
    }
  }
  const hourOnly = /^(\d{1,2})$/.exec(cleaned);
  if (hourOnly) {
    const h = Number(hourOnly[1]);
    if (h >= 0 && h <= 23) return `${h}:00`;
  }
  return cleaned;
}

export function validatePowerQuizAnswer(question, userInput) {
  if (!question) return false;
  if (question.format === 'number') {
    if (userInput === null || userInput === undefined) return false;
    const raw = String(userInput).trim().replace(',', '.');
    if (!raw) return false;
    const match = /^-?\d+(?:\.\d+)?/.exec(raw);
    if (!match) return false;
    const num = Number(match[0]);
    return Number.isFinite(num) && num === Number(question.correctNumber);
  }

  if (question.format === 'time') {
    const normUser = normalizeTimeText(userInput);
    const normTarget = normalizeTimeText(question.answer);
    return Boolean(normUser) && normUser === normTarget;
  }

  if (question.format === 'word') {
    const normUser = normalizeAnswerText(userInput);
    if (!normUser) return false;
    const list = Array.isArray(question.acceptedAnswers) ? question.acceptedAnswers : [question.answer];
    return list.some((a) => normalizeAnswerText(a) === normUser);
  }

  // 'inequality' | 'true_false' | 'choice'
  if (typeof userInput === 'number' && Number.isInteger(userInput)) {
    return userInput === question.correctIndex;
  }
  const str = String(userInput ?? '').trim();
  if (/^\d+$/.test(str) && Number(str) === question.correctIndex) {
    return true;
  }
  const normUser = normalizeAnswerText(str);
  const targetText = normalizeAnswerText(question.options?.[question.correctIndex]);
  return Boolean(normUser) && normUser === targetText;
}

// ==================== 1. ĮRAŠOMŲ SKAIČIŲ GENERATORIUS (~45%) ====================
function generateNumericQuestion(profile, rng) {
  if (profile === 'linas') {
    const kind = pick(['add_sub', 'missing', 'money', 'sequence', 'double_half'], rng);
    if (kind === 'add_sub') {
      const isAdd = rng() < 0.55;
      if (isAdd) {
        const a = randInt(4, 12, rng);
        const b = randInt(3, 20 - a, rng);
        const ans = a + b;
        return {
          format: 'number',
          topicLabel: 'Sudėtis iki 20',
          prompt: `Įrašyk atsakymą:\n${a} + ${b} = ?`,
          correctNumber: ans,
          answerDisplay: String(ans),
          explanation: `${a} + ${b} = ${ans}.`
        };
      }
      const a = randInt(10, 20, rng);
      const b = randInt(2, a - 1, rng);
      const ans = a - b;
      return {
        format: 'number',
        topicLabel: 'Atimtis iki 20',
        prompt: `Įrašyk atsakymą:\n${a} − ${b} = ?`,
        correctNumber: ans,
        answerDisplay: String(ans),
        explanation: `${a} − ${b} = ${ans}.`
      };
    }

    if (kind === 'missing') {
      const total = randInt(11, 20, rng);
      const part = randInt(3, total - 2, rng);
      const ans = total - part;
      return {
        format: 'number',
        topicLabel: 'Trūkstamas skaičius',
        prompt: `Koks skaičius pasislėpė?\n${total} − [ __ ] = ${part}`,
        correctNumber: ans,
        answerDisplay: String(ans),
        explanation: `Kad gautume ${part}, iš ${total} reikia atimti ${ans} (${total} − ${ans} = ${part}).`
      };
    }

    if (kind === 'money') {
      const paid = pick([10, 15, 20], rng);
      const spent = randInt(3, paid - 2, rng);
      const ans = paid - spent;
      return {
        format: 'number',
        topicLabel: 'Pinigų grąža (€)',
        prompt: `Iš ${paid} € pirkėjas išleido ${spent} €.\nKiek eurų liko?`,
        unitHint: '€',
        correctNumber: ans,
        answerDisplay: `${ans} €`,
        explanation: `${paid} € − ${spent} € = ${ans} €.`
      };
    }

    if (kind === 'sequence') {
      const start = randInt(1, 7, rng);
      const step = pick([2, 3, 4], rng);
      const ans = start + step * 3;
      return {
        format: 'number',
        topicLabel: 'Skaičių seka',
        prompt: `Tęsk seką ir įrašyk trūkstamą skaičių:\n${start}, ${start + step}, ${start + step * 2}, [ __ ]`,
        correctNumber: ans,
        answerDisplay: String(ans),
        explanation: `Kiekvienas kitas skaičius didėja po +${step}, todėl ${start + step * 2} + ${step} = ${ans}.`
      };
    }

    // double_half
    if (rng() < 0.5) {
      const base = randInt(2, 10, rng);
      const ans = base * 2;
      return {
        format: 'number',
        topicLabel: 'Dvigubai daugiau',
        prompt: `Kosminiame laive yra ${base} žvaigždutės, o kitoje kajutėje – dvigubai daugiau.\nKiek žvaigždučių kitoje kajutėje?`,
        correctNumber: ans,
        answerDisplay: String(ans),
        explanation: `Dvigubai daugiau reiškia ${base} + ${base} = ${ans}.`
      };
    }
    const whole = pick([6, 8, 10, 12, 14, 16, 18, 20], rng);
    const ans = whole / 2;
    return {
      format: 'number',
      topicLabel: 'Pusė skaičiaus',
      prompt: `Dėžutėje buvo ${whole} kristalų. Pusę jų padovanojo.\nKiek kristalų liko?`,
      correctNumber: ans,
      answerDisplay: String(ans),
      explanation: `Pusė skaičiaus ${whole} yra ${ans} (${ans} + ${ans} = ${whole}).`
    };
  }

  // LUKAS (3 KLASĖ)
  const kind = pick(['mul_div', 'parens', 'units', 'perim_area', 'remainder'], rng);
  if (kind === 'mul_div') {
    if (rng() < 0.55) {
      const a = randInt(4, 9, rng);
      const b = randInt(3, 9, rng);
      const ans = a * b;
      return {
        format: 'number',
        topicLabel: 'Daugyba',
        prompt: `Įrašyk sandaugą:\n${a} × ${b} = ?`,
        correctNumber: ans,
        answerDisplay: String(ans),
        explanation: `${a} × ${b} = ${ans}.`
      };
    }
    const b = randInt(3, 9, rng);
    const ans = randInt(3, 9, rng);
    const a = b * ans;
    return {
      format: 'number',
      topicLabel: 'Dalyba',
      prompt: `Įrašyk dalmenį:\n${a} : ${b} = ?`,
      correctNumber: ans,
      answerDisplay: String(ans),
      explanation: `${a} : ${b} = ${ans}, nes ${ans} × ${b} = ${a}.`
    };
  }

  if (kind === 'parens') {
    const d = randInt(3, 8, rng);
    const q = randInt(3, 9, rng);
    const sum = d * q;
    const x = randInt(6, sum - 5, rng);
    const y = sum - x;
    return {
      format: 'number',
      topicLabel: 'Veiksmai su skliaustais',
      prompt: `Apskaičiuok reiškinį:\n(${x} + ${y}) : ${d} = ?`,
      correctNumber: q,
      answerDisplay: String(q),
      explanation: `Pirmiausia skliaustuose: ${x} + ${y} = ${sum}. Tada ${sum} : ${d} = ${q}.`
    };
  }

  if (kind === 'units') {
    if (rng() < 0.55) {
      const m = randInt(1, 6, rng);
      const cm = pick([10, 15, 25, 35, 40, 50, 75, 80], rng);
      const ans = m * 100 + cm;
      return {
        format: 'number',
        topicLabel: 'Matavimo vienetai',
        prompt: `Paversk centimetrais:\n${m} m ${cm} cm = [ __ ] cm`,
        unitHint: 'cm',
        correctNumber: ans,
        answerDisplay: `${ans} cm`,
        explanation: `1 m = 100 cm, tad ${m} × 100 + ${cm} = ${ans} cm.`
      };
    }
    const h = randInt(1, 4, rng);
    const extra = pick([0, 15, 20, 30, 45], rng);
    const ans = h * 60 + extra;
    return {
      format: 'number',
      topicLabel: 'Laiko vienetai',
      prompt:
        extra === 0
          ? `Paversk minutėmis:\n${h} val. = [ __ ] min.`
          : `Paversk minutėmis:\n${h} val. ${extra} min. = [ __ ] min.`,
      unitHint: 'min.',
      correctNumber: ans,
      answerDisplay: `${ans} min.`,
      explanation: `1 val. = 60 min., todėl ${h} × 60${extra ? ` + ${extra}` : ''} = ${ans} min.`
    };
  }

  if (kind === 'perim_area') {
    const w = randInt(4, 11, rng);
    const h = randInt(3, 8, rng);
    const isPerim = rng() < 0.5;
    const ans = isPerim ? 2 * (w + h) : w * h;
    return {
      format: 'number',
      topicLabel: isPerim ? 'Perimetras' : 'Plotas',
      prompt: isPerim
        ? `Apskaičiuok stačiakampio perimetrą (cm):`
        : `Apskaičiuok stačiakampio plotą (cm²):`,
      unitHint: isPerim ? 'cm' : 'cm²',
      visualSpec: {
        type: 'rectangle',
        widthVal: w,
        heightVal: h,
        unit: 'cm',
        ask: isPerim ? 'perimeter' : 'area'
      },
      correctNumber: ans,
      answerDisplay: `${ans} ${isPerim ? 'cm' : 'cm²'}`,
      explanation: isPerim
        ? `P = (${w} + ${h}) × 2 = ${ans} cm.`
        : `S = ${w} × ${h} = ${ans} cm².`
    };
  }

  // Dalybos liekana
  const div = randInt(4, 8, rng);
  const quot = randInt(3, 8, rng);
  const rem = randInt(1, div - 1, rng);
  const total = div * quot + rem;
  return {
    format: 'number',
    topicLabel: 'Dalybos liekana',
    prompt: `Padalink su liekana ir įrašyk TIK LIEKANĄ:\n${total} : ${div} = ${quot}, liekana [ __ ]`,
    correctNumber: rem,
    answerDisplay: String(rem),
    explanation: `${quot} × ${div} = ${quot * div}. Iki ${total} trūksta ${rem}, tad liekana yra ${rem}.`
  };
}

// ==================== 2. ĮRAŠOMAS ŽODIS / LAIKAS (~15%) ====================
const LINAS_WORDS = [
  { hint: 'Angliškai „katė“ (3 raidės)', masked: 'C _ T', answer: 'CAT', explanation: 'Angliškai katė yra CAT.' },
  { hint: 'Angliškai „saulė“ (3 raidės)', masked: 'S _ N', answer: 'SUN', explanation: 'Angliškai saulė yra SUN.' },
  { hint: 'Angliškai „šuo“ (3 raidės)', masked: 'D _ G', answer: 'DOG', explanation: 'Angliškai šuo yra DOG.' },
  { hint: 'Angliškai „bitė“ (3 raidės)', masked: 'B _ E', answer: 'BEE', explanation: 'Angliškai bitė yra BEE.' },
  { hint: 'Angliškai „žvaigždė“ (4 raidės)', masked: 'S T _ R', answer: 'STAR', explanation: 'Angliškai žvaigždė yra STAR.' },
  { hint: 'Angliškai „mėnulis“ (4 raidės)', masked: 'M O _ N', answer: 'MOON', explanation: 'Angliškai mėnulis yra MOON.' },
  { hint: 'Lietuviškas miško žvėrelis ruda uodega', masked: 'L A _ Ė', answer: 'LAPĖ', accepted: ['LAPĖ', 'LAPE'], explanation: 'Tai gudrioji LAPĖ.' },
  { hint: 'Visžalis spygliuotis medis', masked: 'E G _ Ė', answer: 'EGLĖ', accepted: ['EGLĖ', 'EGLE'], explanation: 'Tai spygliuotis medis EGLĖ.' }
];

const LUKAS_WORDS = [
  { hint: 'Ilgiausia Lietuvos upė', masked: 'N E _ U N A S', answer: 'NEMUNAS', accepted: ['NEMUNAS'], explanation: 'Ilgiausia Lietuvos upė yra NEMUNAS.' },
  { hint: 'Upė, tekanti per Vilnių', masked: 'N _ R I S', answer: 'NERIS', accepted: ['NERIS'], explanation: 'Pro Vilnių teka NERIS.' },
  { hint: 'Raudonoji Saulės sistemos planeta', masked: 'M A _ S A S', answer: 'MARSAS', accepted: ['MARSAS'], explanation: 'Raudonoji planeta yra MARSAS.' },
  { hint: 'Didžiausia Saulės sistemos planeta', masked: 'J U P I _ E R I S', answer: 'JUPITERIS', accepted: ['JUPITERIS'], explanation: 'Didžiausia planeta yra JUPITERIS.' },
  { hint: 'Planeta su garsiaisiais žiedais', masked: 'S A T _ R N A S', answer: 'SATURNAS', accepted: ['SATURNAS'], explanation: 'Žieduotoji planeta yra SATURNAS.' },
  { hint: 'Angliškai „raketa“', masked: 'R O C _ E T', answer: 'ROCKET', accepted: ['ROCKET'], explanation: 'Angliškai raketa yra ROCKET.' },
  { hint: 'Angliškai „planeta“', masked: 'P L A _ E T', answer: 'PLANET', accepted: ['PLANET'], explanation: 'Angliškai planeta yra PLANET.' },
  { hint: 'Lietuvos sostinė', masked: 'V I L _ I U S', answer: 'VILNIUS', accepted: ['VILNIUS'], explanation: 'Lietuvos sostinė yra VILNIUS.' }
];

function buildLetterBank(word, rng) {
  const clean = word.replace(/\s+/g, '').toUpperCase();
  const extraPool = ['A', 'E', 'I', 'O', 'U', 'S', 'T', 'R', 'N', 'L', 'M', 'P', 'K'];
  const chars = clean.split('');
  while (chars.length < Math.max(clean.length + 3, 7)) {
    chars.push(pick(extraPool, rng));
  }
  return shuffle(chars, rng);
}

function generateWordOrTimeQuestion(profile, rng) {
  if (rng() < 0.5) {
    // LAIKAS
    if (profile === 'linas') {
      const hour = randInt(1, 12, rng);
      const minute = pick([0, 30], rng);
      const ans = `${hour}:${String(minute).padStart(2, '0')}`;
      return {
        format: 'time',
        topicLabel: 'Laikrodis',
        prompt: `Kiek valandų rodo laikrodis? Įrašyk laiką (pvz. 3:00 arba 7:30):`,
        visualSpec: { type: 'clock', hour, minute },
        answer: ans,
        answerDisplay: ans,
        explanation: `Trumpa rodyklė ties ${hour}, o ilgoji ties ${minute === 0 ? '12 (00 min.)' : '6 (30 min.)'} → ${ans}.`
      };
    }

    // Lukas – tikslus laikas arba + trukmė
    if (rng() < 0.5) {
      const hour = randInt(1, 11, rng);
      const minute = pick([15, 25, 35, 45, 50], rng);
      const ans = `${hour}:${String(minute).padStart(2, '0')}`;
      return {
        format: 'time',
        topicLabel: 'Tikslus laikas',
        prompt: `Kiek tiksliai rodo laikrodis? Įrašyk laiką (pvz. 4:45):`,
        visualSpec: { type: 'clock', hour, minute },
        answer: ans,
        answerDisplay: ans,
        explanation: `Laikrodis rodo ${ans}.`
      };
    }

    const startH = randInt(13, 18, rng);
    const startM = pick([10, 15, 20, 30], rng);
    const addM = pick([25, 35, 40, 45], rng);
    const total = startH * 60 + startM + addM;
    const endH = Math.floor(total / 60);
    const endM = total % 60;
    const ans = `${endH}:${String(endM).padStart(2, '0')}`;
    const startStr = `${startH}:${String(startM).padStart(2, '0')}`;
    return {
      format: 'time',
      topicLabel: 'Laiko skaičiavimas',
      prompt: `Kosminė pamoka prasidėjo ${startStr} ir truko ${addM} min.\nKelintą valandą ji baigėsi? (pvz. 16:45)`,
      answer: ans,
      answerDisplay: ans,
      explanation: `Prie ${startStr} pridėjus ${addM} min., gauname ${ans}.`
    };
  }

  // ŽODIS
  const item = pick(profile === 'linas' ? LINAS_WORDS : LUKAS_WORDS, rng);
  const acceptedAnswers = item.accepted || [item.answer];
  return {
    format: 'word',
    topicLabel: profile === 'linas' ? 'Žodžių dėlionė' : 'Žinios ir žodžiai',
    prompt: `Įrašyk žodį: ${item.hint}\nUžuomina: ${item.masked}`,
    answer: item.answer,
    acceptedAnswers,
    letterBank: buildLetterBank(item.answer, rng),
    answerDisplay: item.answer,
    explanation: item.explanation
  };
}

// ==================== 3. NELYGYBĖS IR TIESA/MELAS (~20%) ====================
const TRUE_FALSE_BANK = {
  linas: [
    { q: 'Saulė yra didžiulė karšta žvaigždė.', ans: 0, exp: 'Tiesa! Saulė yra mūsų artimiausia žvaigždė.' },
    { q: 'Žiemą medžiai visuomet žaliuoja ir krauna obuolius.', ans: 1, exp: 'Melas! Žiemą lapuočiai medžiai būna be lapų.' },
    { q: 'Prieš einant per gatvę perėja reikia pažiūrėti į kairę ir į dešinę.', ans: 0, exp: 'Tiesa! Tai svarbiausia saugaus eismo taisyklė.' },
    { q: 'Metuose yra 12 mėnesių.', ans: 0, exp: 'Tiesa! Metai turi 12 mėnesių.' },
    { q: 'Vorai turi 4 kojas.', ans: 1, exp: 'Melas! Vorai turi 8 kojas.' },
    { q: '1 euras yra lygus 100 centų.', ans: 0, exp: 'Tiesa! 1 € = 100 ct.' }
  ],
  lukas: [
    { q: 'Žemė apsisuka aplink Saulę per vienus metus (apie 365 dienas).', ans: 0, exp: 'Tiesa! Tai Žemės kelionė aplink Saulę.' },
    { q: '1 kilometras yra lygus 100 metrų.', ans: 1, exp: 'Melas! 1 km = 1000 m.' },
    { q: 'Mėnulyje gravitacija yra mažesnė nei Žemėje, todėl ten šoktume aukščiau.', ans: 0, exp: 'Tiesa! Mėnulio trauka apie 6 kartus silpnesnė.' },
    { q: 'Stačiakampio visi keturi kampai yra statūs (90°).', ans: 0, exp: 'Tiesa! Stačiakampis turi 4 stačiuosius kampus.' },
    { q: 'Garso bangos kosmose be oro sklinda greičiau nei vandenynų vandenyje.', ans: 1, exp: 'Melas! Vakuume be oro garsas išvis nesklinda.' },
    { q: 'Slaptažodį internetu galima siųsti nepažįstamiems draugams žaidime.', ans: 1, exp: 'Melas! Slaptažodžiai yra slapti – jų niekam nesiunčiame.' }
  ]
};

function generateInequalityOrTF(profile, rng) {
  if (rng() < 0.55) {
    let leftText;
    let leftVal;
    let rightVal;
    if (profile === 'linas') {
      const a = randInt(4, 12, rng);
      const b = randInt(3, 10, rng);
      leftVal = a + b;
      leftText = `${a} + ${b}`;
      rightVal = leftVal + pick([-2, -1, 0, 1, 2], rng);
    } else {
      const a = randInt(3, 9, rng);
      const b = randInt(4, 9, rng);
      leftVal = a * b;
      leftText = `${a} × ${b}`;
      rightVal = leftVal + pick([-5, -2, 0, 2, 5], rng);
    }
    const correctIndex = leftVal < rightVal ? 0 : leftVal === rightVal ? 1 : 2;
    const sym = ['<', '=', '>'][correctIndex];
    return {
      format: 'inequality',
      topicLabel: 'Nelygybės',
      prompt: `Palygink ir pasirink tinkamą ženklą:\n${leftText}  [ ? ]  ${rightVal}`,
      options: ['<', '=', '>'],
      correctIndex,
      answerDisplay: sym,
      explanation: `${leftText} = ${leftVal}, todėl ${leftVal} ${sym} ${rightVal}.`
    };
  }

  const tf = pick(TRUE_FALSE_BANK[profile], rng);
  return {
    format: 'true_false',
    topicLabel: 'Tiesa ar Melas?',
    prompt: tf.q,
    options: ['Tiesa', 'Melas'],
    correctIndex: tf.ans,
    answerDisplay: tf.ans === 0 ? 'Tiesa' : 'Melas',
    explanation: tf.exp
  };
}

// ==================== 4. VIZUALUS A/B/C/D IŠ EDU-BANK (~20%) ====================
function generateVisualChoiceQuestion(profile, rng, recentIds = []) {
  let chosen = null;
  for (let i = 0; i < 6; i++) {
    const candidate = generateTask(profile, { rng, recentIds });
    chosen = candidate;
    if (candidate.visualSpec) break;
  }
  return {
    format: 'choice',
    id: chosen.id,
    subject: chosen.subject || (chosen.domain === 'math' ? 'math' : 'science'),
    topicLabel: chosen.topicLabel || 'Vizuali užduotis',
    prompt: chosen.prompt,
    visualSpec: chosen.visualSpec || null,
    options: chosen.options,
    correctIndex: chosen.correctIndex,
    answerDisplay: chosen.options[chosen.correctIndex],
    explanation: chosen.explanation || ''
  };
}

export function generatePowerQuizQuestion(profileOrGrade, opts = {}) {
  const profile = normalizeProfile(profileOrGrade);
  const rng = typeof opts.rng === 'function' ? opts.rng : Math.random;
  let format = opts.forcedFormat || null;

  if (!format) {
    const r = rng();
    if (r < 0.45) format = 'number';
    else if (r < 0.60) format = 'word_time';
    else if (r < 0.80) format = 'ineq_tf';
    else format = 'choice';
  }

  if (format === 'number') return generateNumericQuestion(profile, rng);
  if (format === 'word_time' || format === 'word' || format === 'time') {
    return generateWordOrTimeQuestion(profile, rng);
  }
  if (format === 'ineq_tf' || format === 'inequality' || format === 'true_false') {
    return generateInequalityOrTF(profile, rng);
  }
  return generateVisualChoiceQuestion(profile, rng, opts.recentIds || []);
}

// ==================== PROGRESUOJANTI 5 -> 10 VIKTORINOS SESIJA ====================
export class PowerQuizSession {
  constructor(profileOrGrade, opts = {}) {
    this.profile = normalizeProfile(profileOrGrade);
    this.rng = typeof opts.rng === 'function' ? opts.rng : Math.random;
    this.stage = 1; // 1 = 5 klausimai, 2 = iki 10 klausimų
    this.totalAnswered = 0;
    this.correctCount = 0;
    this.recentIds = [];
    this.currentQuestion = null;

    // Užtikriname įvairų 5 klausimų rinkinį kiekviename etape
    this.stage1Plan = shuffle(['number', 'number', 'word_time', 'ineq_tf', 'choice'], this.rng);
    this.stage2Plan = shuffle(['number', 'number', 'word_time', 'ineq_tf', 'choice'], this.rng);
  }

  nextQuestion() {
    const plan = this.stage === 1 ? this.stage1Plan : this.stage2Plan;
    const idx = this.stage === 1 ? this.totalAnswered : this.totalAnswered - 5;
    const forcedFormat = plan[idx] || null;
    const q = generatePowerQuizQuestion(this.profile, {
      rng: this.rng,
      forcedFormat,
      recentIds: this.recentIds
    });
    if (q.id) {
      this.recentIds.push(q.id);
      if (this.recentIds.length > 20) this.recentIds.shift();
    }
    this.currentQuestion = q;
    return q;
  }

  continueToStage2() {
    this.stage = 2;
  }

  submitAnswer(userInput) {
    if (!this.currentQuestion) return null;
    const q = this.currentQuestion;
    const isCorrect = validatePowerQuizAnswer(q, userInput);
    this.totalAnswered += 1;
    if (isCorrect) this.correctCount += 1;

    const inferredSubject =
      q.subject ||
      (q.format === 'word'
        ? 'lithuanian'
        : q.format === 'true_false'
          ? 'science'
          : 'math');
    const resolvedUserAnswer =
      typeof userInput === 'number' && Array.isArray(q.options)
        ? String(q.options[userInput] ?? userInput)
        : String(userInput ?? '');

    recordAnswer({
      profileId: this.profile,
      grade: getGrade(this.profile),
      gameId: 'pinbolas',
      subject: inferredSubject,
      topicLabel: q.topicLabel || 'Galių Viktorina',
      inputType: q.format || 'choice',
      prompt: q.prompt || '',
      userAnswer: resolvedUserAnswer,
      correctAnswer: String(q.answerDisplay ?? q.answer ?? ''),
      isCorrect,
      explanation: q.explanation || ''
    });

    const targetCount = this.stage === 1 ? 5 : 10;
    const stageDone = this.totalAnswered >= targetCount;

    let canClaimTier1 = false;
    let canClaimLegend = false;
    if (stageDone && this.stage === 1) {
      canClaimTier1 = this.correctCount >= 4;
    } else if (stageDone && this.stage === 2) {
      canClaimLegend = this.correctCount >= 8;
      canClaimTier1 = this.correctCount >= 6 && this.correctCount < 8;
    }

    return {
      isCorrect,
      answerDisplay: q.answerDisplay,
      explanation: q.explanation,
      totalAnswered: this.totalAnswered,
      correctCount: this.correctCount,
      targetCount,
      stage: this.stage,
      stageDone,
      canClaimTier1,
      canClaimLegend
    };
  }
}

// ==================== INTERAKTYVUS MODALAS SU KLAVIATŪRA ====================
export class PowerQuizUI {
  constructor() {
    this.modal = document.getElementById('modal-power-quiz');
    this.badgeEl = document.getElementById('pq-badge');
    this.progressEl = document.getElementById('pq-progress');
    this.scoreEl = document.getElementById('pq-score');
    this.topicEl = document.getElementById('pq-topic');
    this.visualEl = document.getElementById('pq-visual');
    this.promptEl = document.getElementById('pq-prompt');
    this.inputDisplayWrap = document.getElementById('pq-input-wrap');
    this.inputDisplayEl = document.getElementById('pq-input-display');
    this.inputUnitEl = document.getElementById('pq-input-unit');
    this.controlsEl = document.getElementById('pq-controls');
    this.feedbackEl = document.getElementById('pq-feedback');
    this.explanationEl = document.getElementById('pq-explanation');
    this.nextBtn = document.getElementById('pq-next-btn');
    this.milestonePanel = document.getElementById('pq-milestone');
    this.milestoneTitle = document.getElementById('pq-milestone-title');
    this.milestoneSub = document.getElementById('pq-milestone-sub');
    this.powersGrid = document.getElementById('pq-powers-grid');
    this.riskBtn = document.getElementById('pq-risk-btn');
    this.finishBtn = document.getElementById('pq-finish-btn');
    this.questionBody = document.getElementById('pq-question-body');

    this.session = null;
    this.onComplete = null;
    this.isOpen = false;
    this.answeredCurrent = false;
    this.typedValue = '';
    this._keyHandler = null;
  }

  open(profile, onComplete) {
    if (!this.modal) return;
    this.session = new PowerQuizSession(profile);
    this.onComplete = typeof onComplete === 'function' ? onComplete : null;
    this.isOpen = true;
    this.answeredCurrent = false;
    this.typedValue = '';

    setTaskPaused(true, 'pinball_quiz');
    this._attachKeyboard();
    this.modal.classList.remove('hidden');
    this._showNextQuestion();
  }

  _close(result) {
    this.isOpen = false;
    this._detachKeyboard();
    this.modal?.classList.add('hidden');
    setTaskPaused(false, 'pinball_quiz');
    const cb = this.onComplete;
    this.onComplete = null;
    this.session = null;
    if (cb) cb(result);
  }

  _attachKeyboard() {
    if (this._keyHandler || typeof window === 'undefined') return;
    this._keyHandler = (e) => {
      if (!this.isOpen || !this.session) return;
      if (!this.milestonePanel.classList.contains('hidden')) return;

      const q = this.session.currentQuestion;
      if (!q) return;

      if (this.answeredCurrent) {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.nextBtn?.click();
        }
        return;
      }

      if (q.format === 'number' || q.format === 'time' || q.format === 'word') {
        if (e.key === 'Backspace') {
          e.preventDefault();
          this.typedValue = this.typedValue.slice(0, -1);
          this._refreshTypedDisplay();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          if (this.typedValue.trim().length > 0) {
            this._handleSubmit(this.typedValue);
          }
        } else if (q.format === 'number' && /^[0-9]$/.test(e.key)) {
          e.preventDefault();
          if (this.typedValue.length < 6) {
            this.typedValue += e.key;
            this._refreshTypedDisplay();
          }
        } else if (q.format === 'time' && /^[0-9:]$/.test(e.key)) {
          e.preventDefault();
          if (this.typedValue.length < 5) {
            this.typedValue += e.key;
            this._refreshTypedDisplay();
          }
        } else if (q.format === 'word' && /^[a-zA-ZąčęėįšųūžĄČĘĖĮŠŲŪŽ]$/.test(e.key)) {
          e.preventDefault();
          if (this.typedValue.length < 14) {
            this.typedValue += e.key.toUpperCase();
            this._refreshTypedDisplay();
          }
        }
      }
    };
    window.addEventListener('keydown', this._keyHandler);
  }

  _detachKeyboard() {
    if (!this._keyHandler || typeof window === 'undefined') return;
    window.removeEventListener('keydown', this._keyHandler);
    this._keyHandler = null;
  }

  _refreshTypedDisplay() {
    if (!this.inputDisplayEl) return;
    this.inputDisplayEl.textContent = this.typedValue || '_';
  }

  _showNextQuestion() {
    const q = this.session.nextQuestion();
    this.answeredCurrent = false;
    this.typedValue = '';

    this.questionBody.classList.remove('hidden');
    this.milestonePanel.classList.add('hidden');
    this.feedbackEl.classList.add('hidden');
    this.explanationEl.classList.add('hidden');
    this.nextBtn.classList.add('hidden');

    const target = this.session.stage === 1 ? 5 : 10;
    this.badgeEl.textContent =
      this.session.stage === 1 ? '⚡ GALIŲ VIKTORINA (1 ETAPAS)' : '🔥 SUPER-MULTIBALL IŠŠŪKIS';
    this.progressEl.textContent = `Klausimas: ${this.session.totalAnswered + 1} / ${target}`;
    this.scoreEl.textContent = `Teisingai: ${this.session.correctCount}`;
    this.topicEl.textContent = q.topicLabel;
    this.promptEl.textContent = q.prompt;

    if (q.visualSpec) {
      renderTaskVisual(this.visualEl, q.visualSpec);
      this.visualEl.classList.remove('hidden');
    } else {
      this.visualEl.innerHTML = '';
      this.visualEl.classList.add('hidden');
    }

    this.controlsEl.innerHTML = '';

    if (q.format === 'number' || q.format === 'time') {
      this.inputDisplayWrap.classList.remove('hidden');
      this.inputUnitEl.textContent = q.unitHint || '';
      this._refreshTypedDisplay();
      this._renderNumericKeypad(q.format === 'time');
    } else if (q.format === 'word') {
      this.inputDisplayWrap.classList.remove('hidden');
      this.inputUnitEl.textContent = '';
      this._refreshTypedDisplay();
      this._renderWordKeypad(q.letterBank || []);
    } else {
      this.inputDisplayWrap.classList.add('hidden');
      this._renderOptionButtons(q.options || []);
    }
  }

  _renderNumericKeypad(includeColon) {
    const grid = document.createElement('div');
    grid.className = 'pq-keypad-grid';
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', includeColon ? ':' : '⌫', '0', '⌫'];
    if (includeColon) {
      // Kad būtų 12 mygtukų ir ⌫ + : + Patvirtinti
      keys[9] = ':';
    } else {
      keys[9] = 'C';
    }

    keys.forEach((k) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pq-key-btn';
      btn.textContent = k;
      btn.addEventListener('click', () => {
        if (this.answeredCurrent) return;
        if (k === '⌫') {
          this.typedValue = this.typedValue.slice(0, -1);
        } else if (k === 'C') {
          this.typedValue = '';
        } else if (this.typedValue.length < 6) {
          this.typedValue += k;
        }
        this._refreshTypedDisplay();
      });
      grid.appendChild(btn);
    });

    const submitBtn = document.createElement('button');
    submitBtn.type = 'button';
    submitBtn.className = 'pq-submit-btn';
    submitBtn.textContent = '✓ Patvirtinti atsakymą';
    submitBtn.addEventListener('click', () => {
      if (!this.answeredCurrent && this.typedValue.trim()) {
        this._handleSubmit(this.typedValue);
      }
    });

    this.controlsEl.appendChild(grid);
    this.controlsEl.appendChild(submitBtn);
  }

  _renderWordKeypad(letterBank) {
    const tray = document.createElement('div');
    tray.className = 'pq-letter-tray';

    letterBank.forEach((ch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pq-letter-btn';
      btn.textContent = ch;
      btn.addEventListener('click', () => {
        if (this.answeredCurrent || this.typedValue.length >= 14) return;
        this.typedValue += ch;
        this._refreshTypedDisplay();
      });
      tray.appendChild(btn);
    });

    const row = document.createElement('div');
    row.className = 'pq-word-actions';

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'pq-key-btn';
    backBtn.textContent = '⌫ Ištrinti';
    backBtn.addEventListener('click', () => {
      if (this.answeredCurrent) return;
      this.typedValue = this.typedValue.slice(0, -1);
      this._refreshTypedDisplay();
    });

    const submitBtn = document.createElement('button');
    submitBtn.type = 'button';
    submitBtn.className = 'pq-submit-btn';
    submitBtn.textContent = '✓ Patvirtinti';
    submitBtn.addEventListener('click', () => {
      if (!this.answeredCurrent && this.typedValue.trim()) {
        this._handleSubmit(this.typedValue);
      }
    });

    row.appendChild(backBtn);
    row.appendChild(submitBtn);
    this.controlsEl.appendChild(tray);
    this.controlsEl.appendChild(row);
  }

  _renderOptionButtons(options) {
    const grid = document.createElement('div');
    grid.className = options.length <= 3 ? 'pq-options-row' : 'pq-options-grid';

    options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt-btn';
      btn.textContent = String(opt);
      btn.addEventListener('click', () => {
        if (!this.answeredCurrent) {
          this._handleSubmit(idx, btn, grid);
        }
      });
      grid.appendChild(btn);
    });

    this.controlsEl.appendChild(grid);
  }

  _handleSubmit(input, clickedBtn = null, optionGrid = null) {
    this.answeredCurrent = true;
    const outcome = this.session.submitAnswer(input);
    const q = this.session.currentQuestion;

    if (optionGrid) {
      optionGrid.querySelectorAll('button').forEach((b, idx) => {
        b.disabled = true;
        if (idx === q.correctIndex) b.classList.add('is-correct');
      });
      if (!outcome.isCorrect && clickedBtn) clickedBtn.classList.add('is-wrong');
    } else {
      this.controlsEl.querySelectorAll('button').forEach((b) => {
        b.disabled = true;
      });
    }

    this.scoreEl.textContent = `Teisingai: ${outcome.correctCount}`;

    this.feedbackEl.classList.remove('hidden', 'is-success', 'is-wrong');
    if (outcome.isCorrect) {
      this.feedbackEl.classList.add('is-success');
      this.feedbackEl.textContent = `✅ Teisingai! (${outcome.answerDisplay})`;
    } else {
      this.feedbackEl.classList.add('is-wrong');
      this.feedbackEl.textContent = `❌ Neteisingai! Teisingas atsakymas: ${outcome.answerDisplay}`;
    }

    if (outcome.explanation) {
      this.explanationEl.textContent = `💡 ${outcome.explanation}`;
      this.explanationEl.classList.remove('hidden');
    }

    this.nextBtn.textContent = outcome.stageDone ? 'Žiūrėti prizą →' : 'Kitas klausimas →';
    this.nextBtn.classList.remove('hidden');
    this.nextBtn.onclick = () => {
      if (outcome.stageDone) {
        this._showMilestone(outcome);
      } else {
        this._showNextQuestion();
      }
    };
  }

  _showMilestone(outcome) {
    this.questionBody.classList.add('hidden');
    this.milestonePanel.classList.remove('hidden');
    this.powersGrid.innerHTML = '';
    this.riskBtn.classList.add('hidden');
    this.finishBtn.classList.add('hidden');

    const basePoints = outcome.correctCount * 250;

    if (outcome.stage === 1 && outcome.canClaimTier1) {
      this.milestoneTitle.textContent = `🎉 ŠAUNUOLIS! ${outcome.correctCount} / 5 TEISINGAI!`;
      this.milestoneSub.textContent =
        'Pasirink 1-ojo lygio Kamuoliuko Galią dabar ARBA rizikuok iki 10 klausimų dėl Legendinio Super-Multiball!';

      TIER1_POWER_IDS.forEach((pid) => {
        const p = BALL_POWERS[pid];
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'pq-power-card';
        card.style.borderColor = p.color;
        card.innerHTML = `
          <span class="pq-power-icon">${p.icon}</span>
          <strong>${p.name}</strong>
          <small>${p.desc}</small>
        `;
        card.addEventListener('click', () => {
          this._close({
            powerId: p.id,
            bonusPoints: basePoints + 500,
            correctCount: outcome.correctCount,
            totalAnswered: outcome.totalAnswered
          });
        });
        this.powersGrid.appendChild(card);
      });

      this.riskBtn.classList.remove('hidden');
      this.riskBtn.onclick = () => {
        this.session.continueToStage2();
        this._showNextQuestion();
      };
      return;
    }

    if (outcome.stage === 2 && outcome.canClaimLegend) {
      const legend = BALL_POWERS.rainbow_multiball;
      this.milestoneTitle.textContent = `🌈 LEGENDINIS REZULTATAS! ${outcome.correctCount} / 10!`;
      this.milestoneSub.textContent =
        'Atrakinai Vaivorykštės Super-Multiball (3 kamuoliukai + ×3 taškai + 15s Ball Save) ir +3 000 premiją!';
      this.finishBtn.textContent = '🌈 AKTYVUOTI SUPER-MULTIBALL!';
      this.finishBtn.classList.remove('hidden');
      this.finishBtn.onclick = () => {
        this._close({
          powerId: legend.id,
          bonusPoints: basePoints + 3000,
          correctCount: outcome.correctCount,
          totalAnswered: outcome.totalAnswered
        });
      };
      return;
    }

    if (outcome.stage === 2 && outcome.canClaimTier1) {
      this.milestoneTitle.textContent = `👏 PUIKIAI! ${outcome.correctCount} / 10 TEISINGAI!`;
      this.milestoneSub.textContent = 'Išsirink vieną iš 1-ojo lygio Kamuoliuko Galių!';
      TIER1_POWER_IDS.forEach((pid) => {
        const p = BALL_POWERS[pid];
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'pq-power-card';
        card.style.borderColor = p.color;
        card.innerHTML = `
          <span class="pq-power-icon">${p.icon}</span>
          <strong>${p.name}</strong>
          <small>${p.desc}</small>
        `;
        card.addEventListener('click', () => {
          this._close({
            powerId: p.id,
            bonusPoints: basePoints + 700,
            correctCount: outcome.correctCount,
            totalAnswered: outcome.totalAnswered
          });
        });
        this.powersGrid.appendChild(card);
      });
      return;
    }

    // Nepakako teisingų atsakymų galiai
    this.milestoneTitle.textContent = `👍 VIKTORINA BAIGTA (${outcome.correctCount} / ${outcome.totalAnswered})`;
    this.milestoneSub.textContent = `Gavai +${basePoints} premijos taškų! Kitą kartą atsakyk bent 4/5 ir laimėk Kamuoliuko Galią!`;
    this.finishBtn.textContent = '🚀 Grįžti į pinbolą';
    this.finishBtn.classList.remove('hidden');
    this.finishBtn.onclick = () => {
      this._close({
        powerId: null,
        bonusPoints: basePoints,
        correctCount: outcome.correctCount,
        totalAnswered: outcome.totalAnswered
      });
    };
  }
}
