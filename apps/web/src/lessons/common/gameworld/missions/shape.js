/**
 * What a mission's line of boxes holds and what it hands to `check` (pure — `MissionRunner.jsx` and its tests). A `shape`
 * is a list of parts: `{ t }` words, `{ tex }` a formula, `{ box }` a whole number, `{ box, dec: true }` a DECIMAL
 * (digits and one comma, up to 7 characters — « 2137,55 »), `{ frac: { n, d } }` a fraction drawn over a real bar whose
 * numerator and denominator are each a box or a LaTeX string printed as it is. A plain box reaches `check` as a Number
 * (as it always did); a decimal box as the canonical exact string `write(read(typed))` (« 2,50 » → '2,5').
 * The figure a mission draws is a GeoFigure spec, or a list of them (the first is the drawing, the others its insets).
 */
import { layoutGeoFigure } from '../../components/geoFigure';
import { tryRead, write } from '../kit/exact';
import { boxesOf } from '../kit/authoring/forgeBlocks';

const PLAIN = 6;
const DECIMAL = 7;

/** A whole number as typed, or null (the runner's old reading). */
export const whole = (x) => (/^\d+$/.test(String(x ?? '').trim()) ? Number(x) : null);

/** What a box keeps of a keystroke: digits only (6), or digits and ONE comma — a point becomes a comma (7). */
export function typed(raw, dec = false) {
  const s = String(raw ?? '');
  if (!dec) return s.replace(/[^\d]/g, '').slice(0, PLAIN);
  const t = s.replace(/\./g, ',').replace(/[^\d,]/g, '');
  const k = t.indexOf(',');
  return (k < 0 ? t : t.slice(0, k + 1) + t.slice(k + 1).replace(/,/g, '')).slice(0, DECIMAL);
}

/** A decimal box's value: the canonical exact string, or null while it is not a number (« 2, », « , »). */
export function decimal(x) {
  const s = String(x ?? '').trim();
  if (!/^\d+(,\d+)?$/.test(s)) return null;
  const r = tryRead(s);
  return r ? write(r) : null;
}

/** The boxes of a shape in reading order — a fraction's numerator, then its denominator (`forgeBlocks › boxesOf`, D43). */
export const shapeBoxes = (shape) => boxesOf(shape ?? []).filter((p) => p && p.box);

const valueOf = (box, raw) => (box.dec ? decimal(raw) : whole(raw));

/** Every box of the shape holds a number. A shape with no box (a row of choices alone) is full. */
export const shapeFull = (shape, v) => shapeBoxes(shape).every((b) => valueOf(b, v[b.box]) != null);

/** What `check` receives: each box by its name — a Number, or a decimal's exact string; an empty box is null. */
export function shapeValues(shape, v) {
  const boxes = shapeBoxes(shape);
  const out = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, whole(x)]));
  for (const b of boxes) out[b.box] = valueOf(b, v[b.box]);
  return out;
}

/** The sentence of the finale: a BEM session (« من دورة 2020 ») or a situation of the lesson's own (`bem: false`). */
export const finaleLine = (sit) =>
  sit.bem === false
    ? `حللتَ وضعية إدماجية: ${sit.session}، بورقتك وقلمك.`
    : `حللتَ وضعية إدماجية من ${sit.session}، بورقتك وقلمك.`;

/** The specs of a figure: none, one, or a drawing and its insets. */
export const figureList = (fig) => (fig == null ? [] : Array.isArray(fig) ? fig.filter(Boolean) : [fig]);

/**
 * THE FIGURE PANEL's drawing, in CSS px: at most 540 × 300, never under 150 high (`parts.jsx › FigurePanel` gives it the
 * room the step below leaves in the middle column). A figure is drawn at ONE TO ONE — its viewBox in px — so its letters
 * (14, 13, 12 units) are 14, 13, 12 px on screen whatever the room; `inset`: the width of a drawing's inset.
 */
export const PANEL = { w: 540, h: 300, min: 150, inset: 128 };

/**
 * The layout size (GeoFigure's `size`, the drawing's largest side) at which `spec` fits a box of w × h at one to one, and
 * the viewBox it then has: the largest of 300 (GeoFigure's own) or less. A portrait figure squeezed into 240 px by its
 * viewBox drew its letters at 9 px; laid out smaller, its letters keep their size and the drawing gives room.
 */
export function fitFigure(spec, w, h) {
  const box = (size) => {
    const L = layoutGeoFigure(spec, { size });
    return { size, w: L.viewBox[2], h: L.viewBox[3] };
  };
  const fits = (b) => b.w <= w + 0.5 && b.h <= h + 0.5;
  const full = box(300);
  if (fits(full)) return full;
  let [lo, hi] = [20, 300];
  for (let k = 0; k < 18; k += 1) {
    const mid = (lo + hi) / 2;
    if (fits(box(mid))) lo = mid;
    else hi = mid;
  }
  return box(Math.floor(lo));
}

/** A spec as GeoFigure reads it: the runner's own keys (`schematic`, `id`) taken off. */
export function geoSpec(spec) {
  const { schematic: _s, id: _i, ...rest } = spec;
  return rest;
}

/**
 * THE WORLD ACTS ONLY WHEN THERE IS A SCENE (gate note 12): a result that only builds a figure never calls `world.run`
 * (whose depot would read `spec.ring` of nothing). → what the world built, or null.
 */
export async function playScene(world, r) {
  if (!r?.scene) return null;
  return world.run(r.scene, r.sceneOpts);
}
