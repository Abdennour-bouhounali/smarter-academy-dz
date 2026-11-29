/**
 * THE FELUCCA'S LEGS of lesson `aksiya-talis` — the content of the kit's rail (`kit/GateRun.js`) between two docks of
 * « الأهرامات », in the river's skin with its crocodiles. PURE. Design §6.1.
 *
 * THE RIVER ASKS SPEED CALCULATIONS ONLY (owner, 2026-11-27; GAME_WORLD.md « The river asks speed calculations only »):
 * every buoy is ONE bare calculation — no letter of a point, no figure, no sentence to interpret: `say` the order alone
 * (« أكمل », « احسب »), `tex` the calculation as the lesson's own computations write it, the box `\square`. Each leg
 * trains the computations of the key just sealed (two legs: docks 3 and 4 are off this story's route):
 *   leg 0 (field → yard)    🔁  `stake`   « \dfrac{\square}{44} = \dfrac{3}{11} »   (where to plant: the fourth term)
 *                               `reduce`  « \dfrac{24}{39} = \dfrac{\square}{13} »  (a ratio reduced, as the proofs write it)
 *   leg 1 (yard → plateau)  🧭  `product` « 17 \times 33 »                         (a cross product)
 *                               `expand`  « \dfrac{13}{22} = \dfrac{\square}{66} »  (two fractions on one denominator)
 * THE REAL LIMITS (design N11): in `stake`, `reduce`, `expand` every number shown is at most `MAX`; in `product` the two
 * factors are at most 41 and the answer has three digits at most. k is never a number the bank writes; no pair of
 * numbers a buoy shows (one of ten or more) stands on one line of the bank (`TAKEN`, re-checked by `run.test.js`).
 * The wrong buoys are the REAL slips of that calculation: on « □ / b = p / q » the gap added (b − q + p) and the quotient
 * alone (b ÷ q), the division forgotten, the ratio upside down; on « a / b = □ / q » the factor itself, a − q, the gap
 * kept; on « a / b = □ / d » the gap added (a + d − b) and the factor alone; on « x × y » the sum, the cross terms
 * forgotten (tens × tens + units × units), the zero dropped.
 * The SAME generators are the practice ladder's (`practice.js`): a leg is the first level of the node of its key.
 */
import { pick, shuffle } from '../../../../../../common/gameworld/kit/random';
import { compare, equal, K1, K2, minus, over, plus, read, tex as tx, times, write } from './math';

/** k < 1 for `stake`, `reduce`, `expand` — q of 11 or 13, none written by the bank (run.test.js reads it). */
export const KS = [
  '2/11',
  '3/11',
  '4/11',
  '5/11',
  '7/11',
  '8/11',
  '9/11',
  '2/13',
  '3/13',
  '5/13',
  '6/13',
  '8/13',
  '9/13',
];
/** k < 1 with an even q: the second level's `stake` with a decimal answer (« ,5 »). */
export const HALF_KS = ['3/8', '7/8', '7/12', '11/12', '9/14', '11/14'];
/** The largest number an order of `stake`, `reduce`, `expand` shows; the largest factor of `product`. */
export const MAX = 72;
export const FACTOR = 41;
/**
 * The pairs of numbers (one of ten or more) the generators can show that stand on one line of the bank
 * `content/practice/4am/aksiya-talis` (computed with `kit/authoring/test/bank.js › linesWithBoth` over every number they
 * reach, 2026-11-28; re-checked by run.test.js on every wave it draws): a wave that would show one is drawn again.
 */
const TAKEN = new Set(
  (
    '10;13 10;18 10;26 10;36 10;6 10;7 10;9 11;15 11;22 11;25 11;3 11;33 11;45 11;60 12;15 12;18 12;2 12;25 12;26 ' +
    '12;27 12;3 12;36 12;48 12;5 12;6 12;63 12;7 12;8 12;9 13;18 13;20 13;3 13;30 13;4 13;5 13;6 13;9 14;4 14;6 ' +
    '14;7 15;16 15;22 15;33 15;5 16;20 16;23 16;25 16;3 16;36 16;40 16;6 16;9 17;25 17;26 18;2 18;20 18;24 18;3 ' +
    '18;30 18;4 18;40 18;5 18;6 18;7 19;26 1;12 1;15 1;27 1;30 1;33 1;36 1;45 1;54 20;24 20;25 20;3 20;30 20;32 ' +
    '20;36 20;40 20;6 20;8 20;9 21;27 21;28 21;29 21;36 21;4 21;63 21;7 21;9 22;33 22;5 24;3 24;30 24;32 24;36 ' +
    '24;40 24;5 25;26 25;36 25;6 25;9 26;4 26;5 26;6 27;28 27;36 27;37 27;9 28;3 28;4 28;7 28;9 2;21 2;24 2;26 ' +
    '2;36 2;44 2;45 2;54 2;56 30;32 30;36 30;5 30;6 30;60 32;36 32;6 32;8 36;4 36;5 36;56 36;6 36;7 36;8 36;9 ' +
    '3;33 3;36 3;40 3;54 40;48 42;5 45;5 45;9 48;5 48;9 4;42 4;48 5;54 5;60 64;8 6;63 6;64'
  ).split(' '),
);
const pairKey = (a, b) => [String(a), String(b)].sort().join(';');
/** The numbers an order writes, as pairs: every two different numbers of which one is ten or more. */
const pairsOf = (xs) =>
  xs
    .map(String)
    .flatMap((x, i, all) => all.slice(i + 1).map((y) => [x, y]))
    .filter(([x, y]) => x !== y && Math.max(Number(x.replace(',', '.')), Number(y.replace(',', '.'))) >= 10);
