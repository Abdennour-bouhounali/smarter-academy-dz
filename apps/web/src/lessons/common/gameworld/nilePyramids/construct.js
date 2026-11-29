/**
 * THE EXPERIMENT `construct` (UNIT9_L3 design § 3, keys 🪢 ⚖️ 📏) — PURE: the frame's reducer, the round's flow and the
 * figure of a case. The screen is `InquiryConstruct.jsx`; each mode's reducer is its own file:
 *
 *   spec = { kind: 'construct', mode: 'divide', rounds, text? }   constructDivide.js — the fan from one ray
 *        | { kind: 'construct', mode: 'ratio',  rounds, text? }   constructRatio.js  — two parallel graduated lines
 *        | { kind: 'construct', mode: 'fourth', rounds, text? }   constructFourth.js — two rays and one parallel
 *
 * THE LAW. No graduated ruler and no squared paper: the compass lays whole knots (2 … 9), a line carries at most 9
 * marks, the set-square copies a direction. Every point is exact. A prediction is asked once his construction is
 * committed, about THAT construction, and has one true answer for every construction he can make.
 *
 * THE FLOW of a round. A try ends on the world's facts. A construction of HIS that misses the record offers
 * « ابدأ من جديد » (every try stays a row of evidence); after the third miss the mirror builds the record's
 * construction in front of him (a row marked `mirror`). A round of the world (`given`, `keep`, a guess) ends with
 * « التالي » whatever he said. The result is `{ rows }`: every try, his and the mirror's. A guess (round 0 of `ratio`
 * and `fourth`) may be tried a second time (`retry`, gate N24): he sees the other side of the record.
 */
import {
  divideStart,
  divideReducer,
  divideMirror,
  divideIsTry,
  divideMeasure,
  marksOf,
  COS,
  SIN,
} from './constructDivide';
import { ratioStart, ratioReducer, ratioMirror, ratioIsTry, ratioMeasure } from './constructRatio';
import { fourthStart, fourthReducer, fourthMirror, fourthIsTry, ropeC } from './constructFourth';
import { approx } from '../kit/exact';
import { lenApprox, lenWrite } from './surd';
import { CONSTRUCT_TEXT } from './constructText';

export const MISSES_MAX = 3;
/** A guess (a stone at a knot, a side to a knot) may be tried this many times. */
export const GUESS_TRIES = 2;

/** Each mode: its round start, its reducer, the mirror's construction, and the fields of a construction (the sand
 *  draws the state's: the mirror's row is laid into them). */
const MODES = {
  divide: {
    start: divideStart,
    reduce: divideReducer,
    mirror: divideMirror,
    isTry: divideIsTry,
    built: ['steps', 'join', 'square'],
  },
  ratio: { start: ratioStart, reduce: ratioReducer, mirror: ratioMirror, isTry: ratioIsTry, built: ['a', 'b'] },
  fourth: {
    start: fourthStart,
    reduce: fourthReducer,
    mirror: fourthMirror,
    isTry: fourthIsTry,
    built: ['join', 'read', 'predicted'],
  },
};
const modeOf = (spec) => {
  const M = MODES[spec.mode];
  if (!M) throw new Error(`construct: no mode « ${spec.mode} »`);
  return M;
};
const keyOf = (r, i) => r.id ?? i;

export function initConstruct(spec) {
  const M = modeOf(spec);
  if (!spec.rounds?.length) throw new Error('construct: no round');
  const s = { mode: spec.mode, i: 0, rows: [], misses: 0, kept: {}, done: false };
  return { ...s, ...M.start(spec, 0, s) };
}

/** May he try the guess of this round again? (once shown, not on the record, fewer than GUESS_TRIES tries) */
export function canRetry(spec, s) {
  if (s.stage !== 'shown' || !s.row?.guess || s.row.held) return false;
  return s.rows.filter((r) => r.guess && r.round === s.i).length < GUESS_TRIES;
}

/** May « التالي » close this round? (a miss of his own construction sends him back to his sand) */
export function canNext(spec, s) {
  if (s.stage !== 'shown' || !s.row) return false;
  const r = spec.rounds[s.i];
  return !modeOf(spec).isTry(r) || s.row.held || s.row.mirror === true;
}

