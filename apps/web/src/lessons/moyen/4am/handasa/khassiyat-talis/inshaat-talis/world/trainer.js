/**
 * « تدرّب » of lesson `inshaat-talis` — the CONTENT of its trainer (PURE; design §7.4). The frame — six questions, two
 * formats that drift toward the exam, the stars — is the kit's (`gameworld/kit/trainer.js`, the screen
 * `kit/Trainer.jsx`). Here: the kinds of question of THIS lesson, the plan of each card of its mind map, and how an
 * answer is judged: `check` gives first a HINT that says what the answer gives (never the answer), then the written
 * correction.
 *
 *   game formats: a buoy of the felucca (`practice.js › waveOf`: one bare calculation), a true / false in one tap;
 *   exam formats, the asks of the bank on the platform's OWN figures (`TRAINER_FIGURES`, none the story's, none a line
 *   of the bank — trainer.test.js):
 *     🪢 `readFan`  a fan drawn: « احسب $\dfrac{AM_k}{AB}$ » then $AM_k$; `count` / `opening` true / false
 *     ⚖️ `twoLines` two graduated parallels drawn: « احسب $\dfrac{MA}{MB}$ » then $\dfrac{AM}{AB}$;
 *        `toWhole`  « $\dfrac{MA}{MB} = \dfrac{p}{q}$: احسب $\dfrac{AM}{AB}$ ثمّ $AM$ »
 *     📏 `fourth`   the bank's layout drawn: « أيّ نقطتين نصل؟ » (a choice), « احسب $x$ »;
 *        `root`     a right triangle: « احسب $BC^2$ », then $BC = a\sqrt{m}$
 *
 * THE FIGURES are GeoFigure specs drawn by the kit's trainer (`kit/trainerFigure.js`, its 12 px floor). The design asks
 * them of the kind `construct`'s `constructFigure` (agent a0), not built when this was written: they are drawn here by
 * `fanFigure`, `twoLinesFigure`, `raysFigure`, `rightFigure` — the next agent may swap them for `constructFigure`
 * (trainer.test.js asserts every one validates and fits).
 */
import { pick, shuffle } from '../../../../../../common/gameworld/kit/random';
import { createTrainer } from '../../../../../../common/gameworld/kit/trainer';
import {
  K1,
  K2,
  K3,
  equal,
  fracValue,
  ltr,
  over,
  read,
  tex,
  times,
  typedFrac,
  typedNumber,
  typedWhole,
  write,
} from './math';
import { isRight } from './run';
import { waveOf } from './practice';

// ───────────────────────────── the platform's own figures ─────────────────────────────

/**
 * THE FIGURES OF « تدرّب » — the platform's own (none is the story's; no two of a figure's numbers stand on one line of
 * the bank: trainer.test.js reads it).
 *   fans     [AB] = L cut into n equal parts (L / n whole)
 *   points   a record MA / MB = p / q on a segment AB, `where` 'in' or 'out' (AM whole)
 *   fourths  a / b = c / x, the bank's layout (x a whole number or a short decimal)
 *   roots    the legs of a right triangle, its hypotenuse a√m
 */
export const TRAINER_FIGURES = {
  fans: [
    { L: '68', n: 4 },
    { L: '85', n: 5 },
    { L: '84', n: 6 },
    { L: '63', n: 7 },
    { L: '81', n: 9 },
  ],
  points: [
    { p: 3, q: 8, AB: '55', where: 'in' },
    { p: 5, q: 7, AB: '84', where: 'in' },
    { p: 4, q: 9, AB: '52', where: 'in' },
    { p: 7, q: 6, AB: '91', where: 'in' },
    { p: 8, q: 3, AB: '77', where: 'in' },
    { p: 9, q: 4, AB: '35', where: 'out' },
    { p: 3, q: 7, AB: '44', where: 'out' },
  ],
  fourths: [
    { a: '6', b: '16', c: '21' },
    { a: '6', b: '19', c: '18' },
    { a: '13', b: '22', c: '26' },
    { a: '14', b: '16', c: '21' },
    { a: '6', b: '23', c: '18' },
  ],
  roots: [
    ['2', '6'],
    ['4', '8'],
    ['6', '9'],
    ['4', '6'],
    ['2', '8'],
  ],
};