const clear = (pairs) => pairs.every(([a, b]) => !TAKEN.has(pairKey(a, b)));

const kOf = (k) => k.split('/').map(Number);
/** A gate: a whole number, or its writing (« 10,5 »). */
const gate = (t) => (/^\d+$/.test(t) ? Number(t) : t);
const WHOLE = /^\d+$/;
const HALF = /^\d+(,5)?$/;

/** The right value of a wave from its data alone (ONE definition; the tests compute it again from the `tex`). */
function truthOf(w) {
  const d = w.data ?? {};
  if (w.type === 'product') return write(times(d.x, d.y));
  const e = d.eq;
  if (!e) return null;
  const [a, b, c, x] = e;
  if (x == null) return write(over(times(b, c), a));
  if (c == null) return write(over(times(a, x), b));
  if (b == null) return write(over(times(a, x), c));
  if (a == null) return write(over(times(b, c), x));
  return null;
}
/** Is gate value n right for this wave? */
export function isRight(w, n) {
  try {
    return equal(String(n), truthOf(w));
  } catch {
    return false;
  }
}

/** Seconds a 4AM student needs for each buoy, computing in his head while he steers; then the owner's five. */
export const THINK = { stake: 9, reduce: 9, expand: 9, product: 10 };
export const SPARE = 5;

const prod = (a, b) => `$${tx(a)} \\times ${tx(b)} = ${tx(times(a, b))}$`;
/** A fraction as written in the box line, and — when it reduces — its irreducible form: « 24/39 = 8/13 ». */
const fracFact = (n, d) => {
  const r = read(over(n, d));
  const own = `\\dfrac{${tx(n)}}{${tx(d)}}`;
  const low = `\\dfrac{${r.n}}{${r.d}}`;
  return String(r.n) === String(n) && String(r.d) === String(d) ? own : `${own} = ${low}`;
};
/**
 * The fact of a gate x on a / b = c / d: the two fractions it makes, each reduced — the two numbers he compares, side by
 * side. Never a method's name nor « the products differ » (gate B, 2026-11-29: the river told 🧭's rule before its forge).
 */
function crossFact(eq, x) {
  const [a, b, c, d] = eq.map((v) => (v == null ? x : v));
  return `مع $${tx(x)}$ في الخانة: $${fracFact(a, b)}$ و $${fracFact(c, d)}$.`;
}

/**
 * A wave: the right gate and two others drawn from `pool` (never one the wave counts right, never twice the same, of
 * the wave's `shape`, at most 6 characters, positive, its fact writing no number of four digits). null: ask again.
 */
function waveOf(rand, base, pool, fact, shape = WHOLE) {
  const right = truthOf(base);
  if (!right || !shape.test(right) || right.length > 6) return null;
  const long = (f) => /\d{4}/.test(f.replace(/\{,\}/g, ','));
  if (long(fact(right, true))) return null;
  const seen = new Set([right]);
  const wrong = [];
  for (const g of shuffle(rand, pool)) {
    if (g == null) continue;
    let k;
    try {
      if (compare(g, '0') <= 0) continue;
      k = write(g);
    } catch {
      continue;
    }
    if (seen.has(k) || isRight(base, k) || !shape.test(k) || k.length > 6 || long(fact(k, false))) continue;
    seen.add(k);
    wrong.push(k);
  }
  if (wrong.length < 2) return null;
  const others = wrong.slice(0, 2);
  const facts = [right, ...others].map((g, i) => fact(g, i === 0));
  const gates = shuffle(rand, [gate(right), ...others.map(gate)]);
  return {
    ...base,
    seconds: THINK[base.type] + SPARE,
    a: base.tex,
    b: base.say,
    gates,
    good: gates.indexOf(gate(right)),
    why: { right: facts[0], wrong: Object.fromEntries(others.map((g, i) => [gate(g), facts[i + 1]])) },
  };
}

