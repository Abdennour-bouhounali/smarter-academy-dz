/**
 * The experiment `construct`, played without a browser over every round of the design (inshaat-talis v3 § 3–§ 4).
 * Every number is recomputed HERE from the geometry — the marks as points, the lines through them, where they cut —
 * with exact arithmetic (`kit/exact.js`, `surd.js`), never read back from the reducer: the reducer is checked
 * against an independent construction, and against the values the design prints.
 */
import { describe, expect, it } from 'vitest';
import { read, write, plus, minus, times, over, compare, magnitude } from '../kit/exact';
import { lenApprox, lenEqual, lenRoot, lenWrite, lenTimes, lenOver } from './surd';
import { initConstruct, constructReducer, constructResult, canNext, constructFigure, MISSES_MAX } from './construct';
import { divideMeasure, knotsOf } from './constructDivide';
import { ratioMeasure, recordX } from './constructRatio';
import { fourthMeasure, knotBelow, recordOf } from './constructFourth';
import { validateGeoFigure } from '../../components/geoFigure';
import { DIVIDE_SPEC, RATIO_SPEC, FOURTH_SPEC } from './test/constructSpecs';

const run = (spec, actions, s = initConstruct(spec)) => actions.reduce((acc, a) => constructReducer(spec, acc, a), s);
const eq = (a, b) => compare(a, b) === 0;

// ───────────────────── an independent construction: points, lines, where a line cuts y = 0 ─────────────────────

const pt = (x, y) => ({ x: read(x), y: read(y) });
/** The line through p with direction d cuts the line y = 0 (the line (AB)) at x — null when it is parallel to it. */
const cutX = (p, d) => (read(d.y).n === 0n ? null : write(minus(p.x, times(p.y, over(d.x, d.y)))));
const sumsOf = (steps) => steps.reduce((acc, o) => [...acc, (acc.at(-1) ?? 0) + o], []);

/**
 * The fan built by hand: marks on the ray (4/5, ±3/5) from A, the rope from mark j to B, the set-square's lines —
 * its edge on (P_jB): parallel to (P_jB); its right angle on (AB): perpendicular to (AB), direction (0, 1) (gate B 2).
 */
function fanByHand(L, steps, join, square, sign = 1) {
  const s = sumsOf(steps);
  const P = s.map((d) => pt(times(d, '4/5'), times(sign * d, '3/5')));
  const B = pt(L, 0);
  const dir =
    square === 'join' ? { x: minus(B.x, P[join - 1].x), y: minus(B.y, P[join - 1].y) } : { x: read(0), y: read(1) };
  return P.map((p, i) => (i + 1 === join ? write(L) : cutX(p, dir)));
}
/** The two parallels by hand: F on A's line, E on B's line, direction (3/5, 4/5); where (EF) cuts (AB). */
function twoLinesByHand(L, a, b) {
  const t = (l) => (l.side === 'down' ? -1 : 1) * l.count * l.unit;
  const F = pt(times(t(a), '3/5'), times(t(a), '4/5'));
  const E = pt(plus(L, times(t(b), '3/5')), times(t(b), '4/5'));
  return cutX(F, { x: minus(E.x, F.x), y: minus(E.y, F.y) });
}
/** The compass lays the opening `o` k times: the actions from the current opening. */
function lay(from, steps) {
  const out = [];
  let cur = from;
  for (const o of steps) {
    while (cur !== o) {
      out.push({ type: 'open', d: o > cur ? 1 : -1 });
      cur += o > cur ? 1 : -1;
    }
    out.push({ type: 'step' });
  }
  return out;
}
const fan = (steps, join, square, v, from = 3) => [
  ...lay(from, steps),
  { type: 'toJoin' },
  { type: 'join', k: join },
  { type: 'square', on: square },
  { type: 'predict', v },
];

// ─────────────────────────────────────────── divide 🪢 ───────────────────────────────────────────

