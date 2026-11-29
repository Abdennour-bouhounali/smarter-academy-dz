// The mission's pieces of unit 9 (`wadiya-idmajiya-talis`), all opt-in by data — server render: a line with a decimal box
// and a fraction over a real bar (B1, B2), the figure panel with its insets and its « الشكل تخطيطيّ » (B3), choices
// that are a formula or a drawing (B4), sentences that hold mathematics (B10) — and the model lesson's missions, which
// hold none of it, drawn as before (their sentences never pass through MathText, the card is the same).
import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import MissionRunner from './MissionRunner';
import { Box, Choice, FigurePanel, Sheet, ShapeLine, Tx } from './parts';
import { BEM_2020 } from '../../../moyen/4am/ansab_al_aadad_wal_hisab/aadad-tabiiya-natiqa/wadiya-idmajiya-aadad/missions/bem2020';
import { BEM_2022 } from '../../../moyen/4am/ansab_al_aadad_wal_hisab/aadad-tabiiya-natiqa/wadiya-idmajiya-aadad/missions/bem2022';

globalThis.window = globalThis.window ?? {};

const html = (el) => renderToString(el);
const box = (p, k) => (
  <Box key={k} value="" onChange={() => {}} label={p.label ?? p.box} name={p.box} dec={Boolean(p.dec)} />
);

const SIDE = {
  points: { K: [0, 0], S: [0, 26.5], W: [18, 0], E: [18, 2.5] },
  segments: [['K', 'S'], ['K', 'W'], { from: 'W', to: 'E' }, { from: 'S', to: 'E', dashed: true }],
  ariaLabel: 'المئذنة وظلّها',
};
const STICK = {
  points: { A: [0, 0], B: [0, 1.6], C: [1.2, 0] },
  segments: [
    ['A', 'B'],
    ['A', 'C'],
  ],
  ariaLabel: 'العصا',
};
const CONE = {
  points: { O: [0, 0], S: [0, 38], A: [20, 0], B: [-20, 0] },
  segments: [
    ['S', 'A'],
    ['S', 'B'],
  ],
  ellipses: [{ center: 'O', rx: 20, ry: 5, back: true }],
  hidden: ['O', 'S', 'A', 'B'],
  ariaLabel: 'الغطاء',
};

describe('a line of boxes (B1, B2)', () => {
  it('a decimal box says so, a plain box does not', () => {
    const out = html(
      <ShapeLine shape={[{ tex: 'KL =' }, { box: 'kl', dec: true }, { tex: 'n =' }, { box: 'n' }]} box={box} />,
    );
    expect(out).toMatch(/data-ms-in="kl" data-ms-dec=""/);
    expect(out).toMatch(/inputMode="decimal"[^>]*data-ms-in="kl"/);
    expect(out).toMatch(/inputMode="numeric"[^>]*data-ms-in="n"/);
    expect(out).not.toMatch(/data-ms-in="n" data-ms-dec/);
  });
  it('a fraction is drawn over a real bar: its printed term as a formula, its box as a box', () => {
    const out = html(
      <ShapeLine shape={[{ frac: { n: 'LS', d: { box: 'le', dec: true } } }, { tex: '=' }]} box={box} />,
    );
    expect(out).toContain('data-ms-frac');
    expect(out).toMatch(/class="ms-frac__n"><span dir="ltr" class="di-math">.*katex/);
    expect(out).toMatch(/class="ms-frac__d"><input[^>]*data-ms-in="le"/);
    expect(out.replace(/<[^>]*>/g, '')).not.toContain('/'); // a bar, never a slash (D47)
  });
});

describe('the figure panel (B3)', () => {
  it('draws the figure, says who drew it and how many his answers built', () => {
    const out = html(<FigurePanel figure={SIDE} from="s6" built={2} />);
    expect(out).toMatch(/class="ms-figure" data-ms-figure="s6" data-ms-built="2"/);
    expect(out).toContain('data-geo-figure');
    expect(out).not.toContain('data-ms-schematic');
  });
  it('a list is a drawing and its insets; `schematic` prints its note; `id` names the panel', () => {
    const out = html(<FigurePanel figure={[{ ...SIDE, id: 'ten', schematic: true }, STICK]} from="s3" built={0} />);
    expect(out).toContain('data-ms-figure="ten"');
    expect(out).toContain('data-ms-inset="0"');
    expect(out.match(/data-geo-figure/g)).toHaveLength(2);
    expect(out).toContain('الشكل تخطيطيّ');
  });
  it('no figure, no panel', () => {
    expect(html(<FigurePanel figure={null} from="x" built={0} />)).toBe('');
  });
});

describe('choices (B4) and sentences (B10)', () => {
  it('a formula, a drawing, words with mathematics', () => {
    const tex = html(<Choice c={{ id: 'eq', tex: '\\dfrac{6}{6 + x} = \\dfrac{5{,}4}{12{,}6}' }} onPick={() => {}} />);
    expect(tex).toMatch(/data-ms-name="eq"/);
    expect(tex).toContain('katex');
    const fig = html(<Choice c={{ id: 'tri', figure: CONE }} onPick={() => {}} />);
    expect(fig).toMatch(/class="ms-btn ms-btn--ghost ms-btn--fig" data-ms-name="tri" data-ms-choice-fig=""/);
    expect(fig).toContain('data-geo-ellipse');
    expect(fig).not.toMatch(/<figure/); // a button holds phrasing content only
    const words = html(<Choice c={{ id: 's', text: 'المثلّث $SLE$' }} onPick={() => {}} />);
    expect(words).toContain('katex');
    expect(words).not.toContain('$');
  });
  it('a sentence with `$…$` goes through MathText; one without is the same text as before', () => {
    expect(html(<Tx s="$KL$ على المئذنة" />)).toContain('katex');
    expect(html(<Tx s="لا رياضيات هنا: 125% و 1400 دج" />)).toBe('لا رياضيات هنا: 125% و 1400 دج');
    expect(html(<Sheet id="x" text="اكتب $KS = KL + LS$" written={false} onWritten={() => {}} />)).toContain('katex');
  });
});

