/**
 * THE FORGES of lesson `inshaat-talis`. The shared suite `describeForges` is NOT called: it caps a last step at four
 * lines (`PROVEN_LIMITS.useLines`, before the one-line-at-a-time step of 2026-11-27), and each of these last steps is
 * the design's five lines (N7, on the walk's list). Its checks are written here, on this lesson's cases, with five
 * lines allowed — then what is this lesson's own:
 *   - EXACTLY ONE RULE HOLDS per frame: every rule the tiles write (16 · 16 · 8) is run with the kit's `forge.js ›
 *     runOn` over EVERY construction the lesson can show (each experiment's whole range of tries, the apprentices', the
 *     mirror's attacks and nudges): the right rule agrees with the world on all of them; every other rule is refuted on
 *     the evidence of each road (his own constructions), by the round the design names;
 *   - each road is PLAYED through the world's reducer (`construct.js`): right at once, with misses, with the mirror;
 *   - the last steps: the design's distractors answered by their own facts; the rest refused;
 *   - every case drawn by the world's mirror and line; no sentence before a last step names the key.
 */
import { describe, it, expect } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { boxName, complete, runOn, ruleKey } from '../../../../../../common/gameworld/kit/forge';
import { boxesOf } from '../../../../../../common/gameworld/kit/authoring/forgeBlocks';
import {
  agreementErrors,
  allRules,
  looseComma,
  plain,
  said,
} from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import { Mirror, Line } from '../../../../../../common/gameworld/nilePyramids/forgeParts';
import {
  initConstruct,
  constructReducer,
  constructResult,
} from '../../../../../../common/gameworld/nilePyramids/construct';
import { rng } from '../../../../../../common/gameworld/kit/random';
import { FORGES, F1_HARD, F2_HARD, F3_HARD, USE1, USE2, USE3, caseId, fan, parallels, plan } from './forges';
import { DIVIDE_INQUIRY, FOURTH_INQUIRY, RATIO_INQUIRY } from './inquiries';
import { KEYS } from './journey';
import { GIVENS, K1, K2, K3, NUMBERS, equal, over, plus, times, write } from './math';

// the experiments' screens expose their state to the walks on `window` (dev only)
globalThis.window = globalThis.window ?? {};

// ───────── the roads: each experiment PLAYED through the world's reducer ─────────

const play = (spec, actions) => {
  let s = initConstruct(spec);
  for (const a of actions) s = constructReducer(spec, s, a);
  expect(s.done, `${spec.mode}: the experiment is played to its end`).toBe(true);
  return constructResult(s);
};
const next = { type: 'next' };
const again = { type: 'again' };
const fanTry = (o, k, j, on, v) => [
  ...Array(9).fill({ type: 'open', d: -1 }),
  ...Array(o - 2).fill({ type: 'open', d: 1 }),
  ...Array(k).fill({ type: 'step' }),
  { type: 'toJoin' },
  { type: 'join', k: j },
  { type: 'square', on },
  { type: 'predict', v },
];
const marksTry = ([ca, sa], [cb, sb], v = 'in') => [
  ...Array(ca - 1).fill({ type: 'count', d: 1, line: 'A' }),
  { type: 'side', side: sa, line: 'A' },
  ...Array(cb - 1).fill({ type: 'count', d: 1, line: 'B' }),
  { type: 'side', side: sb, line: 'B' },
  { type: 'join' },
  { type: 'predict', v },
];
const planTry = (to, seg, v = 'shorter') => [
  { type: 'joinTo', to },
  { type: 'predict', v },
  { type: 'pass' },
  { type: 'read', seg },
];
const R2_DIVIDE = [{ type: 'open', d: -1 }, { type: 'step' }, { type: 'predict', v: 'stay' }, next];
const R3_DIVIDE = [{ type: 'predict', v: 'no' }, next];
const RIGHT_FAN = fanTry(5, 7, 7, 'join', 'between');

