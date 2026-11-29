/**
 * THE EXPERIMENT `stake` (UNIT9_L2 design § 3.1, § 3.2) — PURE: the exact law of a round, the reducer, and the geometry of
 * the sheet (`stakeFigure`, in pixels, so the drawing is tested without a browser). The screen is `InquiryStake.jsx`;
 * the forge's mirror draws a stake case with `StakeMirror.jsx`. Every verdict comes from ONE law,
 * `packages/core/arithmetic/thales.js` (`converse`, `carry`, `meet`): nothing is decided in floats.
 *
 * Two lines secant at O; A and C on the first, B and D on the second; the reference is (AB). A stake is given by its
 * length from O and its SIDE (`beyond`: on the other side of O from A — resp. B). Two modes:
 *   plant   (key 🔁) — the sheet shows LENGTHS only. A round: he chooses D's side (its button stays lit, nothing is
 *           drawn), predicts « does the new line run beside (AB)? » (نعم · لا), then the world plants D, draws (CD)
 *           and the rope laid square from C to (AB), carried to D: it reaches the line (on), stops before it (short)
 *           or passes it (over) — drawn to scale, never written. A `swing` round: a rope of the given length turns
 *           round C and marks its two landings on (OB); he predicts for each BEFORE its line is drawn.
 *   extend  (key 🧭) — the lengths and the two quotients OC/OA, OD/OB stand on the sheet. He predicts يلتقيان ·
 *           متوازيان; the world prolongs (AB) and (CD) across the sheet: when they meet off it, the sheet shrinks
 *           until the meeting point is on it (its distance from O written), when parallel, the carried rope.
 *
 *   spec = { kind: 'stake', mode: 'plant' | 'extend', rounds, text? }
 *   round = { fig, side?, swing?, shown?, tries? }
 *     fig   = { names: { O, A, B, C, D }, cos, OA, OB, OC, beyondC?, OD?, beyondD? }   lengths are TEXT ('19,6')
 *     side  = 'choose' (he picks it, plant) · 'other' (the side the round before did NOT take) · 'near' · 'far'
 *             — absent: the figure's own `beyondD`
 *     swing = '35,1'   the rope's length CD (plant): the round has two landings, D₁ then D₂
 *     shown = true     a round of the world (his own canals, his yard): nothing to predict, the facts in his order;
 *             `tries: [{ OD, beyondD }, …]` his stakes, misses first (else the figure's D alone)
 * A row of the result is what the forge needs as evidence: every length, both sides, what he said, the world's facts.
 */
import * as TH from '@smarter-academy/core/arithmetic/thales.js';
import { frac, parseNumber, toNumber, mul, sub, add, fracText } from '@smarter-academy/core/arithmetic/linear.js';

const MODES = Object.freeze(['plant', 'extend']);
export const SIDES = Object.freeze(['near', 'far']);
const PREDICTS = Object.freeze({ plant: ['yes', 'no'], extend: ['meet', 'parallel'] });
/** The sheet of each use, in user units drawn 1:1 in the forge's frame (1280 × 720; 1 unit ≈ 1.067 px at 1366 × 768). */
export const SHEET = Object.freeze({
  plant: [600, 440],
  extend: [1180, 300],
  mirror: [440, 250],
  tight: [360, 210],
  thumb: [132, 84],
});

/**
 * C2: on every « they meet », the two lines stand at least this far apart at the stakes, at the scale drawn — a mirror
 * whose shrunk sheet would draw them closer keeps its scale and names where they meet (`StakeMirror.jsx`).
 */
export const APART_MIN = 15;

const F = (v) => (typeof v === 'object' && v !== null ? v : Number.isInteger(v) ? frac(v) : parseNumber(v));
/** A number as the sheet writes it: « 19,6 », « 147/2 » when it is not a short decimal. */
export const numText = (p) => TH.thalesText(F(p));
const signed = (len, beyond) => (beyond ? mul(F(len), frac(-1)) : F(len));

