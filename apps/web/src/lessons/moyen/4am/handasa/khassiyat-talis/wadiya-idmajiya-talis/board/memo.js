/**
 * « مذكّرة الدرس » WRITTEN for « أدمج تعلّماتي » of unit 9 « خاصية طالس » (CLASS_SESSION.md §2quater) — the model and its
 * parts: `features/classSession/lessonMemos.js`. NOT a lesson of keys: the hour is « حصّة القسم » with ONE mission
 * projected and solved by the whole class on paper: mission 1 in a first hour, mission 2 in a second (owner, 2026-11-29:
 * two missions per lesson). Every number of a mission is READ from the missions' own module
 * (`../missions/numbers.js`, never typed again here), and every number is checked by a test (`memo.test.js`).
 * Own wording: nothing is quoted from the textbook, no line of the exercise bank; the openings, the exit ticket, the
 * support and the extension use the platform's own numbers (none of the bank, none of another lesson's story —
 * `scripts/lesson-bank-numbers.mjs`). Each opening CARRIES its figure (the data of a bank sheet's `statement.figure`,
 * drawn by `MemoFigures.jsx`), to scale, « ? » on the length asked.
 * Fields drawn as plain text by `BoardMemo.jsx` (goal, idea, trap, can, stands, the openings, the phases, the sequence,
 * what a teacher asks back, support, extend, next) hold no formula, no Latin letter; the others may.
 */
import { M1S, M2S, minus, over, plus, tex, times, write } from '../missions/numbers';

/** No-break space BEFORE each comma between two formulas (a formula never breaks from its comma). */
const SEP = '\u00a0، ';
const t = (x) => tex(x);
const w = (x) => write(x);
const F = (p, q) => `\\dfrac{${p}}{${q}}`;
const at = (x, y) => [Number(write(x).replace(',', '.')), Number(write(y).replace(',', '.'))];
/** The length asked on a figure. */
const ASKED = '?';

