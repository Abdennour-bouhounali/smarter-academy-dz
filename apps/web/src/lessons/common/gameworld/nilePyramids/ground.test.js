/**
 * THE SHARED CONTRACT of lessons 2 and 3, its pure part (`logic.js` « a stage on the story's ground », `gestures.js`
 * signed slides, `Game.js › resolveSpec`): the judges on the designs' own numbers (`test/grounds.js`).
 */
import { describe, expect, it } from 'vitest';
import {
  GROUND_AREAS,
  STAGE_IDS,
  alongPoint,
  betweenKnot,
  carryFact,
  exactUV,
  fractionPoint,
  groundXZ,
  judgeTry,
  judgedDone,
  lineLength,
  lotsFact,
  topRate,
  write,
} from './logic';
import { groundFit } from './test/groundFit';
import { slide, slideTap, slideStep, knotsOf, tied } from './gestures';
import { holds } from './orders';
import { groundStage, isPlanting, resolveSpec, segEnds } from './Game';
import { L2_FIELD, L2_PLATEAU, L3_FIELD, L3_PLATEAU } from './test/grounds';

const pts = (g) => Object.fromEntries(Object.entries(g.points).map(([k, p]) => [k, exactUV(p)]));
const stepOf = (g, id) => g.steps.find((s) => s.id === id);
const W = (q) => [write(q.u), write(q.v)];

describe('a stage on the story’s ground — its places', () => {
  it('every dock has a free area; no two meet; every fixture stands inside its own, slides’ reach included', () => {
    expect(Object.keys(GROUND_AREAS)).toEqual([...STAGE_IDS]);
    const box = (id) => {
      const a = GROUND_AREAS[id];
      return { x: [a.x + a.v[0], a.x + a.v[1]], z: [a.z - a.u[1], a.z - a.u[0]] };
    };
    for (let i = 0; i < 5; i += 1)
      for (let j = i + 1; j < 5; j += 1) {
        const [p, q] = [box(STAGE_IDS[i]), box(STAGE_IDS[j])];
        const meet = p.x[0] < q.x[1] && q.x[0] < p.x[1] && p.z[0] < q.z[1] && q.z[0] < p.z[1];
        expect(meet, `${STAGE_IDS[i]} / ${STAGE_IDS[j]}`).toBe(false);
      }
    // on land (x > 0), away from the pyramids that stay (the workshop's base from z −175,5, the Great Pyramid's x 185)
    expect(box('field').x[0]).toBeGreaterThan(0);
    expect(box('workshop').z[0]).toBeGreaterThan(-175.5);
    expect(box('plateau').x[1]).toBeLessThan(185);
    expect(groundFit('field', L2_FIELD)).toEqual([]);
    expect(groundFit('plateau', L2_PLATEAU)).toEqual([]);
    expect(groundFit('field', L3_FIELD)).toEqual([]);
    expect(groundFit('plateau', L3_PLATEAU)).toEqual([]);
    // a slide whose reach behind its vertex runs into the river is named
    const far = { ...L2_FIELD, steps: [{ ...stepOf(L2_FIELD, 'N'), back: '200' }] };
    expect(groundFit('field', far)).toEqual(['N:back']);
  });

  it('u runs downstream (−z), v inland (+x), from the dock’s anchor', () => {
    const a = GROUND_AREAS.field;
    expect(groundXZ('field', ['55', '0'])).toEqual({ x: a.x, y: 0, z: a.z - 55 });
    expect(groundXZ('field', ['0', '-15,5'])).toEqual({ x: a.x - 15.5, y: 0, z: a.z });
  });

  it('a line of a planting slide has its exact length; a point at a signed knot is exact; a stone at a fraction', () => {
    const P = pts(L2_FIELD);
    expect(write(lineLength(P.A, P.C))).toBe('88');
    expect(W(alongPoint(P.A, P.C, 48))).toEqual(['16,896', '44,928']);
    expect(W(alongPoint(P.A, P.C, -24))).toEqual(['-8,448', '-22,464']);
    expect(lineLength(P.A, { u: exactUV(['1', '1']).u, v: exactUV(['1', '1']).v })).toBe(null); // √2
    const L = pts(L3_FIELD);
    expect(W(fractionPoint(L.A, L.B, '3/7'))).toEqual(['141/7', '-20']);
  });

  it('a segment’s name finds its two points', () => {
    expect(segEnds(['A', 'B', 'P1'], 'AB')).toEqual(['A', 'B']);
    expect(segEnds(['A', 'B', 'P1'], 'P1B')).toEqual(['P1', 'B']);
    expect(segEnds(['A', 'B'], 'AC')).toBe(null);
  });
});

