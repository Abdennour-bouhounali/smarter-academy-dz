/**
 * The numbers of lesson `inshaat-talis` (« إنشاءات هندسية وتطبيقات خاصية طالس »), COMPUTED — never typed twice. The
 * design is `docs/reports/UNIT9_L3_INSHAAT_TALIS_DESIGN.md` (v3, §2–§6). The situation's GIVENS are written once
 * (`GIVENS`); every other number of the lesson — the stages' facts, the experiments' rounds, the attacks, the last
 * steps, the mission, the river — is computed from them by the functions below, exactly (`kit/exact.js`; a root by
 * `nilePyramids/surd.js`). `math.test.js`-like checks live in `story.test.js`: it recomputes the design's table §6.
 * The kit's and the world's helpers are RE-EXPORTED (defects.md D8 — never a copy).
 *
 * THE THREE KEYS, in the order of the story (design §1.3):
 *   🪢 K1 « تقسيم قطعة إلى قطع متقايسة » (P1) · ⚖️ K2 « نقطة تقسم قطعة بنسبة معلومة » (P1) · 📏 K3 « إنشاء قطعة طولها معلوم » (P2)
 * `journey.js › KEYS` writes the same ids as single-quoted literals (the status script reads that line).
 */
import { compare, minus, over, plus, read, times, tryRead, write } from '../../../../../../common/gameworld/kit/exact';
import { lenRoot, lenTimes, lenWrite } from '../../../../../../common/gameworld/nilePyramids/surd';

export {
  approx,
  compare,
  equal,
  fourth,
  isDecimal,
  isInteger,
  minus,
  over,
  plus,
  read,
  tex,
  times,
  write,
} from '../../../../../../common/gameworld/kit/exact';
export {
  lenApprox,
  lenCompare,
  lenEqual,
  lenOver,
  lenRead,
  lenRoot,
  lenTex,
  lenTimes,
  lenWrite,
} from '../../../../../../common/gameworld/nilePyramids/surd';
export { listAr, ltr } from '../../../../../../common/gameworld/kit/authoring/numbers';

export const K1 = 'taqsim-qita';
export const K2 = 'nuqtat-nisba';
export const K3 = 'insha-tul';

// ───────────────────────────── the situation's givens (written ONCE) ─────────────────────────────

/**
 * Every number the design CHOOSES (§2–§5); all the others are computed from these. A length is text (« 47 », « 2,5 »).
 * A ratio of a record is { p, q } (MA / MB = p / q); `where`: 'in' (a point of the segment) or 'out'.
 */
export const GIVENS = {
  /** stage 1 « حقل النيل »: the boundary [AB], seven families, the lot's farthest knot; the compass's openings tried */
  field: { AB: '47', n: 7, lotMax: 8, opening: '5', opening2: '4', cos: '4/5' },
  /** 🪢 R3 (the apprentice's sand), the attacks, the last step */
  divide: {
    apprentice: { L: '26', steps: ['3', '3', '3', '4'] },
    attack: { L: '29', n: 6, opening: '4' },
    use: { L: '51', n: 6, k: 5 },
  },
  /** stage 2 « عرض النيل »: the bank [AB], the compass opening on both parallels, the record's three lines */
  river: {
    AB: '46',
    opening: '3',
    M: { p: 5, q: 4, where: 'in' },
    N: { p: 9, q: 5, where: 'out' },
    J: { p: 2, q: 9, where: 'out' },
    /** R0: the two knots around the record's M */
    knots: ['25', '26'],
    /** R2: the apprentice's two openings (5 marks of 2 knots at A, 4 marks of 3 knots at B) */
    apprentice: { a: '2', b: '3' },
  },
  /** ⚖️ attacks on [CD] and the last step on [RT] */
  ratio: {
    attack: { CD: '39', K: { p: 6, q: 7, where: 'in' }, L: { p: 5, q: 9, where: 'out' } },
    use: { RT: '48', K: { p: 9, q: 7, where: 'in' }, L: { p: 7, q: 3, where: 'out' } },
  },
  /** stage 3 « رمال الهضبة »: the garden and its plan, the rounds of 📏, its attacks and its last step */
  fourth: {
    garden: { side: '15', other: '12', plan: '13' },
    /** R0's two knots */
    knots: ['10', '11'],
    R1: { a: '15', b: '13', c: '12' },
    R3: { a: '5', b: '11', c: '4' },
    R4: { a: '7', b: '6', legs: ['4', '5'] },
    attacks: [
      { a: '8', b: '5', c: '9' },
      { a: '10', b: '13', c: '14' },
    ],
    use: { a: '8', b: '11', c: '10', legs: ['6', '15'], k: '4/7' },
  },
  /** the final mission « الحقل الجديد »: ABC right-angled at A, the record's gate S and shadoof W */
  mission: { AB: '6', AC: '27', S: { p: 7, q: 2, where: 'in' }, W: { p: 7, q: 4, where: 'out' } },
};