// ───────────────────── the openings' own numbers (a shadow, a section) ─────────────────────
/** A stick and a lamp post at the same hour, on flat ground: the post's height from its shadow. */
const POST = { stick: '1,4', shadow: '1,6', ground: '12' };
POST.height = w(over(times(POST.ground, POST.stick), POST.shadow));
/** A cone (height H, radius R) and the tallest cylinder of radius r inside it: h from the axial section. */
const CONE = { H: '24', R: '12', r: '7' };
CONE.h = w(over(times(CONE.H, minus(CONE.R, CONE.r)), CONE.R));
/** The figures of the openings, to scale (units of the story; y upwards). */
const POST_FIGURE = {
  points: {
    P: [0, 0],
    T: at(0, POST.height),
    A: at(POST.ground, 0),
    B: at(minus(POST.ground, POST.shadow), 0),
    C: at(minus(POST.ground, POST.shadow), POST.stick),
  },
  segments: [
    { from: 'P', to: 'T', label: ASKED, tone: 'indigo', bold: true },
    { from: 'P', to: 'A', label: w(POST.ground) },
    { from: 'B', to: 'C', label: w(POST.stick) },
    { from: 'B', to: 'A', label: w(POST.shadow), labelSide: 1 },
    ['T', 'A'],
  ],
  rightAngles: [
    ['T', 'P', 'A'],
    ['C', 'B', 'A'],
  ],
  ariaLabel: 'عمود الإنارة [PT] وظلّه [PA]، والعصا [BC] وظلّها [BA]، في اللحظة نفسها',
};
/** The axial section: the cone SAA′ and the cylinder MNN′M′ standing on its base, M on [SA]. */
const CONE_FIGURE = {
  points: {
    S: at(0, CONE.H),
    O: [0, 0],
    A: at(CONE.R, 0),
    "A'": at(minus(0, CONE.R), 0),
    N: at(CONE.r, 0),
    M: at(CONE.r, CONE.h),
    "N'": at(minus(0, CONE.r), 0),
    "M'": at(minus(0, CONE.r), CONE.h),
    I: at(0, CONE.h),
  },
  segments: [
    ['S', 'A'],
    ['S', "A'"],
    { from: 'O', to: 'S', label: w(CONE.H), dashed: true },
    { from: 'O', to: 'A', label: w(CONE.R) },
    ["A'", 'O'],
    { from: 'I', to: 'M', label: w(CONE.r) },
    ["M'", 'I'],
    { from: 'N', to: 'M', label: ASKED, tone: 'indigo', bold: true },
    ["N'", "M'"],
  ],
  rightAngles: [
    ['S', 'O', 'A'],
    ['M', 'N', 'A'],
  ],
  ariaLabel: 'المقطع المحوري: المخروط SAA′ والأسطوانة MNN′M′ على قاعدته',
};
/** The opening situations a teacher may choose from, each with its figure (the missions themselves are the board's). */
const OPENINGS = [
  {
    id: 'post',
    kind: 'thales',
    board: false,
    title: 'ظلّ عمود الإنارة',
    figure: POST_FIGURE,
    story: `في ساحة المدرسة، عصا شاقولية طولها ${w(POST.stick)} م وظلّها ${w(POST.shadow)} م، وفي اللحظة نفسها يمتدّ ظلّ عمود الإنارة ${w(POST.ground)} م على الأرض المستوية.`,
    ask: 'كم ارتفاع عمود الإنارة؟ ولماذا يحقّ لنا أن نقارن المثلّثين؟',
    why: `ننقل العصا حتّى ينتهي ظلّها حيث ينتهي ظلّ العمود: الشعاعان من اللحظة نفسها متوازيان، فارتفاع العمود ${w(POST.height)} م. هي المهمّة 1 بلا جدار، قبل أن يصعد الظلّ عليه.`,
    expect: 'يقلب بعضهم النسبة فيجد عمودًا أقصر من ظلّه، ويسأل آخرون لماذا تكون العصا موازية للعمود: لأنّهما شاقوليان.',
  },
  {
    id: 'cone',
    kind: 'thales',
    board: false,
    title: 'أسطوانة في مخروط',
    figure: CONE_FIGURE,
    story: `مخروط دوران ارتفاعه ${w(CONE.H)} سم ونصف قطر قاعدته ${w(CONE.R)} سم، ونضع داخله أسطوانة دوران نصف قطرها ${w(CONE.r)} سم، قاعدتها على قاعدة المخروط.`,
    ask: 'ما أكبر ارتفاع للأسطوانة؟ وأين نرى وضعية طالس في المجسّمين؟',
    why: `نقصّ المجسّمين بمستوٍ يمرّ بالمحور: مثلّث متساوي الساقين وعلى قاعدته مستطيل. أعلى أسطوانة تلمس حافّتها العليا المخروط، فارتفاعها ${w(CONE.h)} سم. هي المهمّة 2 بأعداد صغيرة.`,
    expect: 'يكتب بعضهم ارتفاع الأسطوانة في مكان ما بقي من المحور فوقها، ويأخذ آخرون القطر مكان نصف القطر.',
  },
];

// ───────────────────── the exit ticket's own numbers ─────────────────────
const EXIT = {
  shadow: { stick: '1,5', shadow: '2,5', ground: '12' },
  side: { SE: '8', EF: '6', MN: '15' },
  cone: { H: '15', R: '6', r: '4' },
};
const XS = EXIT.shadow;
const XH = over(times(XS.ground, XS.stick), XS.shadow);
const XE = EXIT.side;
const XSM = over(times(XE.SE, XE.MN), XE.EF);
const XC = EXIT.cone;
const XSI = times(XC.H, over(XC.r, XC.R));
/** Mission 1 with K taken at the face: KW from the face, half the side forgotten → LS and KS (a mistake the memo anticipates). */
const FACE = { LS: times(M1S.wrong.KWface, M1S.slope10) };
FACE.KS = plus(M1S.E, FACE.LS);

