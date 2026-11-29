import { describe, expect, it } from 'vitest';
import { layoutLabels } from './labelLayout';

const box = (it, r) => ({
  x0: it.x + r.dx - it.w / 2,
  x1: it.x + r.dx + it.w / 2,
  y0: it.y + r.dy - it.h / 2,
  y1: it.y + r.dy + it.h / 2,
});
const on = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

describe('the scene’s labels never on each other (labelLayout)', () => {
  it('a label alone stays on its anchor', () => {
    const out = layoutLabels([{ key: 'S', x: 100, y: 100, w: 30, h: 30, prio: 4 }], [], { w: 800, h: 600 });
    expect(out.get('S')).toEqual({ dx: 0, dy: 0, fade: false });
  });
  it('five labels on one point: the most important stays, the others move apart, none on another', () => {
    const items = ['O', 'N', 'A', 'I', '20 cm'].map((key, k) => ({
      key,
      x: 300 + k * 4,
      y: 300 + k * 3,
      w: key.length > 1 ? 80 : 30,
      h: 30,
      prio: key === '20 cm' ? 5 : 4,
    }));
    const out = layoutLabels(items, [], { w: 800, h: 600 });
    expect(out.get('20 cm')).toEqual({ dx: 0, dy: 0, fade: false });
    const boxes = items.map((it) => box(it, out.get(it.key)));
    for (let i = 0; i < boxes.length; i += 1)
      for (let j = i + 1; j < boxes.length; j += 1) expect(on(boxes[i], boxes[j])).toBe(false);
    for (const it of items) expect(out.get(it.key).fade).toBe(false);
  });
  it('a label never on Zero, a person or the answer box — but her own name may stand on her', () => {
    const obstacles = [
      { id: 'zero', x0: 0, y0: 200, x1: 400, y1: 600 },
      { id: 'kid', x0: 380, y0: 100, x1: 480, y1: 300 },
    ];
    const items = [
      { key: 'M', x: 300, y: 250, w: 30, h: 30, prio: 4 },
      { key: 'سارة', x: 430, y: 150, w: 60, h: 30, prio: 2, own: 'kid' },
    ];
    const out = layoutLabels(items, obstacles, { w: 800, h: 600 });
    const m = box(items[0], out.get('M'));
    for (const o of obstacles) expect(on(m, o)).toBe(false);
    expect(out.get('سارة')).toEqual({ dx: 0, dy: 0, fade: false });
  });
  it('no free place within reach: the label fades, it is never drawn over another', () => {
    const wall = [{ id: 'page', x0: 0, y0: 0, x1: 800, y1: 600 }];
    const out = layoutLabels([{ key: 'A', x: 400, y: 300, w: 30, h: 30, prio: 4 }], wall, { w: 800, h: 600 });
    expect(out.get('A').fade).toBe(true);
  });
  it('a moved label stays inside the scene', () => {
    const items = [
      { key: 'a', x: 30, y: 30, w: 40, h: 30, prio: 5 },
      { key: 'b', x: 32, y: 32, w: 40, h: 30, prio: 1 },
    ];
    const out = layoutLabels(items, [], { w: 300, h: 300 });
    const b = box(items[1], out.get('b'));
    expect(b.x0).toBeGreaterThanOrEqual(0);
    expect(b.y0).toBeGreaterThanOrEqual(0);
    expect(out.get('b').fade).toBe(false);
  });
});