/** The exact square root of a rational, or null when it is not one (a length the sheet does not write). */
function ratSqrt(p) {
  const q = F(p);
  if (q.n < 0) return null;
  const [a, b] = [Math.round(Math.sqrt(q.n)), Math.round(Math.sqrt(q.d))];
  return a * a === q.n && b * b === q.d ? frac(a, b) : null;
}
/** |x u − y v|² for abscissas x on (OA), y on (OB), the angle given by its cosine. */
const dist2 = (x, y, cos) => sub(add(mul(F(x), F(x)), mul(F(y), F(y))), mul(mul(frac(2), mul(F(x), F(y))), F(cos)));

/**
 * THE LAW OF A PLACEMENT (exact): the two ratios from O, the order, the converse's verdict, the carried rope, where
 * the lines meet. `fig` must carry D (`OD`, `beyondD`).
 */
export function stakeLaw(fig) {
  const sC = signed(fig.OC, fig.beyondC);
  const sD = signed(fig.OD, fig.beyondD);
  const arg = { b: F(fig.OA), bp: sC, c: F(fig.OB), cp: sD };
  const conv = TH.converse(arg);
  const rope = TH.carry(arg);
  const I = TH.meet(arg);
  const AB2 = dist2(fig.OA, fig.OB, fig.cos);
  const CD2 = dist2(sC, sD, fig.cos);
  const [AB, CD] = [ratSqrt(AB2), ratSqrt(CD2)];
  const OI = I ? Math.round(Math.sqrt(toNumber(TH.meetDistance2(I, fig.cos)))) : null;
  return {
    ratioC: fracText(conv.ratioB),
    ratioD: fracText(conv.ratioC),
    ratiosEqual: conv.ratiosEqual,
    sameOrder: conv.sameOrder,
    parallel: conv.parallel,
    fact: rope.fact,
    AB: AB ? numText(AB) : null,
    CD: CD ? numText(CD) : null,
    CD2: fracText(CD2),
    meets: I !== null,
    at: I ? { x: fracText(I.x), y: fracText(I.y) } : null,
    OI,
  };
}

/** The two landings of a rope of length `cd` turned round C on the line (OB): D₁ the farther from O, then D₂. */
export function landings(fig, cd) {
  const c = signed(fig.OC, fig.beyondC);
  const ccos = mul(c, F(fig.cos));
  const disc = add(sub(mul(ccos, ccos), mul(c, c)), mul(F(cd), F(cd)));
  const r = ratSqrt(disc);
  if (!r || r.n === 0) throw new Error(`stake: a rope of ${cd} does not land twice at a written knot`);
  return [add(ccos, r), sub(ccos, r)]
    .sort((p, q) => toNumber(q) - toNumber(p))
    .map((t) => ({ OD: numText(t.n < 0 ? mul(t, frac(-1)) : t), beyondD: t.n < 0 }));
}

// ── the reducer ──────────────────────────────────────────────────────────────────────────────────────────────────

const roundAt = (spec, s) => spec.rounds[s.i];
const flip = (side) => (side === 'near' ? 'far' : 'near');
const sideOf = (fig) => (fig.beyondD ? 'far' : 'near');

/** The side D takes in a round, when it is known before he acts (null while he has to choose it). */
function fixedSide(spec, s, r, i) {
  if (r.side === 'choose') return null;
  if (r.side === 'near' || r.side === 'far') return r.side;
  if (r.side === 'other') {
    const before = s.sides[i - 1];
    if (!before) throw new Error('stake: a round « other » follows a round with a side');
    return flip(before);
  }
  return r.fig.beyondD == null ? null : sideOf(r.fig);
}

/** The figure of the step on screen, D placed (or not yet: while he chooses its side). */
export function stepFig(spec, s) {
  const r = roundAt(spec, s);
  if (r.swing) return { ...r.fig, ...landings(r.fig, r.swing)[s.j], swing: r.swing, landing: s.j + 1 };
  if (r.shown && r.tries) return { ...r.fig, ...r.tries[s.t] };
  if (s.side == null) return { ...r.fig, OD: r.fig.OD, beyondD: undefined };
  return { ...r.fig, beyondD: s.side === 'far' };
}

