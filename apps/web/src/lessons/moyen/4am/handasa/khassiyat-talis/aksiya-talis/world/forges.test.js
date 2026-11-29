/**
 * THE FORGES of lesson `aksiya-talis`: the shared checks (`describeForges` — kit/authoring/test/suites.js) for 🔁; the
 * same checks written here for 🧭, whose frame is ONE slot of four methods (the suite asks two to four columns); then
 * what is this lesson's own — every rule of each frame run over the lesson's cases with the kit's `forge.js`, exactly
 * one holds and every other falls on the computed case the design names (§3.1, §3.2), the world's facts, the last
 * steps, every case drawn by the world's mirror and line.
 */
import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { boxName, complete, ruleKey, runOn } from '../../../../../../common/gameworld/kit/forge';
import { boxesOf } from '../../../../../../common/gameworld/kit/authoring/forgeBlocks';
import { allRules, describeForges, plain, said } from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import { Mirror, Line, UseFigure } from '../../../../../../common/gameworld/nilePyramids/forgeParts';
import { carryFact } from '../../../../../../common/gameworld/nilePyramids/logic';
import {
  APART_MIN,
  initStake,
  stakeFigure,
  stakeLaw,
  stakeReducer,
  stakeResult,
} from '../../../../../../common/gameworld/nilePyramids/stake';
import { stakeVerdict } from '../../../../../../common/gameworld/nilePyramids/StakeMirror';
import { lastStepFigure } from '../../../../../../common/gameworld/nilePyramids/figure';
import {
  FORGES,
  F1_HARD,
  F1_NUDGES,
  F2_HARD,
  F2_NUDGES,
  USE1,
  USE1_FIG,
  USE2,
  USE2_FIG,
  plantInquiry,
  thirdRatio,
  valuesOf,
} from './forges';
import { EXTEND_INQUIRY } from './inquiries';
import { EXTEND_ROUNDS, PLANT_ROUNDS, RIGHT_POINTS } from './test/oracle';
import { KEYS } from './journey';
import { STORY, JUDGED, plantedAt } from './story';
import { TABLETS } from './tablets';
import { FIELD_RIGHT, K1, K2, NUMBERS, POINTS, equal, meetDistance, over, read, rounded, times, write } from './math';

// the experiments' screens expose their state to the walks on `window` (dev only)
globalThis.window = globalThis.window ?? {};

const F = FORGES;
const A = NUMBERS.aksiya;
const X = NUMBERS.madbuta;

// ───────── what the WORLD logs (`story.evidence`), from tries as `Game.js` logs them ─────────
/** The world's own verdict of a try (the shared contract's `carry`, on the ground's exact points): under · on · over. */
const REF = {
  plantN: ['M', ['B', 'C']],
  plantQ: ['P', ['M', 'N']],
  measureOD: ['C', ['A', 'B']],
  plantD2: ['C', ['A', 'B']],
};
const worldFact = (step, knot) => {
  const j = JUDGED[step];
  const P = { ...POINTS[j.stage], N: RIGHT_POINTS.N };
  const [first, [x, y]] = REF[step];
  const second = STORY.ground[j.stage].steps.find((s) => s.id === step).plants ? plantedAt(step, knot) : P[j.names.D];
  return carryFact(P[first], second, P[x], P[y]);
};
const gameOf = (tries) => ({
  log: tries.map(([step, knot]) => ({
    kind: 'judge',
    stage: JUDGED[step].stage,
    step,
    knot,
    fact: worldFact(step, knot),
  })),
});
const FIELD_TRIES = [
  ['plantN', '22'], // the inverted ratio
  ['plantN', '57'], // over by 0,6
  ['plantN', '68'], // the difference
  ['plantN', FIELD_RIGHT.AN],
  ['plantQ', '24'], // the right length, towards C
  ['plantQ', '-25'],
  ['plantQ', FIELD_RIGHT.AQ],
];
const FIELD_ROWS = STORY.evidence(gameOf(FIELD_TRIES), 'field');
const YARD_ROWS = STORY.evidence(
  gameOf([
    ['measureOD', NUMBERS.madbuta.X1.OD],
    ['plantD2', '50'],
    ['plantD2', NUMBERS.madbuta.X1b.OD],
  ]),
  'workshop',
);

