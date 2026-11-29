/**
 * THE MODE `divide` of the experiment `construct` (UNIT9_L3 design § 3.2, key 🪢) — PURE. A segment [AB] and ONE ray
 * from A, given (above B; a round that keeps an earlier one turns it below). He lays steps on the ray with a compass
 * whose opening is a whole number of knots (2 … 9, changed between steps if he wants: at most 9 marks), joins ONE mark
 * to B with the rope, then lays the set-square on one of two lines — the joining line, or (AB) — and the world draws
 * its line through every OTHER mark. BEFORE those lines are let down onto (AB) he says where the first one lands; then
 * the world writes what it measured: the points on (AB), the parts, whether they are equal, a point beyond B.
 *
 *   round = { id?, seg: { A, B, len }, n, ray?: 'up' | 'down', opening?, mirror?, knots?: [lo, hi],
 *             keep?: <the id of an earlier round>,      the world keeps its join and set-square; he picks ONE other
 *                                                       opening and the world lays the n steps of it (C3)
 *             given?: { steps, join, square } }         the apprentice's sand: he only predicts
 *
 * The ray leaves A in the 3-4-5 direction: cos = 4/5, so a line square to (AB) from a mark k steps away along the ray
 * lands at 4/5 of that distance — never exactly on a knot of a 47 segment. Every number is exact (`kit/exact.js`).
 */
import { read, write, times, over, minus, compare } from '../kit/exact';

const OPENING_MIN = 2;
const OPENING_MAX = 9;
const MARKS_MAX = 9;
/** the cosine of the ray's angle with (AB) — the 3-4-5 rope */
export const COS = '4/5';
export const SIN = '3/5';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const floorOf = (x) => {
  const { n, d } = read(x);
  return Number(n / d);
};

/** The distances of the marks from A along the ray: the running sums of the steps. */
export const marksOf = (steps) => steps.reduce((acc, o) => [...acc, (acc.at(-1) ?? 0) + o], []);

/**
 * What the world measures of a fan. `meets[k-1]` is where the line through mark k meets line (AB) (the joined mark's
 * line is the rope itself: it meets at B); `inside` the points strictly between A and B, in order; `parts` the pieces
 * of [AB] they cut; `beyond` the marks whose line lands past B.
 */
export function divideMeasure(len, steps, join, square) {
  const L = read(len);
  const s = marksOf(steps);
  const sj = s[join - 1];
  const meets = s.map((sk, i) => {
    const k = i + 1;
    if (k === join) return { k, x: write(L) };
    const x = square === 'join' ? over(times(L, sk), sj) : times(sk, COS);
    return { k, x: write(x) };
  });
  const inside = meets
    .filter((m) => compare(m.x, '0') > 0 && compare(m.x, L) < 0)
    .map((m) => m.x)
    .sort((a, b) => compare(a, b));
  const cuts = ['0', ...inside, write(L)];
  const parts = cuts.slice(1).map((x, i) => write(minus(x, cuts[i])));
  const beyond = meets.filter((m) => compare(m.x, L) > 0).map((m) => m.k);
  const equal = parts.every((p) => compare(p, parts[0]) === 0);
  return { marks: s, meets, inside, parts, count: parts.length, equal, beyond };
}

/** The two knots of [AB] around the right share (47 / 7 ≈ 6,7 → 6 and 7), ticked on the sand for the prediction. */
export function knotsOf(round) {
  if (round.knots) return round.knots;
  const lo = floorOf(over(round.seg.len, round.n));
  return [lo, lo + 1];
}

/** What his prediction can say in this round — every construction he can make falls in exactly one. */
export function choicesOf(round) {
  if (round.given) return ['yes', 'no'];
  if (round.keep != null) return ['stay', 'move'];
  return ['before', 'between', 'after'];
}

/** Where M1 falls against the two knots: before the first, from one to the other (closed), after the second. */
function placeOf(round, x) {
  const [lo, hi] = knotsOf(round);
  if (compare(x, lo) < 0) return 'before';
  if (compare(x, hi) > 0) return 'after';
  return 'between';
}

/** The ray's side: given above B, below when a round keeps an earlier one. */
export const rayOf = (round) => round.ray ?? (round.keep != null ? 'down' : 'up');

/** The opening of a kept construction (his first step), which the round that keeps it refuses. */
const lockedOf = (kept) => kept?.steps?.[0] ?? null;

