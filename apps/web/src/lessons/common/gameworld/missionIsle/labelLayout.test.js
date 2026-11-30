import { describe, expect, it } from 'vitest';
import { REACH, crosses, layoutLabels, leaderOf, rank } from './labelLayout';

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
  it('five labels on one point: the most important is kept; the others move apart or fade, none shown on another', () => {
    const items = ['O', 'N', 'A', 'I', '20 cm'].map((key, k) => ({
      key,
      x: 300 + k * 4,
      y: 300 + k * 3,
      w: key.length > 1 ? 80 : 30,
      h: 30,
      prio: key === '20 cm' ? 5 : 4,
    }));
    const out = layoutLabels(items, [], { w: 800, h: 600 });
    // the number is never lost; it may step off the letters' points to leave them room
    expect(out.get('20 cm').fade).toBe(false);
    // an anchor under the number has no leader that would not strike it (gate B, B1): such a letter fades
    const shown = items.filter((it) => !out.get(it.key).fade);
    const boxes = shown.map((it) => box(it, out.get(it.key)));
    for (let i = 0; i < boxes.length; i += 1)
      for (let j = i + 1; j < boxes.length; j += 1) expect(on(boxes[i], boxes[j])).toBe(false);
    for (const [i, it] of shown.entries()) {
      const r = out.get(it.key);
      if (r.dx || r.dy)
        for (const [j, b] of boxes.entries()) if (j !== i) expect(crosses(leaderOf(it, r.dx, r.dy), b)).toBe(false);
    }
  });
  it('labels a little apart round a number: each letter finds room by its point, its leader free', () => {
    const items = [
      { key: '20 cm', x: 400, y: 300, w: 80, h: 30, prio: 5 },
      { key: 'O', x: 360, y: 330, w: 30, h: 30, prio: 4, letter: true },
      { key: 'N', x: 440, y: 330, w: 30, h: 30, prio: 4, letter: true },
      { key: 'A', x: 450, y: 290, w: 30, h: 30, prio: 4, letter: true },
    ];
    const out = layoutLabels(items, [], { w: 800, h: 600 });
    for (const it of items) expect(out.get(it.key).fade, it.key).toBe(false);
    for (const it of items.slice(1)) expect(Math.hypot(out.get(it.key).dx, out.get(it.key).dy)).toBeLessThanOrEqual(60);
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
      { key: 'b', x: 30, y: 62, w: 40, h: 30, prio: 1 },
    ];
    const out = layoutLabels(items, [], { w: 300, h: 300 });
    const b = box(items[1], out.get('b'));
    expect(b.x0).toBeGreaterThanOrEqual(0);
    expect(b.y0).toBeGreaterThanOrEqual(0);
    expect(out.get('b').fade).toBe(false);
  });
});

describe('a leader never strikes a label or a page box; a letter stays by its point (gate B of unit 9 lesson 4, B1)', () => {
  const view = { w: 1000, h: 700 };
  it('crosses(): a segment through a box, beside it, ending on its edge', () => {
    const b = { x0: 10, y0: 10, x1: 20, y1: 20 };
    expect(crosses({ x0: 0, y0: 15, x1: 30, y1: 15 }, b)).toBe(true);
    expect(crosses({ x0: 0, y0: 25, x1: 30, y1: 25 }, b)).toBe(false);
    expect(crosses({ x0: 0, y0: 15, x1: 10, y1: 15 }, b)).toBe(false);
  });
  it('« K » pushed off « 116 درجة »: its leader never runs through the number', () => {
    // the number stands where K's point is, a little lower (the opening view of the minaret, h-min/02)
    const items = [
      { key: '116 درجة', x: 470, y: 527, w: 100, h: 30, prio: 5 },
      { key: '0,2 m', x: 515, y: 594, w: 80, h: 30, prio: 5 },
      { key: 'K', x: 508, y: 560, w: 30, h: 30, prio: 4, letter: true },
    ];
    const out = layoutLabels(items, [], view);
    const k = out.get('K');
    if (!k.fade) {
      const s = leaderOf(items[2], k.dx, k.dy);
      for (const it of items.slice(0, 2)) expect(crosses(s, box(it, out.get(it.key)))).toBe(false);
      expect(Math.hypot(k.dx, k.dy)).toBeLessThanOrEqual(REACH.letter + 1);
    }
  });
  it('a label whose point lies under the paper fades: no leader comes out of the paper', () => {
    const paper = { id: 'paper', page: true, x0: 890, y0: 130, x1: 1000, y1: 650 };
    const out = layoutLabels([{ key: 'E', x: 900, y: 450, w: 30, h: 30, prio: 4, letter: true }], [paper], view);
    expect(out.get('E').fade).toBe(true);
  });
  it('no leader crosses a page box, even when a free place lies beyond it', () => {
    const answer = { id: 'answer', page: true, x0: 300, y0: 500, x1: 700, y1: 520 };
    const items = [
      { key: '38 cm', x: 500, y: 495, w: 90, h: 30, prio: 5 },
      { key: 'busy', x: 500, y: 470, w: 200, h: 30, prio: 6 },
    ];
    const out = layoutLabels(items, [answer], view);
    const r = out.get('38 cm');
    if (!r.fade) expect(crosses(leaderOf(items[0], r.dx, r.dy), answer)).toBe(false);
  });
  it('no label is placed on a leader drawn before it', () => {
    const items = [
      { key: 'A', x: 400, y: 300, w: 30, h: 30, prio: 6 },
      { key: 'B', x: 402, y: 302, w: 30, h: 30, prio: 5, letter: true },
      { key: 'C', x: 404, y: 304, w: 30, h: 30, prio: 4, letter: true },
      { key: 'D', x: 406, y: 306, w: 30, h: 30, prio: 3, letter: true },
    ];
    const out = layoutLabels(items, [], view);
    const lines = items.filter((it) => !out.get(it.key).fade && (out.get(it.key).dx || out.get(it.key).dy));
    for (const l of lines) {
      const s = leaderOf(l, out.get(l.key).dx, out.get(l.key).dy);
      for (const it of items)
        if (it !== l && !out.get(it.key).fade)
          expect(crosses(s, box(it, out.get(it.key))), `${l.key}→${it.key}`).toBe(false);
    }
  });
  it('a letter never goes farther than REACH.letter; with no room near its point it fades', () => {
    const wall = [
      { id: 'w1', x0: 0, y0: 0, x1: 1000, y1: 280 },
      { id: 'w2', x0: 0, y0: 320, x1: 1000, y1: 700 },
      { id: 'w3', x0: 0, y0: 280, x1: 380, y1: 320 },
      { id: 'w4', x0: 420, y0: 280, x1: 1000, y1: 320 },
    ];
    const items = [
      { key: 'big', x: 400, y: 300, w: 38, h: 38, prio: 6, own: null },
      { key: 'M', x: 400, y: 300, w: 30, h: 30, prio: 4, letter: true },
    ];
    const out = layoutLabels(items, wall.slice(0, 2), view);
    const m = out.get('M');
    expect(m.fade || Math.hypot(m.dx, m.dy) <= REACH.letter).toBe(true);
  });
});

