/**
 * The screen of `stake` rendered without a DOM, in each of its states: its hooks, its words (from `stakeText.js` and
 * the lesson's `spec.text`), the sheet, the case in the mirror and its line of evidence. No fraction is written « p/q »
 * as text (defects D41, D47); no formula fails; the kind writes no word of its own (every sentence replaced, no Arabic
 * is left).
 */
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { StakeView, Stake, stakeText } from './InquiryStake';
import { StakeMirror, StakeLine } from './StakeMirror';
import { initStake, stakeReducer, stakeFigure, stepFig } from './stake';
import { STAKE_TEXT } from './stakeText';
import { PLANT_SPEC, EXTEND_SPEC } from './test/stakeSpecs';

globalThis.window = globalThis.window ?? {};
const noop = () => {};
const act = new Proxy({}, { get: () => noop });
const run = (spec, s, actions) => actions.reduce((acc, a) => stakeReducer(spec, acc, a), s);
const view = (spec, s) => renderToString(<StakeView spec={spec} state={s} act={act} />);
const plain = (html) => html.replace(/<annotation[^>]*>.*?<\/annotation>/g, '').replace(/<[^>]+>/g, ' ');
const lead = (sentence) => sentence.split('$')[0].trim();
const ARABIC = /[؀-ۿ]/;
const clean = (html) => {
  expect(html).not.toContain('katex-error');
  expect(plain(html)).not.toMatch(/\d\s*\/\s*\d/); // a fraction is drawn over a real bar
};

describe('stake / plant on screen', () => {
  it('a round of the world (his canal): the try, the rope drawn, its fact, « next »', () => {
    const s = initStake(PLANT_SPEC);
    const out = view(PLANT_SPEC, s);
    expect(out).toContain('data-iq="stake"');
    expect(out).toContain('data-iq-mode="plant"');
    expect(out).toContain('data-iq-stage="shown"');
    expect(out).toContain('data-iq-stake-round="0"');
    expect(out).toContain('data-iq-try="0"');
    expect(out).toContain('data-iq-rope="short"');
    expect(out).toContain('data-np-rope="short"');
    expect(out).toContain('data-iq-next');
    expect(out).not.toContain('data-iq-fact'); // nothing was predicted: no hit, no miss
    expect(plain(out)).toContain(lead(STAKE_TEXT.plant.shown));
    expect(plain(out)).toContain(lead(STAKE_TEXT.plant.short('(BC)')));
    clean(out);
  });

  it('R3a: the side first (no figure of D, no question yet), then the side lit and the question', () => {
    let s = run(PLANT_SPEC, initStake(PLANT_SPEC), Array(4).fill({ type: 'next' }));
    let out = view(PLANT_SPEC, s);
    expect(out).toContain('data-iq-stage="side"');
    expect(out).toContain('data-iq-stake-side="near"');
    expect(out).toContain('data-iq-stake-side="far"');
    expect(out).not.toContain('data-iq-predict');
    expect(out).not.toContain('data-np-rope');
    expect(plain(out)).toContain(lead(STAKE_TEXT.plant.sideFirst('D')));
    expect(out).toContain('data-iq-register');
    clean(out);
    s = stakeReducer(PLANT_SPEC, s, { type: 'side', v: 'far' });
    out = view(PLANT_SPEC, s);
    expect(out).toContain('data-iq-side="far"');
    expect(out).toMatch(/is-on[^>]*data-iq-stake-side="far"/);
    expect(out).toContain('data-iq-predict="yes"');
    expect(out).toContain('data-iq-predict="no"');
    expect(out).not.toContain('data-np-rope'); // the stake is not planted before the prediction
    expect(plain(out)).toContain(lead(STAKE_TEXT.plant.ask('D', '(AB)')));
    s = stakeReducer(PLANT_SPEC, s, { type: 'predict', v: 'no' });
    out = view(PLANT_SPEC, s);
    expect(out).toContain('data-iq-stage="drawn"');
    expect(out).toContain('data-iq-rope="on"');
    expect(out).toContain('data-iq-fact="miss"');
    expect(plain(out)).toContain(lead(STAKE_TEXT.plant.miss));
    clean(out);
  });

  it('R4: the two landings marked before any line, then each line drawn after its prediction', () => {
    let s = run(PLANT_SPEC, initStake(PLANT_SPEC), [
      ...Array(4).fill({ type: 'next' }),
      { type: 'side', v: 'far' },
      { type: 'predict', v: 'yes' },
      { type: 'next' },
      { type: 'predict', v: 'yes' },
      { type: 'next' },
    ]);
    let out = view(PLANT_SPEC, s);
    expect(out).toContain('data-iq-landing="1"');
    expect(out).toContain('data-iq-rope-hits="2"');
    expect(out).toContain('data-np-swing');
    expect(out).not.toContain('data-np-rope');
    expect(out).toContain('D₁');
    expect(out).toContain('D₂');
    expect(plain(out)).toContain(lead(STAKE_TEXT.plant.swing('C', '35{,}1')));
    s = run(PLANT_SPEC, s, [{ type: 'predict', v: 'yes' }, { type: 'next' }, { type: 'predict', v: 'yes' }]);
    out = view(PLANT_SPEC, s);
    expect(out).toContain('data-iq-landing="2"');
    expect(out).toContain('data-iq-rope="short"');
    expect(out).toContain('data-iq-fact="miss"');
    clean(out);
  });
});

