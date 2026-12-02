import { describe, it, expect } from 'vitest';
import { rng } from '../../../../../../common/gameworld/kit/random';
import { plain, trueEqualities } from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import { alone, linesWithBoth, readBank } from '../../../../../../common/gameworld/kit/authoring/test/bank.js';
import { GENERATORS, LEG_MIX, LEGS, MAX, SPARE, THINK, fairWave, gateOption, isRight, roundOf } from './run';
import { K1, K2, K3, equal, over, times, write } from './math';

const KINDS = Object.keys(GENERATORS);
/** Every wave of every kind, at both levels of numbers, over many seeds. */
const waves = (seeds = 60) =>
  KINDS.flatMap((kind) =>
    [{}, { big: true }].flatMap((params) =>
      Array.from({ length: seeds }, (_, s) => fairWave(rng((s + 1) * 7919 + kind.length), kind, params)),
    ),
  );

/** An arithmetic term of the calculation, « 4 + 5 », « 8 \\times 9 », « 5 - 2 » → its value, computed HERE. */
function term(t) {
  const s = t.replace(/\\times/g, '*').replace(/\s+/g, '');
  expect(s, t).toMatch(/^[\d+*-]+$/);
  return s
    .split('+')
    .map((x) => x.split('-').map((y) => y.split('*').reduce((a, b) => a * Number(b), 1)))
    .map(([first, ...rest]) => rest.reduce((a, b) => a - b, first))
    .reduce((a, b) => a + b, 0);
}
/**
 * What the calculation shows, read from the formula: { kind, numbers… } — and the right buoy and the real mistakes of
 * THAT calculation, recomputed HERE from the formula (never from the generator's data).
 */
function readTex(tex) {
  let m = /^\\dfrac\{([^}]+)\}\{([^}]+)\} \\times (\d+)\\sqrt\{(\d+)\} = \\square\\sqrt\{(\d+)\}$/.exec(tex);
  if (m) {
    const [k, n, c] = [term(m[1]), term(m[2]), Number(m[3])];
    expect(m[4]).toBe(m[5]);
    return { right: write(over(String(k * c), String(n))), slips: [write(over(String(c), String(n))), String(k * c)] };
  }
  m = /^\\dfrac\{([^}]+)\}\{([^}]+)\} \\times (\d+) = \\square$/.exec(tex);
  if (m) {
    const [num, den, L] = [term(m[1]), term(m[2]), Number(m[3])];
    const right = write(over(String(num * L), String(den)));
    const sum = /\+/.exec(m[2]);
    const diff = /^(\d+) - (\d+)$/.exec(m[2]);
    if (sum || diff) {
      // a point of a segment: p over p + q (inside) or over |p − q| (outside)
      const [x, y] = (sum ? m[2].split('+') : [diff[1], diff[2]]).map((v) => Number(v.trim()));
      const q = sum ? (x === num ? y : x) : x === num ? y : x;
      const slips = [write(over(String(num * L), String(q))), write(over(String(q * L), String(den)))];
      if (sum) slips.push(write(over(String(L), String(den))));
      else slips.push(write(over(String(num * L), String(num + q))));
      return { right, slips };
    }
    // the k-th of n parts: L ÷ n (k forgotten), k × L ÷ (n − 1) (the parallels counted)
    return { right, slips: [write(over(String(L), String(den))), write(over(String(num * L), String(den - 1)))] };
  }
  m = /^\\dfrac\{(\d+) \\times (\d+)\}\{(\d+)\} = \\square$/.exec(tex);
  if (m) {
    const [x, y, a] = m.slice(1).map(Number);
    return {
      right: write(over(String(x * y), String(a))),
      slips: [write(over(String(a * y), String(x))), String(x + y - a)],
    };
  }
  m = /^(\d+) \\div (\d+) = \\square$/.exec(tex);
  if (m) {
    const [L, n] = m.slice(1).map(Number);
    return {
      right: write(over(String(L), String(n))),
      slips: [write(over(String(L), String(n - 1))), String(Math.floor(L / n)), String(Math.floor(L / n) + 1)],
    };
  }
  m = /^(\d+)\^2 \+ (\d+)\^2 = \\square$/.exec(tex);
  if (m) {
    const [a, b] = m.slice(1).map(Number);
    return {
      right: String(a * a + b * b),
      slips: [String((a + b) ** 2), String(b * b - a * a), String(2 * a + 2 * b)],
    };
  }
  return null;
}
/** Every number the calculation writes. */
const numbersOf = (tex) => [...tex.replace(/\^2/g, '').matchAll(/\d+/g)].map((m) => m[0]);
/** The pairs the calculation shows: two different numbers of which one is ten or more — recomputed HERE. */
const pairsShown = (tex) => {
  const xs = numbersOf(tex);
  return xs
    .flatMap((x, i) => xs.slice(i + 1).map((y) => [x, y]))
    .filter(([x, y]) => x !== y && Math.max(Number(x), Number(y)) >= 10);
};

