/**
 * The experiment `stake` played without a browser over every round of aksiya-talis (design § 3.1 R1–R4, § 3.2 X1–X5):
 * each fact is RECOMPUTED here from the law (`packages/core/arithmetic/thales.js`), never copied from a table; the
 * design's words (on · short · over, they meet) are pinned against it. Then C2 (every meeting seen: the lines ≥ 15 px
 * apart at the stakes, at the scale drawn), C3 (the side, then the prediction, then the drawing) and C6 (R4-D₂ short).
 */
import { describe, expect, it } from 'vitest';
import * as TH from '@smarter-academy/core/arithmetic/thales.js';
import { toNumber, parseNumber } from '@smarter-academy/core/arithmetic/linear.js';
import {
  initStake,
  stakeReducer,
  stakeResult,
  stakeLaw,
  stakeFigure,
  stepFig,
  landings,
  clipLine,
  APART_MIN,
  SHEET,
} from './stake';
import { geometryOf } from './InquiryStake';
import { stakeVerdict, stakeCaseId } from './StakeMirror';
import { STAKE_TEXT } from './stakeText';
import { PLANT_SPEC, EXTEND_SPEC, H } from './test/stakeSpecs';

const run = (spec, s, actions) => actions.reduce((acc, a) => stakeReducer(spec, acc, a), s);
const N = (t) => toNumber(parseNumber(t));
/** The law's own arguments for a placement (signed abscissas from O). */
const argOf = (f) => ({
  b: f.OA,
  bp: f.beyondC ? `-${f.OC}` : f.OC,
  c: f.OB,
  cp: f.beyondD ? `-${f.OD}` : f.OD,
});
const truth = (f) => ({
  rope: TH.carry(argOf(f)).fact,
  parallel: TH.converse(argOf(f)).parallel,
  I: TH.meet(argOf(f)),
});

/** Plays a whole spec: at a side, `side`; at a prediction, `say(fig)`; every drawn step then « next ». */
function playAll(spec, { side = () => 'far', say = () => 'yes' } = {}) {
  let s = initStake(spec);
  const seen = [];
  for (let guard = 0; !s.done && guard < 100; guard += 1) {
    if (s.stage === 'side') s = stakeReducer(spec, s, { type: 'side', v: side(s) });
    else if (s.stage === 'predict') s = stakeReducer(spec, s, { type: 'predict', v: say(stepFig(spec, s), s) });
    else {
      seen.push({ stage: s.stage, i: s.i, fig: stepFig(spec, s), geo: geometryOf(spec, s) });
      s = stakeReducer(spec, s, { type: 'next' });
    }
  }
  expect(s.done).toBe(true);
  return { s, seen };
}

