/**
 * THE EXPERIMENTS of lesson `inshaat-talis`: the kind `construct` in its three modes, one per key — 🪢 `divide`,
 * ⚖️ `ratio`, 📏 `fourth`. The shared checks (`describeExperiments`: no two keys share a (kind, mode); no sentence names
 * a key or states its rule; Arabic agreement), then the lesson's own: every round is `math.js`'s, and each experiment
 * played through the world's reducer on the lesson's numbers answers with the design's FACTS (§3.2–§3.4, « As built »);
 * what it hands back becomes the forge's evidence; each screen renders whole.
 */
import { describe, it, expect } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describeExperiments } from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import Inquiry from '../../../../../../common/gameworld/nilePyramids/Inquiry';
import { CONSTRUCT_TEXT } from '../../../../../../common/gameworld/nilePyramids/constructText';
import {
  initConstruct,
  constructReducer,
  constructResult,
  canRetry,
} from '../../../../../../common/gameworld/nilePyramids/construct';
import { leadOf } from '../../../../../../common/gameworld/nilePyramids/InquiryConstruct';
import { knotBelow } from '../../../../../../common/gameworld/nilePyramids/constructFourth';
import { DIVIDE_INQUIRY, FOURTH_INQUIRY, RATIO_INQUIRY } from './inquiries';
import { FORGES } from './forges';
import { GIVENS, K1, K2, K3, NUMBERS, equal } from './math';

// the screens expose their state to the walks on `window` (dev only)
globalThis.window = globalThis.window ?? {};

const SPECS = { [K1]: DIVIDE_INQUIRY, [K2]: RATIO_INQUIRY, [K3]: FOURTH_INQUIRY };

/** Every sentence of the kind, called with each round's own letters and numbers (and sample ones for the rest). */
function sentencesOf(spec) {
  const out = [];
  const walk = (v, args) => {
    if (typeof v === 'string') out.push(v);
    else if (typeof v === 'function') walk(v(...args), args);
    else if (v && typeof v === 'object') Object.values(v).forEach((x) => walk(x, args));
  };
  const T = CONSTRUCT_TEXT;
  const without = (o, keys) => Object.fromEntries(Object.entries(o).filter(([k]) => !keys.includes(k)));
  /** the sentences of the ratio that read a record (its letters and its two terms) */
  const OF_RECORD = ['guess', 'record', 'recordIn', 'recordOut', 'offOut', 'offIn', 'offRatio'];
  for (const r of spec.rounds) {
    const A = r.seg?.A ?? 'A';
    const B = r.seg?.B ?? 'B';
    walk(T.stages, []);
    walk(without(T.divide, ['reopen', 'predictGiven', 'choice']), [A, B]);
    walk(T.divide.choice, [6, 7]);
    walk(without(T.fact, ['parts', 'between']), [A, B]);
    out.push(T.fact.parts(r.n ?? 7, A, B), T.fact.between(6));
    walk(without(T.fourth, ['guess', 'differ', 'same', 'knot', 'ropes', 'pass']), [A, B]);
    if (r.ropes) {
      out.push(T.fourth.ropes(r.ropes.a, r.ropes.b, r.ropes.c ?? 'h'), T.fourth.pass('C'), T.fourth.pass('D'));
    }
    walk(without(T.ratio, [...OF_RECORD, 'count', 'far']), [A, B]);
    out.push(T.ratio.count(5), T.ratio.far(A, B, `بعد $${B}$`, '230'));
    if (r.p != null) for (const k of OF_RECORD) out.push(T.ratio[k]({ name: r.name, A, B, p: r.p, q: r.q }));
    if (r.n) out.push(T.divide.reopen(r.n), T.divide.predictGiven(r.n));
    if (r.guess?.garden) {
      const [g1, g2] = r.guess.garden;
      out.push(T.fourth.guess([g1, g2, r.guess.plan]), T.fourth.differ(g1, r.guess.plan, g2, 10), T.fourth.knot(10));
    }
  }
  return out;
}

describeExperiments({
  ofKey: SPECS,
  linesOf: (_, spec) => sentencesOf(spec),
  // no key's name, no word that states a rule of the lesson (design §3.6 « forbidden words before each seal »)
  never: /طالس|متقايس|تناسب|متناسب|الرابع المتناسب/,
  own: {
    [K1]: /متقايسة|العلامة الأخيرة|بأيّ فتحة|تقسيم قطعة|\\frac\{k\}\{n\}/,
    [K2]: /جهتين مختلفتين|جهتان مختلفتان|الجهة نفسها|الحدّ الأصغر|p \+ q/,
    [K3]: /b \\times c|نصل \$C\$ بـ \$E\$|الرابع المتناسب/,
  },
});

