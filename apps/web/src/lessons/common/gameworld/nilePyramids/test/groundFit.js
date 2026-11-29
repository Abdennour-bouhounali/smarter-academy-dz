/**
 * A check of the shared contract, for the tests of the world and of every lesson on it (the app never calls it): a
 * story's ground fits its dock (`logic.js › GROUND_AREAS`).
 */
import { approx } from '../../kit/exact';
import { GROUND_AREAS, exactUV } from '../logic';

/**
 * Does a story's ground stand inside its dock's free area (`GROUND_AREAS`)? Every point, the table, and the whole reach of
 * every slide (its `max` towards `toward`, its `back` behind `from`) — the names of what stands outside ([] when it fits).
 */
export function groundFit(stageId, ground) {
  const a = GROUND_AREAS[stageId];
  if (!a) throw new Error(`nilePyramids: the world has no stage « ${stageId} »`);
  const out = [];
  const inside = (q) => q.u >= a.u[0] && q.u <= a.u[1] && q.v >= a.v[0] && q.v <= a.v[1];
  const fl = (p) => {
    const q = exactUV(p);
    return { u: approx(q.u), v: approx(q.v) };
  };
  const pts = ground.points ?? {};
  for (const [k, p] of Object.entries(pts)) if (!inside(fl(p))) out.push(k);
  for (const s of ground.steps ?? []) {
    if (s.kind !== 'slide' || !pts[s.from] || !pts[s.toward]) continue;
    const [A, B] = [fl(pts[s.from]), fl(pts[s.toward])];
    const L = Math.hypot(B.u - A.u, B.v - A.v) || 1;
    const at = (k) => ({ u: A.u + ((B.u - A.u) * k) / L, v: A.v + ((B.v - A.v) * k) / L });
    if (s.max != null && !inside(at(approx(s.max)))) out.push(`${s.id}:max`);
    if (s.back != null && !inside(at(-approx(s.back)))) out.push(`${s.id}:back`);
  }
  return out;
}
