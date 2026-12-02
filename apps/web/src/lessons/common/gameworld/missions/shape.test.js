// What a mission's line of boxes hands to `check` (B1 a decimal box, B2 a fraction), the finale's sentence (B7), the
// figure's specs (B3), and the rule of gate note 12: the world is called only for a scene.
import { describe, it, expect, vi } from 'vitest';
import {
  decimal,
  figureList,
  finaleLine,
  fitFigure,
  geoSpec,
  PANEL,
  playScene,
  shapeBoxes,
  shapeFull,
  shapeValues,
  typed,
  whole,
} from './shape';

describe('a box keeps what he types', () => {
  it('a plain box: digits only, six at most (as before)', () => {
    expect(typed('12a3,4')).toBe('1234');
    expect(typed('1234567')).toBe('123456');
  });
  it('a decimal box: digits and ONE comma, a point becomes a comma, seven characters — « 2137,55 » holds whole', () => {
    expect(typed('2137,55', true)).toBe('2137,55');
    expect(typed('2137,55', true)).toHaveLength(7);
    expect(typed('2137,5', true)).toBe('2137,5');
    expect(typed('6711,75', true)).toBe('6711,75');
    expect(typed('26.5', true)).toBe('26,5');
    expect(typed('2,5,3', true)).toBe('2,53');
    expect(typed('12345678', true)).toBe('1234567');
    expect(typed('-2x', true)).toBe('2');
  });
});

describe('what check receives', () => {
  it('a decimal: the canonical exact string, or null while it is not a number', () => {
    expect(decimal('2,50')).toBe('2,5');
    expect(decimal('024')).toBe('24');
    expect(decimal('26,5')).toBe('26,5');
    expect(decimal('2137,55')).toBe('2137,55');
    expect(decimal('2,')).toBeNull();
    expect(decimal(',5')).toBeNull();
    expect(decimal('')).toBeNull();
  });
  it('a whole number as before', () => {
    expect(whole('42')).toBe(42);
    expect(whole('4,2')).toBeNull();
    expect(whole(undefined)).toBeNull();
  });

  const ratio = [
    { frac: { n: 'LS', d: { box: 'le', dec: true } } },
    { tex: '=' },
    { frac: { n: { box: 'a', dec: true }, d: { box: 'b', dec: true } } },
    { tex: 'LS =' },
    { box: 'ls', dec: true },
    { box: 'n' },
  ];
  it('the boxes of a fraction are found in reading order (D43), a printed term is not a box', () => {
    expect(shapeBoxes(ratio).map((b) => b.box)).toEqual(['le', 'a', 'b', 'ls', 'n']);
  });
  it('the line is full only when every box — inside a fraction too — holds a number', () => {
    const v = { le: '18', a: '1,6', b: '1,2', ls: '24', n: '3' };
    expect(shapeFull(ratio, v)).toBe(true);
    expect(shapeFull(ratio, { ...v, b: '' })).toBe(false);
    expect(shapeFull(ratio, { ...v, a: '1,' })).toBe(false);
    expect(shapeFull(ratio, { ...v, n: '3,5' })).toBe(false); // a whole box takes no comma
  });
  it('decimal boxes give exact strings, whole boxes Numbers', () => {
    expect(shapeValues(ratio, { le: '18', a: '1,60', b: '1,2', ls: '24', n: '3' })).toEqual({
      le: '18',
      a: '1,6',
      b: '1,2',
      ls: '24',
      n: 3,
    });
  });
  it('a line of whole boxes reads exactly as the runner always did (the model lesson)', () => {
    const shape = [{ tex: '60 = 42 \\times' }, { box: 'q' }, { tex: '+' }, { box: 'r' }];
    expect(shapeValues(shape, { q: '1', r: '18' })).toEqual({ q: 1, r: 18 });
    expect(shapeFull(shape, { q: '1' })).toBe(false);
  });
  it('a row of choices with no box is full', () => {
    expect(shapeFull([], {})).toBe(true);
    expect(shapeFull(undefined, {})).toBe(true);
  });
});

describe('the end of a mission', () => {
  it('a BEM session keeps its sentence; a situation of the lesson (`bem: false`) has its own', () => {
    expect(finaleLine({ session: 'شهادة التعليم المتوسط — دورة 2020' })).toBe(
      'حللتَ وضعية إدماجية من شهادة التعليم المتوسط — دورة 2020، بورقتك وقلمك.',
    );
    expect(finaleLine({ session: 'ظلّ المئذنة', bem: false })).toBe('حللتَ وضعية إدماجية: ظلّ المئذنة، بورقتك وقلمك.');
  });
});

describe('the figure', () => {
  it('none, one, or a drawing and its insets', () => {
    const a = { points: { A: [0, 0], B: [1, 0] }, ariaLabel: 'شكل' };
    expect(figureList(null)).toEqual([]);
    expect(figureList(a)).toEqual([a]);
    expect(figureList([a, null, a])).toEqual([a, a]);
  });
  it('GeoFigure never sees the runner’s own keys', () => {
    expect(geoSpec({ id: 'x', schematic: true, points: {}, ariaLabel: 'شكل' })).toEqual({
      points: {},
      ariaLabel: 'شكل',
    });
  });
});

describe('the world acts only when there is a scene (gate note 12)', () => {
  it('a result with a figure and no scene never calls world.run', async () => {
    const world = { run: vi.fn(() => Promise.resolve('built')) };
    expect(await playScene(world, { ok: false, figure: { points: {} }, lines: [] })).toBeNull();
    expect(await playScene(world, null)).toBeNull();
    expect(world.run).not.toHaveBeenCalled();
  });
  it('a result with a scene is carried out, with its options, and what the world built comes back', async () => {
    const world = { run: vi.fn(() => Promise.resolve('built')) };
    expect(await playScene(world, { scene: { ring: { d: 6 } }, sceneOpts: { cheer: true } })).toBe('built');
    expect(world.run).toHaveBeenCalledWith({ ring: { d: 6 } }, { cheer: true });
  });
});

describe('the figure panel draws at one to one (2026-11-29: a portrait figure drew its letters at 9 px, then nothing)', () => {
  // a tall figure: 26,5 m of minaret over 16,5 m of street
  const tall = {
    points: { K: [0, 0], S: [0, 26.5], W: [16.5, 0] },
    segments: [
      { from: 'K', to: 'S', label: '?' },
      { from: 'K', to: 'W', label: '16,5 m' },
    ],
    ariaLabel: 'مئذنة',
  };
  it("a figure that fits at GeoFigure's own size keeps it", () => {
    const f = fitFigure(tall, 2000, 2000);
    expect(f.size).toBe(300);
  });
  it('a figure too tall for its room is laid out smaller, inside the room: its viewBox is the size it is drawn at', () => {
    for (const h of [PANEL.min, 212, PANEL.h]) {
      const f = fitFigure(tall, PANEL.w, h);
      expect(f.size).toBeLessThan(300);
      expect(f.h).toBeLessThanOrEqual(h + 0.5);
      expect(f.w).toBeLessThanOrEqual(PANEL.w + 0.5);
      // the largest that fits: one unit more does not
      expect(fitFigure(tall, PANEL.w, f.h - 2).size).toBeLessThan(f.size);
    }
  });
});