const ROADS = {
  AT_ONCE: {
    [K1]: play(DIVIDE_INQUIRY, [...RIGHT_FAN, next, ...R2_DIVIDE, ...R3_DIVIDE]),
    [K2]: play(RATIO_INQUIRY, [
      { type: 'plant' },
      next,
      ...marksTry([5, 'up'], [4, 'down']),
      next,
      { type: 'predict', v: 'nearA' },
      next,
      ...marksTry([9, 'up'], [5, 'up'], 'beyondB'),
      next,
      ...marksTry([2, 'up'], [9, 'up'], 'beforeA'),
      next,
    ]),
    [K3]: play(FOURTH_INQUIRY, [
      { type: 'draw' },
      next,
      ...planTry('C', 'OF'),
      next,
      { type: 'predict', v: 'longer' },
      next,
      ...planTry('C', 'OF', 'longer'),
      next,
      { type: 'hyp' },
      ...planTry('C', 'OF'),
      next,
    ]),
  },
  /** the walk's road (design §9): the misses first, then right */
  MISSED: {
    [K1]: play(DIVIDE_INQUIRY, [
      ...fanTry(5, 7, 7, 'perp', 'between'),
      again,
      ...fanTry(5, 8, 7, 'join', 'between'),
      again,
      ...RIGHT_FAN,
      next,
      ...R2_DIVIDE,
      ...R3_DIVIDE,
    ]),
    [K2]: play(RATIO_INQUIRY, [
      { type: 'plant' },
      next,
      ...marksTry([4, 'up'], [5, 'down']),
      again,
      ...marksTry([5, 'up'], [4, 'down']),
      next,
      { type: 'predict', v: 'nearB' },
      next,
      ...marksTry([9, 'up'], [5, 'down'], 'beyondB'),
      again,
      ...marksTry([9, 'up'], [5, 'up'], 'beyondB'),
      next,
      ...marksTry([9, 'up'], [2, 'up'], 'beforeA'),
      again,
      ...marksTry([2, 'up'], [9, 'up'], 'beforeA'),
      next,
    ]),
    [K3]: play(FOURTH_INQUIRY, [
      { type: 'draw' },
      next,
      ...planTry('D', 'OF', 'longer'),
      again,
      ...planTry('C', 'EF'),
      again,
      ...planTry('C', 'OF'),
      next,
      { type: 'predict', v: 'longer' },
      next,
      ...planTry('D', 'OF'),
      again,
      ...planTry('C', 'OF', 'longer'),
      next,
      { type: 'hyp' },
      ...planTry('C', 'OF'),
      next,
    ]),
  },
  /** three misses in the first round: the mirror builds the record's construction (🪞) */
  MIRROR: {
    [K1]: play(DIVIDE_INQUIRY, [
      ...fanTry(5, 7, 7, 'perp', 'between'),
      again,
      ...fanTry(5, 7, 6, 'join', 'after'),
      again,
      ...fanTry(5, 6, 6, 'join', 'after'),
      again,
      next,
      ...R2_DIVIDE,
      ...R3_DIVIDE,
    ]),
    [K2]: play(RATIO_INQUIRY, [
      { type: 'plant' },
      next,
      ...marksTry([4, 'up'], [5, 'down']),
      again,
      ...marksTry([5, 'up'], [4, 'up'], 'beyondB'),
      again,
      ...marksTry([5, 'up'], [9, 'down']),
      again,
      next,
      { type: 'predict', v: 'nearA' },
      next,
      ...marksTry([9, 'up'], [5, 'up'], 'beyondB'),
      next,
      ...marksTry([2, 'up'], [9, 'up'], 'beforeA'),
      next,
    ]),
    [K3]: play(FOURTH_INQUIRY, [
      { type: 'draw' },
      next,
      ...planTry('D', 'OF', 'longer'),
      again,
      ...planTry('C', 'EF'),
      again,
      ...planTry('C', 'DF'),
      again,
      next,
      { type: 'predict', v: 'longer' },
      next,
      ...planTry('C', 'OF', 'longer'),
      next,
      { type: 'hyp' },
      ...planTry('C', 'OF'),
      next,
    ]),
  },
};
const rowsOf = (key, road) => FORGES[key].fromInquiry(ROADS[road][key]).rows;

// ───────── every construction the lesson can show, key by key ─────────