/** What the sheet shows as given before D is planted (no quotient in `plant`). */
export const hasD = (fig) => fig.OD != null && typeof fig.beyondD === 'boolean';

function rowOf(spec, s, said) {
  const r = roundAt(spec, s);
  const fig = stepFig(spec, s);
  const law = stakeLaw(fig);
  const truth = spec.mode === 'plant' ? (law.parallel ? 'yes' : 'no') : law.meets ? 'meet' : 'parallel';
  return {
    round: s.i,
    ...(r.swing ? { landing: s.j + 1, swing: r.swing } : {}),
    ...(r.shown ? { shown: true, try: s.t } : {}),
    names: fig.names,
    len: {
      OA: fig.OA,
      OB: fig.OB,
      OC: fig.OC,
      OD: fig.OD,
      ...(law.AB ? { AB: law.AB } : {}),
      ...(law.CD ? { CD: law.CD } : {}),
    },
    beyondC: Boolean(fig.beyondC),
    beyondD: fig.beyondD,
    said: said ?? null,
    right: said == null ? null : said === truth,
    onSheet: law.meets ? meetOnSheet(fig, spec.mode) : null,
    ...law,
  };
}

function enter(spec, s, i) {
  const r = spec.rounds[i];
  const side = fixedSide(spec, s, r, i);
  const base = { ...s, i, j: 0, t: 0, said: null, side };
  if (r.shown) {
    const next = { ...base, stage: 'shown' };
    return { ...next, rows: [...s.rows, rowOf(spec, next, null)] };
  }
  if (r.side === 'choose') {
    if (spec.mode !== 'plant') throw new Error('stake: only `plant` lets him choose a side');
    return { ...base, stage: 'side' };
  }
  if (side == null && !r.swing) throw new Error(`stake: round ${i} has no side for D`);
  return { ...base, stage: 'predict' };
}

export function initStake(spec) {
  if (!MODES.includes(spec.mode)) throw new Error(`stake: no mode « ${spec.mode} »`);
  if (!spec.rounds?.length) throw new Error('stake: no round');
  return enter(spec, { i: 0, sides: [], rows: [], done: false }, 0);
}

export function stakeReducer(spec, s, a) {
  if (s.done) return s;
  const r = roundAt(spec, s);
  switch (a.type) {
    case 'side':
      // the side first (C3): its button stays lit, nothing is drawn; he may change it until he predicts
      if (!SIDES.includes(a.v) || r.side !== 'choose' || (s.stage !== 'side' && s.stage !== 'predict')) return s;
      return { ...s, side: a.v, stage: 'predict' };
    case 'predict': {
      if (s.stage !== 'predict' || !PREDICTS[spec.mode].includes(a.v)) return s;
      const sides = [...s.sides];
      sides[s.i] = s.side ?? sideOf(stepFig(spec, s));
      return { ...s, said: a.v, stage: 'drawn', sides, rows: [...s.rows, rowOf(spec, s, a.v)] };
    }
    case 'next': {
      if (s.stage === 'shown' && r.tries && s.t + 1 < r.tries.length) {
        const next = { ...s, t: s.t + 1 };
        return { ...next, rows: [...s.rows, rowOf(spec, next, null)] };
      }
      if (s.stage === 'drawn' && r.swing && s.j === 0) return { ...s, j: 1, said: null, stage: 'predict' };
      if (s.stage !== 'drawn' && s.stage !== 'shown') return s;
      const sides = [...s.sides];
      sides[s.i] = sides[s.i] ?? sideOf(stepFig(spec, s));
      if (s.i + 1 >= spec.rounds.length) return { ...s, sides, done: true };
      return enter(spec, { ...s, sides }, s.i + 1);
    }
    default:
      return s;
  }
}

export const stakeResult = (s) => ({ rows: s.rows });

// ── the geometry of the sheet (floats: for DRAWING only — every verdict above is exact) ─────────────────────────────

