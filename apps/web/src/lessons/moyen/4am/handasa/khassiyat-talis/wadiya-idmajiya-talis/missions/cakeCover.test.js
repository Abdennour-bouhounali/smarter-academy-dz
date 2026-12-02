import { describe, it, expect } from 'vitest';
import { CAKE_COVER as CC } from './cakeCover';
import { M2S, read, write } from './numbers';
import { expectNone, expectSameForm, forbiddenAt, play, stands, stepOf, stringsOf } from './test/rules';

const w = write;
const ctx = () => ({ vals: {}, data: [], plan: [], fails: 0 });
/** The right answer of each step, from the numbers (never typed here). */
const RIGHT = {
  radius: { v: { r: w(M2S.r) }, asks: [M2S.r] },
  cut: { choice: 'axis' },
  equality: { choice: 'SIM' },
  solve: { v: { h: w(M2S.h) }, asks: [M2S.h] },
  volume: { v: { r: w(M2S.r), h: w(M2S.h), v: w(M2S.V) }, asks: [M2S.V] },
  round: { v: { v: String(M2S.Vround) }, asks: [M2S.Vround] },
  cover: { v: { n: '15200', d: '3' }, asks: [M2S.cover] },
  answer: { v: { h: w(M2S.h), v: w(M2S.V), a: String(M2S.Vround) }, asks: [] },
};
const right = (id) => play(CC, id, RIGHT[id].v ?? {}, RIGHT[id].choice ?? null, ctx());

