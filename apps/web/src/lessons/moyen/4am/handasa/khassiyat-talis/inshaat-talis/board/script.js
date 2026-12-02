/**
 * « الدرس على السبّورة » of this lesson — the STEPS the class goes through together (CLASS_SESSION.md §5ter).
 * The kinds of step and what the board does with each: `features/classSession/lessonScripts.js`.
 * Reached only through the lesson's pack (`lesson.pack.js › board.script`). Design: UNIT9_L3_INSHAAT_TALIS_DESIGN.md §8.
 *
 * The hour is on situations of the class's own, never the student's Nile: a garden fence cut into four equal parts with
 * no measuring tape, a lamp post and a water tank on a straight road placed by a ratio, an architect's plan and the
 * diagonal path of a right-angled yard. Each key is PROVED on its figure before its tablet names it (`world/tablets.js`):
 *   🪢  the fan drawn on the fence: a part is the fence over the number of steps, never the step of the compass;
 *   ⚖️  two parallel graduated lines through the ends of the road: the lamp post between them (marks on both sides of
 *       the road), then the tank outside (marks on one side) — a ratio of two parts is not a part of the whole;
 *   📏  two rays and one parallel: the plan's length is the one cut on the second ray; a length no knot gives is the
 *       hypotenuse of a right triangle whose legs are whole.
 *
 * Each question is an `ask` that CARRIES its figure (`figure`, the data of a bank sheet's `statement.figure`), drawn by
 * the practice space's own StatementFigure; a card agrees when it is the `answer` (`lessonScripts.js › askProof`). The
 * cards are LENGTHS written as the class writes them (« 5,75 », « √317 »): text, never a JS decimal with its point.
 *
 * The numbers are the board's own — none of the student's world, none of the exercise bank, none of another lesson's
 * story — and `board.test.js` checks them. ONE NUMBER A LINE: a line of this file never holds two of the hour's numbers;
 * every other length, card and proof is computed with the lesson's own helpers (`world/math.js`). Nothing before a
 * naming says its key's name (tested). A `cue` is at most 70 characters.
 */
import {
  fourthOf,
  hypOf,
  hypSquare,
  knotsAround,
  minus,
  over,
  plus,
  ratioPoint,
  read,
  share,
  tex,
  times,
  write,
} from '../world/math';

/** The keys of the lesson, in the order of the story — 🪢 ⚖️ 📏 (`world/journey.js › KEYS`, tested). */
export const KEYS = ['taqsim-qita', 'nuqtat-nisba', 'insha-tul'];
const [K1, K2, K3] = KEYS;

/** The board's numbers, ONE a line; every other length of a station is computed from them below. */
export const BOARD = {
  /** 🪢 a garden fence [AB] cut into n equal parts; the compass's step on the ray from A */
  fence: {
    AB: '23',
    n: 4,
    step: '5',
  },
  /** ⚖️ a straight road [PQ], a lamp post M between P and Q with MP / MQ = p / q */
  road: {
    PQ: '52',
    M: { p: 7, q: 6 },
  },
  /** ⚖️ the same road, a water tank N on (PQ) outside [PQ] with NP / NQ = p / q */
  tank: {
    N: { p: 9, q: 4 },
  },
  /** 📏 an architect's plan: x with a / b = c / x, laid as OC = a, OD = b on [Ox) and OE = c on [Oy) */
  plan: {
    a: '15',
    b: '9',
    c: '19',
  },
  /** 📏 a right-angled yard ABC (right angle at A): the path [BC] no knot of the rope gives; then k / n of it */
  yard: {
    AB: '14',
    AC: '11',
    k: 3,
    n: 5,
  },
};
const { fence: FE, road: RD, tank: TK, plan: PL, yard: YD } = BOARD;

const w = (x) => write(x);
/** « $\dfrac{p}{q}$ » with its terms as they are. */
const F = (p, q) => `\\dfrac{${p}}{${q}}`;
/** The words of a card that is a length (never a plank's « لوح / يثبت / ينهار » — defects.md A10). */
const LENGTH = { card: 'الطول', held: 'يوافق', fell: 'لا يوافق' };
/** The choices of an `ask`, in the order written, as the class writes them, and its answer: the right one only. */
const ask = (right, options) => ({ options: options.map(String), answer: [String(right)] });

