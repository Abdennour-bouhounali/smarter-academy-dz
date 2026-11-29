import { describe, it, expect } from 'vitest';
import { cuts, section, solids } from './figures';
import { M3 } from './numbers';
import { expectFigure, labelsOf } from './test/rules';

describe('the figures of the cake mission, to scale', () => {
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
  it('every figure is in centimetres: no label holds « $ » or a backslash', () => {
    for (const f of [solids(), section()]) labelsOf(f).forEach((l) => expect(l).not.toMatch(/\$|\\/));
  });
});
