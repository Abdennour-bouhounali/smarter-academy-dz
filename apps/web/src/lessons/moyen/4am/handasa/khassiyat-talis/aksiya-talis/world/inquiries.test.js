/**
 * THE EXPERIMENTS of lesson `aksiya-talis`: 🔁 `stake/plant`, 🧭 `stake/extend`. The shared checks
 * (`describeExperiments`: no two keys share a (kind, mode); no sentence names a key or states its rule; Arabic
 * agreement), then the lesson's own: each experiment played through the world's reducer on the lesson's numbers — the
 * order of a round (the side first, then the prediction, then the drawing: gate C3), the world's facts computed by the
 * law, every meeting SEEN (C2) — and each screen renders whole.
 */
import { describe, it, expect } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describeExperiments } from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import Inquiry from '../../../../../../common/gameworld/nilePyramids/Inquiry';
import { StakeView, stakeText } from '../../../../../../common/gameworld/nilePyramids/InquiryStake';
import {
  APART_MIN,
  initStake,
  landings,
  stakeFigure,
  stakeLaw,
  stakeReducer,
  stepFig,
} from '../../../../../../common/gameworld/nilePyramids/stake';
import { EXTEND_INQUIRY, PLANT_INQUIRY, canalTries } from './inquiries';
import { EXTEND_ROUNDS, PLANT_ROUNDS } from './test/oracle';
import { JUDGED } from './story';
import { FIELD_RIGHT, K1, K2, NUMBERS, meetDistance, write } from './math';

/** The experiment of each key (🔁's with no log). */
const INQUIRIES = { [K1]: PLANT_INQUIRY, [K2]: EXTEND_INQUIRY };

// the screens expose their state to the walks on `window` (dev only)
globalThis.window = globalThis.window ?? {};

const A = NUMBERS.aksiya;
const X = NUMBERS.madbuta;
const LETTERS = { O: 'O', A: 'A', B: 'B', C: 'C', D: 'D' };
/** Every sentence of a mode's words: a string, a function called with sample letters (`lead` takes the names). */
const stringsOf = (v, key = '') => {
  if (typeof v === 'string') return [v];
  if (typeof v === 'function') return key === 'lead' ? [v(LETTERS)] : stringsOf(v('D', '(AB)'));
  if (v && typeof v === 'object') return Object.entries(v).flatMap(([k, x]) => stringsOf(x, k));
  return [];
};

describeExperiments({
  ofKey: INQUIRIES,
  linesOf: (key, spec) => stringsOf(stakeText(spec)),
  // no key's name, no word that states a rule of the lesson
  never: /طالس|العكسية|مضبوط|متصالب|عدم التوازي/,
  own: {
    [K1]: /تكفي|النسبتان من|بالترتيب نفسه/,
    [K2]: /بالخلف|المدوّرة تخدع|الجداء/,
  },
});

const run = (spec, s, actions) => actions.reduce((acc, a) => stakeReducer(spec, acc, a), s);

