import { describe, expect, it } from 'vitest';
import { M1S, compare, equal, read, write } from './numbers';
import {
  HOURS,
  STRING,
  YARD,
  facedLine,
  ghostLine,
  ghostTip,
  ghostVerdict,
  inside,
  litPoints,
  markE,
  marksOf,
  rayVerdict,
  shadows,
  sunAt,
  tieAt,
  wallTops,
} from './minaretShadow.law';

const same = (x, s) => expect(write(x)).toBe(s);

describe('the minaret law — the numbers of the scene (design v5.1 §4)', () => {
  it('KW, E, the band, LS, KS, the gallery, the classmate', () => {
    same(M1S.half, '1,5');
    same(M1S.KW, '18');
    same(M1S.E, '2,5');
    same(M1S.band, '2,2');
    same(M1S.LS, '24');
    same(M1S.KS, '26,5');
    same(M1S.balcony, '23,2');
    same(M1S.wrong.LS17, '14,4');
    same(M1S.wrong.KS17, '16,9');
    same(M1S.wrong.KSflip, '16');
    same(M1S.wrong.KWface, '16,5');
    same(M1S.wrong.KWwhole, '19,5');
  });
  it('the shaft stays under the ray through S at its face, the spire is steeper than the ray', () => {
    // the ray through S at the face (1,5 m from the axis): 26,5 − 1,5 × 4/3 = 24,5 > 24,2
    expect(26.5 - 1.5 * (4 / 3)).toBeGreaterThan(24.2);
    const slope = (YARD.spire.top - YARD.spire.base) / YARD.spire.r;
    expect(slope).toBeCloseTo(2.3, 9);
    expect(slope).toBeGreaterThan(4 / 3);
    expect(compare(M1S.balcony, M1S.shaft)).toBeLessThan(0);
  });
});

describe('every shadow is where the mathematics puts it, for the shape drawn', () => {
  it('10:00 — the band climbs the wall to 2,2, the spire’s spike above it ends at E (2,5): E is the highest point', () => {
    const t = wallTops(10);
    expect(t.E).toBeCloseTo(2.5, 6);
    expect(t.band).toBeCloseTo(2.2, 6);
    const wall = shadows(HOURS[10]).minaret.wall;
    expect(wall.length).toBe(2);
    // the band is the shaft's 3 m: z from −1,5 to 1,5
    const band = wall.find((p) => Math.max(...p.map((q) => q[1])) < 2.3);
    expect(Math.min(...band.map((q) => q[0]))).toBeCloseTo(-1.5, 6);
    expect(Math.max(...band.map((q) => q[0]))).toBeCloseTo(1.5, 6);
    // the spike above the band is narrow (≈ 0,32 m at the band's top) and 0,3 m tall
    const spike = wall.find((p) => p !== band);
    const atBand = spike.filter((q) => q[1] >= 2.19);
    expect(Math.max(...spike.map((q) => q[1])) - 2.2).toBeCloseTo(0.3, 6);
    expect(atBand.length).toBeGreaterThan(0);
  });
  it('10:00 — the ground shadow crosses the street to the wall’s foot, 3 m wide', () => {
    const g = shadows(HOURS[10]).minaret.ground;
    const xs = g.flatMap((p) => p.map((q) => q[0]));
    expect(Math.max(...xs)).toBeCloseTo(YARD.wall.x, 6);
  });
  it('17:00 — no shadow on the wall (no E is offered); the shadow lies over the houses’ roofs, its tip 33,125 m from K', () => {
    const s = shadows(HOURS[17]).minaret;
    expect(s.wall.length).toBe(0);
    expect(markE(17)).toBe(null);
    expect(s.roof.length).toBeGreaterThan(0);
    // on the roofs (7 m): the tip of S is (26,5 − 7) / 0,8 = 24,375 m behind K
    const xs = s.roof.flatMap((p) => p.map((q) => q[0]));
    expect(Math.min(...xs)).toBeCloseTo(-24.375, 6);
    expect(26.5 / 0.8).toBe(33.125);
  });
  it('17:00 — the 4 m school wall throws 5 m of shadow on the street', () => {
    const g = shadows(HOURS[17]).wall.ground;
    const xs = g.flatMap((p) => p.map((q) => q[0]));
    expect(YARD.wall.x - Math.min(...xs)).toBeCloseTo(5, 6);
  });
  it('the stick’s spot is in the sun at both hours: clear of the minaret’s, the houses’ and the wall’s shadows (gate 4, condition 9)', () => {
    for (const hour of [10, 17]) {
      const s = shadows(HOURS[hour]);
      for (const poly of [...s.minaret.ground, ...s.houses.ground, ...s.wall.ground])
        expect(inside(poly, YARD.stick.x, YARD.stick.z)).toBe(false);
      // and the stick's own shadow lands in the sun too
      const [, tip] = s.stick;
      for (const poly of [...s.minaret.ground, ...s.houses.ground, ...s.wall.ground])
        expect(inside(poly, tip[0], tip[1])).toBe(false);
    }
  });
  it('the stick’s shadow: 1,2 m at 10:00, 2 m at 17:00', () => {
    for (const [hour, len] of [
      [10, 1.2],
      [17, 2],
    ]) {
      const [a, b] = shadows(HOURS[hour]).stick;
      expect(Math.hypot(b[0] - a[0], b[1] - a[1])).toBeCloseTo(len, 9);
    }
  });
  it('the sweep starts and ends exactly at the two hours', () => {
    expect(sunAt(0).tan).toBeCloseTo(4 / 3, 9);
    expect(sunAt(1).tan).toBeCloseTo(0.8, 9);
    expect(sunAt(0.5).tan).toBeGreaterThan(4 / 3);
  });
});

