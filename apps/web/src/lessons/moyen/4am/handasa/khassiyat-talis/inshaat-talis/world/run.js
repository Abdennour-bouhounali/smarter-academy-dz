/**
 * THE FELUCCA'S LEGS of lesson `inshaat-talis` — the content of the kit's rail (`kit/GateRun.js`) between two docks of
 * « الأهرامات », in the river's skin with its crocodiles (`nilePyramids/riverMeshes.js`). PURE. Design §7.1.
 *
 * THE RIVER ASKS SPEED CALCULATIONS ONLY (owner, 2026-11-27; GAME_WORLD.md « The river asks speed calculations
 * only »): every buoy is ONE bare calculation — no letter of a point, no figure, no sentence to interpret: `say` the
 * order alone (« أكمل »), `tex` the calculation as the bank's solutions write it, the box `\square`. Each leg trains the
 * computations of the key just sealed, from the lesson's own computations:
 *   leg 0 (حقل النيل → عرض النيل) 🪢  `part` « \dfrac{4}{9} \times 36 = \square » (the k-th point, k / n of L),
 *                                     `lot` « 33 \div 6 = \square » (one of n equal parts)
 *   leg 2 (عرض النيل → رمال الهضبة) ⚖️ `inside` « \dfrac{4}{4 + 5} \times 18 = \square » (a point between A and B),
 *                                     `outside` « \dfrac{5}{5 - 2} \times 9 = \square » (a point outside)
 *   the practice ladder only 📏       `fourth` « \dfrac{8 \times 9}{6} = \square », `hyp` « 4^2 + 7^2 = \square »,
 *                                     `rootPart` « \dfrac{3}{4} \times 8\sqrt{5} = \square\sqrt{5} »
 * The route has three docks and two legs (design §2: 📏 has no felucca leg): `LEGS[i]` is the leg FROM dock i (its place
 * in the world: field 0, river 2), as `nilePyramids/Game.js › story.legs[i]` reads it.
 * The wrong buoys are the REAL mistakes of that calculation (design §7.1): k forgotten, the parallels counted (n − 1);
 * the division by n − 1, the whole part, the next whole; the part for the whole (p / q), the other part, one part
 * alone; the same with p + q for |p − q|; the inverted product, the additive slip b + c − a; the square of the sum, the
 * difference of the squares, the doubles; the root's coefficient divided alone or multiplied alone. Never a random
 * number. MENTAL numbers (`MAX`); no number of lesson 1's examples (2/7, 28: N15). The SAME generators are the practice
 * ladder's (`practice.js`); the second level draws bigger numbers (`{ big: true }`).
 *
 * A wave is DATA (the kit's ladder): { type, key, say, tex, gates: [3], good, why: { right, wrong: { [gate]: fact } },
 * data, pairs, seconds }. `run.test.js` recomputes the right gate from the `tex` itself, refuses a pair standing on one
 * line of the bank and a wave whose numbers reproduce one sheet, and checks every equality a fact writes.
 */
import { pick, shuffle } from '../../../../../../common/gameworld/kit/random';
import { compare, equal, K1, K2, K3, over, read, tex as tx, times, write } from './math';

/** The largest number a calculation shows: a mental calculation. */
export const MAX = 90;
/** Lesson 1's example numbers, never shown here (design N15). */
const LESSON_ONE = new Set(['28']);
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/**
 * The pairs of numbers (one of ten or more) that stand on one line of the bank `content/practice/4am/inshaat-talis`,
 * among those the generators can write (`kit/authoring/test/bank.js › linesWithBoth` over every number they reach,
 * 2026-11-28; re-checked by run.test.js on every wave it draws): a wave that would show one is drawn again.
 */