// ── the FIGURES: drawn to scale from the station's own lengths (y up, free units); labels are the lengths as written ──
/** An exact number of the board as a JS number, for a drawing only. */
export const num = (x) => {
  const r = read(x);
  return Number(r.n) / Number(r.d);
};
/** The 3-4-5 direction the rays and the parallels leave in (the world's: cos θ = 4/5). */
const RAY = [0.8, 0.6];
const PAR = [0.6, 0.8];
const at = (p, d, t) => [p[0] + d[0] * t, p[1] + d[1] * t];
/** A side with its length written on it (« ? » for the one asked); `more`: parallel arrows, ticks, a side for the label… */
export const side = (from, to, label, more = {}) => ({
  from,
  to,
  label: label == null ? undefined : String(label),
  ...more,
});
export const ASKED = '?';
const PARALLEL = { arrows: 1 };
const SOUGHT = { tone: 'indigo', bold: true };
const STEP = { ticks: 1 };

/**
 * 🪢 THE FAN on [AB] of length L: n steps of `step` on a ray from A (marks P1 … Pn, equal ticks), Pn joined to B, the
 * parallels through the other marks meeting [AB] at M1 … M(n−1); « ? » on AM1.
 */
export function fanFigure({ L, n, step, aria }) {
  const A = [0, 0];
  const points = { A, B: [num(L), 0] };
  for (let k = 1; k <= n; k += 1) points[`P${k}`] = at(A, RAY, num(step) * k);
  for (let k = 1; k < n; k += 1) points[`M${k}`] = [(num(L) * k) / n, 0];
  const mark = (k) => (k === 0 ? 'A' : `P${k}`);
  const steps = Array.from({ length: n }, (_, i) =>
    side(mark(i), mark(i + 1), i === 0 ? step : null, { ...STEP, labelSide: -1 }),
  );
  const parallels = Array.from({ length: n - 1 }, (_, i) => side(`P${i + 1}`, `M${i + 1}`, null, PARALLEL));
  return {
    points,
    segments: [
      side('A', 'B', L, { labelSide: -1 }),
      ...steps,
      side(`P${n}`, 'B', null, PARALLEL),
      ...parallels,
      side('A', 'M1', ASKED, { ...SOUGHT, labelSide: 1 }),
    ],
    labels: { A: 'sw', B: 'se' },
    ariaLabel: aria,
  };
}

/**
 * ⚖️ TWO PARALLEL GRADUATED LINES through P and Q of [PQ] (length L): p marks of one opening from P (up), q marks
 * from Q — down for `opposite`, up for `same`; F and E the last marks, (EF) meeting (PQ) at `name`, « ? » on P`name`.
 * The other marks are helper points (no letter), each step ticked. The point's place is `ratioPoint`'s (world/math.js).
 */
export function linesFigure({ L, p, q, sides, name, opening, aria }) {
  const pt = ratioPoint(L, p, q, sides);
  const points = { P: [0, 0], Q: [num(L), 0] };
  const sign = sides === 'opposite' ? -1 : 1;
  const fk = (k) => (k === 0 ? 'P' : k === p ? 'F' : `f${k}`);
  const ek = (k) => (k === 0 ? 'Q' : k === q ? 'E' : `e${k}`);
  for (let k = 1; k <= p; k += 1) points[fk(k)] = at(points.P, PAR, num(opening) * k);
  for (let k = 1; k <= q; k += 1) points[ek(k)] = at(points.Q, PAR, sign * num(opening) * k);
  points[name] = [num(pt.at), 0];
  const ladder = (of, count) =>
    Array.from({ length: count }, (_, i) => side(of(i), of(i + 1), null, { ...STEP, ...(i === 0 ? PARALLEL : {}) }));
  const inside = pt.where === 'in';
  return {
    points,
    segments: [
      side('P', 'Q', L, { labelSide: 1 }),
      ...ladder(fk, p),
      ...ladder(ek, q),
      side('F', inside ? 'E' : name, null, { dashed: true }),
      ...(inside ? [] : [side('Q', name, null)]),
      side('P', name, ASKED, { ...SOUGHT, labelSide: -1 }),
    ],
    hidden: [
      ...Array.from({ length: p - 1 }, (_, i) => fk(i + 1)),
      ...Array.from({ length: q - 1 }, (_, i) => ek(i + 1)),
    ],
    labels: { P: 'sw', Q: inside ? 'se' : 's', [name]: 'se' },
    ariaLabel: aria,
  };
}

