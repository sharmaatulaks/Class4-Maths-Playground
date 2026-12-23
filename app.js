/* =========================================================================
   Maths Playground — Class 4 Practice (Decimals, Measurements & Perimeter)
   CBSE / NCERT aligned • Dynamic question generator • Interactive Learn Lab
   ========================================================================= */

const STORE_KEY = 'maths_playground_c4_v1';
const DEFAULT_KID_NAME = 'Vidvaan';

// ───────────────────── STATE & STORAGE ─────────────────────
function defaultState() {
  return {
    profileSet: false,
    kidName: DEFAULT_KID_NAME,
    avatar: '🦁',
    sound: true,
    stars: 0,
    streak: 0,
    bestStreak: 0,
    totalAnswered: 0,
    totalCorrect: 0,
    topics: {
      decimals: { answered: 0, correct: 0 },
      measurements: { answered: 0, correct: 0 },
      perimeter: { answered: 0, correct: 0 }
    },
    history: [],
    missedBank: []
  };
}

let state = loadState();
let homeDiff = 'easy';
let homeCount = 10;

// Active Quiz State
let quiz = {
  topic: 'mixed',
  diff: 'easy',
  questions: [],
  idx: 0,
  score: 0,
  sessionStreak: 0,
  sessionBestStreak: 0,
  wrongQuestions: [],
  answered: false,
  isRetry: false
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return {
      ...defaultState(),
      ...parsed,
      topics: { ...defaultState().topics, ...(parsed.topics || {}) }
    };
  } catch (_) {
    return defaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (_) {}
}

// ───────────────────── HELPERS ─────────────────────
const randInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = arr => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const roundClean = n => {
  const v = Math.round(n * 10000) / 10000;
  return Number.isInteger(v) ? String(v) : String(v).replace(/\.?0+$/, '');
};
const normalizeNumStr = s => String(s || '').trim().replace(/,/g, '').replace(/\s+/g, '');

function answersMatch(userRaw, correctRaw) {
  const u = normalizeNumStr(userRaw);
  const c = normalizeNumStr(correctRaw);
  if (!u) return false;
  if (u.toLowerCase() === c.toLowerCase()) return true;
  const un = Number(u);
  const cn = Number(c);
  if (!Number.isNaN(un) && !Number.isNaN(cn) && Math.abs(un - cn) < 1e-6) return true;
  return false;
}

function buildNumericOptions(correct, stepCandidates = [1, 2, 5, 10]) {
  const cNum = Number(correct);
  const set = new Set([roundClean(cNum)]);
  let guard = 0;
  while (set.size < 4 && guard < 40) {
    guard++;
    const step = pick(stepCandidates);
    const sign = Math.random() < 0.5 ? 1 : -1;
    let cand = Math.round((cNum + sign * step * randInt(1, 2)) * 1000) / 1000;
    if (cand <= 0) cand = Math.round((cNum + step * randInt(1, 3)) * 1000) / 1000;
    if (cand !== cNum) set.add(roundClean(cand));
  }
  return shuffle([...set]);
}

// ───────────────────── SOUND & CONFETTI ─────────────────────
let audioCtx = null;
function playTone(type) {
  if (!state.sound) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;
    const notes = type === 'ok' ? [523.25, 659.25, 783.99] : type === 'fanfare' ? [523.25, 659.25, 783.99, 1046.5] : [260, 210];
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type === 'no' ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.25);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.26);
    });
  } catch (_) {}
}

function toggleSound() {
  state.sound = !state.sound;
  saveState();
  document.getElementById('soundToggleBtn').textContent = state.sound ? '🔊' : '🔇';
}

function launchConfetti(burst = 45) {
  const cv = document.getElementById('confettiCanvas');
  if (!cv) return;
  cv.width = window.innerWidth;
  cv.height = window.innerHeight;
  const ctx = cv.getContext('2d');
  const colors = ['#0ea5e9', '#f59e0b', '#10b981', '#f43f5e', '#8b5cf6', '#fde047'];
  const pieces = Array.from({ length: burst }, () => ({
    x: Math.random() * cv.width,
    y: -10 - Math.random() * 60,
    w: 7 + Math.random() * 7,
    h: 5 + Math.random() * 5,
    vx: -2 + Math.random() * 4,
    vy: 3 + Math.random() * 4.5,
    rot: Math.random() * 360,
    vr: -6 + Math.random() * 12,
    c: pick(colors),
    life: 85 + Math.random() * 40
  }));
  let frame = 0;
  function tick() {
    frame++;
    ctx.clearRect(0, 0, cv.width, cv.height);
    pieces.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.rot += p.vr;
      p.life--;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.fillStyle = p.c;
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 30));
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    if (frame < 130 && pieces.some(p => p.life > 0)) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, cv.width, cv.height);
  }
  requestAnimationFrame(tick);
}

// ───────────────────── SVG VISUAL GENERATORS ─────────────────────
function svgDecimalGrid(shadedCount, size = 170) {
  const cell = size / 10;
  let rects = '';
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
      const idx = r * 10 + c;
      const fill = idx < shadedCount ? '#0ea5e9' : '#f1f5f9';
      rects += `<rect x="${c * cell}" y="${r * cell}" width="${cell - 1}" height="${cell - 1}" rx="2" fill="${fill}" stroke="#cbd5e1" stroke-width="0.6"/>`;
    }
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="10 by 10 decimal grid">${rects}</svg>`;
}

function svgRuler(cmValue) {
  const maxCm = Math.max(10, Math.ceil(cmValue / 5) * 5);
  const w = 310;
  const h = 68;
  const pad = 20;
  const span = w - pad * 2;
  let ticks = '';
  for (let i = 0; i <= maxCm; i++) {
    const x = pad + (i / maxCm) * span;
    ticks += `<line x1="${x}" y1="22" x2="${x}" y2="38" stroke="#0f3c6e" stroke-width="1.5"/>`;
    if (maxCm <= 15 || i % 2 === 0 || i === maxCm) {
      ticks += `<text x="${x}" y="53" text-anchor="middle" font-family="Nunito,sans-serif" font-size="10" font-weight="800" fill="#0f3c6e">${i}</text>`;
    }
  }
  const barW = (cmValue / maxCm) * span;
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
    <rect x="${pad}" y="6" width="${barW}" height="12" rx="6" fill="#f59e0b" stroke="#b45309" stroke-width="1.5"/>
    <rect x="8" y="22" width="${w - 16}" height="38" rx="7" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
    ${ticks}
  </svg>`;
}

function svgBeaker(fillFraction, labelTop) {
  const fillH = Math.max(10, Math.min(84, Math.round(fillFraction * 84)));
  const y = 104 - fillH;
  return `<svg width="120" height="122" viewBox="0 0 120 122" xmlns="http://www.w3.org/2000/svg">
    <rect x="26" y="16" width="68" height="90" rx="8" fill="#f8fafc" stroke="#0284c7" stroke-width="3"/>
    <rect x="29" y="${y}" width="62" height="${fillH}" rx="4" fill="#38bdf8" opacity="0.85"/>
    <line x1="26" y1="38" x2="40" y2="38" stroke="#0f3c6e" stroke-width="1.5"/>
    <line x1="26" y1="62" x2="40" y2="62" stroke="#0f3c6e" stroke-width="1.5"/>
    <line x1="26" y1="84" x2="40" y2="84" stroke="#0f3c6e" stroke-width="1.5"/>
    <text x="60" y="119" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="11.5" font-weight="700" fill="#0f3c6e">${labelTop}</text>
  </svg>`;
}

function svgRectShape(L, B, unit = 'cm', isSquare = false) {
  const rw = isSquare ? 130 : 190;
  const rh = isSquare ? 130 : Math.max(76, Math.min(130, Math.round((B / L) * 190)));
  const x = (280 - rw) / 2;
  const y = (180 - rh) / 2;
  return `<svg width="280" height="180" viewBox="0 0 280 180" xmlns="http://www.w3.org/2000/svg">
    <rect x="${x}" y="${y}" width="${rw}" height="${rh}" rx="6" fill="#ede9fe" stroke="#7c3aed" stroke-width="4"/>
    <text x="${x + rw / 2}" y="${y - 10}" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="15" font-weight="700" fill="#4c1d95">${L} ${unit}</text>
    <text x="${x + rw + 12}" y="${y + rh / 2 + 5}" text-anchor="start" font-family="Fredoka,sans-serif" font-size="15" font-weight="700" fill="#4c1d95">${isSquare ? L : B} ${unit}</text>
    ${isSquare ? `<text x="${x + rw / 2}" y="${y + rh / 2 + 6}" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="13" font-weight="700" fill="#6d28d9">Square</text>` : ''}
  </svg>`;
}

function svgTriangleShape(a, b, c, unit = 'cm') {
  return `<svg width="270" height="165" viewBox="0 0 270 165" xmlns="http://www.w3.org/2000/svg">
    <polygon points="135,20 45,134 225,134" fill="#d1fae5" stroke="#059669" stroke-width="4" stroke-linejoin="round"/>
    <text x="72" y="75" text-anchor="end" font-family="Fredoka,sans-serif" font-size="14" font-weight="700" fill="#065f46">${a} ${unit}</text>
    <text x="198" y="75" text-anchor="start" font-family="Fredoka,sans-serif" font-size="14" font-weight="700" fill="#065f46">${b} ${unit}</text>
    <text x="135" y="155" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="14" font-weight="700" fill="#065f46">${c} ${unit}</text>
  </svg>`;
}