const AB47 = { A: 'A', B: 'B', len: GIVENS.field.AB };
const CD26 = { A: 'C', B: 'D', len: GIVENS.divide.apprentice.L };
/** 🪢: every fan he can lay on [AB] = 47 with equal steps (2 … 9 marks, openings 2 … 9), every mark joined, both
 * set-squares; every fan of 7 or 8 steps with ONE step changed; 3 000 random fans; the apprentice's; the mirror's. */
function fansOf() {
  const out = [];
  const both = (id, seg, n, steps) => {
    for (let j = 1; j <= steps.length; j += 1)
      for (const on of ['join', 'perp']) out.push(fan(id, seg, n, steps, j, on));
  };
  for (let k = 2; k <= 9; k += 1) for (let o = 2; o <= 9; o += 1) both('R1', AB47, 7, Array(k).fill(o));
  for (const k of [7, 8])
    for (let o = 2; o <= 9; o += 1)
      for (let i = 0; i < k; i += 1)
        for (let w = 2; w <= 9; w += 1)
          if (w !== o)
            both(
              'R1',
              AB47,
              7,
              Array.from({ length: k }, (_, x) => (x === i ? w : o)),
            );
  const rand = rng(4242);
  for (let t = 0; t < 3000; t += 1) {
    const k = 2 + Math.floor(rand() * 8);
    both(
      'R1',
      AB47,
      7,
      Array.from({ length: k }, () => 2 + Math.floor(rand() * 8)),
    );
  }
  both('R3', CD26, 4, [3, 3, 3, 4]);
  return out;
}
const AB46 = { A: 'A', B: 'B', len: GIVENS.river.AB };
/** ⚖️: every pair of mark counts (1 … 9) and sides, at the river's opening, for the records M, N and J; the
 * apprentice's two openings. */
function linesOf() {
  const out = [];
  const U = Number(GIVENS.river.opening);
  for (const [id, name, rec] of [
    ['R1', 'M', GIVENS.river.M],
    ['R3', 'N', GIVENS.river.N],
    ['R4', 'J', GIVENS.river.J],
  ])
    for (let ca = 1; ca <= 9; ca += 1)
      for (let cb = 1; cb <= 9; cb += 1)
        for (const sa of ['up', 'down'])
          for (const sb of ['up', 'down']) out.push(parallels(id, AB46, name, rec, [ca, U, sa], [cb, U, sb]));
  out.push(parallels('R2', AB46, 'M', GIVENS.river.M, [5, 2, 'up'], [4, 3, 'down']));
  return out;
}
/** 📏: every plan (2 joins × 4 segments) on R1, R3 and R4's ropes. */
function plansOf() {
  const FO = GIVENS.fourth;
  const R4 = { a: FO.R4.a, b: FO.R4.b, legs: FO.R4.legs };
  return [
    ['R1', FO.R1],
    ['R3', FO.R3],
    ['R4', R4],
  ].flatMap(([id, ropes]) => ['C', 'D'].flatMap((j) => ['OF', 'EF', 'DF', 'OD'].map((r) => plan(id, ropes, j, r))));
}
const ALL = { [K1]: fansOf(), [K2]: linesOf(), [K3]: plansOf() };
/** Every case a forge can SHOW: his evidence on each road, its attacks for every rule, its nudges. */
const shownCases = (key) => {
  const F = FORGES[key];
  return Object.keys(ROADS).flatMap((road) => {
    const rows = rowsOf(key, road);
    return [
      ...rows,
      ...allRules(F).flatMap((rule) => F.attacks(rule, rows)),
      ...[1, 2, 3].flatMap((n) => F.nudge(n, rows).cases),
    ];
  });
};