const fr = (a, b) => `\\dfrac{${a}}{${b}}`;
/** AM / AB of a record point: p / (p + q) between A and B, p / |p − q| outside. */
const wholeOf = (r) => write(over(String(r.p), String(r.where === 'in' ? r.p + r.q : Math.abs(r.p - r.q))));
/** a√m with m free of squares, from a whole square: [a, m]. */
function rootParts(sq) {
  let a = 1;
  let m = sq;
  for (let k = 2; k * k <= m; k += 1)
    while (m % (k * k) === 0) {
      m /= k * k;
      a *= k;
    }
  return [a, m];
}

/** The fan of [AB] = L into n parts, the k-th point named (the other marks unnamed): a GeoFigure spec. */
function fanFigure(f, k) {
  const H = 10;
  // [AB] stands upright and the ray leaves A to the right (3-4-5 direction): a figure higher than wide fits beside its
  // question at the 12 px floor (`kit/trainerFigure.js › fits`)
  const points = { A: [0, 0], B: [0, H] };
  // [AB] carries no length: the question writes it, and at the middle of [AB] its label sat on M_k when k / n = 1/2
  // (« 84 » under « M3 », the trainer walk 2026-11-29)
  const segments = [{ from: 'A', to: 'B' }];
  const hidden = [];
  const step = 8 / f.n;
  for (let i = 1; i <= f.n; i += 1) {
    const P = i === f.n ? `P${f.n}` : i === k ? `P${k}` : `p${i}`;
    const prev = i === 1 ? 'A' : i - 1 === k ? `P${k}` : `p${i - 1}`;
    points[P] = [0.8 * step * i, 0.6 * step * i];
    segments.push({ from: prev, to: P, ticks: 1 });
    if (P.startsWith('p')) hidden.push(P);
    if (i < f.n) {
      const M = i === k ? `M${k}` : `m${i}`;
      points[M] = [0, (H * i) / f.n];
      if (M.startsWith('m')) hidden.push(M);
      segments.push({ from: P, to: M, dashed: i !== k, ...(i === k ? { tone: 'amber' } : {}) });
    }
  }
  segments.push({ from: `P${f.n}`, to: 'B', bold: true });
  return { points, segments, hidden, ariaLabel: 'قطعة ونصف مستقيم عليه خطوات متساوية وموازيات' };
}
/** Two parallel lines through A and B, p marks from A and q from B on `sides`: a GeoFigure spec (the joining line not drawn). */
function twoLinesFigure(r) {
  const H = 8;
  // [AB] upright, the two parallels leave A and B sideways: higher than wide (`fits`)
  const d = [0.8, 0.6];
  const u = 3.2 / Math.max(r.p, r.q);
  const sign = r.where === 'in' ? -1 : 1;
  const points = { A: [0, 0], B: [0, H] };
  const segments = [{ from: 'A', to: 'B' }];
  const hidden = [];
  const lay = (from, n, s, last) => {
    let prev = from;
    for (let i = 1; i <= n; i += 1) {
      const name = i === n ? last : `${last.toLowerCase()}${i}`;
      points[name] = [points[from][0] + s * i * u * d[0], points[from][1] + s * i * u * d[1]];
      if (i < n) hidden.push(name);
      segments.push({ from: prev, to: name, ticks: 1, tone: 'violet' });
      prev = name;
    }
  };
  lay('A', r.p, 1, 'F');
  lay('B', r.q, sign, 'E');
  return { points, segments, hidden, ariaLabel: 'موازيان من طرفي القطعة وعليهما علامات بالمدوّر' };
}
/** The bank's layout: OC = a and OD = b on [Ox), OE = c on [Oy), the rays square: a GeoFigure spec. */
function raysFigure(t) {
  // schematic (the lengths are written): [Ox) shorter than [Oy), so the figure stands higher than wide (`fits`)
  const sx = 6 / Math.max(Number(t.a), Number(t.b));
  const [a, b] = [t.a, t.b].map((x) => Number(x) * sx);
  const c = 9;
  return {
    points: { O: [0, 0], C: [a, 0], D: [b, 0], E: [0, c], x: [7, 0], y: [0, 10.5] },
    hidden: ['x', 'y'],
    segments: [
      { from: 'O', to: 'C', label: t.a },
      { from: 'O', to: 'E', label: t.c },
    ],
    rays: [
      { from: 'O', through: 'x' },
      { from: 'O', through: 'y' },
    ],
    rightAngles: [['C', 'O', 'E']],
    ariaLabel: 'نصفا مستقيم متعامدان وعليهما ثلاثة أطوال',
  };
}
/** A right triangle ABC, right-angled at A, its legs written and « ? » on BC: a GeoFigure spec. */
function rightFigure([l1, l2]) {
  return {
    // the shorter leg AB across, the longer AC upright: higher than wide (`fits`)
    points: { A: [0, 0], B: [Number(l1), 0], C: [0, Number(l2)] },
    segments: [
      { from: 'A', to: 'B', label: l1 },
      { from: 'A', to: 'C', label: l2 },
      { from: 'B', to: 'C', label: '?', tone: 'rose' },
    ],
    rightAngles: [['B', 'A', 'C']],
    ariaLabel: 'مثلّث قائم ضلعاه معلومان',
  };
}