// ───────────────────── DYNAMIC QUESTION GENERATORS ─────────────────────
function genDecimalQuestion(diff) {
  const modes = diff === 'easy'
    ? ['grid', 'wholePart', 'decPart', 'fracToDec', 'placeValue']
    : diff === 'medium'
      ? ['grid', 'fracToDec', 'power10', 'compare', 'addDec', 'decToFrac']
      : ['power10', 'addDec', 'subDec', 'compare', 'wordDec', 'placeValue'];

  const mode = pick(modes);
  const asMcq = Math.random() < 0.62;

  if (mode === 'grid') {
    const shaded = diff === 'easy' ? pick([10, 20, 30, 40, 50, 60, 70, 80, 90, 25, 35, 45, 75]) : randInt(11, 94);
    const ans = roundClean(shaded / 100);
    return {
      topic: 'decimals',
      format: asMcq ? 'mcq' : 'blank',
      prompt: 'What decimal number is shown by the shaded squares?',
      svg: svgDecimalGrid(shaded),
      answer: ans,
      unit: '',
      options: buildNumericOptions(shaded / 100, [0.1, 0.05, 0.01]),
      hint: 'Count shaded squares out of 100 total squares!',
      steps: `There are <strong>${shaded}</strong> shaded squares out of <strong>100</strong>.<br>As a fraction: <code>${shaded}/100</code>.<br>As a decimal: move the dot 2 steps left → <strong>${ans}</strong>.`
    };
  }

  if (mode === 'wholePart') {
    const w = randInt(2, 89);
    const d = randInt(1, 9);
    const num = `${w}.${d}`;
    return {
      topic: 'decimals',
      format: asMcq ? 'mcq' : 'blank',
      prompt: `In the decimal number <strong>${num}</strong>, what is the <strong>whole number part</strong>?`,
      svg: '',
      answer: String(w),
      unit: '',
      options: buildNumericOptions(w, [1, 10, d === w ? 2 : 3]),
      hint: 'The whole number part sits to the LEFT of the decimal point (.).',
      steps: `Split <strong>${num}</strong> at the dot:<br>• LEFT of dot (Whole part) = <strong>${w}</strong><br>• RIGHT of dot (Decimal part) = ${d} tenths.`
    };
  }

  if (mode === 'decPart') {
    const w = randInt(1, 45);
    const t = randInt(1, 9);
    const h = randInt(1, 9);
    const num = `${w}.${t}${h}`;
    const askH = diff !== 'easy' && Math.random() < 0.5;
    const targetName = askH ? 'hundredths' : 'tenths';
    const targetDigit = askH ? h : t;
    const opts = [...new Set([String(t), String(h), String(w % 10), String((targetDigit + 2) % 10)])];
    while (opts.length < 4) opts.push(String((targetDigit + opts.length + 1) % 10));
    return {
      topic: 'decimals',
      format: 'mcq',
      prompt: `In <strong>${num}</strong>, which digit is in the <strong>${targetName}</strong> place?`,
      svg: '',
      answer: String(targetDigit),
      unit: '',
      options: shuffle(opts.slice(0, 4)),
      hint: askH
        ? 'Hundredths is the SECOND digit to the right of the decimal point.'
        : 'Tenths is the FIRST digit to the right of the decimal point.',
      steps: `In <strong>${num}</strong>:<br>• ${t} is 1st after the dot → Tenths (${t}/10)<br>• ${h} is 2nd after the dot → Hundredths (${h}/100)<br>Answer: <strong>${targetDigit}</strong>.`
    };
  }

  if (mode === 'fracToDec') {
    const isHund = diff !== 'easy' && Math.random() < 0.55;
    const denom = isHund ? 100 : 10;
    const numer = isHund ? randInt(12, 97) : randInt(1, 9);
    const ans = roundClean(numer / denom);
    return {
      topic: 'decimals',
      format: asMcq ? 'mcq' : 'blank',
      prompt: `Write the fraction <strong>${numer}/${denom}</strong> as a decimal number.`,
      svg: '',
      answer: ans,
      unit: '',
      options: buildNumericOptions(numer / denom, isHund ? [0.1, 0.01, 0.05] : [0.1, 0.2]),
      hint: isHund ? 'Dividing by 100 moves the decimal point 2 places left.' : 'Dividing by 10 moves the decimal point 1 place left.',
      steps: `<code>${numer} ÷ ${denom}</code>:<br>${denom} has <strong>${isHund ? 2 : 1} zero(s)</strong>, so move the dot <strong>${isHund ? 2 : 1} place(s) left</strong> → <strong>${ans}</strong>.`
    };
  }

  if (mode === 'decToFrac') {
    const t = randInt(1, 9);
    const h = randInt(1, 9);
    const val = `0.${t}${h}`;
    return {
      topic: 'decimals',
      format: 'mcq',
      prompt: `Which fraction equals <strong>${val}</strong>?`,
      svg: '',
      answer: `${t * 10 + h}/100`,
      unit: '',
      options: shuffle([
        `${t * 10 + h}/100`,
        `${t * 10 + h}/10`,
        `${t}/100`,
        `${h}/10`
      ]),
      hint: 'Count how many digits are after the decimal point!',
      steps: `<strong>${val}</strong> has <strong>2 digits</strong> after the dot → denominator is <strong>100</strong>.<br>So ${val} = <strong>${t * 10 + h}/100</strong>.`
    };
  }

  if (mode === 'placeValue') {
    const w = randInt(1, 9);
    const t = randInt(1, 9);
    const h = randInt(1, 9);
    const num = `${w}.${t}${h}`;
    const askH = diff === 'challenge' || Math.random() < 0.5;
    const ans = askH ? roundClean(h / 100) : roundClean(t / 10);
    return {
      topic: 'decimals',
      format: 'mcq',
      prompt: `What is the place value of <strong>${askH ? h : t}</strong> in <strong>${num}</strong>?`,
      svg: '',
      answer: ans,
      unit: '',
      options: shuffle([roundClean(h / 100), roundClean(t / 10), String(askH ? h : t), `${askH ? h : t}0`]).filter((v, i, a) => a.indexOf(v) === i).length === 4
        ? shuffle([roundClean(h / 100), roundClean(t / 10), String(askH ? h : t), `${askH ? h : t}0`])
        : buildNumericOptions(Number(ans), [0.1, 0.01, 1]),
      hint: askH ? '2nd digit after the dot is in the Hundredths place.' : '1st digit after the dot is in the Tenths place.',
      steps: `In <strong>${num}</strong>: <code>${w} + ${t}/10 + ${h}/100</code>.<br>So <strong>${askH ? h : t}</strong> = <strong>${ans}</strong>.`
    };
  }

  if (mode === 'power10') {
    const ops = diff === 'medium'
      ? [{ f: 10, op: '×', dir: 'right', steps: 1 }, { f: 10, op: '÷', dir: 'left', steps: 1 }]
      : [{ f: 10, op: '×', dir: 'right', steps: 1 }, { f: 100, op: '×', dir: 'right', steps: 2 }, { f: 10, op: '÷', dir: 'left', steps: 1 }, { f: 100, op: '÷', dir: 'left', steps: 2 }];
    const chosen = pick(ops);
    const base = chosen.op === '×'
      ? Number(`${randInt(1, 9)}.${randInt(1, 9)}${chosen.f === 100 ? randInt(1, 9) : ''}`)
      : randInt(12, 95);
    const res = chosen.op === '×' ? base * chosen.f : base / chosen.f;
    const ans = roundClean(res);
    return {
      topic: 'decimals',
      format: asMcq ? 'mcq' : 'blank',
      prompt: `Calculate: <strong>${base} ${chosen.op} ${chosen.f}</strong> = ?`,
      svg: '',
      answer: ans,
      unit: '',
      options: buildNumericOptions(res, chosen.op === '×' ? [base, 1, 10] : [0.1, 1, base / 10]),
      hint: `${chosen.op} ${chosen.f} moves the decimal point ${chosen.steps} step(s) ${chosen.dir.toUpperCase()}!`,
      steps: `Start with <strong>${base}</strong>.<br>${chosen.op} ${chosen.f} has <strong>${chosen.steps} zero(s)</strong>, so hop the dot <strong>${chosen.steps} place(s) ${chosen.dir}</strong>.<br>Answer: <strong>${ans}</strong>.`
    };
  }

  if (mode === 'compare') {
    const w = randInt(1, 9);
    const a = Number(`${w}.${randInt(1, 8)}`);
    const b = Number(`${w}.${randInt(1, 8)}${randInt(1, 9)}`);
    const ans = a > b ? '>' : a < b ? '<' : '=';
    return {
      topic: 'decimals',
      format: 'mcq',
      prompt: `Choose the right symbol: <strong>${a}</strong> &nbsp;___&nbsp; <strong>${b}</strong>`,
      svg: '',
      answer: ans,
      unit: '',
      options: ['<', '>', '='],
      hint: 'Make both numbers have the same decimal places (add a 0 at the end if needed).',
      steps: `Write <strong>${a}</strong> as <strong>${a.toFixed(2)}</strong> and compare with <strong>${b.toFixed(2)}</strong>.<br>Whole parts match (${w}), compare tenths &amp; hundredths → <strong>${a} ${ans} ${b}</strong>.`
    };
  }

  if (mode === 'addDec' || mode === 'subDec') {
    const isAdd = mode === 'addDec';
    const useHundredths = diff === 'challenge' || (diff === 'medium' && Math.random() < 0.5);
    let a = useHundredths
      ? Number(`${randInt(2, 9)}.${randInt(1, 8)}${randInt(1, 9)}`)
      : Number(`${randInt(2, 9)}.${randInt(1, 8)}`);
    let b = useHundredths
      ? Number(`${randInt(1, 5)}.${randInt(1, 8)}${randInt(1, 9)}`)
      : Number(`${randInt(1, 5)}.${randInt(1, 8)}`);
    if (!isAdd && b > a) [a, b] = [b, a];
    const places = useHundredths ? 2 : 1;
    const res = isAdd ? a + b : a - b;
    const ans = roundClean(res);
    return {
      topic: 'decimals',
      format: asMcq ? 'mcq' : 'blank',
      prompt: `Solve: <strong>${a.toFixed(places)} ${isAdd ? '+' : '−'} ${b.toFixed(places)}</strong> = ?`,
      svg: '',
      answer: ans,
      unit: '',
      options: buildNumericOptions(res, useHundredths ? [0.01, 0.05, 0.1, 1] : [0.1, 0.2, 1]),
      hint: 'Line up the decimal points straight under each other (ones, tenths, hundredths) before calculating!',
      steps: `Line up the dots:<br><code>${a.toFixed(places)} ${isAdd ? '+' : '−'} ${b.toFixed(places)}</code> = <strong>${ans}</strong>.`
    };
  }

  // wordDec
  const item1 = Number(`${randInt(1, 3)}.${pick([25, 5, 75])}`);
  const item2 = Number(`${randInt(1, 2)}.${pick([25, 5])}`);
  const sum = roundClean(item1 + item2);
  return {
    topic: 'decimals',
    format: 'blank',
    prompt: `${state.kidName} bought a ribbon of <strong>${item1} m</strong> and another of <strong>${item2} m</strong>. What is the total length in metres?`,
    svg: '',
    answer: sum,
    unit: 'm',
    options: [],
    hint: 'Add both lengths keeping the decimal points aligned.',
    steps: `Total length = <code>${item1} + ${item2}</code> = <strong>${sum} m</strong>.`
  };
}