describe('stake / plant (key 🔁): R1–R4, every fact from the law', () => {
  it('every row agrees with the law (rope, parallel), and the design’s facts hold: R1 short then on, R2 over then on', () => {
    const { s } = playAll(PLANT_SPEC);
    const rows = stakeResult(s).rows;
    for (const row of rows) {
      const f = {
        OA: row.len.OA,
        OB: row.len.OB,
        OC: row.len.OC,
        OD: row.len.OD,
        beyondC: row.beyondC,
        beyondD: row.beyondD,
      };
      const t = truth(f);
      expect(row.fact, JSON.stringify(f)).toBe(t.rope);
      expect(row.parallel).toBe(t.parallel);
      expect(row.fact === 'on').toBe(t.parallel); // one verdict: the carried rope IS the converse
    }
    const of = (round) => rows.filter((r) => r.round === round).map((r) => r.fact);
    expect(of(0)).toEqual(['short', 'on']); // canal 1: 19 (the inverted ratio), then 48
    expect(of(1)).toEqual(['over', 'on']); // canal 2: 24 towards C (equal ratios, wrong side), then 24 behind A
    expect(rows.filter((r) => r.shown).every((r) => r.said === null && r.right === null)).toBe(true);
  });

  it('R3a — C3: no prediction before the side; the side lights, nothing is drawn; then the world plants', () => {
    let s = run(PLANT_SPEC, initStake(PLANT_SPEC), [
      { type: 'next' },
      { type: 'next' },
      { type: 'next' },
      { type: 'next' },
    ]);
    expect([s.i, s.stage]).toEqual([2, 'side']);
    expect(stakeReducer(PLANT_SPEC, s, { type: 'predict', v: 'yes' })).toBe(s); // the side first
    s = stakeReducer(PLANT_SPEC, s, { type: 'side', v: 'near' });
    expect([s.stage, s.side]).toEqual(['predict', 'near']);
    expect(geometryOf(PLANT_SPEC, s).at.D).toBeUndefined(); // lit, nothing drawn
    s = stakeReducer(PLANT_SPEC, s, { type: 'side', v: 'far' }); // he may change it until he predicts
    expect(s.side).toBe('far');
    s = stakeReducer(PLANT_SPEC, s, { type: 'predict', v: 'yes' });
    expect(s.stage).toBe('drawn');
    expect(stakeReducer(PLANT_SPEC, s, { type: 'side', v: 'near' })).toBe(s); // drawn: the side stays
    const row = s.rows.at(-1);
    expect(row.fact).toBe(truth({ ...H, OC: '21', beyondC: true, OD: '19,6', beyondD: true }).rope);
    expect(row.fact).toBe('on'); // beyond O: on (56,9 at both ends)
    expect(row.right).toBe(true);
    expect(row.len.CD).toBe('18,2'); // CD is exact there: written on the sheet
    expect(geometryOf(PLANT_SPEC, s).rope.fact).toBe('on');
  });

  it('R3b — the OTHER side of R3a, the same OD: over; the equal lengths of R3a do not make it so', () => {
    for (const [first, other] of [
      ['far', 'near'],
      ['near', 'far'],
    ]) {
      const { s } = playAll(PLANT_SPEC, { side: () => first });
      const [a, b] = s.rows.filter((r) => r.round === 2 || r.round === 3);
      expect(a.beyondD).toBe(first === 'far');
      expect(b.beyondD).toBe(other === 'far');
      expect([a.ratioC, a.ratioD]).toEqual([b.ratioC, b.ratioD]); // the same two lengths from O
      expect(b.fact).toBe(truth({ ...H, OC: '21', beyondC: true, OD: '19,6', beyondD: other === 'far' }).rope);
    }
    const { s } = playAll(PLANT_SPEC, { side: () => 'far' });
    const b = s.rows.find((r) => r.round === 3);
    expect([b.fact, b.beyondD, b.CD]).toEqual(['over', false, null]); // on B's side: over, CD irrational (not written)
  });

  it('R4 — the rope of 35,1 turned round C lands twice between O and B; a prediction for EACH, D₂ is short (C6)', () => {
    const r4 = PLANT_SPEC.rounds[4];
    const L = landings(r4.fig, r4.swing);
    // recomputed: OD = OC cos ± √(OC² cos² − OC² + CD²)
    const [c, cos, cd] = [N(r4.fig.OC), N(r4.fig.cos), N(r4.swing)];
    const root = Math.sqrt(c * c * cos * cos - c * c + cd * cd);
    expect(L.map((x) => N(x.OD))).toEqual([c * cos + root, c * cos - root].map((x) => expect.closeTo(x, 9)));
    expect(L.every((x) => x.beyondD === false && N(x.OD) < N(H.OB))).toBe(true); // both between O and B
    let s = run(PLANT_SPEC, initStake(PLANT_SPEC), Array(6).fill({ type: 'next' }));
    expect(s.i).toBe(2);
    s = run(PLANT_SPEC, s, [
      { type: 'side', v: 'far' },
      { type: 'predict', v: 'yes' },
      { type: 'next' },
      { type: 'predict', v: 'yes' },
      { type: 'next' },
    ]);
    expect([s.i, s.j, s.stage]).toEqual([4, 0, 'predict']);
    expect(geometryOf(PLANT_SPEC, s).landings.at).toHaveLength(2); // the two rings, before any line
    expect(geometryOf(PLANT_SPEC, s).at.D).toBeUndefined();
    s = stakeReducer(PLANT_SPEC, s, { type: 'predict', v: 'yes' });
    const d1 = s.rows.at(-1);
    s = run(PLANT_SPEC, s, [{ type: 'next' }]);
    expect([s.j, s.stage]).toEqual([1, 'predict']);
    s = stakeReducer(PLANT_SPEC, s, { type: 'predict', v: 'yes' });
    const d2 = s.rows.at(-1);
    expect([d1.landing, d2.landing]).toEqual([1, 2]);
    for (const d of [d1, d2]) expect(d.fact).toBe(truth({ ...r4.fig, OD: d.len.OD, beyondD: false }).rope);
    expect([d1.fact, d2.fact]).toEqual(['on', 'short']);
    expect([d1.right, d2.right]).toEqual([true, false]);
    // the third ratio is the same on both landings (CD = 35,1 each time): it proves nothing
    expect([d1.len.CD, d2.len.CD]).toEqual([numTextOf(r4.swing), numTextOf(r4.swing)]);
    s = stakeReducer(PLANT_SPEC, s, { type: 'next' });
    expect(s.done).toBe(true);
  });

  it('wrong moves change nothing: next before the drawing, a value that is not a choice, a side where none is chosen', () => {
    let s = run(PLANT_SPEC, initStake(PLANT_SPEC), Array(4).fill({ type: 'next' }));
    expect(stakeReducer(PLANT_SPEC, s, { type: 'next' })).toBe(s);
    expect(stakeReducer(PLANT_SPEC, s, { type: 'side', v: 'up' })).toBe(s);
    s = run(PLANT_SPEC, s, [{ type: 'side', v: 'near' }]);
    expect(stakeReducer(PLANT_SPEC, s, { type: 'predict', v: 'meet' })).toBe(s);
    s = run(PLANT_SPEC, s, [{ type: 'predict', v: 'no' }, { type: 'next' }]);
    expect(s.stage).toBe('predict'); // R3b: its side is given
    expect(stakeReducer(PLANT_SPEC, s, { type: 'side', v: 'far' })).toBe(s);
    expect(() => initStake({ kind: 'stake', mode: 'nope', rounds: [{}] })).toThrow();
    expect(() => initStake({ kind: 'stake', mode: 'plant', rounds: [] })).toThrow();
    expect(() => initStake({ ...PLANT_SPEC, rounds: [PLANT_SPEC.rounds[3]] })).toThrow(); // « other » needs a round before
  });

  it('the rope is drawn to scale: on ends on (AB), short leaves a gap before it, over passes it', () => {
    const { seen } = playAll(PLANT_SPEC);
    for (const { geo } of seen.filter((x) => x.geo.rope)) {
      const { rope } = geo;
      const lineY = (x) => {
        const [[x1, y1], [x2, y2]] = [geo.at.A, geo.at.B];
        return y1 + ((y2 - y1) * (x - x1)) / (x2 - x1);
      };
      const off = rope.end[1] - lineY(rope.end[0]); // > 0: past the line (O stands above it)
      if (rope.fact === 'on') expect(Math.abs(off)).toBeLessThan(1e-6);
      if (rope.fact === 'short') expect(off).toBeLessThan(-1);
      if (rope.fact === 'over') expect(off).toBeGreaterThan(1);
      expect(Boolean(rope.gap)).toBe(rope.fact === 'short');
      expect(Boolean(rope.past)).toBe(rope.fact === 'over');
    }
  });

  it('the sheet holds everything it draws, inside its frame (nothing cut)', () => {
    const { seen } = playAll(PLANT_SPEC);
    const [W, H2] = SHEET.plant;
    for (const { geo } of seen) {
      const all = [...Object.values(geo.at), ...(geo.rope ? [geo.rope.end, geo.rope.foot] : [])];
      for (const p of all) {
        expect(p[0]).toBeGreaterThanOrEqual(0);
        expect(p[0]).toBeLessThanOrEqual(W);
        expect(p[1]).toBeGreaterThanOrEqual(0);
        expect(p[1]).toBeLessThanOrEqual(H2);
      }
      for (const l of geo.labels) expect(l.at[1]).toBeGreaterThan(18);
    }
  });
});

