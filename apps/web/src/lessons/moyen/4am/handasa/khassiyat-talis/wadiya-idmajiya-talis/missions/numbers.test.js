import { describe, it, expect } from 'vitest';
import { M1S, M3, equal, read, write } from './numbers';

/** The design's table (§4, v9.2), typed ONCE here: the module must compute each of them. */
const same = (x, shown) => expect(equal(x, read(shown)), `${write(x)} ≠ ${shown}`).toBe(true);

describe('the numbers of the two missions, re-computed from the design', () => {
  it('mission 1 — K at the centre of a 3 m base, 16,5 m of street, the summit at 26,5 m, E at 2,5 m', () => {
    same(M1S.half, '1,5');
    same(M1S.KW, '18');
    same(M1S.slope10, '4/3');
    same(M1S.E, '2,5');
    same(M1S.LS, '24');
    same(M1S.KS, '26,5');
    same(M1S.balcony, '23,2');
    same(M1S.wrong.KS17, '16,9');
  });
  it('mission 2 — the cover 38 / 20, the mould 30: h = 9,5, V = 2137,5π ≈ 6715', () => {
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
  it('two missions, two triangles: 4/3 and 3/4', () => {
    [M1S.slope10, M3.k].forEach((k, i) => same(k, ['4/3', '3/4'][i]));
  });
});