function genMeasurementQuestion(diff) {
  const modes = diff === 'easy'
    ? ['mToCm', 'kmToM', 'kgToG', 'lToMl', 'ruler']
    : diff === 'medium'
      ? ['mCmToCm', 'kmMToM', 'kgGToG', 'lMlToMl', 'beaker', 'cmToM']
      : ['gToKg', 'mlToL', 'wordMeas', 'beaker', 'mCmToM', 'cmToM'];

  const mode = pick(modes);
  const asMcq = Math.random() < 0.6;

  if (mode === 'ruler') {
    const cm = randInt(3, 12);
    return {
      topic: 'measurements',
      format: asMcq ? 'mcq' : 'blank',
      prompt: 'Read the ruler! How long is the orange pencil bar?',
      svg: svgRuler(cm),
      answer: String(cm),
      unit: 'cm',
      options: buildNumericOptions(cm, [1, 2]),
      hint: 'Start from 0 and read the number where the orange bar ends.',
      steps: `The bar starts at <strong>0 cm</strong> and ends right above <strong>${cm} cm</strong>.`
    };
  }

  if (mode === 'beaker') {
    const ml = pick([250, 500, 750, 1000, 1500]);
    const isLitre = ml >= 1000 && diff !== 'easy';
    const ans = isLitre ? roundClean(ml / 1000) : String(ml);
    return {
      topic: 'measurements',
      format: 'mcq',
      prompt: isLitre
        ? `A jug holds <strong>${ml} mL</strong> of juice. How many <strong>litres (L)</strong> is that?`
        : `A measuring beaker is filled up to <strong>${ml} mL</strong>. How much is left to reach <strong>1 L (1000 mL)</strong>?`,
      svg: svgBeaker(Math.min(1, ml / 1000), `${ml} mL`),
      answer: isLitre ? ans : String(1000 - ml),
      unit: isLitre ? 'L' : 'mL',
      options: isLitre
        ? buildNumericOptions(ml / 1000, [0.5, 1])
        : buildNumericOptions(1000 - ml, [50, 100, 250]),
      hint: 'Remember: 1 L = 1000 mL!',
      steps: isLitre
        ? `Divide by 1000: <code>${ml} ÷ 1000</code> = <strong>${ans} L</strong>.`
        : `<code>1000 mL − ${ml} mL</code> = <strong>${1000 - ml} mL</strong>.`
    };
  }

  if (mode === 'mToCm') {
    const m = randInt(2, 15);
    return {
      topic: 'measurements',
      format: asMcq ? 'mcq' : 'blank',
      prompt: `Convert <strong>${m} m</strong> into <strong>centimetres (cm)</strong>.`,
      svg: '',
      answer: String(m * 100),
      unit: 'cm',
      options: buildNumericOptions(m * 100, [100, 50, 10]),
      hint: 'Big → Small unit: multiply! 1 m = 100 cm.',
      steps: `<code>${m} × 100</code> = <strong>${m * 100} cm</strong>.`
    };
  }

  if (mode === 'kmToM') {
    const km = randInt(2, 9);
    return {
      topic: 'measurements',
      format: asMcq ? 'mcq' : 'blank',
      prompt: `Convert <strong>${km} km</strong> into <strong>metres (m)</strong>.`,
      svg: '',
      answer: String(km * 1000),
      unit: 'm',
      options: buildNumericOptions(km * 1000, [1000, 500, 100]),
      hint: '1 km = 1000 m! Multiply kilometres by 1000.',
      steps: `<code>${km} × 1000</code> = <strong>${km * 1000} m</strong>.`
    };
  }

  if (mode === 'kgToG') {
    const kg = randInt(2, 8);
    return {
      topic: 'measurements',
      format: asMcq ? 'mcq' : 'blank',
      prompt: `Convert <strong>${kg} kg</strong> into <strong>grams (g)</strong>.`,
      svg: '',
      answer: String(kg * 1000),
      unit: 'g',
      options: buildNumericOptions(kg * 1000, [1000, 500, 100]),
      hint: '1 kg = 1000 g! Multiply kilograms by 1000.',
      steps: `<code>${kg} × 1000</code> = <strong>${kg * 1000} g</strong>.`
    };
  }

  if (mode === 'lToMl') {
    const l = randInt(2, 7);
    return {
      topic: 'measurements',
      format: asMcq ? 'mcq' : 'blank',
      prompt: `Convert <strong>${l} L</strong> into <strong>millilitres (mL)</strong>.`,
      svg: '',
      answer: String(l * 1000),
      unit: 'mL',
      options: buildNumericOptions(l * 1000, [1000, 500, 100]),
      hint: '1 L = 1000 mL! Multiply litres by 1000.',
      steps: `<code>${l} × 1000</code> = <strong>${l * 1000} mL</strong>.`
    };
  }

  if (mode === 'mCmToCm' || mode === 'kmMToM' || mode === 'kgGToG' || mode === 'lMlToMl') {
    const cfg = {
      mCmToCm: { u1: 'm', u2: 'cm', f: 100, a: randInt(1, 6), b: randInt(15, 90) },
      kmMToM: { u1: 'km', u2: 'm', f: 1000, a: randInt(1, 5), b: pick([250, 450, 500, 620, 750]) },
      kgGToG: { u1: 'kg', u2: 'g', f: 1000, a: randInt(1, 6), b: pick([200, 250, 350, 500, 750]) },
      lMlToMl: { u1: 'L', u2: 'mL', f: 1000, a: randInt(1, 5), b: pick([150, 250, 400, 500, 800]) }
    }[mode];
    const ans = cfg.a * cfg.f + cfg.b;
    return {
      topic: 'measurements',
      format: asMcq ? 'mcq' : 'blank',
      prompt: `Convert <strong>${cfg.a} ${cfg.u1} ${cfg.b} ${cfg.u2}</strong> into <strong>${cfg.u2}</strong>.`,
      svg: '',
      answer: String(ans),
      unit: cfg.u2,
      options: buildNumericOptions(ans, [cfg.f, 100, 50]),
      hint: `1 ${cfg.u1} = ${cfg.f} ${cfg.u2}. Convert the first part, then add the rest!`,
      steps: `<code>${cfg.a} × ${cfg.f} = ${cfg.a * cfg.f} ${cfg.u2}</code><br><code>${cfg.a * cfg.f} + ${cfg.b} = <strong>${ans} ${cfg.u2}</strong></code>.`
    };
  }

  if (mode === 'cmToM' || mode === 'mCmToM') {
    const cm = pick([150, 250, 320, 450, 500, 125, 275]);
    const ans = roundClean(cm / 100);
    return {
      topic: 'measurements',
      format: 'blank',
      prompt: `Convert <strong>${cm} cm</strong> into <strong>metres (m)</strong> as a decimal.`,
      svg: '',
      answer: ans,
      unit: 'm',
      options: [],
      hint: 'Small → Big unit: divide by 100 (move dot 2 steps left).',
      steps: `<code>${cm} ÷ 100</code> = <strong>${ans} m</strong>.`
    };
  }

  if (mode === 'gToKg' || mode === 'mlToL') {
    const isW = mode === 'gToKg';
    const val = pick([1500, 2500, 3250, 4500, 750, 1250]);
    const ans = roundClean(val / 1000);
    return {
      topic: 'measurements',
      format: asMcq ? 'mcq' : 'blank',
      prompt: `Convert <strong>${val} ${isW ? 'g' : 'mL'}</strong> into <strong>${isW ? 'kg' : 'L'}</strong>.`,
      svg: '',
      answer: ans,
      unit: isW ? 'kg' : 'L',
      options: buildNumericOptions(val / 1000, [0.5, 1, 0.25]),
      hint: `Divide by 1000 (move decimal point 3 places left).`,
      steps: `<code>${val} ÷ 1000</code> = <strong>${ans} ${isW ? 'kg' : 'L'}</strong>.`
    };
  }

  // wordMeas
  const bag1 = pick([1250, 1500, 2250]);
  const bag2 = pick([750, 500, 1250]);
  const totalG = bag1 + bag2;
  const totalKg = roundClean(totalG / 1000);
  return {
    topic: 'measurements',
    format: 'blank',
    prompt: `A fruit basket has <strong>${bag1} g</strong> of apples and <strong>${bag2} g</strong> of mangoes. What is the total weight in <strong>kg</strong>?`,
    svg: '',
    answer: totalKg,
    unit: 'kg',
    options: [],
    hint: 'Add both weights in grams first, then divide by 1000 to convert to kg.',
    steps: `Total = <code>${bag1} + ${bag2} = ${totalG} g</code>.<br>Convert to kg: <code>${totalG} ÷ 1000</code> = <strong>${totalKg} kg</strong>.`
  };
}

