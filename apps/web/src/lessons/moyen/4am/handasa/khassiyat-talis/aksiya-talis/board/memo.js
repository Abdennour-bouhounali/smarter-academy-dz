/**
 * « مذكّرة الدرس » WRITTEN for `aksiya-talis` (CLASS_SESSION.md §2quater) — the model and its parts:
 * `features/classSession/lessonMemos.js`. Every number is checked by a test (`board.test.js`). Own wording: nothing is
 * quoted from the textbook, no line of the exercise bank. Reached only through the lesson's pack (`lesson.pack.js ›
 * board.memo`). The board's figures are read from `script.js › BOARD` (one place). Fields drawn as plain text by
 * `BoardMemo.jsx` (goal, idea, trap, can, stands, the openings, the phases, the sequence, next) hold no formula; the
 * others may. ONE NUMBER A LINE where a line is data; a sentence is built from them.
 *
 * Each opening CARRIES its figure (`figure`, the data of a bank sheet's `statement.figure`, drawn by the practice space's
 * StatementFigure — `MemoFigures.jsx`): the tent is the board's own (`script.js › FIGURES`), the garden shears and the
 * corner shelves are drawn here to scale from their numbers.
 */
import { over, read, tex, times, write } from '../../../../../../common/gameworld/kit/exact';
import { BOARD, FIGURES, side } from './script';

const { tent: T, pipes: P } = BOARD;
const F = (p, q) => `\\dfrac{${tex(p)}}{${tex(q)}}`;
const frac = (x) => {
  const r = read(x);
  return r.d === 1n ? `${r.n}` : F(String(r.n), String(r.d));
};
const w = (x) => write(x);

/** The tent and the pipes of the board, computed. */
const tk = w(over(T.SM, T.SA));
const pp = { right: w(times(P.OC, P.OB)), partner: w(times(P.OA, P.OD)) };

