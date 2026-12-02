/**
 * What « خريطة المعارف » shows for lesson `inshaat-talis` (v2; design §7.3): the lesson's mind map (its thirteen cards and
 * their labelled links), the memo sheet of each of its three keys, and where each card sits on the map.
 *
 * The map comes AFTER the forges (a card opens when its key is held: `requires` is always a key; a card with `notebook`
 * shows the memo sheet of its key): it may name « متقايسة », the sides, the fourth proportional. The cards carry the
 * story's own constructions, as the design lists them (47 into 7, 5/4 on 46, 15 · 13 · 12, √41) — never the mission's
 * answers (765, 7/9). Only the kinds of `kit/text.js`. The memo's `hook`, `trap` and `exam` are PLAIN text (no `$`): a
 * letter or an equality in them is isolated left to right (`ltr`); `rule`, `example`, `chip` are formulas with no
 * Arabic. Every number a card states is computed here from `math.js`, and checked again in `knowledge.test.js`.
 */
import { GIVENS, K1, K2, K3, NUMBERS, lenTex, ltr, over, plus, tex, times, toWhole, write } from './math';

/** What CHANGES in a rule of the memo sheet (red). */
const R = (x) => `\\textcolor{#e11d48}{${x}}`;
const fr = (a, b) => `\\dfrac{${a}}{${b}}`;
/** A no-break space before the Arabic comma that follows a formula (defects.md B6). */
const C = ' ،';

const F = GIVENS.field;
const M = GIVENS.river.M;
const RV = GIVENS.river;
const T = GIVENS.fourth;
const TN = NUMBERS.tul;
/** 🪢 the k-th point of the card's fan (k = 3 of 7) and of the memo's (k = 2). */
const AM3 = write(times(over('3', String(F.n)), F.AB));
const AM2 = write(times(over('2', String(F.n)), F.AB));
/** ⚖️ AM of the record's M, AM / AB. */
const MW = toWhole(M);
const AM = NUMBERS.nisba.R1.right.MA;