describe('the judges — ONE vocabulary, under · on · over, exact', () => {
  it('lots: seven of his lot against 47 (lesson 3: 6 → under, 7 → over; 47/7 is no knot)', () => {
    expect(lotsFact(7, 6, '47')).toBe('under');
    expect(lotsFact(7, 7, '47')).toBe('over');
    expect(lotsFact(7, 5, '35')).toBe('on');
    const s = stepOf(L3_FIELD, 'lot');
    expect(judgeTry(s, pts(L3_FIELD), 6)).toMatchObject({ fact: 'under', side: false });
  });

  it('the carried rope, lesson 2’s canal 1 from M to the bank (BC): 48 on, 47 and 19 under, 63 over, 48 behind A under', () => {
    const s = stepOf(L2_FIELD, 'N');
    const P = pts(L2_FIELD);
    const f = (k) => judgeTry(s, P, k);
    expect(f(48)).toMatchObject({ fact: 'on', side: false });
    expect(f(47).fact).toBe('under');
    expect(f(19).fact).toBe('under');
    expect(f(63).fact).toBe('over');
    // the side he walked is half of the answer: logged, never said by the world
    expect(f(-48)).toMatchObject({ fact: 'under', side: true });
    expect(W(f(48).at)).toEqual(['16,896', '44,928']);
  });

  it('canal 2 from P to canal 1 (MN): 24 behind A on; 24 towards C over (the side); 25 behind under; 9 behind over', () => {
    const P = pts(L2_FIELD);
    P.N = alongPoint(P.A, P.C, 48);
    const s = stepOf(L2_FIELD, 'Q');
    expect(judgeTry(s, P, -24)).toMatchObject({ fact: 'on', side: false });
    expect(judgeTry(s, P, 24)).toMatchObject({ fact: 'over', side: true });
    expect(judgeTry(s, P, -25).fact).toBe('under');
    expect(judgeTry(s, P, -9).fact).toBe('over');
  });

  it('the mission’s roads (lesson 2): (CD) on, (CF) over by a little, (CE) over; a point across the line is over', () => {
    const P = pts(L2_PLATEAU);
    expect(carryFact(P.C, P.D, P.A, P.B)).toBe('on');
    expect(carryFact(P.C, P.F, P.A, P.B)).toBe('over');
    expect(carryFact(P.C, P.E, P.A, P.B)).toBe('over');
    expect(carryFact(P.C, exactUV(['200', '0']), P.A, P.B)).toBe('over');
    expect(() => carryFact(P.A, P.D, P.A, P.B)).toThrow(/starts on its own line/);
  });

  it('a judged try on a line with no rational length is refused for a carried rope', () => {
    const s = { ...stepOf(L2_FIELD, 'N'), toward: 'X' };
    const P = { ...pts(L2_FIELD), X: exactUV(['1', '1']) };
    expect(() => judgeTry(s, P, 3)).toThrow(/no exact length/);
  });

  it('when a judged step is done: on; or after n tries whatever the facts (`until`)', () => {
    const on = { until: 'on' };
    expect(judgedDone(on, [{ fact: 'under' }, { fact: 'over' }])).toBe(false);
    expect(judgedDone({}, [{ fact: 'under' }, { fact: 'on' }])).toBe(true);
    const two = stepOf(L3_FIELD, 'lot');
    expect(judgedDone(two, [{ fact: 'under' }])).toBe(false);
    expect(judgedDone(two, [{ fact: 'under' }, { fact: 'over' }])).toBe(true);
    expect(holds('on')).toBe(true);
    expect(holds('under') || holds('over')).toBe(false);
  });

  it('between: BC = √765 stands between the knots 27 and 28; a whole length is not between', () => {
    const P = pts(L3_PLATEAU);
    expect(betweenKnot(P.B, P.C)).toEqual({ m: 27, exact: false });
    expect(betweenKnot(P.A, P.C)).toEqual({ m: 27, exact: true });
  });
});