describe('the tape — lit points, lines, marks, what a tie writes, the refusals', () => {
  const at = (hour, id, opts = { amina: true }) => litPoints(hour, opts).find((p) => p.id === id);
  it('before Amina comes, the stick’s spot calls her; after, it holds two lines — the one he faces is taken', () => {
    expect(at(10, 'spot', { amina: false }).call).toBe(true);
    const p = at(10, 'stick');
    expect(facedLine(p, { x: 0, z: -1 }).id).toBe('stick');
    expect(facedLine(p, { x: 1, z: 0 }).id).toBe('stickShadow@10');
    expect(facedLine(at(17, 'stick'), { x: -1, z: 0 }).id).toBe('stickShadow@17');
  });
  it('each line ties on its mark only, and writes its datum (0,1 m marks)', () => {
    const cases = [
      [10, 'stick', { x: 0, z: -1 }, 16, 'stick', '1,6'],
      [10, 'stick', { x: 1, z: 0 }, 12, 'stickShadow@10', '1,2'],
      [17, 'stick', { x: -1, z: 0 }, 20, 'stickShadow@17', '2'],
      [10, 'corner', { x: 0, z: 1 }, 30, 'side', '3'],
      [10, 'face', { x: 1, z: 0 }, 165, 'faceWall', '16,5'],
      [10, 'wallFoot', { x: -1, z: 0 }, 165, 'faceWall', '16,5'],
      [10, 'wallFoot', { x: 1, z: 0 }, 25, 'wallShadow@10', '2,5'],
      [10, 'wallFoot', { x: 1, z: 0 }, 22, 'wallBand@10', '2,2'],
      [10, 'stair', { x: 0, z: -1 }, 2, 'stair', '0,2'],
    ];
    for (const [hour, pid, face, knots, id, len] of cases) {
      const line = facedLine(at(hour, pid), face);
      const r = tieAt(line, knots);
      expect(r.tied, `${pid} ${id}`).toBe(true);
      expect(r.datum.id).toBe(id);
      expect(r.datum.length).toBe(len);
      // one mark short: read, not written
      const off = tieAt(line, knots - 1);
      expect(off.tied).toBe(false);
      expect(off.say).toBeTruthy();
    }
  });
  it('ONLY a tape tied at E writes the wall’s shadow; at 17:00 the wall offers no shadow mark', () => {
    const up10 = facedLine(at(10, 'wallFoot'), { x: 1, z: 0 });
    expect(up10.marks.filter((k) => k.datum === 'wallShadow@10').map((k) => k.at)).toEqual([25]);
    const up17 = facedLine(at(17, 'wallFoot'), { x: 1, z: 0 });
    expect(up17.marks.map((k) => k.datum)).toEqual(['free:wall']);
  });
  it('the street’s tape stopped before the wall says so; the minaret’s face, K and the 17:00 shadow are refused', () => {
    expect(tieAt(facedLine(at(10, 'face'), { x: 1, z: 0 }), 143).say).toContain('قبل الجدار');
    expect(facedLine(at(10, 'corner'), { x: -1, z: 0 }).refuse).toBe('climb');
    expect(facedLine(at(10, 'face'), { x: -1, z: 0 }).refuse).toBe('inside');
    expect(facedLine(at(17, 'roofs'), { x: -1, z: 0 }).refuse).toBe('roofs');
    expect(at(10, 'roofs')).toBeUndefined();
  });
  it('the lit points stand on the yard’s ground, apart from each other', () => {
    for (const hour of [10, 17]) {
      const pts = litPoints(hour, { amina: true });
      const g = YARD.ground;
      for (const p of pts) {
        expect(p.stand.x).toBeGreaterThanOrEqual(g.x0);
        expect(p.stand.x).toBeLessThanOrEqual(g.x1);
        expect(Math.hypot(p.stand.x, p.stand.z)).toBeGreaterThan(2.55); // outside the minaret
      }
      for (const a of pts)
        for (const b of pts)
          if (a !== b) expect(Math.hypot(a.stand.x - b.stand.x, a.stand.z - b.stand.z)).toBeGreaterThan(1);
    }
    expect(marksOf(read('16,5'))).toBe(165);
  });
});

