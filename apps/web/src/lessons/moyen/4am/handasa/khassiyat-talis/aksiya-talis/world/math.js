/**
 * The numbers of lesson `aksiya-talis` « الخاصية العكسية لخاصية طالس وإثبات التوازي » on the world « الأهرامات »
 * (design: docs/reports/UNIT9_L2_AKSIYA_TALIS_DESIGN.md v3, §2–§6). The kit's exact numbers RE-EXPORTED (defects.md D8 —
 * never a copy), the two key ids, the GIVENS of each situation, and everything else COMPUTED from them: the ground
 * points of the three stages, the right stakes, the carried rope's verdict, the rounds and attacks of the two forges,
 * the mission. No number is typed twice: `story.test.js` recomputes the design's table (§5) from these functions.
 *
 * A length is TEXT (« 40,5 », « 7/13 »), read exactly by `kit/exact.js`; a float only DRAWS. A point is [u, v], two
 * exact texts. On a line through a vertex a stake has a SIGNED abscissa: positive on the side of the reference stake
 * (towards C on the field, towards A or B in the yard and on the plateau), negative on the other side of the vertex.
 */
import {
  compare,
  equal,
  minus,
  over,
  plus,
  read,
  times,
  write,
  tryRead,
} from '../../../../../../common/gameworld/kit/exact';

export {
  compare,
  equal,
  isInteger,
  minus,
  over,
  plus,
  read,
  tex,
  times,
  write,
  approx,
} from '../../../../../../common/gameworld/kit/exact';
export { ltr } from '../../../../../../common/gameworld/kit/authoring/numbers';

/**
 * The two keys, in the order the story gives them (§1.4). `journey.js › KEYS` writes the same ids single-quoted (the
 * status script reads that line): `journey.test.js` checks they agree.
 *   🔁 K1 « الخاصية العكسية » — two equal ratios from the vertex AND the same order ⟺ parallel   (P2 in the evidence)
 *   🧭 K2 « المقارنة المضبوطة » — the cross products decide; different ⟹ the lines meet           (P1 in the evidence)
 */
export const K1 = 'al-aksiya';
export const K2 = 'muqarana-madbuta';

// ───────────────────────────── exact plane geometry ─────────────────────────────

const ZERO = '0';
const sign = (x) => compare(x, ZERO);
const abs = (x) => (sign(x) < 0 ? minus(ZERO, x) : read(x));
/** A point as exact texts. */
const pt = (u, v) => [write(u), write(v)];
const sub = (p, q) => [minus(p[0], q[0]), minus(p[1], q[1])];
const cross2 = (a, b) => minus(times(a[0], b[1]), times(a[1], b[0]));
const dist2 = (p, q) => {
  const [du, dv] = sub(p, q);
  return plus(times(du, du), times(dv, dv));
};
/** The exact square root of a rational square (null when it is not one). */
export function exactRoot(x) {
  const { n, d } = read(x);
  if (n < 0n) return null;
  const root = (b) => {
    if (b < 2n) return b;
    let r = BigInt(Math.floor(Math.sqrt(Number(b))));
    while (r * r > b) r -= 1n;
    while ((r + 1n) * (r + 1n) <= b) r += 1n;
    return r;
  };
  const [p, q] = [root(n), root(d)];
  return p * p === n && q * q === d ? write(over(String(p), String(q))) : null;
}
/** The length of [PQ], exact when it is rational (every line a stake is planted along is: `story.test.js`). */
export const lengthOf = (p, q) => exactRoot(dist2(p, q));
/** The point at the SIGNED abscissa `knot` from `from` towards `toward` (negative: past `from`, the other way). */
export function pointAt(from, toward, knot) {
  const L = lengthOf(from, toward);
  if (L == null) throw new Error('math: a stake is planted along a line of rational length only');
  const k = over(knot, L);
  const [du, dv] = sub(toward, from);
  return pt(plus(from[0], times(du, k)), plus(from[1], times(dv, k)));
}

/**
 * THE CARRIED ROPE — the ONE verdict of the world on « parallel » (§1.4, the shared contract § 2 `judge.kind: 'carry'`):
 * the knotted rope laid square from `first` to the line (XY), carried to `second` and laid square again. With
 * c1 = cross(Y − X, first − X) and c2 = cross(Y − X, second − X): the same side and |c2| = |c1| → 'on'; the same side and
 * |c2| > |c1| → 'under' (the rope stops before the line); |c2| < |c1| or the other side → 'over' (it passes the line).
 * Exact, no root. The facts' vocabulary is the shared contract's: under · on · over.
 */
