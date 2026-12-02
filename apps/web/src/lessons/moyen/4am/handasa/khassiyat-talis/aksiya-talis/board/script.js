/**
 * « الدرس على السبّورة » of `aksiya-talis` — the STEPS the class goes through together (CLASS_SESSION.md §5ter).
 * The kinds of step and what the board does with each: `features/classSession/lessonScripts.js`.
 * Reached only through the lesson's pack (`lesson.pack.js › board.script`).
 *
 * The hour is on figures of the class's own, never the student's Nile (design UNIT9_L2 §7.1): a market tent and its
 * cross bar, two irrigation pipes crossing at a valve. Each key is PROVED on its figure before its tablet names it (the
 * student's own wording, `world/tablets.js`):
 *   🔁  the tent's bar: two equal ratios from the apex AND the two ends between the apex and the ground — parallel; the
 *       same lengths with one end above the apex — not parallel;
 *   🧭  the pipes: two ratios that round alike (1,4 and 1,4) are not equal — the products decide, and different products
 *       mean the two cross pipes are not parallel.
 *
 * Each question is an `ask` that CARRIES its figure (`figure`, the data of a bank sheet's `statement.figure`), drawn by
 * the practice space's own StatementFigure; its cards are verdicts in words (`words`) or products (numbers), a card
 * agreeing when it is the `answer` (`lessonScripts.js › askProof`: a station with a figure draws no bridge).
 *
 * The numbers are the board's own — none of the student's world, none of the exercise bank, none of another lesson's
 * story (scripts/lesson-bank-numbers.mjs) — and `board.test.js` computes all of them. ONE NUMBER A LINE: a line of this
 * file never holds two of the hour's numbers. Nothing before a naming says its key's name (tested). A `cue` is at most
 * 70 characters.
 */
import { minus, over, read, tex, times, write, compare } from '../../../../../../common/gameworld/kit/exact';

/** The keys of the lesson, in the order of the story — 🔁 🧭. `world/journey.js › KEYS` must be this list (tested). */
export const KEYS = ['al-aksiya', 'muqarana-madbuta'];
const [K1, K2] = KEYS;

/** The board's numbers, ONE a line; every other number of a station is computed from them below. */
export const BOARD = {
  /** 🔁 a market tent: apex S, poles [SA] and [SB] down to the ground (AB), a cross bar [MN] */
  tent: {
    SA: '60',
    SM: '25',
    SB: '84',
    SN: '35',
  },
  /** 🧭 two straight pipes crossing at the valve O, two cross pipes [AB] and [CD] */
  pipes: {
    OA: '30',
    OC: '43',
    OB: '37',
    OD: '53',
  },
};
const { tent: T, pipes: P } = BOARD;

/** « $\dfrac{p}{q}$ » of two numbers as they are, and of a fraction reduced. */
const F = (p, q) => `\\dfrac{${tex(p)}}{${tex(q)}}`;
const frac = (x) => {
  const r = read(x);
  return r.d === 1n ? `${r.n}` : F(String(r.n), String(r.d));
};
const n = (x) => Number(write(x));

// ── the verdict cards: words, never a plank's « لوح / يثبت / ينهار » (defects.md A10) ──
export const BAR = { yes: 'يوازي الأرض', no: 'لا يوازي الأرض' };
export const PIPE = { yes: 'متوازيان', no: 'غير متوازيين' };
/** The words of a verdict card, and of a product card. */
const VERDICT = { card: 'الجواب', held: 'يوافق', fell: 'لا يوافق' };
const PRODUCT = { card: 'الجداء', held: 'يقارَن به', fell: 'لا يقارَن به' };

// ── 🔁 the tent: the two ratios from S, equal; M and N between S and the ground, or N above S ──
const tk = { M: over(T.SM, T.SA), N: over(T.SN, T.SB) };
// ── 🧭 the pipes: the two ratios from O, the common denominator, the products ──
const pr = { C: over(P.OC, P.OA), D: over(P.OD, P.OB) };
/** The least common denominator of the two ratios, and each numerator over it. */
const lcd = (() => {
  const [a, b] = [read(pr.C).d, read(pr.D).d];
  const g = (x, y) => (y === 0n ? x : g(y, x % y));
  return String((a * b) / g(a, b));
})();
const onLcd = (x) => write(times(x, lcd));
const pp = {
  right: write(times(P.OC, P.OB)),
  partner: write(times(P.OA, P.OD)),
  // the other diagonal: OC × OD against OA × OB
  wrongTop: write(times(P.OC, P.OD)),
  wrongBottom: write(times(P.OA, P.OB)),
};
/** Each ratio rounded half up to one decimal, as the pupil of station 5 writes it. */
const tenth = (x) => {
  const r = read(x);
  const q = (2n * r.n * 10n + r.d) / (2n * r.d);
  return write(over(String(q), '10'));
};