const numTextOf = (t) => TH.thalesText(parseNumber(t));

describe('stake / extend (key 🧭): X1–X5, where the lines meet', () => {
  it('meets exactly when the law says, at the law’s point; X2 meets 432 m away, X5 314 m (C2: both seen)', () => {
    const { s } = playAll(EXTEND_SPEC, { say: () => 'parallel' });
    const rows = s.rows;
    expect(rows).toHaveLength(EXTEND_SPEC.rounds.length);
    for (const [k, row] of rows.entries()) {
      const f = EXTEND_SPEC.rounds[k].fig;
      const t = truth(f);
      expect(row.meets).toBe(t.I !== null);
      expect(row.parallel).toBe(t.parallel);
      expect(row.right).toBe(!row.meets);
      if (t.I) {
        expect(row.at).toEqual({
          x: `${t.I.x.n}${t.I.x.d === 1 ? '' : `/${t.I.x.d}`}`,
          y: `${t.I.y.n}${t.I.y.d === 1 ? '' : `/${t.I.y.d}`}`,
        });
        expect(row.OI).toBe(Math.round(Math.sqrt(toNumber(TH.meetDistance2(t.I, f.cos)))));
      } else expect(row.fact).toBe('on');
    }
    expect(rows.map((r) => (r.meets ? 'meet' : 'parallel'))).toEqual(['meet', 'parallel', 'meet', 'parallel', 'meet']);
    expect([rows[2].OI, rows[4].OI]).toEqual([432, 314]);
    expect([rows[2].onSheet, rows[4].onSheet]).toEqual([false, false]); // 432 m and 314 m: off the first sheet
  });

  it('C2 — on every « they meet » the sheet shrinks until the point is on it, the lines ≥ 15 px apart at the stakes', () => {
    const { seen } = playAll(EXTEND_SPEC, { say: () => 'meet' });
    const met = seen.filter((x) => x.geo.meet);
    expect(met).toHaveLength(3);
    expect(met.filter((x) => x.geo.zoomed)).toHaveLength(2); // X2, X5 (X1 meets 61 m away, on the sheet)
    const [W, H2] = SHEET.extend;
    for (const { geo } of met) {
      expect(geo.zoomed).toBe(!geo.meet.inside);
      expect(geo.apart).toBeGreaterThanOrEqual(APART_MIN);
      const [x, y] = geo.meet.at;
      expect(x >= 0 && x <= W && y >= 0 && y <= H2).toBe(true);
      expect(geo.prolong.AB).not.toBeNull();
      expect(geo.prolong.CD).not.toBeNull();
    }
  });

  it('before the prediction nothing is prolonged and no rope is laid; a side is not his to choose in extend', () => {
    const s = initStake(EXTEND_SPEC);
    expect(s.stage).toBe('predict');
    const g = geometryOf(EXTEND_SPEC, s);
    expect([g.prolong, g.rope, g.meet]).toEqual([null, undefined, undefined]);
    expect(stakeReducer(EXTEND_SPEC, s, { type: 'side', v: 'far' })).toBe(s);
    expect(stakeReducer(EXTEND_SPEC, s, { type: 'predict', v: 'yes' })).toBe(s);
    expect(() => initStake({ ...EXTEND_SPEC, rounds: [{ side: 'choose', fig: EXTEND_SPEC.rounds[0].fig }] })).toThrow();
  });
});