export function carry(first, second, X, Y) {
  const dir = sub(Y, X);
  const c1 = cross2(dir, sub(first, X));
  const c2 = cross2(dir, sub(second, X));
  if (sign(c1) * sign(c2) <= 0) return 'over';
  const d = compare(abs(c2), abs(c1));
  return d === 0 ? 'on' : d > 0 ? 'under' : 'over';
}
/** The distance from P to the line (XY), as a float — for the design's table and the drawing only. */
export const gapOf = (P, X, Y) => {
  const c = cross2(sub(Y, X), sub(P, X));
  const toF = (x) => Number(read(x).n) / Number(read(x).d);
  return Math.abs(toF(c)) / Math.sqrt(toF(dist2(X, Y)));
};
/** Where the lines (PQ) and (RS) meet — an exact point, or null when they are parallel. */
export function meetOf(P, Q, R, S) {
  const r = sub(Q, P);
  const s = sub(S, R);
  const den = cross2(r, s);
  if (sign(den) === 0) return null;
  const t = over(cross2(sub(R, P), s), den);
  return pt(plus(P[0], times(r[0], t)), plus(P[1], times(r[1], t)));
}

/**
 * Two lines through a vertex O = [0, 0]: line 1 along u, line 2 at the angle of cosine `cos` and sine `sin` (both
 * rational). `on(1, x)` and `on(2, x)` are the points at the signed abscissa x on each.
 */
export const pair = (cos, sin) => ({
  on: (line, x) => (line === 1 ? pt(x, ZERO) : pt(times(x, cos), times(x, sin))),
});
/** The side of a stake against the reference stake of its line: +1 on its side of the vertex, −1 across. */
export const sideOf = (x) => (sign(x) < 0 ? -1 : 1);
/** Two signed ratios from the vertex, x/a and y/b: are they equal AND the stakes in the same order? */
export const converse = ({ a, b, x, y }) => {
  const ratiosEqual = equal(over(abs(x), a), over(abs(y), b));
  const sameOrder = sideOf(x) === sideOf(y);
  return { ratiosEqual, sameOrder, parallel: ratiosEqual && sameOrder };
};
/** The right stake on line 2 for a stake at x on line 1: y = x × b / a (signed). */
export const partner = ({ a, b, x }) => write(over(times(x, b), a));
/** A decimal rounded half up to `places` decimals, as text — the rounding students do (🧭's wrong methods). */
export function rounded(x, places) {
  const { n, d } = read(x);
  const p = 10n ** BigInt(places);
  const neg = n < 0n;
  const m = neg ? -n : n;
  const q = (2n * m * p + d) / (2n * d);
  return write(over(String(neg ? -q : q), String(p)));
}

// ───────────────────────────── the situations' givens (design §2) ─────────────────────────────

/**
 * THE GIVENS. Everything else is computed below.
 *   field    the new field ABC (§2.1): the record AB = 55, AC = 88, the angle at A (cos 44/125, drawing only), the
 *            farmers' stake AM = 35 on [AB], the back plots' stake P at 15 behind A
 *   yard     the masons' yard (§2.2): roads crossing at the well O (cos 3/5), the old track OA = 16, OB = 24, the
 *            apprentice's stakes OC = 38 and OD = 45
 *   (« As built », 2026-11-28: the design's AM = 30 and the yard 22 / 33 / 36 / 42, X2 13 / 20 stood with another
 *   number on a line of the bank, checked pair by pair — replaced, each round keeping its role)
 *   plateau  the mission (§4): OA = 65, OB = 91, the quarry gate C 35 m across O from A, and three stakes on the second
 *            road — D and F across O from B, E on B's side
 */
export const SITE = {
  field: { AB: '55', AC: '88', cos: '44/125', sin: '117/125', AM: '35', AP: '15' },
  yard: { OA: '16', OB: '24', cos: '3/5', sin: '4/5', OC: '38', OD: '45' },
  plateau: { OA: '65', OB: '91', OC: '-35', cos: '3/5', sin: '4/5', stakes: { D: '-49', E: '49', F: '-41' } },
};

const F = SITE.field;
/** BC from the angle at A (al-Kashi, exact): 85,8 — the river side; written only in the forge's third-ratio refutations. */
export const FIELD_BC = exactRoot(
  minus(plus(times(F.AB, F.AB), times(F.AC, F.AC)), times(times(times('2', F.AB), F.AC), F.cos)),
);
/**
 * The field on the ground, the bank (BC) along u at v = 0, the field inland (v > 0): A is at (AB² + BC² − AC²) / 2BC
 * along the bank from B and AB × AC × sin A / BC inland (the triangle's height). B stands `FIELD_U` metres upstream of
 * the dock's anchor so that the whole field, and every slide's reach, lies inside the dock's free area
 * (`nilePyramids/logic.js › GROUND_AREAS.field`, u from −65 to 75: `story.test.js › groundFit`).
 */