describe('construct / divide — the fan from one ray (key 🪢)', () => {
  const L = '47';
  it('R1, the right construction: seven equal steps, the last mark joined, the parallels — seven parts of 47/7', () => {
    const s = run(DIVIDE_SPEC, fan([5, 5, 5, 5, 5, 5, 5], 7, 'join', 'between'));
    const byHand = fanByHand(L, Array(7).fill(5), 7, 'join');
    expect(s.stage).toBe('shown');
    expect(s.row.meets.map((m) => m.x)).toEqual(byHand);
    expect(s.row.parts).toHaveLength(7);
    for (const p of s.row.parts) expect(eq(p, over(L, 7))).toBe(true);
    expect(s.row).toMatchObject({ count: 7, equal: true, held: true, truth: 'between', right: true, beyond: [] });
    expect(knotsOf(DIVIDE_SPEC.rounds[0])).toEqual([6, 7]);
    expect(canNext(DIVIDE_SPEC, s)).toBe(true);
  });

  it('every wrong construction of the design is possible and answered by what the world measures', () => {
    // P6 joined: six parts of 47/6, a point beyond B at 329/6
    let s = run(DIVIDE_SPEC, fan(Array(7).fill(5), 6, 'join', 'after'));
    expect(s.row.parts).toHaveLength(6);
    for (const p of s.row.parts) expect(eq(p, over(L, 6))).toBe(true);
    expect(s.row.beyond).toEqual([7]);
    expect(eq(s.row.meets[6].x, fanByHand(L, Array(7).fill(5), 6, 'join')[6])).toBe(true);
    expect(s.row.meets[6].x).toBe('329/6');
    expect(s.row).toMatchObject({ equal: true, held: false, truth: 'after' });
    // the right angle of the set-square on (AB), opening 5: the perpendiculars — 4, 4, 4, 4, 4, 4 and 23 (gate B 2)
    s = run(DIVIDE_SPEC, fan(Array(7).fill(5), 7, 'perp', 'before'));
    expect(s.row.meets.map((m) => m.x)).toEqual(fanByHand(L, Array(7).fill(5), 7, 'perp'));
    expect(s.row.inside).toEqual(['4', '8', '12', '16', '20', '24']);
    expect(s.row.parts).toEqual(['4', '4', '4', '4', '4', '4', '23']);
    expect(s.row).toMatchObject({ count: 7, equal: false, held: false, truth: 'before', right: true, beyond: [] });
    // six steps: six parts of 47/6
    s = run(DIVIDE_SPEC, fan(Array(6).fill(5), 6, 'join', 'after'));
    expect(s.row.parts.every((p) => eq(p, over(L, 6)))).toBe(true);
    expect(s.row).toMatchObject({ count: 6, equal: true, held: false });
    // unequal steps 5 ×6 then 7: six parts of 235/37, then 329/37
    s = run(DIVIDE_SPEC, fan([5, 5, 5, 5, 5, 5, 7], 7, 'join', 'between'));
    expect(s.row.parts.slice(0, 6).every((p) => p === '235/37')).toBe(true);
    expect(s.row.parts[6]).toBe('329/37');
    expect(eq(s.row.parts[6], minus(L, times(6, '235/37')))).toBe(true);
    expect(s.row).toMatchObject({ equal: false, held: false, truth: 'between' });
  });

  it('the prediction about M1 is true of every construction: before, between or after the knots', () => {
    // the right angle on (AB): M1 is the foot of P1, at 4/5 of the opening — before the knot 6 for every opening 2 … 7,
    // between for 8 (6,4), after for 9 (7,2)
    for (let o = 2; o <= 9; o += 1) {
      const s = run(DIVIDE_SPEC, fan(Array(7).fill(o), 7, 'perp', 'before'));
      const x = times(o, '4/5');
      expect(eq(s.row.meets[0].x, x)).toBe(true);
      expect(s.row.truth).toBe(compare(x, 6) < 0 ? 'before' : compare(x, 7) > 0 ? 'after' : 'between');
    }
    // the edge on (P_jB): M1 at 47 × s1 / sj — before the knot 6 when P1 is joined… after 7 when the steps grow
    for (const [steps, j] of [
      [Array(7).fill(5), 7],
      [Array(6).fill(5), 6],
      [[9, 2, 2, 2, 2, 2, 2], 7],
    ]) {
      const x = over(times(47, steps[0]), sumsOf(steps)[j - 1]);
      const s = run(DIVIDE_SPEC, fan(steps, j, 'join', 'between'));
      expect(eq(s.row.meets[0].x, x)).toBe(true);
      expect(s.row.truth).toBe(compare(x, 6) < 0 ? 'before' : compare(x, 7) > 0 ? 'after' : 'between');
    }
    // a point exactly on knot 6 falls in the middle choice (closed): 47 × 6 / 47
    const s = run(DIVIDE_SPEC, fan([6, 9, 9, 9, 9, 5], 6, 'join', 'between'));
    expect(s.row.meets[0].x).toBe('6');
    expect(s.row.truth).toBe('between');
  });

  it('over every fan of equal steps (openings 2 … 9, 2 … 9 marks, any join, either line) the reducer is the hand construction', () => {
    for (let o = 2; o <= 9; o += 1)
      for (let m = 2; m <= 9; m += 1)
        for (let j = 1; j <= m; j += 1)
          for (const sq of ['join', 'perp']) {
            const steps = Array(m).fill(o);
            const r = divideMeasure(L, steps, j, sq);
            const hand = fanByHand(L, steps, j, sq);
            expect(r.meets.map((x) => x.x)).toEqual(hand);
            const inside = hand.filter((x) => compare(x, 0) > 0 && compare(x, L) < 0).sort((a, b) => compare(a, b));
            expect(r.inside).toEqual(inside);
            // the perpendiculars never cut [AB] into n equal parts that fill it: 47 is no multiple of 4/5 of an opening
            if (sq === 'perp' && j === m) expect(r.equal && r.count === m).toBe(false);
            const total = r.parts.reduce((acc, p) => plus(acc, p), read(0));
            expect(eq(total, L)).toBe(true); // the parts fill [AB]
          }
  });

  it('gestures: the opening stays in 2 … 9, nine marks at most, undo, the join and the set-square in order', () => {
    let s = initConstruct(DIVIDE_SPEC);
    expect(s).toMatchObject({ stage: 'steps', opening: 3 });
    s = run(DIVIDE_SPEC, Array(9).fill({ type: 'open', d: 1 }), s);
    expect(s.opening).toBe(9);
    s = run(DIVIDE_SPEC, Array(12).fill({ type: 'open', d: -1 }), s);
    expect(s.opening).toBe(2);
    s = run(DIVIDE_SPEC, [{ type: 'toJoin' }, { type: 'step' }, { type: 'toJoin' }], s);
    expect(s.stage).toBe('steps'); // one mark is not a fan
    s = run(DIVIDE_SPEC, Array(10).fill({ type: 'step' }), s);
    expect(s.steps).toHaveLength(9);
    expect(s.full).toBe(true);
    s = run(DIVIDE_SPEC, [{ type: 'undo' }, { type: 'predict', v: 'before' }, { type: 'square', on: 'join' }], s);
    expect(s).toMatchObject({ stage: 'steps', full: false });
    expect(s.steps).toHaveLength(8);
    s = run(DIVIDE_SPEC, [{ type: 'toJoin' }, { type: 'join', k: 12 }, { type: 'join', k: 0 }], s);
    expect(s).toMatchObject({ stage: 'join', join: null });
    s = run(
      DIVIDE_SPEC,
      [{ type: 'join', k: 8 }, { type: 'undo' }, { type: 'join', k: 3 }, { type: 'square', on: 'x' }],
      s,
    );
    expect(s).toMatchObject({ stage: 'square', join: 3 });
    s = run(
      DIVIDE_SPEC,
      [
        { type: 'square', on: 'perp' },
        { type: 'predict', v: 'stay' },
      ],
      s,
    );
    expect(s.stage).toBe('predict'); // not a choice of this round
  });

  it('a miss offers « ابدأ من جديد »; after the third the mirror builds the record in front of him, and the round may end', () => {
    let s = run(DIVIDE_SPEC, fan(Array(7).fill(5), 7, 'perp', 'before'));
    expect(canNext(DIVIDE_SPEC, s)).toBe(false);
    expect(constructReducer(DIVIDE_SPEC, s, { type: 'next' })).toBe(s);
    expect(s.misses).toBe(1);
    s = run(DIVIDE_SPEC, [{ type: 'again' }], s);
    expect(s).toMatchObject({ stage: 'steps', steps: [], row: null });
    s = run(
      DIVIDE_SPEC,
      [...fan(Array(6).fill(5), 6, 'join', 'after'), { type: 'again' }, ...fan(Array(7).fill(5), 6, 'join', 'after')],
      s,
    );
    expect(s.misses).toBe(MISSES_MAX);
    s = run(DIVIDE_SPEC, [{ type: 'again' }], s);
    expect(s.row).toMatchObject({ mirror: true, held: true, join: 7, square: 'join', steps: Array(7).fill(5) });
    expect(s.steps).toEqual(Array(7).fill(5)); // the sand draws the mirror's construction
    expect(s.rows).toHaveLength(4);
    expect(canNext(DIVIDE_SPEC, s)).toBe(true);
    s = run(DIVIDE_SPEC, [{ type: 'next' }], s);
    expect(s).toMatchObject({ i: 1, stage: 'reopen', opening: 5, misses: 0 });
  });

  it('R2 keeps the join and the set-square of R1: his R1 opening is refused, another one lays seven steps below — the points stay', () => {
    let s = run(DIVIDE_SPEC, [...fan(Array(7).fill(5), 7, 'join', 'between'), { type: 'next' }]);
    expect(s).toMatchObject({ i: 1, stage: 'reopen', opening: 5, join: 7, square: 'join' });
    s = run(DIVIDE_SPEC, [{ type: 'step' }], s);
    expect(s).toMatchObject({ stage: 'reopen', refused: true });
    s = run(DIVIDE_SPEC, [{ type: 'open', d: -1 }, { type: 'step' }], s);
    expect(s).toMatchObject({ stage: 'predict', steps: Array(7).fill(4), refused: false });
    expect(sumsOf(s.steps).at(-1)).toBe(28); // AP7 = 28
    s = run(DIVIDE_SPEC, [{ type: 'predict', v: 'stay' }], s);
    const before = fanByHand(L, Array(7).fill(5), 7, 'join');
    const after = fanByHand(L, Array(7).fill(4), 7, 'join', -1);
    expect(after).toEqual(before);
    expect(s.row).toMatchObject({ ray: 'down', stay: true, truth: 'stay', right: true, world: 'keep' });
    expect(canNext(DIVIDE_SPEC, s)).toBe(true);
    // a wrong prediction still ends the round (a round of the world)
    const t = run(
      DIVIDE_SPEC,
      [{ type: 'predict', v: 'move' }],
      run(
        DIVIDE_SPEC,
        [{ type: 'open', d: 1 }, { type: 'step' }],
        run(DIVIDE_SPEC, [...fan(Array(7).fill(5), 7, 'join', 'between'), { type: 'next' }]),
      ),
    );
    expect(t.row).toMatchObject({ right: false, stay: true });
    expect(canNext(DIVIDE_SPEC, t)).toBe(true);
  });

  it("R2's truth is computed from the kept construction: every other opening keeps the seven points (the parallels)", () => {
    for (let o = 2; o <= 9; o += 1) {
      if (o === 5) continue;
      let s = run(DIVIDE_SPEC, [...fan(Array(7).fill(5), 7, 'join', 'between'), { type: 'next' }]);
      s = run(
        DIVIDE_SPEC,
        [...Array(Math.abs(o - 5)).fill({ type: 'open', d: Math.sign(o - 5) }), { type: 'step' }],
        s,
      );
      s = run(DIVIDE_SPEC, [{ type: 'predict', v: 'move' }], s);
      expect(s.row.marks.at(-1)).toBe(7 * o);
      expect(s.row).toMatchObject({ stay: true, truth: 'stay', right: false, held: true });
      expect(s.row.inside).toEqual(Array.from({ length: 6 }, (_, k) => write(over(times(47, k + 1), 7))));
    }
  });

  it('R3, the apprentice: steps 3, 3, 3, 4 on [CD] = 26, P4 joined, the parallels — 6, 6, 6, 8', () => {
    let s = run(DIVIDE_SPEC, [
      ...fan(Array(7).fill(5), 7, 'join', 'between'),
      { type: 'next' },
      { type: 'open', d: -1 },
      { type: 'step' },
      { type: 'predict', v: 'stay' },
      { type: 'next' },
    ]);
    expect(s).toMatchObject({ i: 2, stage: 'predict', steps: [3, 3, 3, 4], join: 4, square: 'join' });
    s = run(DIVIDE_SPEC, [{ type: 'predict', v: 'no' }], s);
    const hand = fanByHand('26', [3, 3, 3, 4], 4, 'join');
    expect(s.row.inside).toEqual(hand.slice(0, 3));
    expect(s.row.parts).toEqual(['6', '6', '6', '8']);
    expect(s.row).toMatchObject({ truth: 'no', right: true, equal: false, held: false, world: 'given' });
    expect(write(over('26', 4))).toBe('6,5'); // the share would be 6,5
    s = run(DIVIDE_SPEC, [{ type: 'next' }], s);
    expect(s.done).toBe(true);
    const { rows } = constructResult(s);
    expect(rows.map((r) => r.id)).toEqual(['R1', 'R2', 'R3']);
  });
});