describe('one forge per key, in the order of the story, each on its experiment', () => {
  it('the keys, their experiments, their tiles: 16 · 16 · 8 rules', () => {
    expect(Object.keys(FORGES)).toEqual(KEYS);
    expect(KEYS).toEqual([K1, K2, K3]);
    expect([FORGES[K1].inquiry, FORGES[K2].inquiry, FORGES[K3].inquiry]).toEqual([
      DIVIDE_INQUIRY,
      RATIO_INQUIRY,
      FOURTH_INQUIRY,
    ]);
    expect(KEYS.map((k) => allRules(FORGES[k]).length)).toEqual([16, 16, 8]);
    for (const key of KEYS) {
      const F = FORGES[key];
      expect(F.key).toBe(key);
      expect(F.predictCases([])).toEqual([]);
      expect(F.slots.length).toBe(2);
      for (const s of F.slots) expect(s.options.length).toBeLessThanOrEqual(4);
      const rules = allRules(F);
      for (const rule of rules) expect(complete(F, rule), ruleKey(F, rule)).toBe(true);
      expect(complete(F, { ...rules.find(F.isTheRule), [F.slots[0].id]: null })).toBe(false);
    }
  });
});

describe('EXACTLY ONE RULE HOLDS in each frame — every rule run (kit/forge.js › runOn) over every construction the lesson can show', () => {
  it.each(KEYS)('%s', (key) => {
    const F = FORGES[key];
    const rules = allRules(F);
    const cases = [...ALL[key], ...shownCases(key)];
    expect(cases.length).toBeGreaterThan(key === K3 ? 30 : 300);
    const holding = rules.filter((rule) => runOn(F, rule, cases).bad === -1);
    expect(holding).toHaveLength(1);
    expect(F.isTheRule(holding[0])).toBe(true);
    // each case of the experiment both ways: the world says « yes » to some, « no » to others
    expect(new Set(cases.map((c) => c.held))).toEqual(new Set([true, false]));
  });
});

/** The round of his evidence that refutes each false rule (design §4.1–§4.3, « The refutations »). */
const REFUTED_BY = {
  [K1]: (rule) => (rule.steps === 'a4' && rule.lines === 'b1' ? 'R3' : 'R1'),
  [K2]: (rule) => {
    if (rule.marks === 'c3' && (rule.sides === 's1' || rule.sides === 's3')) return 'R2';
    if (rule.marks === 'c1' && rule.sides === 's3') return 'R3';
    return 'R1';
  },
  [K3]: () => 'R1',
};

describe('on ANY road every false rule falls in front of him — on his own constructions, by the round the design names', () => {
  for (const road of Object.keys(ROADS))
    it.each(KEYS)(`${road} — %s`, (key) => {
      const F = FORGES[key];
      const rows = rowsOf(key, road);
      expect(runOn(F, allRules(F).find(F.isTheRule), rows).bad).toBe(-1);
      for (const rule of allRules(F).filter((r) => !F.isTheRule(r))) {
        const run = runOn(F, rule, rows);
        expect(run.bad, `${key} ${ruleKey(F, rule)}`).toBeGreaterThanOrEqual(0);
        const c = run.marks[run.bad];
        expect(F.says(rule, c)).not.toBe(c.held);
        // the design's round — or an earlier miss of his own that already says it
        if (road === 'AT_ONCE') expect(c.id, `${key} ${ruleKey(F, rule)}`).toBe(REFUTED_BY[key](rule));
        plain(F.text.refuted(c));
        said(F.explain(rule, c));
        // and should it ever survive: the mirror has a case that breaks it
        const [a] = F.attacks(rule, []);
        expect(a, `${key} ${ruleKey(F, rule)}: an attack`).toBeTruthy();
        expect(F.says(rule, a)).not.toBe(a.held);
      }
    });
});

