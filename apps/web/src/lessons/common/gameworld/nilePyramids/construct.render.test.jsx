/**
 * The screen of `construct` rendered without a DOM, in every state of every mode (the design's rounds, played by the
 * reducer): its walk hooks, its sand (every SVG label ≥ 13 units, no fraction written « p/q », a point beyond the
 * frame as an edge arrow), its facts card (four lines at most), the mirror's drawing of a case. That no rule is
 * NAMED is a test of the Arabic wording itself: `constructText.ar.test.js`.
 */
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { ConstructView, Construct, nearTex, stagesOf } from './InquiryConstruct';
import { ConstructMirror, ConstructLine, constructCaseId } from './constructParts';
import { initConstruct, constructReducer } from './construct';
import { DIVIDE_SPEC, RATIO_SPEC, FOURTH_SPEC } from './test/constructSpecs';

globalThis.window = globalThis.window ?? {};
const noop = () => {};
const act = new Proxy({}, { get: () => noop });
const run = (spec, actions, s = initConstruct(spec)) => actions.reduce((acc, a) => constructReducer(spec, acc, a), s);
const view = (spec, s) => renderToString(<ConstructView spec={spec} state={s} act={act} />);
const plain = (html) => html.replace(/<annotation[^>]*>.*?<\/annotation>/g, '').replace(/<[^>]+>/g, ' ');
const svgOf = (html) => html.match(/<svg[^]*?<\/svg>/g)?.join('') ?? '';

/** What every screen must hold, whatever its state. */
function checkScreen(html, spec, s) {
  expect(html).toContain('data-iq="construct"');
  expect(html).toContain(`data-iq-mode="${spec.mode}"`);
  expect(html).toContain(`data-iq-stage="${s.stage}"`);
  expect(html).toContain(`data-iq-round="${s.i}"`);
  const text = plain(html);
  expect(text, 'a raw formula').not.toContain('$');
  expect(text, 'a fraction written p/q').not.toMatch(/\d\s*\/\s*\d/);
  for (const [, size] of svgOf(html).matchAll(/font-size="([\d.]+)"/g)) expect(Number(size)).toBeGreaterThanOrEqual(13);
  const facts = html.match(/class="np-cx__facts"[^]*?<\/div>/)?.[0];
  if (facts) expect((facts.match(/<p /g) ?? []).length).toBeLessThanOrEqual(4);
  expect(html).toMatch(/data-cx-sand="(divide|ratio|fourth)"/);
}

const lay = (from, steps) => {
  const out = [];
  let cur = from;
  for (const o of steps) {
    while (cur !== o) {
      out.push({ type: 'open', d: o > cur ? 1 : -1 });
      cur += o > cur ? 1 : -1;
    }
    out.push({ type: 'step' });
  }
  return out;
};

