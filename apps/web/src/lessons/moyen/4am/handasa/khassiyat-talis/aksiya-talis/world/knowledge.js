/**
 * What « خريطة المعارف » shows for lesson `aksiya-talis` (v2): the lesson's mind map (its cards and their labelled
 * links), the memo sheet of each of its two keys, and where each card sits on the map (design §6.2).
 *
 * Written with the platform's own figures (`math.js › FIGURES`) and, for the two cards that recall what the forges
 * showed, the forges' own rounds (the rope's two landings, the meeting 314 m away). The map comes AFTER the forges: it
 * may name « الخاصية العكسية », « بالترتيب نفسه », « المقارنة المضبوطة ». A card opens when its key is held (`requires`);
 * a card with `notebook` shows its key's memo sheet. Only the kinds of `kit/text.js`. The memo's `hook`, `trap` and
 * `exam` are PLAIN text (no `$`, a segment or an equality isolated by `ltr`); `rule`, `example`, `chip` are formulas
 * with no Arabic. Every number a card states is computed here, and checked again in `knowledge.test.js`.
 */
import { FIGURES, K1, K2, NUMBERS, ltr, meetDistance, over, partner, rounded, tex, times, write } from './math';

/** What CHANGES in a rule of the memo sheet (red). */
const R = (x) => `\\textcolor{#e11d48}{${x}}`;
const fr = (a, b) => `\\dfrac{${tex(a)}}{${tex(b)}}`;
const abs = (x) => write(String(x).replace('-', ''));

/** The nested figure of the map (k = 4/13): OA = 26, OB = 39, OC = 8, OD = 12. */
const P0 = FIGURES.parallel[0];
/** A butterfly of the map: OC and OD across O. */
const P3 = FIGURES.parallel[3];
/** The figure of « where to plant »: OA = 36, OB = 48, OC = 15 → OD = 20. */
const P1 = FIGURES.parallel[1];
/** Equal ratios, D across O: not parallel. */
const O0 = FIGURES.order[0];
const O1 = FIGURES.order[1];
/** Two ratios that round alike: 12/17 and 21/29. */
const A0 = FIGURES.apart[0];
const A1 = FIGURES.apart[1];
/** The forges' rounds the cards recall. */
const R4 = NUMBERS.aksiya.R4;
const X5 = NUMBERS.madbuta.X5;
const X5_MEET = meetDistance(X5);