export function divideStart(spec, i, s) {
  const r = spec.rounds[i];
  const base = { steps: [], join: null, square: null, predicted: null, refused: false, full: false, row: null };
  if (r.given)
    return { ...base, stage: 'predict', steps: [...r.given.steps], join: r.given.join, square: r.given.square };
  if (r.keep != null) {
    const kept = s.kept?.[r.keep];
    if (!kept) throw new Error(`construct/divide: round « ${r.id ?? i} » keeps « ${r.keep} », which is not played yet`);
    return { ...base, stage: 'reopen', opening: lockedOf(kept), join: kept.join, square: kept.square };
  }
  return { ...base, stage: 'steps', opening: r.opening ?? 3 };
}

/** The row of a finished construction: what he built, what the world measured, his prediction against it. */
function rowOf(spec, s, predicted) {
  const r = spec.rounds[s.i];
  const m = divideMeasure(r.seg.len, s.steps, s.join, s.square);
  let truth;
  let stay = null;
  if (r.given) truth = m.equal && m.count === r.n ? 'yes' : 'no';
  else if (r.keep != null) {
    const kept = s.kept[r.keep];
    const before = divideMeasure(r.seg.len, kept.steps, kept.join, kept.square);
    stay = before.inside.length === m.inside.length && before.inside.every((x, k) => compare(x, m.inside[k]) === 0);
    truth = stay ? 'stay' : 'move';
  } else truth = placeOf(r, m.meets[0].x);
  return {
    round: s.i,
    id: r.id ?? null,
    mode: 'divide',
    seg: r.seg,
    n: r.n,
    ray: rayOf(r),
    steps: [...s.steps],
    join: s.join,
    square: s.square,
    ...m,
    stay,
    predicted,
    truth,
    right: predicted == null ? null : predicted === truth,
    held: m.count === r.n && m.equal,
    world: r.given ? 'given' : r.keep != null ? 'keep' : null,
  };
}

/** Is this round a construction of HIS (a miss sends him back to his sand)? */
export const divideIsTry = (round) => !round.given && round.keep == null;

/** The record's construction, built by the mirror after the third miss: n equal steps, the last mark, the parallels. */
export function divideMirror(spec, s) {
  const r = spec.rounds[s.i];
  const o = r.mirror ?? 5;
  const t = { ...s, steps: Array(r.n).fill(o), join: r.n, square: 'join' };
  return { ...rowOf(spec, t, null), mirror: true };
}

export function divideReducer(spec, s, a) {
  const r = spec.rounds[s.i];
  switch (a.type) {
    case 'open':
      if (s.stage !== 'steps' && s.stage !== 'reopen') return s;
      return { ...s, opening: clamp(s.opening + Math.sign(a.d), OPENING_MIN, OPENING_MAX), refused: false };
    case 'step': {
      if (s.stage === 'steps') {
        if (s.steps.length >= MARKS_MAX) return { ...s, full: true };
        return { ...s, steps: [...s.steps, s.opening], full: false };
      }
      if (s.stage === 'reopen') {
        if (s.opening === lockedOf(s.kept[r.keep])) return { ...s, refused: true };
        return { ...s, steps: Array(r.n).fill(s.opening), stage: 'predict', refused: false };
      }
      return s;
    }
    case 'undo':
      if (s.stage === 'steps') return { ...s, steps: s.steps.slice(0, -1), full: false };
      if (s.stage === 'join') return { ...s, stage: 'steps' };
      if (s.stage === 'square') return { ...s, stage: 'join', join: null };
      return s;
    case 'toJoin':
      return s.stage === 'steps' && s.steps.length >= 2 ? { ...s, stage: 'join', full: false } : s;
    case 'join':
      return s.stage === 'join' && Number.isInteger(a.k) && a.k >= 1 && a.k <= s.steps.length
        ? { ...s, join: a.k, stage: 'square' }
        : s;
    case 'square':
      return s.stage === 'square' && (a.on === 'join' || a.on === 'base')
        ? { ...s, square: a.on, stage: 'predict' }
        : s;
    case 'predict': {
      if (s.stage !== 'predict' || !choicesOf(r).includes(a.v)) return s;
      const row = rowOf(spec, s, a.v);
      return { ...s, predicted: a.v, stage: 'shown', row, rows: [...s.rows, row] };
    }
    default:
      return s;
  }
}