// ───────── each experiment played through its world's reducer ─────────
/** He plays every round: `side` picks D's side when he must, `say(round, landing)` what he predicts. */
function play(spec, { side = 'far', say = () => (spec.mode === 'plant' ? 'yes' : 'parallel') } = {}) {
  let s = initStake(spec);
  for (let n = 0; n < 60 && !s.done; n += 1) {
    if (s.stage === 'side') s = stakeReducer(spec, s, { type: 'side', v: side });
    else if (s.stage === 'predict') s = stakeReducer(spec, s, { type: 'predict', v: say(s.i, s.j) });
    else s = stakeReducer(spec, s, { type: 'next' });
  }
  expect(s.done).toBe(true);
  return stakeResult(s);
}
/** The field's log first (the kit calls `evidence(log)` before it reads `inquiry`), then the experiment. */
F[K1].evidence(FIELD_ROWS);
const PLANT_SPEC = F[K1].inquiry;
const PLANT_RESULT = play(PLANT_SPEC);
const EXTEND_RESULT = play(EXTEND_INQUIRY, { say: (i) => (i === EXTEND_ROUNDS.X2 ? 'parallel' : 'meet') });

const n1 = USE1.names;
const SOLVE = {
  [K1]: (c) => ({
    order: 'same',
    an: read(c.KG).n.toString(),
    ad: read(c.KE).n.toString(),
    bn: read(c.KH).n.toString(),
    bd: read(c.KF).n.toString(),
    why: 'two',
  }),
  [K2]: (c) => ({
    an: c.AM,
    ad: c.AB,
    bn: c.AN,
    bd: c.AC,
    p1: write(times(c.AM, c.AC)),
    p2: write(times(c.AB, c.AN)),
    par: 'not',
    why: 'cross',
  }),
};
/** The words of each key's NAME and of what it states: no sentence of its forge says them before its last step. */
const FORBIDDEN = {
  [K1]: /العكسية|تكفي|النسبتان من|طالس/,
  [K2]: /مضبوط|عدم التوازي|بالخلف|المدوّرة تخدع|متصالب|طالس/,
};

const suite = describeForges({
  forges: { [K1]: F[K1] },
  keys: [K1],
  roads: { MISSED: { [K1]: FIELD_ROWS }, LOST: { [K1]: [] } },
  inquiry: { [K1]: PLANT_RESULT },
  solve: SOLVE,
  forbidden: { [K1]: FORBIDDEN[K1] },
  tiles: { [K1]: 9 },
});

const rowsOf = (key) => (key === K1 ? suite.rowsOf(K1, { [K1]: FIELD_ROWS }) : F[K2].fromInquiry(EXTEND_RESULT).rows);
const rule = (key, r) => allRules(F[key]).find((x) => ruleKey(F[key], x) === ruleKey(F[key], r));
/** Where a rule falls: the first case of his evidence that contradicts it (the kit's `runOn`), or null. */
const fallOn = (key, r) => {
  const run = runOn(F[key], rule(key, r), rowsOf(key));
  return run.bad >= 0 ? run.marks[run.bad] : null;
};

