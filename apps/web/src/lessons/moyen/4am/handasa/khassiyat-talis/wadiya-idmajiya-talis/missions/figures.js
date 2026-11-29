/**
 * THE FIGURES of the four missions (design §3.1–§3.4): `GeoFigure` specs (`components/geoFigure.js`), TO SCALE, in the
 * situation's own unit (m or cm), drawn in the runner's figure panel (`gameworld/missions/`, delta B3). Pure: each
 * function takes what the student typed or chose and returns the figure the world BUILDS from it — a summit at the
 * height he wrote, a pipe of the length he found, a cake at the height he tried, a board at the height he computed.
 * No figure prints a value the step asks (the missions' tests read every label). Plain strings only: no `$`.
 */
import { M1, M2, M3, M4, approx, write } from './numbers';

const num = (x) => (typeof x === 'number' ? x : approx(x));
const m = (x) => `${write(x)} m`;
const cm = (x) => `${write(x)} cm`;

// ───────────────────────────── mission 1 — the minaret, side view (metres) ─────────────────────────────

/**
 * The minaret KS, the street [KW], the wall [WV] and its part in shadow [WE].
 *   top     the summit's height the world draws (his number, or the true one)
 *   known   the summit's height is printed (after he found it)
 *   L       the point L of the rectangle KLEW (from step 4), with no length beside it
 *   tint    'SLE' | 'SKW' | 'SKE': a triangle he chose, tinted; `parallel` marks (LE) ∥ (KW)
 *   rays    the sun's rays from the summit: 'ten' (solid) and/or 'five' (dashed)
 * → [the minaret, the stick in an inset of its own scale] (the engine draws an array as a figure and its insets).
 */
export const minaret = (opts = {}) => [minaretView(opts), stick(opts.rays ?? [])];

/** The stick 1,6 m and its shadow at 10:00 (1,2 m); its 17:00 shadow (2 m) dashed when the 17:00 ray is drawn. */
function stick(rays) {
  const points = { g: [0, 0], t: [0, num(M1.stick)], s: [num(M1.ten), 0] };
  const segments = [
    { from: 'g', to: 't', label: m(M1.stick), tone: 'indigo', bold: true },
    { from: 'g', to: 's', label: m(M1.ten), tone: 'slate' },
    { from: 't', to: 's', tone: 'amber' },
  ];
  if (rays.includes('five')) {
    points.f = [num(M1.five), 0];
    segments.push({ from: 's', to: 'f', tone: 'slate', dashed: true });
    segments.push({ from: 't', to: 'f', tone: 'amber', dashed: true });
  }
  return {
    points,
    segments,
    rightAngles: [['t', 'g', 's']],
    hidden: Object.keys(points),
    ariaLabel: 'العصا الشاقولية وظلّها',
    maxWidth: 120,
  };
}

function minaretView({ top = M1.KS, known = false, L = false, tint = null, parallel = false, rays = [] } = {}) {
  const H = num(top);
  const points = {
    K: [0, 0],
    S: [0, H],
    W: [num(M1.ground), 0],
    V: [num(M1.ground), 4],
    E: [num(M1.ground), num(M1.wall)],
  };
  if (L || tint === 'SLE') points.L = [0, num(M1.wall)];
  const segments = [
    { from: 'K', to: 'S', label: known ? m(top) : '?', tone: 'indigo', bold: true },
    { from: 'K', to: 'W', label: m(M1.ground), arrows: parallel ? 1 : 0 },
    { from: 'W', to: 'V', tone: 'slate', bold: true },
    { from: 'W', to: 'E', label: m(M1.wall), tone: 'slate' },
  ];
  if (points.L) segments.push({ from: 'L', to: 'E', dashed: !parallel, arrows: parallel ? 1 : 0, tone: 'slate' });
  // V, the wall's top, is never named: its letter would sit on E's (the wall is 4 m on a minaret of 26,5 m)
  const hidden = ['V'];
  rays.forEach((hour, i) => {
    const p = M1.ray(top, hour === 'five' ? M1.slope17 : M1.slope10);
    const id = `r${i}`;
    points[id] = [num(p.x), num(p.y)];
    hidden.push(id);
    segments.push({ from: 'S', to: id, tone: 'amber', dashed: hour === 'five' });
  });
  const polygons = tint ? [{ points: tint.split(''), tone: tint === 'SLE' ? 'emerald' : 'rose' }] : [];
  return {
    points,
    segments,
    polygons,
    rightAngles: [['S', 'K', 'W']],
    // E above the wall's top: beside it, its letter sat on the label « 2,5 m »
    labels: { E: 'n' },
    hidden,
    ariaLabel: 'المئذنة وظلّها على الشارع ثمّ على الجدار',
    maxWidth: 360,
  };
}