function genPerimeterQuestion(diff) {
  const modes = diff === 'easy'
    ? ['square', 'rect', 'triangle']
    : diff === 'medium'
      ? ['square', 'rect', 'triangle', 'fenceWord', 'frameWord']
      : ['missingSquare', 'missingRect', 'fenceWord', 'frameWord', 'multiSide'];

  const mode = pick(modes);
  const asMcq = Math.random() < 0.6;

  if (mode === 'square') {
    const s = diff === 'easy' ? randInt(3, 12) : randInt(6, 22);
    const ans = 4 * s;
    return {
      topic: 'perimeter',
      format: asMcq ? 'mcq' : 'blank',
      prompt: `Find the <strong>perimeter</strong> of this square with side <strong>${s} cm</strong>.`,
      svg: svgRectShape(s, s, 'cm', true),
      answer: String(ans),
      unit: 'cm',
      options: buildNumericOptions(ans, [s, 2, 4]),
      hint: 'Perimeter of a Square = 4 × Side.',
      steps: `All 4 sides are equal (${s} cm).<br><code>4 × ${s} = ${s} + ${s} + ${s} + ${s} = <strong>${ans} cm</strong></code>.`
    };
  }

  if (mode === 'rect') {
    const L = randInt(5, diff === 'easy' ? 12 : 20);
    const B = randInt(2, Math.min(L - 1, 12));
    const ans = 2 * (L + B);
    return {
      topic: 'perimeter',
      format: asMcq ? 'mcq' : 'blank',
      prompt: `Find the <strong>perimeter</strong> of this rectangle.`,
      svg: svgRectShape(L, B, 'cm', false),
      answer: String(ans),
      unit: 'cm',
      options: buildNumericOptions(ans, [2, 4, B]),
      hint: 'Perimeter of a Rectangle = 2 × (Length + Breadth).',
      steps: `Add Length + Breadth: <code>${L} + ${B} = ${L + B}</code>.<br>Multiply by 2: <code>2 × ${L + B} = <strong>${ans} cm</strong></code>.`
    };
  }

  if (mode === 'triangle') {
    const a = randInt(4, 12);
    const b = randInt(4, 12);
    const c = randInt(Math.max(3, Math.abs(a - b) + 1), a + b - 2);
    const ans = a + b + c;
    return {
      topic: 'perimeter',
      format: asMcq ? 'mcq' : 'blank',
      prompt: 'Find the <strong>perimeter</strong> of this triangle.',
      svg: svgTriangleShape(a, b, c, 'cm'),
      answer: String(ans),
      unit: 'cm',
      options: buildNumericOptions(ans, [2, 3, 5]),
      hint: 'Perimeter of a Triangle = Side A + Side B + Side C.',
      steps: `Add all 3 outer sides:<br><code>${a} + ${b} + ${c} = <strong>${ans} cm</strong></code>.`
    };
  }

  if (mode === 'fenceWord') {
    const L = randInt(10, 30);
    const B = randInt(6, L - 2);
    const ans = 2 * (L + B);
    return {
      topic: 'perimeter',
      format: 'blank',
      prompt: `A rectangular park is <strong>${L} m</strong> long and <strong>${B} m</strong> wide. How much fencing wire is needed to go all around it once?`,
      svg: svgRectShape(L, B, 'm', false),
      answer: String(ans),
      unit: 'm',
      options: [],
      hint: 'Fencing all around means finding the Perimeter = 2 × (Length + Breadth)!',
      steps: `Perimeter = <code>2 × (${L} + ${B}) = 2 × ${L + B}</code> = <strong>${ans} m</strong> of wire.`
    };
  }

  if (mode === 'frameWord') {
    const s = randInt(12, 30);
    const ans = 4 * s;
    return {
      topic: 'perimeter',
      format: asMcq ? 'mcq' : 'blank',
      prompt: `${state.kidName} wants to put lace around a square handkerchief of side <strong>${s} cm</strong>. How much lace is needed?`,
      svg: svgRectShape(s, s, 'cm', true),
      answer: String(ans),
      unit: 'cm',
      options: buildNumericOptions(ans, [s, 4, 10]),
      hint: 'Lace goes around all 4 equal sides → 4 × Side!',
      steps: `<code>4 × ${s} = <strong>${ans} cm</strong></code> of lace.`
    };
  }

  if (mode === 'missingSquare') {
    const s = randInt(5, 18);
    const p = 4 * s;
    return {
      topic: 'perimeter',
      format: 'blank',
      prompt: `The perimeter of a square is <strong>${p} cm</strong>. What is the length of <strong>one side</strong>?`,
      svg: '',
      answer: String(s),
      unit: 'cm',
      options: [],
      hint: 'A square has 4 equal sides, so divide the perimeter by 4!',
      steps: `Side = <code>Perimeter ÷ 4</code> = <code>${p} ÷ 4</code> = <strong>${s} cm</strong>.`
    };
  }

  if (mode === 'missingRect') {
    const L = randInt(8, 18);
    const B = randInt(4, L - 2);
    const p = 2 * (L + B);
    return {
      topic: 'perimeter',
      format: 'blank',
      prompt: `A rectangle has perimeter <strong>${p} cm</strong> and length <strong>${L} cm</strong>. What is its <strong>breadth</strong>?`,
      svg: '',
      answer: String(B),
      unit: 'cm',
      options: [],
      hint: 'Half of the perimeter equals Length + Breadth!',
      steps: `Step 1: <code>${p} ÷ 2 = ${L + B} cm</code> (L + B)<br>Step 2: <code>${L + B} − ${L} = <strong>${B} cm</strong></code>.`
    };
  }

  // multiSide
  const sides = [randInt(3, 8), randInt(3, 8), randInt(3, 8), randInt(3, 8), randInt(3, 8)];
  const ans = sides.reduce((x, y) => x + y, 0);
  return {
    topic: 'perimeter',
    format: 'blank',
    prompt: `A 5-sided garden has sides <strong>${sides.join(' m, ')} m</strong>. Find its total perimeter.`,
    svg: '',
    answer: String(ans),
    unit: 'm',
    options: [],
    hint: 'Add every outer side together!',
    steps: `<code>${sides.join(' + ')} = <strong>${ans} m</strong></code>.`
  };
}

function generateQuestion(topic, diff) {
  const t = topic === 'mixed' ? pick(['decimals', 'measurements', 'perimeter']) : topic;
  if (t === 'decimals') return genDecimalQuestion(diff);
  if (t === 'measurements') return genMeasurementQuestion(diff);
  return genPerimeterQuestion(diff);
}

