import { describe, it, expect } from 'vitest';
import { MINARET_SHADOW as MS } from './minaretShadow';
import { M1S, plus, write } from './numbers';
import { rayVerdict } from './minaretShadow.law';
import { expectNone, expectSameForm, forbiddenAt, play, stands, stepOf } from './test/rules';

const w = write;
/** His measures, as the set writes them (`set.data`) — ids and lengths. */
const ALL = ['stick', 'stickShadow@10', 'stickShadow@17', 'side', 'faceWall', 'wallShadow@10', 'stair', 'plaque'];
const ctxOf = ({ data = ALL, kw = w(M1S.KW), set = null } = {}) => ({
  vals: { kw: { kw } },
  data,
  plan: [],
  fails: 0,
  set,
});
/** The right answer of each step, from the numbers (never typed here). */
const RIGHT = {
  hourPick: { choice: 'ten' },
  kw: { v: { a: w(M1S.face), b: w(M1S.half), kw: w(M1S.KW) }, asks: [M1S.KW] },
  kl: { v: { kl: w(M1S.E), le: w(M1S.KW) }, asks: [] },
  ratio: { v: { le: w(M1S.KW), a: w(M1S.stick), b: w(M1S.ten), ls: w(M1S.LS) }, asks: [M1S.LS] },
  height: { v: { p: w(M1S.E), q: w(M1S.LS), ks: w(M1S.KS) }, asks: [M1S.KS] },
  fit: { v: { b: w(M1S.balcony) }, choice: 'fit', asks: [M1S.balcony] },
  answer: { v: { ks: w(M1S.KS), b: w(M1S.balcony) }, asks: [] },
};
const right = (id, ctx = ctxOf()) => play(MS, id, RIGHT[id].v ?? {}, RIGHT[id].choice ?? null, ctx);