const FIELD_U = '-11';
const FIELD_A = pt(
  plus(
    FIELD_U,
    over(minus(plus(times(F.AB, F.AB), times(FIELD_BC, FIELD_BC)), times(F.AC, F.AC)), times('2', FIELD_BC)),
  ),
  over(times(times(F.AB, F.AC), F.sin), FIELD_BC),
);
const FIELD_B = pt(FIELD_U, ZERO);
const FIELD_C = pt(plus(FIELD_U, FIELD_BC), ZERO);
/** The right stakes of the field: AN = AM × AC / AB towards C; AQ = AP × AC / AB behind A (signed, −). */
export const FIELD_RIGHT = {
  AN: write(over(times(F.AM, F.AC), F.AB)),
  AQ: write(over(times(minus(ZERO, F.AP), F.AC), F.AB)),
};

const Y = SITE.yard;
const yardLines = pair(Y.cos, Y.sin);
/** The yard's right stake D′ on the river road: OD′ = OC × OB / OA. */
export const YARD_RIGHT = { OD2: partner({ a: Y.OA, b: Y.OB, x: Y.OC }) };

const PL = SITE.plateau;
const plateauLines = pair(PL.cos, PL.sin);

/**
 * THE GROUND of each stage — its points [u, v] in metres (the shared contract § 1), from the givens. The planted points
 * (N, Q on the field; D′ in the yard) are not here: the student plants them (`plants`); the right ones are computed in
 * `RIGHT_POINTS` for the tests.
 */
export const POINTS = {
  field: {
    A: FIELD_A,
    B: FIELD_B,
    C: FIELD_C,
    M: pointAt(FIELD_A, FIELD_B, F.AM),
    P: pointAt(FIELD_A, FIELD_B, minus(ZERO, F.AP)),
    // the masons' table on land beside B, outside the field and outside the triangle APQ (§2.1 step 5, N16)
    T: pt(minus(FIELD_U, '8'), '6'),
  },
  workshop: {
    O: pt(ZERO, ZERO),
    A: yardLines.on(1, Y.OA),
    C: yardLines.on(1, Y.OC),
    B: yardLines.on(2, Y.OB),
    D: yardLines.on(2, Y.OD),
    // the masons' table beside the well, on the quarry road's other side
    T: pt('-3', '-8'),
  },
  plateau: {
    O: pt(ZERO, ZERO),
    A: plateauLines.on(1, PL.OA),
    C: plateauLines.on(1, PL.OC),
    B: plateauLines.on(2, PL.OB),
    ...Object.fromEntries(Object.entries(PL.stakes).map(([k, x]) => [k, plateauLines.on(2, x)])),
  },
};
/** The points a right plant makes — for the tests and the walk (never handed to the world). */
export const RIGHT_POINTS = {
  N: pointAt(FIELD_A, FIELD_C, FIELD_RIGHT.AN),
  Q: pointAt(FIELD_A, FIELD_C, FIELD_RIGHT.AQ),
  "D'": yardLines.on(2, YARD_RIGHT.OD2),
};

/** The mission's right stake: the one whose signed ratio on line 2 is line 1's (§4) — D. */
export const MISSION_RIGHT = Object.entries(PL.stakes).find(
  ([, y]) => converse({ a: PL.OA, b: PL.OB, x: PL.OC, y }).parallel,
)[0];

// ───────────────────────────── the forges' numbers (design §3; agent (d) builds the forges on them) ─────────────────────────────

