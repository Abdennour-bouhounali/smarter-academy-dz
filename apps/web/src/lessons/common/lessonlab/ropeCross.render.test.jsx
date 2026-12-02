import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import * as TH from '@smarter-academy/core/arithmetic/thales.js';
import { toNumber } from '@smarter-academy/core/arithmetic/linear.js';
import RopeCross, { crossDrawing, knotOf } from './tools/RopeCross';
import { ropeCrossOf, CROSS_COS, QUESTS, observe, luckyPair } from './logic';
import { TOOLS, toolsFor, clampFor } from './registry';
import { VW, VH } from './kit';
import { TABLETS } from '../../moyen/4am/handasa/khassiyat-talis/aksiya-talis/world/tablets';

const noop = () => {};
const draw = (a, b, start) =>
  renderToString(
    <RopeCross a={a} b={b} start={start} play={noop} report={noop} range={{ a: [2, 20], b: [2, 20] }} />,
  ).replaceAll('<!-- -->', '');
const svgOf = (html) => html.slice(html.indexOf('<svg'), html.indexOf('</svg>'));
const nums = (html, attr) =>
  [...svgOf(html).matchAll(new RegExp(` ${attr}="([-\\d.]+)"`, 'g'))].map((m) => Number(m[1]));
const tile = TOOLS.find((t) => t.id === 'rope-cross');

describe('مختبري — « الحبلان المتقاطعان » stands on the lesson’s one law', () => {
  it('its verdict is the core law’s: parallel exactly when m/a = n/b SIGNED (equal ratios AND the same side of A)', () => {
    let par = 0;
    let order = 0;
    for (let a = 2; a <= 12; a += 1)
      for (let b = 2; b <= 12; b += 1)
        for (let m = -a; m < a; m += 1)
          for (let n = -b; n < b; n += 1) {
            if (!m || !n) continue;
            const X = ropeCrossOf(a, b, m, n);
            expect(X.parallel, `${a} ${b} ${m} ${n}`).toBe(m * b === n * a);
            // the carried rope reaches the line exactly when the lines are parallel — never otherwise
            expect(X.fact === 'on', `${a} ${b} ${m} ${n}`).toBe(X.parallel);
            expect(X.meets).toBe(!X.parallel);
            if (X.parallel) par += 1;
            if (!X.parallel && Math.abs(m) * b === Math.abs(n) * a) order += 1; // equal lengths' ratios, other sides
          }
    expect(par).toBeGreaterThan(100);
    expect(order).toBeGreaterThan(100);
    expect(CROSS_COS).toBe('4/5');
  });

  it('where the lines meet is the core’s exact point, its distance from A rounded to the metre', () => {
    for (const [a, b, m, n] of [
      [12, 9, 8, 7],
      [12, 9, 8, -6],
      [20, 19, 10, 9],
      [6, 8, -2, 5],
    ]) {
      const X = ropeCrossOf(a, b, m, n);
      const I = TH.meet({ b: a, bp: m, c: b, cp: n });
      expect(I).not.toBe(null);
      expect(X.OI).toBe(Math.round(Math.sqrt(toNumber(TH.meetDistance2(I, CROSS_COS)))));
    }
    expect(ropeCrossOf(12, 9, 8, 6).meets).toBe(false);
  });

  it('a knot is never A, and stays on its line', () => {
    expect(knotOf(0.2, 9, 1)).toBe(1);
    expect(knotOf(-0.3, 9, -1)).toBe(-1);
    expect(knotOf(40, 9)).toBe(8);
    expect(knotOf(-40, 9)).toBe(-4); // half the rope behind A
  });
});

