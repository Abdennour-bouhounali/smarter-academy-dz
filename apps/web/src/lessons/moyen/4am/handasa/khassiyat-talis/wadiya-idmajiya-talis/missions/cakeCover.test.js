import { describe, it, expect } from 'vitest';
import { collisions, readBank } from '../../../../../../common/gameworld/kit/authoring/test/bank.js';
import { CAKE_COVER as CC } from './cakeCover';
import { M3, write } from './numbers';
import {
  expectFigure,
  expectNone,
  expectSameForm,
  forbiddenAt,
  labelsOf,
  play,
  stands,
  stepOf,
  stringsOf,
} from './test/rules';

const w = write;
const RIGHT = {
  radius: { v: { r: Number(w(M3.r)) } },
  cut: { choice: 'section' },
  equality: { choice: 'SIM' },
  solve: { v: { h: w(M3.h) } },
  volume: { v: { r: Number(w(M3.r)), h: w(M3.h), v: w(M3.V) } },
  round: { v: { v: M3.Vround } },
  cover: { v: { n: 15200, d: 3 }, asks: [15200] },
  answer: { v: { h: w(M3.h), v: w(M3.V), a: M3.Vround } },
};
const GIVEN = [M3.H, M3.R, M3.D].map(w);
const right = (id) => play(CC, id, RIGHT[id].v ?? {}, RIGHT[id].choice ?? null);
const tries = stepOf(CC, 'tries');
const ctxOf = (worked, fails, data = []) => ({ vals: { tries: { worked, fails } }, data });
const WRONG = [
  ['radius', { r: Number(w(M3.D)) }, null, /قطر القالب/],
  ['radius', { r: 20 }, null, /نصف قطر القالب/],
  ['cut', {}, 'circles', /من الأعلى/],
  ['cut', {}, 'apart', /قطعة واحدة/],
  ['equality', {}, 'h', /تخترق/],
  ['equality', {}, 'io', /قطعة/],
  ['solve', { h: w(M3.SI) }, null, /SI/],
  ['solve', { h: '9' }, null, /فراغ/],
  ['solve', { h: '12' }, null, /تخترق/],
  ['volume', { r: 30, h: w(M3.h), v: w(M3.wrong.VD) }, null, /قطر القالب/],
  ['volume', { r: 15, h: w(M3.h), v: w(M3.wrong.Vflat) }, null, /225/],
  ['volume', { r: 15, h: w(M3.h), v: w(M3.wrong.Vthird) }, null, /لا ثلث/],
  ['volume', { r: 12, h: w(M3.h), v: '1368' }, null, /نصف قطر القالب/],
  ['volume', { r: 15, h: w(M3.SI), v: '6412,5' }, null, /\$h\$/],
  ['volume', { r: 15, h: w(M3.h), v: '2000' }, null, /احسبه من جديد/],
  ['round', { v: M3.wrong.V314round }, null, /3\{,\}14/],
  ['round', { v: M3.Vround + 1 }, null, /قرّب/],
  ['cover', { n: 15200, d: 1 }, null, /^الغطاء مخروط\.$/],
  ['cover', { n: 5066, d: 1 }, null, /نصف قطر قاعدته/],
  ['answer', { h: w(M3.h), v: w(M3.wrong.VD), a: M3.Vround }, null, /أكمل/],
];