/** A case of two lines through O with signed stakes: its two ratios, its order, the products and the verdict. */
export function stakeCase({ OA, OB, OC, OD, cos = '3/5' }) {
  const c = converse({ a: OA, b: OB, x: OC, y: OD });
  return {
    OA,
    OB,
    OC,
    OD,
    cos,
    r1: write(over(abs(OC), OA)),
    r2: write(over(abs(OD), OB)),
    cross: [write(times(abs(OC), OB)), write(times(abs(OD), OA))],
    wrongDiagonal: [write(times(abs(OC), abs(OD))), write(times(OA, OB))],
    ...c,
  };
}
/** The five points of a case on the ground (cos and sin of its angle rational: every figure of the lesson is at 3/5). */
export function casePoints({ OA, OB, OC, OD, cos = '3/5' }) {
  const sin = exactRoot(minus('1', times(cos, cos)));
  const L = pair(cos, sin);
  return { O: pt(ZERO, ZERO), A: L.on(1, OA), C: L.on(1, OC), B: L.on(2, OB), D: L.on(2, OD) };
}
/** Where (AB) and (CD) of a case meet, its distance from O in whole metres (the experiment writes « 432 م »), or null. */
export function meetDistance(c) {
  const P = casePoints(c);
  const I = meetOf(P.A, P.B, P.C, P.D);
  if (!I) return null;
  const toF = (x) => Number(read(x).n) / Number(read(x).d);
  return Math.round(Math.hypot(toF(I[0]), toF(I[1])));
}
const H = { cos: '3/5', OA: '45', OB: '42' };
/** H's third side AB = 39 (al-Kashi, exact). */
const H_AB = exactRoot(minus(plus(times(H.OA, H.OA), times(H.OB, H.OB)), times(times(times('2', H.OA), H.OB), H.cos)));
const R3_OC = '-21';
const R4_K = '9/10';
const R4_OC = write(times(H.OA, R4_K));
const R4_OD1 = write(times(H.OB, R4_K));
/** The rope of length CD = AB × k from C touches (OB) a second time: OD₂ = 2 × OC × cos O − OD₁ (§3.1, R4). */
const R4_OD2 = write(minus(times(times('2', R4_OC), H.cos), R4_OD1));
const ATT = { cos: '3/5', OA: '40', OB: '36' };

export const NUMBERS = {
  /** 🔁 the experiment `stake/plant` (R3, R4 on figure H), its attacks, its last step (a butterfly, the proof). */
  aksiya: {
    figure: { ...H, AB: H_AB },
    R3a: stakeCase({ ...H, OC: R3_OC, OD: partner({ a: H.OA, b: H.OB, x: R3_OC }) }),
    R3b: stakeCase({ ...H, OC: R3_OC, OD: write(minus(ZERO, partner({ a: H.OA, b: H.OB, x: R3_OC }))) }),
    R4: {
      k: R4_K,
      CD: write(times(H_AB, R4_K)),
      D1: stakeCase({ ...H, OC: R4_OC, OD: R4_OD1 }),
      D2: stakeCase({ ...H, OC: R4_OC, OD: R4_OD2 }),
    },
    attack1: stakeCase({ ...ATT, OC: '26', OD: partner({ a: ATT.OA, b: ATT.OB, x: '26' }) }),
    attack2: stakeCase({ ...ATT, OC: '-34', OD: write(minus(ZERO, partner({ a: ATT.OA, b: ATT.OB, x: '-34' }))) }),
    /** the last step: K the vertex, G and H across K from E and F. */
    use: { names: { V: 'K', A: 'E', C: 'G', B: 'F', D: 'H' }, KE: '34', KG: '18', KF: '51', KH: '27' },
  },
  /** 🧭 the experiment `stake/extend` (X1 his yard, X2, X4 on the yard's figure, X5 on its own), attacks, last step. */
  madbuta: {
    X1: stakeCase({ ...Y, OD: Y.OD }),
    X1b: stakeCase({ ...Y, OD: YARD_RIGHT.OD2 }),
    X2: stakeCase({ ...Y, OC: '13', OD: '19' }),
    X4: stakeCase({ ...Y, OC: '-14', OD: partner({ a: Y.OA, b: Y.OB, x: '-14' }) }),
    X5: stakeCase({ cos: '3/5', OA: '46', OB: '41', OC: '3', OD: '3' }),
    attack1: stakeCase({ ...Y, OC: '-11', OD: '-12' }),
    attack2: stakeCase({ ...Y, OC: '26', OD: partner({ a: Y.OA, b: Y.OB, x: '26' }) }),
    /** the last step: a nested figure with both rounding traps. */
    use: { AM: '23', AB: '41', AN: '18', AC: '32' },
  },
  /** The mission card (§4): the givens of the plateau as the card writes them (lengths, unsigned). */
  mission: {
    OA: PL.OA,
    OC: write(abs(PL.OC)),
    OB: PL.OB,
    ...Object.fromEntries(Object.entries(PL.stakes).map(([k, x]) => [`O${k}`, write(abs(x))])),
  },
};

/** Every case of the lesson on two lines, in one list (for the tests: no number twice in one evidence column). */
export const CASES = {
  aksiya: ['R3a', 'R3b', 'attack1', 'attack2'].map((k) => NUMBERS.aksiya[k]),
  madbuta: ['X1', 'X1b', 'X2', 'X4', 'X5', 'attack1', 'attack2'].map((k) => NUMBERS.madbuta[k]),
};