/**
 * 📏 TWO RAYS from O: OC = a, OD = b on [Ox), OE = c on [Oy); (CE) and the parallel to it through D meeting [Oy) at
 * F, « ? » on OF.
 */
export function raysFigure({ a, b, c, aria }) {
  const O = [0, 0];
  return {
    points: { O, D: [num(b), 0], C: [num(a), 0], F: at(O, PAR, num(fourthOf({ a, b, c }))), E: at(O, PAR, num(c)) },
    segments: [
      side('O', 'C', a, { labelSide: 1 }),
      side('O', 'D', b, { labelSide: -1 }),
      side('O', 'E', c, { labelSide: -1 }),
      side('C', 'E', null, PARALLEL),
      side('D', 'F', null, PARALLEL),
      side('O', 'F', ASKED, { ...SOUGHT, labelSide: 1 }),
    ],
    labels: { O: 'sw', C: 'se', D: 's' },
    ariaLabel: aria,
  };
}

/** A right triangle ABC (right angle at A) from its two legs, « ? » on the hypotenuse [BC]. */
export function rightFigure({ AB, AC, aria }) {
  return {
    points: { A: [0, 0], B: [num(AB), 0], C: [0, num(AC)] },
    segments: [
      side('A', 'B', AB, { labelSide: 1 }),
      side('A', 'C', AC, { labelSide: -1 }),
      side('B', 'C', ASKED, { ...SOUGHT, labelSide: 1 }),
    ],
    rightAngles: [['B', 'A', 'C']],
    ariaLabel: aria,
  };
}

// ── 🪢 the fence: one part is AB ÷ n; the compass's step taken for a part, and AB shared into n + 1 ──
const fe = { part: share(FE.AB, FE.n), wide: share(FE.AB, FE.n + 1), last: w(times(FE.step, String(FE.n))) };
// ── ⚖️ the road: PM = p ÷ (p + q) of PQ; the other part MQ, and one mark's share ──
const rd = { pt: ratioPoint(RD.PQ, RD.M.p, RD.M.q, 'opposite'), parts: RD.M.p + RD.M.q };
rd.one = share(RD.PQ, rd.parts);
// ── ⚖️ the tank: PN = p ÷ (p − q) of PQ; QN, the ratio of the parts taken for a part of the whole, the point between ──
const tk = { pt: ratioPoint(RD.PQ, TK.N.p, TK.N.q, 'same'), parts: TK.N.p - TK.N.q };
tk.one = share(RD.PQ, tk.parts);
tk.juz = w(times(over(String(TK.N.p), String(TK.N.q)), RD.PQ));
tk.inside = ratioPoint(RD.PQ, TK.N.p, TK.N.q, 'opposite').at;
// ── 📏 the plan: OF = b × c ÷ a; the piece EF, and b + c − a (a length added instead of a ratio kept) ──
const pl = { x: fourthOf(PL) };
pl.piece = w(minus(PL.c, pl.x));
pl.added = w(minus(plus(PL.b, PL.c), PL.a));
// ── 📏 the yard: BC² = AB² + AC², BC = √…; the sum of the legs, the root of the difference of the squares ──
const yd = { sq: hypSquare([YD.AB, YD.AC]), bc: hypOf([YD.AB, YD.AC]) };
yd.knot = knotsAround(yd.sq);
yd.sum = w(plus(YD.AB, YD.AC));
yd.diff = `√${w(minus(times(YD.AB, YD.AB), times(YD.AC, YD.AC)))}`;
/** The numbers each station's `after` proves, for the test and the memo. */
export const PROOF = { fe, rd, tk, pl, yd };

/** Each station's figure (`ask.figure`); the memo's opening of the fence is the board's own. */
export const FIGURES = {
  fence: fanFigure({ ...FE, L: FE.AB, aria: 'سياج [AB]، ونصف مستقيم من A عليه خطوات متساوية، وموازيات' }),
  road: linesFigure({
    L: RD.PQ,
    ...RD.M,
    sides: 'opposite',
    name: 'M',
    opening: '4',
    aria: 'طريق [PQ]، وموازيان من P ومن Q عليهما علامات متساوية، و(EF) يقطع [PQ] في M',
  }),
  tank: linesFigure({
    L: RD.PQ,
    ...TK.N,
    sides: 'same',
    name: 'N',
    opening: '4',
    aria: 'الطريق [PQ]، وموازيان من P ومن Q عليهما علامات متساوية، و(EF) يقطع (PQ) في N',
  }),
  plan: raysFigure({ ...PL, aria: 'نصفا مستقيم من O: (CE) والموازي له من D يقطع [Oy) في F' }),
  yard: rightFigure({ ...YD, aria: 'ساحة مثلّثة ABC قائمة في A، وممرّ [BC]' }),
};