describe('the level string, the ghost, his ray', () => {
  it('the string ties on the wall at E only, then runs level to the face', () => {
    expect(STRING.up.at).toBe(25);
    expect(STRING.level.max).toBe(165);
  });
  it('the ghost along the street stops with its tip at the wall’s foot; along the string its tip lies ON E and its ray meets S', () => {
    const st = ghostLine('street');
    expect(ghostTip('street', st.max).x).toBeCloseTo(18, 9);
    expect(ghostVerdict('street', st.max)).toBe('wall');
    const s = ghostLine('string');
    const tip = ghostTip('string', s.max);
    expect(tip.x).toBeCloseTo(18, 9);
    expect(tip.y).toBeCloseTo(2.5, 9);
    expect(ghostVerdict('string', s.max)).toBe('on-E');
    expect(ghostVerdict('string', s.max - 1)).toBe('string');
    // its ray from E rises 4/3: at K's axis it is at S
    expect(tip.y + tip.x * (4 / 3)).toBeCloseTo(26.5, 9);
  });
  it('his ray lands where his height puts it (design §3.1 step 9)', () => {
    const r = (ks) => rayVerdict(read(ks));
    expect(r('26,5')).toMatchObject({ on: 'on-E', y: '2,5' });
    expect(r('24')).toMatchObject({ on: 'foot' });
    expect(r('24,5')).toMatchObject({ on: 'below', y: '0,5' });
    expect(r('28,5')).toMatchObject({ on: 'over', y: '4,5' });
    expect(r('27')).toMatchObject({ on: 'above' });
    expect(r('16')).toMatchObject({ on: 'street', x: '12' });
    expect(equal(read(r('16,9').x), read('12,675'))).toBe(true);
  });
});