describe('the right rule meets the design’s two attacks — a « yes » and a « no » of the world', () => {
  const HARD = { [K1]: F1_HARD, [K2]: F2_HARD, [K3]: F3_HARD };
  it.each(KEYS)('%s', (key) => {
    const F = FORGES[key];
    const right = allRules(F).find(F.isTheRule);
    for (const road of Object.keys(ROADS)) {
      const rows = rowsOf(key, road);
      const list = F.attacks(right, rows);
      expect(list.map(caseId)).toEqual(HARD[key].map(caseId));
      expect(list.map((c) => c.held)).toEqual([true, false]);
      for (const c of list) expect(F.says(right, c)).toBe(c.held);
      const after = F.evidence([...rows, { ...list[0], mirror: true }]);
      expect(F.attacks(right, after).map(caseId)).not.toContain(caseId(list[0]));
    }
  });
  it('the numbers of the attacks are the design’s', () => {
    expect(F1_HARD[0].parts).toEqual(Array(6).fill('29/6'));
    // the perpendiculars to (EF) from the marks 4, 8 … 20: their feet at 4/5 of each — 3,2 five times, then 13
    // (b2's construction, met in the mirror whatever he built — gate B 2 of unit 9, 2026-11-29)
    expect(F1_HARD[1].parts).toEqual([...Array(5).fill('3,2'), '13']);
    expect(F1_HARD[1]).toMatchObject({ equal: false, held: false, square: 'perp' });
    expect([F2_HARD[0].MA, F2_HARD[0].MB, F2_HARD[1].x]).toEqual(['18', '21', '195/14']);
    expect(NUMBERS.nisba.attack.L).toMatchObject({ MA: '48,75', MB: '87,75' });
    expect([F3_HARD[0].x, F3_HARD[1].x]).toEqual(['5,625', '140/13']);
    expect(NUMBERS.tul.attacks.map((a) => a.x)).toEqual(['5,625', '18,2']);
  });
});

describe('his evidence: nothing he did is lost, nothing counted twice, the mirror’s after his', () => {
  it.each(KEYS)('%s', (key) => {
    const F = FORGES[key];
    for (const road of Object.keys(ROADS)) {
      const rows = rowsOf(key, road);
      expect(rows.length).toBeGreaterThan(0);
      expect(new Set(rows.map(caseId)).size).toBe(rows.length);
      expect(F.evidence(rows)).toEqual(rows);
      expect(F.evidence([...rows, ...rows])).toHaveLength(rows.length);
      const [p] = F.attacks(allRules(F).find(F.isTheRule), rows);
      const more = F.evidence([...rows, { ...p, mirror: true }]);
      expect(more).toHaveLength(rows.length + 1);
      expect(more.at(-1).mirror).toBe(true);
      // every try of the experiment is a line (the guesses of R0 are the need, not a construction)
      const tries = ROADS[road][key].rows.filter((r) => !r.guess);
      expect(rows).toHaveLength(new Set(tries.map(caseId)).size);
    }
    // the mirror's construction (🪞) after three misses is a line, marked
    expect(rowsOf(key, 'MIRROR').some((c) => c.mirror && c.held)).toBe(true);
  });
  it('🪢: a mark laid past the joined one throws a point beyond B — seven equal parts, but not [AB] into seven', () => {
    const c = rowsOf(K1, 'MISSED').find((r) => r.steps.length === 8);
    expect(c).toMatchObject({ count: 7, equal: true, beyond: [8], held: false, tag: 'نقطة بعد $B$' });
  });
});

describe('the robot helps without giving the rule: three pairs built in the mirror, never a choice of rules', () => {
  it.each(KEYS)('%s', (key) => {
    const F = FORGES[key];
    const right = allRules(F).find(F.isTheRule);
    for (const road of Object.keys(ROADS)) {
      const rows = rowsOf(key, road);
      const hard = F.attacks(right, rows).map(caseId);
      for (const n of [1, 2, 3]) {
        const h = F.nudge(n, rows);
        expect(h.kind).toBe('experiment');
        expect(h.cases).toHaveLength(2);
        expect(h.cases[0].held).not.toBe(h.cases[1].held);
        for (const c of h.cases) {
          expect(rows.some((r) => caseId(r) === caseId(c))).toBe(false);
          expect(hard).not.toContain(caseId(c));
        }
      }
    }
    for (const s of F.slots) expect(F.text.experiment).not.toContain(s.options.find((o) => o.id === right[s.id]).label);
  });
});

// ───────── the words ─────────

/** The words of each key's NAME (its tablet) and of what only the tablet says: never before the last step. */
const FORBIDDEN = {
  [K1]: /متقايس|تقسيم قطعة|\\frac\{k\}\{n\}/,
  [K2]: /الحدّ الأصغر|بنسبة معلومة|تقسم قطعة/,
  [K3]: /الرابع المتناسب|متناسب|b \\times c|إنشاء قطعة/,
};
/** What a lead, a frame or a nudge never says: the content of a tile (gate: no lead says another tile's content). */
const TILE_WORDS =
  /العلامة الأخيرة|موازيات|عمودية|بأيّ فتحة|جهتين مختلفتين|الجهة نفسها|الفتحة نفسها|p \+ q|نصل .*E.* بـ .*C/;