// ───────────────────────────── mission 2 — the canal, top view (metres) ─────────────────────────────

/**
 *   pipe    a pipe of that length laid from E towards M (what his x gives)
 *   width   a width of that length drawn from H across the canal (what he wrote)
 *   bare    no length written but the width's (the classmate's copy, where the figure has the least room: it shows the
 *           width that copy gave against the canal; the data stay in the exam's text)
 */
export function canal({ pipe = null, width = null, found = {}, bare = false } = {}) {
  const P = M2.points;
  const far = P.K[1];
  const points = { ...P, n1: [-2, 0], n2: [24, 0], f1: [-2, far], f2: [24, far] };
  const segments = [
    { from: 'n1', to: 'n2', tone: 'sky', bold: true },
    { from: 'f1', to: 'f2', tone: 'sky', bold: true },
    // « 6 m » inside the angle at S (beside [SH] it sat on « H » and on « 4,8 m » once the panel is small)
    { from: 'S', to: 'E', label: m(M2.SE), labelSide: 1 },
    { from: 'E', to: 'M', label: found.EM ? m(found.EM) : '?' },
    { from: 'S', to: 'F' },
    { from: 'F', to: 'N' },
    { from: 'E', to: 'F', label: m(M2.EF) },
    { from: 'M', to: 'N', label: m(M2.MN) },
    { from: 'S', to: 'H', label: m(M2.SH), tone: 'slate' },
    { from: 'H', to: 'K', label: found.HK ? m(found.HK) : '?', tone: 'slate' },
  ];
  // bare: only the width is written — the canal's « ? » and, below, the width the copy gave
  if (bare) segments.forEach((sg) => sg.from !== 'H' && delete sg.label);
  const hidden = ['n1', 'n2', 'f1', 'f2'];
  if (pipe != null && num(pipe) > 0) {
    const x = num(pipe);
    points.p = [P.E[0] + x * M2.along[0], P.E[1] + x * M2.along[1]];
    hidden.push('p');
    // no length beside it: the pipe a wrong equality gives may be another length he must find (14 is SM)
    segments.push({ from: 'E', to: 'p', tone: 'rose', bold: true });
  }
  if (width != null && num(width) > 0) {
    points.w = [P.H[0], P.H[1] + num(width)];
    hidden.push('w');
    // its length on the canal's side: on the outer side it sat on « K »
    segments.push({ from: 'H', to: 'w', tone: 'rose', bold: true, label: m(width), labelSide: 1 });
  }
  return {
    points,
    segments,
    rightAngles: [
      ['S', 'H', 'E'],
      ['H', 'K', 'M'],
    ],
    labels: { H: 'w' },
    hidden,
    ariaLabel: 'القناة بضفّتيها، والوتدان، والأنبوب من E إلى M',
    maxWidth: 360,
  };
}

// ───────────────────────────── mission 3 — the cover and the cake (centimetres) ─────────────────────────────

const H3 = num(M3.H);
const R3 = num(M3.R);
const r3 = num(M3.r);

/** The two solids in perspective (delta B8: ellipses): the cover's base, the cake's two circles. */
export function solids({ h = M3.h } = {}) {
  const t = num(h);
  return {
    points: {
      S: [0, H3],
      O: [0, 0],
      A: [R3, 0],
      a: [-R3, 0],
      T: [0, t],
      N: [r3, 0],
      n: [-r3, 0],
      M: [r3, t],
      q: [-r3, t],
    },
    segments: [
      { from: 'S', to: 'A', tone: 'indigo' },
      { from: 'S', to: 'a', tone: 'indigo' },
      { from: 'N', to: 'M', tone: 'amber' },
      { from: 'n', to: 'q', tone: 'amber' },
      { from: 'S', to: 'O', dashed: true, tone: 'slate', label: cm(M3.H) },
    ],
    ellipses: [
      { center: 'O', rx: R3, ry: R3 / 4, back: true, tone: 'indigo' },
      { center: 'O', rx: r3, ry: r3 / 4, back: true, tone: 'amber' },
      { center: 'T', rx: r3, ry: r3 / 4, tone: 'amber' },
    ],
    hidden: ['O', 'A', 'a', 'T', 'N', 'n', 'M', 'q'],
    ariaLabel: 'غطاء على شكل مخروط دوران، وتحته كعكة على شكل أسطوانة',
    maxWidth: 360,
  };
}