const play = (spec, actions, s = initConstruct(spec)) => actions.reduce((acc, a) => constructReducer(spec, acc, a), s);
/** 🪢 a fan: the opening set from wherever it stands, k steps, mark j joined, the set-square, the prediction. */
const fanTry = (o, k, j, on, v) => [
  ...Array(9).fill({ type: 'open', d: -1 }),
  ...Array(o - 2).fill({ type: 'open', d: 1 }),
  ...Array(k).fill({ type: 'step' }),
  { type: 'toJoin' },
  { type: 'join', k: j },
  { type: 'square', on },
  { type: 'predict', v },
];
/** ⚖️ marks on A's line and B's: [count, side] each, then « صِل » and the prediction. */
const marksTry = ([ca, sa], [cb, sb], v) => [
  ...Array(ca - 1).fill({ type: 'count', d: 1, line: 'A' }),
  { type: 'side', side: sa, line: 'A' },
  ...Array(cb - 1).fill({ type: 'count', d: 1, line: 'B' }),
  { type: 'side', side: sb, line: 'B' },
  { type: 'join' },
  { type: 'predict', v },
];
/** 📏 a plan: the join, the prediction, the set-square, the segment read. */
const planTry = (to, v, seg) => [
  { type: 'joinTo', to },
  { type: 'predict', v },
  { type: 'pass' },
  { type: 'read', seg },
];
const next = { type: 'next' };
const again = { type: 'again' };

describe('the rounds are math.js’s numbers, in the design’s order (v3, as built)', () => {
  it('🪢 R1 HIS boundary 47 into 7 · R2 R1 kept, another opening · R3 the apprentice 26: 3, 3, 3, 4', () => {
    const [r1, r2, r3] = DIVIDE_INQUIRY.rounds;
    expect([r1.seg.len, r1.n, r2.keep, r3.seg.len, r3.given.steps]).toEqual(['47', 7, 'R1', '26', [3, 3, 3, 4]]);
    expect(r1.seg.len).toBe(GIVENS.field.AB);
  });
  it('⚖️ on 46, opening 3: R0 the stone (5/4) · R1 M 5/4 in · R2 openings 2 and 3 · R3 N 9/5 out · R4 J 2/9 out', () => {
    const r = RATIO_INQUIRY.rounds;
    expect(r.map((x) => [x.id, x.name, `${x.p}/${x.q}`, x.where])).toEqual([
      ['R0', 'M', '5/4', 'in'],
      ['R1', 'M', '5/4', 'in'],
      ['R2', 'M', '5/4', 'in'],
      ['R3', 'N', '9/5', 'out'],
      ['R4', 'J', '2/9', 'out'],
    ]);
    expect(r[0].guess).toBe(true);
    expect(r[2].given).toEqual({ a: [5, 2, 'up'], b: [4, 3, 'down'] });
    expect(r.every((x) => x.seg.len === '46' && x.opening === 3)).toBe(true);
  });
  it('📏 R0 the garden 15 → 13, its side 12 · R1 15, 13, 12 · R2 joins D · R3 5, 11, 4 · R4 7, 6 and legs 4, 5', () => {
    const r = FOURTH_INQUIRY.rounds;
    expect(r[0].guess).toEqual({ garden: ['15', '12'], plan: '13' });
    expect(r[1].ropes).toEqual({ a: '15', b: '13', c: '12' });
    expect(r[2]).toMatchObject({ ropes: { a: '15', b: '13', c: '12' }, given: { join: 'D' } });
    expect(r[3].ropes).toEqual({ a: '5', b: '11', c: '4' });
    expect(r[4].ropes).toEqual({ a: '7', b: '6', legs: ['4', '5'] });
  });
});

