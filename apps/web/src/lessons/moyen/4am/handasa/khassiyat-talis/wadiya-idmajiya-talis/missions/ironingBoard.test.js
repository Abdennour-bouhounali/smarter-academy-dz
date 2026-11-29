import { describe, it, expect } from 'vitest';
import { collisions, readBank } from '../../../../../../common/gameworld/kit/authoring/test/bank.js';
import { IRONING_BOARD as IB } from './ironingBoard';
import { M4, plus, read, write } from './numbers';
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
const n = (x) => Number(w(x));
const RIGHT = {
  toolA: { choice: 'converse' },
  ratios: { v: { a: n(M4.OA), b: n(M4.OD), c: n(M4.OB), d: n(M4.OC) }, asks: [], choice: 'par' },
  toolB: { choice: 'thales' },
  lengths: { v: { cd: n(M4.CD), ab: w(M4.AB) } },
  first: { choice: 'OI' },
  OIstep: { v: { oi: w(M4.OI) } },
  OJstep: { v: { oj: w(M4.OJ), ij: w(M4.IJ) } },
  toolD: { choice: 'converse' },
  products: { v: { p: n(M4.p1), q: n(M4.p2) }, choice: 'tilts' },
  answer: { v: { ab: w(M4.AB), ij: w(M4.IJ), lo: n(M4.low), hi: n(M4.high) }, choice: 'right' },
};
const GIVEN = [M4.OA, M4.OD, M4.ID, M4.low, M4.high, M4.OB2, M4.OC2].map(w);
const right = (id) => play(IB, id, RIGHT[id].v ?? {}, RIGHT[id].choice ?? null);
const OK = { ratios: RIGHT.ratios.v, products: RIGHT.products.v, answer: RIGHT.answer.v };
const WRONG = [
  ['toolA', {}, 'thales', /تبدأ من مستقيمين متوازيين/],
  ['toolA', {}, 'pyth', /لا توازيًا/],
  ['toolA', {}, 'k', /بعد أن يثبت التوازي/],
  ['ratios', { ...OK.ratios, b: n(M4.leg) }, 'par', /الساق كلّها/],
  ['ratios', { ...OK.ratios, a: n(M4.OD), b: n(M4.OA) }, 'par', /بالترتيب نفسه/],
  ['ratios', { ...OK.ratios, c: 3, d: 4 }, 'par', /من المعطيات/],
  ['ratios', OK.ratios, 'not', /متساويتان/],
  ['ratios', OK.ratios, 'cant', /الترتيب نفسه/],
  ['toolB', {}, 'converse', /الآن طول/],
  ['toolB', {}, 'pyth', /لا زاوية قائمة/],
  ['lengths', { cd: n(M4.wrong.half), ab: '15' }, null, /\$IC\$/],
  ['lengths', { cd: 40, ab: '24' }, null, /منتصف/],
  ['lengths', { cd: n(M4.CD), ab: w(M4.CD) }, null, /أقصر من \$OD\$/],
  ['lengths', { cd: n(M4.CD), ab: w(M4.wrong.ABflip) }, null, /أقصر من \$CD\$/],
  ['lengths', { cd: n(M4.CD), ab: '20' }, null, /احسب من جديد/],
  ['first', {}, 'OJ', /ابدأ بـ \$OI\$/],
  ['first', {}, 'all', /المثلّث القائم/],
  ['OIstep', { oi: w(M4.copy.OI) }, null, /الوتر أطول ضلع/],
  ['OIstep', { oi: w(M4.wrong.OIplus) }, null, /المربّعات/],
  ['OIstep', { oi: w(M4.wrong.OIminus) }, null, /المربّعات/],
  ['OIstep', { oi: '55' }, null, /احسب من جديد/],
  ['OJstep', { oj: w(M4.wrong.OJsame), ij: '112' }, null, /يقابل \$OA\$/],
  ['OJstep', { oj: w(M4.wrong.OJflip), ij: '134,4' }, null, /مقلوبها/],
  ['OJstep', { oj: '30', ij: '86' }, null, /احسب من جديد/],
  ['OJstep', { oj: w(M4.OJ), ij: '90' }, null, /فوق/],
  ['toolD', {}, 'thales', /هذا هو السؤال/],
  ['toolD', {}, 'pyth', /لا توازيًا/],
  ['toolD', {}, 'k', /يثبت التوازي/],
  ['products', { p: 3600, q: n(M4.p2) }, 'tilts', /\\times 5/],
  ['products', { p: n(M4.p1), q: 3500 }, 'tilts', /- /],
  ['products', OK.products, 'stays', /\\ne/],
  ['products', OK.products, 'cant', /مختلفتان/],
  ['answer', { ...OK.answer, ij: w(M4.copy.IJ) }, 'right', /أكمل/],
  ['answer', OK.answer, 'both', /\\ne/],
  ['answer', OK.answer, 'none', /متساويتان/],
];