const { M: RM } = RD;
const { N: TN } = TK;

export const SCRIPT = {
  title: 'إنشاءات هندسية وتطبيقات خاصية طالس',
  steps: [
    {
      id: 'fence',
      kind: 'ask',
      chapter: 'نكتشف',
      title: 'سياج بلا شريط قياس',
      text: 'سياج مستقيم $[AB]$ (بالمتر) يُقسَم إلى أربع قطع متساوية دون شريط قياس، بالمدوّر والمسطرة كما على الشكل.',
      figure: FIGURES.fence,
      question: 'كم يبعد أوّل وتد عن بداية السياج؟',
      ...ask(fe.part, [FE.step, fe.part, fe.wide]),
      words: LENGTH,
      after: `في المثلّث $AP_${FE.n}B$ المستقيمات ذات السهم متوازية: $\\dfrac{AM_1}{AB} = \\dfrac{AP_1}{AP_${FE.n}} = ${F(FE.step, fe.last)} = ${F(1, FE.n)}$، إذن $AM_1 = ${F(FE.AB, FE.n)} = ${tex(fe.part)}$. الخطوة $${FE.step}$ على نصف المستقيم لا على السياج، و $${F(FE.AB, FE.n + 1)} = ${tex(fe.wide)}$ قسمة على خمس قطع لا على أربع.`,
      cue: 'لو كانت الخطوة أطول: هل يتحرّك الوتد الأوّل على السياج؟',
    },
    {
      id: 'name-1',
      kind: 'name',
      chapter: 'نسمّي',
      tablet: K1,
      recall: ['متقايسة', 'العلامة الأخيرة'],
      cue: 'ولخمس قطع: كم خطوة على نصف المستقيم؟ وكم موازيًا نرسم؟',
    },
    {
      id: 'road',
      kind: 'ask',
      chapter: 'نكتشف',
      title: 'مصباح على الطريق',
      text: `طريق مستقيم $[PQ]$ (بالمتر) ومصباح $M$ عليه حيث $\\dfrac{MP}{MQ} = ${F(RM.p, RM.q)}$. على الموازيين علامات بفتحة واحدة.`,
      figure: FIGURES.road,
      question: 'كم يبعد المصباح عن بداية الطريق؟',
      ...ask(rd.pt.MA, [rd.pt.MA, rd.pt.MB, rd.one]),
      words: LENGTH,
      after: `المثلّثان $MPF$ و $MQE$ فراشة: $\\dfrac{MP}{MQ} = \\dfrac{PF}{QE} = ${F(RM.p, RM.q)}$. الطريق إذن $${RM.p} + ${RM.q} = ${rd.parts}$ جزءًا متساويًا، كلّ جزء $${F(RD.PQ, rd.parts)} = ${tex(rd.one)}$: $PM = ${RM.p} \\times ${tex(rd.one)} = ${tex(rd.pt.MA)}$ و $MQ = ${RM.q} \\times ${tex(rd.one)} = ${tex(rd.pt.MB)}$.`,
      cue: 'لماذا نعدّ الأجزاء على الموازيين معًا قبل أن نقسم الطريق؟',
    },
    {
      id: 'tank',
      kind: 'ask',
      chapter: 'نكتشف',
      title: 'خزّان خارج الطريق',
      text: `على الطريق نفسه خزّان ماء $N$ خارج $[PQ]$ حيث $\\dfrac{NP}{NQ} = ${F(TN.p, TN.q)}$، والعلامات على الموازيين في جانب واحد.`,
      figure: FIGURES.tank,
      question: 'كم يبعد الخزّان عن بداية الطريق؟',
      ...ask(tk.pt.MA, [tk.inside, tk.juz, tk.pt.MB, tk.pt.MA]),
      words: LENGTH,
      after: `المثلّثان $NQE$ و $NPF$ متداخلان: $\\dfrac{NP}{NQ} = \\dfrac{PF}{QE} = ${F(TN.p, TN.q)}$. الفرق $${TN.p} - ${TN.q} = ${tk.parts}$ أجزاء هو $PQ$، كلّ جزء $${F(RD.PQ, tk.parts)} = ${tex(tk.one)}$: $PN = ${TN.p} \\times ${tex(tk.one)} = ${tex(tk.pt.MA)}$ و $QN = ${TN.q} \\times ${tex(tk.one)} = ${tex(tk.pt.MB)}$. أمّا $${F(TN.p, TN.q)} \\times ${RD.PQ} = ${tex(tk.juz)}$ فنسبة جزأين أُخذت جزءًا من الكلّ، و $${tex(tk.inside)}$ نقطة بين $P$ و $Q$.`,
      cue: 'الخزّان بعد الطرف الثاني: على أيّ الموازيين علامات أقلّ؟',
    },
    {
      id: 'name-2',
      kind: 'name',
      chapter: 'نسمّي',
      tablet: K2,
      recall: ['جهتان مختلفتان', 'الجهة نفسها'],
      cue: 'ونقطة خارج القطعة: إلى أيّ طرفيها تكون أقرب؟',
    },
    {
      id: 'plan',
      kind: 'ask',
      chapter: 'نكتشف',
      title: 'مخطّط المهندس',
      text: 'على المخطّط: $OC$ حائط بالمتر و $OD$ رسمه بالسنتيمتر، و $OE$ حائط ثانٍ بالمتر؛ و $(DF) \\parallel (CE)$.',
      figure: FIGURES.plan,
      question: 'كم سنتيمترًا يُرسم الحائط الثاني على المخطّط؟',
      ...ask(pl.x, [pl.piece, pl.added, pl.x]),
      words: LENGTH,
      after: `في المثلّث $OCE$ لدينا $(DF) \\parallel (CE)$: $\\dfrac{OF}{OE} = \\dfrac{OD}{OC}$، إذن $OF = ${F(`${PL.b} \\times ${PL.c}`, PL.a)} = ${tex(pl.x)}$، و $${F(PL.a, PL.b)} = ${F(PL.c, tex(pl.x))}$. أمّا $EF = ${PL.c} - ${tex(pl.x)} = ${tex(pl.piece)}$ فقطعة لا رسم، و $${PL.b} + ${PL.c} - ${PL.a} = ${pl.added}$ جمعٌ لا نسبة.`,
      cue: 'لماذا يكون الرسم أقصر من الحائط؟ وبأيّ نسبة؟',
    },
    {
      id: 'yard',
      kind: 'ask',
      chapter: 'نكتشف',
      title: 'ممرّ لا تعطيه عقدة',
      text: 'ساحة مثلّثة $ABC$ قائمة في $A$ (بالمتر)، وممرّ مستقيم $[BC]$. حبل البنّاء معقود عند كلّ متر.',
      figure: FIGURES.yard,
      question: 'كم طول الممرّ؟',
      ...ask(yd.bc, [yd.sum, yd.bc, yd.diff]),
      words: LENGTH,
      after: `$BC^2 = ${YD.AB}^2 + ${YD.AC}^2 = ${yd.sq}$، إذن $BC = \\sqrt{${yd.sq}}$: الحبل بين العقدتين $${yd.knot}$ و $${yd.knot + 1}$. نرسمه وترًا للمثلّث، ثمّ نبني منه ما نريد: $${F(YD.k, YD.n)}$ منه هي $${F(`${YD.k}\\sqrt{${yd.sq}}`, YD.n)}$، بنصف مستقيم مساعد وموازيات.`,
      cue: 'هل يساوي الوتر مجموع الضلعين؟ ارسموا مثلّثًا صغيرًا وانظروا.',
    },
    {
      id: 'name-3',
      kind: 'name',
      chapter: 'نسمّي',
      tablet: K3,
      recall: ['الموازي', 'وترًا'],
      cue: 'ولو وصلنا النقطة الأخرى من نصف المستقيم الأوّل: ماذا نجد؟',
    },
    {
      id: 'trace-1',
      kind: 'trace',
      chapter: 'نكتب',
      title: 'على الكرّاس: المفتاحان 1 و 2',
      tablets: [K1, K2],
      cue: 'بعد النقل: من يقسم قطعة إلى ثلاث قطع أمام القسم؟',
    },
    {
      id: 'trace-2',
      kind: 'trace',
      chapter: 'نكتب',
      title: 'على الكرّاس: المفتاح 3',
      tablets: [K3],
      cue: 'بعد النقل: من يذكّرنا بالإنشاءات الثلاثة دون أن ينظر إلى السبّورة؟',
    },
  ],
};