function generateQuestionSet(topic, diff, count) {
  const list = [];
  const seen = new Set();
  let tries = 0;
  while (list.length < count && tries < count * 8) {
    tries++;
    const q = generateQuestion(topic, diff);
    const key = q.prompt + '|' + q.answer;
    if (!seen.has(key)) {
      seen.add(key);
      list.push(q);
    }
  }
  return list;
}

// ───────────────────── NAVIGATION & PROFILE ─────────────────────
function switchView(view) {
  if (view === 'quiz' && (!quiz.questions || quiz.questions.length === 0)) {
    quiz = {
      topic: 'mixed',
      diff: homeDiff,
      questions: generateQuestionSet('mixed', homeDiff, homeCount),
      idx: 0,
      score: 0,
      sessionStreak: 0,
      sessionBestStreak: 0,
      wrongQuestions: [],
      answered: false,
      isRetry: false
    };
    document.getElementById('quizCard').classList.remove('hidden');
    document.getElementById('quizResultCard').classList.add('hidden');
    document.getElementById('quizTopicBadge').textContent = '🎲 Mixed Quiz';
    document.getElementById('quizDiffBadge').textContent = DIFF_LABELS[quiz.diff] || quiz.diff;
    syncQuizDiffChips();
    renderCurrentQuestion();
  }
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.toggle('active', t.dataset.view === view));
  const el = document.getElementById(`view-${view}`);
  if (el) el.classList.add('active');
  window.scrollTo({ top: 0 });
  if (view === 'progress') renderProgress();
  if (view === 'worksheet' && !document.getElementById('worksheetSheet').innerHTML.trim()) generateWorksheet();
  if (view === 'home') refreshHeaderAndHome();
}

function openLab(labName) {
  switchView('learn');
  switchLab(labName);
}

function switchLab(labName) {
  document.querySelectorAll('.lab-tab').forEach(t => t.classList.toggle('active', t.dataset.lab === labName));
  document.querySelectorAll('.lab-panel').forEach(p => p.classList.toggle('active', p.id === `lab-${labName}`));
}

function openWelcomeModal() {
  document.getElementById('kidNameInput').value = state.kidName || DEFAULT_KID_NAME;
  document.querySelectorAll('.avatar-btn').forEach(b => b.classList.toggle('selected', b.dataset.avatar === state.avatar));
  document.getElementById('welcomeModal').classList.remove('hidden');
  setTimeout(() => document.getElementById('kidNameInput').focus(), 40);
}

function refreshHeaderAndHome() {
  const name = state.kidName || DEFAULT_KID_NAME;
  document.getElementById('hdrKidName').textContent = name;
  document.getElementById('hdrAvatar').textContent = state.avatar;
  document.getElementById('heroAvatar').textContent = state.avatar;
  document.getElementById('hdrStars').textContent = state.stars;
  document.getElementById('hdrStreak').textContent = state.streak;
  document.getElementById('heroGreeting').textContent = `Hi ${name}! Ready to play with Maths? 🎉`;
  document.getElementById('progHeading').textContent = `🏆 ${name}'s Progress & Badges`;
  document.getElementById('soundToggleBtn').textContent = state.sound ? '🔊' : '🔇';

  ['decimals', 'measurements', 'perimeter'].forEach(t => {
    const info = state.topics[t] || { answered: 0, correct: 0 };
    const id = t === 'decimals' ? 'homeAccDec' : t === 'measurements' ? 'homeAccMeas' : 'homeAccPeri';
    document.getElementById(id).textContent = info.answered
      ? `Accuracy: ${Math.round((info.correct / info.answered) * 100)}% (${info.correct}/${info.answered})`
      : 'Accuracy: Not played yet';
  });
  const missedCount = (state.missedBank || []).length;
  document.getElementById('homeMissedMeta').textContent = `Mistake Bank: ${missedCount}`;
  document.getElementById('homeRetryBtn').disabled = missedCount === 0;
}

// ───────────────────── QUIZ FLOW ─────────────────────
function launchTopic(topic) {
  startQuizFromHome(topic, homeDiff, homeCount);
}

function startQuizFromHome(topic, diff, count) {
  quiz = {
    topic,
    diff,
    questions: generateQuestionSet(topic, diff, count),
    idx: 0,
    score: 0,
    sessionStreak: 0,
    sessionBestStreak: 0,
    wrongQuestions: [],
    answered: false,
    isRetry: false
  };
  showQuizScreen();
}

function startMistakeRetry() {
  if (!state.missedBank || !state.missedBank.length) {
    alert('Awesome! You have no mistakes waiting to retry.');
    return;
  }
  quiz = {
    topic: 'Retry Mistakes',
    diff: 'mixed',
    questions: shuffle(state.missedBank).slice(0, 15),
    idx: 0,
    score: 0,
    sessionStreak: 0,
    sessionBestStreak: 0,
    wrongQuestions: [],
    answered: false,
    isRetry: true
  };
  showQuizScreen();
}

function retrySessionMistakes() {
  if (!quiz.wrongQuestions.length) return;
  quiz = {
    topic: 'Retry Mistakes',
    diff: quiz.diff,
    questions: [...quiz.wrongQuestions],
    idx: 0,
    score: 0,
    sessionStreak: 0,
    sessionBestStreak: 0,
    wrongQuestions: [],
    answered: false,
    isRetry: true
  };
  showQuizScreen();
}

function playAgainSameSettings() {
  startQuizFromHome(quiz.isRetry ? 'mixed' : quiz.topic, quiz.isRetry ? homeDiff : quiz.diff, homeCount);
}

const DIFF_LABELS = { easy: 'Easy', medium: 'Moderate', challenge: 'Hard' };

function syncQuizDiffChips() {
  document.querySelectorAll('#quizDiffSwitcher .qdiff-chip').forEach(b => {
    b.classList.toggle('active', b.dataset.qdiff === quiz.diff);
  });
}

function switchQuizDiff(newDiff) {
  homeDiff = newDiff;
  document.querySelectorAll('#homeDiffChips .chip').forEach(x => x.classList.toggle('active', x.dataset.diff === newDiff));
  const topic = quiz.isRetry ? 'mixed' : (quiz.topic || 'mixed');
  startQuizFromHome(topic, newDiff, homeCount);
}

function showQuizScreen() {
  switchView('quiz');
  document.getElementById('quizCard').classList.remove('hidden');
  document.getElementById('quizResultCard').classList.add('hidden');
  const labelMap = { decimals: '🔢 Decimals', measurements: '📏 Measurements', perimeter: '📐 Perimeter', mixed: '🎲 Mixed Quiz' };
  document.getElementById('quizTopicBadge').textContent = labelMap[quiz.topic] || quiz.topic;
  document.getElementById('quizDiffBadge').textContent = DIFF_LABELS[quiz.diff] || quiz.diff;
  syncQuizDiffChips();
  renderCurrentQuestion();
}

function renderCurrentQuestion() {
  const q = quiz.questions[quiz.idx];
  const total = quiz.questions.length;
  quiz.answered = false;

  document.getElementById('quizCounter').textContent = `Q ${quiz.idx + 1} / ${total}`;
  document.getElementById('quizScore').textContent = quiz.score;
  document.getElementById('quizProgFill').style.width = `${(quiz.idx / total) * 100}%`;
  document.getElementById('qTypeTag').textContent = q.format === 'mcq' ? 'Multiple Choice • Pick 1' : 'Fill in the Blank';
  document.getElementById('qPrompt').innerHTML = q.prompt;
  document.getElementById('qVisual').innerHTML = q.svg || '';
  document.getElementById('qFeedback').classList.add('hidden');

  const mcqWrap = document.getElementById('qMcqWrap');
  const inpForm = document.getElementById('qInputForm');

  if (q.format === 'mcq' && q.options && q.options.length) {
    mcqWrap.classList.remove('hidden');
    inpForm.classList.add('hidden');
    const letters = ['A', 'B', 'C', 'D'];
    mcqWrap.innerHTML = q.options.map((opt, i) => `
      <button type="button" class="mcq-opt" data-opt="${String(opt).replace(/"/g, '&quot;')}" onclick="submitMcqAnswer(this)">
        <span class="opt-letter">${letters[i]}</span>
        <span>${opt}${q.unit ? ' ' + q.unit : ''}</span>
      </button>
    `).join('');
  } else {
    mcqWrap.classList.add('hidden');
    inpForm.classList.remove('hidden');
    const inp = document.getElementById('qBlankInput');
    inp.value = '';
    inp.disabled = false;
    document.getElementById('qCheckBtn').disabled = false;
    document.getElementById('qUnitSuffix').textContent = q.unit || '';
    setTimeout(() => inp.focus(), 40);
  }
}

function submitMcqAnswer(btn) {
  if (quiz.answered) return;
  const val = btn.dataset.opt;
  const q = quiz.questions[quiz.idx];
  const ok = answersMatch(val, q.answer);
  document.querySelectorAll('.mcq-opt').forEach(b => {
    b.disabled = true;
    if (answersMatch(b.dataset.opt, q.answer)) b.classList.add('correct');
    else if (b === btn && !ok) b.classList.add('wrong');
  });
  finalizeQuestion(ok, val);
}