// ───────────────────────────── the tokens of a form ─────────────────────────────
const fracBox = (n, d) => ({ frac: { n: { num: n, label: 'البسط' }, d: { num: d, label: 'المقام' } } });
const lengthBox = (name, label) => ({ num: name, label, decimal: true, w: 5 });
const UNIT = 'سم';
const UNIT_NOTE = '(وحدة الطول هي السنتيمتر)';

// ───────────────────────────── true / false ─────────────────────────────

/** The statements of each topic: [statement, truth, why, figure?]. */
const TF = {
  count(rand) {
    const n = pick(rand, [5, 6, 7, 8, 9]);
    const why = `الموصولة بالطرف هي العلامة $P_${n}$ ، ومن العلامات الأخرى $P_1$ … $P_${n - 1}$ موازٍ لكلّ واحدة`;
    return pick(rand, [
      [`لتقسيم قطعة إلى $${n}$ قطع متقايسة نعيّن $${n}$ خطوات، وعدد الموازيات $${n - 1}$`, true, why],
      [`لتقسيم قطعة إلى $${n}$ قطع متقايسة نعيّن $${n}$ خطوات، وعدد الموازيات $${n}$`, false, why],
      [`لتقسيم قطعة إلى $${n}$ قطع متقايسة نعيّن $${n - 1}$ خطوات`, false, why],
    ]);
  },
  opening(rand) {
    const f = pick(rand, TRAINER_FIGURES.fans);
    const why = `$\\dfrac{AM_1}{AB} = \\dfrac{1}{${f.n}}$ مهما كانت الفتحة`;
    return pick(rand, [
      [`$AB = ${f.L}$ قُسّمت إلى $${f.n}$ قطع متقايسة. بفتحة مدوّر أخرى تبقى النقاط على $[AB]$ في أماكنها`, true, why],
      [`$AB = ${f.L}$ قُسّمت إلى $${f.n}$ قطع متقايسة. بفتحة مدوّر أخرى تتحرّك النقاط على $[AB]$`, false, why],
    ]);
  },
  side(rand) {
    const r = pick(
      rand,
      TRAINER_FIGURES.points.filter((x) => x.where === 'in'),
    );
    const why = `بعلامات في جهتين مختلفتين يقطع المستقيم الذي يصل آخر علامتين $[AB]$ ، و $\\dfrac{AM}{AB} = ${fr(r.p, r.p + r.q)}$`;
    return pick(rand, [
      [`لنقطة $M$ من $[AB]$ حيث $\\dfrac{MA}{MB} = ${fr(r.p, r.q)}$ نضع العلامات في جهتين مختلفتين`, true, why],
      [`لنقطة $M$ من $[AB]$ حيث $\\dfrac{MA}{MB} = ${fr(r.p, r.q)}$ نضع العلامات في الجهة نفسها`, false, why],
      [`$M$ من $[AB]$ و $\\dfrac{MA}{MB} = ${fr(r.p, r.q)}$ ، إذن $\\dfrac{AM}{AB} = ${fr(r.p, r.q)}$`, false, why],
    ]);
  },
  join(rand) {
    const t = pick(rand, TRAINER_FIGURES.fourths);
    const x = write(over(times(t.b, t.c), t.a));
    const inv = write(over(times(t.a, t.c), t.b));
    const why = `$${t.a} \\times x = ${t.b} \\times ${t.c}$`;
    return pick(rand, [
      [`$\\dfrac{${t.a}}{${t.b}} = \\dfrac{${t.c}}{x}$ ، إذن $x = ${tex(x)}$`, true, why],
      [`$\\dfrac{${t.a}}{${t.b}} = \\dfrac{${t.c}}{x}$ ، إذن $x = ${tex(inv)}$`, false, why],
    ]);
  },
};
/** Two reasons that prove nothing, per topic: each states a false fact. */
const FOILS = {
  count: ['لأنّ كلّ علامة يمرّ بها موازٍ', 'لأنّ عدد الموازيات عدد القطع'],
  opening: ['لأنّ النقاط تتبع فتحة المدوّر', 'لأنّ الفتحة يجب أن تكون طول قطعة'],
  side: ['لأنّ الجهة لا تغيّر مكان النقطة', 'لأنّ نسبة جزأين هي نسبة الجزء إلى الكلّ'],
  join: ['لأنّ x هو الجداء المقلوب', 'لأنّ x مجموع الأطوال الثلاثة'],
};
const TF_HINT = {
  count: 'انظر إلى العلامة الموصولة بالطرف: هل يمرّ بها موازٍ؟',
  opening: 'احسب $\\dfrac{AM_1}{AB}$ بفتحتين مختلفتين.',
  side: 'تحقّق: أين يقطع المستقيم الذي يصل آخر علامتين المستقيمَ $(AB)$؟',
  join: 'تحقّق بالجداء المتصالب.',
};
const KEY_OF = { count: K1, opening: K1, side: K2, join: K3 };

