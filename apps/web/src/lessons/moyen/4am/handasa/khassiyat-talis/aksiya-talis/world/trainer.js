/**
 * « تدرّب » of lesson `aksiya-talis` — the CONTENT of its trainer (PURE; design §6.3). The frame — six questions, two
 * formats that drift toward the exam, the stars — is the kit's (`gameworld/kit/trainer.js`). Here: the kinds of question
 * of THIS lesson and how an answer is judged: `check` gives first a HINT that says what the answer gives (never the
 * answer), then the written correction.
 *
 *   game formats: a buoy of the felucca (`practice.js › waveOf`, its facts as hints); a true / false in one tap —
 *     🔁 « the two ratios are equal, so parallel » (true only in the same order), 🧭 « 0,58 ≈ 0,58, so parallel »;
 *   exam formats, the asks of the bank on the platform's OWN figures (`math.js › FIGURES`) and letters —
 *     `nisbatan` 🧭 the two ratios from the vertex, reduced;
 *     `tartib`   🔁 « are the points in the same order? » read on the figure (P2);
 *     `burhan`   🔁 the proof « parallel? »: the order, the two ratios, the verdict;
 *     `adam`     🧭 the proof « not parallel »: the two ratios, the two cross products, the verdict and its reason;
 *     `mawdi`    🔁 where to plant D: a length (a decimal box) AND a side (P2, the bank's l4-004 q1);
 *     `arba`     🔁 of four placements of C and D, how many give a parallel (P2, the bank's l4-003 q4).
 *
 * EVERY QUESTION ABOUT A CONFIGURATION CARRIES ITS FIGURE (`q.figure`, drawn above it by the kit's trainer): two lines
 * through the vertex, the stakes at their SIGNED places (`stakeFigure` — the world's `figureSpec` draws only nested and
 * butterfly figures, never a stake alone across the vertex), the lengths the question gives and « ? » on what it asks;
 * turned by 15° steps to the narrowest turn that fits the trainer's room (`trainerFigure(fig).fits`, trainer.test.js).
 * The order is READ on the figure: no prompt says on which side a stake stands, except `arba`'s placements.
 */
import { pick, shuffle } from '../../../../../../common/gameworld/kit/random';
import { createTrainer } from '../../../../../../common/gameworld/kit/trainer';
import { trainerFigure } from '../../../../../../common/gameworld/kit/trainerFigure';
import { layoutGeoFigure } from '../../../../../../common/components/geoFigure';
import {
  compare,
  converse,
  equal,
  FIGURES,
  K1,
  K2,
  ltr,
  over,
  partner,
  read,
  rounded,
  tex,
  times,
  typedFrac,
  typedNumber,
  typedWhole,
  write,
} from './math';
import { isRight } from './run';
import { waveOf } from './practice';

// ───────────────────────────── the letters and the figures ─────────────────────────────

/** The letters of a figure: V the vertex, A and C on line 1, B and D on line 2. */
export const NAMES = [
  { V: 'O', A: 'A', B: 'B', C: 'C', D: 'D' },
  { V: 'K', A: 'E', B: 'F', C: 'G', D: 'H' },
  { V: 'S', A: 'M', B: 'N', C: 'P', D: 'R' },
  { V: 'I', A: 'L', B: 'J', C: 'U', D: 'W' },
];
const UNIT = 'سم';
const UNIT_NOTE = '(وحدة الطول هي السنتيمتر)';
const abs = (x) => (compare(x, '0') < 0 ? write(times(x, '-1')) : write(x));
const beyond = (x) => compare(x, '0') < 0;
const num = (x) => Number(read(x).n) / Number(read(x).d);
/** The cosine of the angle at the vertex, for the DRAWING only (every figure of the lesson stands at 3/5). */
const COS = 0.6;

/**
 * THE FIGURE of a question: the two lines through V (`lines`, drawn whole, so that a side is never told by a segment's
 * end), the stakes at their signed places, the reference [AB] and the segment [CD] bold. `show`: the lengths written
 * (keys VA, VB, VC, VD), `ask`: written « ? », `hide`: points not drawn (D, when its place is the answer). Turned to the
 * narrowest turn that fits beside the question at the 12 px floor. No form of this trainer writes three fractions on a
 * line: such a form puts its figure ABOVE the question (`Trainer.jsx › besideIt`), and there the proofs' figure and lines
 * zoomed the panel to 0,8 (the trainer walk, 2026-11-29 — defects B33). GeoFigure lays a figure in 300 units on its
 * longest side: at the 12 px floor an upright figure stands 341 px tall whatever its turn.
 */
