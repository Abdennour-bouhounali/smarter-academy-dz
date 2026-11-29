import { describe, it, expect } from 'vitest';
import { M1, M2, M3, M4, compare, equal, read, write } from './numbers';

/** The design's table (§4.1, §4.2), typed ONCE here: the module must compute each of them. */
const same = (x, shown) => expect(equal(x, read(shown)), `${write(x)} ≠ ${shown}`).toBe(true);
const under = (x, y) => compare(x, read(y)) < 0;

describe('the numbers of the four missions, re-computed from the design (§4)', () => {
  it('mission 1 — 16,5 m of street, 2,5 m up the wall, the 10:00 stick 1,6 / 1,2', () => {
    same(M1.slope10, '4/3');
    same(M1.LS, '22');
    same(M1.KS, '24,5');
    same(M1.balcony, '23,2');
    same(M1.wrong.LS17, '13,2');
    same(M1.wrong.KS17, '15,7');
    same(M1.wrong.LSflip, '12,375');
    same(M1.wrong.KSflip, '14,875');
    same(M1.wrong.slant, '19');
    same(M1.wrong.KSnoWall, '22');
    // the ray of the right summit meets the wall at 2,5; the summit without the wall lands at the wall's foot
    expect(M1.ray(M1.KS)).toMatchObject({ on: 'wall' });
    same(M1.ray(M1.KS).y, '2,5');
    expect(M1.ray(M1.LS)).toMatchObject({ on: 'street' });
    same(M1.ray(M1.LS).x, '16,5');
    // the inverted ratio's 16 lands 12 m from K, on the street; the 17:00 ray from the summit meets the wall at 12,1
    expect(M1.ray(M1.wrong.KSflip).on).toBe('street');
    same(M1.ray(M1.KS, M1.slope17).y, '11,3');
    // the heights under the balcony are refuted by the stairs, those above by the drawing
    expect([M1.wrong.KS17, M1.wrong.KSflip, M1.wrong.slant].every((x) => under(x, '23,2'))).toBe(true);
    // the wall forgotten (22) is under the balcony too, and its ray ends at the wall's foot
    expect(under(M1.wrong.KSnoWall, '23,2')).toBe(true);
  });
  it('mission 2 — k = 3/7, x = 8, the width 6,4, three pieces of 4 m', () => {
    same(M2.k, '3/7');
    same(M2.left, '32,4');
    same(M2.right, '75,6');
    same(M2.x, '8');
    same(M2.SM, '14');
    same(M2.SK, '11,2');
    same(M2.HK, '6,4');
    same(M2.pipe, '9');
    same(M2.share, '2,25');
    expect(M2.pieces).toBe(3);
    same(M2.wrong.xPiece, '14');
    same(M2.wrong.xFlip, '-24/7');
    same(M2.wrong.added, '11,4');
    // exact points: cos = 0,8
    expect(M2.points).toEqual({
      S: [0, -4.8],
      H: [0, 0],
      K: [0, 6.4],
      E: [3.6, 0],
      F: [9, 0],
      M: [8.4, 6.4],
      N: [21, 6.4],
    });
    expect(M2.along).toEqual([0.6, 0.8]);
  });
  it('mission 3 — the cover 38 / 20, the mould 30: h = 9,5, V = 2137,5π ≈ 6715', () => {
    same(M3.r, '15');
    same(M3.h, '9,5');
    same(M3.SI, '28,5');
    same(M3.k, '3/4');
    same(M3.V, '2137,5');
    expect(M3.Vround).toBe(6715);
    same(M3.cover, '15200/3');
    expect(M3.coverRound).toBe(15917);
    same(M3.wrong.V314, '6711,75');
    expect(M3.wrong.V314round).toBe(6712);
    same(M3.wrong.VD, '8550');
    expect(M3.wrong.VDround).toBe(26861);
    same(M3.wrong.Vflat, '142,5');
    same(M3.wrong.Vthird, '712,5');
    same(M3.wrong.hFlip, '28,5');
    same(M3.wrong.coverCyl, '15200');
    // the second route gives the same h: AN / AO = NM / OS
    expect(equal(read('5/20'), read(`${write(M3.h).replace(',', '.')}/38`))).toBe(true);
    // the integer tries: 9 leaves a gap, 10 pierces; no whole height touches
    expect(M3.fit(9)).toBe('gap');
    expect(M3.fit(10)).toBe('pierce');
    expect(M3.fit('9,5')).toBe('touch');
    expect(Array.from({ length: 38 }, (_, i) => M3.fit(i + 1)).includes('touch')).toBe(false);
  });
  it('mission 4 — 5/7 twice, CD 84, AB 60, OI 56, OJ 40, IJ 96, 3640 ≠ 3400', () => {
    same(M4.k, '5/7');
    same(M4.leg, '120');
    same(M4.CD, '84');
    same(M4.AB, '60');
    same(M4.OI, '56');
    same(M4.OJ, '40');
    same(M4.IJ, '96');
    same(M4.p1, '3640');
    same(M4.p2, '3400');
    same(M4.copy.sq, '6664');
    same(M4.copy.OI, '81,6');
    same(M4.copy.OJ, '58,3');
    same(M4.copy.IJ, '139,9');
    same(M4.wrong.ABflip, '117,6');
    same(M4.wrong.OIminus, '28');
    same(M4.wrong.OIplus, '112');
    same(M4.wrong.OJflip, '78,4');
    expect(M4.points).toEqual({
      I: [0, 0],
      O: [0, 56],
      D: [42, 0],
      C: [-42, 0],
      A: [-30, 96],
      B: [30, 96],
      J: [0, 96],
    });
    const m = M4.moved();
    expect(m.IC2).toBeCloseTo(Math.sqrt(68 * 68 - 56 * 56), 9);
    expect(m.C2[0]).toBeCloseTo(-38.57, 2);
    expect(m.B2[0]).toBeCloseTo(29.5, 1);
    expect(m.B2[1]).toBeCloseTo(98.82, 2);
    // the table stays in Rim's range; the classmate's 139,9 is above the whole leg
    expect(!under(M4.IJ, '94') && under(M4.IJ, '98')).toBe(true);
    expect(under(M4.leg, write(M4.copy.IJ))).toBe(true);
  });
  it('four missions, four triangles: 4/3, 3/7, 3/4, 5/7', () => {
    [M1.slope10, M2.k, M3.k, M4.k].forEach((k, i) => same(k, ['4/3', '3/7', '3/4', '5/7'][i]));
  });
});