describe('🪢 `divide` answers with the design’s facts', () => {
  it('R1: the right angle on (AB), opening 5 → 4, 4, 4, 4, 4, 4 and 23; P6 joined → six of 47/6 and a point at 329/6; then right', () => {
    let s = play(DIVIDE_INQUIRY, fanTry(5, 7, 7, 'perp', 'before'));
    // the set-square's right angle on (AB): the perpendiculars from the marks — a division that LOOKS regular (gate B 2)
    expect(s.row.inside).toEqual(NUMBERS.taqsim.R1.square);
    expect(s.row.parts).toEqual(['4', '4', '4', '4', '4', '4', '23']);
    expect(s.row).toMatchObject({ truth: 'before', right: true, held: false, equal: false, count: 7 });
    s = play(DIVIDE_INQUIRY, [again, ...fanTry(5, 7, 6, 'join', 'after')], s);
    expect(s.row.meets.map((m) => m.x)).toEqual(NUMBERS.taqsim.R1.p6);
    expect(s.row.meets.at(-1).x).toBe('329/6');
    expect(s.row).toMatchObject({ count: 6, equal: true, beyond: [7], held: false });
    s = play(DIVIDE_INQUIRY, [again, ...fanTry(5, 7, 7, 'join', 'between')], s);
    expect(s.row.parts).toEqual(Array(7).fill('47/7'));
    expect(s.row).toMatchObject({ truth: 'between', right: true, held: true });
  });
  it('R2 keeps R1: opening 4 on the ray below (AP7 = 28), the same seven points — R3: 6, 6, 6, 8', () => {
    let s = play(DIVIDE_INQUIRY, [...fanTry(5, 7, 7, 'join', 'between'), next]);
    expect(s.stage).toBe('reopen');
    s = play(DIVIDE_INQUIRY, [{ type: 'open', d: -1 }, { type: 'step' }, { type: 'predict', v: 'stay' }], s);
    expect(s.row.marks.at(-1)).toBe(Number(NUMBERS.taqsim.R2.AP7));
    expect(s.row).toMatchObject({ ray: 'down', truth: 'stay', held: true });
    s = play(DIVIDE_INQUIRY, [next, { type: 'predict', v: 'no' }], s);
    expect(s.row.parts).toEqual(['6', '6', '6', '8']);
    expect(s.row).toMatchObject({ truth: 'no', held: false, world: 'given' });
    s = play(DIVIDE_INQUIRY, [next], s);
    expect(s.done).toBe(true);
    const rows = FORGES[K1].fromInquiry(constructResult(s)).rows;
    expect(rows.map((c) => [c.id, c.held])).toEqual([
      ['R1', true],
      ['R2', true],
      ['R3', false],
    ]);
  });
});

