import { shuffleArray } from '../utils/shuffle.js';
import { numberToWords } from '../utils/numberWords.js';

// ─── Helpers ───────────────────────────────────────────────────────────────
function rnd(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function clamp(n, lo, hi) {
  return Math.max(lo, Math.min(hi, n));
}

function pvOf(n) {
  const num = clamp(Math.round(n), 100, 999);
  return {
    hundreds: Math.floor(num / 100),
    tens: Math.floor((num % 100) / 10),
    ones: num % 10,
    standardForm: num,
    expandedForm: `${Math.floor(num / 100) * 100} + ${Math.floor((num % 100) / 10) * 10} + ${num % 10}`,
    wordForm: numberToWords(num),
  };
}

// Returns exactly 4 unique options including `correct`
function make4(correct, pool, fallbacks = [100, 200, 300, 400, 500, 600, 700, 800, 150, 250, 350, 450]) {
  const uniquePool = Array.from(new Set(pool)).filter(v => v !== correct);
  const picked = shuffleArray(uniquePool).slice(0, 3);
  let i = 0;
  while (picked.length < 3 && i < fallbacks.length) {
    if (fallbacks[i] !== correct && !picked.includes(fallbacks[i])) {
      picked.push(fallbacks[i]);
    }
    i++;
  }
  return shuffleArray([correct, ...picked.slice(0, 3)]);
}

function numPool(correct) {
  const pv = correct >= 100 && correct <= 999 ? pvOf(correct) : null;
  const digitSwaps = pv
    ? [
        pv.hundreds * 100 + pv.ones * 10 + pv.tens,
        pv.tens * 100 + pv.hundreds * 10 + pv.ones,
        pv.ones * 100 + pv.tens * 10 + pv.hundreds,
      ]
    : [];
  const offsets = [1, -1, 10, -10, 100, -100, 11, -11, 99, -99, 200, -200, 50, -50, 20, -20];
  return [
    ...digitSwaps,
    ...offsets.map(o => correct + o),
  ].filter(v => v >= 100 && v <= 999 && v !== correct);
}

function wordPool(n) {
  const pv = pvOf(n);
  const swaps = [
    pv.hundreds * 100 + pv.ones * 10 + pv.tens,
    pv.tens >= 1 ? pv.tens * 100 + pv.hundreds * 10 + pv.ones : 0,
  ].filter(v => v >= 100 && v <= 999 && v !== n);
  const offsets = [1, -1, 10, -10, 100, -100, 11, -11, 50, -50, 20, -20];
  const nums = Array.from(new Set([
    ...swaps,
    ...offsets.map(o => n + o).filter(v => v >= 100 && v <= 999 && v !== n),
  ]));
  return nums.map(v => numberToWords(v));
}

// ─── World definitions ─────────────────────────────────────────────────────
export const WORLDS = [
  { id: 0, emoji: '🍭', name: 'Candy Kingdom',  range: [100, 299] },
  { id: 1, emoji: '🌴', name: 'Coconut Grove',  range: [200, 399] },
  { id: 2, emoji: '🏝️', name: 'Sandy Beach',    range: [300, 499] },
  { id: 3, emoji: '🚀', name: 'Sky Launch',     range: [400, 599] },
  { id: 4, emoji: '🌊', name: 'Coral Reef',     range: [500, 699] },
  { id: 5, emoji: '🏔️', name: 'Mountain Peak',  range: [600, 799] },
  { id: 6, emoji: '🌌', name: 'Star Galaxy',    range: [700, 899] },
  { id: 7, emoji: '🐉', name: 'Dragon Lair',    range: [800, 999] },
  { id: 8, emoji: '🌈', name: 'Rainbow Falls',  range: [100, 999] },
  { id: 9, emoji: '🏰', name: 'Number Palace',  range: [100, 999] },
];

function worldRange(world) {
  return WORLDS[world]?.range || [100, 999];
}

function randN(world) {
  const [lo, hi] = worldRange(world);
  return rnd(lo, hi);
}

// Generate a 3-digit number in world range where all 3 digits are distinct (unambiguous digit questions)
function randDistinctDigits(world) {
  const [lo, hi] = worldRange(world);
  for (let attempt = 0; attempt < 40; attempt++) {
    const n = rnd(lo, hi);
    const h = Math.floor(n / 100);
    const t = Math.floor((n % 100) / 10);
    const o = n % 10;
    if (h !== t && t !== o && h !== o) return n;
  }
  const h = clamp(Math.floor(lo / 100), 1, 9);
  const t = (h + 2) % 10;
  const o = (h + 5) % 10;
  return h * 100 + t * 10 + o;
}

// ─── Singapore names & objects ─────────────────────────────────────────────
const NAMES   = ['Liam','Sofia','Noah','Oliver','Emma','Lucas','Mia','Ethan','Lily','Mrs Brown'];
const OBJECTS = ['stickers','marbles','library books','stamps','seashells','toy cars','postcards','beads','biscuits','trading cards'];

function singularize(obj) {
  if (obj === 'library books') return 'library book';
  if (obj === 'trading cards') return 'trading card';
  if (obj === 'toy cars') return 'toy car';
  return obj.endsWith('s') ? obj.slice(0, -1) : obj;
}

// ─── Q1: Place value digit value ───────────────────────────────────────────
function makeQ1(world) {
  const n = randDistinctDigits(world);
  const pv = pvOf(n);
  const nonZeroPlaces = ['hundreds', 'tens', 'ones'].filter((pl) => {
    if (pl === 'hundreds') return pv.hundreds > 0;
    if (pl === 'tens') return pv.tens > 0;
    return pv.ones > 0;
  });
  const place = pick(nonZeroPlaces);
  const digit = place === 'hundreds' ? pv.hundreds : place === 'tens' ? pv.tens : pv.ones;
  const val   = place === 'hundreds' ? pv.hundreds * 100 : place === 'tens' ? pv.tens * 10 : pv.ones;

  // Classic Grade 2 place-value distractors: digit, digit*10, digit*100, and nearby place value
  const placePool = [
    digit,
    digit * 10,
    digit * 100,
    digit + 10,
    clamp(val + 10, 1, 999),
    clamp(val + 100, 10, 999),
  ];
  const opts = make4(val, placePool, [10, 20, 30, 40, 50, 100, 200]);

  return {
    id: `Q1_w${world}_${n}_${place}`, type: 'place_value_chart', world,
    ...pv,
    questionText: `Look at the number ${n}. What is the value of the digit ${digit}?`,
    visual: 'chart',
    hint1: `The digit ${digit} is in the ${place} column of the place value chart.`,
    hint2: `${digit} in the ${place} place means ${digit} × ${place === 'hundreds' ? 100 : place === 'tens' ? 10 : 1} = ${val}.`,
    explanation: `In ${n}, the digit ${digit} is in the ${place} place. Its value is ${val}.`,
    options: opts, correctAnswer: val,
  };
}

// ─── Q2: Block count → number ──────────────────────────────────────────────
function makeQ2(world) {
  const n  = randN(world);
  const pv = pvOf(n);
  const opts = make4(n, numPool(n));
  return {
    id: `Q2_w${world}_${n}`, type: 'block_count', world,
    ...pv,
    questionText: `${pv.hundreds} hundreds, ${pv.tens} tens, and ${pv.ones} ones. What number is this?`,
    visual: 'blocks',
    hint1: `Multiply: ${pv.hundreds} × 100 = ${pv.hundreds * 100}.`,
    hint2: `${pv.hundreds * 100} + ${pv.tens * 10} + ${pv.ones} = ${n}.`,
    explanation: `${pv.hundreds} hundreds + ${pv.tens} tens + ${pv.ones} ones = ${pv.hundreds * 100} + ${pv.tens * 10} + ${pv.ones} = ${n}.`,
    options: opts, correctAnswer: n,
  };
}

// ─── Q3: Expanded form fill-blank ──────────────────────────────────────────
function makeQ3(world) {
  const n  = randN(world);
  const pv = pvOf(n);
  const parts = [
    { label: 'hundreds', val: pv.hundreds * 100, disp: String(pv.hundreds * 100) },
    { label: 'tens',     val: pv.tens * 10,       disp: String(pv.tens * 10) },
    { label: 'ones',     val: pv.ones,             disp: String(pv.ones) },
  ];
  const mIdx    = rnd(0, 2);
  const missing = parts[mIdx];
  const hPart   = mIdx === 0 ? '___' : parts[0].disp;
  const tPart   = mIdx === 1 ? '___' : parts[1].disp;
  const oPart   = mIdx === 2 ? '___' : parts[2].disp;

  let pool;
  if (mIdx === 0) {
    pool = [...numPool(missing.val), pv.hundreds * 10, pv.hundreds];
  } else if (mIdx === 1) {
    pool = pv.tens === 0
      ? [10, 100, 1, 20]
      : [pv.tens, pv.tens * 100, clamp((pv.tens + 1) * 10, 10, 90), clamp((pv.tens - 1) * 10, 10, 90), 0];
  } else {
    pool = pv.ones === 0
      ? [1, 10, 100, 5]
      : [pv.ones * 10, pv.ones * 100, (pv.ones % 9) + 1, ((pv.ones + 1) % 9) + 1, 0];
  }
  const opts = make4(missing.val, pool, [10, 20, 30, 4, 5, 100]);

  return {
    id: `Q3_w${world}_${n}_${mIdx}`, type: 'expanded_form', world,
    ...pv,
    questionText: `Fill in the blank: ${n} = ${hPart} + ${tPart} + ${oPart}`,
    visual: 'sentence',
    hint1: `Break ${n} into hundreds, tens, and ones using the place value chart.`,
    hint2: `${n} = ${pv.hundreds * 100} + ${pv.tens * 10} + ${pv.ones}. Missing = ${missing.val}.`,
    explanation: `${n} = ${pv.hundreds * 100} + ${pv.tens * 10} + ${pv.ones}. The missing value is ${missing.val}.`,
    options: opts, correctAnswer: missing.val,
  };
}

// ─── Q4: Numeral → words ───────────────────────────────────────────────────
function makeQ4(world) {
  const n  = randN(world);
  const pv = pvOf(n);
  const wordFallbacks = [100, 250, 340, 405, 512, 670, 789, 804].map(numberToWords);
  const opts = make4(pv.wordForm, wordPool(n), wordFallbacks);
  return {
    id: `Q4_w${world}_${n}`, type: 'word_form', world,
    ...pv,
    questionText: `Write ${n} in words.`,
    visual: 'sentence',
    hint1: `Say the number out loud. How many hundreds, tens, and ones?`,
    hint2: `${n} = ${pv.hundreds} hundreds, ${pv.tens} tens, ${pv.ones} ones.`,
    explanation: `${n} in words is: ${pv.wordForm}.`,
    options: opts, correctAnswer: pv.wordForm,
  };
}

// ─── Q5: Words → numeral ───────────────────────────────────────────────────
function makeQ5(world) {
  const n  = randN(world);
  const pv = pvOf(n);
  const opts = make4(n, numPool(n));
  return {
    id: `Q5_w${world}_${n}`, type: 'standard_form', world,
    ...pv,
    questionText: `"${pv.wordForm}" — what is this number in numerals?`,
    visual: 'sentence',
    hint1: `Listen for hundreds, tens, and ones in the number name.`,
    hint2: `${pv.wordForm} → ${pv.hundreds} hundreds, ${pv.tens} tens, ${pv.ones} ones.`,
    explanation: `"${pv.wordForm}" is ${n}.`,
    options: opts, correctAnswer: n,
  };
}

// ─── Q6: Compare ──────────────────────────────────────────────────────────
function makeQ6(world) {
  const [lo, hi] = worldRange(world);
  const a = rnd(lo, hi);
  let b = rnd(lo, hi);
  if (b === a) b = a < hi ? a + 1 : a - 1;
  const askGreater = Math.random() < 0.6;
  const ans = askGreater ? Math.max(a, b) : Math.min(a, b);
  const opts = shuffleArray([a, b]);
  return {
    id: `Q6_w${world}_${a}_${b}_${askGreater ? 'gt' : 'lt'}`, type: 'compare_order', world,
    ...pvOf(a),
    compareA: a,
    compareB: b,
    questionText: `Which is ${askGreater ? 'greater' : 'smaller'}: ${a} or ${b}?`,
    visual: 'compare',
    hint1: `Compare the hundreds digit first: ${Math.floor(a/100)} vs ${Math.floor(b/100)}.`,
    hint2: askGreater
      ? `The number with more hundreds (or tens, then ones if equal) is greater.`
      : `The number with fewer hundreds (or tens, then ones if equal) is smaller.`,
    explanation: askGreater
      ? `${ans} is greater because ${Math.max(a, b)} > ${Math.min(a, b)}.`
      : `${ans} is smaller because ${Math.min(a, b)} < ${Math.max(a, b)}.`,
    options: opts, correctAnswer: ans,
  };
}

// ─── Q7: Number pattern ───────────────────────────────────────────────────
function makeQ7(world) {
  const [lo, hi] = worldRange(world);
  const steps = [10, 20, 50, 100, 200];
  const step  = pick(steps);
  const maxStart = 999 - step * 3;
  const minBound = Math.max(100, Math.min(lo, maxStart));
  const maxBound = Math.max(minBound, Math.min(hi, maxStart));
  const start = rnd(minBound, maxBound);
  const seq   = [start, start + step, start + step * 2, start + step * 3];
  const ans   = seq[3];
  const patternPool = [
    ans + step,
    seq[2] + 10,
    seq[2] + 1,
    ans + 10,
    ans - 10,
    ans + 100,
    ans - 100,
    ...numPool(ans),
  ].filter(v => v >= 100 && v <= 999 && v !== ans);
  const opts = make4(ans, patternPool);
  return {
    id: `Q7_w${world}_${start}_${step}`, type: 'number_pattern', world,
    ...pvOf(ans),
    patternSeq: [seq[0], seq[1], seq[2]],
    questionText: `What comes next? ${seq[0]}, ${seq[1]}, ${seq[2]}, ___`,
    visual: 'pattern',
    hint1: `Find the difference between ${seq[0]} and ${seq[1]}.`,
    hint2: `The pattern goes up by ${step}. ${seq[2]} + ${step} = ${ans}.`,
    explanation: `The pattern increases by ${step} each time. ${seq[2]} + ${step} = ${ans}.`,
    options: opts, correctAnswer: ans,
  };
}

// ─── Q8: Which digit is in the ___ place ──────────────────────────────────
function makeQ8(world) {
  const n  = randDistinctDigits(world);
  const pv = pvOf(n);
  const places = ['hundreds', 'tens', 'ones'];
  const place  = pick(places);
  const digit  = place === 'hundreds' ? pv.hundreds : place === 'tens' ? pv.tens : pv.ones;
  const allDigits = [0,1,2,3,4,5,6,7,8,9];
  const others = shuffleArray(allDigits.filter(d => d !== digit)).slice(0, 3);
  const opts = shuffleArray([digit, ...others]);
  return {
    id: `Q8_w${world}_${n}_${place}`, type: 'digit_place', world,
    ...pv,
    questionText: `In ${n}, which digit is in the ${place} place?`,
    visual: 'chart',
    hint1: `Look at the place value chart. Find the ${place} column.`,
    hint2: `In ${n}: hundreds = ${pv.hundreds}, tens = ${pv.tens}, ones = ${pv.ones}.`,
    explanation: `In ${n}, the digit in the ${place} place is ${digit}.`,
    options: opts, correctAnswer: digit,
  };
}

// ─── Q9: Word problem ────────────────────────────────────────────────────
function makeQ9(world) {
  const name = pick(NAMES);
  const obj  = pick(OBJECTS);
  const sing = singularize(obj);
  const n    = randN(world);
  const pv   = pvOf(n);
  const opts = make4(n, numPool(n));
  const hWord = pv.hundreds === 1 ? 'box' : 'boxes';
  const tWord = pv.tens === 1 ? 'pack' : 'packs';
  const oWord = pv.ones === 1 ? `single ${sing}` : `single ${obj}`;
  return {
    id: `Q9_w${world}_${n}`, type: 'word_problem', world,
    objectName: obj,
    ...pv,
    questionText: `${name} has ${pv.hundreds} ${hWord} of 100 ${obj}, ${pv.tens} ${tWord} of 10 ${obj}, and ${pv.ones} ${oWord}. How many ${obj} altogether?`,
    visual: 'blocks',
    hint1: `${pv.hundreds} × 100 = ${pv.hundreds * 100}.`,
    hint2: `${pv.hundreds * 100} + ${pv.tens * 10} + ${pv.ones} = ${n}.`,
    explanation: `${pv.hundreds} × 100 + ${pv.tens} × 10 + ${pv.ones} × 1 = ${pv.hundreds * 100} + ${pv.tens * 10} + ${pv.ones} = ${n}.`,
    options: opts, correctAnswer: n,
  };
}

// ─── Q10: Zero in place ──────────────────────────────────────────────────
function makeQ10(world) {
  const [lo, hi] = worldRange(world);
  const minH = Math.floor(lo / 100);
  const maxH = Math.floor(hi / 100);
  const h = rnd(minH, maxH);
  const variant = rnd(0, 2);

  if (variant === 0) {
    // Zero in tens place: e.g. 307
    const o = rnd(1, 9);
    const n = h * 100 + o;
    const pv = pvOf(n);
    const correct = `${h * 100} + ${o}`;
    const opts = shuffleArray([
      correct,
      `${h * 100} + ${o * 10}`,
      `${h * 10} + ${o}`,
      `${h * 100} + 10 + ${o}`,
    ]);
    return {
      id: `Q10_w${world}_${n}_exp`, type: 'zero_place', world,
      ...pv,
      questionText: `Write ${n} in expanded form.`,
      visual: 'sentence',
      hint1: `Check the tens place in ${n}. There are 0 tens!`,
      hint2: `${h} hundreds = ${h * 100}, 0 tens = 0, ${o} ones = ${o}.`,
      explanation: `${n} = ${h * 100} + ${o} because there are 0 tens.`,
      options: opts, correctAnswer: correct,
    };
  }

  if (variant === 1) {
    // Zero in ones place: e.g. 420
    const t = rnd(1, 9);
    const n = h * 100 + t * 10;
    const pv = pvOf(n);
    const correct = `${h * 100} + ${t * 10}`;
    const opts = shuffleArray([
      correct,
      `${h * 100} + ${t}`,
      `${h * 10} + ${t * 10}`,
      `${h * 100} + ${t * 10} + 1`,
    ]);
    return {
      id: `Q10_w${world}_${n}_ones0`, type: 'zero_place', world,
      ...pv,
      questionText: `Write ${n} in expanded form.`,
      visual: 'sentence',
      hint1: `Check the ones place in ${n}. There are 0 ones!`,
      hint2: `${h} hundreds = ${h * 100}, ${t} tens = ${t * 10}, 0 ones = 0.`,
      explanation: `${n} = ${h * 100} + ${t * 10} because there are 0 ones.`,
      options: opts, correctAnswer: correct,
    };
  }

  // Variant 2: Standard form from hundreds & ones (zero tens)
  const o = rnd(1, 9);
  const n = h * 100 + o;
  const pv = pvOf(n);
  const opts = make4(n, [h * 100 + o * 10, h * 10 + o, o * 100 + h, ...numPool(n)]);
  return {
    id: `Q10_w${world}_${n}_std`, type: 'zero_place', world,
    ...pv,
    questionText: `${h} hundreds, 0 tens, and ${o} ones = ?`,
    visual: 'sentence',
    hint1: `Don't forget the 0 placeholder in the tens place!`,
    hint2: `H = ${h}, T = 0, O = ${o} → ${n}.`,
    explanation: `${h} hundreds, 0 tens, and ${o} ones makes ${n}.`,
    options: opts, correctAnswer: n,
  };
}

// ─── Generate 100 questions (10 worlds × 10 types) ───────────────────────
const MAKERS = [makeQ1, makeQ2, makeQ3, makeQ4, makeQ5, makeQ6, makeQ7, makeQ8, makeQ9, makeQ10];

export function generateSessionQuestions() {
  const all = [];
  for (let w = 0; w < 10; w++) {
    const worldQs = [];
    for (let t = 0; t < 10; t++) {
      try {
        worldQs.push(MAKERS[t](w));
      } catch (err) {
        try { worldQs.push(makeQ1(w)); } catch { /* skip */ }
      }
    }
    all.push(...shuffleArray(worldQs));
  }
  return all;
}