describe('the forges’ ids are the lesson’s; each key has its tablet', () => {
  it('one forge per key, in the order of the story; each id quoted in forges.js (the status script)', () => {
    expect(Object.keys(F)).toEqual(KEYS);
    expect(KEYS).toEqual([K1, K2]);
    const src = readFileSync(new URL('./forges.js', import.meta.url), 'utf8');
    for (const k of KEYS) expect(src.includes(`'${k}'`), k).toBe(true);
    for (const k of KEYS) expect(F[k].key).toBe(k);
  });
  it('the tablet names each key AFTER its forge, on numbers he met in it (his canals; X2 of the yard)', () => {
    expect(Object.keys(TABLETS)).toEqual(KEYS);
    const r1 = rowsOf(K1);
    const canal = r1.find((c) => c.fig.names.C === 'M' && c.held);
    expect(canal.fig.OD).toBe(FIELD_RIGHT.AN);
    expect(TABLETS[K1].math[0]).toContain(`{${canal.fig.OD}}`);
    const x2 = rowsOf(K2).find((c) => c.fig.OC === X.X2.OC && c.fig.OD === X.X2.OD);
    expect(x2 && !x2.held).toBe(true);
    expect(TABLETS[K2].math[1]).toContain(X.X2.cross[0]);
  });
});

// ═════════ 🧭 — the shared checks, written for a frame of ONE slot ═════════
describe(`${K2} — the shared checks of a forge (one slot of four methods)`, () => {
  const F2 = F[K2];
  const rows = rowsOf(K2);
  const rules = allRules(F2);
  const right = rules.find(F2.isTheRule);

  it('four rules can be written, exactly ONE holds; the forge opens on its experiment, no prediction asked', () => {
    expect(rules).toHaveLength(4);
    expect(rules.filter(F2.isTheRule)).toHaveLength(1);
    expect(F2.slots).toHaveLength(1);
    for (const r of rules) expect(complete(F2, r)).toBe(true);
    expect(complete(F2, { how: null })).toBe(false);
    expect(F2.inquiry.kind).toBe('stake');
    expect(F2.predictCases(rows)).toEqual([]);
  });
  it('nothing he did is lost, nothing counted twice; a case the mirror built joins his lines as the mirror’s', () => {
    expect(new Set(rows.map(F2.caseId)).size).toBe(rows.length);
    expect(F2.evidence(rows)).toEqual(rows);
    const [p] = F2.attacks(right, rows);
    const more = F2.evidence([...rows, { ...p, mirror: true }]);
    expect(more).toHaveLength(rows.length + 1);
    expect(more.at(-1).mirror).toBe(true);
  });
  it('the right rule agrees with all he saw, and survives two attacks — one that meets, one that does not', () => {
    expect(runOn(F2, right, rows).bad).toBe(-1);
    const list = F2.attacks(right, rows);
    expect(list.map(F2.caseId)).toEqual(F2_HARD.map(F2.caseId));
    expect(new Set(list.map((c) => c.held))).toEqual(new Set([true, false]));
    for (const c of list) expect(F2.says(right, c)).toBe(c.held);
    expect(F2.attacks(right, F2.evidence([...rows, { ...list[0], mirror: true }])).map(F2.caseId)).not.toContain(
      F2.caseId(list[0]),
    );
  });
  it('every sentence is worded; plain where the screen writes plain text; none names the key or its method', () => {
    // the rule he sealed, the frame, the last step's facts and a memo's trap are written through MathText (RuleForge.jsx,
    // Tablet.jsx, KnowledgePage.jsx): a ratio there is a real fraction, never letters with « / »
    for (const r of rules) {
      said(F2.ruleText(r));
      for (const c of [...rows, ...F2_HARD, ...F2_NUDGES.flat()]) said(F2.explain(r, c));
    }
    for (const s of F2.slots) [s.label, ...s.options.map((o) => o.label)].forEach(plain);
    const Tx = F2.text;
    for (const k of ['title', 'log', 'yes', 'no', 'buildLead', 'testing', 'agreed', 'fire', 'survived']) plain(Tx[k]);
    said(Tx.frame);
    for (const k of ['wordsHint', 'experiment', 'useOk']) plain(Tx[k]);
    for (const yes of [true, false]) [Tx.says(yes), Tx.broken(yes)].forEach(plain);
    for (const x of Object.values(Tx.use)) plain(x);
    const shown = [...rows, ...F2_HARD, ...F2_NUDGES.flat()];
    const sentences = [
      ...['title', 'log', 'frame', 'buildLead', 'testing', 'agreed', 'experiment', 'wordsHint', 'survived'].map(
        (k) => Tx[k],
      ),
      ...F2.slots.flatMap((s) => [s.label, ...s.options.map((o) => o.label)]),
      ...rules.map(F2.ruleText),
      ...shown.flatMap((c) => [
        Tx.attack(c),
        Tx.refuted({ ...c, says: true }),
        Tx.refuted({ ...c, says: false }),
        c.tag,
        c.head,
        ...rules.map((r) => F2.explain(r, c)),
      ]),
    ];
    for (const line of sentences) expect(line, line).not.toMatch(FORBIDDEN[K2]);
    for (const c of shown) expect(c.tag.length, c.tag).toBeLessThanOrEqual(12);
  });
  it('the robot helps without the rule: three pairs built in the mirror, one meets and one does not, none seen', () => {
    for (const k of [1, 2, 3]) {
      const h = F2.nudge(k, rows);
      expect(h.kind).toBe('experiment');
      expect(h.cases).toHaveLength(2);
      expect(h.cases[0].held).not.toBe(h.cases[1].held);
      for (const c of h.cases) expect(rows.concat(F2_HARD).some((r) => F2.caseId(r) === F2.caseId(c))).toBe(false);
    }
  });
});