describe('mission 2 BUILT — « الكعكة تحت الغطاء » (design v9.1)', () => {
  it('is built on the set « cake » and its law; the paper is the WHOLE statement; 25 minutes; mission 2', () => {
    expect(CC.set.id).toBe('cake');
    expect(typeof CC.set.law.axialFace).toBe('function');
    expect([CC.title, CC.minutes, CC.bem]).toEqual(['المهمّة 2', 25, false]);
    const paper = CC.paper.map((p) => p.t).join('');
    for (const n of [M2S.H, M2S.R, M2S.D]) expect(stands(n).test(paper), `the paper holds ${w(n)}`).toBe(true);
    // not baked yet (gate 6, condition 1); M on the cover is said (nothing withheld)
    expect(paper).toMatch(/تريد سارة أن تخبز/);
    expect(paper).toMatch(/على الغطاء/);
    for (const id of ['cone', 'SO', 'OA', 'cyl', 'base', 'D', 'touch'])
      expect(
        CC.paper.some((p) => p.mark === id),
        id,
      ).toBe(true);
    expect(CC.data.map((d) => d.id)).toEqual(['cone', 'SO', 'OA', 'cyl', 'base', 'D', 'touch']);
    expect(CC.data.some((d) => d.late)).toBe(false);
  });
  it('the world shows the SAME numbers on their things; the legend lists S, O, A, I, M, N (I: IO = h)', () => {
    const t = CC.set.law.statementLabels().map((l) => l.text);
    for (const n of [M2S.H, M2S.R, M2S.D]) expect(t).toContain(`${w(n)} cm`);
    expect(t).toContain('؟');
    expect(CC.points.map((p) => p.id)).toEqual(['S', 'O', 'A', 'I', 'M', 'N']);
    expect(CC.points.find((p) => p.id === 'I').text).toContain('$IO = h$');
    for (const p of CC.points) expectNone([p.text], [M2S.h, M2S.SI, M2S.r], p.id);
  });
  it('the paper never waits for the world: no scene step, no act, no gate', () => {
    expect(CC.steps.every((x) => ['data', 'goal', 'work', 'review'].includes(x.kind))).toBe(true);
    expect(CC.steps.some((x) => x.needs || x.ready || x.act)).toBe(false);
    expect(CC.steps.map((s) => s.id)).toEqual([
      'data',
      'goal',
      'radius',
      'cut',
      'equality',
      'solve',
      'volume',
      'round',
      'cover',
      'copy',
      'answer',
    ]);
  });
  it('the radius: 15; the mould’s diameter gets its fact', () => {
    expect(right('radius').ok).toBe(true);
    expect(play(CC, 'radius', { r: w(M2S.D) }).said).toMatch(/قطر القالب، ونصف القطر نصفه/);
    expect(play(CC, 'radius', { r: '20' }).ok).toBe(false);
  });
  it('the figure: the axial section; the horizontal cut and the top view each get their fact; one form', () => {
    expect(right('cut').ok).toBe(true);
    expect(play(CC, 'cut', {}, 'flat').said).toMatch(/لا تُظهران الارتفاعين/);
    expect(play(CC, 'cut', {}, 'top').said).toMatch(/من الأعلى/);
    expectSameForm(stepOf(CC, 'cut'), ['axis']);
  });
  it('the equality: two routes are right; h over SO and SI over IO get their facts', () => {
    expect(right('equality').ok).toBe(true);
    expect(play(CC, 'equality', {}, 'ANM').ok).toBe(true);
    expect(play(CC, 'equality', {}, 'h').said).toMatch(/تخترق/);
    expect(play(CC, 'equality', {}, 'io').said).toMatch(/الضلع من الرأس/);
    expectSameForm(stepOf(CC, 'equality'), ['SIM', 'ANM']);
  });
  it('h is BAKED: 9,5 touches; 28,5 is SI; a negative h is refused unbuilt; any other h shows gap or pierce', () => {
    const ok = right('solve');
    expect([ok.ok, ok.scene]).toEqual([true, { bake: '9,5' }]);
    expect(ok.said).toMatch(/تلمس/);
    const si = play(CC, 'solve', { h: w(M2S.SI) });
    expect([si.ok, si.scene]).toEqual([false, { bake: '28,5' }]);
    expect(si.said).toMatch(/SI/);
    const neg = play(CC, 'solve', { h: w(M2S.wrong.hDiam) });
    expect(w(M2S.wrong.hDiam)).toBe('-19');
    expect([neg.ok, neg.scene]).toEqual([false, undefined]);
    expect(neg.said).toMatch(/لا ارتفاع سالب/);
    expect(play(CC, 'solve', { h: '9' }).said).toMatch(/فراغ/);
    expect(play(CC, 'solve', { h: '10' }).said).toMatch(/تخترق/);
  });
  it('V is POURED into the mould: 2137,5 to the line; r not squared, the diameter, the third — each its fact', () => {
    const ok = right('volume');
    expect([ok.ok, ok.scene]).toEqual([true, { pour: '2137,5' }]);
    const R = RIGHT.volume.v;
    expect(play(CC, 'volume', { ...R, v: w(M2S.wrong.Vflat) }).said).toMatch(/ربِّع نصف القطر/);
    expect(play(CC, 'volume', { ...R, v: w(M2S.wrong.Vflat) }).said).toMatch(/تحت خطّ/);
    const D = play(CC, 'volume', { r: w(M2S.D), h: w(M2S.h), v: w(M2S.wrong.VD) });
    expect(D.said).toMatch(/قطر القالب/);
    expect(D.said).toMatch(/يفيض/);
    expect(play(CC, 'volume', { ...R, v: w(M2S.wrong.Vthird) }).said).toMatch(/لا ثلث/);
  });
  it('the value to 1 cm³: 6715; π = 3,14 gets its fact; the cover 15200/3 π, written on the cover', () => {
    expect(right('round').ok).toBe(true);
    expect(play(CC, 'round', { v: String(M2S.wrong.V314round) }).said).toMatch(/الحاسبة/);
    const c = right('cover');
    expect([c.ok, c.scene]).toEqual([true, { coverV: ['15200', '3'] }]);
    expect(play(CC, 'cover', { n: '30400', d: '6' }).ok).toBe(true); // any equal fraction
    expect(play(CC, 'cover', { n: '15200', d: '1' }).said).toBe('الغطاء مخروط.');
  });
  it('the classmate’s copy: the diameter for the radius, its cake of 30 wider than the cover; the answer', () => {
    const copy = stepOf(CC, 'copy');
    expect(copy.wrong).toBe('c3');
    expect(copy.scene).toEqual({ classmate: '30' });
    expect(copy.lines.find((l) => l.id === 'c4').holds).toMatch(/أكبر من غطائها/);
    expect(right('answer').ok).toBe(true);
    expect(play(CC, 'answer', { ...RIGHT.answer.v, a: '6712' }).ok).toBe(false);
  });
  it('no ask or sheet writes a value a later step asks; 225 and 142,5 are never written; never « خطأ » as a verdict', () => {
    const forbidden = forbiddenAt(CC, RIGHT);
    for (const s of CC.steps) {
      const texts = [s.ask, s.sheet].filter((t) => typeof t === 'string');
      expectNone(texts, forbidden(s.id), s.id);
    }
    // the facts of each step: none writes a value the step or a later one asks
    for (const [id, r] of Object.entries(RIGHT)) {
      const wrongs = { radius: { r: '30' }, solve: { h: '9' }, volume: { ...RIGHT.volume.v, v: '100' } };
      if (!wrongs[id]) continue;
      expectNone([play(CC, id, wrongs[id]).said], forbidden(id), `${id} fact`);
      expect(r).toBeTruthy();
    }
    expectNone([stringsOf(CC)], [read('225'), read('142,5')], 'the mission');
    for (const t of CC.steps.map((s) => s.why).filter(Boolean)) expect(t).not.toMatch(/خطأ/);
  });
});

