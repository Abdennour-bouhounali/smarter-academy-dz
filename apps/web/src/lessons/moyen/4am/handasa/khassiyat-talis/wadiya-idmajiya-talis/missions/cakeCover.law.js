/**
 * THE CAKE'S LAW — mission 2 « الكعكة تحت الغطاء », BUILT (design v9.1–v9.3, L2). Pure: the bakery stall and where its
 * things stand, the transparent cover (a cone of revolution), the mould, the cake Sara has NOT baked yet (a dashed outline,
 * her layers of 1 cm from the empty tray), what each number of layers does under the cover (a gap up to 9, it pierces
 * from 10, never exactly touching), the cutting glass at its TWO places only (through the axis: the true axial section;
 * horizontal: two circles), the tape on the statement's lengths only, the statement's labels and letters, and every
 * consequence of his answers (his cake baked at his h, his volume poured into the mould, the classmate's cake). The set
 * (`gameworld/missionIsle/sets/cake.js`) DRAWS from it; the mission (`cakeCover.js`) judges with it; nothing else decides.
 *
 * Two frames. The SOLIDS' frame, in centimetres: O (the centre of the cover's base, on the tray) is the origin, y up the
 * axis, +x towards the mould, +z towards the shop's front (the camera). The STALL's frame, in metres: the floor under O is
 * the origin, the same axes. Every length that decides is EXACT (`numbers.js › M2S`); floats only draw.
 */
import { ltr } from '../../../../../../common/gameworld/missions/words';
import { M2S, approx, compare, minus, over, read, times, write } from './numbers';

const f = (x) => approx(x);
/** The statement's numbers, for drawing (cm). */
export const SIZE = Object.freeze({ SO: f(M2S.H), OA: f(M2S.R), D: f(M2S.D), r: f(M2S.r), h: f(M2S.h) });

/**
 * The stall, in metres (gate 6, note 6): a counter 90 cm high and 1,6 m long, the cover on its tray in the middle (its
 * apex at 1,28 m from the floor), the mould at its right, the glass on its stand at its left; Sara behind it (1,45 m),
 * her board behind her; Zero in front (scaled to 0,95 m by the set).
 */
export const STALL = Object.freeze({
  counter: { x0: -0.8, x1: 0.8, z0: -0.3, z1: 0.3, h: 0.9 },
  tray: { r: 0.25, t: 0.015 },
  O: { x: 0, y: 0.915, z: 0 },
  mould: { x: 0.47, z: 0.04, h: 12, wall: 0.6 }, // its height and wall in cm: it carries no line before his h
  glass: { x: -0.6, z: 0.02 },
  sara: { x: 0.36, z: -0.72 },
  board: { x: -0.62, y: 1.18, z: -0.95 },
  ruler: { x: -23 }, // cm: the axis's ruler stands beside the cover, its foot on the tray (« 38 cm » on it)
  floor: { x0: -2.4, x1: 2.4, z0: -1.6, z1: 2.6 },
  walk: { x0: -1.8, x1: 1.8, z0: -0.25, z1: 2.2 },
  zero: 0.44, // Zero's scale here: 0,95 m tall, his head at the counter's top — the helper, never the subject
});
/** The mould's rim in the solids' frame (cm): the mould stands on the counter, 1,5 cm under the tray's top. */
export const MOULD_TOP = STALL.mould.h - STALL.tray.t * 100;
/** A point of the solids' frame (cm) in the stall's frame (m). */
export const toStall = (p) => ({ x: STALL.O.x + p.x / 100, y: STALL.O.y + p.y / 100, z: STALL.O.z + p.z / 100 });