describe('the signed slide (`back`) — the side he slides to', () => {
  const rope = (min) => slide({ id: 'N', from: { x: 0, z: 0 }, dir: { x: 1, z: 0 }, max: 88, min, top: topRate(88) });
  it('without `back` it stops at its stake, as lesson 1’s always did', () => {
    expect(knotsOf(slideTap(rope(0), -1))).toBe(0);
    expect(knotsOf(slideTap(rope(undefined), -1))).toBe(0);
  });
  it('with `back` it goes past the vertex, its knot SIGNED, never « −0 »', () => {
    let s = rope(-50);
    s = slideTap(slideTap(s, -1), -1);
    expect(knotsOf(s)).toBe(-2);
    for (let i = 0; i < 300; i += 1) s = slideStep(s, -1, 1 / 30);
    expect(s.pos).toBe(-50);
    expect(Object.is(knotsOf({ pos: -0.2 }), -0)).toBe(false);
    expect(tied(s)).toBe(false); // a planting slide has no stake: it never ties
  });
});

describe('the ground’s steps and the build primitive', () => {
  it('a ground’s steps become the stage’s: forge at the table (when the lesson has it), mission at its point', () => {
    const st = groundStage('field', L2_FIELD, { 'al-aksiya': {} });
    expect(st.ground).toBe(true);
    expect(st.steps.map((s) => s.id)).toEqual(['AM', 'N', 'AP', 'Q', 'forge:al-aksiya']);
    expect(st.steps.at(-1)).toMatchObject({ kind: 'forge', at: 'table' });
    expect(st.longest).toBe('138');
    expect(isPlanting(st.steps[1])).toBe(true);
    expect(isPlanting(st.steps[0])).toBe(false);
    expect(groundStage('field', L2_FIELD, {}).steps.at(-1).id).toBe('Q'); // no forge of that key: no step
    expect(groundStage('plateau', L3_PLATEAU).steps.at(-1)).toMatchObject({ id: 'mission', at: 'C' });
    expect(isPlanting(groundStage('plateau', L3_PLATEAU).steps[2])).toBe(false); // `between` stretches, never plants
    expect(() => groundStage('field', { steps: [{ kind: 'order' }] })).toThrow(/slide, forge or mission/);
    expect(() =>
      groundStage('field', {
        steps: [
          { kind: 'slide', id: 'x' },
          { kind: 'slide', id: 'x' },
        ],
      }),
    ).toThrow(/share an id/);
  });

  it('marks at an exact fraction (lesson 3’s six stones at 47k/7), segments, a rope, a carried rope with its fact', () => {
    const P = pts(L3_FIELD);
    const marks = [1, 2, 3, 4, 5, 6].map((k) => ({ name: `S${k}`, on: ['A', 'B'], at: `${k}/7` }));
    const r = resolveSpec(P, { marks, segments: [{ from: 'A', to: 'S3', kind: 'canal' }], shot: 'S6' });
    expect(r.marks.map((m) => write(m.at.u))).toEqual(['47/7', '94/7', '141/7', '188/7', '235/7', '282/7']);
    expect(r.segments[0].b.u).toBeCloseTo(141 / 7, 9);
    expect(r.shot.u).toBeCloseTo(282 / 7, 9);
    const Q = pts(L2_PLATEAU);
    const m = resolveSpec(Q, {
      segments: [{ from: 'C', to: 'F', kind: 'road' }],
      ropes: [
        { kind: 'carry', from: 'C', ref: ['A', 'B'], to: 'F' },
        { from: 'O', to: 'A', reads: '65' },
      ],
    });
    expect(m.ropes[0].fact).toBe('over');
    // the drawing: the rope at F laid as long as at C — its end past the line by a little (5,66 m: the design's)
    const sh = m.ropes[0].shape;
    expect(Math.hypot(sh.end.u - sh.s.u, sh.end.v - sh.s.v)).toBeCloseTo(sh.d1, 9);
    expect(Math.hypot(sh.end.u - sh.footS.u, sh.end.v - sh.footS.v)).toBeCloseTo(5.66, 2);
    expect(m.ropes[1]).toMatchObject({ kind: 'rope', reads: '65' });
    // his lots, n pieces end to end
    const lots = resolveSpec(P, { ropes: [{ kind: 'lots', from: 'A', toward: 'B', knot: 6, n: 7 }] }).ropes[0];
    expect(lots.pieces).toHaveLength(7);
    expect(lots.pieces.at(-1)[1].u).toBeCloseTo(42, 9);
    expect(() => resolveSpec(P, { segments: [{ from: 'A', to: 'Z' }] })).toThrow(/no point « Z »/);
  });
});
