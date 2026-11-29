/**
 * THE NUMBERS of the four missions of « أدمج تعلّماتي » (unit 9, `docs/reports/UNIT9_L4_WADIYA_IDMAJIYA_TALIS_DESIGN.md`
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
/** The square root of an exact square (a length of a right triangle); throws when it is not one. */
function root(x) {
  const r = read(Math.sqrt(approx(x)).toFixed(6));
  if (!equal(times(r, r), x)) throw new Error(`numbers: ${write(x)} is not the square of a decimal`);
  return r;
}
/** The nearest whole number of a positive exact number (an approximation asked « إلى 1 »). */
const rounded = (x) => Math.round(approx(x));
/** A point of a figure, for DRAWING only. */
const at = (x, y) => [approx(x), approx(y)];

// ───────────────────────────── mission 1 — « ظلّ المئذنة » ─────────────────────────────
const stick = read('1,6');
const ten = read('1,2');
const five = read('2');
const ground = read('16,5');
const wall = read('2,5');
const stairs = read('116');
const riser = read('0,2');
/** At 10:00 the rays fall 1,6 for 1,2 along the ground: the stick's ratio. */
const slope10 = over(stick, ten);
const slope17 = over(stick, five);
const LS = over(times(ground, stick), ten);

export const M1 = {
  stick,
  ten,
  five,
  ground,
  wall,
  stairs,
  riser,
  slope10,
  KL: wall,
  LE: ground,
  LS,
  KS: plus(wall, LS),
  balcony: times(stairs, riser),
  /** The distractors, each the mistake it stands for. */
  wrong: {
    /** the 17:00 stick with the 10:00 shadow */
    LS17: over(times(ground, stick), five),
    KS17: plus(wall, over(times(ground, stick), five)),
    /** the ratio upside down */
    LSflip: over(times(ground, ten), stick),
    KSflip: plus(wall, over(times(ground, ten), stick)),
    /** the climb on the wall taken as more street */
    slant: plus(ground, wall),
    /** the wall forgotten */
    KSnoWall: LS,
  },
  /**
   * Where the ray through a summit at height `H` lands, at the hour of `slope`: on the street ({ x, y: 0 }) or on the
   * wall ({ x: 18, y }). The world draws what he typed with it.
   */
  ray(H, slope = slope10) {
    const x = over(H, slope);
    if (compare(x, ground) <= 0) return { on: 'street', x, y: read(0) };
    return { on: 'wall', x: ground, y: minus(H, times(ground, slope)) };
  },
  slope17,
};

// ───────────── mission 1 BUILT (design v5.1 §3.1, §4 « v5 »): the scene's numbers — what the tape reads ─────────────
// `M1` above is v3's paper (the board's memo and the figure still read it); the built mission reads `M1S` only.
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

// ───────────────────────────── mission 2 — « أنبوب فوق القناة » ─────────────────────────────
const SE = read('6');
const EF = read('5,4');
const MN = read('12,6');
const SH = read('4,8');
const into = read('0,5');
const piece = read('4');
const k2 = over(EF, MN);
const SM = over(SE, k2);
const x2 = minus(SM, SE);
const SK = over(SH, k2);
const HE = root(minus(times(SE, SE), times(SH, SH)));
const pipe = plus(x2, times(2, into));

export const M2 = {
  SE,
  EF,
  MN,
  SH,
  into,
  piece,
  k: k2,
  /** the cross product and the distribution: 5,4 (6 + x) = 6 × 12,6 → 32,4 + 5,4 x = 75,6 */
  left: times(EF, SE),
  right: times(SE, MN),
  x: x2,
  SM,
  SK,
  HK: minus(SK, SH),
  pipe,
  pieces: Math.ceil(approx(over(pipe, piece))),
  share: over(pipe, piece),
  wrong: {
    /** 6 / x = 5,4 / 12,6: the piece taken for the side */
    xPiece: over(times(SE, MN), EF),
    /** 6 / (6 + x) = 12,6 / 5,4: the ratio upside down */
    xFlip: minus(over(times(SE, EF), MN), SE),
    /** 5,4 (6 + x) read 6 + 5,4 x */
    undistributed: SE,
    /** 5,4 and 6 added */
    added: plus(EF, SE),
    /** SK taken for the width */
    width: SK,
  },
  /** The figure's points (metres, top view: the near edge y = 0, the far edge y = HK). */
  points: {
    S: at(0, minus(0, SH)),
    H: at(0, 0),
    K: at(0, minus(SK, SH)),
    E: at(HE, 0),
    F: at(plus(HE, EF), 0),
    M: at(times(HE, over(SK, SH)), minus(SK, SH)),
    N: at(times(plus(HE, EF), over(SK, SH)), minus(SK, SH)),
  },
  /** The unit vector of the pipe, from E towards M. */
  along: [approx(over(HE, SE)), approx(over(SH, SE))],
};