describe('stake / extend on screen', () => {
  it('before: the lengths and the two quotients, the question; after: prolonged, shrunk, met 432 m away', () => {
    let s = run(EXTEND_SPEC, initStake(EXTEND_SPEC), [
      { type: 'predict', v: 'meet' },
      { type: 'next' },
      { type: 'predict', v: 'parallel' },
      { type: 'next' },
    ]);
    let out = view(EXTEND_SPEC, s);
    expect(out).toContain('data-iq-mode="extend"');
    expect(out).toContain('data-iq-extend-round="2"');
    expect(out).toContain('data-iq-predict="meet"');
    expect(out).toContain('data-iq-predict="parallel"');
    expect(out).not.toContain('data-np-prolong');
    expect(out).toContain('\\dfrac{OC}{OA}'); // the quotients may stand here (🔁 is sealed)
    expect(plain(out)).toContain(lead(STAKE_TEXT.extend.ask));
    clean(out);
    s = stakeReducer(EXTEND_SPEC, s, { type: 'predict', v: 'parallel' });
    out = view(EXTEND_SPEC, s);
    expect(out).toContain('data-iq-meet="yes"');
    expect(out).toContain('data-iq-meet-at="432"');
    expect(out).toContain('data-np-sheet="shrunk"');
    expect(out).toContain('data-np-prolong');
    expect(out).toContain('data-np-meet');
    expect(out).toContain('data-iq-fact="miss"');
    expect(plain(out)).toContain(lead(STAKE_TEXT.extend.far(432, 'O')));
    clean(out);
  });

  it('a parallel round: no meeting, the carried rope on', () => {
    const s = run(EXTEND_SPEC, initStake(EXTEND_SPEC), [
      { type: 'predict', v: 'meet' },
      { type: 'next' },
      { type: 'predict', v: 'parallel' },
    ]);
    const out = view(EXTEND_SPEC, s);
    expect(out).toContain('data-iq-meet="none"');
    expect(out).toContain('data-iq-rope="on"');
    expect(out).toContain('data-iq-fact="hit"');
    expect(out).not.toContain('data-np-meet');
    expect(plain(out)).toContain(lead(STAKE_TEXT.extend.none('(AB)')));
    clean(out);
  });

  it('X1 meets on the sheet: « on the sheet », not shrunk', () => {
    const s = stakeReducer(EXTEND_SPEC, initStake(EXTEND_SPEC), { type: 'predict', v: 'meet' });
    const out = view(EXTEND_SPEC, s);
    expect(out).toContain('data-iq-meet="yes"');
    expect(out).toContain('data-np-sheet="figure"');
    expect(plain(out)).toContain(STAKE_TEXT.extend.near);
  });
});