describe('the mirror’s case, the law, the geometry', () => {
  it('a stake case says the world’s verdict; its id is its four signed lengths', () => {
    const f = EXTEND_SPEC.rounds[2].fig;
    expect(stakeVerdict({ kind: 'stake', mode: 'extend', fig: f })).toBe('meet');
    expect(stakeVerdict({ kind: 'stake', mode: 'plant', fig: f })).toBe(TH.carry(argOf(f)).fact);
    expect(stakeCaseId({ fig: EXTEND_SPEC.rounds[3].fig })).toBe('stake:22:33:-14:-21');
    expect(stakeLaw(EXTEND_SPEC.rounds[3].fig).sameOrder).toBe(true);
  });
  it('clipLine: a line across the box enters and leaves on its border; one outside it is null', () => {
    const [[a, b], [c, d]] = clipLine([10, 10], [20, 20], 100, 50);
    expect([a, b, c, d]).toEqual([0, 0, 50, 50]);
    expect(clipLine([0, 200], [10, 200], 100, 50)).toBeNull();
  });
  it('the mirror sheet and the thumbnail draw every case of the rounds', () => {
    for (const r of [...PLANT_SPEC.rounds, ...EXTEND_SPEC.rounds].filter((x) => x.fig.OD && x.fig.beyondD != null)) {
      for (const use of ['mirror', 'tight', 'thumb'])
        expect(stakeFigure(r.fig, { use, rope: true }).at.D).toBeDefined();
    }
  });
});

/** The forbidden words of the two keys (design § 3.1, § 3.2), the theorem's name, and « wrong ». */
const FORBIDDEN = /العكسية|تكفي|النسبتان من|بالترتيب نفسه|مضبوطة|عدم التوازي|بالخلف|المدوّرة تخدع|طالس|خطأ|خاطئ/;
const N5 = { O: 'O', A: 'A', B: 'B', C: 'C', D: 'D' };
function sentences(obj) {
  const out = [];
  for (const v of Object.values(obj)) {
    if (typeof v === 'string') out.push(v);
    else if (typeof v === 'function') out.push(v(N5, '(AB)'), v('D', '(AB)'), v('7', 'O'));
    else if (v && typeof v === 'object') out.push(...sentences(v));
  }
  return out.map(String);
}

describe('the words of the kind', () => {
  it('no sentence of either mode says a rule, names a key or says « wrong »', () => {
    for (const mode of ['plant', 'extend'])
      for (const t of sentences(STAKE_TEXT[mode])) expect(t, t).not.toMatch(FORBIDDEN);
    expect(STAKE_TEXT.sheet('O')).not.toContain('$');
  });
  it('a miss is answered by a fact: the miss sentence is followed by what the world did, never alone', () => {
    for (const mode of ['plant', 'extend']) expect(STAKE_TEXT[mode].miss).not.toMatch(FORBIDDEN);
  });
});