// ─────────────────────────────────────────── ratio ⚖️ ───────────────────────────────────────────

const marks = (a, b) => {
  // from the start (1 up, 1 up, line A)
  const out = [{ type: 'focus', line: 'A' }];
  for (let i = 1; i < a[0]; i += 1) out.push({ type: 'count', d: 1 });
  out.push({ type: 'side', side: a[1] }, { type: 'tab' });
  for (let i = 1; i < b[0]; i += 1) out.push({ type: 'count', d: 1 });
  out.push({ type: 'side', side: b[1] }, { type: 'join' });
  return out;
};
const toRound = (i) => ratioStartOf(i);
function ratioStartOf(i) {
  // the start of a later round, reached by the reducer itself
  let s = initConstruct(RATIO_SPEC);
  const right = [
    [{ type: 'plant' }],
    [...marks([5, 'up'], [4, 'down']), { type: 'predict', v: 'in' }],
    [{ type: 'predict', v: 'nearA' }],
    [...marks([9, 'up'], [5, 'up']), { type: 'predict', v: 'beyondB' }],
  ];
  for (let k = 0; k < i; k += 1) s = run(RATIO_SPEC, [...right[k], { type: 'next' }], s);
  return s;
}

describe('construct / ratio — two parallel graduated lines (key ⚖️)', () => {
  const L = '46';
  const hand = (a, b, unit = 3) =>
    twoLinesByHand(L, { count: a[0], side: a[1], unit: a[2] ?? unit }, { count: b[0], side: b[1], unit: b[2] ?? unit });

  it('R0, the stone at a knot: 25 is nearer A than the record says, 26 nearer B — no knot is the record (230/9)', () => {
    let s = initConstruct(RATIO_SPEC);
    expect(s).toMatchObject({ stage: 'guess', knot: 23 });
    s = run(RATIO_SPEC, [{ type: 'knot', d: 1 }, { type: 'knot', d: 1 }, { type: 'plant' }], s);
    expect(s.row).toMatchObject({ knot: 25, MA: '25', MB: '21', ratio: '25/21', near: 'A', held: false });
    expect(canNext(RATIO_SPEC, s)).toBe(true);
    s = run(RATIO_SPEC, [{ type: 'knot', d: 1 }, { type: 'knot', d: 1 }, { type: 'knot', d: 1 }, { type: 'plant' }]);
    expect(s.row).toMatchObject({ knot: 26, ratio: '13/10', near: 'B' });
    expect(recordX(RATIO_SPEC.rounds[0])).toBe('230/9');
    for (let k = 1; k < 46; k += 1) expect(eq(k, recordX(RATIO_SPEC.rounds[0]))).toBe(false);
    s = run(RATIO_SPEC, Array(60).fill({ type: 'knot', d: 1 }));
    expect(s.knot).toBe(45);
  });

  it("R1, his stone: 5 up and 4 down give the record; Reem's exchange and the same side are facts", () => {
    let s = toRound(1);
    expect(s).toMatchObject({ stage: 'marks', line: 'A' });
    s = run(RATIO_SPEC, [...marks([5, 'up'], [4, 'down']), { type: 'predict', v: 'in' }], s);
    expect(s.row.x).toBe(hand([5, 'up'], [4, 'down']));
    expect(s.row).toMatchObject({
      x: '230/9',
      MA: '230/9',
      MB: '184/9',
      ratio: '5/4',
      meet: 'in',
      held: true,
      right: true,
    });
    expect(eq(plus(s.row.MA, s.row.MB), L)).toBe(true);
    s = run(RATIO_SPEC, [...marks([4, 'up'], [5, 'down']), { type: 'predict', v: 'in' }], toRound(1));
    expect(s.row).toMatchObject({ x: '184/9', ratio: '4/5', meet: 'in', held: false, right: true });
    s = run(RATIO_SPEC, [...marks([5, 'up'], [4, 'up']), { type: 'predict', v: 'in' }], toRound(1));
    expect(s.row).toMatchObject({ x: '230', MA: '230', meet: 'beyondB', held: false, right: false });
    expect(s.row.x).toBe(hand([5, 'up'], [4, 'up']));
  });

  it('over every construction (1 … 9 marks, either side, on each line) the meet is the hand construction, and one of four', () => {
    const rec = recordX(RATIO_SPEC.rounds[1]);
    const helds = [];
    for (let p = 1; p <= 9; p += 1)
      for (let q = 1; q <= 9; q += 1)
        for (const sa of ['up', 'down'])
          for (const sb of ['up', 'down']) {
            const a = { count: p, unit: 3, side: sa };
            const b = { count: q, unit: 3, side: sb };
            const m = ratioMeasure(L, a, b);
            const x = twoLinesByHand(L, a, b);
            expect(m.x).toBe(x);
            const meet = x == null ? 'parallel' : compare(x, 0) < 0 ? 'beforeA' : compare(x, L) > 0 ? 'beyondB' : 'in';
            expect(m.meet).toBe(meet);
            if (x != null && eq(x, rec)) helds.push(`${p}${sa}${q}${sb}`);
          }
    // with at most 9 marks only 5 and 4, on opposite sides, give the record's M (no 10 and 8)
    expect(helds).toEqual(['5up4down', '5down4up']);
  });

  it('R2, the apprentice: 5 marks of 2 knots at A, 4 of 3 at B, opposite — 230/11, nearer A, not the record', () => {
    let s = toRound(2);
    expect(s).toMatchObject({ stage: 'predict', a: { count: 5, unit: 2 }, b: { count: 4, unit: 3 } });
    s = run(
      RATIO_SPEC,
      [
        { type: 'predict', v: 'in' },
        { type: 'predict', v: 'nearA' },
      ],
      s,
    );
    expect(s.row.x).toBe(hand([5, 'up', 2], [4, 'down', 3]));
    expect(s.row).toMatchObject({ x: '230/11', MB: '276/11', ratio: '5/6', truth: 'nearA', right: true, held: false });
    expect(compare('230/11', '230/9')).toBeLessThan(0);
    expect(canNext(RATIO_SPEC, s)).toBe(true);
  });

  it('R3, the post N (9/5, outside): opposite gives a point inside; the same side 103,5 beyond B; exchanged, before A', () => {
    let s = run(RATIO_SPEC, [...marks([9, 'up'], [5, 'down']), { type: 'predict', v: 'beyondB' }], toRound(3));
    expect(s.row).toMatchObject({ x: '207/7', meet: 'in', right: false, held: false, ratio: '9/5' });
    s = run(RATIO_SPEC, [{ type: 'again' }, ...marks([9, 'up'], [5, 'up']), { type: 'predict', v: 'beyondB' }], s);
    expect(s.row).toMatchObject({ x: '103,5', MA: '103,5', MB: '57,5', meet: 'beyondB', held: true, right: true });
    expect(s.row.x).toBe(hand([9, 'up'], [5, 'up']));
    s = run(RATIO_SPEC, [...marks([5, 'down'], [9, 'down']), { type: 'predict', v: 'beforeA' }], toRound(3));
    expect(s.row).toMatchObject({ meet: 'beforeA', ratio: '5/9', held: false });
  });

  it('R4, the jetty post J (2/9, outside): the same side before A at 92/7; opposite inside; exchanged 9/2 — never 4,5', () => {
    let s = run(RATIO_SPEC, [...marks([9, 'up'], [2, 'up']), { type: 'predict', v: 'beforeA' }], toRound(4));
    expect(s.row).toMatchObject({ meet: 'beyondB', ratio: '9/2', right: false, held: false });
    expect(s.row.x).toBe('414/7');
    s = run(RATIO_SPEC, [...marks([2, 'up'], [9, 'down']), { type: 'predict', v: 'in' }], toRound(4));
    expect(s.row).toMatchObject({ x: '92/11', meet: 'in', held: false });
    s = run(RATIO_SPEC, [...marks([2, 'down'], [9, 'down']), { type: 'predict', v: 'beforeA' }], toRound(4));
    expect(s.row).toMatchObject({ x: '-92/7', MA: '92/7', MB: '414/7', ratio: '2/9', meet: 'beforeA', held: true });
    expect(s.row.x).toBe(hand([2, 'down'], [9, 'down']));
    s = run(RATIO_SPEC, [{ type: 'next' }], s);
    expect(s.done).toBe(true);
    expect(constructResult(s).rows.map((r) => r.id)).toEqual(['R0', 'R1', 'R2', 'R3', 'R4']);
  });

  it("gestures, and the mirror after three misses: the record's marks laid in front of him", () => {
    let s = toRound(1);
    s = run(
      RATIO_SPEC,
      [...Array(12).fill({ type: 'count', d: 1 }), { type: 'tab' }, ...Array(3).fill({ type: 'count', d: -1 })],
      s,
    );
    expect(s.a.count).toBe(9);
    expect(s.b.count).toBe(1);
    expect(s.line).toBe('B');
    s = run(
      RATIO_SPEC,
      [
        { type: 'count', d: 1, line: 'A' },
        { type: 'side', side: 'sideways' },
      ],
      s,
    );
    expect(s.line).toBe('A');
    s = run(RATIO_SPEC, [{ type: 'join' }, { type: 'predict', v: 'nowhere' }], s);
    expect(s.stage).toBe('predict');
    s = run(RATIO_SPEC, [{ type: 'predict', v: 'parallel' }], s); // 9 up and 1 up
    expect(s.row).toMatchObject({ meet: 'beyondB', held: false });
    s = run(RATIO_SPEC, [{ type: 'again' }, { type: 'join' }, { type: 'predict', v: 'parallel' }], s);
    expect(s.row).toMatchObject({ meet: 'parallel', x: null, held: false, right: true });
    s = run(RATIO_SPEC, [{ type: 'again' }, ...marks([4, 'up'], [5, 'down']), { type: 'predict', v: 'in' }], s);
    expect(s.misses).toBe(3);
    s = run(RATIO_SPEC, [{ type: 'again' }], s);
    expect(s.row).toMatchObject({ mirror: true, held: true, x: recordX(RATIO_SPEC.rounds[1]) });
    expect(s.a).toMatchObject({ count: 5, side: 'up' });
    expect(s.b).toMatchObject({ count: 4, side: 'down' });
  });
});