const TAKEN = new Set(
  (
    '10;15 10;2 10;20 10;25 10;3 10;30 10;36 10;4 10;5 10;6 10;64 10;7 10;8 10;9 11;18 11;2 11;22 11;4 ' +
    '11;7 11;8 11;9 12;18 12;2 12;20 12;24 12;3 12;4 12;5 12;60 12;7 12;8 12;9 13;2 13;3 13;38 13;4 13;5 ' +
    '13;6 13;9 14;2 14;3 14;4 14;7 14;8 15;2 15;25 15;3 15;4 15;5 15;6 15;7 15;75 16;2 16;25 16;5 16;8 ' +
    '16;9 17;3 17;7 18;2 18;3 18;4 18;45 18;5 18;7 18;9 1;10 1;11 1;12 1;13 1;15 1;18 1;20 1;21 1;24 ' +
    '1;38 1;41 1;44 1;45 1;60 1;62 1;72 1;75 1;90 20;21 20;28 20;3 20;30 20;4 20;41 20;45 20;5 20;6 20;8 ' +
    '20;9 21;3 21;7 22;4 22;8 24;3 24;4 24;48 24;5 24;6 24;72 24;8 24;9 25;3 25;4 25;5 25;9 26;3 28;3 ' +
    '28;8 28;9 2;20 2;24 2;25 2;28 2;30 2;36 2;41 2;45 2;48 2;60 2;63 2;64 2;72 2;75 2;88 30;4 30;5 30;6 ' +
    '32;4 36;64 38;8 38;9 3;30 3;35 3;45 3;48 3;63 3;72 3;75 3;78 40;8 45;5 45;56 45;6 45;60 45;63 45;7 ' +
    '45;75 48;72 4;45 4;63 4;75 56;7 5;60 5;75 5;76 60;8 60;9 6;60 6;75 72;9 72;90 75;8 75;9 9;90 '
  )
    .trim()
    .split(' '),
);
/**
 * The groups of numbers (every number of ten or more a wave shows, with its answer) that ONE sheet of the bank holds
 * together — a wave that would reproduce a sheet (design §6, the sheet-level check; computed over every wave the
 * generators can draw with `bank.js › alone` on each sheet's body, 2026-11-28; re-checked by run.test.js).
 */
const SHEETS = new Set(
  (
    '1,5;12 100;20 100;90 108;45 108;63 10;100 10;109 10;12 10;12;15 10;12;24 10;13 10;14 10;14;20 10;15 ' +
    '10;15;20;30 10;15;25 10;15;30 10;16 10;16;20 10;17 10;18 10;18;36 10;18;60 10;20 10;20;25 10;20;40 ' +
    '10;24 10;25 10;28 10;30 10;40 10;60 10;90 11;14 11;14;22 11;18 11;18;22 11;19 11;22 12,5;75 120;30 ' +
    '120;40 120;48 120;72 120;90 12;15 12;15;20 12;15;36 12;15;45 12;15;60 12;16 12;16;18;24 12;16;24 ' +
    '12;16;32 12;18 12;180 12;18;24 12;18;36 12;18;54 12;18;72 12;2,4 12;20 12;20;60 12;24 12;32 12;36 ' +
    '12;44 12;54 12;60 13;2,6 13;26 14;15;35 14;16 14;18 14;2,8 14;20 14;22 14;28 14;35 150;60 150;90 ' +
    '15;18 15;18;45 15;18;90 15;20 15;24 15;25 15;30 15;35 15;36 15;45 15;60 15;75 16;18 16;18;32 ' +
    '16;18;72 16;20 16;20;64 16;24 16;3,2 16;32 16;36 16;44 16;64 16;72 16;88 18;22 18;24 18;3,6 18;32 ' +
    '18;36 18;4,5 18;45 18;48 18;54 18;60 18;66 18;72 18;90 20;24 20;25 20;28 20;30 20;36 20;40 20;45 ' +
    '20;60 20;90 24;32 24;36 24;4,8 24;44 24;45 24;48 24;54 24;60 24;66 24;72 24;78 24;88 25;30 25;60 ' +
    '28;40 28;60 30;40 30;60 30;7,5 32;44 32;60 32;72 32;88 36;45 36;48 36;54 36;60 36;64 36;66 36;72 ' +
    '36;90 38;9,5 40;60 45;60 45;63 45;7,5 45;75 48;54 48;60 48;66 48;72 48;90 54;60 54;66 54;72 54;78 ' +
    '54;90 56;63 60;7,5 60;90 72;88 72;90 '
  )
    .trim()
    .split(' '),
);
/** The group of a wave: its numbers of ten or more and its decimals, with its answer, sorted. */
const groupOf = (xs) =>
  [...new Set(xs.map(String))]
    .filter((x) => /,/.test(x) || Number(x) >= 10)
    .sort()
    .join(';');
