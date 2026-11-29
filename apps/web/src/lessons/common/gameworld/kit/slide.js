/**
 * THE SLIDE — the one gesture of a length (PYRAMIDS_WORLD_PLAN §2.1; moved here from `nilePyramids/gestures.js` on
 * 2026-11-29 so that a second world uses the same hand: design UNIT9_L4 §5.0 K4′). A rope or a tape is taken at a point
 * (`from`) along a unit direction; ← → move its end mark by mark: a tap is one mark, a key held goes faster and faster
 * (`knotRate`). His slide IS the length (`play.md` §4). It names no world.
 *
 * A mark is `step` metres (default ONE: the pyramids' knotted rope, a knot a metre; a tape of 0,1 m has `step: 0.1`).
 * `pos`, `max`, `min` and `target` count MARKS, never metres; `slidePoint` gives the point in metres.
 *
 * Pure: a slide is plain data, `slideStep` / `slideTap` return a new one. It TIES to the mark it was taken towards when
 * he lets the keys go on that mark (`tied`). He may put it down whenever he wants.
 */

/** The rope: a tap is one mark; held, it waits `DELAY`, then rises from `MIN` to the stage's top speed in `RAMP` s. */
export const ROPE = Object.freeze({ MIN: 3, MAX: 30, DELAY: 0.15, RAMP: 0.35, LIMIT: 8 });

/** Marks a second after holding the key `held` seconds, on a stage whose top speed is `top`. */
export function knotRate(held, top) {
  if (held < ROPE.DELAY) return 0;
  return ROPE.MIN + (top - ROPE.MIN) * Math.min(1, (held - ROPE.DELAY) / ROPE.RAMP);
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/**
 * A rope taken at `from` (x, y, z) along the unit direction `dir`, `max` marks long at most (what is built or lies on
 * the ground stops it), towards the mark `target` (null: nothing to tie to on this line). `top`: the top speed in marks a
 * second. `min` (≤ 0, default 0): how far it goes the OTHER way, behind `from` — the mark is then SIGNED, positive along
 * `dir` (a story's slide with `back`: the side he slides to is part of his answer). `step`: metres a mark (default 1).
 */
export function slide({ id, from, dir, max, min = 0, target = null, top, step = 1 }) {
  const l = Math.hypot(dir.x, dir.y ?? 0, dir.z) || 1;
  return {
    id,
    from: { x: from.x, y: from.y ?? 0, z: from.z },
    dir: { x: dir.x / l, y: (dir.y ?? 0) / l, z: dir.z / l },
    max,
    min,
    target,
    top,
    step,
    pos: 0,
    held: 0,
    way: 0,
  };
}

/** The mark he stands on now (a whole number of marks). */
export const knotsOf = (s) => Math.round(s.pos) || 0; // never « -0 »

/** One step of time with the keys as they are: `way` -1 (←), 0 or 1 (→). Released, the rope settles on its mark. */
export function slideStep(s, way, dt) {
  if (!way) return s.held || s.way ? { ...s, held: 0, way: 0, pos: knotsOf(s) } : s;
  const held = s.way === way ? s.held + dt : 0;
  const pos = clamp(s.pos + way * knotRate(held, s.top) * dt, s.min ?? 0, s.max);
  return { ...s, held, way, pos };
}

/** A tap: one mark, at once. */
export const slideTap = (s, way) => ({ ...s, pos: clamp(knotsOf(s) + way, s.min ?? 0, s.max) });

/** The point of the line at `knots` marks (default: where the end is now), in metres — for drawing. */
export function slidePoint(s, knots = s.pos) {
  const m = knots * (s.step ?? 1);
  return { x: s.from.x + s.dir.x * m, y: s.from.y + s.dir.y * m, z: s.from.z + s.dir.z * m };
}

/** The keys are let go on the target's mark: the rope ties there. */
export const tied = (s) => s.target != null && !s.way && knotsOf(s) === s.target;