export function stakeFigure(f, names, { show = ['VA', 'VB', 'VC', 'VD'], ask = [], hide = [] } = {}) {
  const at = (turn) => {
    const t = (turn * Math.PI) / 180;
    const rot = ([x, y]) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)];
    const s = Math.sqrt(1 - COS * COS);
    const on1 = (x) => rot([num(x), 0]);
    const on2 = (x) => rot([num(x) * COS, num(x) * s]);
    const P = { [names.V]: [0, 0], [names.A]: on1(f.a), [names.C]: on1(f.c), [names.B]: on2(f.b) };
    if (!hide.includes('D')) P[names.D] = on2(f.d);
    const len = { VA: f.a, VB: f.b, VC: abs(f.c), VD: abs(f.d) };
    const seg = (key, p, q, more = {}) => ({
      from: p,
      to: q,
      ...(show.includes(key) || ask.includes(key) ? { label: ask.includes(key) ? '?' : write(len[key]) } : {}),
      ...more,
    });
    // the lengths of [VC] and [VD] stand on the side AWAY from the other stake, never inside the triangle V C D where
    // [CD] runs (the trainer walk, 2026-11-29: « 12 » under [UW], « 20 » on [WU]). GeoFigure's `labelSide` 1 is the
    // right of the segment's direction (y up): the right when the other stake is on the left.
    const awayFrom = (p, q) => (!q || p[0] * q[1] - p[1] * q[0] > 0 ? 1 : -1);
    // a WHOLE length that holds the other stake of its ray (C beyond A, or A beyond C — the two on one side of V) is
    // written with its NAME, one label further out: at its middle « 56 » stood beside [WJ], a part (gate B of lesson 2,
    // 2026-11-29: he read WJ = 56)
    const outer = { VA: 'c', VC: 'a', VB: 'd', VD: 'b' };
    const own = { VA: 'a', VC: 'c', VB: 'b', VD: 'd' };
    const whole = (key, p, q) => {
      const [x, y] = [num(f[own[key]]), num(f[outer[key]])];
      return x > 0 && y > 0 && x > y && (show.includes(key) || ask.includes(key))
        ? {
            label: `${p}${q} = ${ask.includes(key) ? '?' : write(len[key])}`,
            // outside the angle the two lines make: away from the other line's stake
            labelSide: awayFrom(P[q], P[key === 'VA' || key === 'VC' ? names.B : names.A]),
            labelGap: 30,
          }
        : {};
    };
    const segments = [
      seg('VA', names.V, names.A, { tone: 'indigo', labelSide: -1, ...whole('VA', names.V, names.A) }),
      seg('VC', names.V, names.C, {
        tone: 'indigo',
        labelSide: awayFrom(P[names.C], P[names.D]),
        ...whole('VC', names.V, names.C),
      }),
      seg('VB', names.V, names.B, { tone: 'indigo', labelSide: -1, ...whole('VB', names.V, names.B) }),
      ...(hide.includes('D')
        ? []
        : [
            seg('VD', names.V, names.D, {
              tone: 'indigo',
              labelSide: awayFrom(P[names.D], P[names.C]),
              ...whole('VD', names.V, names.D),
            }),
          ]),
      { from: names.A, to: names.B, tone: 'rose', bold: true },
      ...(hide.includes('D') ? [] : [{ from: names.C, to: names.D, tone: 'rose', bold: true }]),
    ];
    const spec = {
      points: P,
      lines: [{ through: [names.V, names.A] }, { through: [names.V, names.B] }],
      segments,
      ariaLabel: `مستقيمان يتقاطعان في ${names.V}`,
      maxWidth: 360,
    };
    return { spec, t: trainerFigure(spec) };
  };
  const turns = Array.from({ length: 24 }, (_, i) => at(i * 15)).filter((x) => x.t.fits);
  const { spec } = turns.sort((a, b) => a.t.width - b.t.width || a.t.height - b.t.height)[0] ?? at(0);
  return { ...spec, labels: nameSides(spec) };
}

const COMPASS = {
  n: [0, -1],
  ne: [0.71, -0.71],
  e: [1, 0],
  se: [0.71, 0.71],
  s: [0, 1],
  sw: [-0.71, 0.71],
  w: [-1, 0],
  nw: [-0.71, -0.71],
};
/** The distance from q to the segment [a, b]. */
const toSegment = (q, a, b) => {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const k = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(q[0] - a[0] - k * dx, q[1] - a[1] - k * dy);
};
/**
 * WHERE EACH NAME STANDS (the trainer walk, 2026-11-29: a stake near the vertex wrote its name on its own length, « C »
 * on « 12 », « D » on « 49 »): GeoFigure puts a name away from the figure's centre; here each name takes, of the eight
 * sides of its point, the one farthest from every length, every other name, every point and every line — in GeoFigure's
 * own layout (`layoutGeoFigure`: a name 15 units from its point, a length beside its segment's middle).
 */