const chipOf = (F, s, o) => (F.chip ? F.chip(s, o) : o.label);
function sentences(key) {
  const F = FORGES[key];
  const T = F.text;
  const rules = allRules(F);
  return [
    ...[
      'title',
      'log',
      'frame',
      'buildLead',
      'testing',
      'agreed',
      'experiment',
      'wordsHint',
      'survived',
      'yes',
      'no',
    ].map((k) => T[k]),
    ...F.slots.flatMap((s) => [s.label, ...s.options.map((o) => o.label)]),
    ...rules.flatMap((r) => [
      F.ruleText(r),
      ...F.slots.map((s) =>
        chipOf(
          F,
          s,
          s.options.find((o) => o.id === r[s.id]),
        ),
      ),
    ]),
    ...shownCases(key).flatMap((c) => [
      T.attack(c),
      T.refuted({ ...c, says: true }),
      T.refuted({ ...c, says: false }),
      c.tag,
      c.head,
      ...rules.map((r) => F.explain(r, c)),
    ]),
    ...[true, false].flatMap((y) => [T.says(y), T.broken(y)]),
  ];
}

describe('every moment of a forge is worded — plain where the screen writes plain text, agreed, no rule named', () => {
  it.each(KEYS)('%s', (key) => {
    const F = FORGES[key];
    const T = F.text;
    for (const s of sentences(key)) {
      said(s);
      expect(s, `${key}: ${s}`).not.toMatch(FORBIDDEN[key]);
      expect(agreementErrors(s), s).toEqual([]);
      expect(looseComma(s), s).toBe(false);
    }
    // the rule he sealed, the frame, the last step's facts and a memo's trap are written through MathText (RuleForge.jsx,
    // Tablet.jsx, KnowledgePage.jsx): a ratio there is a real fraction, never letters with « / »
    for (const rule of allRules(F)) {
      said(F.ruleText(rule));
      for (const s of F.slots)
        plain(
          chipOf(
            F,
            s,
            s.options.find((o) => o.id === rule[s.id]),
          ),
        );
    }
    for (const s of F.slots) {
      plain(s.label);
      for (const o of s.options) plain(o.label);
    }
    for (const k of [
      'title',
      'log',
      'yes',
      'no',
      'buildLead',
      'testing',
      'agreed',
      'fire',
      'survived',
      'wordsHint',
      'experiment',
      'useOk',
    ])
      plain(T[k]);
    for (const y of [true, false]) {
      plain(T.says(y));
      plain(T.broken(y));
    }
    said(T.frame);
    for (const x of Object.values(T.use)) said(x);
    for (const k of ['frame', 'buildLead', 'agreed', 'testing', 'experiment', 'wordsHint'])
      expect(T[k], `${key} ${k}`).not.toMatch(TILE_WORDS);
  });
  it('« the side of the smaller term » is MET, not forged: no tile of ⚖️ carries it (design N1)', () => {
    for (const s of FORGES[K2].slots) for (const o of s.options) expect(o.label).not.toMatch(/الأصغر|الأقرب/);
  });
});