// ═════════ exactly one rule per frame — every rule run over the lesson's cases ═════════
describe('🔁 every rule of the 3 × 3 frame on his sheet: one holds, eight fall where the design says (§3.1)', () => {
  const rows = rowsOf(K1);
  /** The case of his sheet with these signed stakes (the sheet's own placement). */
  const at = (OC, OD) =>
    rows.find(
      (c) =>
        equal(c.fig.beyondC ? `-${c.fig.OC}` : c.fig.OC, OC) && equal(c.fig.beyondD ? `-${c.fig.OD}` : c.fig.OD, OD),
    );
  const R2 = at(JUDGED.plantQ.OC, FIELD_RIGHT.AQ);
  const R1 = at(JUDGED.plantN.OC, FIELD_RIGHT.AN);
  const R3b = rows.find((c) => c.fig.OC === write(times(A.R3a.OC, '-1')) && c.fig.beyondD === false);
  const D2 = at(A.R4.D2.OC, A.R4.D2.OD);

  it('his sheet holds his canals (misses first), R3 on both sides, R4’s two landings', () => {
    expect([R1, R2, R3b, D2].every(Boolean)).toBe(true);
    expect([R1.held, R2.held, R3b.held, D2.held]).toEqual([true, true, false, false]);
    expect(stakeLaw(D2.fig).fact).toBe('short');
    expect(stakeLaw(R3b.fig).fact).toBe('over');
  });

  // the case the design names for each false rule (it falls there whatever he tried) — and, on this road, where it
  // falls FIRST: his own misses come before (the right length on the wrong side; the « difference » stake 68)
  const MISS_SIDE = at(JUDGED.plantQ.OC, write(times(FIELD_RIGHT.AQ, '-1')));
  const MISS_DIFF = at(JUDGED.plantN.OC, '68');
  const EXPECT = {
    'from:order': [null, null],
    'from:any': [R3b, MISS_SIDE],
    'from:inside': [R2, R2],
    'third:order': [D2, D2],
    'third:any': [D2, D2],
    'third:inside': [R2, R2],
    'diff:order': [R1, MISS_DIFF],
    'diff:any': [R1, MISS_DIFF],
    'diff:inside': [R1, MISS_DIFF],
  };
  it.each(Object.keys(EXPECT))('%s', (k) => {
    const [eq, where] = k.split(':');
    const r = { eq, where };
    const [named, first] = EXPECT[k];
    const c = fallOn(K1, r);
    if (named === null) {
      expect(c).toBeNull();
      expect(F[K1].isTheRule(r)).toBe(true);
      return;
    }
    expect(F[K1].says(r, named), 'the design’s case').not.toBe(named.held);
    expect(F[K1].caseId(c)).toBe(F[K1].caseId(first));
    expect(F[K1].says(r, c)).not.toBe(c.held);
  });

  it('the third ratio on R4-D₂ is 0,9 like OC/OA (35,1/39), and the rope stops short — CD is the same on both landings', () => {
    expect(equal(thirdRatio(D2.fig), A.R4.k)).toBe(true);
    expect(equal(over(A.R4.D2.OC, A.figure.OA), A.R4.k)).toBe(true);
    const D1 = at(A.R4.D1.OC, A.R4.D1.OD);
    expect(valuesOf(D1.fig).cd2).toBe(valuesOf(D2.fig).cd2);
    expect(write(times(A.R4.CD, A.R4.CD))).toBe(valuesOf(D2.fig).cd2);
  });
  it('a third ratio that is a root is never written by its value: R3b says « ≠ »', () => {
    expect(thirdRatio(R3b.fig)).toBeNull();
    const words = F[K1].explain({ eq: 'third', where: 'order' }, R3b);
    expect(words).toContain('\\neq');
    expect(words).not.toMatch(/√|sqrt/);
  });
  it('the right rule’s attacks are the design’s: 26 / 23,4 nested (on), 34 across O / 30,6 (over)', () => {
    const list = F[K1].attacks(rule(K1, { eq: 'from', where: 'order' }), rows);
    expect(list.map((c) => [c.fig.OC, c.fig.beyondC, c.fig.OD, c.fig.beyondD, stakeLaw(c.fig).fact])).toEqual([
      ['26', false, '23,4', false, 'on'],
      ['34', true, '30,6', false, 'over'],
    ]);
    expect(list).toEqual(F1_HARD);
  });
});