const pairKey = (a, b) => [String(a), String(b)].sort().join(';');
/** The numbers an order writes, as pairs: every two different numbers of which one is ten or more. */
export const pairsOf = (xs) =>
  xs
    .map(String)
    .flatMap((x, i, all) => all.slice(i + 1).map((y) => [x, y]))
    .filter(([x, y]) => x !== y && Math.max(Number(x.replace(',', '.')), Number(y.replace(',', '.'))) >= 10);
/** No pair of the wave stands on a line of the bank, and no number is lesson 1's. */
const clear = (xs) =>
  xs.every((x) => !LESSON_ONE.has(String(x))) && pairsOf(xs).every(([a, b]) => !TAKEN.has(pairKey(a, b)));

/** A gate: a whole number, or its writing (« 5,5 »). */
const gate = (t) => (/^\d+$/.test(t) ? Number(t) : t);
const WHOLE = /^\d+$/;
const DECIMAL = /^\d+,\d$/;
/** A wrong buoy: a whole number or a short decimal (« 14,4 », « 7,25 »). */
const SHORT = /^\d+(,\d{1,2})?$/;

/** The right value of a wave, from its data alone — ONE definition, used to build the wave and to judge him. */
function truthOf(w) {
  const d = w.data ?? {};
  switch (w.type) {
    case 'part':
      return write(over(times(String(d.k), String(d.L)), String(d.n)));
    case 'lot':
      return write(over(String(d.L), String(d.n)));
    case 'inside':
      return write(over(times(String(d.p), String(d.L)), String(d.p + d.q)));
    case 'outside':
      return write(over(times(String(d.p), String(d.L)), String(Math.abs(d.p - d.q))));
    case 'fourth':
      return write(over(times(String(d.x), String(d.y)), String(d.a)));
    case 'hyp':
      return String(d.l1 * d.l1 + d.l2 * d.l2);
    case 'rootPart':
      return write(over(times(String(d.k), String(d.m)), String(d.n)));
    default:
      return null;
  }
}
/** Is gate value n right for this wave? */
export function isRight(w, n) {
  try {
    return equal(String(n), truthOf(w));
  } catch {
    return false;
  }
}

/**
 * How long each kind of buoy takes a 4AM student, in seconds, computing in his head while he steers (owner,
 * 2026-11-25: « estimate the time of each question and then five seconds »). `SPARE` is the owner's five seconds.
 */
export const THINK = { lot: 8, part: 9, fourth: 9, hyp: 9, inside: 10, rootPart: 10, outside: 11 };
export const SPARE = 5;

/** A value usable as a buoy: a positive number with a finite writing of at most 6 characters, of the `shape`. */
function asGate(x, shape) {
  try {
    if (x == null || compare(x, '0') <= 0) return null;
    const v = read(x);
    const t = write(v);
    return t.length <= 6 && shape.test(t) ? t : null;
  } catch {
    return null;
  }
}

/**
 * A wave: the right gate and two of the `slips` (each [value, fact]), never one the wave would count right, never
 * twice the same; each gate with its fact. null (« ask again ») when fewer than two slips are buoys.
 */
function waveOf(rand, base, right, slips, rightShape = WHOLE) {
  const r = asGate(right, rightShape);
  if (!r || SHEETS.has(groupOf([...base.shown, r]))) return null;
  const seen = new Set([r]);
  const wrong = [];
  for (const [value, fact] of shuffle(rand, slips)) {
    const g = asGate(value, SHORT);
    if (!g || seen.has(g) || isRight(base, g)) continue;
    seen.add(g);
    wrong.push([g, fact(g)]);
  }
  if (wrong.length < 2) return null;
  const others = wrong.slice(0, 2);
  const gates = shuffle(rand, [gate(r), ...others.map(([g]) => gate(g))]);
  return {
    ...base,
    seconds: THINK[base.type] + SPARE,
    // the ladder never draws the same numbers twice in a row: its `a` / `b` are the order's calculation
    a: base.tex,
    b: base.say,
    gates,
    good: gates.indexOf(gate(r)),
    why: { right: base.rightFact, wrong: Object.fromEntries(others.map(([g, f]) => [gate(g), f])) },
  };
}