describe('every case it shows is drawn by the world: its mirror and its line, a short tag', () => {
  /** A tag as SEEN: a formula's dollars are not drawn, a fraction is as wide as its wider term. */
  const seen = (t) =>
    String(t)
      .replace(/\\[dt]?frac\{([^}]*)\}\{([^}]*)\}/g, (_, a, b) => (a.length >= b.length ? a : b))
      .replace(/\$/g, '').length;
  it.each(KEYS)('%s', (key) => {
    const cases = shownCases(key);
    const ids = new Set();
    for (const c of cases) {
      if (ids.has(caseId(c))) continue;
      ids.add(caseId(c));
      expect(seen(c.tag), c.tag).toBeLessThanOrEqual(12);
      for (const stage of ['ask', 'done']) {
        const html = renderToString(createElement(Mirror, { c, stage }));
        expect(html, caseId(c)).toContain('np-cxm');
        expect(html).not.toMatch(/undefined|NaN/);
      }
      const line = renderToString(createElement(Line, { c }));
      expect(line).toContain(`data-rf-construct="${c.mode}"`);
      expect(line).not.toMatch(/undefined|NaN/);
    }
  });
  it('a ratio is written over its bar, never as a decimal: J exchanged is 9/2, never 4,5 (gate C6)', () => {
    const c = parallels('R4', AB46, 'J', GIVENS.river.J, [9, 3, 'up'], [2, 3, 'up']);
    expect(c.tag).toBe('$\\tfrac{JA}{JB} = \\tfrac{9}{2}$');
    for (const s of sentences(K2)) expect(s).not.toMatch(/4[,.]5(?!\d)/);
  });
});

// ───────── the last steps: five lines, one thought each ─────────

const SOLVE = {
  [K1]: (c) => ({
    count: String(c.n),
    join: `P${'₀₁₂₃₄₅₆₇₈₉'[c.n]}`,
    par: String(c.n - 1),
    fn: String(c.k),
    fd: String(c.n),
    gm: write(times(over(String(c.k), String(c.n)), c.seg.len)),
  }),
  [K2]: (c) => ({ kr: String(c.K.p), kt: String(c.K.q), ks: 'opp', rk: c.K.MA, ls: 'same', lw: 'afterT', rl: c.L.MA }),
  [K3]: (c) => {
    const [n, d] = write(times(c.k, '3')).split('/');
    return {
      join: 'C',
      x: write(over(times(c.b, c.c), c.a)),
      h2: write(plus(times(c.legs[0], c.legs[0]), times(c.legs[1], c.legs[1]))),
      hc: '3',
      pn: n,
      pd: d,
    };
  },
};