const dot = (p, q) => p[0] * q[0] + p[1] * q[1];
const minus = (p, q) => [p[0] - q[0], p[1] - q[1]];

/** The paper of a figure: metres, (AB) on the axis Y = 0 from A (X = 0) towards B, O above it (Y < 0). */
function paperOf(fig) {
  const cos = toNumber(F(fig.cos));
  const sin = Math.sqrt(1 - cos * cos);
  const at = (x, y) => [x + y * cos, y * sin];
  const n = (len, beyond) => toNumber(signed(len, beyond));
  const W = { O: [0, 0], A: at(n(fig.OA), 0), B: at(0, n(fig.OB)), C: at(n(fig.OC, fig.beyondC), 0) };
  if (hasD(fig)) W.D = at(0, n(fig.OD, fig.beyondD));
  const d = minus(W.B, W.A);
  const l = Math.hypot(...d);
  const e = [d[0] / l, d[1] / l];
  let nrm = [-e[1], e[0]];
  if (dot(minus(W.O, W.A), nrm) > 0) nrm = [-nrm[0], -nrm[1]];
  const map = (p) => [dot(minus(p, W.A), e), dot(minus(p, W.A), nrm)];
  const out = Object.fromEntries(Object.entries(W).map(([k, p]) => [k, map(p)]));
  return { ...out, at: (x, y) => map(at(x, y)) };
}

/** Where the line through p and q enters and leaves the box [0, W] × [0, H] (null when it misses it). */
export function clipLine(p, q, W, H) {
  const d = minus(q, p);
  let [t0, t1] = [-Infinity, Infinity];
  for (const [o, v, hi] of [
    [p[0], d[0], W],
    [p[1], d[1], H],
  ]) {
    if (Math.abs(v) < 1e-12) {
      if (o < 0 || o > hi) return null;
      continue;
    }
    const [a, b] = [(0 - o) / v, (hi - o) / v].sort((x, y) => x - y);
    t0 = Math.max(t0, a);
    t1 = Math.min(t1, b);
  }
  if (t0 > t1) return null;
  return [
    [p[0] + t0 * d[0], p[1] + t0 * d[1]],
    [p[0] + t1 * d[0], p[1] + t1 * d[1]],
  ];
}

/** The frame that holds `pts` (paper metres) in the sheet W × H, with `pad` around: scale k and the map. */
function frameOf(pts, [W, H], pad) {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.min((W - 2 * pad) / Math.max(x1 - x0, 1e-9), (H - 2 * pad) / Math.max(y1 - y0, 1e-9));
  const ox = (W - (x1 - x0) * k) / 2 - x0 * k;
  const oy = (H - (y1 - y0) * k) / 2 - y0 * k;
  return { k, px: (p) => [ox + p[0] * k, oy + p[1] * k] };
}

const PAD = { plant: 46, extend: 40, mirror: 34, tight: 30, thumb: 8 };
const inBox = (p, W, H) => p[0] >= 0 && p[0] <= W && p[1] >= 0 && p[1] <= H;

/** Is the meeting point on the sheet as it is first drawn (before it shrinks)? */
function meetOnSheet(fig, mode) {
  const g = stakeFigure(fig, { use: mode === 'extend' ? 'extend' : 'plant', meet: true });
  return g.meet?.inside ?? false;
}

/**
 * THE SHEET IN PIXELS. `use` picks the sheet's size (`SHEET`). Options: `rope` (the carried rope of D), `prolong`
 * (the lines (AB) and (CD) across the sheet), `meet` (the meeting point; the sheet shrinks to hold it when `zoom`),
 * `landings` (the rope turned round C: its two rings), `letters`, `lengths`.
 * Returns the points, the lines through O, the segments, the rope, the meeting point, the labels, and `apart`: how
 * far (px) the lines (AB) and (CD) stand from each other at the stakes C and D, at the scale drawn (C2).
 */