describe('🔁 `plant` — the sheet shows lengths only; a round is side → prediction → drawing (gate B2, C3)', () => {
  const spec = PLANT_INQUIRY;
  it('the rounds: his two canals (shown), R3a (his side), R3b (the other), R4 (the rope that lands twice)', () => {
    expect(spec.rounds.map((r) => (r.shown ? 'shown' : (r.side ?? 'swing')))).toEqual([
      'shown',
      'shown',
      'choose',
      'other',
      'swing',
    ]);
    expect(PLANT_ROUNDS).toEqual({ canal1: 0, canal2: 1, R3a: 2, R3b: 3, R4: 4 });
  });

  it('his canals with no log: the right stakes the story guarantees — 56 towards C, 24 behind A — both « on »', () => {
    const [c1, c2] = spec.rounds;
    expect(c1.tries).toEqual([{ OD: FIELD_RIGHT.AN, beyondD: false }]);
    expect(c2.tries).toEqual([{ OD: write(FIELD_RIGHT.AQ.replace('-', '')), beyondD: true }]);
    for (const r of [c1, c2]) expect(stakeLaw({ ...r.fig, ...r.tries[0] }).fact).toBe('on');
    expect(c2.fig.beyondC).toBe(true);
    expect(canalTries([], 'plantQ')).toEqual(c2.tries);
  });

  it('R3: nothing is drawn until he chose the side and predicted; the same 19,6 is « on » across O, « over » on B’s side', () => {
    let s = initStake(spec);
    s = run(spec, s, [{ type: 'next' }, { type: 'next' }]);
    expect(s.stage).toBe('side');
    expect(s.i).toBe(PLANT_ROUNDS.R3a);
    expect(stakeReducer(spec, s, { type: 'predict', v: 'yes' }).stage).toBe('side');
    s = stakeReducer(spec, s, { type: 'side', v: 'far' });
    expect(s.stage).toBe('predict');
    const before = stakeFigure(stepFig(spec, s), { use: 'plant', D: false });
    expect(before.at.D).toBeUndefined();
    s = stakeReducer(spec, s, { type: 'predict', v: 'yes' });
    expect(s.rows.at(-1)).toMatchObject({ fact: 'on', right: true, ratioC: '7/15', ratioD: '7/15' });
    s = run(spec, s, [{ type: 'next' }]);
    expect(s.i).toBe(PLANT_ROUNDS.R3b);
    expect(s.side).toBe('near');
    s = stakeReducer(spec, s, { type: 'predict', v: 'yes' });
    expect(s.rows.at(-1)).toMatchObject({ fact: 'over', right: false, ratiosEqual: true, sameOrder: false });
    expect(s.rows.at(-1).len.OD).toBe(write(A.R3b.OD));
  });

  it('R4: a rope of 35,1 turned round C lands at 37,8 (on) and 10,8 (short) — CD = 35,1 both times', () => {
    const r = spec.rounds[PLANT_ROUNDS.R4];
    expect(r.swing).toBe(A.R4.CD);
    expect(landings(r.fig, r.swing)).toEqual([
      { OD: A.R4.D1.OD, beyondD: false },
      { OD: A.R4.D2.OD, beyondD: false },
    ]);
    let s = initStake(spec);
    s = run(spec, s, [
      { type: 'next' },
      { type: 'next' },
      { type: 'side', v: 'far' },
      { type: 'predict', v: 'yes' },
      { type: 'next' },
      { type: 'predict', v: 'no' },
      { type: 'next' },
    ]);
    expect(s.i).toBe(PLANT_ROUNDS.R4);
    s = run(spec, s, [{ type: 'predict', v: 'yes' }, { type: 'next' }, { type: 'predict', v: 'yes' }]);
    const [d1, d2] = s.rows.slice(-2);
    expect([d1.fact, d2.fact]).toEqual(['on', 'short']);
    expect([d1.CD, d2.CD]).toEqual([A.R4.CD, A.R4.CD]);
    expect(d2.right).toBe(false);
    s = stakeReducer(spec, s, { type: 'next' });
    expect(s.done).toBe(true);
  });

  it('the sheet before the seal writes lengths only — never a quotient (gate B2)', () => {
    let s = initStake(spec);
    for (let n = 0; n < 12 && !s.done; n += 1) {
      const html = renderToString(createElement(StakeView, { spec, state: s, act: {} }));
      expect(html).not.toMatch(/mfrac|\\dfrac/);
      expect(html).not.toMatch(/undefined|NaN/);
      if (s.stage === 'side') s = stakeReducer(spec, s, { type: 'side', v: 'far' });
      else if (s.stage === 'predict') s = stakeReducer(spec, s, { type: 'predict', v: 'yes' });
      else s = stakeReducer(spec, s, { type: 'next' });
    }
  });

  it('his canals are the field’s judged slides: the same letters and lengths as the world’s', () => {
    for (const [i, step] of [
      [0, 'plantN'],
      [1, 'plantQ'],
    ]) {
      const f = spec.rounds[i].fig;
      expect(f.names).toEqual(JUDGED[step].names);
      expect([f.OA, f.OB]).toEqual([JUDGED[step].OA, JUDGED[step].OB]);
    }
  });
});

describe('🧭 `extend` — the world prolongs the lines; every meeting is drawn and SEEN (C2)', () => {
  const spec = EXTEND_INQUIRY;
  it('X1 his yard (shown), then X2, X4, X5 predicted; the facts are the law’s', () => {
    expect(spec.rounds.map((r) => Boolean(r.shown))).toEqual([true, true, false, false, false]);
    const laws = spec.rounds.map((r) => stakeLaw(r.fig));
    expect(laws.map((l) => l.meets)).toEqual([true, false, true, false, true]);
    expect(laws.map((l) => l.OI)).toEqual([meetDistance(X.X1), null, meetDistance(X.X2), null, meetDistance(X.X5)]);
    expect(spec.rounds[EXTEND_ROUNDS.his].fig.names.D).toBe(JUDGED.plantD2.names.D);
    expect(spec.rounds[EXTEND_ROUNDS.X4].fig).toMatchObject({ beyondC: true, beyondD: true });
  });
  it.each(spec.rounds.map((r, i) => [i, r]).filter(([, r]) => stakeLaw(r.fig).meets))(
    'round %s: the two lines stand at least APART_MIN px apart at the stakes',
    (_, r) => {
      const g = stakeFigure(r.fig, { use: 'extend', rope: true, prolong: true, meet: true, zoom: true });
      expect(g.apart).toBeGreaterThanOrEqual(APART_MIN);
    },
  );
  it('played through: « متوازيان » on X2 is a miss, the lines meet ≈ 140 m away; X5 meets ≈ 314 m away', () => {
    let s = initStake(spec);
    s = run(spec, s, [{ type: 'next' }, { type: 'next' }]);
    expect(s.i).toBe(EXTEND_ROUNDS.X2);
    s = stakeReducer(spec, s, { type: 'predict', v: 'parallel' });
    expect(s.rows.at(-1)).toMatchObject({ right: false, meets: true, OI: meetDistance(X.X2) });
    s = run(spec, s, [{ type: 'next' }, { type: 'predict', v: 'parallel' }, { type: 'next' }]);
    s = stakeReducer(spec, s, { type: 'predict', v: 'parallel' });
    expect(s.rows.at(-1)).toMatchObject({ right: false, meets: true, OI: 314 });
    s = stakeReducer(spec, s, { type: 'next' });
    expect(s.done).toBe(true);
  });
});

describe('each experiment renders whole on its lesson’s spec', () => {
  it.each(Object.entries(INQUIRIES))('%s', (_, spec) => {
    const html = renderToString(createElement(Inquiry, { spec, game: { audio: { play() {} } }, onDone() {} }));
    expect(html).toContain('data-iq="stake"');
    expect(html).toContain(`data-iq-mode="${spec.mode}"`);
    expect(html).not.toMatch(/undefined|NaN/);
  });
});