// ───────────────────────────── the cover and the cake ─────────────────────────────
/** The cover's radius at height `t` cm above its base (exact for a number of the statement, a float to draw). */
export const coverRadius = (t) => (SIZE.OA * (SIZE.SO - t)) / SIZE.SO;
/** A cake of radius 15 and height `h` (any number, typed or a count of layers) under the cover: EXACT. */
export function fit(h) {
  const t = read(h);
  if (compare(t, 0) <= 0) return 'none';
  return M2S.fit(write(t));
}
/** Sara's layers: 1 cm each, from the empty tray; at most 12 (the 12th stands far out of the cover). */
export const LAYERS = Object.freeze({ max: 12, cm: 1 });
/** What her layers do under the cover: 'empty' | 'gap' | 'pierce' — never 'touch' (the touch is between 9 and 10). */
export const layersFit = (n) => (n <= 0 ? 'empty' : fit(n));
/** The ring where a cake taller than h meets the cover — the cylinder's wall (r = 15) on the cone: y = h (9,5), drawn. */
export const crackAt = () => ({ y: SIZE.h, r: SIZE.r });
/**
 * THE TOP EDGE UNDER THE MAGNIFIER (the polish: « 0,26 cm » is the truth of 9 layers, too small to see at the stall's
 * scale): for a cake of radius 15 whose top is at `h` cm (a count of layers, or his h), what the close-up shows and writes
 * under its picture — the TRUE measure of each state, exact (gate B, note 1, the main session's decision of 2026-11-29: the
 * same « 0,26 » at 9 and at 10 made 9,5 a guess between two equal numbers):
 *   - a gap: the HORIZONTAL room between the top edge (M) and the cover at that height, R(H − h)/H − r (9 layers: 5/19);
 *   - the touch (h = 9,5): 0 cm;
 *   - a pierce: the close-up SHOWS the cake through the cover and writes NO number (gate B, second reading, N2: « بعمق
 *     0,5 cm » at 10 layers gave h = 10 − 0,5); `depth` (h − 9,5) only frames the lens.
 * → `{ fit, room (cm, the horizontal room, a float to draw), depth (cm, a float, 0 but for a pierce), size, word, value }`;
 * `size` is the length the close-up frames (it hides beyond `INSET_MAX`). Written to the hundredth, its zeros dropped,
 * « ≈ » when it is not exact.
 */
export const INSET_MAX = 3;
const cmText = (x) => {
  const exact = Math.abs(x * 100 - Math.round(x * 100)) < 1e-9;
  const s = x
    .toFixed(2)
    .replace(/\.?0+$/, '')
    .replace('.', ',');
  return `${exact ? '' : '≈ '}${s} cm`;
};
export function edgeRoom(h) {
  const t = read(String(h));
  const room = approx(minus(over(times(M2S.R, minus(M2S.H, t)), M2S.H), M2S.r));
  const k = fit(String(h));
  if (k === 'touch') return { fit: k, room: 0, depth: 0, size: 0, word: 'تلامس الحافّة العليا الغطاء', value: '0 cm' };
  if (k === 'pierce') {
    const depth = approx(minus(t, M2S.h));
    return { fit: k, room, depth, size: depth, word: 'تخترق الكعكة الغطاء', value: '' };
  }
  return { fit: k, room, depth: 0, size: room, word: 'فراغ أفقيّ بين الحافّة والغطاء', value: cmText(room) };
}
/** « n طبقات » — the count on Sara's board, the one number the world adds (gate 6, note 5). */
export function layersWord(n) {
  if (n === 0) return 'لا طبقة';
  if (n === 1) return 'طبقة واحدة';
  if (n === 2) return 'طبقتان';
  return `${n} ${n <= 10 ? 'طبقات' : 'طبقة'}`;
}

// ───────────────────────────── the cutting glass: TWO places only (gate 6, condition 2) ─────────────────────────────
/**
 * `axis`: vertical, through the axis (the plane z = 0; the front half is hidden); `flat`: horizontal at a height (cm),
 * slid 1 cm a press from 1 to 37. No off-axis vertical place exists (it would cut a hyperbola, not a triangle).
 */
export const GLASS = Object.freeze({ places: ['off', 'axis', 'flat'], flat: { min: 1, max: 37, start: 6 } });
/** E at the glass: off → through the axis → horizontal (then ← → move it) → off. */
export const nextGlass = (place) => (place === 'off' ? 'axis' : place === 'axis' ? 'flat' : 'off');

/**
 * THE AXIAL SECTION — the exact face the glass shows through the axis (cm, the plane z = 0; x across, y up): the cover's
 * isosceles triangle SAA′ and its half SOA (tinted), the cake's rectangle when there is one (`top`: Sara's layers or the
 * baked cake), the planned cake's dashed outline MNN′M′ with I, M on the cover, and the marks: (IM) ∥ (OA), the right
 * angles at O, I and N.
 */
export function axialFace({ top = null } = {}) {
  const { SO, OA, r, h } = SIZE;
  return {
    tri: [
      [0, SO],
      [OA, 0],
      [-OA, 0],
    ],
    half: [
      [0, 0],
      [0, SO],
      [OA, 0],
    ],
    cake: top
      ? [
          [-r, 0],
          [r, 0],
          [r, top],
          [-r, top],
        ]
      : null,
    outline: [
      [-r, 0],
      [r, 0],
      [r, h],
      [-r, h],
    ],
    points: { S: [0, SO], O: [0, 0], A: [OA, 0], I: [0, h], M: [r, h], N: [r, 0] },
    parallel: [
      ['I', 'M'],
      ['O', 'A'],
    ],
    right: [
      ['S', 'O', 'A'],
      ['O', 'I', 'M'],
      ['M', 'N', 'A'],
    ],
  };
}
/**
 * THE HORIZONTAL SECTION at `y` cm: two circles — the cover's (shrinking as the glass rises, none above S) and the cake's
 * (radius 15, while the glass is under its top) — and the planned cake's dashed circle under the outline's top.
 */