export function nameSides(spec) {
  const L = layoutGeoFigure(spec);
  const lengths = spec.segments
    .filter((g) => g.label != null)
    .map((g) => {
      const [x, y] = L.segmentLabel(g.from, g.to, g.labelSide, g.label, g.labelGap);
      return { at: [x, y - 4.5], half: [(String(g.label).length * 7.4) / 2 + 2, 9] };
    });
  const strokes = [
    ...spec.segments.map((g) => [L.P[g.from], L.P[g.to]]),
    ...(spec.lines ?? []).map((l) => L.lineEnds(l)),
  ];
  const placed = [];
  const labels = {};
  // the vertex first (every line runs through it), then the stakes, which crowd it
  for (const name of Object.keys(spec.points)) {
    const p = L.P[name];
    let best = null;
    for (const [dir, [ux, uy]] of Object.entries(COMPASS)) {
      const at = [p[0] + ux * 15, p[1] + uy * 15 + 1];
      const box = [6, 8];
      let gap = Infinity;
      for (const b of [...lengths, ...placed])
        gap = Math.min(
          gap,
          Math.max(Math.abs(at[0] - b.at[0]) - b.half[0] - box[0], Math.abs(at[1] - b.at[1]) - b.half[1] - box[1]),
        );
      for (const q of Object.values(L.P)) if (q !== p) gap = Math.min(gap, Math.hypot(at[0] - q[0], at[1] - q[1]) - 10);
      for (const [a, b] of strokes) gap = Math.min(gap, toSegment(at, a, b) - 7);
      if (!best || gap > best.gap + 0.5) best = { dir, at, gap };
    }
    labels[name] = best.dir;
    placed.push({ at: best.at, half: [6, 8] });
  }
  return labels;
}

/** A figure of the trainer and its letters, from a family of `FIGURES` (or several). */
function draw(rand, ...families) {
  const f = pick(
    rand,
    families.flatMap((k) => FIGURES[k]),
  );
  return { f, names: pick(rand, NAMES) };
}
/** « في الشكل: المستقيمان (AC) و (BD) يتقاطعان في O. » — the figure shows the rest. */
const describe = (n) => `في الشكل: المستقيمان $(${n.A}${n.C})$ و $(${n.B}${n.D})$ يتقاطعان في $${n.V}$.`;
const lengths = (n, f, keys = ['VA', 'VC', 'VB', 'VD']) => {
  const len = { VA: f.a, VB: f.b, VC: abs(f.c), VD: abs(f.d) };
  const name = { VA: n.V + n.A, VB: n.V + n.B, VC: n.V + n.C, VD: n.V + n.D };
  return keys.map((k) => `$${name[k]} = ${tex(len[k])}$`).join(' و ');
};
const ratioTex = (n, top, bottom) => `\\dfrac{${n.V}${n[top]}}{${n.V}${n[bottom]}}`;
/** The verdict of a figure (the law: `math.js › converse`). */
const verdict = (f) => converse({ a: f.a, b: f.b, x: f.c, y: f.d });

// ───────────────────────────── the tokens of a form ─────────────────────────────
const fracBox = (n, d) => ({ frac: { n: { num: n, label: 'البسط' }, d: { num: d, label: 'المقام' } } });
const printed = (n, d) => ({ frac: { n, d } });
const choice = (name, label, options) => ({
  choice: name,
  label,
  buttons: true,
  options: options.map(([value, text]) => ({ value, text })),
});
const ORDER = [
  ['same', 'بالترتيب نفسه'],
  ['other', 'ليست بالترتيب نفسه'],
];
const VERDICT = [
  ['parallel', 'يوازي'],
  ['apart', 'لا يوازي'],
];
// ONE row beside the figure (the trainer walk, 2026-11-29: three reasons stood on two or three rows and zoomed the
// panel under 12 px): the products are written on the line above them (« الجداءين » is enough), and the foil kept is
// the error this key fights — the rounded values; « حسب الخاصية العكسية » stays a foil of the forge's last step
const REASONS = [
  ['cross', 'الجداءين مختلفان'],
  ['rounded', 'القيم المدوّرة متساوية'],
];
const SIDES = (n) => [
  ['near', `من جهة ${n.B}`],
  ['far', `من الجهة الأخرى لـ ${n.V}`],
];

// ───────────────────────────── true / false ─────────────────────────────

/** The fewest decimals (1 or 2) at which the two ratios of an `apart` figure round alike — the trap's own. */
const alikeAt = (f) =>
  [2, 1].find((p) => equal(rounded(over(abs(f.c), f.a), p), rounded(over(abs(f.d), f.b), p))) ?? null;