// ───────────────────────────── the kinds of question ─────────────────────────────
const Q = {
  /** game — one sentence, three buoys (the felucca, standing still). */
  tap(rand, f, kind, params) {
    const wave = waveOf(rand, kind, params);
    return {
      format: 'game',
      kind: 'tap',
      key: wave.key,
      wave,
      options: wave.gates,
      prompt: `${wave.say} $${wave.tex}$`,
    };
  },

  /** true / false. game: one tap. exam: « صحيح أم خطأ؟ علّل » — the truth AND its reason. */
  tf(rand, format, topic) {
    const [statement, truth, why] = TF[topic](rand);
    return {
      format,
      kind: 'tf',
      key: KEY_OF[topic],
      topic,
      statement,
      truth,
      why,
      reasons:
        format === 'exam'
          ? shuffle(rand, [{ t: `لأنّ ${why}`, ok: true }, ...FOILS[topic].map((t) => ({ t, ok: false }))])
          : null,
      prompt: statement,
    };
  },

  /** 🪢 exam — a fan drawn: « احسب $\\dfrac{AM_k}{AB}$ » then $AM_k$. */
  readFan(rand) {
    const f = pick(rand, TRAINER_FIGURES.fans);
    const k = pick(
      rand,
      Array.from({ length: f.n - 2 }, (_, i) => i + 2),
    );
    return {
      format: 'exam',
      kind: 'readFan',
      key: K1,
      f,
      k,
      am: write(times(over(String(k), String(f.n)), f.L)),
      figure: fanFigure(f, k),
      prompt: `${UNIT_NOTE} في الشكل: $AB = ${f.L}$ ، على نصف المستقيم خطوات متساوية، و $(P_${k}M_${k}) \\parallel (P_${f.n}B)$. احسب $\\dfrac{AM_${k}}{AB}$ ، ثمّ $AM_${k}$.`,
      form: {
        tip: 'tipCompute',
        lines: [
          { ltr: true, tokens: [{ frac: { n: `AM${k}`, d: 'AB' } }, '=', fracBox('n', 'd')] },
          { ltr: true, tokens: [`AM${k}`, '=', lengthBox('x', `AM${k}`), UNIT] },
        ],
      },
    };
  },

  /** ⚖️ exam — two graduated parallels drawn: MA / MB, then AM / AB. */
  twoLines(rand) {
    const r = pick(rand, TRAINER_FIGURES.points);
    return {
      format: 'exam',
      kind: 'twoLines',
      key: K2,
      r,
      figure: twoLinesFigure(r),
      prompt: `في الشكل: $(AF) \\parallel (BE)$ ، والعلامات بفتحة واحدة. المستقيم $(EF)$ يقطع $(AB)$ في $M$. احسب $\\dfrac{MA}{MB}$ ، ثمّ $\\dfrac{AM}{AB}$.`,
      form: {
        tip: 'tipCompute',
        lines: [
          { ltr: true, tokens: [{ frac: { n: 'MA', d: 'MB' } }, '=', fracBox('n', 'd')] },
          { ltr: true, tokens: [{ frac: { n: 'AM', d: 'AB' } }, '=', fracBox('wn', 'wd')] },
        ],
      },
    };
  },

  /** ⚖️ exam — « $\\dfrac{MA}{MB} = \\dfrac{p}{q}$: احسب $\\dfrac{AM}{AB}$ ثمّ $AM$ ». */
  toWhole(rand) {
    const r = pick(
      rand,
      TRAINER_FIGURES.points.filter((x) => x.where === 'in'),
    );
    return {
      format: 'exam',
      kind: 'toWhole',
      key: K2,
      r,
      am: write(times(wholeOf(r), r.AB)),
      prompt: `${UNIT_NOTE} $AB = ${r.AB}$ ، و $M$ من $[AB]$ حيث $\\dfrac{MA}{MB} = ${fr(r.p, r.q)}$. احسب $\\dfrac{AM}{AB}$ ، ثمّ $AM$.`,
      form: {
        tip: 'tipCompute',
        lines: [
          { ltr: true, tokens: [{ frac: { n: 'AM', d: 'AB' } }, '=', fracBox('n', 'd')] },
          { ltr: true, tokens: ['AM', '=', lengthBox('x', 'AM'), UNIT] },
        ],
      },
    };
  },

  /** 📏 exam — the bank's layout drawn: which two points are joined, then x. */
  fourth(rand) {
    const t = pick(rand, TRAINER_FIGURES.fourths);
    return {
      format: 'exam',
      kind: 'fourth',
      key: K3,
      t,
      x: write(over(times(t.b, t.c), t.a)),
      figure: raysFigure(t),
      prompt: `${UNIT_NOTE} لإنشاء $x$ حيث $\\dfrac{${t.a}}{${t.b}} = \\dfrac{${t.c}}{x}$: على $[Ox)$ $OC = ${t.a}$ و $OD = ${t.b}$ ، وعلى $[Oy)$ $OE = ${t.c}$. أيّ نقطتين نصل؟ ثمّ احسب $x$.`,
      form: {
        tip: 'tipCompute',
        lines: [
          {
            tokens: [
              'نصل E بالنقطة',
              {
                choice: 'join',
                label: 'النقطة',
                buttons: true,
                options: [
                  { value: 'C', text: 'C' },
                  { value: 'D', text: 'D' },
                ],
              },
            ],
          },
          { ltr: true, tokens: ['x', '=', lengthBox('x', 'x'), UNIT] },
        ],
      },
    };
  },

  /** 📏 exam — a right triangle: BC², then BC = a√m. */
  root(rand) {
    const legs = pick(rand, TRAINER_FIGURES.roots);
    const sq = legs.reduce((s, l) => s + Number(l) * Number(l), 0);
    return {
      format: 'exam',
      kind: 'root',
      key: K3,
      legs,
      sq,
      parts: rootParts(sq),
      figure: rightFigure(legs),
      prompt: `${UNIT_NOTE} المثلّث $ABC$ قائم في $A$: $AB = ${legs[0]}$ و $AC = ${legs[1]}$. احسب $BC^2$ ، ثمّ اكتب $BC$ على الشكل $a\\sqrt{m}$.`,
      form: {
        tip: 'tipCompute',
        lines: [
          { ltr: true, tokens: ['BC² =', { num: 'sq', label: 'BC²', w: 3 }] },
          { ltr: true, tokens: ['BC =', { num: 'a', label: 'a', w: 2 }, '√', { num: 'm', label: 'm', w: 3 }, UNIT] },
        ],
      },
    };
  },
};