describe('🧭 every method on his sheet: one holds, three fall where the design says (§3.2)', () => {
  const rows = rowsOf(K2);
  const at = (c0) => rows.find((c) => c.fig.OC === c0.OC.replace('-', '') && c.fig.OD === c0.OD.replace('-', ''));
  it('his sheet: the apprentice (meets ≈ 99 m), his D′ (parallel), X2 (≈ 140 m), X4 (parallel), X5 (≈ 314 m)', () => {
    expect(rows.map((c) => [c.fig.OC, c.fig.OD, c.held, stakeLaw(c.fig).OI])).toEqual([
      [X.X1.OC, X.X1.OD, false, meetDistance(X.X1)],
      [X.X1b.OC, X.X1b.OD, true, null],
      [X.X2.OC, X.X2.OD, false, meetDistance(X.X2)],
      ['14', '21', true, null],
      [X.X5.OC, X.X5.OD, false, meetDistance(X.X5)],
    ]);
    expect(meetDistance(X.X5)).toBe(314);
  });
  const EXPECT = { cross: null, tenth: () => at(X.X2), hundredth: () => at(X.X5), diagonal: () => at(X.X1b) };
  it.each(Object.keys(EXPECT))('%s', (how) => {
    const c = fallOn(K2, { how });
    if (!EXPECT[how]) {
      expect(c).toBeNull();
      expect(F[K2].isTheRule({ how })).toBe(true);
      return;
    }
    expect(F[K2].caseId(c)).toBe(F[K2].caseId(EXPECT[how]()));
  });
  it('the roundings say « parallel » where the lines meet: 0,8 = 0,8 on X2; 0,07 = 0,07 and 0,1 = 0,1 on X5', () => {
    expect([rounded(X.X2.r1, 1), rounded(X.X2.r2, 1)]).toEqual(['0,8', '0,8']);
    expect([rounded(X.X2.r1, 2), rounded(X.X2.r2, 2)]).toEqual(['0,81', '0,79']);
    expect([rounded(X.X5.r1, 2), rounded(X.X5.r2, 2), rounded(X.X5.r1, 1)]).toEqual(['0,07', '0,07', '0,1']);
    for (const how of ['tenth', 'hundredth']) expect(F[K2].says({ how }, at(X.X5))).toBe(true);
    expect(F[K2].says({ how: 'tenth' }, at(X.X2))).toBe(true);
  });
  it('the wrong diagonal says « they meet » on both parallel placements: X4 (294 ≠ 384) and his D′ (2166 ≠ 384)', () => {
    expect(X.X4.wrongDiagonal).toEqual(['294', '384']);
    expect(X.X1b.wrongDiagonal).toEqual(['2166', '384']);
    for (const c of rows.filter((x) => x.held)) expect(F[K2].says({ how: 'diagonal' }, c)).toBe(false);
  });
  it('the attacks: a butterfly 11 / 12 that meets (264 ≠ 192), a nested 26 / 39 that does not (624 = 624)', () => {
    expect(F2_HARD.map((c) => [c.fig.OC, c.fig.beyondC, c.fig.OD, c.held])).toEqual([
      ['11', true, '12', false],
      ['26', false, '39', true],
    ]);
    expect([X.attack1.cross, X.attack2.cross]).toEqual([
      ['264', '192'],
      ['624', '624'],
    ]);
  });
});