/**
 * THE FIGURES OF « تدرّب » AND OF THE KNOWLEDGE MAP — the platform's own: no pair of a figure's numbers stands on one
 * line of the bank, none is a number pair of the story (`trainer.test.js`). A figure is two lines through the vertex V,
 * the reference stakes A (line 1) and B (line 2) at `a` and `b`, the stakes C and D at the SIGNED `c` and `d`.
 *   parallel   c / a = d / b, the same order (nested: 0 < c < a; beyond: c > a; butterfly: c, d < 0)
 *   order      |c| / a = |d| / b, the stakes on two different sides of V (equal ratios, not parallel)
 *   apart      |c| / a ≠ |d| / b, ratios that round alike (to 0,1 at least): the exact comparison decides
 */
/** A family of figures computed from (k, a, b, the side of C): c = ± a × k, d = ± b × k — d is never typed. */
const fam = (list, shape) => list.map(([k, a, b, s = 1]) => shape(k, a, b, s));
const par = (k, a, b, s) => ({
  a,
  b,
  c: write(times(times(a, k), String(s))),
  d: write(times(times(b, k), String(s))),
});
const ord = (k, a, b, s) => ({
  a,
  b,
  c: write(times(times(a, k), String(s))),
  d: write(times(times(b, k), String(-s))),
});
export const FIGURES = {};
FIGURES.parallel = fam(
  [
    ['4/13', '39', '65'], // c = 12, d = 20
    ['3/7', '35', '49'], // c = 15, d = 21
    ['7/11', '22', '55'], // c = 14, d = 35
    ['2/9', '45', '63', -1], // c = −10, d = −14 (a butterfly)
    ['5/13', '39', '52', -1], // c = −15, d = −20
    ['3/7', '28', '56'], // c = 12, d = 24
  ],
  par,
);
FIGURES.order = fam(
  [
    ['3/7', '28', '56'], // c = 12, d = −24
    ['5/13', '39', '65'], // c = 15, d = −25
    ['7/11', '33', '55', -1], // c = −21, d = 35
  ],
  ord,
);
/** « Where to plant D? » with a decimal answer (the bank's l4-004 q1): d = c × b / a ends in « ,5 ». */
FIGURES.plant = fam(
  [
    ['3/8', '24', '44'], // c = 9, d = 16,5
    ['7/8', '16', '28', -1], // c = −14, d = −24,5
    ['5/8', '56', '44'], // c = 35, d = 27,5
  ],
  par,
);
/** Two ratios that differ and round alike to 0,1 (the second also to 0,01): the exact comparison decides. */
FIGURES.apart = [
  { a: '16', b: '28', c: '11', d: '19' }, // 11/16 ≈ 0,69 · 19/28 ≈ 0,68: « 0,7 » both; 308 ≠ 304
  { a: '19', b: '31', c: '11', d: '18' }, // 11/19 ≈ 0,579 · 18/31 ≈ 0,581: « 0,6 » and « 0,58 » both; 341 ≠ 342
  { a: '23', b: '37', c: '-13', d: '-21' }, // 13/23 ≈ 0,565 · 21/37 ≈ 0,568: « 0,6 » and « 0,57 » both; 481 ≠ 483
  { a: '29', b: '43', c: '12', d: '17' }, // 12/29 ≈ 0,41 · 17/43 ≈ 0,40: « 0,4 » both; 516 ≠ 493
];

/**
 * A number typed in a DECIMAL box (digits and at most one comma, « 22,5 »; a point typed is a comma) — exact text, or
 * null (an empty box, a word, a sign, NaN).
 */
export function typedNumber(x) {
  if (typeof x === 'number') return Number.isFinite(x) && x >= 0 ? typedNumber(String(x)) : null;
  const t = String(x ?? '').trim();
  if (!/^\d+([,.]\d+)?$/.test(t)) return null;
  const v = tryRead(t);
  return v ? write(v) : null;
}
/** A whole number typed in one box, or null. */
export function typedWhole(x) {
  if (typeof x === 'number') return Number.isInteger(x) && x >= 0 ? x : null;
  const t = String(x ?? '').trim();
  return /^\d+$/.test(t) ? Number(t) : null;
}
/** A fraction typed over a bar, as text « p/q » — or null (an empty box, a denominator 0). */
export function typedFrac(n, d) {
  const [p, q] = [typedWhole(n), typedWhole(d)];
  return p == null || !q ? null : `${p}/${q}`;
}