export function stakeFigure(fig, opt = {}) {
  const use = opt.use ?? 'plant';
  const [W, H] = SHEET[use];
  const pad = PAD[use];
  const P = paperOf(opt.D === false ? { ...fig, OD: undefined } : fig);
  const n = fig.names;
  const drawD = hasD(fig) && opt.D !== false;
  const law = drawD ? stakeLaw(fig) : null;
  const pts = [P.O, P.A, P.B, P.C];
  if (drawD) pts.push(P.D, [P.D[0], 0]);
  // the rope laid square from C to (AB) and carried, the same vector, to D
  const rope = drawD ? { foot: [P.C[0], 0], end: [P.D[0], P.D[1] - P.C[1]] } : null;
  if (opt.rope && rope) pts.push(rope.foot, rope.end);
  let land = null;
  if (opt.landings) {
    land = landings(fig, opt.landings).map((x) => P.at(0, toNumber(signed(x.OD, x.beyondD))));
    pts.push(...land);
  }
  const base = frameOf(pts, [W, H], pad);
  let I = null;
  if (opt.meet && law?.meets) I = [toNumber(F(law.at.x)), toNumber(F(law.at.y))];
  const Ipaper = I ? P.at(I[0], I[1]) : null;
  const inside = Ipaper ? inBox(base.px(Ipaper), W, H) : null;
  const zoomed = opt.zoom && Ipaper && !inside;
  const fr = zoomed ? frameOf([...pts, Ipaper], [W, H], pad) : base;
  const px = fr.px;
  const at = Object.fromEntries(['O', 'A', 'B', 'C', ...(drawD ? ['D'] : [])].map((k) => [k, px(P[k])]));
  const lines = { u: clipLine(at.O, at.A, W, H), v: clipLine(at.O, at.B, W, H) };
  const prolong = opt.prolong
    ? { AB: clipLine(at.A, at.B, W, H), CD: drawD ? clipLine(at.C, at.D, W, H) : null }
    : null;
  const out = {
    W,
    H,
    k: fr.k,
    zoomed: Boolean(zoomed),
    at,
    lines,
    prolong,
    ref: `(${n.A}${n.B})`,
    law,
  };
  if (opt.rope && rope) {
    out.rope = {
      fact: law.fact,
      from: at.C,
      foot: px(rope.foot),
      at: at.D,
      end: px(rope.end),
      line: px([P.D[0], 0]),
      // the part of the carried rope past the line (over), or the gap left before it (short)
      past:
        law.fact === 'over' ? [Math.sign(P.D[1]) === Math.sign(P.C[1]) ? px([P.D[0], 0]) : at.D, px(rope.end)] : null,
      gap: law.fact === 'short' ? [px(rope.end), px([P.D[0], 0])] : null,
    };
  }
  if (land) out.landings = { C: at.C, r: Math.hypot(...minus(px(land[0]), at.C)), at: land.map(px) };
  if (Ipaper) {
    out.meet = { at: px(Ipaper), inside, OI: law.OI };
    out.apart = Math.min(Math.abs(P.C[1]), Math.abs(P.D[1])) * fr.k;
  }
  out.labels = opt.letters === false ? [] : labelsOf(out, n, fig, opt);
  out.lengths = opt.lengths === false || zoomed ? [] : lengthsOf(out, fig, law, out.labels);
  return out;
}

/** D's name on the sheet: « D », or a landing of the turned rope « D₁ », « D₂ » (its LaTeX: `dTex`). */
export const dName = (n, landing) => (landing ? `${n.D}${landing === 2 ? '₂' : '₁'}` : n.D);
export const dTex = (n, landing) => (landing ? `${n.D}_${landing}` : n.D);