export function constructReducer(spec, s, a) {
  const M = modeOf(spec);
  const r = spec.rounds[s.i];
  if (a.type === 'next') {
    if (!canNext(spec, s)) return s;
    const kept = { ...s.kept, [keyOf(r, s.i)]: s.row };
    if (s.i + 1 >= spec.rounds.length) return { ...s, kept, done: true };
    const t = { ...s, kept, i: s.i + 1, misses: 0, row: null };
    return { ...t, ...M.start(spec, s.i + 1, t) };
  }
  if (a.type === 'retry') {
    if (!canRetry(spec, s)) return s;
    // the stone (or the side) stays where he put it: he moves it from there
    const t = { ...s, row: null };
    return { ...t, ...M.start(spec, s.i, t), knot: s.row.knot };
  }
  if (a.type === 'again') {
    if (s.stage !== 'shown' || canNext(spec, s)) return s;
    if (s.misses >= MISSES_MAX) {
      const row = M.mirror(spec, s);
      const built = Object.fromEntries(M.built.map((k) => [k, row[k]]));
      return { ...s, ...built, row, rows: [...s.rows, row] };
    }
    const t = { ...s, row: null };
    return { ...t, ...M.start(spec, s.i, t) };
  }
  const t = M.reduce(spec, s, a);
  // a try of his own just ended on a miss
  if (t.row && t.row !== s.row && M.isTry(r) && !t.row.held) return { ...t, misses: s.misses + 1 };
  return t;
}

export const constructResult = (s) => ({ rows: s.rows });

// ─────────────────────────────── the figure of a case (GeoFigure) ───────────────────────────────

const SUB = '₀₁₂₃₄₅₆₇₈₉';
/** P₁, M₂ — a subscript a figure can print as a name. */
const sub = (letter, k) => `${letter}${String(k).replace(/\d/g, (d) => SUB[d])}`;
const plainNumber = (t) => (/[/√]/.test(t) ? undefined : t);
// the parallels of a `ratio` case lean 37° (4-3-5): the mirror's figure stays landscape, beside the attack's question
// and its answer (at 53° it stood 420 px tall and pushed the forge off the window — the walk, 2026-11-29). Where
// (EF) meets (AB) does not depend on the direction of the parallels.
const RAY_V = [4 / 5, 3 / 5];

/**
 * The FIGURE of a case (a row of the experiment, `{ kind: 'construct', mode, … }`): a spec for the shared
 * `components/GeoFigure.jsx`, drawn by the forge's mirror, its lines of evidence, the trainer, the board and the
 * revision page. It draws the construction and its points; no tool (the tools are the experiment's own layer). A
 * length is written on the figure only when it is a whole or a decimal (a fraction is never written « p/q »; the
 * mirror writes it under the figure). `small` hides every letter (a thumbnail). `open`: the case is ASKED, not yet
 * answered — the lines stop short of (AB) and its points are not drawn (the experiment's rule, gate N14).
 */
export function constructFigure(c, { small = false, open = false } = {}) {
  const fig =
    c.mode === 'divide'
      ? divideFigure(c, open)
      : c.mode === 'ratio'
        ? ratioFigure(c, open)
        : c.mode === 'fourth'
          ? fourthFigure(c)
          : null;
  if (!fig) throw new Error(`construct: no figure for « ${c.mode} »`);
  if (small) {
    // a thumbnail draws the shape only: no letter, no length (defects B35)
    fig.hidden = Object.keys(fig.points);
    fig.segments = fig.segments.map((sg) => (Array.isArray(sg) ? sg : { ...sg, label: undefined }));
  }
  return fig;
}

function divideFigure(c, open = false) {
  const { A, B, len } = c.seg;
  const L = approx(len);
  const sign = c.ray === 'down' ? -1 : 1;
  const [cos, sin] = [approx(COS), approx(SIN)];
  const m = c.meets ? c : { ...c, ...divideMeasure(len, c.steps, c.join, c.square) };
  const s = m.marks ?? marksOf(c.steps);
  const points = { [A]: [0, 0], [B]: [L, 0] };
  s.forEach((d, k) => {
    points[sub('P', k + 1)] = [d * cos, sign * d * sin];
  });
  const segments = [{ from: A, to: B, bold: true, tone: 'indigo' }];
  const hidden = [];
  m.meets.forEach(({ k, x }) => {
    const P = sub('P', k);
    if (k === c.join) {
      segments.push({ from: P, to: B, tone: 'amber', bold: true });
      return;
    }
    const at = points[P];
    const Mk = sub('M', k);
    if (x == null) {
      // the edge on (AB): the line runs along (AB) from the mark, and never meets it
      points[Mk] = [at[0] + L * (open ? 0.35 : 0.5), at[1]];
      segments.push({ from: P, to: Mk, tone: 'emerald', dashed: true });
      hidden.push(Mk);
      return;
    }
    const xv = approx(x);
    if (xv > 2.5 * L) return;
    // asked, not answered: the line stops at 80 % of its way to (AB), and its foot is not drawn
    points[Mk] = open ? [at[0] + (xv - at[0]) * 0.8, at[1] * 0.2] : [xv, 0];
    segments.push({ from: P, to: Mk, tone: 'emerald', dashed: true });
    if (k !== 1 || open) hidden.push(Mk);
  });
  const last = sub('P', s.length);
  // the marks between the first and the last are drawn, unnamed
  for (let k = 2; k < s.length; k += 1) if (k !== c.join) hidden.push(sub('P', k));
  return {
    points,
    segments,
    rays: [{ from: A, through: last, tone: 'slate' }],
    hidden,
    ariaLabel: CONSTRUCT_TEXT.sheet.divide(A, B),
  };
}