describe('a letter is never lost; the question’s letters first (gate B of unit 9 lesson 4, second reading, N1)', () => {
  const view = { w: 1000, h: 700 };
  it('the order: the step’s letters, then the other letters, then the rest by prio', () => {
    expect(rank({ focus: true, letter: true, prio: 1 })).toBeGreaterThan(rank({ letter: true, prio: 6 }));
    expect(rank({ letter: true, prio: 1 })).toBeGreaterThan(rank({ prio: 6 }));
  });
  it('a letter and a number on one point: the letter is placed first, by its point', () => {
    const items = [
      { key: '3 m', x: 500, y: 500, w: 60, h: 30, prio: 5 },
      { key: 'K', x: 505, y: 505, w: 30, h: 30, prio: 4, letter: true },
    ];
    const out = layoutLabels(items, [], view);
    // the letter is placed first, by its point (it leaves the number's point free for its leader)
    expect(out.get('K').fade).toBe(false);
    expect(Math.hypot(out.get('K').dx, out.get('K').dy)).toBeLessThanOrEqual(REACH.letter);
    expect(on(box(items[0], out.get('3 m')), box(items[1], out.get('K')))).toBe(false);
  });
  it('the question’s letter is placed before the other letters', () => {
    const items = [
      { key: 'N', x: 500, y: 500, w: 30, h: 30, prio: 4, letter: true },
      { key: 'M', x: 502, y: 502, w: 30, h: 30, prio: 4, letter: true, focus: true },
    ];
    // the same place as when it is alone with a label of the lowest order beside it
    const solo = layoutLabels([items[1], { ...items[0], key: 'x', letter: false, prio: 0 }], [], view).get('M');
    expect(layoutLabels(items, [], view).get('M')).toEqual(solo);
  });
  it('a letter with no free place stands over a person (never faded), and the labels after it keep off it', () => {
    const walls = [{ id: 'sara', x0: 0, y0: 0, x1: 1000, y1: 700 }];
    const items = [
      { key: 'M', x: 400, y: 300, w: 30, h: 30, prio: 4, letter: true },
      { key: '20 cm', x: 402, y: 300, w: 60, h: 30, prio: 5 },
    ];
    const out = layoutLabels(items, walls, view);
    expect(out.get('M')).toMatchObject({ fade: false, over: true });
    const n = out.get('20 cm');
    if (!n.fade) expect(on(box(items[0], out.get('M')), box(items[1], n))).toBe(false);
  });
  it('letters piled with no room even over a person: never two on each other', () => {
    const page = [
      { id: 'a', page: true, x0: 0, y0: 0, x1: 1000, y1: 290 },
      { id: 'b', page: true, x0: 0, y0: 330, x1: 1000, y1: 700 },
    ];
    const items = ['O', 'N', 'A', 'I'].map((key, k) => ({
      key,
      x: 500 + k * 3,
      y: 310,
      w: 30,
      h: 30,
      prio: 4,
      letter: true,
    }));
    const out = layoutLabels(items, page, view);
    const shown = items.filter((it) => !out.get(it.key).fade).map((it) => box(it, out.get(it.key)));
    for (let i = 0; i < shown.length; i += 1)
      for (let j = i + 1; j < shown.length; j += 1) expect(on(shown[i], shown[j])).toBe(false);
    expect(shown.length).toBeGreaterThan(0);
  });
  it('a letter whose point lies under a page box fades: nothing of the scene is seen there', () => {
    const paper = { id: 'paper', page: true, x0: 0, y0: 0, x1: 1000, y1: 700 };
    const out = layoutLabels([{ key: 'E', x: 500, y: 300, w: 30, h: 30, prio: 4, letter: true }], [paper], view);
    expect(out.get('E').fade).toBe(true);
  });
});