// ── the FIGURES: drawn to scale from the station's own lengths (y up, free units) ──
const num = (x) => {
  const r = read(x);
  return Number(r.n) / Number(r.d);
};
/** A point at distance d from p along the unit direction u. */
const go = (p, u, d) => [p[0] + u[0] * num(d), p[1] + u[1] * num(d)];
const deg = (a) => [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
/** A side with its length written on it; `more`: a side for the label, a tone, dashes. */
export const side = (from, to, label, more = {}) => ({
  from,
  to,
  label: label == null ? undefined : String(label),
  ...more,
});
/** The tent: apex S, the two poles going down to the ground on either side (they are not of one length). */
const S0 = [0, 0];
const toA = deg(-118);
const toB = deg(-56);
const tentAt = { S: S0, A: go(S0, toA, T.SA), B: go(S0, toB, T.SB) };
/** The pipes: O, the first pipe through A then C, the second through B then D — both stakes on one side of O. */
const O0 = [0, 0];
const alongA = deg(8);
const alongB = deg(64);
const pipesAt = {
  O: O0,
  A: go(O0, alongA, P.OA),
  C: go(O0, alongA, P.OC),
  B: go(O0, alongB, P.OB),
  D: go(O0, alongB, P.OD),
};
const BAR_TONE = { tone: 'indigo', bold: true };

export const FIGURES = {
  tent: {
    points: { ...tentAt, M: go(S0, toA, T.SM), N: go(S0, toB, T.SN) },
    segments: [
      side('S', 'A', T.SA, { labelSide: -1 }),
      side('S', 'M', T.SM, { labelSide: 1 }),
      side('S', 'B', T.SB, { labelSide: 1 }),
      side('S', 'N', T.SN, { labelSide: -1 }),
      ['A', 'B'],
      side('M', 'N', null, BAR_TONE),
    ],
    labels: { S: 'n' },
    ariaLabel: 'خيمة قمّتها S، عموداها [SA] و [SB] إلى الأرض (AB)، وخيط [MN] بين العمودين',
  },
  bar: {
    // the same lengths; N now on the pole (BS) prolonged ABOVE the apex
    points: { ...tentAt, M: go(S0, toA, T.SM), N: go(S0, toB, minus('0', T.SN)) },
    segments: [
      side('S', 'A', T.SA, { labelSide: -1 }),
      side('S', 'M', T.SM, { labelSide: 1 }),
      side('S', 'B', T.SB, { labelSide: 1 }),
      side('S', 'N', T.SN, { labelSide: 1, dashed: true }),
      ['A', 'B'],
      side('M', 'N', null, BAR_TONE),
    ],
    labels: { S: 'w' },
    ariaLabel: 'الخيمة نفسها، والنقطة N على امتداد العمود (BS) فوق القمّة S',
  },
  pipes: {
    points: pipesAt,
    segments: [
      side('O', 'A', P.OA, { labelSide: 1 }),
      side('O', 'C', P.OC, { labelSide: -1 }),
      side('O', 'B', P.OB, { labelSide: -1 }),
      side('O', 'D', P.OD, { labelSide: 1 }),
      side('A', 'B', null, BAR_TONE),
      side('C', 'D', null, BAR_TONE),
    ],
    labels: { O: 'w' },
    ariaLabel: 'أنبوبان مستقيمان يتقاطعان عند الصمّام O، وأنبوبان عرضيّان [AB] و [CD]',
  },
};

/** The choices of a verdict `ask`, in the order written, and its answer. */
const verdict = (cards, right) => ({ options: [cards.yes, cards.no], answer: [cards[right]] });

export const SCRIPT = {
  title: 'الخاصية العكسية لخاصية طالس وإثبات التوازي',
  steps: [
    {
      id: 'tent',
      kind: 'ask',
      chapter: 'نكتشف',
      title: 'خيط في خيمة السوق',
      text: 'خيمة في السوق قمّتها $S$ (الأطوال بالسنتيمتر)، وعموداها ينزلان إلى الأرض $(AB)$. يُشَدّ خيط $[MN]$ بين العمودين.',
      figure: FIGURES.tent,
      question: 'هل يوازي الخيط الأرض؟ اختاروا قبل أن نتحقّق.',
      ...verdict(BAR, 'yes'),
      words: VERDICT,
      after: `$\\dfrac{SM}{SA} = ${F(T.SM, T.SA)} = ${frac(tk.M)}$ و $\\dfrac{SN}{SB} = ${F(T.SN, T.SB)} = ${frac(tk.N)}$، والنقطتان $M$ و $N$ على العمودين بين القمّة والأرض: الخيط $[MN]$ يوازي الأرض $(AB)$.`,
      cue: 'من أين قسنا كلّ طول؟ وعلى أيّ طول قسمناه؟',
    },
    {
      id: 'bar',
      kind: 'ask',
      chapter: 'نكتشف',
      title: 'الخيط فوق القمّة',
      text: 'الأطوال نفسها، لكنّ النجّار ثبّت الطرف $N$ على امتداد العمود فوق القمّة $S$.',
      figure: FIGURES.bar,
      question: 'هل يوازي الخيط الأرض الآن؟',
      ...verdict(BAR, 'no'),
      words: VERDICT,
      after: `النسبتان ما زالتا متساويتين، $${F(T.SM, T.SA)} = ${F(T.SN, T.SB)}$، لكنّ $M$ تحت القمّة على $[SA]$ و $N$ فوقها على امتداد $[BS]$: الخيط لا يوازي الأرض.`,
      cue: 'النسبتان متساويتان: ما الذي تغيّر على الشكل؟',
    },
    {
      id: 'name-1',
      kind: 'name',
      chapter: 'نسمّي',
      tablet: K1,
      recall: ['الخاصية العكسية', 'بالترتيب نفسه'],
      cue: 'ما الشرطان معًا؟ ومن يرسم وضعية تتساوى فيها النسبتان ولا توازي؟',
    },
    {
      id: 'pipes',
      kind: 'ask',
      chapter: 'نكتشف',
      title: 'أنبوبان عند الصمّام',
      text: 'في بستان، أنبوبا ريّ مستقيمان يتقاطعان عند الصمّام $O$ (بالمتر)، ويربط بينهما أنبوبان عرضيّان $[AB]$ و $[CD]$.',
      figure: FIGURES.pipes,
      question: 'هل الأنبوبان العرضيّان متوازيان؟',
      ...verdict(PIPE, 'no'),
      words: VERDICT,
      after: `$\\dfrac{OC}{OA} = ${F(P.OC, P.OA)} = ${F(onLcd(pr.C), lcd)}$ و $\\dfrac{OD}{OB} = ${F(P.OD, P.OB)} = ${F(onLcd(pr.D), lcd)}$، و $${F(onLcd(pr.C), lcd)} \\neq ${F(onLcd(pr.D), lcd)}$: النسبتان غير متساويتين. ولو توازى الأنبوبان لتساوت النسبتان.`,
      cue: 'على الشكل يبدوان متوازيين: كيف نتأكّد دون أن نقيس؟',
    },
    {
      id: 'rounded',
      kind: 'ask',
      chapter: 'نكتشف',
      title: 'تلميذ قرّب النسبتين',
      text: `تلميذ كتب: $${F(P.OC, P.OA)} \\approx ${tex(tenth(pr.C))}$ و $${F(P.OD, P.OB)} \\approx ${tex(tenth(pr.D))}$، إذن متوازيان. لنقارن بالضرب: $${tex(P.OC)} \\times ${tex(P.OB)} = ${tex(pp.right)}$.`,
      figure: FIGURES.pipes,
      question: 'بأيّ جداء نقارن هذا الجداء؟',
      options: [n(pp.wrongTop), n(pp.partner), n(pp.wrongBottom)],
      answer: [n(pp.partner)],
      words: PRODUCT,
      after: `$${tex(P.OA)} \\times ${tex(P.OD)} = ${tex(pp.partner)}$ و $${tex(pp.right)} \\neq ${tex(pp.partner)}$: النسبتان غير متساويتين، ولو تساوت قيمتاهما المقرّبتان. أمّا $${tex(P.OC)} \\times ${tex(P.OD)} = ${tex(pp.wrongTop)}$ و $${tex(P.OA)} \\times ${tex(P.OB)} = ${tex(pp.wrongBottom)}$ فلا يقارنان النسبتين.`,
      cue: 'قيمتان مقرّبتان متساويتان: هل الكسران متساويان؟',
    },
    {
      id: 'name-2',
      kind: 'name',
      chapter: 'نسمّي',
      tablet: K2,
      recall: ['مقارنة مضبوطة', 'الجداءين المتصالبين'],
      cue: 'جداءان مختلفان: ماذا نستنتج عن المستقيمين؟ ولماذا؟',
    },
    {
      id: 'trace-1',
      kind: 'trace',
      chapter: 'نكتب',
      title: 'على الكرّاس: برهان التوازي',
      tablets: [K1],
      cue: 'بعد النقل: من يكتب برهان الخيط في ثلاثة أسطر؟',
    },
    {
      id: 'trace-2',
      kind: 'trace',
      chapter: 'نكتب',
      title: 'على الكرّاس: برهان عدم التوازي',
      tablets: [K2],
      cue: 'بعد النقل: من يكتب برهان الأنبوبين دون أن يقرّب؟',
    },
  ],
};

/** For the test: the two ratios of each station, the products, the rounded values — computed once, here. */
export const COMPUTED = {
  tk,
  pr,
  lcd,
  pp,
  tenth: { C: tenth(pr.C), D: tenth(pr.D) },
  sameTenth: compare(tenth(pr.C), tenth(pr.D)) === 0,
};