export const MEMO = {
  title: 'أدمج تعلّماتي',
  // ── the one page for the desk ──
  glance: {
    goal: 'في نهاية الحصّة يحلّ التلميذ وضعية مركّبة على ورقته كما في الامتحان: يختار المثلّث أو المقطع الذي ينمذج الوضعية، ويكتب لماذا المستقيمان متوازيان، ويكتب المساواة ولو كان المجهول جزءًا من ضلع، ثمّ يحكم على النتيجة بحقيقة من الوضعية.',
    idea: 'الشكل لا يُعطى: يُقرأ في النصّ، أو في مقطع المجسّم. والمجهول قد يكون جزءًا من ضلع، فتصير المساواة معادلة. والنتيجة تُقارن بشيء من الوضعية، لا بالجواب.',
    trap: 'أن يأخذ التلميذ ظلّ عصا قيس في ساعة أخرى، أو يقيس من واجهة المئذنة لا من مركز قاعدتها، أو ينسى الجزء الذي صعده الظلّ على الجدار، أو يقسم على جزء الضلع بدل الضلع كلّه، أو يأخذ قطر القالب مكان نصف القطر، أو لا يقارن نتيجته بالوضعية.',
    minutes: [
      { moment: 'start', label: 'اختبار البداية', min: 5 },
      { moment: 'revise', label: 'مراجعة القواعد', min: 3 },
      { moment: 'lesson', label: 'المهمّة على السبّورة', min: 30 },
      { moment: 'end', label: 'اختبار النهاية', min: 7 },
    ],
    three: [
      `$${F('LS', t(M1S.KW))} = ${F(t(M1S.stick), t(M1S.five))}$ ثمّ $KS = ${t(M1S.E)} + ${t(M1S.wrong.LS17)} = ${t(M1S.wrong.KS17)}$: الحساب صحيح، فلماذا المئذنة أخفض من الشرفة؟`,
      `لماذا نكتب $KW = ${t(M1S.face)} + ${t(M1S.half)}$، لا $KW = ${t(M1S.face)}$؟`,
      `$V = \\pi \\times ${t(M2S.D)}^2 \\times ${t(M2S.h)} = ${t(M2S.wrong.VD)}\\pi$: الحساب صحيح، فلماذا الكعكة أكبر من غطائها؟`,
    ],
  },
  // ── goal and success criteria: what can be SEEN on the student's sheet ──
  criteria: [
    {
      can: 'يختار المثلّث الذي ينمذج الوضعية، ويكتب لماذا المستقيمان متوازيان قبل أن يكتب النسب.',
      see: `في المهمّة 1 يكتب $KW = ${t(M1S.face)} + ${t(M1S.half)} = ${t(M1S.KW)}$ ثمّ $${F('LS', t(M1S.KW))} = ${F(t(M1S.stick), t(M1S.ten))}$ و $LS = ${t(M1S.LS)}$، ثمّ $KS = ${t(M1S.E)} + ${t(M1S.LS)} = ${t(M1S.KS)}$.`,
    },
    {
      can: 'يرسم المقطع المحوري للمجسّمين، ويكتب منه معادلة بُعد، ثمّ يحسب حجمًا بدلالة العدد بي وقيمته المقرّبة.',
      see: `في المهمّة 2 يكتب $${F(`${t(M2S.H)} - h`, t(M2S.H))} = ${F(t(M2S.r), t(M2S.R))}$، ثمّ $h = ${t(M2S.h)}$ و $${t(M2S.r)}^2 \\times ${t(M2S.h)} = ${t(M2S.V)}$، أي $V = ${t(M2S.V)}\\pi \\approx ${M2S.Vround}$.`,
    },
    {
      can: 'يحكم على نتيجته بحقيقة من الوضعية ويكتب ذلك في جملة.',
      see: `في المهمّة 1 $${t(M1S.stairs)} \\times ${t(M1S.riser)} = ${t(M1S.balcony)}$ و $${t(M1S.balcony)} < ${t(M1S.KS)}$؛ وفي المهمّة 2 $${t(M2S.V)} < ${t(M2S.cover)}$: النتيجتان ملائمتان.`,
    },
  ],
  stands:
    'خاصية طالس ومعامل التناسبية، من دروس الوحدة؛ وحجم الأسطوانة والمخروط ومعادلة من الدرجة الأولى، من السنوات السابقة. لا قاعدة جديدة في هذه الحصّة: الجديد هو اختيار القاعدة داخل وضعية مركّبة، ثمّ الحكم على النتيجة.',
  // ── several opening situations, each with its figure (the board's situation is the mission itself) ──
  openings: OPENINGS,
  // ── the hour, as « حصّة القسم » runs it — the same four moments in each hour ──
  phases: [
    {
      moment: 'start',
      name: 'اختبار البداية',
      min: 5,
      aim: 'هل القسم جاهز للمهمّة؟',
      teacher: 'يُعطي الفأرة للتلميذ الذي حان دوره، ولا يصحّح بعد. السؤالان الأخيران من أدوات المهمّتين: لا يشرحهما.',
      class: 'كلّ تلميذ يجيب باسمه؛ الفِرق تجمع نقاطها.',
      watch: 'الطول من الرأس يقابل الضلع كلّه: إن قسم نصف القسم على جزء الضلع، أطل المراجعة قبل المهمّة.',
    },
    {
      moment: 'revise',
      name: 'مراجعة القواعد',
      min: 3,
      aim: 'نستحضر أدوات الوحدة والسنة الماضية التي ستحتاجها المهمّة.',
      teacher: 'يختار قارئًا أو يقرأ هو؛ يسأل لكلّ أداة: متى نستعملها، وماذا تعطي؟',
      class: 'يقولون لكلّ أداة ما تحتاجه وما تعطيه: طولًا أم توازيًا.',
      watch: 'خاصية طالس تبدأ من مستقيمين متوازيين، وعكسيتها تنتهي إليهما.',
    },
    {
      moment: 'lesson',
      name: 'المهمّة على السبّورة',
      min: 30,
      aim: 'في الحصّة الأولى المهمّة 1 (ظلّ المئذنة)، وفي الحصّة الثانية المهمّة 2 (الكعكة تحت الغطاء). القسم كلّه يحلّ على الورق.',
      teacher:
        'يعرض المهمّة ويطلب قراءة النصّ كلّه قبل أيّ كتابة. السبّورة تسأل، وكلّ تلميذ يكتب على ورقته: المعطيات، ثمّ الشكل الذي يختاره، ثمّ المساواة. يدعو تلميذًا يكتب جواب القسم، والمشهد يبني ما كُتب، ويدير المشهد بالفأرة ليرى القسم كلّ عدد وكلّ حرف.',
      class:
        'يكتب كلّ تلميذ حلّه على ورقته كما في الامتحان، ثمّ يرى المشهد يبني الجواب: قمّة ينتهي شعاعها تحت النقطة المطلوبة، كعكة تخترق غطاءها أو تلمسه.',
      watch:
        'من ينتظر الجواب ليكتبه: اسأله عن سطره قبل أن يُكتب على السبّورة. والجواب الخاطئ تنقضه الحقيقة التي يُريها المشهد، لا كلمة «خطأ».',
    },
    {
      moment: 'end',
      name: 'اختبار النهاية',
      min: 7,
      aim: 'ماذا بقي من المهمّة؟',
      teacher: 'يقارن «في بداية الحصّة / الآن»، ويسمّي من استدرك؛ ثمّ يعرض نموذج الحلّ.',
      class: 'يجيبون عن أسئلة النهاية، ثمّ يصحّح كلّ واحد ورقته بقلم آخر أمام نموذج الحلّ.',
      watch: 'الحكم على النتيجة الذي نسيه أكثر التلاميذ يصير أوّل سطر في واجب الغد.',
    },
  ],
  // ── what students will likely say or do, and the question for each ──
  anticipated: [
    {
      kind: 'right',
      says: `«$LS = ${F(`${t(M1S.KW)} \\times ${t(M1S.stick)}`, t(M1S.ten))} = ${t(M1S.LS)}$ ثمّ $KS = ${t(M1S.E)} + ${t(M1S.LS)} = ${t(M1S.KS)}$، وهي أعلى من الشرفة: $${t(M1S.balcony)} < ${t(M1S.KS)}$».`,
      assess: 'لماذا اخترت ظلّ الساعة العاشرة؟ ولماذا أضفت ما صعده الظلّ على الجدار؟',
      advance: 'لو صعد الظلّ على الجدار أعلى من ذلك، ماذا يتغيّر في حسابك، وماذا لا يتغيّر؟',
    },
    {
      kind: 'miss',
      says: `«$${F('LS', t(M1S.KW))} = ${F(t(M1S.stick), t(M1S.five))}$، إذن $KS = ${t(M1S.E)} + ${t(M1S.wrong.LS17)} = ${t(M1S.wrong.KS17)}$».`,
      assess: 'هل يمكن أن تكون المئذنة أخفض من شرفة المؤذّن؟',
      advance: 'في أيّ ساعة قيس ظلّ المئذنة؟ وأيّ ظلّ للعصا قيس في الساعة نفسها؟',
    },
    {
      kind: 'miss',
      says: `«$KW = ${t(M1S.wrong.KWface)}$، إذن $KS = ${t(M1S.E)} + ${t(FACE.LS)} = ${t(FACE.KS)}$».`,
      assess: 'بهذا الارتفاع، أين ينتهي شعاع القمّة على الجدار: في النقطة المطلوبة أم تحتها؟',
      advance: 'من أين تبدأ المسافة إلى الجدار: من واجهة المئذنة أم من مركز قاعدتها؟',
    },
    {
      kind: 'miss',
      says: `«$KS = ${t(M1S.LS)}$».`,
      assess: 'بهذا الارتفاع، أين ينتهي شعاع القمّة: عند قدم الجدار أم على ارتفاع منه؟',
      advance: 'ما طول المئذنة الذي يقابل ما صعده الظلّ على الجدار؟',
    },
    {
      kind: 'miss',
      says: `«$V = \\pi \\times ${t(M2S.D)}^2 \\times ${t(M2S.h)} = ${t(M2S.wrong.VD)}\\pi$».`,
      assess: 'هل تكون الكعكة أكبر من الغطاء الذي فوقها؟',
      advance: 'العدد الذي في النصّ قطر القالب أم نصف قطره؟',
    },
    {
      kind: 'miss',
      says: `«$${F('h', t(M2S.H))} = ${F(t(M2S.r), t(M2S.R))}$، إذن $h = ${t(M2S.wrong.hFlip)}$».`,
      assess: 'بهذا الارتفاع، أين تقع حافّة الكعكة العليا من الغطاء؟',
      advance: 'أيّ جزء من المحور يقابل نصف قطر الكعكة في المثلّث الصغير؟',
    },
  ],
  // ── which answers go on the board, in what order (one mission an hour) ──
  sequence: [
    'الحصّة الأولى، المهمّة 1: يُقرأ النصّ كلّه، ثمّ المعطيات الإحدى عشرة، ثمّ اختيار ظلّ العصا الذي قيس في ساعة ظلّ المئذنة.',
    `ثمّ المسافة ${w(M1S.KW)} من مركز القاعدة إلى الجدار، والمستطيل والمثلّث فوق ظلّ الجدار، والمساواة، فالطول ${w(M1S.LS)} ثمّ ارتفاع المئذنة ${w(M1S.KS)}، ثمّ ارتفاع الشرفة ${w(M1S.balcony)} وجملة الملاءمة.`,
    `الحصّة الثانية، المهمّة 2: نصف قطر الكعكة، ثمّ المقطع المحوري، ثمّ المساواة والارتفاع ${w(M2S.h)}، ثمّ الحجمان والمقارنة بينهما.`,
  ],
  connect: `وضعيتان وطريقة واحدة: نختار المثلّث أو المقطع الذي ينمذج الوضعية، ونكتب لماذا المستقيمان متوازيان، ثمّ المساواة (مجهولها قد يكون جزءًا من ضلع: $SI = ${t(M2S.H)} - h$)، ثمّ نحكم على النتيجة بحقيقة من الوضعية (${[`${t(M1S.balcony)} < ${t(M1S.KS)}`, `${t(M2S.V)} < ${t(M2S.cover)}`].map((f) => `$${f}$`).join(SEP)}).`,
  // ── what is written, the short check, support and extension ──
  written: [
    'أقرأ نصّ الوضعية كلّه، وأكتب المعطيات: كلّ عدد بوحدته، وكلّ شرط بلا عدد (شاقولي، مستوية، متوازيتان).',
    'أرسم الشكل الذي ينمذج الوضعية، أو المقطع المحوري للمجسّم، وأكتب عليه ما أعرفه وما أبحث عنه.',
    'أكتب لماذا المستقيمان متوازيان قبل أن أكتب $\\dfrac{AM}{AB} = \\dfrac{AN}{AC} = \\dfrac{MN}{BC}$.',
    'إذا كان المجهول جزءًا من ضلع، أسمّيه وأكتب الضلع كلّه بدلالته، ثمّ أحلّ المعادلة وأتحقّق من الحلّ.',
    'أكتب الأداة قبل كلّ حساب، ثمّ أقارن النتيجة بشيء من الوضعية وأكتب جملة الملاءمة.',
  ],
  exit: [
    {
      q: `عصا شاقولية طولها $${t(XS.stick)}$ m وظلّها $${t(XS.shadow)}$ m، وفي اللحظة نفسها ظلّ عمود على الأرض المستوية $${t(XS.ground)}$ m. احسب ارتفاع العمود.`,
      a: `$${F('h', t(XS.ground))} = ${F(t(XS.stick), t(XS.shadow))}$، إذن $h = ${F(`${t(XS.ground)} \\times ${t(XS.stick)}`, t(XS.shadow))} = ${t(XH)}$ m.`,
    },
    {
      q: `$E$ من $[SM]$ و $F$ من $[SN]$ و $(EF) \\parallel (MN)$، مع $SE = ${t(XE.SE)}$ و $EF = ${t(XE.EF)}$ و $MN = ${t(XE.MN)}$. احسب $EM$.`,
      a: `$${F(t(XE.SE), `${t(XE.SE)} + x`)} = ${F(t(XE.EF), t(XE.MN))}$، إذن $${t(XE.SE)} + x = ${F(`${t(XE.SE)} \\times ${t(XE.MN)}`, t(XE.EF))} = ${t(XSM)}$ و $EM = ${t(XSM)} - ${t(XE.SE)} = ${t(minus(XSM, XE.SE))}$.`,
    },
    {
      q: `مخروط دوران ارتفاعه $${t(XC.H)}$ cm ونصف قطر قاعدته $${t(XC.R)}$ cm، وداخله أسطوانة دوران نصف قطرها $${t(XC.r)}$ cm، قاعدتها على قاعدته. ما أكبر ارتفاع للأسطوانة؟`,
      a: `$${F(`${t(XC.H)} - h`, t(XC.H))} = ${F(t(XC.r), t(XC.R))}$، إذن $${t(XC.H)} - h = ${t(XC.H)} \\times ${F(t(XC.r), t(XC.R))} = ${t(XSI)}$ و $h = ${t(XC.H)} - ${t(XSI)} = ${t(minus(XC.H, XSI))}$ cm.`,
    },
  ],
  support: [
    'وضعية صغيرة أوّلًا: عصا وعمود على أرض مستوية، دون جدار، ثمّ نضيف الجدار.',
    'لوّن على الشكل كلّ طول وشريكه باللون نفسه، واقرأ كلّ طول من الرأس إلى آخر الضلع.',
    'اكتب أدوات الوحدة، وأمام كلّ واحدة ما تحتاجه وما تعطيه: طولًا أم توازيًا.',
  ],
  extend: [
    'في المهمّة 1، لو كان جدار المدرسة أقرب إلى المئذنة، هل ينتهي ظلّ القمّة أعلى على الجدار أم أخفض؟ علّل بالمثلّثين.',
    'في المهمّة 2، هل تكون أكبر كعكة تحت الغطاء أصغر حجمًا منه مهما كان قطر القالب؟ جرّب قطرين آخرين ثمّ قارن.',
    'اكتب نصّ وضعية من عندك يكون فيها المجهول جزءًا من ضلع، ثمّ حلّها على ورقتك وتحقّق من الحلّ.',
  ],
  /** extend 2: the moulds the test tries. */
  extendCheck: { moulds: ['10', '20', '34'] },
  /** The openings' and the exit ticket's own numbers, as the memo computes them (read by `memo.test.js`, never drawn). */
  ownCheck: { POST, CONE, EXIT, XH: w(XH), XSM: w(XSM), XSI: w(XSI) },
  next: 'الحصّة القادمة تفتح الوحدة الموالية من السنة الرابعة.',
};