describe('construct / divide on screen', () => {
  it('every stage of R1 with its hooks: the compass, the marks, the set-square, the prediction, the facts', () => {
    let s = initConstruct(DIVIDE_SPEC);
    let html = view(DIVIDE_SPEC, s);
    checkScreen(html, DIVIDE_SPEC, s);
    for (const h of [
      'data-iq-open="-1"',
      'data-iq-open="1"',
      'data-iq-opening="3"',
      'data-iq-step',
      'data-iq-undo',
      'data-iq-join',
    ])
      expect(html).toContain(h);
    expect(html).toContain('data-cx-tool="compass"');
    expect(html).toContain('data-cx-knot="6"');
    expect(html).toContain('data-cx-knot="7"');
    expect(html).toContain(`data-iq-strip="${stagesOf(DIVIDE_SPEC, 0).join(',')}"`);
    s = run(DIVIDE_SPEC, [...lay(3, Array(7).fill(5))], s);
    html = view(DIVIDE_SPEC, s);
    expect(html).toContain('data-iq-steps="5,5,5,5,5,5,5"');
    s = run(DIVIDE_SPEC, [{ type: 'toJoin' }], s);
    html = view(DIVIDE_SPEC, s);
    checkScreen(html, DIVIDE_SPEC, s);
    for (let k = 1; k <= 7; k += 1) {
      expect(html).toContain(`data-iq-mark="${k}"`);
      expect(html).toContain(`data-iq-mark-dot="${k}"`);
    }
    s = run(DIVIDE_SPEC, [{ type: 'join', k: 7 }], s);
    html = view(DIVIDE_SPEC, s);
    checkScreen(html, DIVIDE_SPEC, s);
    expect(html).toContain('data-iq-square="join"');
    expect(html).toContain('data-iq-square="perp"');
    expect(html).toContain('data-cx-rope="7"');
    s = run(DIVIDE_SPEC, [{ type: 'square', on: 'join' }], s);
    html = view(DIVIDE_SPEC, s);
    checkScreen(html, DIVIDE_SPEC, s);
    for (const v of ['before', 'between', 'after']) expect(html).toContain(`data-iq-predict="${v}"`);
    expect(html).toContain('data-cx-tool="square"');
    expect(html).toContain('data-cx-line="1"'); // drawn, and stopped before (AB)
    expect(html).not.toContain('data-cx-shown');
    s = run(DIVIDE_SPEC, [{ type: 'predict', v: 'between' }], s);
    html = view(DIVIDE_SPEC, s);
    checkScreen(html, DIVIDE_SPEC, s);
    expect(html).toContain('data-iq-fact="hit"');
    expect(html).toContain('data-iq-held="yes"');
    expect(html).toContain('data-iq-equal="yes"');
    expect(html).toContain('data-iq-count="7"');
    expect(html).toContain('data-iq-next');
    expect((html.match(/data-cx-part="47\/7"/g) ?? []).length).toBe(7);
    expect(html).toContain('data-frac'); // 47/7 over a real bar
    expect(html).toContain('data-cx-meet="1"');
  });

  it('a miss: « again », then after three the mirror; a far point is an edge arrow with its distance', () => {
    let s = run(DIVIDE_SPEC, [
      ...lay(3, [2, 9, 9, 9, 9, 9, 9, 9, 9]),
      { type: 'toJoin' },
      { type: 'join', k: 1 },
      { type: 'square', on: 'join' },
      { type: 'predict', v: 'after' },
    ]);
    let html = view(DIVIDE_SPEC, s);
    checkScreen(html, DIVIDE_SPEC, s);
    expect(html).toContain('data-iq-again');
    expect(html).toContain('data-iq-held="no"');
    expect(html).toMatch(/data-cx-edge="/);
    s = { ...s, misses: 3 };
    html = view(DIVIDE_SPEC, s);
    expect(html).toContain('data-iq-mirror-go');
    s = run(DIVIDE_SPEC, [{ type: 'again' }], s);
    html = view(DIVIDE_SPEC, s);
    checkScreen(html, DIVIDE_SPEC, s);
    expect(html).toContain('data-iq-mirror');
    expect(html).toContain('data-iq-next');
  });

  it('R2 (the ghosts of R1, the ray below) and R3 (the apprentice), the longest: nine marks', () => {
    let s = run(DIVIDE_SPEC, [
      ...lay(3, Array(7).fill(5)),
      { type: 'toJoin' },
      { type: 'join', k: 7 },
      { type: 'square', on: 'join' },
      { type: 'predict', v: 'between' },
      { type: 'next' },
      { type: 'step' },
    ]);
    let html = view(DIVIDE_SPEC, s);
    checkScreen(html, DIVIDE_SPEC, s);
    expect(html).toContain('data-cx-ghost');
    expect(html).toContain('class="np-cx__note is-refused"');
    s = run(DIVIDE_SPEC, [{ type: 'open', d: -1 }, { type: 'step' }], s);
    html = view(DIVIDE_SPEC, s);
    for (const v of ['stay', 'move']) expect(html).toContain(`data-iq-predict="${v}"`);
    s = run(DIVIDE_SPEC, [{ type: 'predict', v: 'stay' }, { type: 'next' }], s);
    html = view(DIVIDE_SPEC, s);
    checkScreen(html, DIVIDE_SPEC, s);
    for (const v of ['yes', 'no']) expect(html).toContain(`data-iq-predict="${v}"`);
    s = run(DIVIDE_SPEC, [{ type: 'predict', v: 'no' }], s);
    html = view(DIVIDE_SPEC, s);
    checkScreen(html, DIVIDE_SPEC, s);
    expect(html).toContain('data-iq-equal="no"');
    // the longest content: nine marks, then the facts of a fan cut by perpendiculars
    const nine = run(DIVIDE_SPEC, [
      ...lay(3, Array(9).fill(9)),
      { type: 'toJoin' },
      { type: 'join', k: 9 },
      { type: 'square', on: 'perp' },
      { type: 'predict', v: 'after' },
    ]);
    html = view(DIVIDE_SPEC, nine);
    checkScreen(html, DIVIDE_SPEC, nine);
    expect((html.match(/class="np-cx__mark /g) ?? []).length).toBe(9);
  });
});

describe('construct / ratio on screen', () => {
  it("R0: the knots, the stone, the record's ratio beside the stone's", () => {
    let s = initConstruct(RATIO_SPEC);
    let html = view(RATIO_SPEC, s);
    checkScreen(html, RATIO_SPEC, s);
    for (const h of [
      'data-iq-knot="-1"',
      'data-iq-knot="1"',
      'data-iq-guess="23"',
      'data-iq-plant',
      'data-cx-stone="23"',
    ])
      expect(html).toContain(h);
    s = run(RATIO_SPEC, [{ type: 'knot', d: 1 }, { type: 'knot', d: 1 }, { type: 'plant' }], s);
    html = view(RATIO_SPEC, s);
    checkScreen(html, RATIO_SPEC, s);
    expect(html).toContain('data-iq-ratio="25/21"');
    expect(nearTex('25/21')).toBe('\\approx 1{,}19');
    expect(nearTex('5/4')).toBe('= 1{,}25');
    expect(nearTex('13/10')).toBe('= 1{,}3');
  });

  it('R1: the two lines and their controls, the prediction, then (EF), its point and the ratio', () => {
    let s = run(RATIO_SPEC, [{ type: 'plant' }, { type: 'next' }]);
    let html = view(RATIO_SPEC, s);
    checkScreen(html, RATIO_SPEC, s);
    for (const h of [
      'data-iq-line="A"',
      'data-iq-line="B"',
      'data-iq-marks="1:up"',
      'data-iq-marks-step="A:1"',
      'data-iq-marks-step="B:-1"',
      'data-iq-side="A:down"',
      'data-iq-side="B:up"',
      'data-iq-join',
      'data-cx-par="A"',
    ])
      expect(html).toContain(h);
    s = run(
      RATIO_SPEC,
      [
        ...Array(4).fill({ type: 'count', d: 1, line: 'A' }),
        ...Array(3).fill({ type: 'count', d: 1, line: 'B' }),
        { type: 'side', side: 'down', line: 'B' },
      ],
      s,
    );
    html = view(RATIO_SPEC, s);
    expect(html).toContain('data-iq-marks="5:up"');
    expect(html).toContain('data-iq-marks="4:down"');
    s = run(RATIO_SPEC, [{ type: 'join' }], s);
    html = view(RATIO_SPEC, s);
    checkScreen(html, RATIO_SPEC, s);
    for (const v of ['in', 'beyondB', 'beforeA', 'parallel']) expect(html).toContain(`data-iq-predict="${v}"`);
    expect(html).not.toContain('data-cx-ef');
    s = run(RATIO_SPEC, [{ type: 'predict', v: 'in' }], s);
    html = view(RATIO_SPEC, s);
    checkScreen(html, RATIO_SPEC, s);
    for (const h of [
      'data-iq-meet="in"',
      'data-iq-ratio="5/4"',
      'data-iq-record="yes"',
      'data-iq-fact="hit"',
      'data-cx-ef',
      'data-cx-meet="M"',
    ])
      expect(html).toContain(h);
  });

  it("the longest: nine marks on each line and a point far beyond B (an edge arrow); the apprentice's three choices", () => {
    const base = run(RATIO_SPEC, [{ type: 'plant' }, { type: 'next' }]);
    const s = run(
      RATIO_SPEC,
      [
        ...Array(8).fill({ type: 'count', d: 1, line: 'A' }),
        ...Array(7).fill({ type: 'count', d: 1, line: 'B' }),
        { type: 'join' },
        { type: 'predict', v: 'beyondB' },
      ],
      base,
    );
    expect(s.row.x).toBe('414'); // 46 × 27 / 3 — nine times AB
    const html = view(RATIO_SPEC, s);
    checkScreen(html, RATIO_SPEC, s);
    expect(html).toContain('data-cx-edge="414"');
    expect((html.match(/class="np-cx__ring"/g) ?? []).length).toBe(17);
    const given = run(
      RATIO_SPEC,
      [
        ...Array(4).fill({ type: 'count', d: 1, line: 'A' }),
        ...Array(3).fill({ type: 'count', d: 1, line: 'B' }),
        { type: 'side', side: 'down', line: 'B' },
        { type: 'join' },
        { type: 'predict', v: 'in' },
        { type: 'next' },
      ],
      base,
    );
    const g = view(RATIO_SPEC, given);
    checkScreen(g, RATIO_SPEC, given);
    for (const v of ['record', 'nearA', 'nearB']) expect(g).toContain(`data-iq-predict="${v}"`);
  });
});

describe('construct / fourth on screen', () => {
  it('R0, the garden and its plan', () => {
    let s = initConstruct(FOURTH_SPEC);
    let html = view(FOURTH_SPEC, s);
    checkScreen(html, FOURTH_SPEC, s);
    expect(html).toContain('data-cx-plan="13"');
    expect(html).toContain('data-iq-draw');
    s = run(FOURTH_SPEC, [{ type: 'knot', d: 1 }, { type: 'knot', d: 1 }, { type: 'draw' }], s);
    html = view(FOURTH_SPEC, s);
    checkScreen(html, FOURTH_SPEC, s);
    expect(html).toContain('data-iq-shape="no"');
  });

  it('R1: join, predict, the set-square, the four segments, his x and the shape', () => {
    let s = run(FOURTH_SPEC, [{ type: 'draw' }, { type: 'next' }]);
    let html = view(FOURTH_SPEC, s);
    checkScreen(html, FOURTH_SPEC, s);
    expect(html).toContain('data-iq-join-to="C"');
    expect(html).toContain('data-iq-join-to="D"');
    expect(html).toContain('data-cx-dim="15"');
    expect(html).toContain('data-cx-dim="12"');
    s = run(FOURTH_SPEC, [{ type: 'joinTo', to: 'C' }], s);
    html = view(FOURTH_SPEC, s);
    checkScreen(html, FOURTH_SPEC, s);
    expect(html).toContain('data-iq-predict="longer"');
    expect(html).toContain('data-cx-rope="C"');
    s = run(FOURTH_SPEC, [{ type: 'predict', v: 'shorter' }], s);
    html = view(FOURTH_SPEC, s);
    checkScreen(html, FOURTH_SPEC, s);
    expect(html).toContain('data-iq-parallel');
    expect(html).toContain('data-cx-tool="square"');
    s = run(FOURTH_SPEC, [{ type: 'pass' }], s);
    html = view(FOURTH_SPEC, s);
    checkScreen(html, FOURTH_SPEC, s);
    for (const k of ['OF', 'EF', 'DF', 'OD']) {
      expect(html).toContain(`data-iq-read="${k}"`);
      expect(html).toContain(`data-iq-read-seg="${k}"`);
    }
    expect(html).toContain('data-iq-fact="hit"');
    expect(html).toContain('data-cx-parallel');
    s = run(FOURTH_SPEC, [{ type: 'read', seg: 'OF' }], s);
    html = view(FOURTH_SPEC, s);
    checkScreen(html, FOURTH_SPEC, s);
    expect(html).toContain('data-iq-x="10,4"');
    expect(html).toContain('data-iq-shape="yes"');
    expect(html).toContain('data-cx-x="OF"');
  });

  it('R4, the longest: the hypotenuse of the two legs, then a root on [Oy)', () => {
    let s = run(FOURTH_SPEC, [
      { type: 'draw' },
      { type: 'next' },
      { type: 'joinTo', to: 'C' },
      { type: 'predict', v: 'shorter' },
      { type: 'pass' },
      { type: 'read', seg: 'OF' },
      { type: 'next' },
      { type: 'predict', v: 'longer' },
      { type: 'next' },
      { type: 'joinTo', to: 'C' },
      { type: 'predict', v: 'longer' },
      { type: 'pass' },
      { type: 'read', seg: 'OF' },
      { type: 'next' },
    ]);
    let html = view(FOURTH_SPEC, s);
    checkScreen(html, FOURTH_SPEC, s);
    expect(html).toContain('data-iq-hyp');
    expect(html).toContain('data-cx-hyp');
    s = run(FOURTH_SPEC, [{ type: 'hyp' }], s);
    html = view(FOURTH_SPEC, s);
    checkScreen(html, FOURTH_SPEC, s);
    expect(html).toContain('data-iq-hyp-between="6"');
    expect(html).toContain('data-cx-dim="√41"');
    s = run(
      FOURTH_SPEC,
      [{ type: 'joinTo', to: 'C' }, { type: 'predict', v: 'shorter' }, { type: 'pass' }, { type: 'read', seg: 'OF' }],
      s,
    );
    html = view(FOURTH_SPEC, s);
    checkScreen(html, FOURTH_SPEC, s);
    expect(html).toContain('data-iq-x="6/7√41"');
  });
});

describe('the player and the mirror', () => {
  it('the player mounts each mode and exposes its state', () => {
    for (const spec of [DIVIDE_SPEC, RATIO_SPEC, FOURTH_SPEC]) {
      const out = renderToString(<Construct spec={spec} play={noop} onDone={noop} />);
      expect(out).toContain(`data-iq-mode="${spec.mode}"`);
    }
  });

  it('a case in the mirror: its figure by GeoFigure, its measure at « done »; a line of evidence draws no letter', () => {
    const rows = [
      ...run(DIVIDE_SPEC, [
        ...lay(3, Array(7).fill(5)),
        { type: 'toJoin' },
        { type: 'join', k: 6 },
        { type: 'square', on: 'join' },
        { type: 'predict', v: 'after' },
      ]).rows,
      ...run(RATIO_SPEC, [{ type: 'plant' }, { type: 'next' }, { type: 'join' }, { type: 'predict', v: 'parallel' }])
        .rows,
      ...run(FOURTH_SPEC, [
        { type: 'draw' },
        { type: 'next' },
        { type: 'joinTo', to: 'D' },
        { type: 'predict', v: 'longer' },
        { type: 'pass' },
        { type: 'read', seg: 'EF' },
      ]).rows,
    ];
    const ids = new Set();
    for (const r of rows) {
      const c = { kind: 'construct', ...r, head: '$AB$' };
      const m = renderToString(<ConstructMirror c={c} stage="done" />);
      expect(m).toContain('data-geo-figure');
      expect(m).toContain(`data-rf-case="${constructCaseId(c)}"`);
      expect(m).toMatch(/data-rf-kind="(held|off)"/);
      expect(plain(m)).not.toContain('$');
      expect(plain(m)).not.toMatch(/\d\s*\/\s*\d/);
      const before = renderToString(<ConstructMirror c={c} stage="testing" tight />);
      expect(before).not.toContain('data-rf-construct');
      const line = renderToString(<ConstructLine c={{ ...c, mirror: true }} />);
      expect(line).toContain('data-rf-construct');
      const thumb = line.match(/<svg[^]*?<\/svg>/)[0];
      expect(thumb).not.toMatch(/<text/); // the shape only (defects B35)
      ids.add(constructCaseId(c));
    }
    expect(ids.size).toBe(rows.length);
  });
});

// ─────────────────────── the gate of 2026-11-29 (UNIT9_L3_GATE_B): the tools seen, the words that tell ───────────────────────

/** ⚖️ R1 built right: 5 marks up from A, 4 down from B, « صِل », « between » — the round may close. */
const RATIO_R1_RIGHT = [
  ...Array(4).fill({ type: 'count', d: 1, line: 'A' }),
  ...Array(3).fill({ type: 'count', d: 1, line: 'B' }),
  { type: 'side', side: 'down', line: 'B' },
  { type: 'join' },
  { type: 'predict', v: 'in' },
  { type: 'next' },
];
const viewWith = (spec, s, preview, still = null) =>
  renderToString(<ConstructView spec={spec} state={s} act={act} preview={preview} still={still} />);
const toSquare = (k = 7) => run(DIVIDE_SPEC, [...lay(3, Array(k).fill(5)), { type: 'toJoin' }, { type: 'join', k }]);

describe('🪢 the set-square: its edge on (P_jB) or its right angle on (AB), previewed, then slid along a ruler (gate B 2)', () => {
  it('the choices name how it is laid, by the round’s letters', () => {
    const html = view(DIVIDE_SPEC, toSquare());
    expect(plain(html)).toContain('ضع الكوس:');
    expect(html).toMatch(/data-iq-square="join"[^>]*>[^]*?حافّة الكوس على[^]*?P[^]*?B/);
    expect(html).toMatch(/data-iq-square="perp"[^>]*>[^]*?زاوية الكوس القائمة على/);
    // the round's own names: on [GH] the line is (AB)'s counterpart, never a hard-coded « AB »
    const spec = { ...DIVIDE_SPEC, rounds: [{ id: 'X', seg: { A: 'G', B: 'H', len: '51' }, n: 6 }] };
    const s = run(spec, [...lay(3, Array(6).fill(5)), { type: 'toJoin' }, { type: 'join', k: 6 }]);
    const g = view(spec, s);
    expect(g).toContain('data-iq-square="perp"');
    expect(plain(g)).toMatch(/G\s*H/);
    expect(plain(g)).not.toMatch(/A\s*B/);
  });

  it('the sand is never empty at this step: the first choice laid with no pointer, the hovered one, the last one looked at', () => {
    const s = toSquare();
    // no pointer, no focus: the first choice, marked on its button
    let html = view(DIVIDE_SPEC, s);
    expect(html).toContain('data-cx-preview="join"');
    expect(html).toMatch(/data-iq-square="join"[^>]*data-iq-laid/);
    // the pointer or the focus on a choice
    for (const on of ['join', 'perp']) {
      html = viewWith(DIVIDE_SPEC, s, on);
      expect(html).toContain(`data-cx-preview="${on}"`);
      expect(html).toContain(`data-cx-edge-on="${on}"`);
      expect(html).toContain('data-cx-tool="ruler"');
      // it rests against the ruler, never across it
      expect(html).toContain('data-cx-rest="ruler"');
      expect(html).not.toContain('data-cx-line='); // nothing drawn before he picks
    }
    // the pointer gone: the last one looked at stays
    html = viewWith(DIVIDE_SPEC, s, null, 'perp');
    expect(html).toContain('data-cx-preview="perp"');
    expect(html).toMatch(/data-iq-square="perp"[^>]*data-iq-laid/);
  });

  it('once picked, every line is there to be drawn, one by one; the right angle on (AB) drops the perpendiculars', () => {
    let s = run(DIVIDE_SPEC, [{ type: 'square', on: 'join' }], toSquare());
    let html = view(DIVIDE_SPEC, s);
    expect(html).toContain('data-cx-edge-on="join"');
    expect(html).toContain('data-cx-slide="0"'); // before mounting: the slide has not started
    expect((html.match(/np-cx__drawn is-waiting/g) ?? []).length).toBe(6);
    for (const v of ['before', 'between', 'after']) expect(html).toContain(`data-iq-predict="${v}"`);
    expect(html).not.toContain('data-iq-predict="never"');
    s = run(DIVIDE_SPEC, [{ type: 'square', on: 'perp' }], toSquare());
    html = view(DIVIDE_SPEC, s);
    expect(html).toContain('data-cx-edge-on="perp"');
    expect(html).toContain('data-cx-rest="ruler"');
    s = run(DIVIDE_SPEC, [{ type: 'predict', v: 'before' }], s);
    html = view(DIVIDE_SPEC, s);
    checkScreen(html, DIVIDE_SPEC, s);
    expect(html).toContain('data-iq-fact="hit"');
    expect(html).toContain('data-iq-equal="no"');
    expect(html).toContain('data-iq-parts="4;4;4;4;4;4;23"');
    expect(html).not.toContain('is-waiting'); // the world has answered: every line drawn
    expect(html).toContain('data-cx-meet="1"');
    expect(html).not.toContain('data-cx-knot'); // the knots leave once the parts are written (gate N5)
  });
});

describe('the rounds where he only predicts: the lead says what is built (gate N1)', () => {
  it('🪢 R2 and R3, ⚖️ R2, 📏 R2', () => {
    const r2 = run(
      DIVIDE_SPEC,
      [{ type: 'square', on: 'join' }, { type: 'predict', v: 'between' }, { type: 'next' }],
      toSquare(),
    );
    expect(view(DIVIDE_SPEC, r2)).not.toContain('اعقد خطوات');
    const r3 = run(
      DIVIDE_SPEC,
      [{ type: 'open', d: -1 }, { type: 'step' }, { type: 'predict', v: 'stay' }, { type: 'next' }],
      r2,
    );
    const h3 = plain(view(DIVIDE_SPEC, r3));
    expect(h3).toContain('هذا بناء المتدرّب');
    expect(h3.match(/هل قطعه/g)).toHaveLength(1); // said once, in the lead
    const g = run(RATIO_SPEC, [{ type: 'plant' }, { type: 'next' }, ...RATIO_R1_RIGHT]);
    expect(g.i).toBe(2);
    expect(plain(view(RATIO_SPEC, g))).not.toContain('اختر عددها');
    const f = run(FOURTH_SPEC, [
      { type: 'draw' },
      { type: 'next' },
      { type: 'joinTo', to: 'C' },
      { type: 'predict', v: 'shorter' },
      { type: 'pass' },
      { type: 'read', seg: 'OF' },
      { type: 'next' },
    ]);
    expect(plain(view(FOURTH_SPEC, f))).not.toContain('صِل نقطتين');
  });
});

describe('📏 the record card on every stage, and the ropes named on the sand (gate B2)', () => {
  it('a, b, c and x are defined before « أيّ قطعة هي x؟ »', () => {
    const stages = [
      [{ type: 'draw' }, { type: 'next' }],
      [{ type: 'joinTo', to: 'C' }],
      [{ type: 'predict', v: 'shorter' }],
      [{ type: 'pass' }],
      [{ type: 'read', seg: 'OF' }],
    ];
    let s = initConstruct(FOURTH_SPEC);
    for (const step of stages) {
      s = run(FOURTH_SPEC, step, s);
      const html = view(FOURTH_SPEC, s);
      checkScreen(html, FOURTH_SPEC, s);
      expect(html).toContain('data-iq-record-card');
      expect(plain(html)).toContain('المطلوب');
      for (const [n, v] of [
        ['a', '15'],
        ['b', '13'],
        ['c', '12'],
      ])
        expect(html).toMatch(new RegExp(`data-cx-rope-name="${n}"[^]*?${n} = [^]*?${v}`));
    }
    // the hypotenuse round: c is h until the compass takes it, then its root on the sand reads « c = √41 »
    expect(view(FOURTH_SPEC, s)).toContain('data-cx-slid');
  });
  it('R0’s dial says « العقدة », not « المخطّط » (gate N15)', () => {
    const html = view(FOURTH_SPEC, initConstruct(FOURTH_SPEC));
    expect(html).toMatch(/data-iq-guess="13"[^>]*><small[^>]*>العقدة</);
  });
});

describe('⚖️ the marks counted on the sand, the apprentice’s two openings, a second stone (gates N2, N24)', () => {
  it('each run writes its count at its end; the apprentice’s « 5 × 2 » and « 4 × 3 »', () => {
    const s = run(RATIO_SPEC, [
      { type: 'plant' },
      { type: 'next' },
      { type: 'count', d: 1, line: 'A' },
      { type: 'join' },
    ]);
    const html = view(RATIO_SPEC, s);
    expect(html).toContain('data-cx-run="F:2"');
    expect(html).toContain('data-cx-run="E:1"');
    const g = run(RATIO_SPEC, [{ type: 'plant' }, { type: 'next' }, ...RATIO_R1_RIGHT]);
    expect(g.i).toBe(2);
    const gh = view(RATIO_SPEC, g);
    expect(gh).toContain('data-cx-run="F:5x2"');
    expect(gh).toContain('data-cx-run="E:4x3"');
    expect(plain(gh)).toContain('5 × 2');
    // rings that never touch: each radius under half of the shortest step (2 knots)
    const radii = [...gh.matchAll(/r="([\d.]+)" class="np-cx__ring"/g)].map((x) => Number(x[1]));
    expect(radii.length).toBe(9);
    for (const r of radii) expect(r).toBeLessThan(7);
  });
  it('after the first stone: « التالي » and « جرّب عقدة أخرى »; after the second, « التالي » alone', () => {
    let s = run(RATIO_SPEC, [{ type: 'plant' }]);
    let html = view(RATIO_SPEC, s);
    expect(html).toContain('data-iq-next');
    expect(html).toContain('data-iq-retry');
    s = run(RATIO_SPEC, [{ type: 'retry' }, { type: 'knot', d: 1 }, { type: 'plant' }], s);
    html = view(RATIO_SPEC, s);
    expect(html).toContain('data-iq-next');
    expect(html).not.toContain('data-iq-retry');
  });
  it('the stone writes its knot once (« 25 » was twice, gate N15)', () => {
    const s = run(RATIO_SPEC, [
      { type: 'knot', d: 1 },
      { type: 'knot', d: 1 },
    ]);
    const svg = svgOf(view(RATIO_SPEC, s));
    expect(svg.match(/>25</g)).toHaveLength(1);
  });
});

describe('the mirror and the log (gates N3, N14, N16)', () => {
  it('a case asked, not answered, draws no point on (AB); x is the world’s gold, never red', () => {
    const r = run(
      DIVIDE_SPEC,
      [
        { type: 'square', on: 'join' },
        { type: 'predict', v: 'between' },
      ],
      toSquare(),
    ).row;
    const asked = renderToString(<ConstructMirror c={{ kind: 'construct', ...r }} stage="ask" />);
    expect(asked).not.toMatch(/>M<|M₁/);
    const f = run(FOURTH_SPEC, [
      { type: 'draw' },
      { type: 'next' },
      { type: 'joinTo', to: 'C' },
      { type: 'predict', v: 'shorter' },
      { type: 'pass' },
      { type: 'read', seg: 'OF' },
    ]).row;
    const m = renderToString(<ConstructMirror c={{ kind: 'construct', ...f }} stage="done" />);
    // the right angle at O keeps GeoFigure's mark; the length x is amber (the world's gold), never the rose of an error
    expect(m).toMatch(/stroke="#d97706"/);
    expect(m).not.toMatch(/fill="#e11d48"[^>]*>10,4</);
  });
  it('a line of evidence carries the act that tells it apart', () => {
    const f = run(FOURTH_SPEC, [
      { type: 'draw' },
      { type: 'next' },
      { type: 'joinTo', to: 'C' },
      { type: 'predict', v: 'shorter' },
      { type: 'pass' },
      { type: 'read', seg: 'OF' },
    ]).row;
    const line = renderToString(
      <ConstructLine c={{ kind: 'construct', ...f, head: '$a$', act: '$x = OF$', tag: 'ok' }} />,
    );
    expect(line).toContain('np-line__act');
  });
});
