/**
 * THE MODE `ratio` of the experiment `construct` (UNIT9_L3 design § 3.3, key ⚖️) — PURE. The bank's two parallel lines:
 * through A and through B the world has drawn two parallels with the set-square (given, never the question), and one
 * compass opening, common to both. On each line he chooses how many marks (1 … 9) and on which side of (AB) — above
 * or below; F is the last mark of A's line, E the last of B's. He commits with « صِل », says where (EF) will cut (AB),
 * and the world draws it: its point, MA and MB, the ratio beside the record's, in [AB] or outside.
 *
 *   round = { id?, seg: { A, B, len }, p, q, where: 'in' | 'out', name, opening?: 3,
 *             guess?: true,                                   round 0: a stone at a knot of [AB] (B6)
 *             given?: { a: [count, unit, side], b: [count, unit, side] } }   the apprentice's: he only predicts
 *
 * With the lines leaving A and B in the direction v, F = A + a′v and E = B + b′v (a′, b′ signed: count × unit, minus
 * below). (EF) meets (AB) at x = AB × a′ / (a′ − b′) from A — exact; a′ = b′ is the parallel (no point). Then
 * MA / MB = |a′| / |b′|: opposite sides give a point of [AB], the same side a point outside it, past the line of the
 * fewer marks — the world computes it, nothing says it.
 */
import { read, write, times, over, minus, compare, magnitude } from '../kit/exact';

const COUNT_MIN = 1;
export const COUNT_MAX = 9;
const SIDES = Object.freeze(['up', 'down']);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const signed = ({ count, unit, side }) => (side === 'down' ? -1 : 1) * count * unit;
/** A ratio is always written as a fraction, in lowest terms (« 9/2 », never « 4,5 » — gate C6). */
const fracText = (x) => {
  const { n, d } = read(x);
  return d === 1n ? String(n) : `${n}/${d}`;
};

/** Where (EF) meets line (AB), and what the world writes of it. `x` is measured from A towards B (exact text). */
export function ratioMeasure(len, a, b) {
  const L = read(len);
  const [ta, tb] = [signed(a), signed(b)];
  if (ta === tb) return { meet: 'parallel', x: null, MA: null, MB: null, ratio: null };
  const x = over(times(L, ta), ta - tb);
  const meet = ta * tb < 0 ? 'in' : Math.abs(ta) > Math.abs(tb) ? 'beyondB' : 'beforeA';
  const MA = magnitude(x);
  const MB = magnitude(minus(x, L));
  return { meet, x: write(x), MA: write(MA), MB: write(MB), ratio: fracText(over(MA, MB)) };
}

/** Where the record puts its point (exact, from A): inside AB·p/(p+q); outside AB·p/(p−q) (negative: before A). */
export function recordX(round) {
  const { len } = round.seg;
  const { p, q } = round;
  return write(round.where === 'in' ? over(times(len, p), p + q) : over(times(len, p), p - q));
}

/** The record's construction: p marks from A, q from B, the same opening; opposite sides inside, the same outside. */
const recordMarks = (round) => ({
  a: { count: round.p, unit: round.opening ?? 3, side: 'up' },
  b: { count: round.q, unit: round.opening ?? 3, side: round.where === 'in' ? 'down' : 'up' },
});

export function choicesOf(round) {
  if (round.given) return ['record', 'nearA', 'nearB'];
  return ['in', 'beyondB', 'beforeA', 'parallel'];
}

/** The apprentice's stone against the record: by its ratio MA/MB (smaller: nearer A). */
function nearOf(round, ratio) {
  const c = compare(ratio, over(round.p, round.q));
  return c === 0 ? 'record' : c < 0 ? 'nearA' : 'nearB';
}

/** The stone of round 0 at a knot of [AB], against the record. */
function guessMeasure(round, knot) {
  const L = read(round.seg.len);
  const MB = minus(L, knot);
  const ratio = fracText(over(knot, MB));
  const c = compare(knot, recordX(round));
  return { knot, MA: String(knot), MB: write(MB), ratio, near: c === 0 ? 'record' : c < 0 ? 'A' : 'B' };
}

