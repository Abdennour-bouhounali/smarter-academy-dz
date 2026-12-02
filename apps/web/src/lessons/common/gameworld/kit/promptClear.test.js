import { describe, expect, it } from 'vitest';
import { clearOfBoxes } from './promptClear';

const W = 1366;
const H = 690;
const bubble = { w: 56, h: 78, width: W, height: H };
const rectOf = ({ x, y }) => ({ left: x - 28, right: x + 28, top: y - 78, bottom: y });
const covers = (p, b) => {
  const r = rectOf(p);
  return r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top;
};

// the boxes of `l2-story/story/57-plateau-arrive.png` and `36-workshop-plantD2-1-on.png` (gate B 2 of unit 9)
const instruction = { left: 332, right: 1034, top: 68, bottom: 196 };
const recall = { left: 1078, right: 1350, top: 70, bottom: 212 };
const register = { left: 16, right: 256, top: 70, bottom: 319 };

describe('clearOfBoxes — the « E » bubble never covers a card', () => {
  it('leaves a free place alone', () => {
    expect(clearOfBoxes({ ...bubble, x: 680, y: 400, boxes: [instruction, recall, register] })).toEqual({
      x: 680,
      y: 400,
    });
  });

  it('moves off the recall card (57) and off the register (36)', () => {
    for (const x of [1216, 150]) {
      const p = clearOfBoxes({ ...bubble, x, y: 150, boxes: [instruction, recall, register] });
      for (const b of [instruction, recall, register]) expect(covers(p, b)).toBe(false);
      expect(p.y).toBeLessThanOrEqual(H - 8);
    }
  });

  it('never moves under one card onto another', () => {
    const lower = { left: 1078, right: 1350, top: 220, bottom: 600 };
    const p = clearOfBoxes({ ...bubble, x: 1216, y: 150, boxes: [instruction, recall, lower] });
    for (const b of [instruction, recall, lower]) expect(covers(p, b)).toBe(false);
  });

  it('moves sideways when below the card is off the screen', () => {
    const tall = { left: 1078, right: 1350, top: 60, bottom: H - 20 };
    const p = clearOfBoxes({ ...bubble, x: 1216, y: 150, boxes: [tall] });
    expect(covers(p, tall)).toBe(false);
    expect(p.x).toBeLessThan(1078);
  });
});
