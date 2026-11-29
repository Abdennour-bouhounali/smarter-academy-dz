import { describe, it, expect } from 'vitest';
import { FAMILIES, MISTAKES, makeQuestion, grade, complete, slotsOf } from './families';
// the lesson whose kit shows this family first, read to keep its world off the kit (a test may name a lesson)
import { NUMBERS, FIGURES } from '../../moyen/4am/handasa/khassiyat-talis/aksiya-talis/world/math';
import { TABLETS } from '../../moyen/4am/handasa/khassiyat-talis/aksiya-talis/world/tablets';

/** « كسران متساويان » (3am.m1.r08), the block of `aksiya-talis` in families.js — every question re-computed here. */
const item = '3am.m1.r08';
const F = FAMILIES[item];
const rng = (seed) => {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};
const gcd = (x, y) => (y ? gcd(y, x % y) : x);
/** The missing denominator of « a/b = c/▢ », found by trying every whole number — never the family's formula. */
const termApart = (a, b, c) => {
  for (let v = 1; v <= 1000; v += 1) if (a * v === b * c) return v;
  return NaN;
};
/** Two fractions equal, judged by reducing each one — what the student HOLDS. */
const reduce = (n, d) => [n / gcd(n, d), d / gcd(n, d)];
const same = (n, d, x, y) => reduce(n, d).join('/') === reduce(x, y).join('/');
const fr = (t) => [...String(t).matchAll(/\\frac\{(\d+)\}\{(\d+)\}/g)].map((m) => [Number(m[1]), Number(m[2])]);

/** Every group of the lesson's world (its cases and its practice figures), from 10 up. */
const GROUPS = (() => {
  const groups = [];
  const walk = (o) => {
    if (!o || typeof o !== 'object') return;
    const nums = Object.values(o)
      .filter((v) => typeof v === 'string' && /^-?\d+$/.test(v))
      .map((v) => Math.abs(Number(v)))
      .filter((x) => x >= 10);
    if (nums.length >= 2) groups.push(nums);
    Object.values(o).forEach(walk);
  };
  walk(NUMBERS);
  walk(FIGURES);
  return groups;
})();
const together = (xs) => {
  const big = [...new Set(xs.filter((x) => x >= 10))];
  return GROUPS.find((g) => big.filter((x) => g.includes(x)).length >= 2) ?? null;
};