describe('⚖️ `ratio` answers with the design’s facts', () => {
  const toRound = (i) => {
    const right = [
      [{ type: 'plant' }],
      marksTry([5, 'up'], [4, 'down'], 'in'),
      [{ type: 'predict', v: 'nearA' }],
      marksTry([9, 'up'], [5, 'up'], 'beyondB'),
    ];
    let s = initConstruct(RATIO_INQUIRY);
    for (let k = 0; k < i; k += 1) s = play(RATIO_INQUIRY, [...right[k], next], s);
    return s;
  };
  it('R0: knot 25 → 25/21, nearer A; knot 26 → 13/10, nearer B; the record 230/9 is no knot', () => {
    const from = initConstruct(RATIO_INQUIRY).knot;
    const at = (k) =>
      play(RATIO_INQUIRY, [
        ...Array(Math.abs(k - from)).fill({ type: 'knot', d: Math.sign(k - from) }),
        { type: 'plant' },
      ]);
    expect(at(25).row).toMatchObject({ ratio: '25/21', near: 'A', held: false });
    expect(at(26).row).toMatchObject({ ratio: '13/10', near: 'B', held: false });
    expect(equal(at(25).row.ratio, NUMBERS.nisba.R0['25']) && equal(at(26).row.ratio, NUMBERS.nisba.R0['26'])).toBe(
      true,
    );
    expect(NUMBERS.nisba.R1.right.at).toBe('230/9');
  });
  it('R1: 4 and 5 exchanged → 4/5; the same side → beyond B at 230; 5 up, 4 down → the record', () => {
    let s = play(RATIO_INQUIRY, marksTry([4, 'up'], [5, 'down'], 'in'), toRound(1));
    expect(s.row).toMatchObject({ ratio: '4/5', x: '184/9', meet: 'in', held: false });
    s = play(RATIO_INQUIRY, [again, ...marksTry([5, 'up'], [4, 'up'], 'beyondB')], s);
    expect(s.row).toMatchObject({ x: '230', meet: 'beyondB', ratio: '5/4', held: false });
    s = play(RATIO_INQUIRY, [again, ...marksTry([5, 'up'], [4, 'down'], 'in')], s);
    expect(s.row).toMatchObject({ x: '230/9', MB: '184/9', ratio: '5/4', held: true });
  });
  it('R2 the apprentice: 5/6, nearer A · R3: opposite → inside 207/7, then the same side → 103,5 · R4: before A at 92/7; exchanged → 9/2', () => {
    let s = play(RATIO_INQUIRY, [{ type: 'predict', v: 'nearA' }], toRound(2));
    expect(s.row).toMatchObject({ ratio: '5/6', x: '230/11', truth: 'nearA', held: false });
    s = play(RATIO_INQUIRY, marksTry([9, 'up'], [5, 'down'], 'beyondB'), toRound(3));
    expect(s.row).toMatchObject({ x: '207/7', meet: 'in', right: false, held: false });
    s = play(RATIO_INQUIRY, [again, ...marksTry([9, 'up'], [5, 'up'], 'beyondB')], s);
    expect(s.row).toMatchObject({ MA: '103,5', MB: '57,5', meet: 'beyondB', held: true });
    s = play(RATIO_INQUIRY, marksTry([9, 'up'], [2, 'up'], 'beforeA'), toRound(4));
    expect(s.row).toMatchObject({ meet: 'beyondB', ratio: '9/2', right: false, held: false });
    s = play(RATIO_INQUIRY, [again, ...marksTry([2, 'up'], [9, 'up'], 'beforeA')], s);
    expect(s.row).toMatchObject({ x: '-92/7', MA: '92/7', MB: '414/7', meet: 'beforeA', held: true });
    s = play(RATIO_INQUIRY, [next], s);
    expect(s.done).toBe(true);
    const rows = FORGES[K2].fromInquiry(constructResult(s)).rows;
    // the stone of R0 is the need, not a construction: no line of evidence
    expect(rows.every((c) => !c.guess)).toBe(true);
    expect(rows.filter((c) => c.held).map((c) => c.id)).toEqual(['R1', 'R3', 'R4']);
  });
});

describe('📏 `fourth` answers with the design’s facts', () => {
  const toRound = (i) => {
    const right = [
      [{ type: 'draw' }],
      planTry('C', 'shorter', 'OF'),
      [{ type: 'predict', v: 'longer' }],
      planTry('C', 'longer', 'OF'),
    ];
    let s = initConstruct(FOURTH_INQUIRY);
    for (let k = 0; k < i; k += 1) s = play(FOURTH_INQUIRY, [...right[k], next], s);
    return s;
  };
  it('R0: knot 10 → 15/13 against 6/5, knot 11 → 12/11; no knot gives 10,4', () => {
    const from = initConstruct(FOURTH_INQUIRY).knot;
    const at = (k) => play(FOURTH_INQUIRY, [...Array(from - k).fill({ type: 'knot', d: -1 }), { type: 'draw' }]);
    expect(at(10).row).toMatchObject({ left: '15/13', right: '6/5', held: false });
    expect(at(11).row).toMatchObject({ left: '15/13', right: '12/11', held: false });
    expect(NUMBERS.tul.R0.truth).toBe('10,4');
  });
  it('R1: join D → 180/13 (longer); C and EF → 1,6; C and OF → 10,4, the shape · R2 the apprentice: 180/13', () => {
    let s = play(FOURTH_INQUIRY, planTry('D', 'longer', 'OF'), toRound(1));
    expect(s.row).toMatchObject({ x: NUMBERS.tul.R1.inverted, truth: 'longer', held: false });
    expect(s.row.x).toBe('180/13');
    s = play(FOURTH_INQUIRY, [again, ...planTry('C', 'shorter', 'EF')], s);
    expect(s.row).toMatchObject({ x: '1,6', held: false });
    s = play(FOURTH_INQUIRY, [again, ...planTry('C', 'shorter', 'OF')], s);
    expect(s.row).toMatchObject({ x: NUMBERS.tul.R1.x, truth: 'shorter', held: true });
    s = play(FOURTH_INQUIRY, [next, { type: 'predict', v: 'longer' }], s);
    expect(s.row).toMatchObject({ join: 'D', x: '180/13', truth: 'longer', held: false, world: 'given' });
  });
  it('R3: 8,8, longer than 4 · R4: c = √41 between the knots 6 and 7, OF = 6/7 √41 — then the forge takes his plans', () => {
    let s = play(FOURTH_INQUIRY, planTry('C', 'longer', 'OF'), toRound(3));
    expect(s.row).toMatchObject({ x: '8,8', truth: 'longer', held: true });
    s = play(FOURTH_INQUIRY, [next, { type: 'hyp' }, ...planTry('C', 'shorter', 'OF')], s);
    expect(s.row).toMatchObject({ c: NUMBERS.tul.R4.c, x: NUMBERS.tul.R4.x, held: true });
    expect([s.row.c, knotBelow(s.row.c), NUMBERS.tul.R4.cKnot]).toEqual(['√41', 6, 6]);
    s = play(FOURTH_INQUIRY, [next], s);
    expect(s.done).toBe(true);
    const rows = FORGES[K3].fromInquiry(constructResult(s)).rows;
    expect(rows.map((c) => [c.id, c.join, c.read, c.held])).toEqual([
      ['R1', 'C', 'OF', true],
      ['R2', 'D', 'OF', false],
      ['R3', 'C', 'OF', true],
      ['R4', 'C', 'OF', true],
    ]);
  });
});