// ─────────────────────────────────────────── fourth 📏 ───────────────────────────────────────────

const toFourth = (i) => {
  const right = [
    [{ type: 'draw' }],
    [{ type: 'joinTo', to: 'C' }, { type: 'predict', v: 'shorter' }, { type: 'pass' }, { type: 'read', seg: 'OF' }],
    [{ type: 'predict', v: 'longer' }],
    [{ type: 'joinTo', to: 'C' }, { type: 'predict', v: 'longer' }, { type: 'pass' }, { type: 'read', seg: 'OF' }],
  ];
  let s = initConstruct(FOURTH_SPEC);
  for (let k = 0; k < i; k += 1) s = run(FOURTH_SPEC, [...right[k], { type: 'next' }], s);
  return s;
};
const build = (join, v, seg) => [
  { type: 'joinTo', to: join },
  { type: 'predict', v },
  { type: 'pass' },
  { type: 'read', seg },
];
/** by hand: the parallel to (EJ) through K meets the ray [Oy) — O at the origin, the rays square */
const byHand = (a, b, c, join) => {
  const [J, K] = join === 'C' ? [a, b] : [b, a];
  // the line K + t(E − J) meets x = 0 at t = K / J; its height is t × OE
  return lenTimes(c, lenOver(K, J));
};