export function flatFace(y, { top = null } = {}) {
  return {
    y,
    cover: y < SIZE.SO ? coverRadius(y) : null,
    cake: top != null && y <= top ? SIZE.r : null,
    outline: y <= SIZE.h ? SIZE.r : null,
  };
}

// ───────────────────────────── the tape: the statement's lengths only ─────────────────────────────
/**
 * Three lines, each a length of the statement (« كما في نصّ التمرين »): across the mould (30), O → A on the tray (20), up
 * the axis's ruler (S → O, 38). Marks of 1 cm (cm frame: `from`, `dir`); nothing lies on [IO], [SI] or [IM].
 */
export const TAPES = Object.freeze({
  mould: {
    id: 'mould',
    label: 'على قطر القالب',
    from: { x: (STALL.mould.x - STALL.O.x) * 100 - SIZE.D / 2, y: MOULD_TOP + 0.4, z: STALL.mould.z * 100 },
    dir: { x: 1, y: 0, z: 0 },
    max: 40,
    mark: SIZE.D,
    kind: 'ground',
  },
  OA: {
    id: 'OA',
    label: 'من O إلى A',
    from: { x: 0, y: 0.25, z: 0 },
    dir: { x: 1, y: 0, z: 0 },
    max: 30,
    mark: SIZE.OA,
    kind: 'ground',
  },
  SO: {
    id: 'SO',
    label: 'على مسطرة المحور',
    from: { x: STALL.ruler.x, y: 0, z: 0 },
    dir: { x: 0, y: 1, z: 0 },
    max: 45,
    mark: SIZE.SO,
    kind: 'up',
  },
});
/** E with the tape's end at `knots` cm: on the statement's mark it CHECKS it, anywhere else it only reads. */
export function tieAt(line, knots) {
  // the number and its unit kept left to right, whole, inside the Arabic sentence (defects.md D88)
  const read = ltr(`${knots} cm`);
  if (knots === line.mark) return { tied: true, say: `الشريط يقرأ ${read}: كما في نصّ التمرين.` };
  return { tied: false, say: `الشريط يقرأ ${read}.` };
}

// ───────────────────────────── the lit points (stall frame, metres) ─────────────────────────────
/** Where Zero stands to use each thing; `r` the reach. In front of the counter, the two tapes at its ends. */
export const POINTS = Object.freeze([
  { id: 'glass', stand: { x: -0.78, z: 0.92 }, r: 0.26 },
  { id: 'sara', stand: { x: -0.3, z: 0.92 }, r: 0.24 },
  { id: 'cover', stand: { x: 0.14, z: 0.92 }, r: 0.24 },
  { id: 'OA', stand: { x: 0.6, z: 0.92 }, r: 0.24, tape: 'OA' },
  { id: 'SO', stand: { x: -1.32, z: 0.1 }, r: 0.3, tape: 'SO' },
  { id: 'mould', stand: { x: 1.32, z: 0.1 }, r: 0.3, tape: 'mould' },
]);

// ───────────────────────────── the statement's numbers and letters in the scene (owner, 2026-11-29) ─────────────────────────────
/** How high Sara lifts the cover (m). */
export const LIFT = 0.32;
/** A length as the world writes it: « 38 cm ». */
export const lengthText = (x) => `${write(x)} cm`;
export const UNKNOWN = '؟';
/**
 * The labels of the statement (cm frame): « 38 cm » by the axis's ruler, « 20 cm » under [OA], « 30 cm » over the mould;
 * the letters S, O, A, I, M, N beside their points (never on each other from the opening shot); « ؟ » on [IO] until his
 * h, then his number (`io`). `cover`: the cover is on the tray ('on') or lifted ('up') — S and A follow it.
 */