// ───────────────────────────── the computations ─────────────────────────────

/** One of n equal parts of L. */
export const share = (L, n) => write(over(L, String(n)));
/** The k-th point of a segment cut into n equal parts: k / n × L. */
export const partAt = (L, k, n) => write(times(over(String(k), String(n)), L));
/** What the world says of a lot of `knot` laid n times against the line `truth`: under · on · over. */
export function lotFact(knot, n, truth) {
  const c = compare(times(String(knot), String(n)), truth);
  return c < 0 ? 'under' : c === 0 ? 'on' : 'over';
}
/** The foot of the k-th mark of a ray at `opening` × k when the lines are square to (AB): opening × k × cos. */
export const squareFoot = (opening, k, cos) => write(times(times(opening, String(k)), cos));

/**
 * The fan of a construction (🪢): marks at the sums of `steps` on the ray, the mark `join` (1-based) joined to B, the
 * parallels through every other mark. → the points on (AB), each `L × (its mark) / (the joined mark)`.
 */
export function fanPoints(L, steps, join) {
  const marks = steps.reduce((acc, s) => [...acc, write(plus(acc.at(-1) ?? '0', s))], []);
  const base = marks[join - 1];
  return marks.map((m) => write(over(times(L, m), base)));
}

/**
 * A point M of the line (AB) given by MA / MB = p / q, built on two parallel lines through A and B: p marks from A,
 * q from B; `sides` 'opposite' or 'same'. → { at, MA, MB, where } — `at` the signed AM (A at 0, B at L); `where`
 * 'in' · 'beyondB' · 'beforeA' · 'parallel'. Opposite sides: AM = p L / (p + q). The same side: AM = p L / (p − q).
 */
export function ratioPoint(L, p, q, sides) {
  if (sides === 'same' && p === q) return { at: null, MA: null, MB: null, where: 'parallel' };
  const den = sides === 'opposite' ? p + q : p - q;
  const at = write(over(times(String(p), L), String(den)));
  const MA = write(compare(at, '0') < 0 ? minus('0', at) : at);
  const back = minus(at, L);
  const MB = write(compare(back, '0') < 0 ? minus('0', back) : back);
  const where = sides === 'opposite' ? 'in' : compare(at, L) > 0 ? 'beyondB' : 'beforeA';
  return { at, MA, MB, where };
}
/** The record's point, built right: opposite sides for a point of the segment, the same side for one outside. */
export const recordPoint = (L, r) => ratioPoint(L, r.p, r.q, r.where === 'in' ? 'opposite' : 'same');
/** AM / AB of a point between A and B: p / (p + q); outside: p / |p − q|. */
export const toWhole = (r) => write(over(String(r.p), String(r.where === 'in' ? r.p + r.q : Math.abs(r.p - r.q))));

