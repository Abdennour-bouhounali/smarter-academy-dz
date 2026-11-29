import { describe, it, expect } from 'vitest';
import {
  bankPairs,
  collisions,
  pairLines,
  readBank,
  storiesOf,
} from '../../../../../../common/gameworld/kit/authoring/test/bank.js';
import { equal, isDecimal, minus, over, plus, read, times } from '../../../../../../common/gameworld/kit/exact';
import { endless, LEVELS, POOLS } from './endless';

const seeded = (s) => () => {
  s = (s * 1664525 + 1013904223) % 4294967296;
  return s / 4294967296;
};
const nums = (tex) => (tex.match(/\d+(?:\{,\}\d+)?/g) ?? []).map(read);

/** An independent judge of a round: the value its formula asks, read from the formula alone. */
function valueOf(r) {
  const t = r.tex;
  if (t.startsWith('\\sqrt')) {
    const [c, , a] = nums(t);
    return read(String(Math.sqrt(Number(minus(times(c, c), times(a, a)).n))));
  }
  if (t.startsWith('\\dfrac{1}{3}')) {
    const [, , r0, , h] = nums(t);
    return over(times(times(r0, r0), h), 3);
  }
  if (/^\d+\^2/.test(t)) {
    const [r0, , h] = nums(t);
    return times(times(r0, r0), h);
  }
  if (t.includes('\\square')) {
    const [a, b, c] = nums(t);
    return over(times(a, c), b);
  }
  // the unknown piece: a × q ÷ p − a
  if (/\} - \d+$/.test(t)) {
    const [a, q, p] = nums(t);
    return minus(over(times(a, q), p), a);
  }
  // the side from its pieces: a × c ÷ (a + p)
  if (/\{\d+(?:\{,\}\d+)? \+ \d+(?:\{,\}\d+)?\}$/.test(t)) {
    const [a, c, , p] = nums(t);
    return over(times(a, c), plus(a, p));
  }
  const [a, b, c] = nums(t);
  return over(times(a, b), c);
}

describe('« سباق الأطوال » — the endless game of unit 9', () => {
  it("climbs from an equal fraction (1AM) to the unit's own computations, then all of them", () => {
    expect(LEVELS[0].from).toBe('1 متوسط');
    expect(LEVELS).toHaveLength(8);
    expect(LEVELS[7].make).toHaveLength(7);
    expect(endless.levels).toHaveLength(LEVELS.length);
    expect(endless.title).toBe('سباق الأطوال');
  });
  it.each(LEVELS.map((l, i) => [i + 1, l.name]))(
    'level %i (%s): every round has exactly ONE right gate, and a line of numbers for each wrong one',
    (level) => {
      const rand = seeded(level * 977);
      for (let k = 0; k < 300; k += 1) {
        const r = endless.round(level, rand);
        expect(r.options).toHaveLength(3);
        expect(new Set(r.options.map((o) => o.t)).size, JSON.stringify(r)).toBe(3);
        const v = valueOf(r);
        r.options.forEach((o, i) => {
          // every gate is a whole or a decimal number, written with a comma
          expect(o.t, r.tex).toMatch(/^\d+(?:,\d+)?$/);
          expect(equal(read(o.t), v), `${r.tex} → ${o.t}`).toBe(i === r.right);
          if (i === r.right) expect(r.why[i]).toBeNull();
          else {
            expect(r.why[i].length).toBeGreaterThan(12);
            // the HUD draws `why` as plain text: no LaTeX, no « $ »
            expect(r.why[i]).not.toMatch(/\$|\\/);
          }
        });
      }
    },
  );
  it('every case of every pool gives three distinct, positive, written numbers', () => {
    for (const [kind, pool] of Object.entries(POOLS)) {
      expect(pool.length, kind).toBeGreaterThanOrEqual(8);
      for (const tuple of pool) for (const x of tuple) expect(isDecimal(read(x)), `${kind} ${tuple}`).toBe(true);
    }
    for (let s = 1; s <= 400; s += 1) {
      const r = endless.round(8, seeded(s));
      r.options.forEach((o) => expect(read(o.t).n > 0n, r.tex).toBe(true));
    }
  });
  it('the sign is ONE bare calculation: no letter, no equation to solve (owner, 2026-11-27)', () => {
    for (let level = 1; level <= LEVELS.length; level += 1)
      for (let s = 1; s <= 60; s += 1) {
        const r = endless.round(level, seeded(s * 31 + level));
        // the formula as drawn: its commands (\\dfrac, \\times, \\sqrt, \\square) are not letters on screen
        expect(r.tex.replace(/\\[a-z]+/g, ''), r.tex).not.toMatch(/[A-Za-z]/);
        expect(r.ask, r.tex).not.toMatch(/[A-Za-z]/);
        // at most one « = » and only before the box of an equal fraction: nothing to solve for
        if (!r.tex.includes('\\square')) expect(r.tex, r.tex).not.toContain('=');
        r.why.filter(Boolean).forEach((y) => expect(y, r.tex).not.toMatch(/[A-Za-z]/));
      }
  });
  it('past the last level the game keeps serving the last one', () => {
    expect(endless.round(99, seeded(5)).options).toHaveLength(3);
  });
  it('no forbidden word, no « DA »', () => {
    const text = JSON.stringify(Array.from({ length: 300 }, (_, k) => endless.round(1 + (k % 8), seeded(k + 1))));
    expect(text).not.toMatch(/DA|خطأ|حظّ|نرد/);
  });
  it("no case is a pair the bank names, nor a pair on a line of lesson 1's story (design §5)", () => {
    // Small numbers stand on many lines of a bank of 50 sheets: the design asks the bank's NAMED pairs and lesson 1's
    // groups, not every line (a pool of single digits would collide everywhere).
    const bank = readBank('wadiya-idmajiya-talis');
    const lesson1 = storiesOf().filter((s) => s.file.includes('/talis-hisab-atwal/world/'));
    expect(lesson1).toHaveLength(1);
    const named = bankPairs(bank);
    const hit = [];
    for (const [kind, pool] of Object.entries(POOLS))
      for (const tuple of pool) {
        const all = tuple.map(String);
        for (let i = 0; i < all.length; i += 1)
          for (let j = i + 1; j < all.length; j += 1) {
            const [x, y] = [all[i], all[j]];
            // two single digits are not a group (design §4.3: « single digits … accepted »)
            if (Math.max(Number(x.replace(',', '.')), Number(y.replace(',', '.'))) < 10) continue;
            const key = [x, y].sort((p, q) => Number(p.replace(',', '.')) - Number(q.replace(',', '.'))).join(';');
            if (named.has(key)) hit.push(`${kind} ${key}: named by the bank`);
            const line = pairLines(lesson1[0].text, x, y)[0];
            if (line) hit.push(`${kind} ${key}: ${line.trim()}`);
          }
      }
    expect(hit).toEqual([]);
    expect(collisions(bank, ['1', '2']).pair).toHaveLength(2);
  });
});