function ratioFigure(c, open = false) {
  const { A, B, len } = c.seg;
  const L = approx(len);
  const points = { [A]: [0, 0], [B]: [L, 0] };
  const segments = [{ from: A, to: B, bold: true, tone: 'indigo', label: plainNumber(len) }];
  if (c.guess) {
    points[c.name] = [c.knot, 0];
    return { points, segments, ariaLabel: CONSTRUCT_TEXT.sheet.ratio(A, B) };
  }
  const end = ({ count, unit, side }, at) => {
    const t = (side === 'down' ? -1 : 1) * count * unit;
    return [at + t * RAY_V[0], t * RAY_V[1]];
  };
  points.F = end(c.a, 0);
  points.E = end(c.b, L);
  segments.push(
    { from: A, to: 'F', tone: 'sky', label: String(c.a.count * c.a.unit) },
    { from: B, to: 'E', tone: 'sky', label: String(c.b.count * c.b.unit) },
  );
  const lines = [];
  const m = c.meet ? c : { ...c, ...ratioMeasure(len, c.a, c.b) };
  // asked, not answered: (EF) is the rope from E to F only — where it meets (AB) is the answer
  if (open) segments.push({ from: 'E', to: 'F', tone: 'amber' });
  else if (m.x != null && Math.abs(approx(m.x)) <= 2.5 * L) {
    points[c.name] = [approx(m.x), 0];
    lines.push({ through: ['E', 'F'], tone: 'amber' });
  } else lines.push({ through: ['E', 'F'], tone: 'amber', dashed: true });
  return { points, segments, lines, ariaLabel: CONSTRUCT_TEXT.sheet.ratio(A, B) };
}

function fourthFigure(c) {
  if (c.guess) {
    const [g1, g2] = c.garden.map(approx);
    const [p1, k] = [approx(c.plan), approx(c.knot)];
    const gap = g1 * 0.4;
    const points = {
      G: [0, 0],
      H: [g1, 0],
      I: [g1, g2],
      J: [0, g2],
      K: [g1 + gap, 0],
      Q: [g1 + gap + p1, 0],
      R: [g1 + gap + p1, k],
      S: [g1 + gap, k],
    };
    const segments = [
      { from: 'G', to: 'H', label: String(c.garden[0]) },
      { from: 'H', to: 'I', label: String(c.garden[1]) },
      ['I', 'J'],
      ['J', 'G'],
      { from: 'K', to: 'Q', tone: 'indigo', label: String(c.plan) },
      { from: 'Q', to: 'R', tone: 'indigo', label: String(c.knot) },
      { from: 'R', to: 'S', tone: 'indigo' },
      { from: 'S', to: 'K', tone: 'indigo' },
    ];
    return { points, segments, hidden: Object.keys(points), ariaLabel: CONSTRUCT_TEXT.sheet.guess };
  }
  const a = approx(c.a);
  const b = approx(c.b);
  const cc = lenApprox(c.c ?? ropeC({ a: c.a, b: c.b, c: c.c, legs: c.legs }));
  const OF = lenApprox(c.OF);
  const top = Math.max(cc, OF) * 1.15;
  const right = Math.max(a, b) * 1.15;
  const points = { O: [0, 0], C: [a, 0], D: [b, 0], E: [0, cc], F: [0, OF], x: [right, 0], y: [0, top] };
  const [J, K] = c.join === 'C' ? ['C', 'D'] : ['D', 'C'];
  const seg = { OF: ['O', 'F'], EF: ['E', 'F'], DF: ['D', 'F'], OD: ['O', 'D'] }[c.read ?? 'OF'];
  // x is a LENGTH, never an error: the world's gold (amber), as on the sand; the joining rope is sky (gate N16)
  const segments = [
    { from: 'E', to: J, tone: 'sky', bold: true },
    { from: K, to: 'F', tone: 'emerald', dashed: true },
    { from: seg[0], to: seg[1], tone: 'amber', bold: true, label: plainNumber(lenWrite(c.x ?? c.OF)) },
  ];
  return {
    points,
    segments,
    rays: [
      { from: 'O', through: 'x', tone: 'slate' },
      { from: 'O', through: 'y', tone: 'slate' },
    ],
    rightAngles: [['x', 'O', 'y']],
    hidden: ['x', 'y'],
    ariaLabel: CONSTRUCT_TEXT.sheet.fourth,
  };
}