/** 📏 the bank's layout: OC = a, OD = b on [Ox), OE = c on [Oy); E joined to C, the parallel through D: OF = b c / a. */
export const fourthOf = ({ a, b, c }) => lenWrite(lenTimes(b, write(over(c, a))));
/** E joined to D instead (the inverted product, NISBA-MAQLUBA): OF = a c / b. */
export const invertedOf = ({ a, b, c }) => lenWrite(lenTimes(a, write(over(c, b))));
/** The hypotenuse of a right triangle of legs l1 and l2, exact: √(l1² + l2²). */
export const hypOf = ([l1, l2]) => lenRoot(write(plus(times(l1, l1), times(l2, l2))));
/** The square of the hypotenuse. */
export const hypSquare = ([l1, l2]) => write(plus(times(l1, l1), times(l2, l2)));
/** The whole m with m ≤ √x < m + 1 (x ≥ 0 rational): « الحبل بين العقدتين m و m+1 ». */
export function knotsAround(square) {
  let m = 0;
  while (compare(String((m + 1) * (m + 1)), square) <= 0) m += 1;
  return m;
}

// ───────────────────────────── the lesson's numbers (design §6), all computed ─────────────────────────────

const F = GIVENS.field;
const DV = GIVENS.divide;
const RV = GIVENS.river;
const RA = GIVENS.ratio;
const FO = GIVENS.fourth;
const MI = GIVENS.mission;
const seven = (x) => Array.from({ length: F.n }, () => x);