describe('the model lesson’s missions are untouched', () => {
  for (const sit of [BEM_2022, BEM_2020])
    it(`${sit.id}: no figure field, no « $ » in its sentences, its card as before`, () => {
      expect(sit.figure).toBeUndefined();
      expect(sit.steps.some((s) => 'figure' in s)).toBe(false);
      const strings = JSON.stringify(sit, (k, x) => (typeof x === 'function' ? undefined : x));
      expect(strings).not.toContain('$');
      const out = html(<MissionRunner situation={sit} world={{ run: async () => null }} onClose={() => {}} />);
      expect(out).toContain('data-ms-card');
      expect(out).toContain(sit.session);
      expect(out).not.toContain('data-ms-figure');
      expect(out).not.toContain('katex');
    });
});

// A BUILT mission's scene (unit 9, mission 1): the HUD reads the set's state — the hooks of the walks, the statement
// readable at any moment, « اترك » while something is held, light (`.ms-root--light` around it in the runner)
describe('the scene HUD of a built mission (SceneHud)', () => {
  const set = {
    on: true,
    hour: 10,
    sunT: 0,
    amina: true,
    data: [],
    tape: { id: 'stick', read: '1,4' },
    hold: 'tape',
    fact: { text: 'الشريط يقرأ $1{,}6\\,\\mathrm{m}$: كما في نصّ التمرين.', tone: 'good', id: 3 },
    ghost: null,
    string: 'none',
    table: 0,
    rays: false,
  };
  it('shows the instruction, the hour, the tape’s reading, « اترك الشريط », the statement button and the world’s answer', async () => {
    const { default: SceneHud } = await import('./SceneHud');
    const out = html(
      <SceneHud
        set={set}
        ask="نادِ أمينة إلى الشمس."
        stage={3}
        stages={12}
        left={1700}
        coins={20}
        measured={[{ id: 'stick', text: 'العصا $1{,}6\\,\\mathrm{m}$' }]}
        paper={[{ t: 'نصّ التمرين' }]}
        session="ظلّ المئذنة"
        onClose={() => {}}
        onPutDown={() => {}}
        onRays={() => {}}
      />,
    );
    for (const hook of [
      'data-ms-scene="on"',
      'data-ms-hour="10"',
      'data-ms-tape="stick"',
      'data-ms-tape-read="1,4"',
      'data-ms-put-down',
      'data-ms-scene-paper-open="folded"',
      'data-ms-datum="stick"',
      'data-ms-world-fact',
      'data-ms-ghost="none"',
    ])
      expect(out).toContain(hook);
    expect(out).toContain('اترك الشريط');
    expect(out).not.toContain('خطأ');
  });
  it('the way into the yard: « إلى الورقة » carries the ring and its bubble only while the tour is there', async () => {
    const { default: SceneHud } = await import('./SceneHud');
    const { TOUR_SAYS } = await import('./tour');
    const hud = (tour) =>
      html(
        <SceneHud
          set={set}
          ask="."
          stage={3}
          stages={10}
          left={1}
          coins={0}
          measured={[]}
          onClose={() => {}}
          onPaper={() => {}}
          tour={tour}
        />,
      );
    const on = hud('paper');
    expect(on).toMatch(/data-ms-to-paper="true" data-ms-beacon="on"/);
    expect(on).toContain('data-ms-tour-bubble="paper"');
    expect(on).toContain(TOUR_SAYS.paper);
    const off = hud('done');
    expect(off).not.toContain('data-ms-beacon');
    expect(off).not.toContain('data-ms-tour-bubble');
  });
});

describe('looking back and around (Look.jsx)', () => {
  it('the chips of the passed stages, the read-only card of one, the legend of the points', async () => {
    const { StepChips, PastCard, PointLegend } = await import('./Look');
    const { MINARET_SHADOW } = await import(
      '../../../moyen/4am/handasa/khassiyat-talis/wadiya-idmajiya-talis/missions/minaretShadow'
    );
    const chips = html(<StepChips stages={[1, 2, 3]} current={4} peek={3} onPeek={() => {}} />);
    expect(chips).toContain('data-ms-steps="1,2,3"');
    expect(chips).toMatch(/is-on[^>]*data-ms-peek="3"/);
    const hour = MINARET_SHADOW.steps.find((s) => s.id === 'hourPick');
    const card = html(
      <PastCard
        stage={3}
        current={5}
        steps={[hour]}
        sit={MINARET_SHADOW}
        ctx={{}}
        lines={[{ id: 'hourPick', text: 'أستعمل ظلّ الساعة العاشرة.' }]}
        data={[]}
        goals={[]}
        plan={[]}
        past={{ hourPick: 'قيل هنا.' }}
        onBack={() => {}}
      />,
    );
    expect(card).toContain('data-ms-past="3"');
    expect(card).toContain('أيّ ظلّ للعصا');
    expect(card).toContain('أستعمل ظلّ الساعة العاشرة.');
    expect(card).toContain('قيل هنا.');
    expect(card).toContain('عُد إلى الخطوة 5');
    expect(card).not.toMatch(/<input/); // read-only: nothing to type in it
    const legend = html(<PointLegend points={MINARET_SHADOW.points.slice(0, 3)} lit="S" onSpot={() => {}} />);
    expect(legend).toContain('data-ms-legend="K,S,E"');
    expect(legend).toMatch(/is-lit[^>]*data-ms-point="S"/);
  });
});
