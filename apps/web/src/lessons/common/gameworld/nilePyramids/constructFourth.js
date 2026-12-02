/**
 * THE MODE `fourth` of the experiment `construct` (UNIT9_L3 design § 3.4, key 📏) — PURE. The bank's layout: two rays
 * from O laid square by the set-square; the world lays the ropes OC = a and OD = b on [Ox), OE = c on [Oy). He joins
 * E to C or to D, says whether OF will be longer or shorter than OE, slides the set-square along the ruler (the
 * parallel to his joining line through the OTHER point of [Ox) meets [Oy) at F), then clicks the segment he takes for
 * x: OF · EF · DF · OD. The world writes his x, a/b beside c/x, and whether the plan has the garden's shape.
 *
 *   round = { id?, ropes: { a, b, c } | { a, b, legs: [l1, l2] },   legs: c is first built as a hypotenuse
 *             given?: { join: 'C' | 'D', read?: 'OF' },             the apprentice's: he only predicts
 *             guess?: { garden: [g1, g2], plan: p1, start? } }      round 0: the plan's other side at a knot (B6)
 *
 * OF = OE × OK / OJ (J the joined point, K the other): b·c/a when C is joined, a·c/b when D is. EF = |OE − OF|,
 * DF = √(OD² + OF²) (the rays are square), OD = b. A length may be a root (`surd.js`): c = √(l1² + l2²).
 */
import { read, plus, times, over } from '../kit/exact';
import { lenCompare, lenOver, lenPlus, lenRead, lenRoot, lenTimes, lenWrite } from './surd';

const READS = Object.freeze(['OF', 'EF', 'DF', 'OD']);
const JOINS = Object.freeze(['C', 'D']);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** OE: the rope c, or the hypotenuse of the two legs. */
export const ropeC = (ropes) =>
  ropes.legs
    ? lenRoot(plus(times(ropes.legs[0], ropes.legs[0]), times(ropes.legs[1], ropes.legs[1])))
    : String(ropes.c);

/** The record's x, the garden's shape: b × c / a. */
export const recordOf = (ropes) => lenOver(lenTimes(ropes.b, ropeC(ropes)), ropes.a);

/** What the world measures once the parallel has passed (exact text). */
export function fourthMeasure(ropes, join) {
  const c = ropeC(ropes);
  const [J, K] = join === 'C' ? [ropes.a, ropes.b] : [ropes.b, ropes.a];
  const OF = lenOver(lenTimes(c, K), J);
  const diff = lenPlus(c, lenTimes(OF, '-1'));
  const EF = lenCompare(diff, '0') < 0 ? lenTimes(diff, '-1') : diff;
  const DF = lenRoot(plus(times(ropes.b, ropes.b), lenTimes(OF, OF)));
  const len = { OF, EF, DF, OD: String(ropes.b) };
  return { c, ...len, longer: lenCompare(OF, c) > 0 };
}

/** The largest whole m with m ≤ x (x ≥ 0, a length that may be a root): « بين العقدتين m و m+1 ». */
export function knotBelow(x) {
  const { n, d } = read(lenTimes(x, x));
  const t = n / d;
  let m = BigInt(Math.floor(Math.sqrt(Number(t))));
  while (m * m > t) m -= 1n;
  while ((m + 1n) * (m + 1n) <= t) m += 1n;
  return Number(m);
}
/** Is the length a whole number of knots? */
export const isWhole = (x) => {
  const { q, r } = lenRead(x);
  return r === 1n && q.d === 1n;
};

/** The plan's other side at knot k, against the garden: g1/p1 beside g2/k (B6). */
function guessMeasure(g, knot) {
  // a ratio stays a fraction (« 11/8 », never « 1,375 »)
  const fr = (a, b) => {
    const { n, d } = over(a, b);
    return d === 1n ? String(n) : `${n}/${d}`;
  };
  const left = fr(g.garden[0], g.plan);
  const right = fr(g.garden[1], knot);
  return { knot, left, right, same: lenCompare(left, right) === 0 };
}

export const choicesOf = () => ['longer', 'shorter'];

/** The highest knot the plan's side can reach in round 0: twice the garden's side (or the round's `max`). */
export const guessMax = (g) => Number(g.max ?? 2 * Number(g.garden[1]));

export function fourthStart(spec, i) {
  const r = spec.rounds[i];
  const base = { join: null, predicted: null, read: null, row: null };
  if (r.guess) return { ...base, stage: 'guess', knot: Number(r.guess.start ?? r.guess.plan) };
  if (r.given) return { ...base, stage: 'predict', join: r.given.join };
  if (r.ropes.legs) return { ...base, stage: 'hyp' };
  return { ...base, stage: 'join' };
}

function rowOf(spec, s, readSeg) {
  const r = spec.rounds[s.i];
  const m = fourthMeasure(r.ropes, s.join);
  const truth = m.longer ? 'longer' : 'shorter';
  const x = m[readSeg];
  const record = recordOf(r.ropes);
  return {
    round: s.i,
    id: r.id ?? null,
    mode: 'fourth',
    a: String(r.ropes.a),
    b: String(r.ropes.b),
    c: m.c,
    legs: r.ropes.legs ?? null,
    join: s.join,
    read: readSeg,
    OF: m.OF,
    EF: m.EF,
    DF: m.DF,
    OD: m.OD,
    x: lenWrite(x),
    predicted: s.predicted,
    truth,
    right: s.predicted == null ? null : s.predicted === truth,
    held: lenCompare(x, record) === 0,
    world: r.given ? 'given' : null,
  };
}

export const fourthIsTry = (round) => !round.given && !round.guess;

export function fourthMirror(spec, s) {
  return { ...rowOf(spec, { ...s, join: 'C', predicted: null }, 'OF'), mirror: true };
}

export function fourthReducer(spec, s, a) {
  const r = spec.rounds[s.i];
  switch (a.type) {
    case 'knot':
      return s.stage === 'guess' ? { ...s, knot: clamp(s.knot + Math.sign(a.d), 1, guessMax(r.guess)) } : s;
    case 'draw': {
      if (s.stage !== 'guess') return s;
      const g = guessMeasure(r.guess, s.knot);
      const row = { round: s.i, id: r.id ?? null, mode: 'fourth', guess: true, ...r.guess, ...g, held: g.same };
      return { ...s, stage: 'shown', row, rows: [...s.rows, row] };
    }
    case 'hyp':
      return s.stage === 'hyp' ? { ...s, stage: 'join' } : s;
    case 'joinTo':
      return s.stage === 'join' && JOINS.includes(a.to) ? { ...s, join: a.to, stage: 'predict' } : s;
    case 'predict': {
      if (s.stage !== 'predict' || !choicesOf().includes(a.v)) return s;
      const t = { ...s, predicted: a.v };
      if (!r.given) return { ...t, stage: 'parallel' };
      // the apprentice's: the world passes the set-square and reads his x for him
      const row = rowOf(spec, t, r.given.read ?? 'OF');
      return { ...t, read: row.read, stage: 'shown', row, rows: [...s.rows, row] };
    }
    case 'pass':
      return s.stage === 'parallel' ? { ...s, stage: 'read' } : s;
    case 'read': {
      if (s.stage !== 'read' || !READS.includes(a.seg)) return s;
      const row = rowOf(spec, s, a.seg);
      return { ...s, read: a.seg, stage: 'shown', row, rows: [...s.rows, row] };
    }
    default:
      return s;
  }
}