/** [statement, truth, why, figure] — `why` opens on a formula (the reason reads « لأنّ » + why). */
const TF = {
  [K1]: (rand) => {
    const { f, names: n } = draw(rand, 'parallel', 'order');
    const head = `${describe(n)} ${lengths(n, f)}.`;
    const v = verdict(f);
    const eq = `$\\dfrac{${tex(abs(f.c))}}{${f.a}} = \\dfrac{${tex(abs(f.d))}}{${f.b}}$`;
    return [
      `${head} $${ratioTex(n, 'C', 'A')} = ${ratioTex(n, 'D', 'B')}$ ، إذن $(${n.A}${n.B}) \\parallel (${n.C}${n.D})$`,
      v.parallel,
      v.parallel ? `${eq} والنقط بالترتيب نفسه` : `${eq} لكنّ النقط ليست بالترتيب نفسه`,
      stakeFigure(f, n),
    ];
  },
  [K2]: (rand) => {
    const { f, names: n } = draw(rand, 'apart');
    const head = `${describe(n)} ${lengths(n, f)}.`;
    const p = alikeAt(f);
    const [r1, r2] = [rounded(over(abs(f.c), f.a), p), rounded(over(abs(f.d), f.b), p)];
    const [cb, da] = [write(times(abs(f.c), f.b)), write(times(abs(f.d), f.a))];
    const cross = `$${tex(abs(f.c))} \\times ${f.b} = ${cb} \\neq ${da} = ${tex(abs(f.d))} \\times ${f.a}$`;
    return pick(rand, [
      [
        `${head} $${ratioTex(n, 'C', 'A')} \\approx ${tex(r1)}$ و $${ratioTex(n, 'D', 'B')} \\approx ${tex(r2)}$ ، إذن $(${n.A}${n.B}) \\parallel (${n.C}${n.D})$`,
        false,
        cross,
        stakeFigure(f, n),
      ],
      [`${head} $(${n.A}${n.B})$ و $(${n.C}${n.D})$ غير متوازيين`, true, cross, stakeFigure(f, n)],
    ]);
  },
};
const FOILS = {
  [K1]: ['لأنّ النسبتين متساويتان أينما كانت النقط', 'لأنّ القطعة الثانية أقصر من الأولى'],
  [K2]: ['لأنّ القيمتين المدوّرتين متساويتان', 'لأنّ القطعة الثانية أطول من الأولى'],
};
const TF_HINT = {
  [K1]: 'تحقّق: النسبتان من نقطة التقاطع، ثمّ الترتيب على الشكل.',
  [K2]: 'تحقّق بالجداءين المتصالبين، لا بالقيم المدوّرة.',
};