describe('« الكعكة تحت الغطاء » (mission 3), as data', () => {
  it('three numbers on the card, the condition « touches » late, three questions; no « تلمس » on the card', () => {
    expect(CC.paper.filter((p) => p.mark).map((p) => p.mark)).toEqual(['H', 'R', 'D']);
    expect(CC.data.filter((d) => d.late).map((d) => d.id)).toEqual(['touch']);
    expect(CC.paper.map((p) => p.t).join('')).not.toMatch(/تلمس/);
    expect(CC.paper.filter((p) => p.goal).map((p) => p.goal)).toEqual(CC.goals.map((g) => g.id));
    expect(CC.paper.map((p) => p.t).join('')).toMatch(/قطره/);
    expect(CC.steps.some((s) => s.kind === 'connect')).toBe(false);
  });
  it('the chain holds: r = 15, the section, two routes, h = 9,5, V = 2137,5π ≈ 6715, V′ = 15200/3 π', () => {
    for (const id of Object.keys(RIGHT)) expect(right(id).ok, id).toBe(true);
    expect(play(CC, 'equality', {}, 'ANM').ok).toBe(true);
    expect(right('volume').line.tex).toBe('V = \\pi \\times 15^2 \\times 9{,}5 = 2137{,}5\\,\\pi');
    expect(right('cover').line.tex).toBe("V' = \\dfrac{15200}{3}\\,\\pi");
    // any fraction equal to 15200 / 3 is accepted
    expect(play(CC, 'cover', { n: 30400, d: 6 }).ok).toBe(true);
    // the right h: the cake TOUCHES the cover
    expect(M3.fit(M3.h)).toBe('touch');
  });
  it('the tries: the world puts any cake under the cover; « touches » is owed once a gap AND a pierce were seen', () => {
    const gap = tries.try(9, ctxOf([], []));
    expect(gap).toMatchObject({ ok: true });
    expect(gap.owe).toBeUndefined();
    expect(gap.lines[0].text.replace(/ /g, ' ')).toContain('h = 9');
    expect(gap.lines[0].text).toContain('فراغ');
    expect(gap.figure.points.M).toEqual([15, 9]);
    const pierce = tries.try(10, ctxOf([9], []));
    expect(pierce).toMatchObject({ ok: false, owe: 'touch' });
    expect(pierce.lines[0].text).toContain('تخترق');
    expect(tries.try(12, ctxOf([], [])).owe).toBeUndefined();
    expect(tries.try(5, ctxOf([], [12])).owe).toBe('touch');
    // no whole height lands on 9,5; every try returns lines and a figure, never a scene
    for (let n = 1; n <= tries.max; n += 1) {
      const r = tries.try(n, ctxOf([], []));
      expect(r.ok).toBe(n < 9.5);
      expect(r.lines).toHaveLength(1);
      expect(r.scene).toBeUndefined();
      expectFigure(r.figure, `try ${n}`);
    }
    expect(tries.ready(ctxOf([9], [10], ['H', 'R', 'D', 'touch']))).toBe(true);
    expect(tries.ready(ctxOf([9], [10], ['H', 'R', 'D']))).toBe(false);
    expect(tries.ready(ctxOf([5, 9], [], ['touch']))).toBe(false);
    expect(tries.ask({ vals: {} })).toMatch(/جرّب/);
  });
  it('every distractor gets its fact; the world draws the cake at the height it gives', () => {
    for (const [id, v, choice, said] of WRONG) {
      const r = play(CC, id, v, choice);
      expect(r.ok, `${id} ${JSON.stringify(v)} ${choice}`).toBe(false);
      expect(r.said, id).toMatch(said);
      expect(r.said).not.toMatch(/خطأ/);
    }
    expect(play(CC, 'equality', {}, 'h').figure.points.M).toEqual([15, 28.5]);
    // a right choice: its triangle tinted, the cake at its touching height, NO number on I, M or h (gate 2, note 14)
    const sim = play(CC, 'equality', {}, 'SIM').figure;
    expect(sim.polygons[0].points).toEqual(['S', 'I', 'M']);
    expect(sim.points.M).toEqual([15, 9.5]);
    expect(labelsOf(sim).some((l) => stands(M3.h).test(l))).toBe(false);
    expect(play(CC, 'equality', {}, 'ANM').figure.polygons[0].points).toEqual(['A', 'N', 'M']);
  });
  it("the classmate's copy: the diameter on line ③; ④ is refuted by the cover", () => {
    const copy = stepOf(CC, 'copy');
    expect(copy.wrong).toBe('c3');
    expect(copy.lines.find((l) => l.id === 'c3').tex).toContain('30^2');
    copy.lines.filter((l) => l.id !== copy.wrong).forEach((l) => expect(l.holds.length).toBeGreaterThan(8));
    expect(copy.ask).toContain(String(M3.wrong.VDround));
    expect(copy.ask).toContain(String(M3.coverRound));
    expect(M3.wrong.VDround).toBeGreaterThan(M3.coverRound);
  });
  it('no fact, sheet or figure of a step holds a value that step or a later one asks first', () => {
    const forbid = forbiddenAt(CC, RIGHT);
    const free = (id, o) => forbid(id, o).filter((x) => !GIVEN.includes(w(String(x))));
    for (const s of CC.steps) {
      const texts = [s.sheet, typeof s.ask === 'function' ? s.ask({ vals: {} }) : s.ask];
      texts.push(...labelsOf(s.figure?.({ vals: {} })));
      if (s.kind === 'review') texts.push(s.why, s.fix, ...s.lines.map((l) => l.holds));
      expectNone(texts, free(s.id), `${s.id} (sheet, ask, figure)`);
    }
    for (const [id, v, choice] of WRONG) {
      const r = play(CC, id, v, choice);
      expectNone([r.said, ...labelsOf(r.figure)], free(id), `${id} fact`);
    }
  });
  it('no right option is told by the ask or found by its length (two right equalities among four)', () => {
    expectSameForm(stepOf(CC, 'equality'), ['SIM', 'ANM']);
    expect(stepOf(CC, 'cut').choices.every((c) => c.figure)).toBe(true);
    for (const s of CC.steps.filter((x) => x.choices))
      for (const c of s.choices.filter((x) => x.tex)) expect(`${s.ask} ${s.sheet}`).not.toContain(c.tex);
  });
  it('every figure is a GeoFigure spec (the solids with the ellipses of delta B8), its labels plain text', () => {
    expectFigure(CC.figure, 'first');
    expect(CC.figure.ellipses).toHaveLength(3);
    for (const s of CC.steps.filter((x) => x.figure)) expectFigure(s.figure({ vals: {} }), s.id);
    for (const c of stepOf(CC, 'cut').choices) {
      expectFigure(c.figure, c.id);
      expect(c.figure.maxWidth).toBe(180);
      // a thumbnail draws the shape only
      expect(c.figure.hidden.sort()).toEqual(Object.keys(c.figure.points).sort());
    }
  });
  it('142,5 is never written; no « DA », no lost backslash; the pairs clear the bank', () => {
    const facts = WRONG.map(([id, v, choice]) => play(CC, id, v, choice).said);
    const text = `${stringsOf(CC)} ${facts.join(' ')}`;
    expect(stands(M3.wrong.Vflat).test(text)).toBe(false);
    expect(text).not.toMatch(/DA/);
    expect(text).not.toMatch(/(?<!\\)(?:dfrac|mathrm|qquad)/);
    const bank = readBank('wadiya-idmajiya-talis');
    for (const pair of [
      [M3.H, M3.R],
      [M3.h, M3.SI],
      [M3.V, M3.Vround],
      [M3.wrong.VD, M3.wrong.VDround],
      [M3.cover, M3.coverRound],
    ].map((p) => p.map(w)))
      expect(collisions(bank, pair).clear, pair.join(' ; ')).toBe(true);
    // REPORTED (2026-11-28): « 15 ; 30 » (r, D) stands on a line of a unit-1 story (ikhtizal-kasr); kept (§4.3 « remains »)
    expect(collisions(bank, [w(M3.r), w(M3.D)]).storyLines.join()).toMatch(/ikhtizal-kasr/);
  });
});