/**
 * The AXIAL SECTION: the isosceles triangle of the cover, the rectangle of the cake standing on its base.
 *   h       the cake's height the world draws (a try, his h, or the touching one)
 *   tint    'SIM' | 'ANM': the triangle of the equality he chose, its parallel marked
 *   bare    no number on I, M or h (a right choice of step 6: gate 2, note 14)
 */
export function section({ h = M3.h, tint = null, bare = true, small = false } = {}) {
  const cake = h != null;
  const t = cake ? num(h) : 0;
  const points = { S: [0, H3], O: [0, 0], A: [R3, 0], 'A′': [-R3, 0] };
  const segments = [
    { from: 'S', to: 'A', tone: 'indigo', bold: true },
    { from: 'S', to: 'A′', tone: 'indigo', bold: true },
    { from: 'A′', to: 'O', tone: 'indigo' },
    { from: 'O', to: 'A', tone: 'indigo', label: small ? undefined : cm(M3.R), arrows: tint === 'SIM' ? 1 : 0 },
    {
      from: 'S',
      to: 'O',
      tone: 'slate',
      dashed: true,
      label: small ? undefined : cm(M3.H),
      arrows: tint === 'ANM' ? 1 : 0,
    },
  ];
  if (cake) {
    Object.assign(points, { N: [r3, 0], M: [r3, t], 'N′': [-r3, 0], 'M′': [-r3, t], I: [0, t] });
    segments.push(
      // the cake's height inside it: on the outer side its label sat on « M »
      {
        from: 'N',
        to: 'M',
        tone: 'amber',
        label: small || bare ? undefined : cm(h),
        labelSide: -1,
        arrows: tint === 'ANM' ? 1 : 0,
      },
      { from: 'M′', to: 'M', tone: 'amber', arrows: tint === 'SIM' ? 1 : 0 },
      { from: 'M′', to: 'N′', tone: 'amber' },
    );
  }
  return {
    points,
    segments,
    polygons: tint ? [{ points: tint === 'SIM' ? ['S', 'I', 'M'] : ['A', 'N', 'M'], tone: 'emerald' }] : [],
    rightAngles: [
      ['S', 'O', 'A'],
      ...(cake
        ? [
            ['S', 'I', 'M'],
            ['A', 'N', 'M'],
          ]
        : []),
    ].filter(() => !small),
    hidden: small ? Object.keys(points) : ['N′', 'M′'].filter((n) => n in points),
    ariaLabel: 'المقطع المحوري: مثلّث متساوي الساقين، وعلى قاعدته مستطيل',
    maxWidth: small ? 180 : 360,
  };
}

/** The three drawings of step 4 (delta B4, panels of 180 × 120): what a cut through the axis shows. */
export const cuts = {
  /** the right one: a whole triangle, the cake's rectangle inside it */
  section: () => section({ small: true }),
  /** a view from above: two circles, no height */
  circles: () => ({
    points: { O: [0, 0], A: [R3, 0], N: [r3, 0] },
    circles: [
      { center: 'O', radius: R3, tone: 'indigo' },
      { center: 'O', radius: r3, tone: 'amber' },
    ],
    hidden: ['O', 'A', 'N'],
    ariaLabel: 'دائرتان لهما المركز نفسه',
    maxWidth: 180,
  }),
  /** the cover cut in two pieces: a rectangle with a small triangle standing on it */
  apart: () => {
    const t = num(M3.h);
    return {
      points: { a: [-r3, 0], b: [r3, 0], c: [r3, t], d: [-r3, t], S: [0, H3] },
      segments: [
        { from: 'a', to: 'b', tone: 'amber' },
        { from: 'b', to: 'c', tone: 'amber' },
        { from: 'c', to: 'd', tone: 'amber' },
        { from: 'd', to: 'a', tone: 'amber' },
        { from: 'd', to: 'S', tone: 'indigo' },
        { from: 'c', to: 'S', tone: 'indigo' },
      ],
      hidden: ['a', 'b', 'c', 'd', 'S'],
      ariaLabel: 'مستطيل وفوقه مثلّث صغير',
      maxWidth: 180,
    };
  },
};

