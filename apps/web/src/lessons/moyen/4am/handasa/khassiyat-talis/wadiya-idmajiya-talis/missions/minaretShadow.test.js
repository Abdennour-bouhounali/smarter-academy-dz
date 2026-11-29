import { describe, it, expect } from 'vitest';
import { MINARET_SHADOW as MS } from './minaretShadow';
import { M1S, write } from './numbers';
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
  it('KW: his sum is accepted unjudged — 16,5 or 19,5 pass; only a wrong addition is answered', () => {
    expect(right('kw').ok).toBe(true);
    expect(play(MS, 'kw', { a: w(M1S.face), b: '0', kw: w(M1S.face) }).ok).toBe(true); // the half base forgotten: kept
    expect(play(MS, 'kw', { a: w(M1S.face), b: w(M1S.side), kw: w(M1S.wrong.KWwhole) }).ok).toBe(true);
    expect(play(MS, 'kw', { a: w(M1S.face), b: w(M1S.half), kw: '17' }).said).toMatch(/اجمع/);
  });
  it('KL and LE: LE is HIS KW; each wrong box gets its fact', () => {
    expect(right('kl').ok).toBe(true);
    expect(play(MS, 'kl', { kl: '2', le: w(M1S.KW) }, null, ctxOf()).said).toMatch(/ارتفاع الخيط/);
    expect(play(MS, 'kl', { kl: w(M1S.E), le: '20' }, null, ctxOf()).said).toMatch(/يقابل/);
    // his KW was 16,5: LE = 16,5 is HIS, accepted (the ray judges it at step 9)
    expect(play(MS, 'kl', { kl: w(M1S.E), le: w(M1S.face) }, null, ctxOf({ kw: w(M1S.face) })).ok).toBe(true);
  });
  it('the equality: the 17:00 stick, the ratio upside down, the cross product — each a fact', () => {
    expect(right('ratio').ok).toBe(true);
    const R = RIGHT.ratio.v;
    expect(play(MS, 'ratio', { ...R, b: w(M1S.five), ls: w(M1S.wrong.LS17) }, null, ctxOf()).said).toMatch(/الخامسة/);
    expect(
      play(MS, 'ratio', { ...R, a: w(M1S.ten), b: w(M1S.stick), ls: w(M1S.wrong.LSflip) }, null, ctxOf()).said,
    ).toMatch(/في الطرفين/);
    expect(play(MS, 'ratio', { ...R, ls: '25' }, null, ctxOf()).said).toMatch(/المتصالب/);
    expect(play(MS, 'ratio', { ...R, le: '20' }, null, ctxOf()).said).toMatch(/LE/);
    // his KW of 16,5 carried: LS = 22 is accepted
    expect(play(MS, 'ratio', { ...R, le: w(M1S.face), ls: '22' }, null, ctxOf({ kw: w(M1S.face) })).ok).toBe(true);
  });
  it('his height is BUILT: the ray lands on E — or misses, and the fact says where; a wrong KW sends him back to step 5', () => {
    const ok = right('height');
    expect(ok.ok).toBe(true);
    expect(ok.scene).toEqual({ ray: w(M1S.KS) });
    // KW 16,5 → KS 24,5: his ray 0,5 m up the wall, under E; the fact names K, then back to KW
    const face = play(MS, 'height', { p: w(M1S.E), q: '22', ks: '24,5' }, null, ctxOf({ kw: w(M1S.face) }));
    expect([face.ok, face.back, rayVerdict('24,5').on]).toEqual([false, 'kw', 'below']);
    expect(face.said).toMatch(/تحت \$E\$/);
    expect(face.said).toMatch(/مركز القاعدة/);
    // KW 19,5 → KS 28,5: over the wall
    const whole = play(MS, 'height', { p: w(M1S.E), q: '26', ks: '28,5' }, null, ctxOf({ kw: w(M1S.wrong.KWwhole) }));
    expect([whole.ok, whole.back]).toEqual([false, 'kw']);
    expect(whole.said).toMatch(/فوق الجدار/);
    expect(whole.said).toMatch(/الضلع كلّه/);
    // KL forgotten: 0 + 24 = 24 → the wall's foot
    const foot = play(MS, 'height', { p: '0', q: w(M1S.LS), ks: w(M1S.LS) }, null, ctxOf());
    expect(foot.ok).toBe(false);
    expect(foot.said).toMatch(/قدم الجدار/);
    // the ratio upside down carried: 2,5 + 13,5 = 16 → on the street
    const flip = play(MS, 'height', { p: w(M1S.E), q: w(M1S.wrong.LSflip), ks: w(M1S.wrong.KSflip) }, null, ctxOf());
    expect(flip.said).toMatch(/الشارع/);
    // a wrong addition is not built
    const add = play(MS, 'height', { p: w(M1S.E), q: w(M1S.LS), ks: '27' }, null, ctxOf());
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
