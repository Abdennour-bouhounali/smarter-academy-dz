import { describe, it, expect } from 'vitest';
import { collisions, readBank } from '../../../../../../common/gameworld/kit/authoring/test/bank.js';
import { MINARET_SHADOW as MS } from './minaretShadow';
import { M1, write } from './numbers';
import { expectFigure, expectNone, expectSameForm, forbiddenAt, labelsOf, play, stepOf, stringsOf } from './test/rules';

const w = write;
/** The right answer of each step, from the numbers (never typed here). */
const RIGHT = {
  hourPick: { choice: 'ten' },
  triangle: { choice: 'SLE' },
  rectangle: { v: { kl: w(M1.KL), le: w(M1.LE) } },
  equality: { v: { le: w(M1.LE), a: w(M1.stick), b: w(M1.ten), ls: w(M1.LS) } },
  height: { v: { p: w(M1.KL), q: w(M1.LS), ks: w(M1.KS) } },
  fit: { v: { b: w(M1.balcony) }, choice: 'fit' },
  answer: { v: { ks: w(M1.KS), b: w(M1.balcony) } },
};
const GIVEN = [M1.stick, M1.ten, M1.five, M1.ground, M1.wall, M1.stairs, M1.riser].map(w);
const right = (id) => play(MS, id, RIGHT[id].v ?? {}, RIGHT[id].choice ?? null);
/** Every distractor of the design (§3.1), with the box it fills — each must get a fact. */
const WRONG = [
  ['hourPick', {}, 'five', /الخامسة/],
  ['hourPick', {}, 'any', /يتغيّر/],
  ['triangle', {}, 'SKW', /قدم الجدار/],
  ['triangle', {}, 'SKE', /مائل/],
  ['rectangle', { kl: '18', le: '18' }, null, /\$KL\$/],
  ['rectangle', { kl: w(M1.KL), le: '20,5' }, null, /\$LE\$/],
  ['equality', { ...RIGHT.equality.v, le: w(M1.wrong.slant) }, null, /ليس طولًا أفقيًّا/],
  ['equality', { ...RIGHT.equality.v, le: '16' }, null, /الطول الأفقيّ/],
  [
    'equality',
    { ...RIGHT.equality.v, a: w(M1.ten), b: w(M1.stick), ls: w(M1.wrong.LSflip) },
    null,
    /الارتفاع فوق الظلّ في الطرفين/,
  ],
  ['equality', { ...RIGHT.equality.v, b: w(M1.five), ls: w(M1.wrong.LS17) }, null, /الخامسة/],
  ['equality', { ...RIGHT.equality.v, a: '2,5' }, null, /مثلّث العصا/],
  ['equality', { ...RIGHT.equality.v, ls: '28,8' }, null, /الجداء المتصالب/],
  ['height', { p: '0', q: w(M1.LS), ks: w(M1.wrong.KSnoWall) }, null, /قدم الجدار/],
  ['height', { p: w(M1.KL), q: '18', ks: '20,5' }, null, /من المستطيل/],
  ['height', { ...RIGHT.height.v, ks: '25,5' }, null, /اجمع من جديد/],
  ['fit', { b: '2,32' }, 'fit', /عُشران/],
  ['fit', RIGHT.fit.v, 'low', /قارن العددين/],
  ['fit', RIGHT.fit.v, 'cant', /قارن به/],
  ['answer', { ks: w(M1.wrong.KS17), b: w(M1.balcony) }, null, /أكمل/],
];