/**
 * THE AUDIT OF EVERY CHECK (gate B of unit 9 lesson 4, B3: a check accepted a wrong KW): for each step, its right answer
 * (and the other right forms) is ACCEPTED and each of the design's distractors is REFUSED with a fact.
 */
describe('mission 2 — every step’s check: the right answer accepted, each distractor refused (gate B, B3)', () => {
  const V = { r: w(M2S.r), h: w(M2S.h) };
  const AUDIT = {
    radius: {
      right: [{ v: { r: w(M2S.r) } }],
      wrong: [{ v: { r: w(M2S.D) } }, { v: { r: w(M2S.R) } }, { v: { r: '7,5' } }],
    },
    cut: { right: [{ choice: 'axis' }], wrong: [{ choice: 'flat' }, { choice: 'top' }] },
    equality: { right: [{ choice: 'SIM' }, { choice: 'ANM' }], wrong: [{ choice: 'h' }, { choice: 'io' }] },
    solve: {
      right: [{ v: { h: w(M2S.h) } }],
      wrong: [
        { v: { h: w(M2S.SI) } },
        { v: { h: w(M2S.wrong.hFlip) } },
        { v: { h: '21,71' } }, // hPiece, 38 × 20 / 35 rounded
        { v: { h: w(M2S.wrong.hDiam) } },
        { v: { h: '0' } },
        { v: { h: '9' } },
        { v: { h: '10' } },
      ],
    },
    volume: {
      right: [{ v: { ...V, v: w(M2S.V) } }],
      wrong: [
        { v: { r: w(M2S.D), h: w(M2S.h), v: w(M2S.wrong.VD) } },
        { v: { ...V, v: w(M2S.wrong.Vflat) } },
        { v: { ...V, v: w(M2S.wrong.Vthird) } },
        { v: { r: w(M2S.r), h: w(M2S.SI), v: w(M2S.V) } },
        { v: { ...V, v: '2137' } },
      ],
    },
    round: {
      right: [{ v: { v: String(M2S.Vround) } }],
      wrong: [{ v: { v: String(M2S.wrong.V314round) } }, { v: { v: String(M2S.Vround + 1) } }, { v: { v: '2137' } }],
    },
    cover: {
      right: [{ v: { n: '15200', d: '3' } }, { v: { n: '30400', d: '6' } }],
      wrong: [{ v: { n: '15200', d: '1' } }, { v: { n: '400', d: '3' } }, { v: { n: '760', d: '3' } }],
    },
    answer: {
      right: [{ v: { h: w(M2S.h), v: w(M2S.V), a: String(M2S.Vround) } }],
      wrong: [
        { v: { h: w(M2S.SI), v: w(M2S.V), a: String(M2S.Vround) } },
        { v: { h: w(M2S.h), v: w(M2S.wrong.VD), a: String(M2S.wrong.VDround) } },
        { v: { h: w(M2S.h), v: w(M2S.V), a: String(M2S.wrong.V314round) } },
      ],
    },
  };
  it('lists every work step of the mission', () => {
    expect(Object.keys(AUDIT)).toEqual(CC.steps.filter((s) => s.kind === 'work').map((s) => s.id));
  });
  for (const [id, { right: ok, wrong }] of Object.entries(AUDIT))
    it(`${id}: ${ok.length} right form(s) accepted, ${wrong.length} distractor(s) refused with a fact`, () => {
      for (const a of ok) expect(play(CC, id, a.v ?? {}, a.choice ?? null, ctx()).ok, JSON.stringify(a.v)).toBe(true);
      for (const a of wrong) {
        const r = play(CC, id, a.v ?? {}, a.choice ?? null, ctx());
        expect(r.ok, `${JSON.stringify(a.v)} ${a.choice}`).toBe(false);
        expect(r.said, `${JSON.stringify(a.v)} ${a.choice}`).toBeTruthy();
      }
    });
  it('copy: the classmate’s wrong line is the diameter (c3); every other line holds', () => {
    const s = stepOf(CC, 'copy');
    expect(s.wrong).toBe('c3');
    expect(s.lines.filter((l) => l.id !== 'c3').every((l) => l.holds)).toBe(true);
  });
});