describe('« طاولة الكيّ » (mission 4), as data', () => {
  it("nine data, none late, the moved hole's two data named as such; four questions", () => {
    const marks = [...new Set(IB.paper.filter((p) => p.mark).map((p) => p.mark))];
    expect(marks).toEqual(IB.data.map((d) => d.id));
    expect(IB.data).toHaveLength(9);
    expect(IB.data.some((d) => d.late)).toBe(false);
    expect(IB.data.filter((d) => /^OB2|OC2$/.test(d.id)).every((d) => d.text.startsWith('بعد تغيير الثقب:'))).toBe(
      true,
    );
    expect(IB.paper.filter((p) => p.goal).map((p) => p.goal)).toEqual(['level', 'AB', 'height', 'moved']);
  });
  it('the chain holds: the converse, 5/7 twice, CD 84, AB 60, OI 56, OJ 40, IJ 96, 3640 ≠ 3400', () => {
    for (const id of Object.keys(RIGHT)) expect(right(id).ok, id).toBe(true);
    expect(play(IB, 'toolB', {}, 'k').ok).toBe(true);
    // a ratio may be typed reduced
    expect(play(IB, 'ratios', { a: 5, b: 7, c: 5, d: 7 }, 'par').ok).toBe(true);
    expect(right('OIstep').lines[0].tex).toBe('OI^2 = 70^2 - 42^2 = 3136');
    expect(right('OJstep').lines[1].tex).toBe('IJ = 56 + 40 = 96\\ \\mathrm{cm}');
    expect(
      right('products')
        .lines.slice(0, 3)
        .map((l) => l.tex),
    ).toEqual(['52 \\times 70 = 3640', '68 \\times 50 = 3400', '3640 \\ne 3400']);
  });
  it('every distractor gets its fact; the world draws the board he computed, and tilts it after (د)', () => {
    for (const [id, v, choice, said] of WRONG) {
      const r = play(IB, id, v, choice);
      expect(r.ok, `${id} ${JSON.stringify(v)} ${choice}`).toBe(false);
      expect(r.said, id).toMatch(said);
      expect(r.said).not.toMatch(/خطأ/);
    }
    // AB = CD: the X redrawn with the upper legs as long as the lower ones
    const same = play(IB, 'lengths', { cd: n(M4.CD), ab: w(M4.CD) }).figure;
    expect(same.points.A).toEqual([-42, 112]);
    // OJ = OI: the board drawn at 112 cm, above the legs
    expect(play(IB, 'OJstep', { oj: w(M4.wrong.OJsame), ij: '112' }).figure.points.J).toEqual([0, 112]);
    // the right board: at 96 cm, on the legs' tops
    const level = right('OJstep').figure.points;
    expect(level.J).toEqual([0, 96]);
    expect(level.A[1]).toBe(96);
    // (د): whatever he concludes, the board goes from A to B₂ — tilted
    for (const choice of ['stays', 'cant', 'tilts']) {
      const f = play(IB, 'products', OK.products, choice).figure;
      expect(f.points.b2[1] - f.points.b1[1]).toBeGreaterThan(5);
      expect(f.points.B[0]).toBeCloseTo(29.5, 1);
    }
  });
  it("the classmate's copy: the squares added on line ①; ④ is above the whole leg", () => {
    const copy = stepOf(IB, 'copy');
    expect(copy.wrong).toBe('c1');
    copy.lines.filter((l) => l.id !== copy.wrong).forEach((l) => expect(l.holds.length).toBeGreaterThan(8));
    expect(copy.lines.find((l) => l.id === 'c4').holds).toMatch(/مستحيل/);
    expect(copy.figure({}).points.J[1]).toBeCloseTo(139.9, 6);
    expect(copy.figure({}).points.J[1]).toBeGreaterThan(n(M4.leg));
  });
  it('no fact, sheet or figure of a step holds a value that step or a later one asks first', () => {
    const forbid = forbiddenAt(IB, RIGHT);
    const free = (id, o) => forbid(id, o).filter((x) => !GIVEN.includes(w(read(String(x)))));
    for (const s of IB.steps) {
      const texts = [s.sheet, s.ask, ...labelsOf(s.figure?.({ vals: {} }))];
      if (s.kind === 'review') texts.push(s.why, s.fix, ...s.lines.map((l) => l.holds));
      expectNone(texts, free(s.id), `${s.id} (sheet, ask, figure)`);
    }
    for (const [id, v, choice] of WRONG) {
      const r = play(IB, id, v, choice);
      const boxesRight = choice != null && Object.keys(v).length > 0 && OK[id] === v;
      expectNone([r.said, ...labelsOf(r.figure)], free(id, { boxesRight }), `${id} fact`);
    }
  });
  it('the tool row is the same before (ا), (ب) and (د); every other row: no right option found by its length', () => {
    const rows = ['toolA', 'toolB', 'toolD'].map((id) => stepOf(IB, id).choices);
    expect(rows[1]).toEqual(rows[0]);
    expect(rows[2]).toEqual(rows[0]);
    expect(rows[0].map((c) => c.id)).toEqual(['thales', 'converse', 'pyth', 'k']);
    for (const s of IB.steps.filter((x) => x.choices && !x.id.startsWith('tool'))) {
      expectSameForm(s, [RIGHT[s.id].choice]);
      expect(`${s.ask} ${s.sheet}`).not.toContain(s.choices.find((c) => c.id === RIGHT[s.id].choice).text);
    }
  });
  it('every figure is a GeoFigure spec, its labels plain text', () => {
    expectFigure(IB.figure, 'first');
    for (const s of IB.steps.filter((x) => x.figure)) expectFigure(s.figure({ vals: {} }), s.id);
    for (const [id, v, choice] of WRONG) {
      const f = play(IB, id, v, choice).figure;
      if (f) expectFigure(f, id);
    }
  });
  it('the typed heights 112 and 134,4 are never written; no « DA », no lost backslash; the pairs clear the bank', () => {
    const facts = WRONG.map(([id, v, choice]) => play(IB, id, v, choice).said);
    const text = `${stringsOf(IB)} ${facts.join(' ')}`;
    for (const x of [M4.wrong.OIplus, plus(M4.OI, M4.wrong.OJflip), M4.wrong.ABflip])
      expect(stands(x).test(text), w(x)).toBe(false);
    expect(text).not.toMatch(/DA/);
    expect(text).not.toMatch(/(?<!\\)(?:dfrac|mathrm|qquad)/);
    const bank = readBank('wadiya-idmajiya-talis');
    for (const pair of [
      [M4.ID, M4.OD],
      [M4.OJ, M4.IJ],
      [M4.p1, M4.p2],
      [M4.copy.OI, M4.copy.IJ],
      [M4.OB2, M4.OC2],
    ].map((p) => p.map(w)))
      expect(collisions(bank, pair).clear, pair.join(' ; ')).toBe(true);
    // the design's legs 39 / 65 gave AB 30, CD 50 — on a line of the bank (l5-001). As built: 50 / 70, ID 42, OI 56 —
    // AB 60, CD 84, OJ 40, the board still 96 cm high: every pair free of the bank and of lesson 1.
    for (const pair of [
      [M4.AB, M4.CD],
      [M4.OA, M4.OD],
      [M4.OI, M4.OD],
      [M4.ID, M4.CD],
      [M4.OB2, M4.OD],
      [M4.OC2, M4.OA],
    ].map((p) => p.map(w)))
      expect(collisions(bank, pair).clear, pair.join(' ; ')).toBe(true);
    // REPORTED, kept: « 40 ; 56 » (OJ, OI) stands on a line of a unit-1 story (qasim-mushtarak-akbar)
    expect(collisions(bank, [w(M4.OJ), w(M4.OI)]).bankLines).toEqual([]);
  });
});