export const KNOWLEDGE_GRAPH = {
  root: 'taqsim',
  nodes: [
    {
      id: 'taqsim',
      kind: 'method',
      lane: 'center',
      requires: K1,
      notebook: true,
      title: 'تقسيم قطعة إلى قطع متقايسة',
      subtitle: `$${F.AB} \\div ${F.n} = ${tex(NUMBERS.field.share)}$`,
      reveals: ['tabrir', 'alamat', 'fatha'],
    },
    {
      id: 'tabrir',
      kind: 'concept',
      lane: 'end',
      requires: K1,
      title: 'لماذا تتساوى القطع',
      subtitle: '$\\dfrac{AM_k}{AB} = \\dfrac{k}{n}$',
      context: {
        text: `في المثلّث $AP_${F.n}B$ الموازيات لـ $(P_${F.n}B)$ ، وخاصية طالس تعطي $\\dfrac{AM_3}{AB} = \\dfrac{AP_3}{AP_${F.n}} = ${fr(3, F.n)}$ ، أي $AM_3 = ${tex(AM3)}$.`,
      },
      reveals: ['muwaziyan'],
    },
    {
      id: 'alamat',
      kind: 'common_mistake',
      lane: 'start',
      requires: K1,
      title: 'العلامة الموصولة بالطرف',
      subtitle: `$(P_${F.n - 1}B)$`,
      context: {
        parts: [
          { role: 'wrong', text: `نصل $P_${F.n - 1}$ بـ $B$ ونرسم الموازيات له.` },
          {
            role: 'why',
            text: `القطع عندئذ ستّ، طول كلّ منها $${tex(NUMBERS.taqsim.R1.p6[0])}$${C} والموازي من $P_${F.n}$ يقطع $(AB)$ بعد $B$.`,
          },
          { role: 'right', text: `نصل العلامة الأخيرة $P_${F.n}$ بـ $B$${C} ومن العلامات الست الأخرى موازيات.` },
        ],
      },
      reveals: [],
    },
    {
      id: 'fatha',
      kind: 'example',
      lane: 'center',
      requires: K1,
      title: 'فتحتان، والنقاط نفسها',
      subtitle: `$AM_1 = ${tex(NUMBERS.field.share)}$`,
      context: {
        list: [
          `بفتحة $${F.opening}$: $AP_${F.n} = ${write(times(F.opening, String(F.n)))}$`,
          `بفتحة $${F.opening2}$: $AP_${F.n} = ${NUMBERS.taqsim.R2.AP7}$`,
        ],
        note: `في البناءين $AM_1 = ${tex(NUMBERS.taqsim.R1.right[0])}$: النقاط على $[AB]$ لا تتحرّك.`,
      },
      reveals: [],
    },
    {
      id: 'muwaziyan',
      kind: 'method',
      lane: 'center',
      requires: K2,
      notebook: true,
      title: 'نقطة تقسم قطعة بنسبة معلومة',
      subtitle: `$\\dfrac{MA}{MB} = ${fr(M.p, M.q)}$`,
      reveals: ['jihatan', 'juz-kull', 'maqluba-nisba'],
    },
    {
      id: 'jihatan',
      kind: 'concept',
      lane: 'end',
      requires: K2,
      title: 'جهتان أو جهة واحدة',
      subtitle: '$M \\in [AB]$',
      context: {
        list: [
          'العلامات في جهتين مختلفتين: النقطة بين $A$ و $B$.',
          'العلامات في الجهة نفسها: النقطة خارج $[AB]$ ، من جهة الحدّ الأصغر.',
        ],
        note: 'هي فراشة الدرس الأوّل، أو وضعيته المتداخلة.',
      },
      reveals: ['rabi', 'fithaghuris'],
    },
    {
      id: 'juz-kull',
      kind: 'common_mistake',
      lane: 'center',
      requires: K2,
      title: 'الجزء على الجزء',
      subtitle: '$\\dfrac{MA}{MB} \\ne \\dfrac{AM}{AB}$',
      context: {
        parts: [
          { role: 'wrong', text: `$\\dfrac{AM}{AB} = ${fr(M.p, M.q)}$` },
          {
            role: 'why',
            text: `$${fr(M.p, M.q)}$ نسبة جزأين، والكلّ $${M.p} + ${M.q} = ${M.p + M.q}$ جزءًا.`,
          },
          { role: 'right', text: `$\\dfrac{AM}{AB} = ${fr(M.p, M.p + M.q)}$ و $AM = ${tex(AM)}$` },
        ],
      },
      reveals: [],
    },
    {
      id: 'maqluba-nisba',
      kind: 'common_mistake',
      lane: 'start',
      requires: K2,
      title: 'العلامات المقلوبة',
      subtitle: `$${fr(M.q, M.p)}$`,
      context: {
        parts: [
          { role: 'wrong', text: `$${M.q}$ علامات من $A$ و $${M.p}$ من $B$` },
          {
            role: 'why',
            text: `بهذه العلامات $\\dfrac{MA}{MB} = ${fr(M.q, M.p)}$${C} والسجلّ يقول $${fr(M.p, M.q)}$.`,
          },
          { role: 'right', text: `$${M.p}$ علامات من $A$ و $${M.q}$ من $B$` },
        ],
      },
      reveals: [],
    },
    {
      id: 'fithaghuris',
      kind: 'prerequisite',
      lane: 'end',
      requires: K3,
      title: 'خاصية فيثاغورس',
      subtitle: '$BC^2 = AB^2 + AC^2$',
      context: {
        text: `في مثلّث قائم في $A$: $BC^2 = AB^2 + AC^2$ ، مثلًا $${T.R4.legs[0]} \\times ${T.R4.legs[0]} + ${T.R4.legs[1]} \\times ${T.R4.legs[1]} = ${write(plus(times(T.R4.legs[0], T.R4.legs[0]), times(T.R4.legs[1], T.R4.legs[1])))}$.`,
      },
      reveals: ['ghayr-natiq'],
    },
    {
      id: 'rabi',
      kind: 'method',
      lane: 'center',
      requires: K3,
      notebook: true,
      title: 'إنشاء قطعة طولها معلوم',
      subtitle: '$x = \\dfrac{b \\times c}{a}$',
      reveals: ['maqluba', 'khulasa'],
    },
    {
      id: 'ghayr-natiq',
      kind: 'example',
      lane: 'end',
      requires: K3,
      title: 'طول لا تعطيه عقدة',
      subtitle: `$${lenTex(TN.R4.c)}$`,
      context: {
        list: [
          `الوتر $${lenTex(TN.R4.c)}$ بين العقدتين $${TN.R4.cKnot}$ و $${TN.R4.cKnot + 1}$`,
          `$\\dfrac{${T.R4.a}}{${T.R4.b}} = \\dfrac{${lenTex(TN.R4.c)}}{x}$`,
          `$x = ${lenTex(TN.R4.x)}$`,
        ],
        note: 'يُرسم الوتر بالكوس والحبل، ثمّ يُبنى منه الطول.',
      },
      reveals: [],
    },
    {
      id: 'maqluba',
      kind: 'common_mistake',
      lane: 'start',
      requires: K3,
      title: 'الجداء المقلوب',
      subtitle: '$\\dfrac{a \\times c}{b}$',
      context: {
        parts: [
          { role: 'wrong', text: 'نصل $E$ بـ $D$' },
          {
            role: 'why',
            text: `$\\dfrac{${T.R1.a} \\times ${T.R1.c}}{${T.R1.b}} = ${tex(TN.R1.inverted)}$${C} أطول من $${T.R1.c}$${C} والمخطّط أصغر من الحديقة.`,
          },
          { role: 'right', text: `$\\dfrac{${T.R1.b} \\times ${T.R1.c}}{${T.R1.a}} = ${tex(TN.R1.x)}$` },
        ],
      },
      reveals: [],
    },
    {
      id: 'khulasa',
      kind: 'takeaway',
      lane: 'center',
      requires: K3,
      title: 'خلاصة الدرس',
      subtitle: 'ثلاثة إنشاءات',
      context: {
        text: 'بالمسطرة غير المدرجة والمدوّر: قطع متقايسة بموازيات من نصف مستقيم، ونقطة بنسبة معلومة بموازيين مدرّجين، وطول معلوم بنصفي مستقيم وموازٍ — وكلّها خاصية طالس.',
      },
      reveals: [],
    },
  ],
  edges: [
    { from: 'taqsim', to: 'tabrir', label: 'لماذا' },
    { from: 'taqsim', to: 'alamat', label: 'خطأ شائع' },
    { from: 'taqsim', to: 'fatha', label: 'مثال' },
    { from: 'tabrir', to: 'muwaziyan', label: 'نسبة معلومة' },
    { from: 'muwaziyan', to: 'jihatan', label: 'الجهتان' },
    { from: 'muwaziyan', to: 'juz-kull', label: 'خطأ شائع' },
    { from: 'muwaziyan', to: 'maqluba-nisba', label: 'خطأ شائع' },
    { from: 'jihatan', to: 'fithaghuris', label: 'تذكّر' },
    { from: 'jihatan', to: 'rabi', label: 'طول معلوم' },
    { from: 'fithaghuris', to: 'ghayr-natiq', label: 'مثال' },
    { from: 'rabi', to: 'maqluba', label: 'خطأ شائع' },
    { from: 'rabi', to: 'khulasa', label: 'نستخلص' },
  ],
};