/** The letters, each beside its point, away from the figure's middle; a letter that would sit on another is left out. */
function labelsOf(g, n, fig, opt) {
  const all = Object.values(g.at);
  const mid = [all.reduce((s, p) => s + p[0], 0) / all.length, all.reduce((s, p) => s + p[1], 0) / all.length];
  const list = [];
  const dots = [...all, ...(g.landings?.at ?? []), ...(g.meet ? [g.meet.at] : [])];
  const free = (q) =>
    q[0] > 10 &&
    q[0] < g.W - 10 &&
    q[1] > 18 &&
    q[1] < g.H - 4 &&
    !list.some((x) => Math.hypot(x.at[0] - q[0], x.at[1] - q[1]) < 24) &&
    !dots.some((p) => Math.hypot(p[0] - q[0], p[1] + 7 - q[1]) < 13);
  // away from the figure's middle first; else turned by 45° steps, either way; a letter with no free place is left out
  const put = (name, p, from = mid) => {
    if (!p || list.some((x) => x.name === name)) return;
    const d = minus(p, from);
    const a0 = Math.atan2(d[1], d[0]);
    for (const turn of [0, 1, -1, 2, -2, 3, -3, 4]) {
      const a = a0 + (turn * Math.PI) / 4;
      const q = [p[0] + Math.cos(a) * 20, p[1] + Math.sin(a) * 20 + 7];
      if (free(q)) {
        list.push({ name, at: q, of: p });
        return;
      }
    }
  };
  // O stands between the lines: its letter goes away from (AB)
  put(n.O, g.at.O, [g.at.O[0], g.at.O[1] + 50]);
  put(n.A, g.at.A);
  put(n.B, g.at.B);
  put(n.C, g.at.C);
  if (g.at.D) put(dName(n, fig.landing), g.at.D);
  if (g.landings) g.landings.at.forEach((p, i) => put(dName(n, i + 1), p));
  if (g.meet) put(opt.meetName ?? 'I', g.meet.at, g.at.O);
  return list;
}

/**
 * The lengths from O written on their segments (the outer side for OA, OB; the inner for OC, OD), AB and CD when
 * exact — each where it covers no letter and no other length (further out, or on the other side, else left out).
 */
function lengthsOf(g, fig, law, letters) {
  const all = Object.values(g.at);
  const mid = [all.reduce((s, p) => s + p[0], 0) / all.length, all.reduce((s, p) => s + p[1], 0) / all.length];
  const placed = [];
  const width = (text) => text.length * 10 + 8;
  const clear = (q, w) =>
    q[0] - w / 2 > 4 &&
    q[0] + w / 2 < g.W - 4 &&
    q[1] > 20 &&
    q[1] < g.H - 4 &&
    !letters.some((l) => Math.abs(l.at[0] - q[0]) < w / 2 + 9 && Math.abs(l.at[1] - q[1]) < 22) &&
    !placed.some((l) => Math.abs(l.at[0] - q[0]) < (w + width(l.text)) / 2 && Math.abs(l.at[1] - q[1]) < 21);
  const on = (p, q, text, outer) => {
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const d = minus(q, p);
    const l = Math.hypot(...d) || 1;
    let nn = [-d[1] / l, d[0] / l];
    if (dot(minus(m, mid), nn) < 0 === outer) nn = [-nn[0], -nn[1]];
    for (const [side, far] of [
      [1, 18],
      [1, 32],
      [-1, 18],
      [-1, 32],
    ]) {
      const at = [m[0] + side * nn[0] * far, m[1] + side * nn[1] * far + 6];
      if (clear(at, width(text))) {
        placed.push({ text, at });
        return;
      }
    }
  };
  on(g.at.O, g.at.A, numText(fig.OA), true);
  on(g.at.O, g.at.B, numText(fig.OB), true);
  on(g.at.O, g.at.C, numText(fig.OC), false);
  if (g.at.D) on(g.at.O, g.at.D, numText(fig.OD), false);
  const ab = law?.AB ?? exactAB(fig);
  if (ab) on(g.at.A, g.at.B, ab, true);
  if (g.at.D && law?.CD) on(g.at.C, g.at.D, law.CD, false);
  return placed;
}

/** AB when it is exact (it does not depend on D). */
export const exactAB = (fig) => {
  const r = ratSqrt(dist2(fig.OA, fig.OB, fig.cos));
  return r ? numText(r) : null;
};
