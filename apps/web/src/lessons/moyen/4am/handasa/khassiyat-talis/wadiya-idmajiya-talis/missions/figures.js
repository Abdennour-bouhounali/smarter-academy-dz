/**
 * THE FIGURES of the cake mission (design §3.3): `GeoFigure` specs (`components/geoFigure.js`), TO SCALE, in the
 * centimetres, drawn in the runner's figure panel (`gameworld/missions/`, delta B3). Pure: each
 * function takes what the student typed or chose and returns the figure the world BUILDS from it — a cake at the
 * height he tried.
 * No figure prints a value the step asks (the missions' tests read every label). Plain strings only: no `$`.
 */
import { M3, approx, write } from './numbers';

const num = (x) => (typeof x === 'number' ? x : approx(x));
const cm = (x) => `${write(x)} cm`;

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
