/**
 * The ARABIC words of the experiment `construct` (`constructText.ar.js`) — the tests whose point is the wording itself.
 * The kind is played BEFORE each of its three keys is sealed: none of its sentences, on any screen it can show, may
 * hold the words of a rule (inshaat-talis § 3.6, « Forbidden words before each seal »), nor « wrong ».
 */
import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { ConstructView } from './InquiryConstruct';
import { ConstructMirror } from './constructParts';
import { initConstruct, constructReducer } from './construct';
import { CONSTRUCT_TEXT } from './constructText.ar';
import { DIVIDE_SPEC, RATIO_SPEC, FOURTH_SPEC } from './test/constructSpecs';

globalThis.window = globalThis.window ?? {};
const noop = () => {};
const act = new Proxy({}, { get: () => noop });
const plain = (html) => html.replace(/<annotation[^>]*>.*?<\/annotation>/g, '').replace(/<[^>]+>/g, ' ');

/** The words that would SAY a key's rule before its seal (§ 3.6), per key, and « wrong ». */
const FORBIDDEN = {
  '🪢': ['متقايسة', 'العلامة الأخيرة', 'بأيّ فتحة', 'بأي فتحة', 'تقسيم قطعة', '{k}{n}'],
  '⚖️': ['جهتين مختلفتين', 'جهتان مختلفتان', 'الجهة نفسها', 'الحدّ الأصغر', 'الحد الأصغر', 'p + q', 'p+q'],
  '📏': ['b \\times c', 'b \\cdot c', 'نصل $C$ بـ $E$', 'نصل C بـ E', 'الرابع المتناسب'],
  never: ['خطأ', 'خاطئ'],
};
const ALL = Object.values(FORBIDDEN).flat();

/** Every sentence of the file, its functions called with letters and numbers. */
function sentences(node, out = []) {
  if (typeof node === 'string') out.push(node);
  else if (typeof node === 'function') {
    const args = [7, 'B', 'A', 'B'];
    const r =
      node.length === 1 && node.toString().includes('r.')
        ? node({ name: 'M', A: 'A', B: 'B', p: 5, q: 4 })
        : node(...args);
    sentences(r, out);
  } else if (node && typeof node === 'object') for (const v of Object.values(node)) sentences(v, out);
  return out;
}

const run = (spec, actions, s = initConstruct(spec)) => actions.reduce((acc, a) => constructReducer(spec, acc, a), s);
/** A walk through every screen of the three modes: each state's render, and the mirror of each row. */
function screens() {
  const out = [];
  const take = (spec, actions) => {
    let s = initConstruct(spec);
    out.push(renderToString(createElement(ConstructView, { spec, state: s, act })));
    for (const a of actions) {
      s = constructReducer(spec, s, a);
      out.push(renderToString(createElement(ConstructView, { spec, state: s, act })));
    }
    for (const r of s.rows)
      out.push(renderToString(createElement(ConstructMirror, { c: { kind: 'construct', ...r }, stage: 'done' })));
  };
  take(DIVIDE_SPEC, [
    { type: 'open', d: 1 },
    { type: 'step' },
    { type: 'step' },
    { type: 'toJoin' },
    { type: 'join', k: 2 },
    { type: 'square', on: 'base' },
    { type: 'predict', v: 'before' },
    { type: 'again' },
    ...Array(7).fill({ type: 'step' }),
    { type: 'toJoin' },
    { type: 'join', k: 7 },
    { type: 'square', on: 'join' },
    { type: 'predict', v: 'before' },
    { type: 'next' },
    { type: 'step' },
    { type: 'open', d: 1 },
    { type: 'step' },
    { type: 'predict', v: 'move' },
    { type: 'next' },
    { type: 'predict', v: 'yes' },
  ]);
  take(RATIO_SPEC, [
    { type: 'plant' },
    { type: 'next' },
    { type: 'side', side: 'down', line: 'B' },
    { type: 'join' },
    { type: 'predict', v: 'beyondB' },
    { type: 'next' },
    { type: 'predict', v: 'record' },
    { type: 'next' },
    { type: 'count', d: 1 },
    { type: 'join' },
    { type: 'predict', v: 'parallel' },
  ]);
  take(FOURTH_SPEC, [
    { type: 'draw' },
    { type: 'next' },
    { type: 'joinTo', to: 'D' },
    { type: 'predict', v: 'shorter' },
    { type: 'pass' },
    { type: 'read', seg: 'DF' },
    { type: 'again' },
  ]);
  // the hypotenuse round
  const toR4 = run(FOURTH_SPEC, [
    { type: 'draw' },
    { type: 'next' },
    ...[
      { type: 'joinTo', to: 'C' },
      { type: 'predict', v: 'shorter' },
      { type: 'pass' },
      { type: 'read', seg: 'OF' },
      { type: 'next' },
    ],
    { type: 'predict', v: 'longer' },
    { type: 'next' },
    ...[
      { type: 'joinTo', to: 'C' },
      { type: 'predict', v: 'longer' },
      { type: 'pass' },
      { type: 'read', seg: 'OF' },
      { type: 'next' },
    ],
  ]);
  for (const a of [null, { type: 'hyp' }]) {
    const s = a ? constructReducer(FOURTH_SPEC, toR4, a) : toR4;
    out.push(renderToString(createElement(ConstructView, { spec: FOURTH_SPEC, state: s, act })));
  }
  return out;
}

