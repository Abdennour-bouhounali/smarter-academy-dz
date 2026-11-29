import { describe, it, expect } from 'vitest';
import { board, canal, cuts, minaret, section, solids } from './figures';
import { M1, M2, M3, M4, read } from './numbers';
import { expectFigure, labelsOf } from './test/rules';

describe('the figures of the four missions, to scale', () => {
  it('mission 1: the minaret 24,5 m over 16,5 m of street and 2,5 m of wall; the stick in its own inset', () => {
    const [main, inset] = minaret({ rays: ['ten', 'five'], L: true });
    expectFigure([main, inset], 'minaret');
    expect(main.points).toMatchObject({ K: [0, 0], S: [0, 24.5], W: [16.5, 0], E: [16.5, 2.5], L: [0, 2.5] });
    // the 10:00 ray from the true summit lands on E; the 17:00 ray misses it (on the wall, at 11,3 m)
    expect(main.points.r0).toEqual(main.points.E);
    expect(main.points.r1).toEqual([16.5, 11.3]);
    expect(main.segments.find((s) => s.to === 'r1').dashed).toBe(true);
    // L carries no length (gate 2, note 19); the summit's height is « ? » until he finds it
    expect(labelsOf(main)).toContain('?');
    expect(
      labelsOf(main).some((l) => l.startsWith('2,5') && main.segments.find((s) => s.label === l).from === 'L'),
    ).toBe(false);
    expect(labelsOf(minaret({ known: true })[0])).toContain('24,5 m');
    expect(inset.points).toMatchObject({ t: [0, 1.6], s: [1.2, 0], f: [2, 0] });
    expect(inset.hidden.sort()).toEqual(Object.keys(inset.points).sort());
  });
  it('mission 2: the canal from the top, cos = 0,8; a pipe of x laid from E along (EM)', () => {
    const f = canal({ pipe: read('5') });
    expectFigure(f, 'canal');
    expect(f.points.p[0]).toBeCloseTo(M2.points.E[0] + 3, 9);
    expect(f.points.p[1]).toBeCloseTo(4, 9);
    expect(labelsOf(canal()).filter((l) => l === '?')).toHaveLength(2);
    expect(canal({ width: M2.SK }).points.w).toEqual([0, 11.2]);
  });
  it('mission 3: the solids with three ellipses; the section with the cake at the height asked, or none', () => {
    const s = solids();
    expectFigure(s, 'solids');
    expect(s.ellipses.map((e) => [e.center, e.rx])).toEqual([
      ['O', 20],
      ['O', 15],
      ['T', 15],
    ]);
    const touching = section();
    expectFigure(touching, 'section');
    expect(touching.points.M).toEqual([15, 9.5]);
    // M on the cover's side [SA]: (38 − 9,5) / 38 = 15 / 20
    expect(M3.fit(M3.h)).toBe('touch');
    const empty = section({ h: null });
    expectFigure(empty, 'empty section');
    expect(empty.points.M).toBeUndefined();
    for (const [id, make] of Object.entries(cuts)) {
      const c = make();
      expectFigure(c, id);
      expect(labelsOf(c), id).toEqual([]);
      expect(c.maxWidth).toBe(180);
    }
  });
  it('mission 4: the X of the legs, the board at 96 cm (legs 50 / 70); a typed AB redraws the legs; the moved hole tilts the board', () => {
    const f = board();
    expectFigure(f, 'board');
    expect(f.points).toMatchObject({ O: [0, 56], A: [-30, 96], B: [30, 96], J: [0, 96], C: [-42, 0], D: [42, 0] });
    expect(f.points.b1[1]).toBe(f.points.b2[1]);
    expect(board({ AB: M4.CD }).points.A).toEqual([-42, 112]);
    expect(board({ level: read('111,4') }).points.J).toEqual([0, 111.4]);
    const t = board({ moved: true });
    expectFigure(t, 'tilted');
    expect(t.points.C[0]).toBeCloseTo(-38.57, 2);
    expect(t.points.b2[1] - t.points.b1[1]).toBeGreaterThan(5);
  });
  it('every figure is in the unit of its mission: no label holds « $ » or a backslash', () => {
    for (const f of [minaret(), canal(), solids(), section(), board(), board({ moved: true })])
      labelsOf(f).forEach((l) => expect(l).not.toMatch(/\$|\\/));
    expect(M1.KS).toBeTruthy();
  });
});