/** « \\dfrac{a}{b} = \\dfrac{c}{d} », the box `\\square`. */
const fracs = (eq) => {
  const t = eq.map((v) => (v == null ? '\\square' : tx(v)));
  return `\\dfrac{${t[0]}}{${t[1]}} = \\dfrac{${t[2]}}{${t[3]}}`;
};
const keep = (eq) => eq.map((v) => (v == null ? null : write(String(v))));
const mental = (xs) => xs.every((x) => compare(x, '0') > 0 && compare(x, String(MAX)) <= 0);
const ms = (rand, big, from, to) =>
  pick(
    rand,
    Array.from({ length: to - from + 1 }, (_, i) => from + i),
  );

// ───────────────────────────── the kinds of buoy ─────────────────────────────
export const GENERATORS = {
  /**
   * 🔁 where to plant: « □ / b = p / q » (b = q × m). Second level: an even q and an odd m — the answer ends in « ,5 »
   * (the bank's stakes at 10,8 m or 30,6 m are decimal lengths).
   */
  stake(rand, { big = false } = {}) {
    const [p, q] = kOf(pick(rand, big ? HALF_KS : KS));
    const m = big ? pick(rand, [3, 5, 7, 9, 11]) : ms(rand, false, 2, 6);
    const b = big ? (q / 2) * m : q * m;
    if (!Number.isInteger(b) || !mental([String(b)])) return null;
    const eq = keep([null, b, p, q]);
    const pairs = pairsOf([b, p, q]);
    if (!clear(pairs)) return null;
    const base = { type: 'stake', key: K1, say: 'أكمل', tex: fracs(eq), data: { eq }, pairs };
    // the gap added (b − q + p), the quotient alone (b ÷ q), the division forgotten (b × p), the ratio upside down
    const pool = [
      write(plus(minus(String(b), String(q)), String(p))),
      write(over(b, q)),
      String(b * p),
      write(over(b * q, p)),
    ];
    return waveOf(rand, base, pool, (x) => crossFact(eq, x), big ? HALF : WHOLE);
  },

  /** 🔁 a ratio reduced, as a proof writes it: « a / b = □ / q » (a = p × m, b = q × m). */
  reduce(rand, { big = false } = {}) {
    const [p, q] = kOf(pick(rand, KS));
    const m = ms(rand, big, big ? 4 : 2, big ? 5 : 4);
    const [a, b] = [p * m, q * m];
    if (!mental([a, b].map(String))) return null;
    const eq = keep([a, b, null, q]);
    const pairs = pairsOf([a, b, q]);
    if (!clear(pairs)) return null;
    const base = { type: 'reduce', key: K1, say: 'أكمل', tex: fracs(eq), data: { eq }, pairs };
    // the factor itself, a − q (« the same gap »), a − (b − q)
    const pool = [String(m), String(a - q), String(a - (b - q))];
    return waveOf(rand, base, pool, (x) => crossFact(eq, x), WHOLE);
  },

  /** 🧭 a cross product: « x × y » (x, y ≤ 41, the answer three digits at most). */
  product(rand, { big = false } = {}) {
    const x = ms(rand, big, big ? 21 : 11, big ? FACTOR : 29);
    const y = ms(rand, big, big ? 21 : 11, big ? FACTOR : 39);
    if (x === y || x * y > 999 || x * y < 100) return null;
    const pairs = pairsOf([x, y]);
    if (!clear(pairs)) return null;
    const base = {
      type: 'product',
      key: K2,
      say: 'احسب',
      tex: `${x} \\times ${y}`,
      data: { x: String(x), y: String(y) },
      pairs,
    };
    const [yt, yu] = [y - (y % 10), y % 10];
    const split = yu ? `${x} \\times ${yt} + ${x} \\times ${yu} = ${x * yt} + ${x * yu}` : null;
    const fact = (g, right) => {
      const whole = split ? `$${x} \\times ${y} = ${split} = ${x * y}$` : prod(x, y);
      return right ? `${whole}.` : `${whole}، لا $${tx(g)}$.`;
    };
    // the sum, the cross terms forgotten (tens × tens + units × units), the zero dropped
    const [xt, xu] = [x - (x % 10), x % 10];
    const pool = [String(x + y), String(xt * yt + xu * yu), ...(yu === 0 ? [String((x * y) / 10)] : [])];
    return waveOf(rand, base, pool, fact, WHOLE);
  },

  /** 🧭 two fractions on one denominator: « a / b = □ / d » (d = b × m) — the fractions compared exactly. */
  expand(rand, { big = false } = {}) {
    const [p, q] = kOf(pick(rand, KS));
    const n = ms(rand, big, big ? 3 : 1, big ? 5 : 3);
    const m = ms(rand, big, 2, big ? 4 : 3);
    const [a, b] = [p * n, q * n];
    const d = b * m;
    if (!mental([a, b, d].map(String))) return null;
    const eq = keep([a, b, null, d]);
    const pairs = pairsOf([a, b, d]);
    if (!clear(pairs)) return null;
    const base = { type: 'expand', key: K2, say: 'أكمل', tex: fracs(eq), data: { eq }, pairs };
    // the gap added (a + d − b), the factor alone (d ÷ b), a + the factor
    const pool = [String(a + d - b), String(m), String(a + m)];
    return waveOf(rand, base, pool, (x) => crossFact(eq, x), WHOLE);
  },
};