describe('the felucca’s legs of « إنشاءات هندسية وتطبيقات خاصية طالس »', () => {
  it('two legs on a route of three docks: from the field after 🪢, from the river after ⚖️ — four buoys each', () => {
    expect(LEGS).toHaveLength(3);
    expect(LEGS[1]).toBeUndefined();
    for (const [i, key] of [
      [0, K1],
      [2, K2],
    ]) {
      const leg = LEGS[i];
      expect(leg.total).toBe(4);
      expect(leg.levels).toHaveLength(1);
      for (let k = 0; k < 8; k += 1) {
        const r = leg.round(1, rng(i * 31 + k + 1), k);
        expect(r.options).toHaveLength(3);
        expect(r.why).toHaveLength(3);
        expect(r.right).toBeGreaterThanOrEqual(0);
        expect(r.seconds).toBe(THINK[LEG_MIX[i][k % LEG_MIX[i].length][0]] + SPARE);
      }
      for (const [kind, params] of LEG_MIX[i]) expect(fairWave(rng(5), kind, params).key).toBe(key);
      plain(leg.text.title);
    }
    expect(JSON.stringify(LEGS.filter(Boolean).map((l) => l.text))).not.toMatch(/خطأ|خاطئ|غلط/);
  });

  it('the kinds are the design’s: two for 🪢, two for ⚖️, three for 📏 (the practice ladder only)', () => {
    const byKey = {};
    for (const kind of KINDS)
      byKey[fairWave(rng(3), kind, {}).key] = [...(byKey[fairWave(rng(3), kind, {}).key] ?? []), kind];
    expect(byKey).toEqual({ [K1]: ['part', 'lot'], [K2]: ['inside', 'outside'], [K3]: ['fourth', 'hyp', 'rootPart'] });
  });

  it('every buoy is ONE bare calculation: « أكمل », the calculation with its box, no letter, no figure', () => {
    for (const w of waves(30)) {
      const r = roundOf(w);
      expect(w.say).toBe('أكمل');
      expect(r).not.toHaveProperty('figure');
      expect(w.tex.replace(/\\[a-z]+/g, ''), w.tex).not.toMatch(/[A-Za-z]|[؀-ۿ]|\$/);
      expect(w.tex, w.tex).toContain('\\square');
    }
  });

  it('every buoy: exactly ONE right gate — the one the calculation gives — and the wrong ones are REAL mistakes', () => {
    const seen = new Set();
    for (const w of waves()) {
      seen.add(w.type);
      const tag = `${w.type} ${w.tex} ${JSON.stringify(w.gates)}`;
      const read = readTex(w.tex);
      expect(read, tag).toBeTruthy();
      expect(
        w.gates.filter((g) => isRight(w, g)),
        tag,
      ).toHaveLength(1);
      expect(write(String(w.gates[w.good])), tag).toBe(read.right);
      expect(new Set(w.gates.map((g) => write(String(g)))).size, tag).toBe(3);
      for (const g of w.gates.filter((_, i) => i !== w.good)) {
        expect(equal(String(g), read.right), tag).toBe(false);
        expect(
          read.slips.some((s) => equal(s, String(g))),
          `${tag}: ${g} is no mistake of ${read.slips}`,
        ).toBe(true);
      }
      for (const g of w.gates) {
        expect(String(g).length, tag).toBeLessThanOrEqual(6);
        expect(String(g), tag).toMatch(/^\d+(,\d{1,2})?$/);
      }
      // the right buoy looks like its calculation: a short decimal for one of n parts, a whole number elsewhere
      expect(String(w.gates[w.good]), tag).toMatch(w.type === 'lot' ? /^\d+,\d$/ : /^\d+$/);
    }
    expect([...seen].sort()).toEqual([...KINDS].sort());
  });

  it('the design’s examples are what its kinds compute, and their slips are the listed ones', () => {
    const ex = {
      '\\dfrac{4}{9} \\times 36 = \\square': ['16', ['4', '18']],
      '\\dfrac{5}{6} \\times 42 = \\square': ['35', ['7', '42']],
      '33 \\div 6 = \\square': ['5,5', ['6,6', '5', '6']],
      '29 \\div 5 = \\square': ['5,8', ['7,25', '5', '6']],
      '\\dfrac{4}{4 + 5} \\times 18 = \\square': ['8', ['14,4', '10', '2']],
      '\\dfrac{3}{3 + 8} \\times 22 = \\square': ['6', ['8,25', '16', '2']],
      '\\dfrac{5}{5 - 2} \\times 9 = \\square': ['15', ['22,5', '6', '45/7']],
      '\\dfrac{3}{7 - 3} \\times 12 = \\square': ['9', ['36/7', '21', '3,6']],
      '\\dfrac{8 \\times 9}{6} = \\square': ['12', ['6,75', '11']],
      '\\dfrac{4 \\times 15}{10} = \\square': ['6', ['37,5', '9']],
      '4^2 + 7^2 = \\square': ['65', ['121', '33', '22']],
      '3^2 + 8^2 = \\square': ['73', ['121', '55', '22']],
      '\\dfrac{3}{4} \\times 8\\sqrt{5} = \\square\\sqrt{5}': ['6', ['2', '24']],
      '\\dfrac{2}{3} \\times 9\\sqrt{7} = \\square\\sqrt{7}': ['6', ['3', '18']],
    };
    for (const [tex, [right, slips]] of Object.entries(ex)) {
      const r = readTex(tex);
      expect(r.right, tex).toBe(right);
      expect(r.slips, tex).toEqual(slips);
    }
  });

  it('MENTAL numbers: every number a calculation writes is at most MAX; none is lesson 1’s 28', () => {
    for (const w of waves(40))
      for (const x of numbersOf(w.tex)) {
        expect(Number(x), w.tex).toBeLessThanOrEqual(MAX);
        expect(x, w.tex).not.toBe('28');
      }
    expect(waves(40).some((w) => /\\dfrac\{2\}\{7\}/.test(w.tex))).toBe(false);
  });

  it('the second level draws bigger numbers than the first (`{ big: true }`)', () => {
    const biggest = (kind, params) =>
      Math.max(
        ...Array.from({ length: 40 }, (_, s) => fairWave(rng((s + 1) * 211 + kind.length), kind, params)).flatMap((w) =>
          numbersOf(w.tex).map(Number),
        ),
      );
    for (const kind of KINDS) expect(biggest(kind, { big: true }), kind).toBeGreaterThan(biggest(kind, {}));
  });

  it('a FACT for every buoy (never « wrong »), and every equality it writes is true', () => {
    let checked = 0;
    for (const w of waves(30)) {
      const r = roundOf(w);
      for (const line of r.why) {
        expect(line, w.tex).toBeTruthy();
        expect(line).not.toMatch(/خطأ|خاطئ|غلط|undefined|NaN|null/);
        const rest = line.replace(/\$[^$]*\$/g, '');
        plain(rest);
        expect(rest, line).not.toMatch(/\d\s*\/\s*\d/);
        checked += trueEqualities(line);
      }
    }
    expect(checked).toBeGreaterThan(300);
  });

  it('a gate is drawn over a real bar when it is a fraction', () => {
    expect(gateOption('4/7')).toEqual({ tex: '\\dfrac{4}{7}' });
    expect(gateOption(21)).toEqual({ t: '21' });
    expect(gateOption('5,5')).toEqual({ t: '5,5' });
    expect(equal(times('4/9', '36'), '16')).toBe(true);
  });
});

describe('the numbers of the legs are the platform’s own', () => {
  const bank = readBank('inshaat-talis');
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

  it('no wave reproduces a sheet: no sheet holds all its numbers of ten or more with its answer (the sheet-level check)', () => {
    // the sheet-level check (design §6, C12) — `kit/authoring/test/bank.js › sheetCollisions` once the main session adds it
    const seen = new Map();
    for (const w of waves(40)) {
      const right = String(w.gates[w.good]);
      const values = [...new Set([...numbersOf(w.tex), right])].filter((x) => /,/.test(x) || Number(x) >= 10);
      if (values.length < 2) continue;
      const key = values.sort().join(' ');
      if (seen.has(key)) continue;
      seen.set(key, true);
      const hit = bank.sheets.filter((s) => values.every((x) => alone(x).test(s.body)));
      expect(
        hit.map((s) => s.file),
        `${w.tex} → ${right}`,
      ).toEqual([]);
    }
    expect(seen.size).toBeGreaterThan(40);
  });
});