export const KNOWLEDGE_GRAPH = {
  root: 'aksiya',
  nodes: [
    {
      id: 'aksiya',
      kind: 'relationship',
      lane: 'center',
      requires: K1,
      notebook: true,
      title: 'الخاصية العكسية',
      subtitle: '$\\dfrac{OC}{OA} = \\dfrac{OD}{OB} \\Rightarrow (AB) \\parallel (CD)$',
      reveals: ['tartib', 'min-ar-ras'],
    },
    {
      id: 'tartib',
      kind: 'check',
      lane: 'start',
      requires: K1,
      title: 'بالترتيب نفسه',
      subtitle: '$O$ ، $A$ ، $C$ و $O$ ، $B$ ، $D$',
      context: {
        list: [
          `$${fr(P0.c, P0.a)} = ${fr(P0.d, P0.b)}$، و $C$ بين $O$ و $A$، و $D$ بين $O$ و $B$: متوازيان.`,
          `$${fr(abs(P3.c), P3.a)} = ${fr(abs(P3.d), P3.b)}$، و $C$ و $D$ كلاهما من الجهة الأخرى لـ $O$: متوازيان.`,
          `$${fr(O0.c, O0.a)} = ${fr(abs(O0.d), O0.b)}$، لكنّ $D$ وحدها من الجهة الأخرى لـ $O$: غير متوازيين.`,
        ],
      },
      reveals: ['mawdi'],
    },
    {
      id: 'min-ar-ras',
      kind: 'definition',
      lane: 'end',
      requires: K1,
      title: 'النسبتان من نقطة التقاطع',
      subtitle: '$\\dfrac{OC}{OA}$ و $\\dfrac{OD}{OB}$',
      context: {
        text: 'كلّ نسبة طول من نقطة التقاطع $O$ على طول من $O$ على المستقيم نفسه: $OC$ فوق $OA$ على $(OA)$، و $OD$ فوق $OB$ على $(OB)$.',
      },
      reveals: ['madbuta', 'thalitha'],
    },
    {
      id: 'mawdi',
      kind: 'method',
      lane: 'start',
      requires: K1,
      title: 'أين نغرس الوتد؟',
      subtitle: '$OD = \\dfrac{OC \\times OB}{OA}$',
      context: {
        list: [
          `$OA = ${P1.a}$ و $OB = ${P1.b}$ و $OC = ${P1.c}$`,
          `$OD = \\dfrac{${P1.c} \\times ${P1.b}}{${P1.a}} = ${tex(partner({ a: P1.a, b: P1.b, x: P1.c }))}$`,
        ],
        note: 'طول وجهة: الوتد $D$ من جهة $B$ لأنّ $C$ من جهة $A$.',
      },
      reveals: ['khulasa'],
    },
    {
      id: 'madbuta',
      kind: 'method',
      lane: 'center',
      requires: K2,
      notebook: true,
      title: 'المقارنة المضبوطة',
      subtitle: '$OC \\times OB$ و $OD \\times OA$',
      reveals: ['adam', 'taqrib'],
    },
    {
      id: 'thalitha',
      kind: 'common_mistake',
      lane: 'end',
      requires: K1,
      title: 'النسبة الثالثة لا تُثبت',
      subtitle: '$\\dfrac{CD}{AB}$',
      context: {
        parts: [
          { role: 'wrong', text: '$\\dfrac{OC}{OA} = \\dfrac{CD}{AB}$ إذن $(AB) \\parallel (CD)$' },
          {
            role: 'why',
            text: `حبل طوله $CD = ${tex(R4.CD)}$ من $C$ لمس $(OB)$ مرّتين، و $${fr(R4.CD, NUMBERS.aksiya.figure.AB)} = ${fr(R4.D1.OC, R4.D1.OA)}$ في المرّتين، ولم يوازِ المستقيمُ $(AB)$ إلّا مرّة.`,
          },
          {
            role: 'right',
            text: `$${fr(R4.D1.OC, R4.D1.OA)} = ${fr(R4.D1.OD, R4.D1.OB)} = ${tex(R4.k)}$`,
          },
        ],
      },
      reveals: [],
    },
    {
      id: 'adam',
      kind: 'concept',
      lane: 'center',
      requires: K2,
      title: 'إثبات عدم التوازي',
      subtitle: '$OC \\times OB \\neq OD \\times OA$',
      context: {
        text: `$${A0.c} \\times ${A0.b} = ${times(A0.c, A0.b).n}$ و $${A0.d} \\times ${A0.a} = ${times(A0.d, A0.a).n}$: النسبتان مختلفتان. لو كان $(AB) \\parallel (CD)$ لتساوت النسبتان حسب خاصية طالس، إذن $(AB)$ و $(CD)$ غير متوازيين: يلتقيان.`,
      },
      reveals: ['khulasa'],
    },
    {
      id: 'taqrib',
      kind: 'common_mistake',
      lane: 'end',
      requires: K2,
      title: 'القيم المدوّرة تخدع',
      subtitle: `$${tex(rounded(X5.r1, 2))} = ${tex(rounded(X5.r2, 2))}$`,
      context: {
        parts: [
          { role: 'wrong', text: `$${tex(rounded(X5.r1, 2))} = ${tex(rounded(X5.r2, 2))}$ إذن متوازيان` },
          {
            role: 'why',
            text: `$${fr(X5.OC, X5.OA)} \\approx ${tex(rounded(X5.r1, 2))}$ و $${fr(X5.OD, X5.OB)} \\approx ${tex(rounded(X5.r2, 2))}$، والمستقيمان يلتقيان على بعد ${X5_MEET} م من $O$.`,
          },
          {
            role: 'right',
            text: `$${X5.OC} \\times ${X5.OB} = ${X5.cross[0]} \\neq ${X5.cross[1]} = ${X5.OD} \\times ${X5.OA}$`,
          },
        ],
      },
      reveals: [],
    },
    {
      id: 'khulasa',
      kind: 'takeaway',
      lane: 'center',
      requires: K2,
      title: 'خلاصة الدرس',
      subtitle: 'شرطان، ومقارنة مضبوطة',
      context: {
        text: 'نقرأ الترتيب على الشكل، ونقارن النسبتين من نقطة التقاطع بالجداءين المتصالبين: تساويا والترتيب نفسه — متوازيان؛ اختلفا — غير متوازيين.',
      },
      reveals: [],
    },
  ],
  edges: [
    { from: 'aksiya', to: 'tartib', label: 'الترتيب' },
    { from: 'aksiya', to: 'min-ar-ras', label: 'أيّ النسبتين؟' },
    { from: 'tartib', to: 'mawdi', label: 'الوتد' },
    { from: 'min-ar-ras', to: 'madbuta', label: 'المقارنة' },
    { from: 'min-ar-ras', to: 'thalitha', label: 'خطأ شائع' },
    { from: 'madbuta', to: 'adam', label: 'النتيجة' },
    { from: 'madbuta', to: 'taqrib', label: 'خطأ شائع' },
    { from: 'adam', to: 'khulasa', label: 'نستخلص' },
    { from: 'mawdi', to: 'khulasa', label: null },
  ],
};