// ───────────────────────────── the legs ─────────────────────────────

/** What each leg asks, by the key just sealed (the first level of its practice node — `practice.js` reads the same). */
export const LEG_MIX = [
  [
    ['stake', {}],
    ['reduce', {}],
  ],
  [
    ['product', {}],
    ['expand', {}],
  ],
];
const TRIES = 400;
/** One fair wave of a kind: exactly one right gate. */
export function fairWave(rand, kind, params) {
  for (let i = 0; i < TRIES; i += 1) {
    const w = GENERATORS[kind](rand, params);
    if (w && w.gates.filter((g) => isRight(w, g)).length === 1) return w;
  }
  throw new Error(`run: no wave of kind ${kind}`);
}
/** A wave as the rail plays it: { ask, tex, options × 3, right, why × 3, seconds } — no figure (owner, 2026-11-27). */
export const roundOf = (w) => ({
  ask: w.say,
  tex: w.tex ?? null,
  options: w.gates.map((g) => ({ t: String(g) })),
  right: w.good,
  why: w.gates.map((g, i) => (i === w.good ? w.why.right : (w.why.wrong?.[g] ?? w.why.right))),
  seconds: w.seconds,
});

/** The words of the rail's cards (`kit/GateRunHud.jsx › content.text`): never a rule, never « wrong ». */
const TEXT = {
  title: 'الفلوكة إلى المرسى التالي',
  say: 'أربع عوّامات صحيحة توصلك إلى المرسى. على كلّ عوّامة عدد.',
  rule: 'اختر عوّامتك بالسهمين ← →، واحذر التمساح. لك ثلاثة قلوب.',
  start: 'أبحر',
  again: 'أعيد الرحلة',
  leave: 'الرجوع إلى المرسى',
  order: 'مرّ بالعوّامة التي تحمل الجواب',
  gate: 'العوّامة',
  of: 'من',
  pause: 'توقّف',
  resume: 'متابعة',
  quit: 'خروج',
  pausedTitle: 'الفلوكة متوقّفة',
  pausedText: 'العوّامات تنتظرك حيث تركتها. اضغط « متابعة » أو مفتاح المسافة.',
  left: 'يسار',
  right: 'يمين',
  bump: 'التمساح! خسرت قلبًا.',
  won: { title: 'وصلتَ إلى المرسى', text: 'المرحلة التالية تنتظرك على الضفّة.' },
  lost: { title: 'انتهت القلوب', text: 'تعود الفلوكة إلى مرساها: أعد الرحلة.' },
};
/** The names of the legs, on the rail's card (a place of the river, never a rule). */
const LEG_NAMES = ['من الحقل إلى ساحة الورشة', 'من الساحة إلى ظلّ الهرم الأكبر'];

/**
 * Leg i: the content `story.legs[i]` hands the world (`nilePyramids/Game.js`: `legs[i]` sails from dock i — its place
 * in the world — to the route's next dock). This story's route is docks 0, 1 and 4: leg 0 sails 0 → 1, leg 1 sails 1 → 4.
 */
export function legOf(i) {
  const mix = LEG_MIX[i];
  return {
    total: 4,
    gates: 4,
    levels: [{ name: LEG_NAMES[i], from: '' }],
    round: (_level, random, n) => {
      const [kind, params] = mix[n % mix.length];
      return roundOf(fairWave(random, kind, params));
    },
    text: { ...TEXT, title: `${TEXT.title}: ${LEG_NAMES[i]}` },
  };
}
export const LEGS = LEG_MIX.map((_, i) => legOf(i));