// ═════════ the world's facts: the sheet shows what the world showed ═════════
describe('the sheet’s rope is the world’s rope (his tries, the law of `stake.js` against the ground’s `carry`)', () => {
  const WORD = { under: 'short', on: 'on', over: 'over' };
  it.each(FIELD_ROWS.map((r) => [r.id, r]))('%s', (_, r) => {
    const c = F[K1].evidence([r])[0];
    expect(stakeLaw(c.fig).fact).toBe(WORD[r.fact]);
    expect(c.held).toBe(r.parallel);
  });
  it('the yard’s tries become 🧭’s cases with the world’s verdict', () => {
    const cases = F[K2].evidence(YARD_ROWS);
    expect(cases.map((c) => c.held)).toEqual(YARD_ROWS.map((r) => r.parallel));
  });
});

describe('🔁’s experiment is built on HIS canals (the log the forge opened with)', () => {
  it('his misses first (each once, at most three), then the stake that reached the line', () => {
    const [c1, c2] = PLANT_SPEC.rounds;
    expect(c1.tries.map((t) => [t.OD, t.beyondD])).toEqual([
      ['22', false],
      ['57', false],
      ['68', false],
      [FIELD_RIGHT.AN, false],
    ]);
    expect(c2.tries.map((t) => [t.OD, t.beyondD])).toEqual([
      ['24', false],
      ['25', true],
      [write(times(FIELD_RIGHT.AQ, '-1')), true],
    ]);
  });
  it('the same object while his canals are the same; a lost log gives his two right canals; cases leave it', () => {
    F[K1].evidence(FIELD_ROWS);
    const spec = F[K1].inquiry;
    expect(spec).toEqual(PLANT_SPEC);
    expect(F[K1].inquiry).toBe(spec);
    F[K1].evidence(rowsOf(K1));
    expect(F[K1].inquiry).toBe(spec);
    F[K1].evidence([]);
    expect(
      plantInquiry()
        .rounds.slice(0, 2)
        .map((r) => r.tries.length),
    ).toEqual([1, 1]);
    F[K1].evidence(FIELD_ROWS);
    expect(F[K1].inquiry.rounds[0].tries).toHaveLength(4);
  });
  it('the rounds keep the design’s order: canal 1, canal 2, R3a (his side), R3b (the other), R4 (two landings)', () => {
    expect(Object.values(PLANT_ROUNDS)).toEqual([0, 1, 2, 3, 4]);
    const rows = PLANT_RESULT.rows;
    expect(rows.filter((r) => r.round === PLANT_ROUNDS.R3a).map((r) => r.beyondD)).toEqual([true]);
    expect(rows.filter((r) => r.round === PLANT_ROUNDS.R3b).map((r) => r.beyondD)).toEqual([false]);
    expect(rows.filter((r) => r.round === PLANT_ROUNDS.R4).map((r) => [r.len.OD, r.fact])).toEqual([
      [A.R4.D1.OD, 'on'],
      [A.R4.D2.OD, 'short'],
    ]);
  });
});