/** The memo sheets of the two keys, one module each, in the order of the keys. */
export const LESSON_KNOWLEDGE = {
  modules: {
    1: [
      {
        id: K1,
        type: 'regles',
        title: 'الخاصية العكسية لخاصية طالس',
        summary:
          'إذا كانت النقط $O$ ، $A$ ، $C$ والنقط $O$ ، $B$ ، $D$ في استقامية وبالترتيب نفسه، وكانت النسبتان من نقطة التقاطع متساويتين، فإنّ $(AB) \\parallel (CD)$. النسبة الثالثة لا تُثبت شيئًا.',
        memo: {
          rule: `${R('\\dfrac{OC}{OA}=\\dfrac{OD}{OB}')}\\ \\Rightarrow\\ (AB)\\parallel(CD)`,
          hook: 'نسبتان من نقطة التقاطع، والنقط بالترتيب نفسه',
          example: `${fr(P0.c, P0.a)}=${fr(P0.d, P0.b)}=${R(tex(over(P0.c, P0.a)))}`,
          trap: `النسبة الثالثة ${ltr('CD / AB')} لا تُثبت التوازي، والنسبتان المتساويتان لا تكفيان إذا كانت ${ltr('D')} وحدها من الجهة الأخرى.`,
          exam: 'أبيّن أنّ النقط في استقامية وبالترتيب نفسه، أحسب النسبتين من نقطة التقاطع، ثمّ أستنتج التوازي بالخاصية العكسية لخاصية طالس.',
          chip: '\\dfrac{OC}{OA}=\\dfrac{OD}{OB}',
          quiz: [
            {
              q: 'لإثبات أنّ $(AB) \\parallel (CD)$ بالخاصية العكسية نقارن:',
              options: [
                '$\\dfrac{OC}{OA}$ و $\\dfrac{OD}{OB}$',
                '$\\dfrac{OC}{OA}$ و $\\dfrac{CD}{AB}$',
                '$OC - OA$ و $OD - OB$',
              ],
              correct: 0,
            },
            {
              q: `$OA = ${O1.a}$ و $OC = ${O1.c}$ و $OB = ${O1.b}$ و $OD = ${abs(O1.d)}$، و $D$ وحدها من الجهة الأخرى لـ $O$. المستقيمان $(AB)$ و $(CD)$:`,
              options: ['غير متوازيين', 'متوازيان', 'متطابقان'],
              correct: 0,
            },
          ],
        },
      },
    ],
    2: [
      {
        id: K2,
        type: 'regles',
        title: 'المقارنة المضبوطة',
        summary:
          'نقارن النسبتين بالجداءين المتصالبين أو بالكسرين مختزلين، لا بقيمتين مدوّرتين. إذا اختلفتا فالمستقيمان غير متوازيين: لو توازيا لتساوت النسبتان حسب خاصية طالس.',
        memo: {
          rule: `${R('OC\\times OB\\neq OD\\times OA')}\\ \\Rightarrow\\ (AB)\\not\\parallel(CD)`,
          hook: 'الجداءان المتصالبان يحكمان، لا القيم المدوّرة',
          example: `${A0.c}\\times${A0.b}=${R(times(A0.c, A0.b).n)}\\neq${R(times(A0.d, A0.a).n)}=${A0.d}\\times${A0.a}`,
          trap: `${ltr(`${rounded(over(A0.c, A0.a), 1)} = ${rounded(over(A0.d, A0.b), 1)}`)} بعد التدوير لا يعني أنّ النسبتين متساويتان: قارن ${ltr(`${A0.c} × ${A0.b}`)} و ${ltr(`${A0.d} × ${A0.a}`)}.`,
          exam: 'أحسب النسبتين، أقارنهما بالجداءين المتصالبين، فإن اختلفتا قلت: لو كان المستقيمان متوازيين لتساوت النسبتان حسب خاصية طالس، إذن هما غير متوازيين.',
          chip: 'a\\times d\\neq b\\times c',
          quiz: [
            {
              q: `$\\dfrac{${A1.c}}{${A1.a}}$ و $\\dfrac{${A1.d}}{${A1.b}}$:`,
              options: [
                `$${A1.c} \\times ${A1.b} \\neq ${A1.a} \\times ${A1.d}$`,
                `$${A1.c} \\times ${A1.b} = ${A1.a} \\times ${A1.d}$`,
                `$${A1.c} \\times ${A1.d} = ${A1.a} \\times ${A1.b}$`,
              ],
              correct: 0,
            },
            {
              q: `$\\dfrac{OC}{OA} \\approx ${tex(rounded(over(A1.c, A1.a), 2))}$ و $\\dfrac{OD}{OB} \\approx ${tex(rounded(over(A1.d, A1.b), 2))}$ بعد التدوير. المستقيمان $(AB)$ و $(CD)$:`,
              options: ['لا نعرف قبل المقارنة المضبوطة', 'متوازيان', 'غير متوازيين'],
              correct: 0,
            },
          ],
        },
      },
    ],
  },
};

/**
 * Where each card sits on the MAP (percent of the map box, drawn left to right; the « start » lane is on the RIGHT) —
 * lesson 1's grid: columns at 17 / 50 / 83, rows 18 apart, so that every link label (at the middle of its link) stays
 * 9 % from the rows above and below.
 */
const POSITIONS = {
  aksiya: [50, 5],
  tartib: [17, 23],
  'min-ar-ras': [83, 23],
  mawdi: [17, 41],
  madbuta: [50, 41],
  thalitha: [83, 41],
  adam: [50, 59],
  taqrib: [83, 59],
  khulasa: [50, 77],
};

export const KNOWLEDGE = { graph: KNOWLEDGE_GRAPH, modules: LESSON_KNOWLEDGE.modules, positions: POSITIONS };