function submitBlankAnswer(e) {
  e.preventDefault();
  if (quiz.answered) return;
  const inp = document.getElementById('qBlankInput');
  const val = inp.value.trim();
  if (!val) { inp.focus(); return; }
  inp.disabled = true;
  document.getElementById('qCheckBtn').disabled = true;
  const q = quiz.questions[quiz.idx];
  finalizeQuestion(answersMatch(val, q.answer), val);
}

function finalizeQuestion(isCorrect) {
  quiz.answered = true;
  const q = quiz.questions[quiz.idx];
  const name = state.kidName || DEFAULT_KID_NAME;

  state.totalAnswered++;
  if (state.topics[q.topic]) state.topics[q.topic].answered++;

  if (isCorrect) {
    quiz.score++;
    quiz.sessionStreak++;
    quiz.sessionBestStreak = Math.max(quiz.sessionBestStreak, quiz.sessionStreak);
    state.totalCorrect++;
    state.streak++;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.stars += quiz.sessionStreak >= 3 ? 2 : 1;
    if (state.topics[q.topic]) state.topics[q.topic].correct++;
    // remove from missedBank if mastered
    state.missedBank = (state.missedBank || []).filter(m => m.prompt !== q.prompt);
    playTone(quiz.sessionStreak >= 3 ? 'fanfare' : 'ok');
    if (quiz.sessionStreak >= 3) launchConfetti(35);
  } else {
    quiz.sessionStreak = 0;
    state.streak = 0;
    quiz.wrongQuestions.push(q);
    if (!state.missedBank.some(m => m.prompt === q.prompt)) {
      state.missedBank.unshift(q);
      if (state.missedBank.length > 30) state.missedBank.pop();
    }
    playTone('no');
  }

  saveState();
  refreshHeaderAndHome();
  document.getElementById('quizScore').textContent = quiz.score;

  // Show Hint + Step-by-Step explanation ONLY AFTER checking!
  const fb = document.getElementById('qFeedback');
  fb.className = `feedback-box ${isCorrect ? 'ok' : 'no'}`;
  fb.classList.remove('hidden');
  document.getElementById('fbHead').innerHTML = isCorrect
    ? pick([`🎉 Spot on, ${name}!`, `⭐ Brilliant, ${name}!`, `🚀 Awesome work!`]) + (quiz.sessionStreak >= 3 ? ` (${quiz.sessionStreak} in a row! +2 ⭐)` : '')
    : `💪 Good try, ${name}! Correct answer: <strong>${q.answer}${q.unit ? ' ' + q.unit : ''}</strong>`;
  document.getElementById('fbHint').innerHTML = `💡 <strong>Rule / Hint:</strong> ${q.hint}`;
  document.getElementById('fbSteps').innerHTML = `<strong>Step-by-step:</strong><br>${q.steps}`;
  document.getElementById('qNextBtn').textContent = quiz.idx === quiz.questions.length - 1 ? 'See My Result 🏆' : 'Next Question ➡';
}

function jumpToRelevantLab() {
  const q = quiz.questions[quiz.idx];
  if (q && q.topic) openLab(q.topic);
}

function nextQuestion() {
  if (quiz.idx < quiz.questions.length - 1) {
    quiz.idx++;
    renderCurrentQuestion();
  } else {
    finishQuiz();
  }
}

function finishQuiz() {
  document.getElementById('quizCard').classList.add('hidden');
  document.getElementById('quizResultCard').classList.remove('hidden');
  document.getElementById('quizProgFill').style.width = '100%';

  const total = quiz.questions.length;
  const pct = Math.round((quiz.score / total) * 100);
  const name = state.kidName || DEFAULT_KID_NAME;

  state.history.unshift({
    date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    name,
    topic: quiz.topic,
    diff: quiz.diff,
    score: `${quiz.score}/${total}`,
    pct
  });
  if (state.history.length > 25) state.history.pop();
  saveState();

  document.getElementById('resEmoji').textContent = pct >= 90 ? '🏆' : pct >= 70 ? '🌟' : pct >= 50 ? '👍' : '💪';
  document.getElementById('resTitle').textContent = pct >= 80 ? `Superstar ${name}!` : pct >= 50 ? `Well done, ${name}!` : `Keep practicing, ${name}!`;
  document.getElementById('resScore').textContent = quiz.score;
  document.getElementById('resTotal').textContent = total;
  document.getElementById('resStars').textContent = quiz.score;
  document.getElementById('resPct').textContent = pct;
  document.getElementById('resStreak').textContent = quiz.sessionBestStreak;
  document.getElementById('resMsg').textContent = pct === 100
    ? 'Perfect score! Try a harder level or a new topic!'
    : quiz.wrongQuestions.length
      ? `Tap "Retry Wrong Answers" to master the ${quiz.wrongQuestions.length} tricky question(s).`
      : 'Great job finishing this round!';

  const rw = document.getElementById('resRetryWrongBtn');
  rw.classList.toggle('hidden', quiz.wrongQuestions.length === 0);

  if (pct >= 80) { playTone('fanfare'); launchConfetti(80); }
}

// ───────────────────── LEARN LAB 1: DECIMALS ─────────────────────
function setPvExample(v) {
  document.getElementById('pvInput').value = v;
  renderPlaceValue();
}

function renderPlaceValue() {
  const raw = document.getElementById('pvInput').value || '0';
  const [wStr = '0', dStr = '0'] = String(Math.abs(Number(raw))).split('.');
  const wPadded = wStr.slice(-3);
  const wLabels = ['Hundreds', 'Tens', 'Ones'].slice(3 - wPadded.length);
  const dPadded = (dStr + '00').slice(0, 2);

  const wholeHtml = wPadded.split('').map((dg, i) => `
    <div class="pv-cell">
      <span class="pv-digit">${dg}</span>
      <span class="pv-name">${wLabels[i]}</span>
    </div>`).join('');

  const fracHtml = `
    <div class="pv-cell">
      <span class="pv-digit">${dPadded[0]}</span>
      <span class="pv-name">Tenths</span>
      <span class="pv-val">${dPadded[0]}/10</span>
    </div>
    <div class="pv-cell">
      <span class="pv-digit">${dPadded[1]}</span>
      <span class="pv-name">Hundredths</span>
      <span class="pv-val">${dPadded[1]}/100</span>
    </div>`;

  document.getElementById('pvDisplay').innerHTML = `
    <div class="pv-group pv-whole"><div class="pv-group-title">Whole Number Part</div><div class="pv-row">${wholeHtml}</div></div>
    <div class="pv-dot">.<small>dot</small></div>
    <div class="pv-group pv-frac"><div class="pv-group-title">Decimal Part</div><div class="pv-row">${fracHtml}</div></div>`;

  document.getElementById('pvExplain').innerHTML =
    `<strong>${Number(raw)}</strong> = <strong>${wStr}</strong> (Whole part) + <strong>${dPadded[0]} tenths</strong> + <strong>${dPadded[1]} hundredths</strong>!`;
}

let hopperVal = 4.25;
function resetHopper() {
  const v = Number(document.getElementById('hopBaseInput').value);
  hopperVal = Number.isNaN(v) ? 0 : Math.abs(v);
  renderHopper('Ready! Click ×10, ×100, ÷10, or ÷100 to watch the decimal point hop!');
}

function hopDecimal(steps) {
  const factor = Math.pow(10, Math.abs(steps));
  const before = roundClean(hopperVal);
  hopperVal = steps > 0 ? Math.round(hopperVal * factor * 100000) / 100000 : Math.round((hopperVal / factor) * 100000) / 100000;
  const after = roundClean(hopperVal);
  const dir = steps > 0 ? 'RIGHT' : 'LEFT';
  const op = steps > 0 ? `× ${factor}` : `÷ ${factor}`;
  renderHopper(`<strong>${before} ${op} = ${after}</strong> — The decimal point hopped <strong>${Math.abs(steps)} step(s) ${dir}</strong>!`, true);
  playTone('ok');
}

function renderHopper(msg, highlightZero = false) {
  const s = roundClean(hopperVal);
  const chars = s.split('');
  document.getElementById('hopStage').innerHTML = chars.map(ch =>
    ch === '.' ? `<span class="hop-dot">.</span>` : `<span class="hop-digit ${highlightZero && ch === '0' ? 'zero-added' : ''}">${ch}</span>`
  ).join('');
  document.getElementById('hopRuleMsg').innerHTML = msg;
}

// 10x10 Paint Grid
let paintedCount = 35;
function buildPaintGrid() {
  const el = document.getElementById('paintGrid');
  el.innerHTML = Array.from({ length: 100 }, (_, i) =>
    `<button type="button" class="pg-cell ${i < paintedCount ? 'on' : ''}" onclick="setPaint(${i + 1})" aria-label="Square ${i + 1}"></button>`
  ).join('');
  updatePaintReadout();
}
function setPaint(n) {
  paintedCount = Math.max(0, Math.min(100, n));
  document.querySelectorAll('#paintGrid .pg-cell').forEach((c, i) => c.classList.toggle('on', i < paintedCount));
  updatePaintReadout();
}
function adjustPaint(delta) { setPaint(paintedCount + delta); }
function updatePaintReadout() {
  document.getElementById('pgCount').textContent = paintedCount;
  document.getElementById('pgDecimal').textContent = (paintedCount / 100).toFixed(2);
  document.getElementById('pgFraction').textContent = `${paintedCount}/100`;
}