// ═════════ every case drawn by the world ═════════
describe('every case a forge shows is drawn by the world’s mirror and line; every meeting is SEEN (C2)', () => {
  const shown = (key) => [
    ...rowsOf(key),
    ...(key === K1 ? [...F1_HARD, ...F1_NUDGES.flat()] : [...F2_HARD, ...F2_NUDGES.flat()]),
  ];
  it.each(KEYS)('%s', (key) => {
    for (const c of shown(key)) {
      for (const stage of ['ask', 'done']) {
        const html = renderToString(createElement(Mirror, { c, stage }));
        expect(html, F[key].caseId(c)).not.toMatch(/undefined|NaN/);
        if (stage === 'done') expect(html).toContain(`data-rf-kind="${stakeVerdict(c)}"`);
      }
      expect(renderToString(createElement(Line, { c }))).toContain('data-np-line');
      // every meeting is SEEN at the mirror's two sizes: on the shrunk sheet the two lines stand APART_MIN apart, or —
      // X2 (13 / 19 on the yard: 7 px apart once shrunk, the walk, 2026-11-29) — the sheet keeps its scale, where they
      // do, and writes how far they meet
      if (c.mode === 'extend' && !c.held)
        for (const use of ['mirror', 'tight']) {
          const opts = { use, rope: true, prolong: true, meet: true };
          const shrunk = stakeFigure(c.fig, { ...opts, zoom: true });
          const far = shrunk.zoomed && shrunk.apart < APART_MIN;
          const g = far ? stakeFigure(c.fig, opts) : shrunk;
          expect(g.apart, `${F[key].caseId(c)} ${use}`).toBeGreaterThanOrEqual(APART_MIN);
          const html = renderToString(createElement(Mirror, { c, stage: 'done', tight: use === 'tight' }));
          if (far) expect(html, F[key].caseId(c)).toContain(`على بعد ${meetDistance(c.fig)} م`);
          else expect(html).not.toContain('data-np-meet-far');
        }
    }
  });
  it('X2 — the meeting the roundings miss — is one the mirror cannot shrink to: it keeps its scale and writes 140 m', () => {
    const x2 = rowsOf(K2).find((c) => c.fig.OC === X.X2.OC && c.fig.OD === X.X2.OD);
    const html = renderToString(createElement(Mirror, { c: x2, stage: 'done' }));
    expect(html).toContain('data-np-meet-far');
    expect(html).toContain(`على بعد ${meetDistance(X.X2)} م`);
  });
  it('the last steps’ figures: the four lengths, no chevrons (that is what he proves)', () => {
    for (const fig of [USE1_FIG, USE2_FIG]) {
      expect(fig.parallel).toBe(false);
      expect(lastStepFigure(fig)).toBeTruthy();
      const html = renderToString(createElement(UseFigure, { c: fig }));
      expect(html).toContain('data-np-use-figure');
      expect(html).not.toMatch(/undefined|NaN/);
    }
    expect(USE1_FIG.len.BC).toBe('51');
  });
});