describe('construct / fourth — two rays and one parallel (key 📏)', () => {
  it('R0, the plan of the garden: knot 10 gives 15/13 against 6/5, knot 11 against 12/11; no knot gives its shape (10,4)', () => {
    const down = (n) => Array(n).fill({ type: 'knot', d: -1 });
    let s = run(FOURTH_SPEC, [...down(3), { type: 'draw' }]);
    expect(s.row).toMatchObject({ knot: 10, left: '15/13', right: '6/5', same: false, held: false });
    expect(canNext(FOURTH_SPEC, s)).toBe(true);
    s = run(FOURTH_SPEC, [...down(2), { type: 'draw' }]);
    expect(s.row.right).toBe('12/11');
    expect(lenWrite(recordOf({ a: '15', b: '13', c: '12' }))).toBe('10,4');
    for (let k = 1; k <= 24; k += 1) expect(eq(over(15, 13), over(12, k))).toBe(false);
    s = run(FOURTH_SPEC, Array(40).fill({ type: 'knot', d: 1 }));
    expect(s.knot).toBe(24);
  });

  it("R1, his plan (15, 13, 12): join C, the parallel through D — OF = 10,4, shorter than OE, the garden's shape", () => {
    let s = run(FOURTH_SPEC, build('C', 'shorter', 'OF'), toFourth(1));
    expect(lenEqual(s.row.OF, byHand('15', '13', '12', 'C'))).toBe(true);
    expect(s.row).toMatchObject({ x: '10,4', truth: 'shorter', right: true, held: true });
    s = run(FOURTH_SPEC, build('D', 'longer', 'OF'), toFourth(1));
    expect(lenEqual(s.row.x, byHand('15', '13', '12', 'D'))).toBe(true);
    expect(s.row).toMatchObject({ x: '180/13', truth: 'longer', right: true, held: false });
  });

  it('every wrong recipe is refuted on R1 and on R3; only (C, OF) builds the shape', () => {
    const table = { R1: { a: '15', b: '13', c: '12' }, R3: { a: '5', b: '11', c: '4' } };
    for (const [id, ro] of Object.entries(table)) {
      const record = recordOf(ro);
      expect(lenEqual(record, write(over(times(ro.b, ro.c), ro.a)))).toBe(true);
      for (const join of ['C', 'D'])
        for (const seg of ['OF', 'EF', 'DF', 'OD']) {
          const m = fourthMeasure(ro, join);
          const OF = byHand(ro.a, ro.b, ro.c, join);
          const want = {
            OF,
            EF: write(magnitude(minus(OF, ro.c))),
            DF: lenRoot(plus(times(ro.b, ro.b), times(OF, OF))),
            OD: ro.b,
          }[seg];
          expect(lenEqual(m[seg], want), `${id} ${join} ${seg}`).toBe(true);
          expect(lenEqual(m[seg], record), `${id} ${join} ${seg}`).toBe(join === 'C' && seg === 'OF');
        }
    }
    // the design's table
    const r1c = fourthMeasure(table.R1, 'C');
    expect(r1c.EF).toBe('1,6');
    expect(lenApprox(r1c.DF)).toBeCloseTo(16.65, 2);
    const r1d = fourthMeasure(table.R1, 'D');
    expect(r1d.EF).toBe('24/13');
    expect(lenApprox(r1d.DF)).toBeCloseTo(18.99, 2);
    const r3c = fourthMeasure(table.R3, 'C');
    expect(r3c.OF).toBe('8,8');
    expect(r3c.EF).toBe('4,8');
    expect(lenApprox(r3c.DF)).toBeCloseTo(14.09, 2);
    const r3d = fourthMeasure(table.R3, 'D');
    expect(r3d.OF).toBe('20/11');
    expect(r3d.EF).toBe('24/11');
    expect(lenApprox(r3d.DF)).toBeCloseTo(11.15, 2);
  });

  it('R2, the apprentice joins D: he predicts, the world passes the set-square and reads OF = 180/13 — not the shape', () => {
    let s = toFourth(2);
    expect(s).toMatchObject({ stage: 'predict', join: 'D' });
    s = run(FOURTH_SPEC, [{ type: 'pass' }, { type: 'predict', v: 'longer' }], s);
    expect(s.row).toMatchObject({ read: 'OF', x: '180/13', right: true, held: false, world: 'given' });
    expect(canNext(FOURTH_SPEC, s)).toBe(true);
  });

  it('R3 (5, 11, 4): a plan larger than its model — OF = 8,8, longer than OE; joining D gives 20/11', () => {
    let s = run(FOURTH_SPEC, build('C', 'longer', 'OF'), toFourth(3));
    expect(s.row).toMatchObject({ x: '8,8', truth: 'longer', held: true });
    s = run(FOURTH_SPEC, build('D', 'longer', 'OF'), toFourth(3));
    expect(s.row).toMatchObject({ x: '20/11', truth: 'shorter', right: false, held: false });
  });

  it('R4, a side no knot gives: the hypotenuse of 4 and 5 is √41 (between 6 and 7); OF = 6/7 √41, between 5 and 6', () => {
    let s = toFourth(4);
    expect(s.stage).toBe('hyp');
    s = run(FOURTH_SPEC, [{ type: 'joinTo', to: 'C' }], s);
    expect(s.stage).toBe('hyp');
    s = run(FOURTH_SPEC, [{ type: 'hyp' }, ...build('C', 'shorter', 'OF')], s);
    const c = lenRoot(plus(times(4, 4), times(5, 5)));
    expect(c).toBe('√41');
    expect(knotBelow(c)).toBe(6);
    expect(lenEqual(s.row.x, byHand('7', '6', c, 'C'))).toBe(true);
    expect(s.row).toMatchObject({ c: '√41', x: '6/7√41', truth: 'shorter', held: true });
    expect(knotBelow(s.row.x)).toBe(5);
    const d = fourthMeasure(FOURTH_SPEC.rounds[4].ropes, 'D');
    expect(d.OF).toBe('7/6√41');
    expect(d.EF).toBe('1/6√41');
    s = run(FOURTH_SPEC, [{ type: 'next' }], s);
    expect(s.done).toBe(true);
  });

  it('OF is never OE (a ≠ b): the prediction always has one true answer; the mirror after three misses', () => {
    for (let a = 2; a <= 12; a += 1)
      for (let b = 2; b <= 12; b += 1)
        if (a !== b)
          for (const join of ['C', 'D']) {
            const m = fourthMeasure({ a, b, c: 11 }, join);
            expect(lenEqual(m.OF, 11)).toBe(false);
          }
    let s = toFourth(1);
    s = run(
      FOURTH_SPEC,
      [
        ...build('D', 'longer', 'OF'),
        { type: 'again' },
        ...build('C', 'shorter', 'EF'),
        { type: 'again' },
        ...build('C', 'shorter', 'OD'),
      ],
      s,
    );
    expect(s.misses).toBe(3);
    s = run(FOURTH_SPEC, [{ type: 'again' }], s);
    expect(s.row).toMatchObject({ mirror: true, join: 'C', read: 'OF', x: '10,4', held: true });
    expect(s).toMatchObject({ join: 'C', read: 'OF' });
  });
});