describe('مختبري — « الحبلان المتقاطعان » draws what the law says', () => {
  it('opens on a cut that is not parallel: the M handle calling the hand, no ring', () => {
    const html = draw(12, 9);
    expect(html).toContain('data-ll-cross="12:9" data-m="6" data-n="8"');
    expect(html).toContain('data-parallel="no"');
    expect(html).toContain('ll-pulse');
    expect(html).not.toContain('data-ll-cross-ring');
    // a knot every metre, from half its rope behind A to its end: 19 on (AB) (−6 … 12), 14 on (AC) (−4 … 9)
    expect((html.match(/data-ll-cross-knot="m"/g) ?? []).length).toBe(19);
    expect((html.match(/data-ll-cross-knot="n"/g) ?? []).length).toBe(14);
    expect(svgOf(html)).not.toMatch(/\\|\$/);
  });

  it('nested and parallel: the rope reaches (BC), a gold ring, the green chip — and no meeting written', () => {
    const html = draw(12, 9, { m: 8, n: 6, moved: true, found: ['8:6'] });
    expect(html).toContain('data-fact="on" data-parallel="yes"');
    expect(html).toContain('data-ll-cross-ring');
    expect(html).toContain('data-ll-cross-verdict="on"');
    expect(html).toContain('ll-chip--good');
    expect(html).not.toContain('data-ll-cross-meet-at');
    expect(html).not.toContain('ll-pulse');
    const D = crossDrawing(12, 9, 8, 6);
    expect(Math.hypot(D.rope.end[0] - D.rope.line[0], D.rope.end[1] - D.rope.line[1])).toBeLessThan(1e-6);
  });

  it('both knots behind A: parallel too; one behind and one in front, the same lengths: the rope stops short, they meet', () => {
    expect(draw(12, 9, { m: -4, n: -3, moved: true })).toContain('data-fact="on" data-parallel="yes"');
    const html = draw(12, 9, { m: 4, n: -3, moved: true });
    expect(html).toContain('data-fact="short" data-parallel="no"');
    expect(html).toContain('data-ll-cross-gap');
    expect(html).toContain('data-ll-cross-prolong');
    expect(html).toContain(`data-ll-cross-meet-at="${ropeCrossOf(12, 9, 4, -3).OI}"`);
    expect(html).toContain('ll-chip--warm');
  });

  it('a cut nearer (BC) at N: the rope passes the line, in violet', () => {
    const html = draw(12, 9, { m: 8, n: 7, moved: true });
    expect(html).toContain('data-fact="over"');
    expect(html).toContain('data-ll-cross-over');
    expect(html).toContain('ll-chip--jam');
    expect(html).not.toMatch(/#f87171|#ef4444|خطأ|خاطئ|غلط/);
  });

  it('keeps every mark inside the drawing, whatever the triangle and the knots', () => {
    for (const [a, b, start] of [
      [2, 2, null],
      [20, 20, { m: -20, n: 19, moved: true }],
      [20, 2, { m: 19, n: -2, moved: true }],
      [2, 20, { m: -2, n: 1, moved: true }],
      [20, 20, { m: 1, n: 19, moved: true }],
      [20, 20, { m: 19, n: 1, moved: true }],
      [7, 20, { m: 99, n: -99 }],
    ]) {
      const html = draw(a, b, start);
      const m = Number(html.match(/data-m="(-?\d+)"/)[1]);
      const n = Number(html.match(/data-n="(-?\d+)"/)[1]);
      expect(m).not.toBe(0);
      expect(m).toBeGreaterThanOrEqual(-Math.floor(a / 2));
      expect(m).toBeLessThanOrEqual(a - 1);
      expect(n).toBeGreaterThanOrEqual(-Math.floor(b / 2));
      expect(n).toBeLessThanOrEqual(b - 1);
      for (const x of [...nums(html, 'x'), ...nums(html, 'cx'), ...nums(html, 'x1'), ...nums(html, 'x2')]) {
        expect(x, `${a} ${b} ${JSON.stringify(start)}`).toBeGreaterThanOrEqual(-0.5);
        expect(x, `${a} ${b} ${JSON.stringify(start)}`).toBeLessThanOrEqual(VW + 0.5);
      }
      for (const y of [...nums(html, 'y'), ...nums(html, 'cy'), ...nums(html, 'y1'), ...nums(html, 'y2')]) {
        expect(y, `${a} ${b} ${JSON.stringify(start)}`).toBeGreaterThanOrEqual(-0.5);
        expect(y, `${a} ${b} ${JSON.stringify(start)}`).toBeLessThanOrEqual(VH + 0.5);
      }
    }
  });
});

describe('مختبري — « الحبلان المتقاطعان »: its tile, its quests, its lesson', () => {
  it('is the instrument of « الخاصية العكسية », never before it; lesson 1 of the unit does not list it', () => {
    expect(toolsFor('aksiya-talis').mine.map((t) => t.id)).toEqual(['rope-cross']);
    expect(toolsFor('aksiya-talis').all.map((t) => t.id)).toContain('rope'); // lesson 1's, in the cabinet
    expect(toolsFor('talis-hisab-atwal').all.map((t) => t.id)).not.toContain('rope-cross');
    expect(toolsFor('aksiya-talis', { earlierOnly: true }).all.map((t) => t.id)).not.toContain('rope-cross');
    expect(tile.needs).toBe('ab');
    expect(tile.range).toEqual({ a: [2, 20], b: [2, 20] });
    expect(QUESTS['rope-cross'].length).toBeGreaterThanOrEqual(2);
  });

  it('ticks a quest only when the hand has MADE the thing', () => {
    expect(observe('rope-cross', { a: 12, b: 9, m: -4, n: -3 }, new Set())).toEqual([]); // the hand never moved
    expect(observe('rope-cross', { a: 12, b: 9, m: -4, n: -3, moved: true, found: ['-4:-3'] }, new Set())).toEqual([
      'behind',
    ]);
    expect(observe('rope-cross', { a: 12, b: 9, m: 8, n: 6, moved: true, found: ['-4:-3', '8:6'] }, new Set())).toEqual(
      ['two'],
    );
    expect(observe('rope-cross', { a: 12, b: 9, m: 4, n: -3, moved: true, found: [] }, new Set())).toEqual([]);
    const far = ropeCrossOf(20, 19, 10, 9);
    expect(far.OI).toBeGreaterThan(100);
    expect(observe('rope-cross', { a: 20, b: 19, m: 10, n: 9, moved: true }, new Set())).toEqual(['far']);
  });

  it('the dice gives numbers it can show, with a parallel cut on whole knots', () => {
    let s = 11;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let i = 0; i < 200; i += 1) {
      const p = luckyPair(tile, rand);
      expect(clampFor(tile, p.a, p.b)).toEqual(p);
    }
  });

  it('names no key of its lesson: no ratio, no order, no product, no word of its tablets, no error', () => {
    const src = readFileSync(new URL('./tools/RopeCross.jsx', import.meta.url), 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      '',
    );
    const said = [tile.name, tile.hint, ...QUESTS['rope-cross'].map((q) => q.text), src].join(' ');
    expect(said).not.toMatch(/طالس|عكسي|ترتيب|نسب|متصالب|جداء|مضبوط|مدو|مقرّب|\\frac|\\dfrac|خطأ|خاطئ|غلط/);
    for (const t of Object.values(TABLETS)) expect(said).not.toContain(t.title);
    for (const start of [null, { m: 4, n: -3, moved: true }, { m: 8, n: 6, moved: true }])
      expect(draw(12, 9, start)).not.toMatch(/طالس|عكسي|ترتيب|نسب|\\frac|\\dfrac/);
    // light: no fixed night colour in its drawing, only the palette
    expect(src).not.toMatch(/#[0-9a-fA-F]{3,6}\b/);
    expect(src).not.toMatch(/<img|\.png|\.jpg/);
  });
});