// ───────────────────────────── mission 3 — « الكعكة تحت الغطاء » ─────────────────────────────
const H3 = read('38');
const R3 = read('20');
const D3 = read('30');
const r3 = over(D3, 2);
const h3 = over(times(H3, minus(R3, r3)), R3);
const V3 = times(times(r3, r3), h3);

export const M3 = {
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
  },
  /** The cover's radius at height `t`: the cake of height t fits when 15 is under it. */
  radiusAt: (t) => over(times(R3, minus(H3, t)), H3),
  /** gap, touch or pierce, for a cake of height t */
  fit(t) {
    const c = compare(r3, over(times(R3, minus(H3, read(t))), H3));
    return c < 0 ? 'gap' : c === 0 ? 'touch' : 'pierce';
  },
};

// ───────────────────────────── mission 4 — « طاولة الكيّ » ─────────────────────────────
const OA = read('50');
const OD = read('70');
const ID = read('42');
const OB2 = read('52');
const OC2 = read('68');
const OI = root(minus(times(OD, OD), times(ID, ID)));
const k4 = over(OA, OD);
const CD = times(2, ID);
const OJ = times(OI, k4);
/** The classmate's copy: the squares added, then rounded at each line. */
const sq = plus(times(OD, OD), times(ID, ID));
const copyOI = tenth(read(Math.sqrt(approx(sq)).toFixed(6)));
const copyOJ = tenth(times(copyOI, k4));

export const M4 = {
  OA,
  OB: OA,
  OC: OD,
  OD,
  ID,
  low: read('94'),
  high: read('98'),
  OB2,
  OC2,
  k: k4,
  leg: plus(OA, OD),
  CD,
  AB: times(CD, k4),
  OI,
  OJ,
  IJ: plus(OI, OJ),
  p1: times(OB2, OD),
  p2: times(OC2, OA),
  copy: { sq, OI: copyOI, OJ: copyOJ, IJ: plus(copyOI, copyOJ) },
  wrong: {
    /** the ratio over the whole leg */
    whole: plus(OA, OD),
    /** CD taken as ID */
    half: ID,
    /** AB with the ratio upside down */
    ABflip: over(times(CD, OD), OA),
    /** the squares added: OI² = OD² + ID² */
    OIsq: plus(times(OD, OD), times(ID, ID)),
    /** the lengths for the squares */
    OIminus: minus(OD, ID),
    OIplus: plus(OD, ID),
    /** OJ = OI, or OJ by the ratio upside down */
    OJsame: OI,
    OJflip: over(times(OI, OD), OA),
  },
  /** The figure's points (cm, side view). */
  points: {
    I: at(0, 0),
    O: at(0, OI),
    D: at(ID, 0),
    C: at(minus(0, ID), 0),
    A: at(minus(0, times(ID, k4)), plus(OI, OJ)),
    B: at(times(ID, k4), plus(OI, OJ)),
    J: at(0, plus(OI, OJ)),
  },
  /** After the hole is moved: the foot C₂ on the floor, the top B₂ on the leg [B₂C₂] through O. */
  moved() {
    // for DRAWING only: 68² − 56² is no square (the foot C₂ is where the leg meets the floor)
    const IC2 = Math.sqrt(approx(minus(times(OC2, OC2), times(OI, OI))));
    const t = over(OB2, OC2);
    return { C2: at(minus(0, IC2), 0), B2: at(times(IC2, t), plus(OI, times(OI, t))), IC2 };
  },
};

/** Rounded to one decimal, as a classmate writes « ≈ 81,6 » (for the copy's lines only). */
function tenth(x) {
  return read((Math.round(approx(x) * 10) / 10).toFixed(1));
}