const lineOf = ([count, unit, side]) => ({ count, unit, side });

export function ratioStart(spec, i) {
  const r = spec.rounds[i];
  const unit = r.opening ?? 3;
  const base = { predicted: null, row: null, line: 'A' };
  if (r.guess) return { ...base, stage: 'guess', knot: Math.floor(Number(read(r.seg.len).n / read(r.seg.len).d) / 2) };
  if (r.given) return { ...base, stage: 'predict', a: lineOf(r.given.a), b: lineOf(r.given.b) };
  return { ...base, stage: 'marks', a: { count: 1, unit, side: 'up' }, b: { count: 1, unit, side: 'up' } };
}

function rowOf(spec, s, predicted) {
  const r = spec.rounds[s.i];
  const m = ratioMeasure(r.seg.len, s.a, s.b);
  const rec = recordX(r);
  const truth = r.given ? (m.ratio == null ? 'parallel' : nearOf(r, m.ratio)) : m.meet;
  return {
    round: s.i,
    id: r.id ?? null,
    mode: 'ratio',
    seg: r.seg,
    p: r.p,
    q: r.q,
    where: r.where,
    name: r.name,
    a: { ...s.a },
    b: { ...s.b },
    ...m,
    record: rec,
    predicted,
    truth,
    right: predicted == null ? null : predicted === truth,
    held: m.x != null && compare(m.x, rec) === 0,
    world: r.given ? 'given' : null,
  };
}

export const ratioIsTry = (round) => !round.given && !round.guess;

export function ratioMirror(spec, s) {
  const r = spec.rounds[s.i];
  const t = { ...s, ...recordMarks(r) };
  return { ...rowOf(spec, t, null), mirror: true };
}

export function ratioReducer(spec, s, a) {
  const r = spec.rounds[s.i];
  const L = read(r.seg.len);
  switch (a.type) {
    case 'knot': {
      if (s.stage !== 'guess') return s;
      const top = Number(L.n / L.d) - (L.d === 1n ? 1 : 0);
      return { ...s, knot: clamp(s.knot + Math.sign(a.d), 1, top) };
    }
    case 'plant': {
      if (s.stage !== 'guess') return s;
      const g = guessMeasure(r, s.knot);
      const row = {
        round: s.i,
        id: r.id ?? null,
        mode: 'ratio',
        guess: true,
        seg: r.seg,
        p: r.p,
        q: r.q,
        name: r.name,
        ...g,
        held: g.near === 'record',
      };
      return { ...s, stage: 'shown', row, rows: [...s.rows, row] };
    }
    case 'focus':
      return s.stage === 'marks' && (a.line === 'A' || a.line === 'B') ? { ...s, line: a.line } : s;
    case 'tab':
      return s.stage === 'marks' ? { ...s, line: s.line === 'A' ? 'B' : 'A' } : s;
    case 'count': {
      if (s.stage !== 'marks') return s;
      const line = a.line ?? s.line;
      const k = line === 'A' ? 'a' : 'b';
      return { ...s, line, [k]: { ...s[k], count: clamp(s[k].count + Math.sign(a.d), COUNT_MIN, COUNT_MAX) } };
    }
    case 'side': {
      if (s.stage !== 'marks' || !SIDES.includes(a.side)) return s;
      const line = a.line ?? s.line;
      const k = line === 'A' ? 'a' : 'b';
      return { ...s, line, [k]: { ...s[k], side: a.side } };
    }
    case 'join':
      return s.stage === 'marks' ? { ...s, stage: 'predict' } : s;
    case 'predict': {
      if (s.stage !== 'predict' || !choicesOf(r).includes(a.v)) return s;
      const row = rowOf(spec, s, a.v);
      return { ...s, predicted: a.v, stage: 'shown', row, rows: [...s.rows, row] };
    }
    default:
      return s;
  }
}
