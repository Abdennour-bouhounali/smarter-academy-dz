/**
 * THE NUMBERS of the two missions of « أدمج تعلّماتي » (unit 9, `docs/reports/UNIT9_L4_WADIYA_IDMAJIYA_TALIS_DESIGN.md`
 * §4) — pure, exact (`kit/exact.js`: rationals, never a float that decides). Each mission gives its DATA here; every
 * answer, every distractor (the mistake it stands for) and every point of its figure is COMPUTED from them. The
 * missions write what they show with `write` (« 26,5 ») and `tex` (« 26{,}5 »); `numbers.test.js` re-computes each one
 * from the design's table.
 */
import {
  approx,
  compare,
  equal,
  minus,
  over,
  plus,
  read,
  tex,
  times,
  tryRead,
  write,
} from '../../../../../../common/gameworld/kit/exact';

export { approx, compare, equal, minus, over, plus, read, tex, times, write };

/** A typed box (a whole box gives a Number, a decimal box its text) as an exact number, or null. */
export const valueOf = (x) => (x == null || x === '' ? null : tryRead(typeof x === 'number' ? String(x) : x));
/** Is the box's value exactly `n`? */
export const is = (x, n) => {
  const v = valueOf(x);
  return v != null && equal(v, n);
};
/** a / b = c / d, by the cross products. */
export const sameRatio = (a, b, c, d) => equal(times(a, d), times(b, c));
/** The nearest whole number of a positive exact number (an approximation asked « إلى 1 »). */
const rounded = (x) => Math.round(approx(x));
// ───────────── mission 1 BUILT (design v5.1 §3.1, §4 « v5 »): the scene's numbers — what the tape reads ─────────────
const s1 = {
  stick: read('1,6'),
  ten: read('1,2'),
  five: read('2'),
  side: read('3'),
  face: read('16,5'),
  shaft: read('24,2'),
  top: read('26,5'),
  wallH: read('4'),
  stairs: read('116'),
  riser: read('0,2'),
};
const half1 = over(s1.side, 2);
const KW1 = plus(s1.face, half1);
const t10 = over(s1.stick, s1.ten);
const t17 = over(s1.stick, s1.five);
const LS1 = times(KW1, t10);
/** The height a ray of slope `t` through a point at `h`, `d` metres before the wall, reaches on the wall. */
const onWall = (h, d, t = t10) => minus(h, times(d, t));

export const M1S = {
  ...s1,
  half: half1,
  KW: KW1,
  slope10: t10,
  slope17: t17,
  /** E: the ray through S meets the wall here — the highest point of the shadow on the wall */
  E: onWall(s1.top, KW1),
  /** the shaft's top edge on the face → the top of the band of shadow on the wall */
  band: onWall(s1.shaft, s1.face),
  KL: onWall(s1.top, KW1),
  LS: LS1,
  KS: plus(onWall(s1.top, KW1), LS1),
  balcony: times(s1.stairs, s1.riser),
  wrong: {
    /** K taken at the face: KW = 16,5 */
    KWface: s1.face,
    /** the whole side added: KW = 19,5 */
    KWwhole: plus(s1.face, s1.side),
    /** the 17:00 stick, the classmate's copy */
    LS17: times(KW1, t17),
    KS17: plus(onWall(s1.top, KW1), times(KW1, t17)),
    /** the ratio upside down */
    LSflip: over(times(KW1, s1.ten), s1.stick),
    KSflip: plus(onWall(s1.top, KW1), over(times(KW1, s1.ten), s1.stick)),
  },
};

// ───────────────────────────── mission 2 BUILT — « الكعكة تحت الغطاء » (design v9.1, v9.2) ─────────────────────────────
const H3 = read('38');
const R3 = read('20');
const D3 = read('30');
const r3 = over(D3, 2);
const h3 = over(times(H3, minus(R3, r3)), R3);
const V3 = times(times(r3, r3), h3);

export const M2S = {
  H: H3,
  R: R3,
  D: D3,
  r: r3,
  h: h3,
  SI: minus(H3, h3),
  k: over(r3, R3),
  V: V3,
  Vround: rounded(times(V3, read(String(Math.PI)))),
  cover: over(times(times(R3, R3), H3), 3),
  coverRound: rounded(times(over(times(times(R3, R3), H3), 3), read(String(Math.PI)))),
  wrong: {
    /** π = 3,14 */
    V314: times(V3, read('3,14')),
    V314round: rounded(times(V3, read('3,14'))),
    /** the diameter for the radius */
    VD: times(times(D3, D3), h3),
    VDround: rounded(times(times(times(D3, D3), h3), read(String(Math.PI)))),
    /** the radius not squared */
    Vflat: times(r3, h3),
    /** a third, as for a cone */
    Vthird: over(V3, 3),
    /** h / SO = IM / OA: h is IO, not SI */
    hFlip: over(times(H3, r3), R3),
    /** SI / IO = IM / OA: a piece of the axis for its whole */
    hPiece: over(times(H3, R3), plus(R3, r3)),
    /** the cover as a cylinder */
    coverCyl: times(times(R3, R3), H3),
    /** the diameter in the equality: (38 − h) / 38 = 30 / 20 → h = −19 (never written: « لا ارتفاع سالب ») */
    hDiam: minus(H3, over(times(H3, D3), R3)),
  },
  /** The cover's radius at height `t`: the cake of height t fits when 15 is under it. */
  radiusAt: (t) => over(times(R3, minus(H3, t)), H3),
  /** gap, touch or pierce, for a cake of height t */
  fit(t) {
    const c = compare(r3, over(times(R3, minus(H3, read(t))), H3));
    return c < 0 ? 'gap' : c === 0 ? 'touch' : 'pierce';
  },
};
