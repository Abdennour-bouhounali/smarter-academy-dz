/**
 * « مذكّرة الدرس » WRITTEN for this lesson (CLASS_SESSION.md §2quater) — the model and its parts:
 * `features/classSession/lessonMemos.js`. Every number is checked by a test (`board.test.js`). Own wording: nothing is
 * quoted from the textbook, no line of the exercise bank. Reached only through the lesson's pack (`lesson.pack.js ›
 * board.memo`). The board's numbers are read from `script.js › BOARD` (one place). Fields drawn as plain text by
 * `BoardMemo.jsx` (goal, idea, trap, can, stands, the openings, the phases, the sequence, next) hold no formula; the
 * others may. ONE NUMBER A LINE where a line is data; a sentence is built from them.
 *
 * Each opening CARRIES its figure (`figure`, drawn by the practice space's StatementFigure — `MemoFigures.jsx`): the
 * fence is the board's own (`script.js › FIGURES`); the ribbon and the map are drawn here by the board's own makers.
 */
import { counted } from '../../../../../../common/gameworld/kit/authoring/numbers';
import { fourthOf, hypSquare, over, ratioPoint, share, tex, times } from '../world/math';
import { BOARD, FIGURES, PROOF, fanFigure, raysFigure } from './script';

const { fence: FE, road: RD, tank: TK, plan: PL, yard: YD } = BOARD;
const { fe, rd, tk, pl, yd } = PROOF;
const F = (p, q) => `\\dfrac{${p}}{${q}}`;
/** Metres agreed with their number (« 3 أمتار », « 30 مترًا ») — never glued by hand (defects.md B11). */
const METRES = ['متر واحد', 'متران', 'أمتار', 'مترًا', 'متر'];
const m = (x) => counted(Number(x), METRES);

/** The two openings the board does not play: a ribbon cut in three with a ruler marked in millimetres, a map's scale. */
const RIBBON = {
  L: '31',
  n: 3,
  step: '7',
};
const MAP = {
  a: '20',
  b: '17',
  c: '14',
};
/** The ribbon's third, in millimetres: no mark of the ruler gives it. */
const ribbonMm = share(times(RIBBON.L, '10'), RIBBON.n);
const mapX = fourthOf(MAP);
const RIBBON_FIGURE = fanFigure({ ...RIBBON, aria: 'شريط [AB]، ونصف مستقيم من A عليه ثلاث خطوات متساوية، وموازيات' });
const MAP_FIGURE = raysFigure({ ...MAP, aria: 'نصفا مستقيم من O: (CE) والموازي له من D يقطع [Oy) في F' });

/** The opening situations a teacher may choose from, each with its figure. */
const OPENINGS = [
  {
    id: 'fence',
    kind: 'construction',
    board: true,
    title: 'سياج بلا شريط قياس',
    figure: FIGURES.fence,
    story: `بستانيّ يريد أن يقسم سياجًا مستقيمًا طوله ${m(FE.AB)} إلى أربع قطع متساوية، وليس معه إلّا حبل ووتد ومسطرة غير مدرّجة.`,
    ask: 'أين يغرس الأوتاد؟ وكيف يتأكّد أنّ القطع متساوية دون أن يقيس؟',
    why: 'هي وضعية «الدرس على السبّورة»: الطول لا يُقسم على عدد القطع قسمة يقرؤها الحبل، فيصير الإنشاء ضرورة.',
    expect: `يقترح بعضهم أن يأخذ الخطوة نفسها على السياج، ويقسم آخرون فيجدون ${fe.part}، ثمّ يسألون كيف يُرسم هذا الطول.`,
  },
  {
    id: 'ribbon',
    kind: 'construction',
    board: false,
    title: 'شريط القماش',
    figure: RIBBON_FIGURE,
    story: `خيّاطة تقصّ شريطًا طوله ${RIBBON.L} سم إلى ثلاث قطع متساوية، ومسطرتها مدرّجة بالمليمتر.`,
    ask: 'عند أيّ تدريجة تقصّ أوّل قطعة؟',
    why: 'الثلث لا يقع على تدريجة: المسطرة لا تكفي، والإنشاء يعطي النقطة بالضبط.',
    expect: 'يقسم بعضهم فيجد عددًا لا ينتهي، ويقترح آخرون التقريب؛ ويُسأل: هل تتساوى القطع إذن؟',
  },
  {
    id: 'map',
    kind: 'fourth',
    board: false,
    title: 'مخطّط بيت',
    figure: MAP_FIGURE,
    story: `على مخطّط بيت، حائط طوله ${MAP.a} م رُسم ${MAP.b} سم، وحائط آخر طوله ${MAP.c} م.`,
    ask: 'كم سنتيمترًا يُرسم الحائط الآخر؟ وكيف نرسمه دون حساب؟',
    why: 'تفتح إنشاء الطول المعلوم: نصفا مستقيم وموازٍ يرسمان الرابع المتناسب مباشرة.',
    expect: 'يطرح بعضهم الفرق بين الحائطين، ويقلب آخرون النسبة؛ ويُسأل: هل يكون الرسم أطول من الحائط؟',
  },
];