// ═════════ the last steps, one line at a time ═════════
describe('the last steps: every box refuses a wrong value, with a fact', () => {
  const answer = (key, c) => Object.fromEntries(Object.entries(SOLVE[key](c)).map(([k, v]) => [k, String(v)]));
  const boxes = (key, c) => F[key].use.lines(c).flatMap((l) => boxesOf(l.tokens));

  it('🔁: the order read on the figure, KG/KE and KH/KF (9/17 both), the reason — each line ONE thought', () => {
    const c = F[K1].use.make();
    expect(c).toBe(USE1);
    expect([c.KE, c.KG, c.KF, c.KH]).toEqual(['34', '18', '51', '27']);
    expect(write(over(c.KG, c.KE))).toBe(write(over(c.KH, c.KF)));
    expect(F[K1].use.lines(c)).toHaveLength(4);
    expect(F[K1].use.check(c, answer(K1, c))).toBe('ok');
    expect(F[K1].use.check(c, { ...answer(K1, c), an: '9', ad: '17' })).toBe('ok');
    expect(F[K1].use.check(c, { ...answer(K1, c), an: '34', ad: '18' })).toBe('r1');
    expect(F[K1].use.check(c, { ...answer(K1, c), bn: '51', bd: '27' })).toBe('r2');
    expect(F[K1].use.check(c, { ...answer(K1, c), order: 'not' })).toBe('order');
    expect(F[K1].use.check(c, { ...answer(K1, c), why: 'three' })).toBe('direct');
    expect(F[K1].use.check(c, { ...answer(K1, c), why: 'third' })).toBe('third');
  });

  it('🧭: 23/41, 18/32, 23 × 32 = 736, 41 × 18 = 738, then « لا يوازي » for the products’ reason', () => {
    const c = F[K2].use.make();
    expect(c).toEqual(USE2);
    const v = answer(K2, c);
    expect([v.p1, v.p2]).toEqual(['736', '738']);
    expect([rounded(over(c.AM, c.AB), 1), rounded(over(c.AN, c.AC), 1)]).toEqual(['0,6', '0,6']);
    expect([rounded(over(c.AM, c.AB), 2), rounded(over(c.AN, c.AC), 2)]).toEqual(['0,56', '0,56']);
    const lines = F[K2].use.lines(c);
    expect(lines).toHaveLength(3);
    expect(boxes(K2, c).map(boxName).sort()).toEqual(Object.keys(v).sort());
    expect(F[K2].use.check(c, v)).toBe('ok');
    expect(F[K2].use.check(c, { ...v, bn: '9', bd: '16' })).toBe('ok');
    const box = Object.fromEntries(boxes(K2, c).map((t) => [boxName(t), t]));
    for (const name of Object.keys(v)) {
      const t = box[name];
      const wrong =
        t.choice != null ? t.options.map((o) => o.id).filter((id) => id !== v[name]) : [`${Number(v[name]) + 100}`];
      for (const w of wrong) {
        const fb = F[K2].use.check(c, { ...v, [name]: w });
        expect(fb, `${name} = ${w}`).not.toBe('ok');
        expect(typeof F[K2].text.use[fb], fb).toBe('string');
      }
      if (t.choice == null) expect(String(v[name]).length).toBeLessThanOrEqual(t.w);
    }
    expect(F[K2].use.check(c, { ...v, why: 'rounded' })).toBe('rounded');
    expect(F[K2].use.check(c, { ...v, why: 'converse' })).toBe('converse');
    expect(F[K2].text.use.rounded).toContain(String(meetDistance(X.X5)));
    for (const l of lines) for (const t of l.tokens) if (typeof t === 'string') plain(t);
    said(F[K2].text.tryKey(c));
  });

  it('every Arabic word of a left-to-right line stands on ONE side of its boxes (defects D22)', () => {
    const AR = /[؀-ۿ]/;
    for (const key of KEYS) {
      const c = F[key].use.make();
      for (const l of F[key].use.lines(c)) {
        if (l.dir === 'rtl') continue;
        for (const t of l.tokens) if (typeof t === 'string') expect(t, t).not.toMatch(AR);
      }
    }
  });
  it('the facts of each last step name only the letters of its figure', () => {
    const of = { [K1]: Object.values(n1), [K2]: ['A', 'B', 'C', 'M', 'N'] };
    expect([...of[K1]].sort()).toEqual(['E', 'F', 'G', 'H', 'K']);
    for (const key of KEYS)
      for (const x of Object.values(F[key].text.use))
        for (const ch of x.match(/[A-Z]/g) ?? []) expect(of[key], `${key}: ${x}`).toContain(ch);
  });
});