describe('the Arabic words of the experiment `construct`', () => {
  it('no sentence of the file holds a rule’s words, nor « wrong »', () => {
    const all = sentences(CONSTRUCT_TEXT);
    expect(all.length).toBeGreaterThan(80);
    for (const t of all) for (const w of ALL) expect(t, `« ${t} » holds « ${w} »`).not.toContain(w);
  });

  it('no screen of the three modes shows them either (every stage, every fact, the mirror’s measure)', () => {
    const list = screens();
    expect(list.length).toBeGreaterThan(40);
    for (const html of list) {
      const text = plain(html);
      for (const w of ALL) expect(text, w).not.toContain(w);
    }
  });

  it('the design’s sentences, as written (§ 3.6)', () => {
    const T = CONSTRUCT_TEXT;
    expect(T.divide.lead('A', 'B')).toBe(
      'على نصف مستقيم من $A$ اعقد خطوات بالمدوّر، ثمّ صِل علامة بالنقطة $B$، وضع الكوس.',
    );
    expect(T.divide.reopen(7)).toBe('اختر فتحة أخرى للمدوّر: يعقد البنّاؤون بها الخطوات السبع على نصف المستقيم الآخر.');
    expect(T.divide.predictGiven(4)).toBe('هذا بناء المتدرّب. هل قطعه الأربع متساوية؟');
    expect(T.divide.predict('A', 'B')).toBe('أين يقع $M_1$ حيث يقطع المستقيمُ المارّ بـ $P_1$ القطعةَ $[AB]$؟');
    expect(T.ratio.lead('A', 'B')).toBe(
      'على الموازي من $A$ وعلى الموازي من $B$ علامات بالمدوّر. اختر عددها وجهتها على كلّ واحد، ثمّ صِل آخر علامتين.',
    );
    expect(T.ratio.lead('A', 'B')).not.toContain('نفسها'); // C5: not « the same opening »
    expect(T.ratio.guess({ name: 'M', A: 'A', B: 'B', p: 5, q: 4 })).toBe(
      'السجلّ يضع $M$ حيث $\\dfrac{MA}{MB} = \\dfrac{5}{4}$. اغرس حجرًا عند عقدة من $[AB]$.',
    );
    // the numbers are the round's (garden side, other side, plan side): 📏 as built, 15 → 13 and 12
    expect(T.fourth.guess(['15', '12', '13'])).toBe(
      'ضلع الحديقة $15$ صار $13$ على المخطّط. ارسم ضلعها الآخر $12$ بالحبل: عند أيّ عقدة؟',
    );
    expect(T.fourth.guess(['9', '7', '5'])).not.toMatch(/15|13|12/);
    expect(T.fact.between(6)).toBe('الحبل بين العقدتين $6$ و $7$');
  });

  it('a count is agreed with its noun (1, 2, 3–10, 11+)', () => {
    const { parts } = CONSTRUCT_TEXT.fact;
    expect(parts(1, 'A', 'B')).toBe('قطعة واحدة على $[AB]$');
    expect(parts(2, 'A', 'B')).toBe('قطعتان على $[AB]$');
    expect(parts(7, 'A', 'B')).toBe('7 قطع على $[AB]$');
    expect(parts(11, 'A', 'B')).toBe('11 قطعة على $[AB]$');
    expect(CONSTRUCT_TEXT.ratio.count(2)).toBe('علامتان');
    expect(CONSTRUCT_TEXT.ratio.count(9)).toBe('9 علامات');
  });
});