// ───────────────────────────── mission 4 — the ironing board, side view (centimetres) ─────────────────────────────

/**
 * The two legs crossing at O, the floor, the board.
 *   AB      a board of that length (what he typed): the upper legs scaled to it, A and B on the legs
 *   level   the board's height above the floor the world draws (his IJ, or the true one); the legs keep theirs
 *   moved   the hole of [BC] moved: B₂C₂ and the tilted board A–B₂
 *   labels  the lengths printed beside the figure (what he has found)
 *   bare    no length written (the classmate's copy, where the figure has the least room: it shows the board that copy
 *           raised over the legs; the lengths stay in the exam's text and on his sheet)
 */
export function board({ AB = null, level = null, moved = false, found = {}, bare = false } = {}) {
  const P = M4.points;
  const O = P.O;
  const t = AB == null ? num(M4.k) : num(AB) / num(M4.CD);
  const A = [O[0] - (P.D[0] - O[0]) * t, O[1] - (P.D[1] - O[1]) * t];
  const B = [-A[0], A[1]];
  const y = level == null ? A[1] : num(level);
  // the floor a little beyond the feet, the board a little beyond the legs' tops
  const f = P.D[0] + 15;
  const e = Math.abs(A[0]) + 40;
  const points = { I: P.I, O, D: P.D, C: P.C, A, B, J: [0, y], f1: [-f, 0], f2: [f, 0], b1: [-e, y], b2: [e, y] };
  const segments = [
    { from: 'f1', to: 'f2', tone: 'slate', bold: true },
    // outside the X: inside it, « 50 cm » sat on the board's « 60 cm »
    { from: 'A', to: 'O', tone: 'indigo', label: cm(M4.OA), labelSide: 1, bold: true },
    { from: 'O', to: 'D', tone: 'indigo', label: cm(M4.OD), bold: true },
    { from: 'I', to: 'D', tone: 'slate', label: cm(M4.ID) },
    { from: 'O', to: 'I', tone: 'slate', dashed: true, label: found.OI ? cm(found.OI) : undefined },
    { from: 'O', to: 'J', tone: 'slate', dashed: true },
  ];
  const hidden = ['f1', 'f2', 'b1', 'b2'];
  if (moved) {
    const mv = M4.moved();
    points.C = mv.C2;
    points.B = mv.B2;
    const dx = mv.B2[0] - A[0];
    const dy = mv.B2[1] - A[1];
    points.b1 = [A[0] - 0.5 * dx, A[1] - 0.5 * dy];
    points.b2 = [mv.B2[0] + 0.5 * dx, mv.B2[1] + 0.5 * dy];
    segments.push(
      { from: 'C', to: 'B', tone: 'indigo', bold: true },
      { from: 'b1', to: 'b2', tone: 'amber', bold: true },
    );
  } else {
    segments.push(
      { from: 'C', to: 'B', tone: 'indigo', bold: true },
      { from: 'b1', to: 'b2', tone: 'amber', bold: true },
      // under [AB], between the legs: above it, the board and J take the room
      { from: 'A', to: 'B', tone: 'amber', label: found.AB ? cm(found.AB) : undefined, labelSide: 1 },
    );
  }
  if (bare) segments.forEach((sg) => delete sg.label);
  return {
    points,
    segments,
    rightAngles: [['O', 'I', 'D']],
    // J above the board, the board's « 60 cm » under [AB]: both above, the letter sat on the length; O beside the
    // crossing, off the dashed axis
    labels: { J: 'n', O: 'e' },
    hidden,
    ariaLabel: 'طاولة الكيّ من الجانب: ساقان متقاطعتان في O، واللوح فوقهما',
    maxWidth: 360,
  };
}
