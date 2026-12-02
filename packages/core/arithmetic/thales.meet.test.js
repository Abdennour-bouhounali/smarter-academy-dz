import { describe, it, expect } from 'vitest';
import { fracText, frac, toNumber } from './linear.js';
import { converse, meet, meetDistance2, carry } from './thales.js';

const T = (p) => fracText(p);
const dist = (I, cos) => Math.sqrt(toNumber(meetDistance2(I, cos)));

/** The design's computed numbers (docs/reports/UNIT9_L2_AKSIYA_TALIS_DESIGN.md § 5, its script's output verbatim). */
describe('thales.meet — where (BC) and (B′C′) cross, exact (aksiya-talis, E8)', () => {
  it('the yard X1 (the apprentice): I = −27 u + 73,5 v, about 61 m from the well; his D′ at 54: parallel', () => {
    const I = meet({ b: 22, bp: 36, c: 33, cp: 42 });
    expect([T(I.x), T(I.y)]).toEqual(['-27', '147/2']);
    expect(dist(I, '3/5')).toBeCloseTo(61.2, 1);
    expect(meet({ b: 22, bp: 36, c: 33, cp: 54 })).toBeNull();
  });
  it('X2: −338 u + 540 v, 432 m; X5 (OA 46, OB 41, OC = OD = 3): −349,6 u + 352,6 v, 314 m', () => {
    const X2 = meet({ b: 22, bp: 13, c: 33, cp: 20 });
    expect([T(X2.x), T(X2.y)]).toEqual(['-338', '540']);
    expect(Math.round(dist(X2, '3/5'))).toBe(432);
    const X5 = meet({ b: 46, bp: 3, c: 41, cp: 3 });
    expect([T(X5.x), T(X5.y)]).toEqual(['-1748/5', '1763/5']);
    expect(Math.round(dist(X5, '3/5'))).toBe(314);
  });
  it('the butterfly attack (−18, −31) meets 372 m away; X4 (−14, −21) and the attack 30, 45 are parallel', () => {
    const I = meet({ b: 22, bp: -18, c: 33, cp: -31 });
    expect([T(I.x), T(I.y)]).toEqual(['-288', '465']);
    expect(dist(I, '3/5')).toBeCloseTo(372.1, 1);
    expect(meet({ b: 22, bp: -14, c: 33, cp: -21 })).toBeNull();
    expect(meet({ b: 22, bp: 30, c: 33, cp: 45 })).toBeNull();
  });
  it('the point lies on both lines, and null is exactly the converse’s « parallel » (signed), over a grid', () => {
    const on = (P, b, c) => toNumber(P.x) / b + toNumber(P.y) / c;
    for (const [b, c] of [
      [22, 33],
      [45, 42],
      [55, 88],
    ])
      for (let bp = -30; bp <= 60; bp += 3)
        for (let cp = -30; cp <= 60; cp += 7) {
          if (bp === 0 || cp === 0) continue;
          const I = meet({ b, bp, c, cp });
          const same = bp === b && cp === c;
          expect(I === null, `${b} ${bp} ${c} ${cp}`).toBe(converse({ b, bp, c, cp }).parallel || same);
          if (I) {
            expect(on(I, b, c)).toBeCloseTo(1, 9);
            expect(on(I, bp, cp)).toBeCloseTo(1, 9);
          }
        }
  });
  it('refuses a stake on the vertex', () => {
    expect(() => meet({ b: 22, bp: 0, c: 33, cp: 4 })).toThrow();
  });
  it('the distance: the square is exact (x² + y² + 2xy·cos)', () => {
    expect(T(meetDistance2({ x: frac(3), y: frac(4) }, 0))).toBe('25');
    // 27² + 73,5² − 2 × 27 × 73,5 × 0,6 = 729 + 5402,25 − 2381,4 = 3749,85
    expect(T(meetDistance2({ x: frac(-27), y: frac(147, 2) }, '3/5'))).toBe('74997/20');
  });
});

describe('thales.carry — the rope laid square at the first stake and carried to the second (the one verdict)', () => {
  it('stage 1, canal 1 (A; B 55, M 30; C 88): 48 on, 47 short, 19 short, 63 over, 48 behind A short', () => {
    const f = (cp) => carry({ b: 55, bp: 30, c: 88, cp }).fact;
    expect([48, 47, 19, 63, -48].map(f)).toEqual(['on', 'short', 'short', 'over', 'short']);
    // the gaps, in metres: 24 at M; the distance from A to the bank is 24 / (1 − 30/55) = 52,8
    const r = carry({ b: 55, bp: 30, c: 88, cp: 47 });
    expect(toNumber(r.first) * 52.8).toBeCloseTo(24, 9);
    expect(toNumber(r.second) * 52.8).toBeCloseTo(24.6, 9);
  });
  it('canal 2, the reference canal 1 (M 30, N 48; P −15): −24 on, 24 over, −9 over, −25 short', () => {
    const f = (cp) => carry({ b: 30, bp: -15, c: 48, cp }).fact;
    expect([-24, 24, -9, -25].map(f)).toEqual(['on', 'over', 'over', 'short']);
  });
  it('the sheet H (OA 45, OB 42): R3a on, R3b over, R4 D1 on and D2 short (C6); the attacks on and over', () => {
    expect(carry({ b: 45, bp: -21, c: 42, cp: '-19,6' }).fact).toBe('on');
    expect(carry({ b: 45, bp: -21, c: 42, cp: '19,6' }).fact).toBe('over');
    expect(carry({ b: 45, bp: '40,5', c: 42, cp: '37,8' }).fact).toBe('on');
    expect(carry({ b: 45, bp: '40,5', c: 42, cp: '10,8' }).fact).toBe('short');
    expect(carry({ b: 40, bp: 26, c: 36, cp: '23,4' }).fact).toBe('on');
    expect(carry({ b: 40, bp: -34, c: 36, cp: '30,6' }).fact).toBe('over');
  });
  it('the yard’s apprentice (42) is over; the mission’s (CF) is over, (CE) over, (CD) on', () => {
    expect(carry({ b: 22, bp: 36, c: 33, cp: 42 }).fact).toBe('over');
    expect(carry({ b: 65, bp: -35, c: 91, cp: -49 }).fact).toBe('on');
    expect(carry({ b: 65, bp: -35, c: 91, cp: 49 }).fact).toBe('over');
    expect(carry({ b: 65, bp: -35, c: 91, cp: -41 }).fact).toBe('over');
  });
  it('« on » is exactly the converse’s parallel, over a grid of signed stakes', () => {
    for (const [b, c] of [
      [22, 33],
      [45, 42],
    ])
      for (let bp = -40; bp <= 60; bp += 2)
        for (let cp = -40; cp <= 60; cp += 3) {
          if (bp === 0 || cp === 0) continue;
          expect(carry({ b, bp, c, cp }).fact === 'on').toBe(converse({ b, bp, c, cp }).parallel);
        }
  });
});