// ───────────────────────────── the kinds of question ─────────────────────────────
const Q = {
  /** game — one sentence, three buoys (the felucca, standing still). */
  tap(rand, _format, kind, params) {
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
  tf(rand, format, key) {
    const [statement, truth, why, figure] = TF[key](rand);
    return {
      format,
      kind: 'tf',
      key,
      statement,
      truth,
      why,
      figure,
      reasons:
        format === 'exam'
          ? shuffle(rand, [{ t: `لأنّ ${why}`, ok: true }, ...FOILS[key].map((t) => ({ t, ok: false }))])
          : null,
      prompt: statement,
    };
  },

  /** 🧭 exam — the two ratios from the vertex, each in its simplest form. */
  nisbatan(rand) {
    const { f, names: n } = draw(rand, 'parallel', 'order', 'apart');
    return {
      format: 'exam',
      kind: 'nisbatan',
      key: K2,
      f,
      names: n,
      figure: stakeFigure(f, n),
      prompt: `${describe(n)} ${UNIT_NOTE} ${lengths(n, f)}. احسب النسبتين $${ratioTex(n, 'C', 'A')}$ و $${ratioTex(n, 'D', 'B')}$ ، كلًّا في أبسط شكل.`,
      form: {
        tip: 'tipCompute',
        lines: [
          { ltr: true, tokens: [printed(n.V + n.C, n.V + n.A), '=', fracBox('n1', 'd1')] },
          { ltr: true, tokens: [printed(n.V + n.D, n.V + n.B), '=', fracBox('n2', 'd2')] },
        ],
      },
    };
  },

  /** 🔁 exam (P2) — « are the points in the same order? », read on the figure. */
  tartib(rand) {
    const { f, names: n } = draw(rand, 'parallel', 'order', 'apart');
    return {
      format: 'exam',
      kind: 'tartib',
      key: K1,
      f,
      names: n,
      figure: stakeFigure(f, n),
      prompt: `${describe(n)} هل النقط $${n.V}$ ، $${n.A}$ ، $${n.C}$ والنقط $${n.V}$ ، $${n.B}$ ، $${n.D}$ بالترتيب نفسه؟`,
      form: { tip: 'tipWrite', lines: [{ tokens: ['النقط', choice('order', 'الترتيب', ORDER)] }] },
    };
  },

  /** 🔁 exam — the proof: the order, the two ratios (any equal writing), the verdict. */
  burhan(rand) {
    const { f, names: n } = draw(rand, 'parallel', 'order');
    return {
      format: 'exam',
      kind: 'burhan',
      key: K1,
      f,
      names: n,
      figure: stakeFigure(f, n),
      // its four lengths are written on the figure beside it, as in « عدم التوازي » (the trainer walk, 2026-11-29)
      prompt: `${describe(n)} هل $(${n.A}${n.B}) \\parallel (${n.C}${n.D})$؟ اكتب البرهان.`,
      form: {
        tip: 'tipWrite',
        lines: [
          {
            tokens: [
              `النقط ${ltr(`${n.V}, ${n.A}, ${n.C}`)} و ${ltr(`${n.V}, ${n.B}, ${n.D}`)}`,
              choice('order', 'الترتيب', ORDER),
            ],
          },
          // one ratio a line: a line of four fractions puts the figure ABOVE the proof (Trainer.jsx › besideIt), and
          // there figure and proof zoomed the panel to 0,8 (the trainer walk, 2026-11-29); beside, they fit
          { ltr: true, tokens: [printed(n.V + n.C, n.V + n.A), '=', fracBox('n1', 'd1')] },
          { ltr: true, tokens: [printed(n.V + n.D, n.V + n.B), '=', fracBox('n2', 'd2')] },
          { tokens: [`إذن ${ltr(`(${n.A}${n.B})`)}`, choice('verdict', 'الحكم', VERDICT), ltr(`(${n.C}${n.D})`)] },
        ],
      },
    };
  },

  /** 🧭 exam — the proof « not parallel »: the two ratios, the two cross products, the verdict and its reason. */
  adam(rand) {
    const { f, names: n } = draw(rand, 'apart');
    const [c, d] = [abs(f.c), abs(f.d)];
    return {
      format: 'exam',
      kind: 'adam',
      key: K2,
      f,
      names: n,
      figure: stakeFigure(f, n),
      // ONE line: the figure beside it draws the two lines through the vertex and writes the four lengths. Its proof has
      // five lines; with the sentence of the lines and the lengths, then with the sentence alone, its hint zoomed the
      // panel under 12 px (the trainer walk, 2026-11-29: 11,9 then 11,8 px)
      prompt: `في الشكل: هل $(${n.A}${n.B})$ و $(${n.C}${n.D})$ متوازيان؟ علّل.`,
      form: {
        tip: 'tipWrite',
        lines: [
          // one ratio a line: a line of four fractions puts the figure ABOVE the proof (Trainer.jsx › besideIt), and
          // there figure and proof zoomed the panel to 0,8 (the trainer walk, 2026-11-29); beside, they fit
          { ltr: true, tokens: [printed(n.V + n.C, n.V + n.A), '=', fracBox('n1', 'd1')] },
          { ltr: true, tokens: [printed(n.V + n.D, n.V + n.B), '=', fracBox('n2', 'd2')] },
          {
            ltr: true,
            tokens: [
              `${c} × ${f.b} =`,
              { num: 'p1', label: 'الجداء الأوّل', w: 4 },
              ' ',
              `${d} × ${f.a} =`,
              { num: 'p2', label: 'الجداء الثاني', w: 4 },
            ],
          },
          // the verdict, then its reason on a line of its own (one thing a line, play.md §3; « لأنّ » ends the verdict's
          // line: alone before the reasons it took a row of its own — the trainer walk, 2026-11-29)
          {
            tokens: [
              `إذن ${ltr(`(${n.A}${n.B})`)}`,
              choice('verdict', 'الحكم', VERDICT),
              `${ltr(`(${n.C}${n.D})`)} لأنّ`,
            ],
          },
          { tokens: [choice('reason', 'السبب', REASONS)] },
        ],
      },
    };
  },

  /** 🔁 exam (P2) — where to plant D on (VB) so that (CD) ∥ (AB): a length AND a side. D is not drawn. */
  mawdi(rand) {
    const { f, names: n } = draw(rand, 'parallel', 'plant');
    return {
      format: 'exam',
      kind: 'mawdi',
      key: K1,
      f,
      names: n,
      figure: stakeFigure(f, n, { show: ['VA', 'VB', 'VC'], hide: ['D'] }),
      prompt: `${describe(n)} ${UNIT_NOTE} ${lengths(n, f, ['VA', 'VC', 'VB'])}. أين نغرس الوتد $${n.D}$ على $(${n.V}${n.B})$ ليكون $(${n.C}${n.D}) \\parallel (${n.A}${n.B})$؟`,
      form: {
        tip: 'tipCompute',
        lines: [
          { ltr: true, tokens: [n.V + n.D, '=', { num: 'x', label: n.V + n.D, decimal: true, w: 5 }, UNIT] },
          { tokens: [`الوتد ${ltr(n.D)}`, choice('side', 'الجهة', SIDES(n))] },
        ],
      },
    };
  },

  /** 🔁 exam (P2) — four placements of C and D: how many give a parallel? */
  arba(rand) {
    const { f, names: n } = draw(rand, 'parallel');
    const [c, d] = [abs(f.c), abs(f.d)];
    const off = write(times(d, '2'));
    const all = [
      [c, d, false, false],
      [c, d, true, true],
      [c, d, false, true],
      [c, d, true, false],
      [c, off, false, false],
      [c, off, true, true],
    ];
    const four = shuffle(rand, all).slice(0, 4);
    const placements = four.map(([x, y, bx, by]) => ({
      c: bx ? write(times(x, '-1')) : x,
      d: by ? write(times(y, '-1')) : y,
    }));
    const where = (b, P) => (b ? `من الجهة الأخرى لـ $${n.V}$` : `من جهة $${P}$`);
    const said = placements
      .map(
        (p, i) =>
          `(${i + 1}) $${n.V}${n.C} = ${tex(abs(p.c))}$ ${where(beyond(p.c), n.A)}، $${n.V}${n.D} = ${tex(abs(p.d))}$ ${where(beyond(p.d), n.B)}`,
      )
      .join('؛ ');
    return {
      format: 'exam',
      kind: 'arba',
      key: K1,
      f,
      names: n,
      placements,
      figure: stakeFigure(f, n, { show: ['VA', 'VB'], hide: ['D'] }),
      prompt: `${describe(n)} $${n.V}${n.A} = ${f.a}$ و $${n.V}${n.B} = ${f.b}$. ${said}. كم وضعًا منها يكون فيه $(${n.C}${n.D}) \\parallel (${n.A}${n.B})$؟`,
      form: { tip: 'tipCompute', lines: [{ tokens: ['عدد الأوضاع:', { num: 'count', label: 'العدد', w: 1 }] }] },
    };
  },
};

/** What a session asks, by family of card: [kind, …arguments] for the six slots (game, game, exam, game, exam, exam). */
const PLANS = {
  k1: [['tap', 'stake', {}], ['tf', K1], ['burhan'], ['tap', 'reduce', {}], ['mawdi'], ['tartib']],
  k1b: [['tap', 'reduce', {}], ['tf', K1], ['tartib'], ['tap', 'stake', {}], ['arba'], ['burhan']],
  k2: [['tap', 'product', {}], ['tf', K2], ['nisbatan'], ['tap', 'expand', {}], ['adam'], ['adam']],
  mix: [['tap', 'stake', {}], ['tf', K2], ['burhan'], ['tap', 'product', {}], ['adam'], ['mawdi']],
};
/** Which plan a card of the lesson's mind map trains (`knowledge.js`). */
export const PLAN_OF = {
  aksiya: 'k1',
  tartib: 'k1b',
  'min-ar-ras': 'k1',
  mawdi: 'k1',
  thalitha: 'k1b',
  madbuta: 'k2',
  taqrib: 'k2',
  adam: 'k2',
  khulasa: 'mix',
};

// ───────────────────────────── the right answers ─────────────────────────────

const fracOf = (x) => {
  const v = read(x);
  return [Number(v.n), Number(v.d)];
};
/** The right answer of a question — for the tests and the automated walk, never shown before the correction. */
export function solution(q) {
  const f = q.f;
  switch (q.kind) {
    case 'tap':
      return q.wave.gates[q.wave.good];
    case 'tf':
      return q.reasons ? { truth: q.truth, reason: q.reasons.findIndex((r) => r.ok) } : { truth: q.truth };
    case 'nisbatan':
    case 'burhan':
    case 'adam': {
      const [n1, d1] = fracOf(over(abs(f.c), f.a));
      const [n2, d2] = fracOf(over(abs(f.d), f.b));
      const v = verdict(f);
      const base = { n1, d1, n2, d2 };
      if (q.kind === 'nisbatan') return base;
      if (q.kind === 'burhan')
        return { ...base, order: v.sameOrder ? 'same' : 'other', verdict: v.parallel ? 'parallel' : 'apart' };
      return {
        ...base,
        p1: write(times(abs(f.c), f.b)),
        p2: write(times(abs(f.d), f.a)),
        verdict: 'apart',
        reason: 'cross',
      };
    }
    case 'tartib':
      return { order: verdict(f).sameOrder ? 'same' : 'other' };
    case 'mawdi':
      return { x: abs(partner({ a: f.a, b: f.b, x: f.c })), side: beyond(f.c) ? 'far' : 'near' };
    case 'arba':
      return {
        count: String(q.placements.filter((p) => converse({ a: f.a, b: f.b, x: p.c, y: p.d }).parallel).length),
      };
    default:
      return null;
  }
}

// ───────────────────────────── judging ─────────────────────────────

/** A ratio typed: right (`reduced`: in its simplest form too), or the hint of what it gives. */
function ratioHint(q, k, v, reduced) {
  const n = q.names;
  const [top, bottom] = k === 1 ? ['C', 'A'] : ['D', 'B'];
  const [len, of] = k === 1 ? [abs(q.f.c), q.f.a] : [abs(q.f.d), q.f.b];
  const typed = typedFrac(v[`n${k}`], v[`d${k}`]);
  if (typed == null) return 'املأ البسط والمقام.';
  if (!equal(typed, over(len, of))) {
    if (equal(typed, over(of, len)))
      return `النسبة مقلوبة: $${n.V}${n[top]}$ في البسط، و $${n.V}${n[bottom]}$ في المقام.`;
    return `النسبة طول من $${n.V}$ على طول من $${n.V}$ على المستقيم نفسه: $${n.V}${n[top]} = ${tex(len)}$ و $${n.V}${n[bottom]} = ${tex(of)}$.`;
  }
  if (reduced && typedWhole(v[`n${k}`]) !== Number(read(typed).n))
    return `$\\dfrac{${v[`n${k}`]}}{${v[`d${k}`]}}$ يُختزل: اقسم البسط والمقام على قاسمهما المشترك.`;
  return null;
}
const sameText = (a, b) => typedNumber(a) != null && equal(typedNumber(a), b);

/**
 * Judges an answer. Returns { ok, hint, fix }:
 *   hint — after a first wrong answer: what the answer gives, or what is still missing (never the answer);
 *   fix  — the written correction, shown after a right answer or a second wrong one.
 */
export function check(q, v) {
  const val = v ?? {};
  const f = q.f;
  const n = q.names;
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
        hint: !truthOk ? TF_HINT[q.key] : 'الحكم في محلّه، لكنّ هذا التعليل لا يثبته: ابحث عن المساواة التي تبرهن.',
        fix: `العبارة ${q.truth ? 'صحيحة' : 'ليست صحيحة'}: ${q.why}.`,
      };
    }
    case 'nisbatan':
    case 'burhan':
    case 'adam': {
      const s = solution(q);
      const vd = verdict(f);
      const r = `$${ratioTex(n, 'C', 'A')} = ${tex(over(abs(f.c), f.a))}$ و $${ratioTex(n, 'D', 'B')} = ${tex(over(abs(f.d), f.b))}$`;
      // « not parallel »: the two products in ONE formula (its correction stays one line of the panel)
      const unequal = `$${tex(abs(f.c))} \\times ${f.b} = ${write(times(abs(f.c), f.b))} \\neq ${write(times(abs(f.d), f.a))} = ${tex(abs(f.d))} \\times ${f.a}$`;
      const fix =
        q.kind === 'nisbatan'
          ? `${r}.`
          : q.kind === 'burhan'
            ? `النقط ${vd.sameOrder ? '' : 'ليست '}بالترتيب نفسه، و ${r}: ${vd.parallel ? `إذن $(${n.A}${n.B}) \\parallel (${n.C}${n.D})$ حسب الخاصية العكسية لخاصية طالس` : `إذن $(${n.A}${n.B})$ لا يوازي $(${n.C}${n.D})$`}.`
            : `${unequal}: إذن $(${n.A}${n.B})$ لا يوازي $(${n.C}${n.D})$.`;
      if (q.kind === 'burhan' && val.order !== s.order)
        return {
          ok: false,
          hint: `على الشكل: أين $${n.C}$ بالنسبة إلى $${n.V}$ و $${n.A}$؟ وأين $${n.D}$ بالنسبة إلى $${n.V}$ و $${n.B}$؟`,
          fix,
        };
      for (const k of [1, 2]) {
        const h = ratioHint(q, k, val, q.kind === 'nisbatan');
        if (h) return { ok: false, hint: h, fix };
      }
      if (q.kind === 'nisbatan') return { ok: true, fix };
      if (q.kind === 'adam')
        for (const [box, a, b] of [
          ['p1', abs(f.c), f.b],
          ['p2', abs(f.d), f.a],
        ])
          if (!sameText(val[box], times(a, b)))
            return { ok: false, hint: `احسب الجداء $${tex(a)} \\times ${tex(b)}$.`, fix };
      if (val.verdict !== s.verdict)
        return {
          ok: false,
          hint:
            q.kind === 'burhan' && !vd.sameOrder
              ? 'النسبتان متساويتان؛ والنقط، هل هي بالترتيب نفسه؟'
              : q.kind === 'burhan'
                ? 'قارن النسبتين: هل هما متساويتان؟'
                : 'قارن الجداءين: هل هما متساويان؟',
          fix,
        };
      if (q.kind === 'adam' && val.reason !== 'cross')
        return {
          ok: false,
          hint:
            val.reason === 'rounded'
              ? // shortened to one line (the trainer walk, 2026-11-29: on two lines it zoomed the panel to 11,8 px)
                'المدوّرتان قد تتساويان والنسبتان مختلفتان: الجداءان يحكمان.'
              : 'الخاصية العكسية تحتاج نسبتين متساويتين؛ هنا لا تتساويان.',
          fix,
        };
      return { ok: true, fix };
    }
    case 'tartib': {
      const s = solution(q);
      const fix = `النقط ${s.order === 'same' ? '' : 'ليست '}بالترتيب نفسه: $${n.C}$ ${beyond(f.c) ? `من الجهة الأخرى لـ $${n.V}$` : `من جهة $${n.A}$`}، و $${n.D}$ ${beyond(f.d) ? `من الجهة الأخرى لـ $${n.V}$` : `من جهة $${n.B}$`}.`;
      if (val.order === s.order) return { ok: true, fix };
      return {
        ok: false,
        hint: `على الشكل: هل $${n.C}$ و $${n.D}$ كلاهما من جهة $${n.V}$ نفسها بالنسبة إلى $${n.A}$ و $${n.B}$؟`,
        fix,
      };
    }
    case 'mawdi': {
      const s = solution(q);
      const fix = `$${n.V}${n.D} = \\dfrac{${n.V}${n.C} \\times ${n.V}${n.B}}{${n.V}${n.A}} = \\dfrac{${tex(abs(f.c))} \\times ${f.b}}{${f.a}} = ${tex(s.x)}$ ${UNIT}، و $${n.D}$ ${s.side === 'near' ? `من جهة $${n.B}$` : `من الجهة الأخرى لـ $${n.V}$`} لأنّ $${n.C}$ ${s.side === 'near' ? `من جهة $${n.A}$` : `من الجهة الأخرى لـ $${n.V}$`}.`;
      const x = typedNumber(val.x);
      if (x == null || !equal(x, s.x)) {
        const inverted = over(times(f.a, f.b), abs(f.c));
        return {
          ok: false,
          hint:
            x == null
              ? `اكتب الطول $${n.V}${n.D}$ عددًا، بفاصلة إن لزم.`
              : equal(x, inverted)
                ? `النسبة مقلوبة: $${ratioTex(n, 'D', 'B')}$ تساوي $${ratioTex(n, 'C', 'A')}$.`
                : `$${ratioTex(n, 'D', 'B')} = ${ratioTex(n, 'C', 'A')}$: احسب بالجداء المتصالب.`,
          fix,
        };
      }
      if (val.side !== s.side) return { ok: false, hint: `الطول في محلّه. والجهة؟ اقرأ على الشكل أين $${n.C}$.`, fix };
      return { ok: true, fix };
    }
    case 'arba': {
      const s = solution(q);
      const fix = `يكون $(${n.C}${n.D}) \\parallel (${n.A}${n.B})$ في ${s.count === '1' ? 'وضع واحد' : s.count === '2' ? 'وضعين' : s.count === '0' ? 'لا وضع' : `${s.count} أوضاع`}: النسبتان متساويتان والنقط بالترتيب نفسه.`;
      if (String(typedWhole(val.count)) === s.count) return { ok: true, fix };
      return {
        ok: false,
        hint: `في كلّ وضع: هل النسبتان متساويتان؟ وهل $${n.C}$ و $${n.D}$ بالترتيب نفسه؟`,
        fix,
      };
    }
    default:
      return { ok: false, hint: '', fix: '' };
  }
}