describe('عُدّة الانطلاق — « كسران متساويان » (3am.m1.r08)', () => {
  it('is a family of the net with its revision card, no instrument, and the forms of its two levels', () => {
    expect(F.item).toBe(item);
    expect(F.labTool).toBe(null);
    expect(F.memo.length).toBeGreaterThanOrEqual(3);
    expect(F.forms).toEqual({ 1: ['complete', 'equal'], 2: ['sort', 'complete'] });
    expect(F.mistakes).toEqual(['add-not-times']);
    for (const m of F.mistakes) expect(MISTAKES[m], m).toBeTruthy();
    expect(['🔁', '🧭', '🔑', '📐', '🦋', '🔍']).not.toContain(F.icon);
  });

  it('« a/b = c/▢ »: a whole term computed apart, the slip of the difference added named, never equal to the truth', () => {
    for (let seed = 1; seed <= 400; seed += 1)
      for (const level of [1, 2]) {
        const first = seed % 5 === 0 && level === 1;
        const w = makeQuestion(rng(seed * 104729 + level), item, level, 'complete', { first });
        const { a, b, c } = w.calc;
        const v = termApart(a, b, c);
        expect(Number.isInteger(v), JSON.stringify(w.calc)).toBe(true);
        expect(w.tokens[0]).toEqual({ frac: [String(a), String(b)] });
        expect(w.tokens[2].frac[0]).toBe(String(c));
        expect(slotsOf(w.tokens).map((t) => t.slot)).toEqual(['v']);
        expect(complete(w, { v: String(v) })).toBe(true);
        expect(grade(w, { v: String(v) })).toEqual({ correct: true, mistake: null });
        const slip = c + (b - a);
        expect(slip, `the slip agrees with the truth (C17): ${JSON.stringify(w.calc)}`).not.toBe(v);
        expect(grade(w, { v: String(slip) })).toEqual({ correct: false, mistake: 'add-not-times' });
        expect(grade(w, { v: String(v + 1) }).correct).toBe(false);
        // the fraction turned upside down never gives a whole term: the family names its one slip only
        expect((a * c) % b).not.toBe(0);
        // both fractions reduce to one fraction (what he holds), and each can be reduced
        expect(same(a, b, c, v)).toBe(true);
        expect(gcd(a, b)).toBeGreaterThan(1);
        expect(gcd(c, v)).toBeGreaterThan(1);
        expect(a).toBeLessThan(b);
        expect(Math.max(b, v)).toBeLessThanOrEqual(first ? 8 : level === 1 ? 45 : 99);
        if (first) expect(b).toBeLessThanOrEqual(8);
        if (level === 2) expect(Math.max(b, v)).toBeGreaterThanOrEqual(20);
        expect(together([a, b, c, v, slip]), JSON.stringify(w.calc)).toBe(null);
        expect(w.prompt).not.toMatch(/\$|undefined|NaN/);
      }
  });

  it('the sort: three equalities on three fractions, true or not by reducing, the trap of the number added named', () => {
    const seen = new Set();
    for (let seed = 1; seed <= 300; seed += 1)
      for (const [level, form] of [
        [1, 'equal'],
        [2, 'sort'],
      ]) {
        const s = makeQuestion(rng(seed * 7919 + level), item, level, form);
        expect(s.gesture).toBe('sort');
        expect(s.cards).toHaveLength(3);
        expect(new Set(s.cards.map((k) => k.text)).size).toBe(3);
        expect(s.cards.some((k) => k.bin === 'yes') && s.cards.some((k) => k.bin === 'no')).toBe(true);
        const right = Object.fromEntries(s.cards.map((k) => [k.id, null]));
        for (const k of s.cards) {
          const [[n, d], [x, y]] = fr(k.text);
          expect(k.text).toMatch(/^\$\\frac\{\d+\}\{\d+\} = \\frac\{\d+\}\{\d+\}\$$/);
          const truth = same(n, d, x, y);
          expect(k.bin, k.text).toBe(truth ? 'yes' : 'no');
          right[k.id] = truth ? 'yes' : 'no';
          if (k.trap) {
            expect(k.trap).toBe('add-not-times');
            expect(x - n).toBe(y - d); // the same number added to both terms
            expect(truth).toBe(false);
            seen.add(k.trap);
          }
          expect(together([n, d, x, y]), k.text).toBe(null);
          expect(Math.max(d, y)).toBeLessThanOrEqual(level === 1 ? 46 : 100);
        }
        expect(grade(s, right)).toEqual({ correct: true, mistake: null });
        for (const k of s.cards.filter((c) => c.trap))
          expect(grade(s, { ...right, [k.id]: 'yes' })).toEqual({ correct: false, mistake: 'add-not-times' });
      }
    expect([...seen]).toEqual(['add-not-times']);
  });

  it('its worked example, its rules and its memo write only true equalities, by reducing', () => {
    const value = (t) =>
      // eslint-disable-next-line no-new-func
      Function(
        `return ${t
          .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))')
          .replace(/\\times/g, '*')
          .replace(/\\div/g, '/')};`,
      )();
    const check = (texts) => {
      let n = 0;
      for (const t of texts)
        for (const [, f] of t.matchAll(/\$([^$]+)\$/g)) {
          if (!f.includes('=') || /[A-Za-z]/.test(f.replace(/\\(frac|times|div)/g, ''))) continue;
          const sides = f.split('=').map(value);
          for (const x of sides) expect(Math.abs(x - sides[0]) < 1e-9, f).toBe(true);
          n += 1;
        }
      return n;
    };
    for (let seed = 1; seed <= 80; seed += 1)
      for (const level of [1, 2])
        for (const mistake of [null, ...F.mistakes]) {
          const e = F.example(rng(seed), level, { mistake });
          expect(e.steps).toHaveLength(4);
          expect(check(e.steps)).toBeGreaterThanOrEqual(3);
          if (mistake) {
            // the first step shows the slip on an UNEQUAL fraction, said in words, never with « = »
            const [[x, y], [p, q]] = fr(e.steps[0]);
            expect(same(x, y, p, q)).toBe(false);
            expect(e.steps[0]).toContain('لا يساوي');
          }
          expect(`${e.title} ${e.steps.join(' ')}`).not.toMatch(/undefined|NaN/);
        }
    expect(check([...F.rules.flatMap((r) => [r.text, r.example]), ...F.memo])).toBeGreaterThanOrEqual(5);
    // the rule cards revised on the board (`lessonScripts.test.js` reads `a`, `n`, `diff` as other checks): x/y = u/z
    for (const r of F.rules) {
      expect(r.check.x * r.check.z).toBe(r.check.y * r.check.u);
      expect(Object.keys(r.check).some((k) => ['a', 'n', 'diff'].includes(k))).toBe(false);
    }
  });

  it('measures what he HOLDS, never the lesson’s keys: no product named to decide, no rounding, no word of its tablets', () => {
    const examples = Array.from({ length: 20 }, (_, i) =>
      [null, ...F.mistakes].map((m) => JSON.stringify(F.example(rng(i + 1), 1 + (i % 2), { mistake: m }))),
    ).flat();
    const prompts = Array.from({ length: 40 }, (_, i) =>
      ['complete', 'equal', 'sort', 'complete'].map((form, j) =>
        JSON.stringify(makeQuestion(rng(i * 31 + j + 1), item, j < 2 ? 1 : 2, form)),
      ),
    ).flat();
    const all = [
      JSON.stringify({ ...F, make: null, example: null }),
      ...F.mistakes.map((m) => MISTAKES[m]),
      ...examples,
      ...prompts,
    ].join(' ');
    // C5 of the gate: neither the cross product nor rounded values as the way to decide; no key, no world
    expect(all).not.toMatch(
      /متصالب|جداء|مضبوط|مدوّر|مدور|مقرّب|تقريب|\\approx|توازي|يوازي|طالس|ترتيب|عكسي|نسبت|حبل|وتد|نيل|هرم|قناة/,
    );
    for (const t of Object.values(TABLETS)) expect(all).not.toContain(t.title);
  });
});