// ─────────────────────────────────────────── the figure of a case ───────────────────────────────────────────

describe('constructFigure — a case drawn by GeoFigure', () => {
  const rowsOf = (spec, actions) => run(spec, actions).rows;
  const cases = [
    ...rowsOf(DIVIDE_SPEC, fan(Array(7).fill(5), 6, 'join', 'after')),
    ...rowsOf(DIVIDE_SPEC, fan([2, 9, 9, 9, 9, 9, 9, 9, 9], 1, 'join', 'after')), // points far beyond the frame
    ...rowsOf(DIVIDE_SPEC, fan(Array(7).fill(5), 7, 'perp', 'before')),
    ...rowsOf(RATIO_SPEC, [{ type: 'plant' }]),
    ...run(RATIO_SPEC, [...marks([5, 'up'], [4, 'up']), { type: 'predict', v: 'in' }], toRound(1)).rows,
    ...run(RATIO_SPEC, [...marks([5, 'up'], [5, 'up']), { type: 'predict', v: 'parallel' }], toRound(1)).rows,
    ...rowsOf(FOURTH_SPEC, [{ type: 'draw' }]),
    ...run(FOURTH_SPEC, build('D', 'longer', 'DF'), toFourth(1)).rows,
    ...run(FOURTH_SPEC, [{ type: 'hyp' }, ...build('C', 'shorter', 'OF')], toFourth(4)).rows,
  ].map((r) => ({ kind: 'construct', ...r }));

  it('every case is a valid GeoFigure spec; a length is written only when it is whole or decimal; a thumbnail has no letter', () => {
    expect(cases.length).toBeGreaterThan(8);
    for (const c of cases) {
      const fig = constructFigure(c);
      expect(validateGeoFigure(fig), `${c.mode} ${c.round}`).toEqual([]);
      for (const sg of fig.segments ?? []) if (sg.label) expect(sg.label).not.toMatch(/[/√]/);
      const small = constructFigure(c, { small: true });
      expect(small.hidden.sort()).toEqual(Object.keys(small.points).sort());
      // asked, not answered (the mirror before his answer, gate N14): no point of (AB) is drawn nor named
      const open = constructFigure(c, { open: true });
      expect(validateGeoFigure(open), `${c.mode} ${c.round} open`).toEqual([]);
      if (c.mode === 'divide')
        for (const [name, [, y]] of Object.entries(open.points)) {
          if (name.startsWith('M')) expect(open.hidden).toContain(name);
          if (name.startsWith('M') && c.square === 'join') expect(Math.abs(y)).toBeGreaterThan(0);
        }
      if (c.mode === 'ratio' && !c.guess) expect(open.points[c.name]).toBeUndefined();
    }
    expect(() => constructFigure({ mode: 'nope' })).toThrow();
  });
});

describe('the frame refuses what it cannot play', () => {
  it('no mode, no round, a keep before its round', () => {
    expect(() => initConstruct({ kind: 'construct', mode: 'x', rounds: [{}] })).toThrow();
    expect(() => initConstruct({ kind: 'construct', mode: 'divide', rounds: [] })).toThrow();
    expect(() => initConstruct({ ...DIVIDE_SPEC, rounds: [DIVIDE_SPEC.rounds[1]] })).toThrow();
  });
});