describe('mission 1 BUILT — « ظلّ المئذنة » (design v5.1 §3.1)', () => {
  it('is built: a set and its law; the paper is the WHOLE statement, every number written (owner, 2026-11-29); 30 minutes', () => {
    expect(MS.set.id).toBe('minaret');
    expect(typeof MS.set.law.shadows).toBe('function');
    expect(MS.minutes).toBe(30);
    const paper = MS.paper.map((p) => p.t).join('');
    for (const n of [M1S.side, M1S.stick, M1S.ten, M1S.five, M1S.face, M1S.E, M1S.stairs, M1S.riser])
      expect(stands(n).test(paper), `the paper holds ${w(n)}`).toBe(true);
    // every number of the paper is a datum he underlines
    for (const id of ['side', 'stick', 'ten', 'five', 'face', 'wall', 'stairs', 'riser'])
      expect(MS.paper.some((p) => p.mark === id)).toBe(true);
    expect(MS.steps[0].kind).toBe('data');
  });
  it('the world shows the SAME numbers, in the paper’s notation, on the things they measure; « ؟ » on the minaret', () => {
    const law = MS.set.law;
    const texts = (hour, amina) => law.statementLabels(hour, { amina }).map((l) => l.text);
    const at10 = texts(10, true);
    const at17 = texts(17, true);
    for (const n of [M1S.side, M1S.stick, M1S.ten, M1S.face, M1S.E, M1S.riser]) expect(at10).toContain(`${w(n)} m`);
    expect(at10).toContain(`${w(M1S.stairs)} درجة`);
    expect(at17).toContain(`${w(M1S.five)} m`);
    expect(at17).not.toContain(`${w(M1S.E)} m`); // no shadow on the wall at 17:00
    expect(law.UNKNOWN).toBe('؟');
    // the paper writes « 1{,}6\,\mathrm{m} », the world « 1,6 m »: the same number, the same unit
    expect(MS.paper.find((p) => p.mark === 'stick').t).toContain(w(M1S.stick).replace(',', '{,}'));
  });
  it('the paper never waits for the world (owner, 2026-11-29): no scene step, no act, no gate', () => {
    expect(MS.steps.every((x) => ['data', 'goal', 'work', 'review'].includes(x.kind))).toBe(true);
    expect(MS.steps.some((x) => x.needs || x.ready || x.act)).toBe(false);
  });
  it('the hour: the 17:00 one turns the clock and gets a fact', () => {
    const s = stepOf(MS, 'hourPick');
    const r = play(MS, 'hourPick', {}, 'five', ctxOf());
    expect(r.ok).toBe(false);
    expect(r.scene).toEqual({ hour: 17 });
    expect(r.said).toMatch(/الخامسة/);
    expect(right('hourPick').ok).toBe(true);
    expectSameForm(s, ['ten']);
  });
  it('KW: K is the base’s CENTRE — 16,5 + 1,5 = 18 is accepted, every wrong KW refused by its fact (gate B, B3)', () => {
    const k = (a, b, kw) => play(MS, 'kw', { a, b, kw });
    // the right one, in either order
    expect(right('kw').ok).toBe(true);
    expect(right('kw').line.tex).toMatch(/= 18/);
    expect(k(w(M1S.half), w(M1S.face), w(M1S.KW)).ok).toBe(true);
    // K at the face: 16,5 + 0 (the gate's screen « صحيح! +10 »), in either order
    const face = k(w(M1S.face), '0', w(M1S.face));
    expect(face.ok).toBe(false);
    expect(face.said).toMatch(/مركز القاعدة/);
    expect(k('0', w(M1S.face), w(M1S.face)).ok).toBe(false);
    // the whole side: 16,5 + 3 = 19,5
    const whole = k(w(M1S.face), w(M1S.side), w(M1S.wrong.KWwhole));
    expect(whole.ok).toBe(false);
    expect(whole.said).toMatch(/الضلع كلّه/);
    // the right total from terms the statement does not give (15 + 3, 18 + 0), the half with the side, the stick
    for (const [a, b] of [
      ['15', '3'],
      ['18', '0'],
      [w(M1S.side), w(M1S.half)],
      [w(M1S.face), w(M1S.stick)],
    ]) {
      const r = k(a, b, w(plus(a, b)));
      expect(r.ok, `${a} + ${b}`).toBe(false);
      expect(stands(M1S.KW).test(r.said) || stands(M1S.half).test(r.said), r.said).toBe(false);
    }
    // a wrong addition
    expect(k(w(M1S.face), w(M1S.half), '17').said).toMatch(/اجمع/);
    // no fact gives the second term
    for (const t of [face.said, whole.said]) expect(stands(M1S.half).test(t)).toBe(false);
  });
  it('KL and LE: KL = 2,5 and LE = KW = 18; each wrong box gets its fact', () => {
    expect(right('kl').ok).toBe(true);
    expect(play(MS, 'kl', { kl: '2', le: w(M1S.KW) }, null, ctxOf()).said).toMatch(/ارتفاع الخيط/);
    expect(play(MS, 'kl', { kl: w(M1S.wrong.KS17), le: w(M1S.KW) }, null, ctxOf()).ok).toBe(false);
    for (const le of ['20', w(M1S.face), w(M1S.wrong.KWwhole), w(M1S.E)])
      expect(play(MS, 'kl', { kl: w(M1S.E), le }, null, ctxOf()).said, le).toMatch(/يقابل/);
  });
  it('the equality: LS/18 = 1,6/1,2, LS = 24 — the 17:00 stick, the ratio upside down, the cross product refused', () => {
    expect(right('ratio').ok).toBe(true);
    const R = RIGHT.ratio.v;
    // the same ratio written otherwise (16/12) is the same equality
    expect(play(MS, 'ratio', { ...R, a: '16', b: '12' }, null, ctxOf()).ok).toBe(true);
    expect(play(MS, 'ratio', { ...R, b: w(M1S.five), ls: w(M1S.wrong.LS17) }, null, ctxOf()).said).toMatch(/الخامسة/);
    expect(
      play(MS, 'ratio', { ...R, a: w(M1S.ten), b: w(M1S.stick), ls: w(M1S.wrong.LSflip) }, null, ctxOf()).said,
    ).toMatch(/في الطرفين/);
    for (const ls of ['25', w(M1S.wrong.LS17), w(M1S.wrong.LSflip), '22', w(M1S.KS)])
      expect(play(MS, 'ratio', { ...R, ls }, null, ctxOf()).ok, ls).toBe(false);
    expect(play(MS, 'ratio', { ...R, ls: '25' }, null, ctxOf()).said).toMatch(/المتصالب/);
    for (const le of ['20', w(M1S.face), w(M1S.wrong.KWwhole)])
      expect(play(MS, 'ratio', { ...R, le }, null, ctxOf()).said, le).toMatch(/LE/);
  });
  it('his height is BUILT: KS = 2,5 + 24 = 26,5 lands on E; every miss is refused, the ray says where', () => {
    const ok = right('height');
    expect(ok.ok).toBe(true);
    expect(ok.scene).toEqual({ ray: w(M1S.KS) });
    expect(play(MS, 'height', { p: w(M1S.LS), q: w(M1S.E), ks: w(M1S.KS) }).ok).toBe(true);
    // 2,5 + 22 = 24,5 (the LS of a KW of 16,5): his ray 0,5 m up the wall, under E
    const below = play(MS, 'height', { p: w(M1S.E), q: '22', ks: '24,5' });
    expect(below.ok).toBe(false);
    expect(rayVerdict('24,5').on).toBe('below');
    expect(below.said).toMatch(/تحت \$E\$/);
    // 2,5 + 26 = 28,5 (the LS of a KW of 19,5): over the wall
    expect(play(MS, 'height', { p: w(M1S.E), q: '26', ks: '28,5' }).said).toMatch(/فوق الجدار/);
    // KL forgotten: 0 + 24 = 24 → the wall's foot
    const foot = play(MS, 'height', { p: '0', q: w(M1S.LS), ks: w(M1S.LS) });
    expect(foot.ok).toBe(false);
    expect(foot.said).toMatch(/قدم الجدار/);
    // the ratio upside down carried: 2,5 + 13,5 = 16 → on the street
    const flip = play(MS, 'height', { p: w(M1S.E), q: w(M1S.wrong.LSflip), ks: w(M1S.wrong.KSflip) });
    expect(flip.said).toMatch(/الشارع/);
    // the 17:00 stick carried: 2,5 + 14,4 = 16,9
    expect(play(MS, 'height', { p: w(M1S.E), q: w(M1S.wrong.LS17), ks: w(M1S.wrong.KS17) }).ok).toBe(false);
    // the right total from other terms (0 + 26,5, 1 + 25,5): refused, and nothing is built
    for (const [p, q] of [
      ['0', w(M1S.KS)],
      ['1', '25,5'],
    ]) {
      const r = play(MS, 'height', { p, q, ks: w(M1S.KS) });
      expect(r.ok).toBe(false);
      expect(r.scene).toBeUndefined();
    }
    // a wrong addition is not built
    const add = play(MS, 'height', { p: w(M1S.E), q: w(M1S.LS), ks: '27' });
    expect(add.ok).toBe(false);
    expect(add.scene).toBeUndefined();
  });
  it('the gallery and the classmate: 23,2 under 26,5; the copy used the 17:00 stick (16,9 under the gallery)', () => {
    const r = right('fit');
    expect(r.ok).toBe(true);
    expect(r.scene).toEqual({ gallery: true });
    expect(play(MS, 'fit', { b: '2,32' }, 'fit').said).toMatch(/فاصلة/);
    expect(play(MS, 'fit', { b: w(M1S.balcony) }, 'cant').ok).toBe(false);
    const copy = stepOf(MS, 'copy');
    expect(copy.scene).toEqual({ classmate: w(M1S.wrong.KS17) });
    expect(copy.wrong).toBe('c1');
    expect(copy.lines.find((l) => l.id === 'c3').holds).toMatch(/الشرفة/);
    expect(right('answer').ok).toBe(true);
  });
  it('no fact, sheet or ask writes a value a later step asks; never « خطأ »', () => {
    const forbidden = forbiddenAt(MS, RIGHT);
    for (const s of MS.steps) {
      const texts = [s.ask, s.sheet].filter((t) => typeof t === 'string');
      expectNone(texts, forbidden(s.id), s.id);
    }
    // never « خطأ » as a verdict (the classmate's copy names « السطر الذي فيه الخطأ »: the line, not him)
    const said = MS.steps.flatMap((s) => [s.why]).filter(Boolean);
    for (const t of said) expect(t).not.toMatch(/خطأ/);
    expect(MS.steps.map((s) => s.id)).toEqual([
      'data',
      'goal',
      'hourPick',
      'kw',
      'kl',
      'ratio',
      'height',
      'fit',
      'copy',
      'answer',
    ]);
  });
});