/** An answer as the student gave it, in one line, to read again later. */
export function answerLabel(q, v) {
  const val = v ?? {};
  const fr = (a, b) => (typedFrac(a, b) == null ? '\\ldots' : `\\dfrac{${typedWhole(a)}}{${typedWhole(b)}}`);
  const word = (list, id) => list.find(([k]) => k === id)?.[1] ?? '…';
  switch (q.kind) {
    case 'tap':
      return String(v);
    case 'tf':
      return `${val.truth ? 'صحيح' : 'ليس صحيحًا'}${q.reasons && q.reasons[val.reason] ? ` — ${q.reasons[val.reason].t}` : ''}`;
    case 'nisbatan':
      return `$${fr(val.n1, val.d1)}$ ، $${fr(val.n2, val.d2)}$`;
    case 'tartib':
      return word(ORDER, val.order);
    case 'burhan':
      return `${word(ORDER, val.order)} ، $${fr(val.n1, val.d1)}$ ، $${fr(val.n2, val.d2)}$ ، ${word(VERDICT, val.verdict)}`;
    case 'adam':
      return `$${fr(val.n1, val.d1)}$ ، $${fr(val.n2, val.d2)}$ ، ${typedWhole(val.p1) ?? '…'} ، ${typedWhole(val.p2) ?? '…'} ، ${word(VERDICT, val.verdict)}`;
    case 'mawdi':
      return `$${q.names.V}${q.names.D} = ${typedNumber(val.x) == null ? '\\ldots' : tex(typedNumber(val.x))}$ ، ${word(SIDES(q.names), val.side)}`;
    case 'arba':
      return String(typedWhole(val.count) ?? '…');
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
