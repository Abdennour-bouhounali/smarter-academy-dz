import { describe, it, expect } from 'vitest';
import { rng } from '../../../../../../common/gameworld/kit/random';
import { plain, trueEqualities } from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import { bankNumbers, linesWithBoth, readBank } from '../../../../../../common/gameworld/kit/authoring/test/bank.js';
import { sameRatio } from '../../../../../../common/gameworld/kit/authoring/test/ratios';
import { FACTOR, GENERATORS, HALF_KS, KS, LEG_MIX, LEGS, MAX, SPARE, THINK, fairWave, isRight, roundOf } from './run';
import { KEYS } from './journey';
import { compare, equal, minus, over, plus, read, times, write } from './math';

const KINDS = Object.keys(GENERATORS);
const waves = (seeds = 60) =>
  KINDS.flatMap((kind) =>
    [{}, { big: true }].flatMap((params) =>
      Array.from({ length: seeds }, (_, s) => fairWave(rng((s + 1) * 7919 + kind.length), kind, params)),
    ),
  );
const flat = (tex) => tex.replace(/\{,\}/g, ',');
/** The four places of « \\dfrac{a}{b} = \\dfrac{c}{d} » (null in the box), read from the formula. */
function equation(tex) {
  const m = /^\\dfrac\{([^}]+)\}\{([^}]+)\} = \\dfrac\{([^}]+)\}\{([^}]+)\}$/.exec(flat(tex));
  return m && m.slice(1).map((t) => (t === '\\square' ? null : t));
}
/** The right buoy, computed HERE from what the order shows. */
function truth(w) {
  const eq = equation(w.tex);
  if (eq) {
    const [a, b, c, d] = eq;
    if (d == null) return write(over(times(b, c), a));
    if (c == null) return write(over(times(a, d), b));
    if (b == null) return write(over(times(a, d), c));
    return write(over(times(b, c), d));
  }
  const m = /^(\d+) \\times (\d+)$/.exec(w.tex);
  return m ? write(times(m[1], m[2])) : null;
}
/**
 * The real slips, recomputed HERE from the formula: on □/b = p/q the gap added, the quotient alone, the division
 * forgotten, the ratio upside down; on a/b = □/q the factor, a − q, a − (b − q); on a/b = □/d the gap added, the factor,
 * a + the factor; on x × y the sum, tens × tens + units × units, the zero dropped.
 */
function mistakes(w) {
  const eq = equation(w.tex);
  if (eq) {
    const [a, b, c, d] = eq;
    if (a == null) return [plus(minus(b, d), c), over(b, d), times(b, c), over(times(b, d), c)].map(write);
    // a / b = □ / q with q < b: a ratio REDUCED
    if (c == null && compare(d, b) < 0) return [over(b, d), minus(a, d), minus(a, minus(b, d))].map(write);
    if (c == null) {
      const factor = over(d, b);
      return [minus(plus(a, d), b), factor, plus(a, factor)].map(write);
    }
  }
  const m = /^(\d+) \\times (\d+)$/.exec(w.tex);
  if (m) {
    const [x, y] = [Number(m[1]), Number(m[2])];
    const t = (v) => v - (v % 10);
    const out = [x + y, t(x) * t(y) + (x % 10) * (y % 10)];
    if (y % 10 === 0) out.push((x * y) / 10);
    return out.map(String);
  }
  return [];
}
const numbersOf = (tex) => [...tex.matchAll(/\d+(?:\{,\}\d+)?/g)].map((m) => m[0].replace('{,}', ','));
const pairsShown = (tex) => {
  const xs = numbersOf(tex);
  return xs
    .flatMap((x, i) => xs.slice(i + 1).map((y) => [x, y]))
    .filter(([x, y]) => x !== y && Math.max(...[x, y].map((t) => Number(t.replace(',', '.')))) >= 10);
};