/** What a session asks, by family of card: [kind, …arguments] for the six slots (game, game, exam, game, exam, exam). */
const PLANS = {
  k1: [['tap', 'part', {}], ['tf', 'count'], ['readFan'], ['tap', 'lot', {}], ['readFan'], ['readFan']],
  k1b: [['tap', 'part', {}], ['tf', 'count'], ['readFan'], ['tap', 'lot', {}], ['tf', 'opening'], ['readFan']],
  k2: [['tap', 'inside', {}], ['tf', 'side'], ['twoLines'], ['tap', 'outside', {}], ['toWhole'], ['twoLines']],
  k2b: [['tap', 'inside', {}], ['tf', 'side'], ['toWhole'], ['tap', 'outside', {}], ['twoLines'], ['toWhole']],
  k3: [['tap', 'fourth', {}], ['tf', 'join'], ['fourth'], ['tap', 'hyp', {}], ['root'], ['fourth']],
  k3b: [['tap', 'hyp', {}], ['tf', 'join'], ['root'], ['tap', 'rootPart', {}], ['fourth'], ['root']],
  mix: [['tap', 'part', {}], ['tf', 'side'], ['readFan'], ['tap', 'fourth', {}], ['twoLines'], ['root']],
};
/** Which plan a card of the lesson's mind map trains (`knowledge.js`; design §7.4). */
export const PLAN_OF = {
  taqsim: 'k1',
  tabrir: 'k1',
  alamat: 'k1b',
  fatha: 'k1b',
  muwaziyan: 'k2',
  jihatan: 'k2',
  'juz-kull': 'k2b',
  'maqluba-nisba': 'k2b',
  rabi: 'k3',
  maqluba: 'k3',
  'ghayr-natiq': 'k3b',
  fithaghuris: 'k3b',
  khulasa: 'mix',
};