export const NUMBERS = {
  /** stage 1: the lot at each knot he may plant, its fact; the share no rope marks (47/7, no finite decimal) */
  field: {
    AB: F.AB,
    n: F.n,
    share: share(F.AB, F.n),
    lots: Object.fromEntries(
      Array.from({ length: F.lotMax }, (_, i) => i + 1).map((k) => [
        k,
        { laid: write(times(String(k), String(F.n))), fact: lotFact(k, F.n, F.AB) },
      ]),
    ),
    /** the six boundary stones planted after 🪢: M_k at k / 7 of [AB] */
    stones: Array.from({ length: F.n - 1 }, (_, i) => ({ name: `M${i + 1}`, at: `${i + 1}/${F.n}` })),
  },
  /** 🪢 the experiment `divide` (§3.2, §4.1) */
  taqsim: {
    R1: {
      right: fanPoints(F.AB, seven(F.opening), F.n),
      p6: fanPoints(F.AB, seven(F.opening), F.n - 1),
      square: Array.from({ length: F.n - 1 }, (_, i) => squareFoot(F.opening, i + 1, F.cos)),
      sixSteps: fanPoints(F.AB, seven(F.opening).slice(0, F.n - 1), F.n - 1),
      unequal: fanPoints(F.AB, [...seven(F.opening).slice(0, F.n - 1), '7'], F.n),
      /** M₁ with the right construction; with perpendiculars, at 0,8 × the opening */
      m1: share(F.AB, F.n),
    },
    R2: {
      opening: F.opening2,
      AP7: write(times(F.opening2, String(F.n))),
      right: fanPoints(F.AB, seven(F.opening2), F.n),
    },
    R3: {
      L: DV.apprentice.L,
      points: fanPoints(DV.apprentice.L, DV.apprentice.steps, DV.apprentice.steps.length),
      share: share(DV.apprentice.L, DV.apprentice.steps.length),
    },
    attack: {
      L: DV.attack.L,
      n: DV.attack.n,
      share: share(DV.attack.L, DV.attack.n),
      square: Array.from({ length: DV.attack.n - 1 }, (_, i) => squareFoot(DV.attack.opening, i + 1, F.cos)),
    },
    use: {
      L: DV.use.L,
      n: DV.use.n,
      k: DV.use.k,
      first: partAt(DV.use.L, 1, DV.use.n),
      kth: partAt(DV.use.L, DV.use.k, DV.use.n),
    },
  },
  /** ⚖️ the experiment `ratio` (§3.3, §4.2) */
  nisba: {
    AB: RV.AB,
    R0: Object.fromEntries(RV.knots.map((k) => [k, write(over(k, minus(RV.AB, k)))])),
    R1: {
      right: recordPoint(RV.AB, RV.M),
      exchanged: ratioPoint(RV.AB, RV.M.q, RV.M.p, 'opposite'),
      same: ratioPoint(RV.AB, RV.M.p, RV.M.q, 'same'),
    },
    R2: {
      ratio: write(over(times(String(RV.M.p), RV.apprentice.a), times(String(RV.M.q), RV.apprentice.b))),
      point: ratioPoint(
        RV.AB,
        Number(times(String(RV.M.p), RV.apprentice.a).n),
        Number(times(String(RV.M.q), RV.apprentice.b).n),
        'opposite',
      ),
    },
    R3: {
      right: recordPoint(RV.AB, RV.N),
      opposite: ratioPoint(RV.AB, RV.N.p, RV.N.q, 'opposite'),
      exchanged: ratioPoint(RV.AB, RV.N.q, RV.N.p, 'same'),
      toWhole: toWhole(RV.N),
    },
    R4: {
      right: recordPoint(RV.AB, RV.J),
      opposite: ratioPoint(RV.AB, RV.J.p, RV.J.q, 'opposite'),
      exchanged: ratioPoint(RV.AB, RV.J.q, RV.J.p, 'same'),
      toWhole: toWhole(RV.J),
    },
    attack: {
      CD: RA.attack.CD,
      K: recordPoint(RA.attack.CD, RA.attack.K),
      crooked: ratioPoint(RA.attack.CD, RA.attack.L.p, RA.attack.L.q, 'opposite'),
      L: recordPoint(RA.attack.CD, RA.attack.L),
    },
    use: {
      RT: RA.use.RT,
      K: recordPoint(RA.use.RT, RA.use.K),
      KtoWhole: toWhole(RA.use.K),
      /** the JUZ-KULL slip: 9/7 × 48 */
      partForWhole: write(times(over(String(RA.use.K.p), String(RA.use.K.q)), RA.use.RT)),
      L: recordPoint(RA.use.RT, RA.use.L),
    },
  },
  /** 📏 the experiment `fourth` (§3.4, §4.3) */
  tul: {
    R0: {
      truth: fourthOf({ a: FO.garden.side, b: FO.garden.plan, c: FO.garden.other }),
      ratios: FO.knots.map((k) => ({
        knot: k,
        plan: write(over(FO.garden.side, FO.garden.plan)),
        other: write(over(FO.garden.other, k)),
      })),
    },
    R1: { x: fourthOf(FO.R1), inverted: invertedOf(FO.R1) },
    R3: { x: fourthOf(FO.R3), inverted: invertedOf(FO.R3) },
    R4: {
      c: hypOf(FO.R4.legs),
      cKnot: knotsAround(hypSquare(FO.R4.legs)),
      x: lenWrite(lenTimes(hypOf(FO.R4.legs), write(over(FO.R4.b, FO.R4.a)))),
      inverted: lenWrite(lenTimes(hypOf(FO.R4.legs), write(over(FO.R4.a, FO.R4.b)))),
    },
    attacks: FO.attacks.map((t) => ({ ...t, x: fourthOf(t), inverted: invertedOf(t) })),
    use: {
      x: fourthOf(FO.use),
      inverted: invertedOf(FO.use),
      hyp2: hypSquare(FO.use.legs),
      hyp: hypOf(FO.use.legs),
      part: lenWrite(lenTimes(hypOf(FO.use.legs), FO.use.k)),
    },
  },
  /** the final mission « الحقل الجديد » (§5) */
  mission: {
    AB: MI.AB,
    AC: MI.AC,
    BC2: hypSquare([MI.AB, MI.AC]),
    BC: hypOf([MI.AB, MI.AC]),
    BCknot: knotsAround(hypSquare([MI.AB, MI.AC])),
    StoWhole: toWhole(MI.S),
    BS: lenWrite(lenTimes(hypOf([MI.AB, MI.AC]), toWhole(MI.S))),
    /** the channels through S and W, parallel to (AB), read on (AC): TA, TC and UA, UC */
    T: recordPoint(MI.AC, MI.S),
    U: recordPoint(MI.AC, MI.W),
  },
};

// ───────────────────────────── what a student types ─────────────────────────────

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
/** The rational of a typed fraction, written (« 7/9 »), or null. */
export const fracValue = (n, d) => {
  const t = typedFrac(n, d);
  return t == null ? null : write(read(t));
};