describe('the felucca’s legs of « الخاصية العكسية لخاصية طالس »', () => {
  it('two legs, one per key in the order of the docks, each a course of four buoys', () => {
    expect(LEGS).toHaveLength(2);
    LEGS.forEach((leg, i) => {
      expect(leg.total).toBe(4);
      for (let n = 0; n < 8; n += 1) {
        const r = leg.round(1, rng(i * 31 + n + 1), n);
        expect(r.options).toHaveLength(3);
        expect(r.why).toHaveLength(3);
        expect(r).not.toHaveProperty('figure');
        const [kind] = LEG_MIX[i][n % LEG_MIX[i].length];
        expect(r.seconds).toBe(THINK[kind] + SPARE);
      }
      for (const [kind, params] of LEG_MIX[i]) expect(fairWave(rng(5), kind, params).key).toBe(KEYS[i]);
    });
    expect(JSON.stringify(LEGS.map((l) => l.text))).not.toMatch(/خطأ|خاطئ|غلط/);
  });

  it('every buoy is ONE bare calculation: a short order, the calculation, no letter, no figure (owner, 2026-11-27)', () => {
    for (const w of waves(30)) {
      expect(['أكمل', 'احسب']).toContain(w.say);
      expect(roundOf(w)).not.toHaveProperty('figure');
      expect(w.tex.replace(/\\[a-z]+/g, ''), w.tex).not.toMatch(/[A-Za-z]|[؀-ۿ]|\$/);
      expect(w.tex.includes('\\square'), w.tex).toBe(w.say === 'أكمل');
    }
  });

  it('every buoy: exactly ONE right gate — the one the calculation gives — and the wrong ones are REAL slips', () => {
    const seen = new Set();
    for (const w of waves()) {
      seen.add(w.type);
      const tag = `${w.type} ${w.tex} ${JSON.stringify(w.gates)}`;
      const t = truth(w);
      expect(t, tag).toBeTruthy();
      expect(
        w.gates.filter((g) => isRight(w, g)),
        tag,
      ).toHaveLength(1);
      expect(write(String(w.gates[w.good])), tag).toBe(write(t));
      const eq = equation(w.tex);
      if (eq) {
        const full = eq.map((v) => v ?? String(w.gates[w.good]));
        expect(sameRatio([full[0], full[1]], [full[2], full[3]]), tag).toBe(true);
      }
      expect(new Set(w.gates.map((g) => write(String(g)))).size, tag).toBe(3);
      const slips = mistakes(w);
      for (const g of w.gates.filter((_, i) => i !== w.good))
        expect(
          slips.some((s) => equal(s, String(g))),
          `${tag}: ${g} is no slip of ${slips}`,
        ).toBe(true);
      for (const g of w.gates) expect(String(g).length, tag).toBeLessThanOrEqual(6);
      plain(w.say);
    }
    expect([...seen].sort()).toEqual([...KINDS].sort());
  });

  it('the real limits (N11): at most MAX in stake, reduce, expand; two factors ≤ 41 and three digits in product', () => {
    expect([MAX, FACTOR]).toEqual([72, 41]);
    for (const w of waves(40)) {
      const xs = numbersOf(w.tex);
      if (w.type === 'product') {
        for (const x of xs) expect(Number(x), w.tex).toBeLessThanOrEqual(FACTOR);
        expect(String(w.gates[w.good]).length, w.tex).toBeLessThanOrEqual(3);
      } else for (const x of xs) expect(compare(x, String(MAX)), w.tex).toBeLessThanOrEqual(0);
      // a 🔁 stake of the second level ends in « ,5 »; every other buoy is whole
      const right = String(w.gates[w.good]);
      if (w.type === 'stake' && /,/.test(right)) expect(right).toMatch(/^\d+,5$/);
      for (const g of w.gates) expect(String(g), w.tex).toMatch(w.type === 'stake' ? /^\d+(,5)?$/ : /^\d+$/);
    }
    // the second level's stake is the decimal one, the first level's a whole number
    for (let s = 1; s < 40; s += 1) {
      const [big, small] = [fairWave(rng(s), 'stake', { big: true }), fairWave(rng(s), 'stake', {})];
      expect(String(big.gates[big.good])).toMatch(/^\d+,5$/);
      expect(String(small.gates[small.good])).toMatch(/^\d+$/);
    }
  });

  it('a FACT for every buoy (never « wrong »), and every equality it writes is true', () => {
    let checked = 0;
    for (const w of waves(30))
      for (const line of roundOf(w).why) {
        expect(line).not.toMatch(/خطأ|خاطئ|غلط|undefined|NaN|null/);
        // the two numbers compared, never a method's name (gate B: « الجداءان مختلفان » told 🧭's rule on leg 1)
        if (w.type !== 'product') expect(line).not.toMatch(/الجداء|\\times/);
        const rest = line.replace(/\$[^$]*\$/g, '');
        plain(rest);
        expect(rest, line).not.toMatch(/\d\s*\/\s*\d/);
        expect(line.replace(/\{,\}/g, ','), line).not.toMatch(/\d{4}/);
        checked += trueEqualities(line);
      }
    expect(checked).toBeGreaterThan(300);
  });
});

describe('the numbers of the legs are the platform’s own', () => {
  const bank = readBank('aksiya-talis');
  it('no k of the legs is a number the bank writes', () => {
    const written = new Set([...bankNumbers(bank).keys()].filter((n) => /[,/]/.test(n)).map((n) => write(read(n))));
    expect(written.size).toBeGreaterThan(50);
    for (const k of [...KS, ...HALF_KS]) {
      expect(written.has(write(k)), k).toBe(false);
      expect(compare(k, '1')).toBe(-1);
    }
  });

  it('no pair of numbers a buoy shows (one of ten or more) stands on one line of the bank', () => {
    const pairs = new Set();
    for (const w of waves(40)) {
      const own = new Set(w.pairs.map((p) => [...p].sort().join(';')));
      expect([...own].sort(), w.tex).toEqual([...new Set(pairsShown(w.tex).map((p) => p.sort().join(';')))].sort());
      for (const key of own) pairs.add(key);
    }
    expect(pairs.size).toBeGreaterThan(60);
    for (const key of pairs) {
      const [a, b] = key.split(';');
      expect(linesWithBoth(bank, a, b), key).toEqual([]);
    }
  });
});