// ───────────────────────────── the right answers ─────────────────────────────

const fracOf = (x) => {
  const v = read(x);
  return [Number(v.n), Number(v.d)];
};

/** The right answer of a question — for the tests and the automated walk, never shown before the correction. */
export function solution(q) {
  switch (q.kind) {
    case 'tap':
      return q.wave.gates[q.wave.good];
    case 'tf':
      return q.reasons ? { truth: q.truth, reason: q.reasons.findIndex((r) => r.ok) } : { truth: q.truth };
    case 'readFan': {
      const [n, d] = fracOf(over(String(q.k), String(q.f.n)));
      return { n, d, x: q.am };
    }
    case 'twoLines': {
      const [n, d] = fracOf(over(String(q.r.p), String(q.r.q)));
      const [wn, wd] = fracOf(wholeOf(q.r));
      return { n, d, wn, wd };
    }
    case 'toWhole': {
      const [n, d] = fracOf(wholeOf(q.r));
      return { n, d, x: q.am };
    }
    case 'fourth':
      return { join: 'C', x: q.x };
    case 'root':
      return { sq: q.sq, a: q.parts[0], m: q.parts[1] };
    default:
      return null;
  }
}

// ───────────────────────────── judging ─────────────────────────────

/**
 * Judges an answer. Returns { ok, hint, fix }:
 *   hint — after a first wrong answer: what the answer gives, or what is still missing (never the answer);
 *   fix  — the written correction, shown after a right answer or a second wrong one.
 */