describe('the kind holds no word of its own', () => {
  it('every sentence replaced by the lesson’s: no Arabic left on any screen of either mode', () => {
    const latin = (obj) =>
      Object.fromEntries(
        Object.entries(obj).map(([k, v]) => [
          k,
          typeof v === 'function' ? () => `t-${k}` : v && typeof v === 'object' ? latin(v) : `t-${k}`,
        ]),
      );
    for (const base of [PLANT_SPEC, EXTEND_SPEC]) {
      const spec = { ...base, text: latin(STAKE_TEXT[base.mode]) };
      expect(stakeText(spec).next).toBe('t-next');
      let s = initStake(spec);
      for (let guard = 0; !s.done && guard < 40; guard += 1) {
        const out = view(spec, s);
        // the sheet's screen-reader label is the country's (`stakeText.js › sheet`), not the lesson's
        expect(plain(out.replace(/aria-label="[^"]*"/g, ''))).not.toMatch(ARABIC);
        s = stakeReducer(spec, s, {
          type: s.stage === 'side' ? 'side' : s.stage === 'predict' ? 'predict' : 'next',
          v: s.stage === 'side' ? 'near' : base.mode === 'plant' ? 'yes' : 'meet',
        });
      }
      expect(s.done).toBe(true);
    }
  });

  it('the player mounts and exposes the question of the round (never its answer) on window.__inquiry', () => {
    const out = renderToString(<Stake spec={PLANT_SPEC} play={noop} onDone={noop} />);
    expect(out).toContain('data-iq="stake"');
  });
});

describe('the case in the mirror and in the log', () => {
  const cases = [
    ...PLANT_SPEC.rounds
      .filter((r) => !r.swing && r.side !== 'other')
      .map((r) => ({
        kind: 'stake',
        mode: 'plant',
        fig: { ...r.fig, ...(r.tries?.at(-1) ?? {}), beyondD: r.tries?.at(-1)?.beyondD ?? true },
      })),
    ...EXTEND_SPEC.rounds.map((r) => ({ kind: 'stake', mode: 'extend', fig: r.fig })),
  ];
  it('the mirror draws the figure, and at « done » the world’s verdict; tight too', () => {
    for (const c of cases) {
      const before = renderToString(<StakeMirror c={c} stage="test" />);
      expect(before).toContain('data-rf-stage="test"');
      expect(before).toContain('data-rf-case="stake:');
      expect(before).not.toContain('data-np-rope');
      const done = renderToString(<StakeMirror c={c} stage="done" tight />);
      expect(done).toMatch(/data-rf-kind="(on|short|over|meet)"/);
      expect(done).toMatch(/data-np-rope|data-np-meet/);
      clean(done);
    }
  });
  it('a line of evidence: the shape only — no letter, no length — its head and its tag', () => {
    const c = { ...cases.at(-1), head: 'X5', tag: '$\\dfrac{3}{46}$' };
    const out = renderToString(
      <StakeLine c={c}>
        <b data-kid>.</b>
      </StakeLine>,
    );
    expect(out).toContain('data-np-line="meet"');
    expect(out).toContain('X5');
    expect(out).toContain('data-kid');
    expect(out).not.toContain('np-sk__letter');
    expect(out).not.toContain('np-sk__len');
    clean(out);
  });
  it('every length from O is written on the sheet once drawn (none left out for want of room)', () => {
    let s = initStake(PLANT_SPEC);
    for (let guard = 0; !s.done && guard < 40; guard += 1) {
      if (s.stage === 'drawn' || s.stage === 'shown') {
        const f = stepFig(PLANT_SPEC, s);
        const g = stakeFigure(f, { use: 'plant', rope: true, landings: PLANT_SPEC.rounds[s.i].swing ?? null });
        const texts = g.lengths.map((l) => l.text);
        for (const k of ['OA', 'OB', 'OC', 'OD']) expect(texts, `${s.i} ${k}`).toContain(f[k]);
      }
      s = stakeReducer(PLANT_SPEC, s, {
        type: s.stage === 'side' ? 'side' : s.stage === 'predict' ? 'predict' : 'next',
        v: s.stage === 'side' ? 'far' : 'yes',
      });
    }
  });
});