export const MEMO = {
  title: 'إنشاءات هندسية وتطبيقات خاصية طالس',
  // ── the one page for the desk ──
  glance: {
    goal: 'في نهاية الحصّة يقسم التلميذ قطعة إلى قطع متقايسة بالمسطرة غير المدرّجة والمدوّر ويبرّر ذلك بخاصية طالس، ويعيّن نقطة تقسم قطعة بنسبة معلومة داخلها وخارجها، وينشئ قطعة طولها معلوم بنسبة كسرية أو غير ناطقة.',
    idea: 'كلّ إنشاء من الثلاثة شكل طالس نرسمه بأيدينا: خطوات متساوية على نصف مستقيم تنتقل إلى القطعة بالموازيات، وعلامات على موازيين تعطي النقطة بالنسبة المطلوبة، ونصفا مستقيم وموازٍ يعطيان الطول. والطول الذي لا تعطيه عقدة يُرسم وترًا لمثلّث قائم.',
    trap: 'أن يرسم التلميذ موازيًا من العلامة الموصولة بالطرف، أو يأخذ الخطوة على نصف المستقيم طولًا للقطعة، أو يقلب العلامات بين الموازيين، أو يأخذ نسبة الجزأين نسبة الجزء إلى الكلّ، أو يضع النقطة الخارجية في غير جهتها، أو يجمع الضلعين بدل مربّعيهما.',
    minutes: [
      { moment: 'start', label: 'اختبار البداية', min: 7 },
      { moment: 'revise', label: 'مراجعة القواعد', min: 5 },
      { moment: 'lesson', label: 'الدرس على السبّورة', min: 25 },
      { moment: 'end', label: 'اختبار النهاية', min: 8 },
    ],
    three: [
      `لماذا يقع أوّل وتد على بعد $${F(FE.AB, FE.n)} = ${tex(fe.part)}$ من بداية السياج، لا على بعد الخطوة $${FE.step}$؟`,
      `لماذا يبعد المصباح $PM = ${F(RD.M.p, RD.M.p + RD.M.q)} \\times ${RD.PQ} = ${tex(rd.pt.MA)}$، لا $${F(RD.M.p, RD.M.q)} \\times ${RD.PQ}$؟`,
      `لماذا يكون رسم الحائط $OF = ${F(`${PL.b} \\times ${PL.c}`, PL.a)} = ${tex(pl.x)}$ أقصر من $OE$؟`,
    ],
  },
  // ── goal and success criteria: what can be SEEN or HEARD ──
  criteria: [
    {
      can: 'يقسم قطعة إلى قطع متقايسة بنصف مستقيم مساعد وموازيات، ويصل العلامة الأخيرة بالطرف.',
      see: 'لخمس قطع يعيّن $5$ خطوات، يصل $P_5$ بـ $B$ ويرسم $4$ موازيات، ويكتب $\\dfrac{AM_k}{AB} = \\dfrac{k}{5}$.',
    },
    {
      can: 'يعيّن نقطة تقسم قطعة بنسبة معلومة، بين طرفيها أو خارجها، بموازيين مدرّجين بفتحة واحدة.',
      see: `لـ $\\dfrac{MP}{MQ} = ${F(RD.M.p, RD.M.q)}$ يضع $${RD.M.p}$ علامات و $${RD.M.q}$ في جهتين مختلفتين، ويكتب $PM = ${F(RD.M.p, RD.M.p + RD.M.q)} \\times ${RD.PQ} = ${tex(rd.pt.MA)}$.`,
    },
    {
      can: 'ينشئ قطعة طولها رابع متناسب أو طول غير ناطق، ويبرّر الإنشاء بخاصية طالس أو بخاصية فيثاغورس.',
      see: `يكتب $OF = ${F(`${PL.b} \\times ${PL.c}`, PL.a)} = ${tex(pl.x)}$، و $BC^2 = ${yd.sq}$ ثمّ $BC = \\sqrt{${yd.sq}}$.`,
    },
  ],
  stands:
    'خاصية طالس ووضعيتا الدرس الأوّل (المتداخلة والفراشة)، والرابع المتناسب والجداء المتصالب، وخاصية فيثاغورس في المثلّث القائم.',
  // ── several opening situations ──
  openings: OPENINGS,
  // ── the hour, as « حصّة القسم » runs it ──
  phases: [
    {
      moment: 'start',
      name: 'اختبار البداية',
      min: 7,
      aim: 'أين القسم قبل الدرس؟',
      teacher: 'يُعطي الفأرة للتلميذ الذي حان دوره، ولا يصحّح بعد.',
      class: 'كلّ تلميذ يجيب باسمه؛ الفِرق تجمع نقاطها.',
      watch: 'خاصية طالس والوتر: إن تعثّر نصف القسم فيهما، أطل المراجعة.',
    },
    {
      moment: 'revise',
      name: 'مراجعة القواعد',
      min: 5,
      aim: 'نستحضر ما سنحتاجه.',
      teacher: 'يختار قارئًا أو يقرأ هو؛ يطلب مثالًا قبل أن يُظهر المثال.',
      class: 'يقرؤون القاعدة ويعطون مثالًا من عندهم.',
      watch: 'أيّ طولين يتقابلان في النسب الثلاث، في المتداخلة وفي الفراشة.',
    },
    {
      moment: 'lesson',
      name: 'الدرس على السبّورة',
      min: 25,
      aim: 'القسم يقترح طولًا على كلّ شكل، ثمّ يبرّره بخاصية طالس، وبعد ذلك فقط يأخذ كلّ إنشاء اسمه.',
      teacher:
        'يسأل قبل كلّ تحقّق: «من يقترح؟ ولماذا؟»؛ لا يعطي الإنشاء؛ يطلب أن يُشار إلى المثلّث الذي فيه الموازيات.',
      class: 'يقترحون أطوالًا، ويبحثون عن المثلّث أو الفراشة في الشكل، ثمّ يرون أيّ اقتراح يوافق.',
      watch: 'من يقرأ الخطوة على نصف المستقيم طولًا للقطعة: اطلب منه أن يقارن الخطوتين على الشكل.',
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
      says: `«في المثلّث $AP_${FE.n}B$ الموازيات تعطي $\\dfrac{AM_1}{AB} = ${F(1, FE.n)}$، إذن $AM_1 = ${F(FE.AB, FE.n)} = ${tex(fe.part)}$».`,
      assess: 'لماذا يحقّ لك أن تكتب هذه النسبة؟ أين المستقيمان المتوازيان؟',
      advance: 'ولو أخذنا خطوة أطول على نصف المستقيم: هل يتغيّر شيء على السياج؟',
    },
    {
      kind: 'right',
      says: `«الطريق $${RD.M.p} + ${RD.M.q} = ${rd.parts}$ جزءًا، إذن $PM = ${RD.M.p} \\times ${tex(rd.one)} = ${tex(rd.pt.MA)}$».`,
      assess: 'لماذا تُجمع علامات الموازيين هنا، ولماذا تُطرح للخزّان؟',
      advance: 'وأين تقع النقطة لو كانت العلامات في جهة واحدة؟',
    },
    {
      kind: 'miss',
      says: `«الوتد الأوّل على بعد $${FE.step}$، الخطوة نفسها».`,
      assess: 'كم مرّة تدخل الخطوة في السياج كلّه؟ وهل يبقى شيء؟',
      advance: 'أيّ طولين يتقابلان في المثلّث الذي رسمناه؟',
    },
    {
      kind: 'miss',
      says: `«$PN = ${F(TK.N.p, TK.N.q)} \\times ${RD.PQ} = ${tex(tk.juz)}$».`,
      assess: 'هل النسبة المعطاة نسبة جزء إلى الطريق كلّه، أم نسبة بعدين عن نقطة واحدة؟',
      advance: 'كم جزءًا يساوي الطريق نفسه بين العلامات؟',
    },
    {
      kind: 'miss',
      says: '«نصل النقطة الأخرى من نصف المستقيم الأوّل فنجد طول الرسم».',
      assess: 'هل يكون الرسم عندئذ أصغر من الحائط كما يجب؟',
      advance: 'اكتب النسبتين: أيّ طول يقابل أيّ طول؟',
    },
    {
      kind: 'miss',
      says: `«الممرّ $${YD.AB} + ${YD.AC} = ${yd.sum}$ مترًا».`,
      assess: 'هل يكون الوتر أطول من مجموع الضلعين أم أقصر منه؟',
      advance: 'ما الخاصية التي تربط الوتر بالضلعين في المثلّث القائم؟',
    },
  ],
  // ── which answers go on the board, in what order, and the link between them ──
  sequence: [
    'أوّلًا السياج: خطوات متساوية على نصف مستقيم، العلامة الأخيرة توصل بالطرف، والموازيات تنقل التساوي إلى السياج.',
    'نسمّي: تقسيم قطعة إلى قطع متقايسة.',
    'ثمّ الطريق: علامات على موازيين بفتحة واحدة؛ في جهتين مختلفتين تكون النقطة بين الطرفين، وفي الجهة نفسها خارجهما.',
    'نسمّي: نقطة تقسم قطعة بنسبة معلومة.',
    'ثمّ المخطّط والساحة: نصفا مستقيم وموازٍ يعطيان الطول، والطول الذي لا تعطيه عقدة وتر لمثلّث قائم.',
    'نسمّي: إنشاء قطعة طولها معلوم، ثمّ ننقل الإنشاءات الثلاثة على الكرّاس.',
  ],
  connect: `الإنشاءات الثلاثة شكل طالس واحد: في المثلّث $AP_nB$ ، $\\dfrac{AM_k}{AB} = \\dfrac{k}{n}$؛ وعلى الموازيين $\\dfrac{MP}{MQ} = \\dfrac{PF}{QE}$؛ وعلى نصفي المستقيم $\\dfrac{OD}{OC} = \\dfrac{OF}{OE}$. في السياج: $${F(1, FE.n)} \\times ${FE.AB} = ${tex(fe.part)}$.`,
  // ── what is written, the short check, support and extension ──
  written: [
    `$AM_1 = ${F(1, FE.n)} \\times ${FE.AB} = ${tex(fe.part)}$ و $AM_${FE.n - 1} = ${F(FE.n - 1, FE.n)} \\times ${FE.AB} = ${tex(times(over(String(FE.n - 1), String(FE.n)), FE.AB))}$.`,
    `$\\dfrac{MP}{MQ} = ${F(RD.M.p, RD.M.q)}$ إذن $PM = ${F(RD.M.p, RD.M.p + RD.M.q)} \\times ${RD.PQ} = ${tex(rd.pt.MA)}$؛ و $\\dfrac{NP}{NQ} = ${F(TK.N.p, TK.N.q)}$ إذن $PN = ${F(TK.N.p, TK.N.p - TK.N.q)} \\times ${RD.PQ} = ${tex(tk.pt.MA)}$.`,
    `$OF = ${F(`${PL.b} \\times ${PL.c}`, PL.a)} = ${tex(pl.x)}$؛ و $BC^2 = ${YD.AB}^2 + ${YD.AC}^2 = ${yd.sq}$.`,
  ],
  exit: [
    {
      q: 'نقسم القطعة $[AB]$ التي طولها $27$ إلى $6$ قطع متقايسة. كم موازيًا نرسم؟ وما الطول $AM_4$؟',
      a: '$6 - 1 = 5$ موازيات، و $AM_4 = \\dfrac{4}{6} \\times 27 = 18$.',
    },
    {
      q: 'النقطة $M$ من $[AB]$ حيث $\\dfrac{MA}{MB} = \\dfrac{5}{3}$ و $AB = 32$. احسب $AM$.',
      a: '$5 + 3 = 8$ أجزاء، إذن $AM = \\dfrac{5}{8} \\times 32 = 20$.',
    },
    {
      q: 'ننشئ القطعة $x$ حيث $\\dfrac{6}{10} = \\dfrac{9}{x}$. ما طولها؟',
      a: '$x = \\dfrac{10 \\times 9}{6} = 15$.',
    },
  ],
  support: [
    'ارسم المثلّث الذي فيه الموازيات بلون واحد قبل أن تكتب النسبة.',
    'عدّ الخطوات على نصف المستقيم: عددها عدد القطع، والموازيات أقلّ منها بواحد.',
    'على الموازيين: علامات الطرف الأوّل للحدّ الأوّل من النسبة، وعلامات الطرف الثاني للحدّ الثاني.',
  ],
  extend: [
    `على الطريق نفسه، أين تقع النقطة $K$ خارج $[PQ]$ حيث $\\dfrac{KP}{KQ} = ${F(RD.M.q, RD.M.p)}$؟`,
    `ارسم قطعة طولها $\\sqrt{${hypSquare(['2', '3'])}}$ ثمّ قطعة طولها $\\dfrac{1}{2}\\sqrt{${hypSquare(['2', '3'])}}$.`,
    'هل يمكن تقسيم قطعة إلى ثلاث قطع متقايسة بخطوة على نصف المستقيم أطول من القطعة نفسها؟',
  ],
  extendCheck: {
    // K: the same side, q < p, so K stands before P — 6 parts on 1 of difference: KP = 6 × PQ
    K: ratioPoint(RD.PQ, RD.M.q, RD.M.p, 'same'),
    root: hypSquare(['2', '3']),
  },
  next: 'الحصّة القادمة: «أدمج تعلّماتي» — وضعيات هندسية مركّبة نوظّف فيها خاصية طالس وعكسها وإنشاءاتها.',
};

/** The numbers of the two openings drawn here, for the test. */
export const MEMO_NUMBERS = { RIBBON, MAP, ribbonMm, mapX };