/** The base of a wave: its order, its calculation, its data and the pairs of numbers it shows. */
const baseOf = (type, key, texText, data, shown, rightFact) => ({
  type,
  key,
  say: 'أكمل',
  tex: texText,
  data,
  pairs: pairsOf(shown.map(String)),
  shown: shown.map(String),
  rightFact,
});
const n = (x) => tx(String(x));

// ───────────────────────────── the kinds of buoy ─────────────────────────────
export const GENERATORS = {
  /** 🪢 the k-th of n equal parts of L: « \\dfrac{4}{9} \\times 36 = \\square ». data: { k, n, L }. */
  part(rand, { big = false } = {}) {
    const N = pick(rand, range(3, 9));
    const k = pick(
      rand,
      range(2, N - 1).filter((x) => gcd(x, N) === 1 && !(x === 2 && N === 7)),
    );
    if (k == null) return null;
    const m = pick(rand, big ? range(5, 10) : range(2, 6));
    const L = N * m;
    if (L > (big ? MAX : 60) || !clear([k, N, L])) return null;
    const right = String(k * m);
    const base = baseOf(
      'part',
      K1,
      `\\dfrac{${k}}{${N}} \\times ${L} = \\square`,
      { k, n: N, L },
      [k, N, L],
      `$\\dfrac{${k} \\times ${L}}{${N}} = ${right}$.`,
    );
    return waveOf(rand, base, right, [
      [String(m), (g) => `$${L} \\div ${N} = ${n(g)}$: هذا جزء واحد، والكسر يأخذ $${k}$ منها.`],
      [
        write(over(String(k * L), String(N - 1))),
        (g) => `$\\dfrac{${k} \\times ${L}}{${N - 1}} = ${n(g)}$: هذه قسمة على $${N - 1}$، والمقام $${N}$.`,
      ],
    ]);
  },

  /** 🪢 one of n equal parts: « 33 \\div 6 = \\square », a short decimal. data: { L, n }. */
  lot(rand, { big = false } = {}) {
    const N = pick(rand, range(3, 9));
    const L = pick(rand, big ? range(41, MAX) : range(11, 40));
    const right = write(over(String(L), String(N)));
    if (!DECIMAL.test(right) || !clear([L, N])) return null;
    const whole = Math.floor(L / N);
    const base = baseOf(
      'lot',
      K1,
      `${L} \\div ${N} = \\square`,
      { L, n: N },
      [L, N],
      `$${L} \\div ${N} = ${n(right)}$.`,
    );
    return waveOf(
      rand,
      base,
      right,
      [
        [
          write(over(String(L), String(N - 1))),
          (g) => `$${L} \\div ${N - 1} = ${n(g)}$: هذه قسمة على $${N - 1}$، لا على $${N}$.`,
        ],
        [String(whole), () => `$${N} \\times ${whole} = ${N * whole}$، أقلّ من $${L}$.`],
        [String(whole + 1), () => `$${N} \\times ${whole + 1} = ${N * (whole + 1)}$، أكثر من $${L}$.`],
      ],
      DECIMAL,
    );
  },

  /** ⚖️ a point between A and B: « \\dfrac{4}{4 + 5} \\times 18 = \\square ». data: { p, q, L }. */
  inside(rand, { big = false } = {}) {
    const p = pick(rand, range(1, 9));
    const q = pick(
      rand,
      range(1, 9).filter((x) => x !== p && gcd(x, p) === 1),
    );
    const m = pick(rand, big ? range(3, 8) : range(2, 5));
    const L = (p + q) * m;
    if (L > (big ? MAX : 60) || !clear([p, q, L])) return null;
    const right = String(p * m);
    const base = baseOf(
      'inside',
      K2,
      `\\dfrac{${p}}{${p} + ${q}} \\times ${L} = \\square`,
      { p, q, L },
      [p, q, L],
      `$\\dfrac{${p} \\times ${L}}{${p} + ${q}} = ${right}$.`,
    );
    return waveOf(rand, base, right, [
      [
        write(over(String(p * L), String(q))),
        (g) => `$\\dfrac{${p}}{${q}} \\times ${L} = ${n(g)}$: نسبة جزأين، والمقام هنا $${p} + ${q}$.`,
      ],
      [String(q * m), (g) => `$\\dfrac{${q} \\times ${L}}{${p} + ${q}} = ${n(g)}$: البسط $${q}$، وهنا بسطه $${p}$.`],
      [String(m), (g) => `$${L} \\div ${p + q} = ${n(g)}$: جزء واحد، والبسط $${p}$.`],
    ]);
  },

  /** ⚖️ a point outside: « \\dfrac{5}{5 - 2} \\times 9 = \\square ». data: { p, q, L }. */
  outside(rand, { big = false } = {}) {
    const p = pick(rand, range(1, 9));
    const q = pick(
      rand,
      range(1, 9).filter((x) => Math.abs(x - p) >= 2 && gcd(x, p) === 1),
    );
    if (q == null) return null;
    const d = Math.abs(p - q);
    const m = pick(rand, big ? range(4, 10) : range(2, 6));
    const L = d * m;
    if (L > (big ? MAX : 60) || !clear([p, q, L, d])) return null;
    const right = String(p * m);
    const diff = `${Math.max(p, q)} - ${Math.min(p, q)}`;
    const base = baseOf(
      'outside',
      K2,
      `\\dfrac{${p}}{${diff}} \\times ${L} = \\square`,
      { p, q, L },
      [p, Math.max(p, q), Math.min(p, q), L],
      `$\\dfrac{${p} \\times ${L}}{${diff}} = ${right}$.`,
    );
    return waveOf(rand, base, right, [
      [
        write(over(String(p * L), String(q))),
        (g) => `$\\dfrac{${p}}{${q}} \\times ${L} = ${n(g)}$: نسبة جزأين، والمقام هنا $${diff}$.`,
      ],
      [String(q * m), (g) => `$\\dfrac{${q} \\times ${L}}{${diff}} = ${n(g)}$: البسط $${q}$، وهنا بسطه $${p}$.`],
      [
        write(over(String(p * L), String(p + q))),
        (g) => `$\\dfrac{${p} \\times ${L}}{${p} + ${q}} = ${n(g)}$: جمع في المقام، وهنا طرح.`,
      ],
    ]);
  },

  /** 📏 the fourth proportional as the bank computes it: « \\dfrac{8 \\times 9}{6} = \\square ». data: { a, x, y }. */
  fourth(rand, { big = false } = {}) {
    const top = big ? 20 : 15;
    const a = pick(rand, big ? range(4, 12) : range(3, 10));
    const x = pick(
      rand,
      range(2, top).filter((v) => v !== a),
    );
    // y a multiple of a / gcd(a, x): the product divides
    const step = a / gcd(a, x);
    const y = pick(
      rand,
      range(2, top).filter((v) => v % step === 0 && v !== a && v !== x),
    );
    if (y == null || !clear([x, y, a])) return null;
    const right = String((x * y) / a);
    if (Number(right) > MAX) return null;
    const base = baseOf(
      'fourth',
      K3,
      `\\dfrac{${x} \\times ${y}}{${a}} = \\square`,
      { a, x, y },
      [x, y, a],
      `$${x} \\times ${y} = ${x * y}$، و $${right} \\times ${a} = ${x * y}$.`,
    );
    return waveOf(rand, base, right, [
      [
        write(over(String(a * y), String(x))),
        (g) => `$\\dfrac{${a} \\times ${y}}{${x}} = ${n(g)}$: هذا الجداء المقلوب، $${a}$ في البسط.`,
      ],
      [String(x + y - a), (g) => `$${x} + ${y} - ${a} = ${n(g)}$: جمع وطرح، والحساب ضرب وقسمة.`],
    ]);
  },

  /** 📏 the square of a hypotenuse: « 4^2 + 7^2 = \\square ». data: { l1, l2 }. */
  hyp(rand, { big = false } = {}) {
    const l1 = pick(rand, big ? range(3, 9) : range(2, 6));
    const l2 = pick(rand, range(l1 + 1, big ? 12 : 9));
    if (l2 == null || !clear([l1, l2])) return null;
    const [s1, s2] = [l1 * l1, l2 * l2];
    const right = String(s1 + s2);
    const base = baseOf(
      'hyp',
      K3,
      `${l1}^2 + ${l2}^2 = \\square`,
      { l1, l2 },
      [l1, l2],
      `$${l1} \\times ${l1} + ${l2} \\times ${l2} = ${s1} + ${s2} = ${right}$.`,
    );
    return waveOf(rand, base, right, [
      [
        String((l1 + l2) * (l1 + l2)),
        (g) => `$(${l1} + ${l2}) \\times (${l1} + ${l2}) = ${g}$: مربّع المجموع، لا مجموع المربّعين.`,
      ],
      [String(s2 - s1), (g) => `$${s2} - ${s1} = ${g}$: فرق المربّعين، لا مجموعهما.`],
      [String(2 * l1 + 2 * l2), (g) => `$2 \\times ${l1} + 2 \\times ${l2} = ${g}$: ضعف كلّ عدد، لا مربّعه.`],
    ]);
  },

  /** 📏 a fraction of a root: « \\dfrac{3}{4} \\times 8\\sqrt{5} = \\square\\sqrt{5} ». data: { k, n, m, r }. */
  rootPart(rand, { big = false } = {}) {
    const N = pick(rand, range(3, 9));
    const k = pick(
      rand,
      range(2, N - 1).filter((x) => gcd(x, N) === 1 && !(x === 2 && N === 7)),
    );
    if (k == null) return null;
    const j = pick(rand, big ? range(3, 6) : range(2, 4));
    const m = N * j;
    const r = pick(rand, [2, 3, 5, 6, 7]);
    if (m > (big ? 54 : 36) || !clear([k, N, m, r])) return null;
    const right = String(k * j);
    const base = baseOf(
      'rootPart',
      K3,
      `\\dfrac{${k}}{${N}} \\times ${m}\\sqrt{${r}} = \\square\\sqrt{${r}}`,
      { k, n: N, m, r },
      [k, N, m, r],
      `$\\dfrac{${k} \\times ${m}}{${N}} = ${right}$، والجذر $\\sqrt{${r}}$ يبقى كما هو.`,
    );
    return waveOf(rand, base, right, [
      [String(j), (g) => `$${m} \\div ${N} = ${g}$، والبسط $${k}$ لم يُضرب بعد.`],
      [String(k * m), (g) => `$${k} \\times ${m} = ${g}$، قبل القسمة على $${N}$.`],
    ]);
  },
};