/** The two openings the board does not play: garden shears (a butterfly), two shelves in a corner (rounding). */
export const SHEARS = {
  OA: '72',
  OB: '40',
  OC: '27',
  OD: '15',
};
export const SHELF = {
  OA: '44',
  OC: '53',
  OB: '49',
  OD: '59',
};
const deg = (a) => [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
const num = (x) => Number(write(x).replace(',', '.'));
const go = (u, d) => [u[0] * num(d), u[1] * num(d)];

/** The shears: the blades' tips A and B on one side of the pivot O, the handles' ends C and D on the other. */
const blade1 = deg(14);
const blade2 = deg(-14);
const SHEARS_FIGURE = {
  points: {
    O: [0, 0],
    A: go(blade1, SHEARS.OA),
    B: go(blade2, SHEARS.OB),
    C: go(blade1, `-${SHEARS.OC}`),
    D: go(blade2, `-${SHEARS.OD}`),
  },
  segments: [
    side('O', 'A', SHEARS.OA, { labelSide: 1 }),
    side('O', 'B', SHEARS.OB, { labelSide: -1 }),
    side('O', 'C', SHEARS.OC, { labelSide: -1 }),
    side('O', 'D', SHEARS.OD, { labelSide: 1 }),
    side('A', 'B', null, { tone: 'indigo' }),
    side('C', 'D', null, { tone: 'indigo' }),
  ],
  labels: { O: 'n' },
  ariaLabel: 'مقصّ حديقة: الشفرتان والمقبضان يتقاطعان في المحور O',
};
/** The shelves: two walls meeting at the corner O, two shelves [AB] and [CD] across them. */
const wall1 = deg(0);
const wall2 = deg(70);
const SHELF_FIGURE = {
  points: {
    O: [0, 0],
    A: go(wall1, SHELF.OA),
    C: go(wall1, SHELF.OC),
    B: go(wall2, SHELF.OB),
    D: go(wall2, SHELF.OD),
  },
  segments: [
    side('O', 'A', SHELF.OA, { labelSide: -1 }),
    side('O', 'C', SHELF.OC, { labelSide: 1 }),
    side('O', 'B', SHELF.OB, { labelSide: 1 }),
    side('O', 'D', SHELF.OD, { labelSide: -1 }),
    side('A', 'B', null, { tone: 'indigo' }),
    side('C', 'D', null, { tone: 'indigo' }),
  ],
  labels: { O: 'sw' },
  ariaLabel: 'جداران يلتقيان في الركن O، ورفّان [AB] و [CD] بينهما',
};

/** The opening situations a teacher may choose from, each with its figure. */
const OPENINGS = [
  {
    id: 'tent',
    kind: 'thales',
    board: true,
    title: 'خيط في خيمة السوق',
    figure: FIGURES.tent,
    story: `خيمة في السوق عموداها ينزلان من القمّة إلى الأرض، طولاهما ${T.SA} سم و ${T.SB} سم. يُشَدّ خيط بين العمودين على بعد ${T.SM} سم من القمّة على الأوّل و ${T.SN} سم على الثاني.`,
    ask: 'هل يوازي الخيط الأرض؟ وماذا لو ثُبّت أحد طرفيه فوق القمّة؟',
    why: 'هي وضعية «الدرس على السبّورة»: التلميذ يعرف أنّ التوازي يعطي نسبًا متساوية، وهنا يُسأل العكس، ثمّ يرى أنّ النسب وحدها لا تكفي.',
    expect: 'يحسب كثيرون النسبتين فيجدونهما متساويتين ويقولون متوازيان في الحالتين؛ ويسأل أحدهم أين يقع الطرف الثاني.',
  },
  {
    id: 'shears',
    kind: 'thales',
    board: false,
    title: 'مقصّ الحديقة',
    figure: SHEARS_FIGURE,
    story: `مقصّ حديقة مفتوح: من المحور إلى طرفَي الشفرتين ${SHEARS.OA} سم و ${SHEARS.OB} سم، ومن المحور إلى طرفَي المقبضين في الجهة الأخرى ${SHEARS.OC} سم و ${SHEARS.OD} سم.`,
    ask: 'هل الخطّ بين طرفَي الشفرتين يوازي الخطّ بين طرفَي المقبضين؟',
    why: 'تضع العكس في وضعية الفراشة: النقط من جهتين مختلفتين للمحور، والترتيب هو نفسه على المستقيمين.',
    expect: 'يقرن بعضهم طول شفرة بطول المقبض الآخر؛ ويجد آخرون النسبتين متساويتين فيستنتجون التوازي.',
  },
  {
    id: 'shelf',
    kind: 'thales',
    board: false,
    title: 'رفّان في الركن',
    figure: SHELF_FIGURE,
    story: `جداران يلتقيان في ركن الغرفة. رفّ أوّل يُثبَّت على بعد ${SHELF.OA} سم من الركن على الجدار الأوّل و ${SHELF.OB} سم على الثاني، ورفّ ثانٍ على بعد ${SHELF.OC} سم و ${SHELF.OD} سم.`,
    ask: 'هل الرفّان متوازيان؟ وهل تكفي القيمتان المقرّبتان لنحكم؟',
    why: 'النسبتان تتقاربان حتى تتساوى قيمتاهما المقرّبتان إلى الجزء من عشرة: المقارنة بالضرب وحدها تحسم.',
    expect: 'يقرّب أغلبهم النسبتين فيجد العدد نفسه ويقول متوازيان؛ ويضرب أحدهم فيجد جداءين مختلفين.',
  },
];

export const MEMO = {
  title: 'الخاصية العكسية لخاصية طالس وإثبات التوازي',
  // ── the one page for the desk ──
  glance: {
    goal: 'في نهاية الحصّة يبرهن التلميذ على توازي مستقيمين بنسبتين متساويتين من نقطة التقاطع والنقط بالترتيب نفسه، ويقرأ الترتيب على الشكل، ويبرهن على عدم التوازي بمقارنة النسبتين مقارنة مضبوطة.',
    idea: 'النسبتان المتساويتان من نقطة التقاطع لا تكفيان وحدهما: يجب أن تكون النقط بالترتيب نفسه على المستقيمين. ونحكم على تساوي النسبتين بالجداءين المتصالبين أو بالكسرين مختزلين، لا بقيمتين مقرّبتين. وإذا اختلفت النسبتان فالمستقيمان غير متوازيين.',
    trap: 'أن يستنتج التلميذ التوازي من نسبتين متساويتين ونقطة في الجهة الأخرى، أو يستعمل النسبة الثالثة، أو يقارن قيمتين مقرّبتين، أو يضرب العددين غير المتقابلين، أو يكتب الخاصية المباشرة سببًا للتوازي.',
    minutes: [
      { moment: 'start', label: 'اختبار البداية', min: 7 },
      { moment: 'revise', label: 'مراجعة القواعد', min: 5 },
      { moment: 'lesson', label: 'الدرس على السبّورة', min: 25 },
      { moment: 'end', label: 'اختبار النهاية', min: 8 },
    ],
    three: [
      `لماذا يوازي الخيط الأرض حين $${F(T.SM, T.SA)} = ${F(T.SN, T.SB)}$ والطرفان تحت القمّة، ولا يوازيها حين يكون أحدهما فوقها؟`,
      `لماذا لا تكفي $${F(P.OC, P.OA)} \\approx ${F(P.OD, P.OB)}$ لنقول إنّ الأنبوبين متوازيان؟`,
      `لماذا يبرهن $${tex(pp.right)} \\neq ${tex(pp.partner)}$ أنّ الأنبوبين غير متوازيين؟`,
    ],
  },
  // ── goal and success criteria: what can be SEEN or HEARD ──
  criteria: [
    {
      can: 'يبرهن على توازي مستقيمين بالخاصية العكسية: نسبتان متساويتان من نقطة التقاطع، والنقط بالترتيب نفسه.',
      see: `يكتب $\\dfrac{SM}{SA} = ${F(T.SM, T.SA)} = ${frac(tk)}$ و $\\dfrac{SN}{SB} = ${F(T.SN, T.SB)} = ${frac(tk)}$، والنقط بالترتيب نفسه، إذن $(MN) \\parallel (AB)$.`,
    },
    {
      can: 'يتحقّق من استقامية النقط وترتيبها على المستقيمين المتقاطعين قبل أن يستنتج.',
      see: 'يقول: «النقطة $N$ فوق القمّة والنقطة $M$ تحتها: ليست بالترتيب نفسه، فلا نستنتج التوازي».',
    },
    {
      can: 'يبرهن على عدم توازي مستقيمين بنسبتين غير متساويتين، يقارنهما مقارنة مضبوطة.',
      see: `يكتب $${tex(P.OC)} \\times ${tex(P.OB)} = ${tex(pp.right)}$ و $${tex(P.OA)} \\times ${tex(P.OD)} = ${tex(pp.partner)}$، و $${tex(pp.right)} \\neq ${tex(pp.partner)}$، إذن $(AB)$ و $(CD)$ غير متوازيين.`,
    },
  ],
  stands:
    'خاصية طالس في الوضعيتين من الدرس السابق، والكسور المتساوية واختزالها، والرابع المتناسب والجداء المتصالب، وترتيب النقط على مستقيم.',
  // ── several opening situations ──
  openings: OPENINGS,
  // ── the hour, as « حصّة القسم » runs it: launch → explore → summarize ──
  phases: [
    {
      moment: 'start',
      name: 'اختبار البداية',
      min: 7,
      aim: 'أين القسم قبل الدرس؟',
      teacher: 'يُعطي الفأرة للتلميذ الذي حان دوره، ولا يصحّح بعد.',
      class: 'كلّ تلميذ يجيب باسمه؛ الفِرق تجمع نقاطها.',
      watch: 'الكسور المتساوية والرابع المتناسب: إن تعثّر نصف القسم فيهما، أطل المراجعة.',
    },
    {
      moment: 'revise',
      name: 'مراجعة القواعد',
      min: 5,
      aim: 'نستحضر ما سنحتاجه.',
      teacher: 'يختار قارئًا أو يقرأ هو؛ يطلب مثالًا قبل أن يُظهر المثال.',
      class: 'يقرؤون القاعدة ويعطون مثالًا من عندهم.',
      watch: 'كسران متساويان: هل يختزلهما التلميذ أم يطرح الفرق نفسه من الحدّين؟',
    },
    {
      moment: 'lesson',
      name: 'الدرس على السبّورة',
      min: 25,
      aim: 'القسم يحكم على كلّ شكل قبل أن يتحقّق، ثمّ يبرّر حكمه، وبعد ذلك فقط يأخذ كلّ مفتاح اسمه.',
      teacher:
        'يسأل قبل كلّ تحقّق: «من يحكم؟ ولماذا؟»؛ لا يعطي الخاصية؛ يطلب أن يُقرأ الترتيب على الشكل وأن تُقارن النسبتان دون تقريب.',
      class: 'يحكمون على الخيط والأنبوبين، ويرون أيّ حكم يوافق الشكل؛ وبعد ذلك فقط يأخذ المفتاح اسمه.',
      watch: 'من يكتفي بالنسبتين: اطلب منه أن يقول أين تقع كلّ نقطة بالنسبة إلى القمّة.',
    },
    {
      moment: 'end',
      name: 'اختبار النهاية',
      min: 8,
      aim: 'ماذا غيّرت الحصّة؟',
      teacher: 'يقارن «في بداية الحصّة / الآن»، ويسمّي من استدرك.',
      class: 'يجيبون عن أسئلة الدرس الجديد.',
      watch: 'الكفاءة التي بقيت ضعيفة تصير واجب الغد.',
    },
  ],
  // ── what students will likely say or do, and the question for each ──
  anticipated: [
    {
      kind: 'right',
      says: `«$${F(T.SM, T.SA)} = ${F(T.SN, T.SB)} = ${frac(tk)}$ والنقط بالترتيب نفسه، إذن الخيط يوازي الأرض».`,
      assess: 'لماذا ذكرت الترتيب؟ ماذا لو لم تذكره؟',
      advance: 'ارسم وضعية تتساوى فيها النسبتان ولا يتوازى المستقيمان.',
    },
    {
      kind: 'right',
      says: `«$${tex(P.OC)} \\times ${tex(P.OB)} = ${tex(pp.right)}$ و $${tex(P.OA)} \\times ${tex(P.OD)} = ${tex(pp.partner)}$: الأنبوبان غير متوازيين».`,
      assess: 'لماذا يكفي أن يختلف الجداءان؟',
      advance: 'أين نضع $D$ على الأنبوب الثاني لكي يتوازى الأنبوبان؟',
    },
    {
      kind: 'miss',
      says: '«النسبتان متساويتان، إذن الخيط يوازي الأرض» — والطرف $N$ فوق القمّة.',
      assess: 'أين تقع $M$ بالنسبة إلى القمّة؟ وأين تقع $N$؟',
      advance: 'ارسم المستقيم $(MN)$ كاملًا: هل يبقى على بعد واحد من الأرض؟',
    },
    {
      kind: 'miss',
      says: `«$${F(P.OC, P.OA)} \\approx ${F(P.OD, P.OB)}$، القيمتان المقرّبتان متساويتان، إذن متوازيان».`,
      assess: 'هل العددان المقرّبان هما الكسران نفسهما؟',
      advance: 'اكتب الكسرين على مقام واحد: هل يتساوى البسطان؟',
    },
    {
      kind: 'miss',
      says: `«$${tex(P.OC)} \\times ${tex(P.OD)}$ و $${tex(P.OA)} \\times ${tex(P.OB)}$ مختلفان، إذن غير متوازيين».`,
      assess: 'أيّ الأطوال في بسط النسبتين؟ وأيّها في مقاميهما؟',
      advance: 'اكتب المساواة بين الكسرين، ثمّ اضرب كلّ بسط في مقام الكسر الآخر.',
    },
    {
      kind: 'miss',
      says: '«حسب خاصية طالس، المستقيمان متوازيان».',
      assess: 'خاصية طالس تبدأ من التوازي: هل كان التوازي معطى هنا؟',
      advance: 'ما الذي نعرفه وما الذي نريد أن نثبته؟ رتّب السطرين.',
    },
  ],
  // ── which answers go on the board, in what order, and the link between them ──
  sequence: [
    'أوّلًا خيط الخيمة: نسبتان متساويتان من القمّة والطرفان تحتها، فيوازي الخيط الأرض.',
    'ثمّ الأطوال نفسها والطرف فوق القمّة: النسبتان متساويتان ولا توازي، فالترتيب شرط ثانٍ.',
    'نسمّي: الخاصية العكسية لخاصية طالس، والنقط بالترتيب نفسه.',
    'ثمّ الأنبوبان عند الصمّام: يبدوان متوازيين، والكسران على مقام واحد مختلفان.',
    'ثمّ التلميذ الذي قرّب: القيمتان المقرّبتان متساويتان والجداءان مختلفان.',
    'نسمّي: المقارنة المضبوطة بالجداءين المتصالبين، وإثبات عدم التوازي.',
  ],
  connect: `إذا كانت النقط $O$ ، $A$ ، $C$ والنقط $O$ ، $B$ ، $D$ في استقامية وبالترتيب نفسه، وكانت $\\dfrac{OC}{OA} = \\dfrac{OD}{OB}$ ، فإنّ $(AB) \\parallel (CD)$. وإذا كانت $\\dfrac{OC}{OA} \\neq \\dfrac{OD}{OB}$ ، والنسبتان قورنتا بالضرب، فالمستقيمان غير متوازيين: في الأنبوبين $${tex(pp.right)} \\neq ${tex(pp.partner)}$.`,
  // ── what is written, the short check, support and extension ──
  written: [
    `النقط $S$ ، $M$ ، $A$ والنقط $S$ ، $N$ ، $B$ في استقامية وبالترتيب نفسه، و $${F(T.SM, T.SA)} = ${F(T.SN, T.SB)} = ${frac(tk)}$، إذن $(MN) \\parallel (AB)$ حسب الخاصية العكسية لخاصية طالس.`,
    `$${tex(P.OC)} \\times ${tex(P.OB)} = ${tex(pp.right)}$ و $${tex(P.OA)} \\times ${tex(P.OD)} = ${tex(pp.partner)}$، و $${tex(pp.right)} \\neq ${tex(pp.partner)}$، إذن $\\dfrac{OC}{OA} \\neq \\dfrac{OD}{OB}$ و $(AB)$ و $(CD)$ غير متوازيين.`,
  ],
  exit: [
    {
      q: 'في المثلث $ABC$ ، $M$ من $[AB]$ و $N$ من $[AC]$ ، مع $AM = 6$ و $AB = 15$ و $AN = 8$ و $AC = 20$ . هل $(MN) \\parallel (BC)$؟',
      a: '$\\dfrac{6}{15} = \\dfrac{2}{5}$ و $\\dfrac{8}{20} = \\dfrac{2}{5}$ ، والنقط بالترتيب نفسه، إذن $(MN) \\parallel (BC)$.',
    },
    {
      q: 'النقط $E$ و $O$ و $G$ في استقامية، والنقط $F$ و $O$ و $H$ في استقامية، مع $OE = 7$ و $OG = 11$ و $OF = 9$ و $OH = 14$ . هل $(EF) \\parallel (GH)$؟',
      a: '$11 \\times 9 = 99$ و $7 \\times 14 = 98$ ، و $99 \\neq 98$ ، إذن $(EF)$ و $(GH)$ غير متوازيين.',
    },
    {
      q: 'النقط $A$ ، $O$ ، $C$ في استقامية والنقط $B$ ، $O$ ، $D$ في استقامية، و $\\dfrac{OC}{OA} = \\dfrac{OD}{OB}$ ، لكنّ $C$ من جهة $A$ و $D$ من الجهة الأخرى لـ $O$ بالنسبة إلى $B$ . هل $(AB) \\parallel (CD)$؟',
      a: 'لا: النقط ليست بالترتيب نفسه على المستقيمين، فلا تنطبق الخاصية العكسية، والمستقيمان غير متوازيين.',
    },
  ],
  support: [
    'اكتب كلّ نسبة طولًا من نقطة التقاطع على طول من نقطة التقاطع، على المستقيم نفسه.',
    'لوّن على الشكل النقط من كلّ جهة لنقطة التقاطع قبل أن تكتب النسبتين.',
    'لتقارن كسرين اضرب كلّ بسط في مقام الكسر الآخر، ولا تقرّب.',
  ],
  extend: [
    'في الأنبوبين، أين نضع $D$ على الأنبوب الثاني لكي يتوازى الأنبوبان؟ هل الجواب عدد طبيعي؟',
    'في الخيمة، هل يوجد موضع للطرف $N$ فوق القمّة، و $M$ تحتها، يجعل الخيط يوازي الأرض؟ لماذا؟',
    'جد على مستقيمين متقاطعين في $O$ أربع نقط تعطي نسبتين قيمتاهما المقرّبتان إلى $0{,}01$ متساويتان، والمستقيمان غير متوازيين.',
  ],
  next: 'الحصّة القادمة: «إنشاءات هندسية وتطبيقات خاصية طالس» — كيف نقسم قطعة مستقيم إلى أجزاء متساوية بالمسطرة والبركار؟',
};