// ───────────────────── LEARN LAB 2: MEASUREMENTS ─────────────────────
const UNIT_CATS = {
  length: { units: [{ k: 'km', f: 100000 }, { k: 'm', f: 100 }, { k: 'cm', f: 1 }] },
  weight: { units: [{ k: 'kg', f: 1000 }, { k: 'g', f: 1 }] },
  capacity: { units: [{ k: 'L', f: 1000 }, { k: 'mL', f: 1 }] }
};
let curUnitCat = 'length';

function switchUnitCat(cat) {
  curUnitCat = cat;
  document.querySelectorAll('[data-ucat]').forEach(b => b.classList.toggle('active', b.dataset.ucat === cat));
  const units = UNIT_CATS[cat].units;
  document.getElementById('measFromUnit').innerHTML = units.map(u => `<option value="${u.k}">${u.k}</option>`).join('');
  document.getElementById('measToUnit').innerHTML = units.map(u => `<option value="${u.k}">${u.k}</option>`).join('');
  document.getElementById('measToUnit').selectedIndex = units.length - 1;
  renderUnitLab();
}

function renderUnitLab() {
  const val = Number(document.getElementById('measValInput').value) || 0;
  const fromK = document.getElementById('measFromUnit').value;
  const toK = document.getElementById('measToUnit').value;
  const units = UNIT_CATS[curUnitCat].units;
  const uFrom = units.find(u => u.k === fromK);
  const uTo = units.find(u => u.k === toK);
  const res = (val * uFrom.f) / uTo.f;
  const resStr = roundClean(res);

  // Build staircase visual
  let html = '';
  units.forEach((u, i) => {
    const h = 110 - i * 24;
    const cls = u.k === fromK ? 'active-from' : u.k === toK ? 'active-to' : '';
    const tag = u.k === fromK ? 'START' : u.k === toK ? 'END' : 'STEP';
    html += `<div class="stair ${cls}" style="height:${h}px;"><span class="stair-tag">${tag}</span><span class="stair-unit">${u.k}</span></div>`;
    if (i < units.length - 1) {
      const stepFactor = u.f / units[i + 1].f;
      html += `<span class="stair-factor">×${stepFactor} / ÷${stepFactor}</span>`;
    }
  });
  document.getElementById('staircaseDisplay').innerHTML = html;

  const isDown = uFrom.f > uTo.f;
  const ratio = isDown ? uFrom.f / uTo.f : uTo.f / uFrom.f;
  document.getElementById('measResultBanner').innerHTML = fromK === toK
    ? `Same unit: <strong>${val} ${fromK} = ${resStr} ${toK}</strong>`
    : `<strong>${val} ${fromK} = ${resStr} ${toK}</strong> — ${isDown ? `Going BIG → SMALL: <strong>Multiply × ${ratio}</strong>!` : `Going SMALL → BIG: <strong>Divide ÷ ${ratio}</strong>!`}`;
}

// ───────────────────── LEARN LAB 3: PERIMETER ─────────────────────
let curPeriShape = 'rect';
function setPeriShape(shape) {
  curPeriShape = shape;
  document.querySelectorAll('[data-pshape]').forEach(b => b.classList.toggle('active', b.dataset.pshape === shape));
  document.getElementById('grpBre').classList.toggle('hidden', shape === 'square');
  document.getElementById('grpSideC').classList.toggle('hidden', shape !== 'triangle');
  document.getElementById('lblLen').innerHTML = shape === 'square'
    ? `Side (S): <strong id="valLen">${document.getElementById('rngLen').value}</strong> cm`
    : shape === 'triangle'
      ? `Side A: <strong id="valLen">${document.getElementById('rngLen').value}</strong> cm`
      : `Length (L): <strong id="valLen">${document.getElementById('rngLen').value}</strong> cm`;
  document.getElementById('lblBre').innerHTML = shape === 'triangle'
    ? `Side B: <strong id="valBre">${document.getElementById('rngBre').value}</strong> cm`
    : `Breadth (B): <strong id="valBre">${document.getElementById('rngBre').value}</strong> cm`;
  renderPeriLab();
}

function renderPeriLab(animate = false) {
  const L = Number(document.getElementById('rngLen').value);
  const B = Number(document.getElementById('rngBre').value);
  const C = Number(document.getElementById('rngSideC').value);
  document.getElementById('valLen').textContent = L;
  if (document.getElementById('valBre')) document.getElementById('valBre').textContent = B;
  if (document.getElementById('valSideC')) document.getElementById('valSideC').textContent = C;

  const stage = document.getElementById('periSvgStage');
  const fbox = document.getElementById('periFormulaBox');
  const borderCls = animate ? 'walk-border' : '';

  if (curPeriShape === 'square' || curPeriShape === 'rect') {
    const wUnits = L;
    const hUnits = curPeriShape === 'square' ? L : B;
    const cell = 24;
    const gw = wUnits * cell;
    const gh = hUnits * cell;
    const pad = 34;
    let grid = '';
    for (let r = 0; r < hUnits; r++) {
      for (let c = 0; c < wUnits; c++) {
        grid += `<rect x="${pad + c * cell}" y="${pad + r * cell}" width="${cell}" height="${cell}" fill="${(r + c) % 2 === 0 ? '#ede9fe' : '#e0f2fe'}" stroke="#c4b5fd" stroke-width="0.8"/>`;
      }
    }
    const p = 2 * (wUnits + hUnits);
    stage.innerHTML = `<svg width="${gw + pad * 2}" height="${gh + pad * 2}" viewBox="0 0 ${gw + pad * 2} ${gh + pad * 2}">
      ${grid}
      <rect x="${pad}" y="${pad}" width="${gw}" height="${gh}" fill="none" stroke="#7c3aed" stroke-width="5" rx="3" class="${borderCls}"/>
      <text x="${pad + gw / 2}" y="${pad - 10}" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="15" font-weight="700" fill="#4c1d95">${wUnits} cm</text>
      <text x="${pad + gw + 8}" y="${pad + gh / 2 + 5}" text-anchor="start" font-family="Fredoka,sans-serif" font-size="15" font-weight="700" fill="#4c1d95">${hUnits} cm</text>
    </svg>`;
    fbox.innerHTML = curPeriShape === 'square'
      ? `Perimeter = <code>4 × Side</code><br>= <code>${L} + ${L} + ${L} + ${L}</code><br>= <strong>${p} cm</strong>`
      : `Perimeter = <code>2 × (L + B)</code><br>= <code>${L} + ${B} + ${L} + ${B}</code><br>= <code>2 × ${L + B}</code> = <strong>${p} cm</strong>`;
  } else {
    const p = L + B + C;
    stage.innerHTML = `<svg width="280" height="190" viewBox="0 0 280 190">
      <polygon points="140,22 42,152 238,152" fill="#d1fae5" stroke="#059669" stroke-width="5" stroke-linejoin="round" class="${borderCls}"/>
      <text x="78" y="84" text-anchor="end" font-family="Fredoka,sans-serif" font-size="15" font-weight="700" fill="#065f46">${L} cm</text>
      <text x="202" y="84" text-anchor="start" font-family="Fredoka,sans-serif" font-size="15" font-weight="700" fill="#065f46">${B} cm</text>
      <text x="140" y="176" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="15" font-weight="700" fill="#065f46">${C} cm</text>
    </svg>`;
    fbox.innerHTML = `Perimeter = <code>A + B + C</code><br>= <code>${L} + ${B} + ${C}</code><br>= <strong>${p} cm</strong>`;
  }
}

function animateBorderWalk() {
  renderPeriLab(false);
  requestAnimationFrame(() => renderPeriLab(true));
  playTone('ok');
}

// ───────────────────── PRINTABLE / INTERACTIVE WORKSHEET ─────────────────────
let currentWsQuestions = [];
let wsSubmitted = false;