export function check(q, v) {
  const val = v ?? {};
  switch (q.kind) {
    case 'tap': {
      const right = isRight(q.wave, v);
      const fact = right ? q.wave.why.right : (q.wave.why.wrong?.[v] ?? q.wave.why.right);
      return { ok: right, hint: fact, fix: q.wave.why.right };
    }
    case 'tf': {
      const truthOk = val.truth === q.truth;
      const reasonOk = !q.reasons || q.reasons[val.reason]?.ok === true;
      return {
        ok: truthOk && reasonOk,
        hint: !truthOk ? TF_HINT[q.topic] : 'الحكم في محلّه، لكنّ هذا التعليل لا يثبته: ابحث عن الحقيقة التي تبرهن.',
        fix: `العبارة ${q.truth ? 'صحيحة' : 'ليست صحيحة'}: ${q.why}.`,
      };
    }
    case 'readFan': {
      const { f, k } = q;
      const fix = `في المثلّث $AP_${f.n}B$: $\\dfrac{AM_${k}}{AB} = \\dfrac{AP_${k}}{AP_${f.n}} = ${fr(k, f.n)}$ ، و $AM_${k} = ${fr(k, f.n)} \\times ${f.L} = ${tex(q.am)}$ ${UNIT}.`;
      const r = fracValue(val.n, val.d);
      if (r == null) return { ok: false, hint: 'املأ البسط والمقام.', fix };
      if (!equal(r, over(String(k), String(f.n))))
        return {
          ok: false,
          hint: equal(r, over(String(k), String(f.n - 1)))
            ? 'عدّ القطع على $[AB]$: الموازي الأخير يصل $P_' + f.n + '$ بـ $B$.'
            : 'عدّ الخطوات من $A$ حتّى العلامة، ثمّ الخطوات كلّها.',
          fix,
        };
      const x = typedNumber(val.x);
      if (x == null || !equal(x, q.am))
        return { ok: false, hint: `$AM_${k}$ هو $${fr(k, f.n)}$ من $AB = ${f.L}$.`, fix };
      return { ok: true, fix };
    }
    case 'twoLines': {
      const { r } = q;
      const fix = `$\\dfrac{MA}{MB} = \\dfrac{AF}{BE} = ${fr(r.p, r.q)}$ ، والعلامات في ${r.where === 'in' ? 'جهتين مختلفتين' : 'الجهة نفسها'}: $\\dfrac{AM}{AB} = ${tex(wholeOf(r))}$.`;
      const a = fracValue(val.n, val.d);
      if (a == null || !equal(a, over(String(r.p), String(r.q))))
        return {
          ok: false,
          hint:
            a != null && equal(a, over(String(r.q), String(r.p)))
              ? 'النسبة مقلوبة: علامات $A$ في البسط.'
              : 'عدّ العلامات على كلّ موازٍ: الفتحة واحدة.',
          fix,
        };
      const w = fracValue(val.wn, val.wd);
      if (w == null || !equal(w, wholeOf(r)))
        return {
          ok: false,
          hint:
            w != null && equal(w, over(String(r.p), String(r.q)))
              ? '$\\dfrac{MA}{MB}$ نسبة جزأين، و $\\dfrac{AM}{AB}$ نسبة جزء إلى الكلّ.'
              : 'انظر: هل العلامات في جهتين مختلفتين أم في الجهة نفسها؟',
          fix,
        };
      return { ok: true, fix };
    }
    case 'toWhole': {
      const { r } = q;
      const fix = `$M$ من $[AB]$: $\\dfrac{AM}{AB} = \\dfrac{${r.p}}{${r.p} + ${r.q}} = ${tex(wholeOf(r))}$ ، و $AM = ${tex(wholeOf(r))} \\times ${r.AB} = ${tex(q.am)}$ ${UNIT}.`;
      const a = fracValue(val.n, val.d);
      if (a == null || !equal(a, wholeOf(r)))
        return {
          ok: false,
          hint:
            a != null && equal(a, over(String(r.p), String(r.q)))
              ? '$\\dfrac{MA}{MB}$ نسبة جزأين: كم جزءًا في $[AB]$ كلّها؟'
              : 'القطعة كلّها مجموع الجزأين.',
          fix,
        };
      const x = typedNumber(val.x);
      if (x == null || !equal(x, q.am)) return { ok: false, hint: `$AM$ هو $\\dfrac{AM}{AB} \\times ${r.AB}$.`, fix };
      return { ok: true, fix };
    }
    case 'fourth': {
      const { t } = q;
      const fix = `نصل $E$ بـ $C$ ، والموازي من $D$ يعيّن $F$: $x = OF = \\dfrac{${t.b} \\times ${t.c}}{${t.a}} = ${tex(q.x)}$ ${UNIT}.`;
      if (val.join !== 'C')
        return {
          ok: false,
          hint:
            val.join === 'D'
              ? `انظر: $\\dfrac{OC}{OD}$ و $\\dfrac{OE}{OF}$ في ترتيبين مختلفين.`
              : 'اختر النقطة التي تُوصل بـ $E$.',
          fix,
        };
      const x = typedNumber(val.x);
      if (x == null || !equal(x, q.x))
        return { ok: false, hint: `$\\dfrac{${t.a}}{${t.b}} = \\dfrac{${t.c}}{x}$: احسب بالجداء المتصالب.`, fix };
      return { ok: true, fix };
    }
    case 'root': {
      const [l1, l2] = q.legs;
      const [a, m] = q.parts;
      const fix = `$BC^2 = ${l1} \\times ${l1} + ${l2} \\times ${l2} = ${q.sq}$ ، و $${q.sq} = ${a * a} \\times ${m}$: $BC = ${a}\\sqrt{${m}}$ ${UNIT}.`;
      const sq = typedWhole(val.sq);
      if (sq !== q.sq) {
        const sum = Number(l1) + Number(l2);
        return {
          ok: false,
          hint:
            sq === sum * sum
              ? 'هذا مربّع مجموع الضلعين، لا مجموع مربّعيهما.'
              : sq === sum
                ? 'هذا مجموع الضلعين: كلّ ضلع يُربَّع أوّلًا.'
                : 'في المثلّث القائم: $BC^2 = AB^2 + AC^2$.',
          fix,
        };
      }
      const [x, y] = [typedWhole(val.a), typedWhole(val.m)];
      if (!x || !y || x * x * y !== q.sq)
        return { ok: false, hint: `اكتب $${q.sq}$ جداء مربّع كامل في عدد: $a^2 \\times m$.`, fix };
      return { ok: true, fix };
    }
    default:
      return { ok: false, hint: '', fix: '' };
  }
}