/**
 * THE AUDIT OF EVERY CHECK (gate B of unit 9 lesson 4, B3: « صحيح! +10 » on KW = 16,5 + 0): for each step, its right
 * answer (and the other right forms) is ACCEPTED and each of the design's distractors is REFUSED with a fact.
 */
describe('mission 1 — every step’s check: the right answer accepted, each distractor refused (gate B, B3)', () => {
  const R = RIGHT;
  const AUDIT = {
    hourPick: { right: [{ choice: 'ten' }], wrong: [{ choice: 'five' }] },
    kw: {
      right: [R.kw, { v: { a: w(M1S.half), b: w(M1S.face), kw: w(M1S.KW) } }],
      wrong: [
        { v: { a: w(M1S.face), b: '0', kw: w(M1S.face) } },
        { v: { a: w(M1S.face), b: w(M1S.side), kw: w(M1S.wrong.KWwhole) } },
        { v: { a: '15', b: '3', kw: '18' } },
        { v: { a: w(M1S.face), b: w(M1S.half), kw: '17' } },
      ],
    },
    kl: {
      right: [R.kl],
      wrong: [
        { v: { kl: w(M1S.E), le: w(M1S.face) } },
        { v: { kl: w(M1S.E), le: w(M1S.wrong.KWwhole) } },
        { v: { kl: '0', le: w(M1S.KW) } },
      ],
    },
    ratio: {
      right: [R.ratio, { v: { ...R.ratio.v, a: '16', b: '12' } }],
      wrong: [
        { v: { ...R.ratio.v, b: w(M1S.five), ls: w(M1S.wrong.LS17) } },
        { v: { ...R.ratio.v, a: w(M1S.ten), b: w(M1S.stick), ls: w(M1S.wrong.LSflip) } },
        { v: { ...R.ratio.v, le: w(M1S.face), ls: '22' } },
        { v: { ...R.ratio.v, ls: '25' } },
      ],
    },
    height: {
      right: [R.height, { v: { p: w(M1S.LS), q: w(M1S.E), ks: w(M1S.KS) } }],
      wrong: [
        { v: { p: w(M1S.E), q: '22', ks: '24,5' } },
        { v: { p: '0', q: w(M1S.LS), ks: w(M1S.LS) } },
        { v: { p: w(M1S.E), q: w(M1S.wrong.LS17), ks: w(M1S.wrong.KS17) } },
        { v: { p: w(M1S.E), q: w(M1S.wrong.LSflip), ks: w(M1S.wrong.KSflip) } },
        { v: { p: '0', q: w(M1S.KS), ks: w(M1S.KS) } },
      ],
    },
    fit: {
      right: [R.fit],
      wrong: [
        { v: { b: '2,32' }, choice: 'fit' },
        { v: { b: w(M1S.balcony) }, choice: 'low' },
        { v: { b: w(M1S.balcony) }, choice: 'cant' },
      ],
    },
    answer: {
      right: [R.answer],
      wrong: [
        { v: { ks: w(M1S.wrong.KS17), b: w(M1S.balcony) } },
        { v: { ks: '24,5', b: w(M1S.balcony) } },
        { v: { ks: w(M1S.KS), b: '2,32' } },
      ],
    },
  };
  it('lists every work step of the mission', () => {
    expect(Object.keys(AUDIT)).toEqual(MS.steps.filter((s) => s.kind === 'work').map((s) => s.id));
  });
  for (const [id, { right: ok, wrong }] of Object.entries(AUDIT))
    it(`${id}: ${ok.length} right form(s) accepted, ${wrong.length} distractor(s) refused with a fact`, () => {
      for (const a of ok) expect(play(MS, id, a.v ?? {}, a.choice ?? null, ctxOf()).ok, JSON.stringify(a.v)).toBe(true);
      for (const a of wrong) {
        const r = play(MS, id, a.v ?? {}, a.choice ?? null, ctxOf());
        expect(r.ok, `${JSON.stringify(a.v)} ${a.choice}`).toBe(false);
        expect(r.said, `${JSON.stringify(a.v)} ${a.choice}`).toBeTruthy();
      }
    });
  it('copy: the classmate’s wrong line is the 17:00 stick (c1); every other line holds', () => {
    const s = stepOf(MS, 'copy');
    expect(s.wrong).toBe('c1');
    expect(s.lines.filter((l) => l.id !== 'c1').every((l) => l.holds)).toBe(true);
  });
});