describe('ends on a case the mirror does not build — the rule decides, typed in its own shape, one line at a time', () => {
  it.each(KEYS)('%s', (key) => {
    const F = FORGES[key];
    const c = F.use.make(rng(7));
    const vals = SOLVE[key](c);
    const lines = F.use.lines(c);
    expect(lines).toHaveLength(5);
    const boxes = lines.flatMap((l) => boxesOf(l.tokens));
    expect(boxes.map(boxName).sort()).toEqual(Object.keys(vals).sort());
    for (const l of lines) expect(boxesOf(l.tokens).length).toBeLessThanOrEqual(4);
    for (const t of boxes)
      if (t.choice != null) expect(t.options.map((o) => o.id)).toContain(vals[t.choice]);
      else if (t.decimal) expect(String(vals[t.slot])).toMatch(/^\d+(,\d+)?$/);
      else expect(String(vals[t.slot]).length).toBeLessThanOrEqual(t.w);
    const words = (t) =>
      typeof t === 'string' ? [t] : [t.label, ...(t.choice != null ? t.options.map((o) => o.text) : [])];
    for (const l of lines)
      for (const t of l.tokens)
        if (t?.frac) for (const x of [t.frac.n, t.frac.d]) words(x).forEach(plain);
        else words(t).forEach(plain);
    expect(F.use.check(c, vals)).toBe('ok');
    said(F.text.tryKey(c));
    expect(agreementErrors(F.text.tryKey(c))).toEqual([]);
    expect(looseComma(F.text.tryKey(c))).toBe(false);
    // each box wrong in turn — off by 100, every other option of a choice — is refused with a sentence of `text.use`
    const box = Object.fromEntries(boxes.map((t) => [boxName(t), t]));
    for (const name of Object.keys(vals)) {
      const t = box[name];
      const wrong =
        t.choice != null
          ? t.options.map((o) => o.id).filter((id) => id !== vals[name])
          : [write(plus(vals[name], '100'))];
      for (const w of wrong) {
        const fb = F.use.check(c, { ...vals, [name]: w });
        expect(fb, `${key} ${name} = ${w}`).not.toBe('ok');
        expect(typeof F.text.use[fb], `${key} text.use.${fb}`).toBe('string');
      }
    }
  });

  it('🪢 [GH] = 51 into 6: 6 · P₆ · 5 · 5/6 (or 10/12) · 42,5 — and the design’s distractors, each its own fact', () => {
    const F = FORGES[K1];
    const v = SOLVE[K1](USE1);
    expect(v).toEqual({ count: '6', join: 'P₆', par: '5', fn: '5', fd: '6', gm: '42,5' });
    expect(F.use.check(USE1, { ...v, fn: '10', fd: '12' })).toBe('ok');
    const fb = (patch) => F.use.check(USE1, { ...v, ...patch });
    expect([fb({ count: '5' }), fb({ count: '7' })]).toEqual(['count', 'count']);
    expect([fb({ join: 'P₅' }), fb({ join: 'P₁' })]).toEqual(['joinBefore', 'joinFirst']);
    expect(fb({ par: '6' })).toBe('parJoined');
    expect(fb({ fn: '5', fd: '7' })).toBe('ratio');
    expect(fb({ gm: '8,5' })).toBe('gmFirst');
    expect(USE1.first).toBe('8,5');
    // N13: no fact writes the number asked
    for (const t of Object.values(F.text.use)) expect(t).not.toMatch(/42[,.]5|(?<![\d₀-₉])6(?!\d)/);
  });

  it('⚖️ [RT] = 48, KR/KT = 9/7, LR/LT = 7/3: 9, 7, opposite · 27 · the same side · after T · 84', () => {
    const F = FORGES[K2];
    const v = SOLVE[K2](USE2);
    expect(v).toEqual({ kr: '9', kt: '7', ks: 'opp', rk: '27', ls: 'same', lw: 'afterT', rl: '84' });
    const fb = (patch) => F.use.check(USE2, { ...v, ...patch });
    expect(fb({ kr: '7', kt: '9' })).toBe('swapped');
    expect(fb({ ks: 'same' })).toBe('kSame');
    expect(fb({ rk: '21' })).toBe('rkPiece');
    expect(equal(USE2.partForWhole, '432/7')).toBe(true);
    expect([fb({ rk: '61,7' }), fb({ rk: '61,71' })]).toEqual(['rkWhole', 'rkWhole']);
    expect(fb({ ls: 'opp' })).toBe('lOpp');
    expect([fb({ lw: 'beforeR' }), fb({ lw: 'between' })]).toEqual(['lBefore', 'lBetween']);
    expect(fb({ rl: '36' })).toBe('rlPiece');
    // gate C1: the segment is [RT] — the joining line keeps its name (EF) nowhere on this step
    const all = [
      F.text.tryKey(USE2),
      ...Object.values(F.text.use),
      ...F.use.lines(USE2).flatMap((l) => l.tokens.map((t) => JSON.stringify(t))),
    ];
    for (const t of all) expect(t).not.toMatch(/EF|\[AB\]/);
  });

  it('📏 a = 8, b = 11, c = 10; legs 6 and 15: C · 13,75 · 261 · 3 · 12/7 — the inverted product, the sums, the bare root', () => {
    const F = FORGES[K3];
    const v = SOLVE[K3](USE3);
    expect(v).toEqual({ join: 'C', x: '13,75', h2: '261', hc: '3', pn: '12', pd: '7' });
    expect([USE3.hyp, USE3.part, USE3.inverted]).toEqual(['3√29', '12/7√29', '80/11']);
    const fb = (patch) => F.use.check(USE3, { ...v, ...patch });
    expect(fb({ join: 'D' })).toBe('joinD');
    expect(fb({ x: '7,27' })).toBe('joinD');
    expect([fb({ h2: '441' }), fb({ h2: '21' })]).toEqual(['h2Square', 'h2Sum']);
    expect(fb({ hc: '9' })).toBe('hcSquare');
    expect(fb({ pn: '4', pd: '7' })).toBe('partRoot');
    expect(F.use.check(USE3, { ...v, pn: '24', pd: '14' })).toBe('ok');
    // gate C9: the hypotenuse is h, never e — the card holds the point E
    expect(F.text.tryKey(USE3)).toMatch(/\$h\$ وتر مثلّث قائم/);
    expect(F.text.use.hcSquare).toContain('261 = 9 × 29');
  });
});