export function statementLabels({ io = null, cover = 'on' } = {}) {
  const { SO, OA, r, h } = SIZE;
  const up = cover === 'up' ? LIFT * 100 : 0;
  const mx = (STALL.mould.x - STALL.O.x) * 100;
  const mz = STALL.mould.z * 100;
  return [
    { id: 'SO', text: lengthText(M2S.H), at: { x: STALL.ruler.x - 7, y: SO / 2, z: 0 } },
    { id: 'OA', text: lengthText(M2S.R), at: { x: OA / 2 + 1, y: -3.2, z: 15 } },
    { id: 'D', text: lengthText(M2S.D), at: { x: mx, y: MOULD_TOP + 5, z: mz + 2 } },
    { id: 'S', text: 'S', at: { x: 0, y: SO + 4 + up, z: 0 } },
    { id: 'O', text: 'O', at: { x: -3.5, y: -2.4, z: 3 } },
    { id: 'A', text: 'A', at: { x: OA + 3.2, y: 1 + up, z: 0 } },
    { id: 'I', text: 'I', at: { x: -3.2, y: h + 2.4, z: 0 } },
    { id: 'M', text: 'M', at: { x: r + 3.4, y: h + 3.2, z: 0 } },
    { id: 'N', text: 'N', at: { x: r - 0.5, y: -3.6, z: 3 } },
    { id: 'IO', text: io == null ? UNKNOWN : lengthText(read(io)), at: { x: -5.2, y: h / 2, z: 0 } },
  ];
}
/** The dimension lines the numbers stand by: the axis's ruler (S's level), [OA] on the tray's edge, the mould's diameter. */
export function dims() {
  const mx = (STALL.mould.x - STALL.O.x) * 100;
  const mz = STALL.mould.z * 100;
  return {
    SO: { a: { x: STALL.ruler.x, y: 0, z: 0 }, b: { x: STALL.ruler.x, y: SIZE.SO, z: 0 } },
    OA: { a: { x: 0, y: -1.6, z: 13 }, b: { x: SIZE.OA, y: -1.6, z: 13 } },
    D: {
      a: { x: mx - SIZE.D / 2, y: MOULD_TOP + 1.2, z: mz },
      b: { x: mx + SIZE.D / 2, y: MOULD_TOP + 1.2, z: mz },
    },
  };
}

// ───────────────────────────── the consequences of his answers (never steps) ─────────────────────────────
/** His h baked: the cake replaces the outline and the layers. → { h (float), fit } — fit 'none' for h ≤ 0. */
export const bake = (h) => ({ h: f(read(h)), fit: fit(h) });
/**
 * His volume poured into the mould (radius 15, the cake's): the batter rises to V ÷ (225π) — `V` is the number before
 * π. Against his h (the line on the mould): 'short' | 'line' | 'above'; past the rim (12 cm): 'over'. EXACT.
 */
export function pour(V, h = M2S.h) {
  const height = over(read(V), times(M2S.r, M2S.r));
  const c = compare(height, read(h));
  const rim = compare(height, STALL.mould.h) > 0;
  return {
    height: write(height),
    at: f(height),
    shown: Math.min(f(height), STALL.mould.h),
    verdict: rim ? 'over' : c < 0 ? 'short' : c === 0 ? 'line' : 'above',
  };
}
/** The classmate's cake: the mould's diameter taken for the radius — radius 30 at his h, wider than the cover (20). */
export const classmate = () => ({ r: SIZE.D, h: SIZE.h, wider: compare(M2S.D, M2S.R) > 0 });
/** The cover's volume he typed, written on the cover: « 15200/3 π cm³ ». */
export const coverText = (n, d) => (d === '1' || d === 1 ? `${n} π cm³` : `${n}/${d} π cm³`);

// ───────────────────────────── the world's words ─────────────────────────────
export const TEXT = Object.freeze({
  glass: { off: 'ضع الزجاج عموديًّا عبر المحور', axis: 'اجعل الزجاج أفقيًّا', flat: 'أعد الزجاج إلى مكانه' },
  glassSay: {
    axis: 'الزجاج عموديّ، يمرّ بمحور الغطاء: نصف المجسّمين الأمامي مقصوص.',
    flat: 'الزجاج أفقيّ: ← → يصعد وينزل، ثمّ E.',
    off: 'الزجاج على حامله.',
  },
  glassHold: 'اترك الزجاج هنا',
  sara: 'سارة: أضيفي طبقة أو أزيلي طبقة',
  saraHold: 'شكرًا يا سارة',
  saraSay: 'سارة: ← أزيل طبقة، → أضيف طبقة. ثمّ E.',
  layers: {
    empty: 'الصينية فارغة.',
    gap: (n) => `سارة: ${layersWord(n)}. بين الحافّة العليا للكعكة والغطاء فراغ.`,
    pierce: (n) => `سارة: ${layersWord(n)}. الحافّة العليا تخترق الغطاء: الزجاج يتشقّق.`,
  },
  cover: { on: 'ارفعي الغطاء يا سارة', up: 'أعيدي الغطاء يا سارة' },
  coverSay: { up: 'سارة رفعت الغطاء.', on: 'سارة أعادت الغطاء على الصينية.' },
  take: (line) => `خذ الشريط: ${line.label}`,
  tie: 'اربط الشريط هنا',
  putDown: 'ضع الشريط',
  holdTape: 'اترك الشريط',
  holdGlass: 'اترك الزجاج',
  holdSara: 'شكرًا يا سارة',
});