describe('a round where he only predicts says what is already built — never the order of the whole construction (gate N1)', () => {
  const T = CONSTRUCT_TEXT;
  const leadAt = (spec, i) => leadOf(spec, { i }, T);
  it.each([
    ['🪢 R2 (keeps R1)', DIVIDE_INQUIRY, 1, T.divide.keepLead('A')],
    ['🪢 R3 (the apprentice)', DIVIDE_INQUIRY, 2, T.divide.predictGiven(4)],
    ['⚖️ R2 (the apprentice)', RATIO_INQUIRY, 2, T.ratio.given('A', 'B')],
    ['📏 R2 (the apprentice)', FOURTH_INQUIRY, 2, T.fourth.given('D')],
  ])('%s', (_, spec, i, want) => {
    expect(leadAt(spec, i)).toBe(want);
    expect(leadAt(spec, i)).not.toMatch(/اعقد|اختر عددها|صِل نقطتين/);
  });
  it('his own rounds keep the lead of the construction', () => {
    expect(leadAt(DIVIDE_INQUIRY, 0)).toBe(T.divide.lead('A', 'B'));
    expect(leadAt(RATIO_INQUIRY, 1)).toBe(T.ratio.lead('A', 'B'));
    expect(leadAt(FOURTH_INQUIRY, 1)).toBe(T.fourth.lead);
  });
});

describe('the stone of ⚖️ R0 may be planted twice: he sees both sides of the record (gate N24)', () => {
  it('knot 25 (nearer A), then « عقدة أخرى » from there to 26 (nearer B); a third is not offered', () => {
    const from = initConstruct(RATIO_INQUIRY).knot;
    let s = play(RATIO_INQUIRY, [...Array(25 - from).fill({ type: 'knot', d: 1 }), { type: 'plant' }]);
    expect(s.row).toMatchObject({ knot: 25, near: 'A' });
    expect(canRetry(RATIO_INQUIRY, s)).toBe(true);
    s = play(RATIO_INQUIRY, [{ type: 'retry' }], s);
    expect(s).toMatchObject({ stage: 'guess', knot: 25 });
    s = play(RATIO_INQUIRY, [{ type: 'knot', d: 1 }, { type: 'plant' }], s);
    expect(s.row).toMatchObject({ knot: 26, near: 'B' });
    expect(canRetry(RATIO_INQUIRY, s)).toBe(false);
    expect(play(RATIO_INQUIRY, [{ type: 'retry' }], s)).toBe(s);
    s = play(RATIO_INQUIRY, [next], s);
    expect(s.i).toBe(1);
    // the two stones are the need, not constructions: no line of evidence
    expect(s.rows.filter((r) => r.guess)).toHaveLength(2);
  });
});

describe('each experiment renders whole on its lesson’s spec', () => {
  it.each(Object.entries(SPECS))('%s', (_, spec) => {
    const html = renderToString(createElement(Inquiry, { spec, game: { audio: { play() {} } }, onDone() {} }));
    expect(html).toContain('data-iq="construct"');
    expect(html).toContain(`data-iq-mode="${spec.mode}"`);
    expect(html).not.toMatch(/undefined|NaN/);
  });
});