/** A typed number as a formula, or « … ». */
const shown = (x) => (x == null ? '\\ldots' : tex(x));
const fracShown = (n, d) => (typedFrac(n, d) == null ? '\\ldots' : `\\dfrac{${typedWhole(n)}}{${typedWhole(d)}}`);

/** An answer as the student gave it, in one line, to read again later. */
export function answerLabel(q, v) {
  const val = v ?? {};
  switch (q.kind) {
    case 'tap':
      return String(v);
    case 'tf':
      return `${val.truth ? 'صحيح' : 'ليس صحيحًا'}${q.reasons && q.reasons[val.reason] ? ` — ${q.reasons[val.reason].t}` : ''}`;
    case 'readFan':
      return `$\\dfrac{AM_${q.k}}{AB} = ${fracShown(val.n, val.d)}$ ، $AM_${q.k} = ${shown(typedNumber(val.x))}$`;
    case 'twoLines':
      return `$\\dfrac{MA}{MB} = ${fracShown(val.n, val.d)}$ ، $\\dfrac{AM}{AB} = ${fracShown(val.wn, val.wd)}$`;
    case 'toWhole':
      return `$\\dfrac{AM}{AB} = ${fracShown(val.n, val.d)}$ ، $AM = ${shown(typedNumber(val.x))}$`;
    case 'fourth':
      return `${ltr(`E — ${val.join ?? '…'}`)} ، $x = ${shown(typedNumber(val.x))}$`;
    case 'root':
      return `$BC^2 = ${typedWhole(val.sq) ?? '\\ldots'}$ ، $BC = ${typedWhole(val.a) ?? '\\ldots'}\\sqrt{${typedWhole(val.m) ?? '\\ldots'}}$`;
    default:
      return '';
  }
}

/** The trainer of this lesson: its questions and how they are judged, bound to the kit's frame. */
export const trainer = createTrainer({
  kinds: Q,
  plans: PLANS,
  planOf: PLAN_OF,
  fallback: 'mix',
  check,
  solution,
  answerLabel,
});