describe('« ظلّ المئذنة » (mission 1), as data', () => {
  it('the paper holds the ten data, none late, and the two questions', () => {
    const marks = [...new Set(MS.paper.filter((p) => p.mark).map((p) => p.mark))];
    expect(marks.sort()).toEqual(MS.data.map((d) => d.id).sort());
    expect(MS.data).toHaveLength(10);
    expect(MS.data.some((d) => d.late)).toBe(false);
    expect(MS.paper.filter((p) => p.goal).map((p) => p.goal)).toEqual(MS.goals.map((g) => g.id));
    expect(MS.paper.filter((p) => p.mark === 'vertical')).toHaveLength(2);
    expect(MS).toMatchObject({ id: 'minaret-shadow', bem: false, scene: { kind: 'figure' }, minutes: 20 });
  });
  it('the chain holds: 1,2 m, the triangle SLE, the rectangle, LS = 22, KS = 24,5, the balcony 23,2', () => {
    for (const id of Object.keys(RIGHT)) expect(right(id).ok, id).toBe(true);
    expect(right('equality').lines.map((l) => l.tex)).toEqual([
      `\\dfrac{LS}{16{,}5} = \\dfrac{1{,}6}{1{,}2}`,
      'LS = 22\\ \\mathrm{m}',
    ]);
    expect(right('height').line.tex).toBe('KS = 2{,}5 + 22 = 24{,}5\\ \\mathrm{m}');
    expect(right('fit').line.tex).toBe('23{,}2 < 24{,}5');
    // the sum is accepted in either order
    expect(play(MS, 'height', { p: w(M1.LS), q: w(M1.KL), ks: w(M1.KS) }).ok).toBe(true);
    // the ratio may be written with other terms of the same value
    expect(play(MS, 'equality', { ...RIGHT.equality.v, a: '16', b: '12' }).ok).toBe(true);
  });
  it('every distractor gets its fact; the world builds the summit he typed', () => {
    for (const [id, v, choice, said] of WRONG) {
      const r = play(MS, id, v, choice);
      expect(r.ok, `${id} ${JSON.stringify(v)} ${choice}`).toBe(false);
      expect(r.said, id).toMatch(said);
      expect(r.said).not.toMatch(/خطأ/);
    }
    // the wall forgotten: the summit at 22, its ray reaches the wall's FOOT
    const foot = play(MS, 'height', { p: '0', q: w(M1.LS), ks: w(M1.wrong.KSnoWall) }).figure[0];
    expect(foot.points.S).toEqual([0, 22]);
    expect(foot.points.r0).toEqual([16.5, 0]);
    // the right height: its ray meets the wall at E
    expect(right('height').figure[0].points.r0).toEqual(foot.points.E);
    // the 17:00 stick: a summit of 15,7 whose ray lands on the street
    const low = play(MS, 'equality', { ...RIGHT.equality.v, b: w(M1.five), ls: w(M1.wrong.LS17) }).figure[0];
    expect(low.points.S).toEqual([0, 15.7]);
    expect(low.points.r0[1]).toBe(0);
    // the 17:00 ray drawn dashed through S misses E
    const five = play(MS, 'hourPick', {}, 'five').figure[0];
    expect(five.segments.find((s) => s.to === 'r0').dashed).toBe(true);
    expect(five.points.r0).not.toEqual(five.points.E);
    // a tinted wrong triangle, the right one with its parallel
    expect(play(MS, 'triangle', {}, 'SKW').figure[0].polygons[0].points).toEqual(['S', 'K', 'W']);
    expect(right('triangle').figure[0].segments.filter((s) => s.arrows === 1)).toHaveLength(2);
  });
  it("the classmate's copy: the 17:00 shadow on line ①; the lines after it hold", () => {
    const copy = stepOf(MS, 'copy');
    expect(copy.wrong).toBe('c1');
    expect(copy.lines.find((l) => l.id === 'c1').tex).toContain(`{${w(M1.five)}}`);
    expect(copy.lines.find((l) => l.id === 'c3').tex).toContain('15{,}7');
    copy.lines.filter((l) => l.id !== copy.wrong).forEach((l) => expect(l.holds.length).toBeGreaterThan(8));
    expect(copy.why).toMatch(/ليسا متوازيين/);
    expect(copy.fix.length).toBeGreaterThan(10);
    // 15,7 is under the balcony: the judgement the copy fails
    expect(Number(w(M1.wrong.KS17).replace(',', '.'))).toBeLessThan(Number(w(M1.balcony).replace(',', '.')));
  });
  it('no fact, sheet or figure of a step holds a value that step or a later one asks first', () => {
    const forbid = forbiddenAt(MS, RIGHT);
    const free = (id, opts) => forbid(id, opts).filter((x) => !GIVEN.includes(w(x)) && !GIVEN.includes(x));
    for (const s of MS.steps) {
      const texts = [s.sheet, s.ask, ...labelsOf(s.figure?.({ vals: {} }))];
      expectNone(texts, free(s.id), `${s.id} (sheet, ask, figure)`);
    }
    for (const [id, v, choice] of WRONG) {
      const r = play(MS, id, v, choice);
      const boxesRight = choice != null && Object.keys(v).length > 0;
      expectNone([r.said, ...labelsOf(r.figure)], free(id, { boxesRight }), `${id} fact`);
    }
    expectNone([MS.steps.find((s) => s.id === 'copy').why], free('copy'), 'copy');
  });
  it('no right option is told by the ask or found by its length', () => {
    for (const s of MS.steps.filter((x) => x.choices)) {
      expectSameForm(s, [RIGHT[s.id].choice]);
      const r = s.choices.find((c) => c.id === RIGHT[s.id].choice).text;
      expect(`${s.ask} ${s.sheet}`).not.toContain(r);
      (r.match(/\$[^$]+\$/g) ?? []).forEach((m) => expect(`${s.ask} ${s.sheet}`).not.toContain(m));
    }
  });
  it('every figure is a GeoFigure spec, its labels plain text', () => {
    expectFigure(MS.figure, 'first');
    // the minaret and, in an inset of its own scale, the stick (a thumbnail: no letter)
    expect(MS.figure).toHaveLength(2);
    expect(MS.figure[1].hidden.sort()).toEqual(Object.keys(MS.figure[1].points).sort());
    for (const s of MS.steps.filter((x) => x.figure)) expectFigure(s.figure({ vals: {} }), s.id);
    for (const [id, v, choice] of WRONG) {
      const f = play(MS, id, v, choice).figure;
      if (f) expectFigure(f, id);
    }
  });
  it('no « DA », no LaTeX with one backslash, no forbidden number; the bank and the other stories are clear', () => {
    const text = stringsOf(MS);
    expect(text).not.toMatch(/DA|خطأ في/);
    // a LaTeX command written with ONE backslash in a JS string loses it: « dfrac » alone
    expect(text).not.toMatch(/(?<!\\)(?:dfrac|mathrm|qquad)/);
    expect(text).not.toMatch(/142[,{]/);
    const bank = readBank('wadiya-idmajiya-talis');
    for (const pair of [
      [M1.LS, M1.KS],
      [M1.stick, M1.ten],
      [M1.wall, M1.LS],
      [M1.KS, M1.balcony],
      [M1.ground, M1.wall],
      [M1.stairs, M1.riser],
    ].map((p) => p.map(w)))
      expect(collisions(bank, pair).clear, pair.join(' ; ')).toBe(true);
    // the street was 18 m (LS 24): « 18 ; 24 » stood on a line of the bank (l2-005). As built: 16,5 m, LS 22 — free.
    expect(collisions(bank, [w(M1.ground), w(M1.LS)]).clear).toBe(true);
    expect(collisions(bank, [w(M1.ground), w(M1.KS)]).clear).toBe(true);
  });
});