function generateWorksheet() {
  const topic = document.getElementById('wsTopic').value;
  const diff = document.getElementById('wsDiff').value;
  const count = Number(document.getElementById('wsCount').value);
  currentWsQuestions = generateQuestionSet(topic, diff, count);
  wsSubmitted = false;
  const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const topicTitle = topic === 'mixed' ? 'Mixed (Decimals, Measurements & Perimeter)' : topic.charAt(0).toUpperCase() + topic.slice(1);

  const itemsHtml = currentWsQuestions.map((q, i) => `
    <div class="ws-q" id="wsQ${i}">
      <div class="ws-q-row">
        <div class="ws-q-txt">${i + 1}. ${q.prompt}</div>
        <div class="ws-ans-wrap">
          <input type="text" class="ws-input" id="wsInp${i}" inputmode="decimal" placeholder="Answer..." autocomplete="off" />
          ${q.unit ? `<span class="ws-unit">${q.unit}</span>` : ''}
          <span class="ws-mark" id="wsMark${i}"></span>
        </div>
      </div>
      ${q.svg ? `<div class="ws-svg">${q.svg}</div>` : ''}
      <div class="ws-fb hidden" id="wsFb${i}"></div>
    </div>`).join('');

  const keyHtml = currentWsQuestions.map((q, i) => `<div><strong>${i + 1}.</strong> ${q.answer}${q.unit ? ' ' + q.unit : ''} <span style="color:#64748b;">(${q.hint})</span></div>`).join('');

  document.getElementById('worksheetSheet').innerHTML = `
    <div class="ws-head">
      <h2>🧮 Class 4 Maths Practice Worksheet — ${topicTitle}</h2>
      <div class="ws-meta-line">
        <span>Name: <u>&nbsp;${state.kidName || DEFAULT_KID_NAME}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u></span>
        <span>Level: ${(DIFF_LABELS[diff] || diff).toUpperCase()}</span>
        <span>Date: ${today}</span>
        <span>Score: <strong id="wsScoreVal">_____</strong> / ${count}</span>
      </div>
    </div>
    <div id="wsResultBanner" class="ws-result-banner hidden no-print"></div>
    ${itemsHtml}
    <div class="ws-submit-bar no-print" id="wsSubmitBar">
      <button type="button" class="btn btn-primary btn-lg" onclick="submitWorksheet()">✅ Submit Worksheet &amp; Show Answers</button>
    </div>
    <div class="ws-key hidden" id="wsKeySection">
      <h3>✅ Answer Key &amp; Rules</h3>
      <div class="ws-key-grid">${keyHtml}</div>
    </div>`;
}

function submitWorksheet() {
  if (wsSubmitted || !currentWsQuestions.length) return;
  wsSubmitted = true;
  let score = 0;

  currentWsQuestions.forEach((q, i) => {
    const inp = document.getElementById(`wsInp${i}`);
    const mark = document.getElementById(`wsMark${i}`);
    const fb = document.getElementById(`wsFb${i}`);
    const box = document.getElementById(`wsQ${i}`);
    const val = inp ? inp.value.trim() : '';
    const ok = answersMatch(val, q.answer);

    if (inp) inp.disabled = true;
    if (ok) {
      score++;
      if (box) box.classList.add('ws-correct');
      if (mark) mark.textContent = '✅';
      if (fb) fb.innerHTML = `<strong>✅ Correct!</strong> 💡 <em>Hint:</em> ${q.hint}`;
    } else {
      if (box) box.classList.add('ws-wrong');
      if (mark) mark.textContent = '❌';
      if (fb) fb.innerHTML = `<strong>Answer: ${q.answer}${q.unit ? ' ' + q.unit : ''}</strong> &bull; 💡 <em>Hint:</em> ${q.hint}<br>${q.steps}`;
    }
    if (fb) fb.classList.remove('hidden');
  });

  const total = currentWsQuestions.length;
  const pct = Math.round((score / total) * 100);
  const name = state.kidName || DEFAULT_KID_NAME;

  const scoreEl = document.getElementById('wsScoreVal');
  if (scoreEl) scoreEl.textContent = score;

  const banner = document.getElementById('wsResultBanner');
  if (banner) {
    banner.innerHTML = `🎉 ${pct >= 80 ? `Awesome job, ${name}!` : `Worksheet checked, ${name}!`} &nbsp;|&nbsp; Score: <strong>${score} / ${total} (${pct}%)</strong> &nbsp;|&nbsp; All Hints &amp; Answers are now unlocked below!`;
    banner.classList.remove('hidden');
  }

  const submitBar = document.getElementById('wsSubmitBar');
  if (submitBar) submitBar.classList.add('hidden');

  const keySec = document.getElementById('wsKeySection');
  if (keySec) keySec.classList.remove('hidden');

  if (pct >= 80) { playTone('fanfare'); launchConfetti(60); }
  else { playTone('ok'); }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ───────────────────── PROGRESS & BADGES ─────────────────────
function renderProgress() {
  document.getElementById('prStars').textContent = state.stars;
  document.getElementById('prAnswered').textContent = state.totalAnswered;
  const acc = state.totalAnswered ? Math.round((state.totalCorrect / state.totalAnswered) * 100) : 0;
  document.getElementById('prAcc').textContent = `${acc}%`;
  document.getElementById('prBestStreak').textContent = state.bestStreak;

  const colors = { decimals: '#0ea5e9', measurements: '#10b981', perimeter: '#8b5cf6' };
  const labels = { decimals: '🔢 Decimals', measurements: '📏 Measurements', perimeter: '📐 Perimeter' };
  document.getElementById('topicMasteryBars').innerHTML = ['decimals', 'measurements', 'perimeter'].map(t => {
    const info = state.topics[t] || { answered: 0, correct: 0 };
    const p = info.answered ? Math.round((info.correct / info.answered) * 100) : 0;
    return `<div class="m-row">
      <span>${labels[t]}</span>
      <div class="m-track"><div class="m-fill" style="width:${p}%; background:${colors[t]};"></div></div>
      <span>${p}% (${info.correct}/${info.answered})</span>
    </div>`;
  }).join('');

  const badges = [
    { ico: '⭐', title: 'First Star', desc: 'Answer 1 question right', ok: state.totalCorrect >= 1 },
    { ico: '🔢', title: 'Decimal Detective', desc: '5+ Decimals correct', ok: state.topics.decimals.correct >= 5 },
    { ico: '📏', title: 'Ruler Ranger', desc: '5+ Measurements correct', ok: state.topics.measurements.correct >= 5 },
    { ico: '📐', title: 'Perimeter Pro', desc: '5+ Perimeter correct', ok: state.topics.perimeter.correct >= 5 },
    { ico: '🔥', title: 'Streak Hero', desc: 'Reach a 5-answer streak', ok: state.bestStreak >= 5 },
    { ico: '🏆', title: 'Maths Champion', desc: 'Solve 50+ questions', ok: state.totalAnswered >= 50 }
  ];
  document.getElementById('badgesGrid').innerHTML = badges.map(b => `
    <div class="badge-item ${b.ok ? 'unlocked' : ''}">
      <div class="b-ico">${b.ico}</div>
      <strong>${b.title}</strong>
      <small>${b.ok ? 'Unlocked! 🎉' : b.desc}</small>
    </div>`).join('');

  const tb = document.getElementById('histTableBody');
  tb.innerHTML = state.history.length
    ? state.history.map(h => `<tr><td>${h.date}</td><td>${h.name}</td><td>${h.topic}</td><td>${DIFF_LABELS[h.diff] || h.diff}</td><td><strong>${h.score}</strong></td><td>${h.pct}%</td></tr>`).join('')
    : `<tr><td colspan="6" style="text-align:center; color:#64748b; padding:18px;">No quizzes played yet — jump into a Quick Quiz!</td></tr>`;
}

function clearProgressConfirm() {
  if (!confirm('Reset all saved stars, badges, and quiz history?')) return;
  const keepName = state.kidName;
  const keepAvatar = state.avatar;
  state = { ...defaultState(), profileSet: true, kidName: keepName, avatar: keepAvatar };
  saveState();
  refreshHeaderAndHome();
  renderProgress();
}

// ───────────────────── INIT & EVENT WIRING ─────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Home chips
  function updateQuickQuizBtnLabel() {
    const btn = document.getElementById('homeQuickQuizBtn');
    if (btn) btn.textContent = `🚀 Quick ${homeCount}-Q ${DIFF_LABELS[homeDiff] || homeDiff} Quiz`;
  }
  updateQuickQuizBtnLabel();
  document.querySelectorAll('#homeDiffChips .chip').forEach(c => {
    c.addEventListener('click', () => {
      document.querySelectorAll('#homeDiffChips .chip').forEach(x => x.classList.remove('active'));
      c.classList.add('active');
      homeDiff = c.dataset.diff;
      updateQuickQuizBtnLabel();
    });
  });
  document.querySelectorAll('#homeCountChips .chip').forEach(c => {
    c.addEventListener('click', () => {
      document.querySelectorAll('#homeCountChips .chip').forEach(x => x.classList.remove('active'));
      c.classList.add('active');
      homeCount = Number(c.dataset.count);
      updateQuickQuizBtnLabel();
    });
  });

  // Welcome modal avatar selection
  let selectedAvatar = state.avatar || '🦁';
  document.querySelectorAll('.avatar-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.avatar-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedAvatar = btn.dataset.avatar;
    });
  });
  document.getElementById('saveKidBtn').addEventListener('click', () => {
    const nm = document.getElementById('kidNameInput').value.trim();
    state.kidName = nm || DEFAULT_KID_NAME;
    state.avatar = selectedAvatar;
    state.profileSet = true;
    saveState();
    document.getElementById('welcomeModal').classList.add('hidden');
    refreshHeaderAndHome();
    playTone('fanfare');
    launchConfetti(40);
  });

  // Initialize Learn Labs
  renderPlaceValue();
  resetHopper();
  buildPaintGrid();
  switchUnitCat('length');
  renderPeriLab();
  refreshHeaderAndHome();

  // First-time Welcome Greeting
  if (!state.profileSet) {
    openWelcomeModal();
  }
});