// ───────────────────────────── the legs ─────────────────────────────

/** What each leg asks, by the dock it leaves (the key just sealed): 🪢 from the field, ⚖️ from the river. */
export const LEG_MIX = {
  0: [
    ['part', {}],
    ['lot', {}],
  ],
  2: [
    ['inside', {}],
    ['outside', {}],
  ],
};
const TRIES = 400;
/** One fair wave of a kind: exactly one right gate. */
export function fairWave(rand, kind, params) {
  for (let i = 0; i < TRIES; i += 1) {
    const w = GENERATORS[kind](rand, params);
    if (w && w.gates.filter((g) => isRight(w, g)).length === 1) return w;
  }
  throw new Error(`run: no wave of kind ${kind}`);
}
/** A gate as the rail draws it: « 6/5 » over a real bar, anything else as text. */
export const gateOption = (g) => {
  const m = /^(\d+)\/(\d+)$/.exec(String(g));
  return m ? { tex: `\\dfrac{${m[1]}}{${m[2]}}` } : { t: String(g) };
};
/** A wave as the rail plays it: { ask, tex, options × 3, right, why × 3, seconds } — no figure (owner, 2026-11-27). */
export const roundOf = (w) => ({
  ask: w.say,
  tex: w.tex ?? null,
  options: w.gates.map(gateOption),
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
export const LEG_NAMES = { 0: 'من حقل النيل إلى عرض النيل', 2: 'من عرض النيل إلى رمال الهضبة' };

/** The leg from dock i: the content `story.legs[i]` hands the world (`nilePyramids/Game.js › board`). */
export function legOf(i) {
  const mix = LEG_MIX[i];
  return {
    total: 4,
    gates: 4,
    levels: [{ name: LEG_NAMES[i], from: '' }],
    round: (_level, random, k) => {
      const [kind, params] = mix[k % mix.length];
      return roundOf(fairWave(random, kind, params));
    },
    text: { ...TEXT, title: `${TEXT.title}: ${LEG_NAMES[i]}` },
  };
}
/** The legs by dock: from the field (0) after 🪢, from the river (2) after ⚖️; none from the plateau (the last dock). */
export const LEGS = [legOf(0), undefined, legOf(2)];
