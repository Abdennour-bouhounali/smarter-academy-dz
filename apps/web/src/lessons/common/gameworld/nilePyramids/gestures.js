/**
 * The pyramids world — THE ONE GESTURE (PYRAMIDS_WORLD_PLAN §2.1, gate cut 1): a SLIDE of the knotted rope along a line marked
 * with knots — along the ground from a stake, up a pyramid's edge on the built steps, inland from the bank, the stick
 * along the shadow's axis. He takes the end with E at a stake; ← → move the knot: a tap is one knot, a key held goes
 * faster and faster (`logic.js › knotRate`). His slide IS the length (`play.md` §4).
 *
 * Pure: a slide is plain data, `slideStep` / `slideTap` return a new one. The rope TIES to the stake it was taken
 * towards when he lets the keys go on that stake's knot (`tied`). He may put the rope down whenever he wants.
 */
// moved to the kit on 2026-11-29 (`kit/slide.js`, design UNIT9_L4 §5.0 K4′): the same functions, re-exported here so
// that lessons 1–3 import what they always imported. A mark is one knot (one metre) unless a slide says `step`.
export { slide, knotsOf, slideStep, slideTap, slidePoint, tied } from '../kit/slide';