/** The memo sheets of the three keys, one module each, in the order of the keys. */
export const LESSON_KNOWLEDGE = {
  modules: {
    1: [
      {
        id: K1,
        type: 'regles',
        title: 'تقسيم قطعة إلى قطع متقايسة',
        summary:
          'على نصف مستقيم من أحد الطرفين أعيّن بالمدوّر خطوات متساوية بأيّ فتحة، أصل العلامة الأخيرة بالطرف الآخر، ومن العلامات الأخرى أرسم موازيات لهذا المستقيم: خاصية طالس تجعل القطع متقايسة.',
        memo: {
          rule: `\\dfrac{AM_k}{AB}=${R('\\dfrac{k}{n}')}`,
          hook: 'العلامة الأخيرة توصل بالطرف، والموازيات من العلامات الأخرى',
          example: `AM_2=\\dfrac{2}{${F.n}}\\times ${F.AB}=${R(tex(AM2))}`,
          trap: `عدد الموازيات ${ltr('n − 1')} لا ${ltr('n')}: العلامة الموصولة بالطرف لا يمرّ بها موازٍ.`,
          exam: `أرسم نصف مستقيم من ${ltr('A')}، أعيّن عليه بالمدوّر خطوات متساوية، أصل آخر علامة بالنقطة ${ltr('B')}، ثمّ أرسم الموازيات وأبرّر بخاصية طالس.`,
          chip: '\\dfrac{AM_k}{AB}=\\dfrac{k}{n}',
          quiz: [
            {
              q: 'لتقسيم قطعة إلى $5$ قطع متقايسة نعيّن $5$ خطوات، ثمّ نرسم من الموازيات:',
              options: ['$4$', '$5$', '$6$'],
              correct: 0,
            },
            {
              q: '$[AB]$ قُسّمت إلى $9$ قطع متقايسة. النسبة $\\dfrac{AM_4}{AB}$ تساوي:',
              options: ['$\\dfrac{4}{9}$', '$\\dfrac{4}{5}$', '$\\dfrac{5}{9}$'],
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
        title: 'نقطة تقسم قطعة بنسبة معلومة',
        summary: `على موازيين يشملان طرفي القطعة أعيّن بفتحة واحدة ${ltr('p')} علامة من الطرف الأوّل و ${ltr('q')} علامة من الثاني، وأصل آخر علامتين: جهتان مختلفتان تعطيان نقطة من القطعة، والجهة نفسها نقطة خارجها من جهة الحدّ الأصغر.`,
        memo: {
          rule: `\\dfrac{MA}{MB}=\\dfrac{p}{q}\\ \\Rightarrow\\ \\dfrac{AM}{AB}=${R('\\dfrac{p}{p+q}')}`,
          hook: 'جهتان مختلفتان لنقطة بين الطرفين، والجهة نفسها لنقطة خارجهما',
          example: `\\dfrac{MA}{MB}=${fr(M.p, M.q)}\\ \\Rightarrow\\ AM=${tex(MW)}\\times ${RV.AB}=${R(tex(AM))}`,
          trap: `$\\dfrac{MA}{MB}$ نسبة جزأين لا نسبة الجزء إلى الكلّ، والعلامات لا تُقلب: ${ltr('p')} من ${ltr('A')} و ${ltr('q')} من ${ltr('B')}.`,
          exam: 'أرسم موازيين من طرفي القطعة، أعيّن عليهما العلامات بفتحة واحدة، أصل آخر علامتين، ثمّ أبرّر بخاصية طالس وأحسب الطولين.',
          chip: '\\dfrac{AM}{AB}=\\dfrac{p}{p+q}',
          quiz: [
            {
              q: '$\\dfrac{MA}{MB} = \\dfrac{7}{8}$ و $M$ بين $A$ و $B$. النسبة $\\dfrac{AM}{AB}$ تساوي:',
              options: ['$\\dfrac{7}{15}$', '$\\dfrac{7}{8}$', '$\\dfrac{8}{15}$'],
              correct: 0,
            },
            {
              q: '$N$ من $(AB)$ خارج $[AB]$ و $\\dfrac{NA}{NB} = \\dfrac{8}{3}$. النقطة $N$ تقع:',
              options: ['بعد $B$', 'قبل $A$', 'بين $A$ و $B$'],
              correct: 0,
            },
          ],
        },
      },
    ],
    3: [
      {
        id: K3,
        type: 'regles',
        title: 'إنشاء قطعة طولها معلوم',
        summary: `لطول ${ltr('x')} حيث $\\dfrac{a}{b} = \\dfrac{c}{x}$: على نصف مستقيم أوّل أعيّن ${ltr('a')} ثمّ ${ltr('b')} من رأسه، وعلى الثاني ${ltr('c')}، أصل طرف ${ltr('c')} بطرف ${ltr('a')}، ومن طرف ${ltr('b')} أرسم موازيًا يعيّن ${ltr('x')}. وطول لا تعطيه عقدة يُرسم وترًا لمثلّث قائم.`,
        memo: {
          rule: `\\dfrac{a}{b}=\\dfrac{c}{x}\\ \\Rightarrow\\ x=${R('\\dfrac{b\\times c}{a}')}`,
          hook: 'نصل طرف c بطرف a، والموازي من طرف b',
          example: `\\dfrac{${T.R1.a}}{${T.R1.b}}=\\dfrac{${T.R1.c}}{x}\\ \\Rightarrow\\ x=${R(tex(TN.R1.x))}`,
          trap: `وصل طرف ${ltr('c')} بطرف ${ltr('b')} يعطي الجداء المقلوب ${ltr('a × c ÷ b')}.`,
          exam: 'أرسم نصفي مستقيم من نقطة واحدة، أعيّن الأطوال الثلاثة، أصل النقطتين وأرسم الموازي، ثمّ أبرّر بخاصية طالس.',
          chip: 'x=\\dfrac{b\\times c}{a}',
          quiz: [
            {
              q: '$\\dfrac{4}{10} = \\dfrac{6}{x}$ ، إذن $x$ يساوي:',
              options: ['$15$', '$\\dfrac{12}{5}$', '$12$'],
              correct: 0,
            },
            {
              q: 'وتر مثلّث قائم ضلعاه $2$ و $3$ طوله:',
              options: ['$\\sqrt{13}$', '$5$', '$\\sqrt{5}$'],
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
 * lesson 1's grid: columns at 17 / 50 / 83, rows 17 apart, so that every link label (at the middle of its link) stays
 * 8.5 % from the rows above and below.
 */
// rows 9 / 26 / 43 / 60 / 77 / 94 (17 apart: a link label 8,5 from each row): the first card's name wraps on two lines under its kind (three in all), and at 5 %
// its top was cut by the map's edge (the trainer walk, 2026-11-29)
const POSITIONS = {
  taqsim: [50, 9],
  tabrir: [17, 26],
  fatha: [50, 26],
  alamat: [83, 26],
  muwaziyan: [50, 43],
  jihatan: [17, 60],
  'juz-kull': [50, 60],
  'maqluba-nisba': [83, 60],
  fithaghuris: [17, 77],
  rabi: [50, 77],
  'ghayr-natiq': [17, 94],
  khulasa: [50, 94],
  maqluba: [83, 94],
};

export const KNOWLEDGE = { graph: KNOWLEDGE_GRAPH, modules: LESSON_KNOWLEDGE.modules, positions: POSITIONS };
