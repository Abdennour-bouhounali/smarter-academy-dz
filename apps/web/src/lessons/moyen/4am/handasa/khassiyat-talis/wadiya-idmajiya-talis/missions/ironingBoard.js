/**
 * MISSION 4 of « أدمج تعلّماتي » (unit 9) — « طاولة الكيّ » (design §3.4; P1, P3). DATA only, played by
 * `gameworld/missions/MissionRunner.jsx` on the figure panel. ONE object, four questions, four tools: is the board level
 * (the converse, then HIS conclusion), its length AB (Thalès or k), its height above the floor (Pythagoras first, then
 * Thalès), and — the hole moved — is it still level (the converse by the cross product, HIS conclusion, the board
 * tilts). Before each question he picks THE TOOL; a classmate's height above the whole leg is judged. Every number
 * comes from `numbers.js › M4`; the board the world draws from what he typed comes from `figures.js › board`.
 */
import { board } from './figures';
import { M4, equal, is, minus, over, plus, tex, times, valueOf } from './numbers';

const squared = (x) => times(x, x);

const cm = (x) => `$${tex(x)}\\,\\mathrm{cm}$`;
const BOX = { dec: true, w: 4 };
const WHOLE = { w: 3 };
/** The tool row, the same before each question (its form tells nothing: the right tool changes with the question). */
const TOOLS = [
  { id: 'thales', text: 'خاصية طالس' },
  { id: 'converse', text: 'الخاصية العكسية لخاصية طالس' },
  { id: 'pyth', text: 'خاصية فيثاغورس' },
  { id: 'k', text: 'معامل التناسبية $k$' },
];
/** What each wrong tool answers, question by question (design §3.4, « The tool »). */
const NOT_A = {
  thales: 'خاصية طالس تبدأ من مستقيمين متوازيين: هذا ما يسأل عنه (ا).',
  pyth: 'فيثاغورس في مثلّث قائم يعطي طولًا، لا توازيًا.',
  k: '$k$ يوجد بعد أن يثبت التوازي.',
};
const TOOL_FACTS = {
  level: NOT_A,
  AB: {
    converse: 'التوازي ثبت في (ا): الآن طول.',
    pyth: 'لا زاوية قائمة في المثلّث $OAB$.',
  },
  moved: { ...NOT_A, thales: 'هل ما زال المستقيمان متوازيين؟ هذا هو السؤال.' },
};
const RIGHT_TOOLS = { level: ['converse'], AB: ['thales', 'k'], moved: ['converse'] };
const LABEL = { level: '(ا)', AB: '(ب)', moved: '(د)' };

/** « (ا): بأيّ أداة؟ » — a row of four tools and no box. */
const tool = (id, stage, question, line, figure) => ({
  kind: 'work',
  id,
  stage,
  ask: `${LABEL[question]}: بأيّ أداة؟`,
  sheet: `اكتب على ورقتك الأداة التي تستعملها في ${LABEL[question]}.`,
  figure,
  shape: [],
  choices: TOOLS,
  check: (v, ctx, choice) =>
    RIGHT_TOOLS[question].includes(choice)
      ? { ok: true, line: { text: `${line} ${TOOLS.find((t) => t.id === choice).text.replace(/\$/g, '')}.` } }
      : { ok: false, fact: TOOL_FACTS[question][choice] },
});
/** A ratio typed in two boxes, as an exact number (null when a box is empty or its denominator is 0). */
const ratio = (a, b) => {
  const p = valueOf(a);
  const q = valueOf(b);
  return p && q && q.n !== 0n ? over(p, q) : null;
};
const ORDER = 'اكتب النسبتين من $O$، بالترتيب نفسه.';
const FOUND = { AB: M4.AB, OI: M4.OI };

export const IRONING_BOARD = {
  id: 'ironing-board',
  title: 'المهمّة 4',
  session: 'طاولة الكيّ',
  bem: false,
  intro: 'شيء واحد وأربعة أسئلة. لكلّ سؤال أداته: اخترها قبل أن تحسب.',
  minutes: 30,
  scene: { kind: 'figure' },
  figure: board(),

  paper: [
    { t: 'تكوي ريم الثياب على طاولة كيّ. في الشكل (منظر جانبيّ)، ' },
    { t: 'ساقا الطاولة $[AD]$ و $[BC]$ متقاطعتان في $O$', mark: 'X' },
    { t: '، حيث $A$ و $B$ تحت لوح الطاولة، و $C$ و $D$ على ' },
    { t: 'الأرض المستوية', mark: 'floor' },
    { t: '. ' },
    { t: `$OA = OB = ${tex(M4.OA)}\\,\\mathrm{cm}$`, mark: 'OA' },
    { t: ' و ' },
    { t: `$OC = OD = ${tex(M4.OD)}\\,\\mathrm{cm}$`, mark: 'OC' },
    { t: '. $I$ ' },
    { t: 'قدم العمود النازل من $O$ على الأرض', mark: 'perp' },
    { t: '، و ' },
    { t: `$ID = ${tex(M4.ID)}\\,\\mathrm{cm}$`, mark: 'ID' },
    { t: '، والمستقيم $(OI)$ يقطع $(AB)$ في $J$.', br: true },
    { t: 'يناسب ريم لوحٌ ارتفاعه عن الأرض بين ' },
    { t: cm(M4.low), mark: 'range' },
    { t: ' و ' },
    { t: cm(M4.high), mark: 'range' },
    { t: '.', br: true },
    { t: '(ا) ' },
    { t: 'هل اللوح $(AB)$ أفقيّ، أي موازٍ للأرض $(CD)$؟ علّل', goal: 'level' },
    { t: '.', br: true },
    { t: '(ب) ' },
    { t: 'احسب المسافة $AB$', goal: 'AB' },
    { t: '.', br: true },
    { t: '(ج) ' },
    { t: 'احسب ارتفاع اللوح عن الأرض، وهل تناسب الطاولة ريم؟', goal: 'height', br: true },
    { t: 'غيّرت ريم ثقب الساق $[BC]$ فصار ' },
    { t: `$OB = ${tex(M4.OB2)}\\,\\mathrm{cm}$`, mark: 'OB2' },
    { t: ' و ' },
    { t: `$OC = ${tex(M4.OC2)}\\,\\mathrm{cm}$`, mark: 'OC2' },
    { t: '.', br: true },
    { t: '(د) ' },
    { t: 'هل يبقى اللوح أفقيًّا؟', goal: 'moved' },
  ],
  data: [
    {
      id: 'X',
      text: 'الساقان $[AD]$ و $[BC]$ متقاطعتان في $O$',
      say: 'شرط بلا عدد: $O$ بين $A$ و $D$، وبين $B$ و $C$.',
    },
    { id: 'floor', text: '$C$ و $D$ على الأرض المستوية', say: 'شرط بلا عدد: $(CD)$ هو الأرض.' },
    { id: 'OA', text: `$OA = OB = ${tex(M4.OA)}\\,\\mathrm{cm}$`, say: `${cm(M4.OA)}: من $O$ إلى اللوح، على كلّ ساق.` },
    { id: 'OC', text: `$OC = OD = ${tex(M4.OD)}\\,\\mathrm{cm}$`, say: `${cm(M4.OD)}: من $O$ إلى الأرض، على كلّ ساق.` },
    { id: 'perp', text: '$(OI)$ عمودي على الأرض', say: 'شرط بلا عدد: $OI$ ارتفاع $O$ عن الأرض.' },
    { id: 'ID', text: `$ID = ${tex(M4.ID)}\\,\\mathrm{cm}$`, say: `${cm(M4.ID)}: على الأرض، من $I$ إلى $D$.` },
    {
      id: 'range',
      text: `الارتفاع المناسب بين ${cm(M4.low)} و ${cm(M4.high)}`,
      say: 'ارتفاع اللوح المناسب لريم: بين عددين.',
    },
    {
      id: 'OB2',
      text: `بعد تغيير الثقب: $OB = ${tex(M4.OB2)}\\,\\mathrm{cm}$`,
      say: `${cm(M4.OB2)}: الجزء العلويّ من $[BC]$ بعد تغيير الثقب.`,
    },
    {
      id: 'OC2',
      text: `بعد تغيير الثقب: $OC = ${tex(M4.OC2)}\\,\\mathrm{cm}$`,
      say: `${cm(M4.OC2)}: الجزء السفليّ من $[BC]$ بعد تغيير الثقب.`,
    },
  ],
  goals: [
    { id: 'level', label: '(ا)', text: 'هل اللوح أفقيّ؟' },
    { id: 'AB', label: '(ب)', text: 'المسافة $AB$' },
    { id: 'height', label: '(ج)', text: 'ارتفاع اللوح، وهل يناسب ريم؟' },
    { id: 'moved', label: '(د)', text: 'بعد تغيير الثقب: هل يبقى أفقيًّا؟' },
  ],

  steps: [
    { kind: 'data', id: 'data', stage: 1 },
    { kind: 'goal', id: 'goal', stage: 2 },
    tool('toolA', 3, 'level', '(ا):', () => board()),
    {
      kind: 'work',
      id: 'ratios',
      stage: 3,
      ask: '(ا): هل $(AB)$ يوازي $(CD)$؟',
      sheet: 'احسب النسبتين، ثمّ استنتج.',
      figure: () => board(),
      shape: [
        { frac: { n: 'OA', d: 'OD' } },
        { tex: '=' },
        { frac: { n: { box: 'a', label: 'البسط', ...WHOLE }, d: { box: 'b', label: 'المقام', ...WHOLE } } },
        { tex: '\\qquad' },
        { frac: { n: 'OB', d: 'OC' } },
        { tex: '=' },
        { frac: { n: { box: 'c', label: 'البسط', ...WHOLE }, d: { box: 'd', label: 'المقام', ...WHOLE } } },
      ],
      choices: [
        { id: 'not', text: '$(AB)$ لا يوازي $(CD)$' },
        { id: 'cant', text: 'لا يمكن الحكم بعد' },
        { id: 'par', text: '$(AB)$ يوازي المستقيم $(CD)$' },
      ],
      check: (v, ctx, choice) => {
        for (const [p, q, who] of [
          [v.a, v.b, '$OA$ و $OD$'],
          [v.c, v.d, '$OB$ و $OC$'],
        ]) {
          const r = ratio(p, q);
          if (r && equal(r, over(M4.OA, M4.leg))) return { ok: false, fact: '$[AD]$ الساق كلّها؛ النسبة من $O$.' };
          if (r && equal(r, over(M4.OD, M4.OA))) return { ok: false, fact: ORDER };
          if (!r || !equal(r, M4.k)) return { ok: false, fact: `${who} من المعطيات.` };
        }
        if (choice === 'not') return { ok: false, fact: 'النسبتان متساويتان.' };
        if (choice === 'cant') return { ok: false, fact: '$O$ بين $A$ و $D$ وبين $B$ و $C$: الترتيب نفسه.' };
        return {
          ok: true,
          figure: board(),
          lines: [{ tex: `\\dfrac{OA}{OD} = \\dfrac{OB}{OC} = ${tex(M4.k)}` }, { tex: '(AB) \\parallel (CD)' }],
        };
      },
    },
    tool('toolB', 4, 'AB', '(ب):', () => board()),
    {
      kind: 'work',
      id: 'lengths',
      stage: 4,
      world: 'ارسم اللوح',
      ask: '(ب): ما المسافة $AB$؟',
      sheet: 'احسب $CD$ ثمّ $AB$.',
      figure: () => board(),
      shape: [
        { tex: 'CD =' },
        { box: 'cd', label: 'CD', ...WHOLE },
        { tex: '\\mathrm{cm} \\qquad AB =' },
        { box: 'ab', label: 'AB', ...BOX },
        { tex: '\\mathrm{cm}' },
      ],
      check: (v) => {
        const ab = valueOf(v.ab);
        const figure = ab && ab.n > 0n ? board({ AB: ab }) : null;
        if (is(v.cd, M4.wrong.half))
          return { ok: false, figure, fact: `$ID = ${tex(M4.ID)}$؛ و $IC$؟ في المثلّث $OCD$، $OC = OD$.` };
        if (!is(v.cd, M4.CD))
          return { ok: false, figure, fact: 'في المثلّث $OCD$، $OC = OD$: العمود من $O$ ينزل على منتصف $[CD]$.' };
        if (ab && equal(ab, M4.CD))
          return { ok: false, figure, fact: 'بهذا الطول تكون $OA = OD$، و $OA$ أقصر من $OD$.' };
        if (ab && ab.n * M4.CD.d > M4.CD.n * ab.d)
          return { ok: false, figure, fact: '$AB$ أقصر من $CD$، كما $OA$ أقصر من $OD$.' };
        if (!is(v.ab, M4.AB)) return { ok: false, figure, fact: '$\\dfrac{AB}{CD} = \\dfrac{OA}{OD}$: احسب من جديد.' };
        return {
          ok: true,
          figure: board({ found: { AB: M4.AB } }),
          lines: [{ tex: `CD = 2 \\times ID = ${tex(M4.CD)}` }, { tex: `AB = ${tex(M4.AB)}\\ \\mathrm{cm}` }],
        };
      },
    },
    {
      kind: 'work',
      id: 'first',
      stage: 5,
      ask: '(ج): ما الذي تحسبه أوّلًا، وبأيّ أداة؟',
      sheet: 'اكتب على ورقتك ما تحسبه أوّلًا، وأداته.',
      figure: () => board({ found: { AB: M4.AB } }),
      shape: [],
      choices: [
        { id: 'OJ', text: 'أحسب $OJ$ بخاصية طالس' },
        { id: 'OI', text: 'أحسب $OI$ بخاصية فيثاغورس' },
        { id: 'all', text: 'الارتفاع كلّه بخاصية طالس' },
      ],
      check: (v, ctx, choice) => {
        if (choice === 'OJ') return { ok: false, fact: '$OJ$ يقابل $OI$ في المثلّثين: ابدأ بـ $OI$.' };
        if (choice === 'all') return { ok: false, fact: 'لا مثلّث فيه الارتفاع كلّه ضلعًا: ابدأ بالمثلّث القائم.' };
        return { ok: true, line: { text: '(ج): أبدأ بالمثلّث القائم في I.' } };
      },
    },
    {
      kind: 'work',
      id: 'OIstep',
      stage: 5,
      ask: 'في المثلّث القائم: ما $OI$؟',
      sheet: 'احسب $OI$.',
      figure: () => board({ found: { AB: M4.AB } }),
      shape: [{ tex: 'OI =' }, { box: 'oi', label: 'OI', ...BOX }, { tex: '\\mathrm{cm}' }],
      check: (v) => {
        const oi = valueOf(v.oi);
        // the lengths added or subtracted first: their value (112) is never written back
        if (is(v.oi, M4.wrong.OIminus) || is(v.oi, M4.wrong.OIplus))
          return { ok: false, fact: 'في المثلّث القائم تُطرح المربّعات، لا الأطوال.' };
        if (oi && oi.n * M4.OD.d > M4.OD.n * oi.d)
          return { ok: false, fact: `$${tex(oi)}$ أطول من $OD$: في مثلّث قائم الوتر أطول ضلع.` };
        if (!is(v.oi, M4.OI)) return { ok: false, fact: 'في المثلّث $OID$ القائم في $I$: احسب من جديد.' };
        return {
          ok: true,
          figure: board({ found: FOUND }),
          lines: [
            { tex: `OI^2 = ${tex(M4.OD)}^2 - ${tex(M4.ID)}^2 = ${tex(minus(squared(M4.OD), squared(M4.ID)))}` },
            { tex: `OI = ${tex(M4.OI)}\\ \\mathrm{cm}` },
          ],
        };
      },
    },
    {
      kind: 'work',
      id: 'OJstep',
      stage: 5,
      world: 'ارسم اللوح',
      ask: '(ج): ما ارتفاع اللوح عن الأرض؟',
      sheet: 'احسب $OJ$، ثمّ ارتفاع اللوح.',
      figure: () => board({ found: FOUND }),
      shape: [
        { tex: 'OJ =' },
        { box: 'oj', label: 'OJ', ...BOX },
        { tex: '\\mathrm{cm} \\qquad IJ =' },
        { box: 'ij', label: 'IJ', ...BOX },
        { tex: '\\mathrm{cm}' },
      ],
      check: (v) => {
        const oj = valueOf(v.oj);
        const figure = oj && oj.n > 0n ? board({ level: plus(M4.OI, oj), found: FOUND }) : null;
        if (is(v.oj, M4.wrong.OJsame)) return { ok: false, figure, fact: '$OJ$ يقابل $OA$، لا $OD$.' };
        if (is(v.oj, M4.wrong.OJflip))
          return { ok: false, figure, fact: '$\\dfrac{OJ}{OI} = \\dfrac{OA}{OD}$، لا مقلوبها.' };
        if (!is(v.oj, M4.OJ)) return { ok: false, figure, fact: '$\\dfrac{OJ}{OI} = \\dfrac{OA}{OD}$: احسب من جديد.' };
        if (!is(v.ij, M4.IJ)) return { ok: false, figure, fact: '$J$ فوق $O$، و $O$ فوق $I$.' };
        return {
          ok: true,
          figure,
          lines: [
            { tex: `OJ = ${tex(M4.OJ)}` },
            { tex: `IJ = ${tex(M4.OI)} + ${tex(M4.OJ)} = ${tex(M4.IJ)}\\ \\mathrm{cm}` },
          ],
        };
      },
    },
    {
      kind: 'review',
      id: 'copy',
      stage: 6,
      title: 'ورقة زميلك',
      ask: 'ورقة زميل: اقرأها كلّها، ثمّ اضغط على السطر الذي فيه الخطأ.',
      figure: () => board({ level: M4.copy.IJ, found: FOUND, bare: true }),
      lines: [
        { id: 'c1', tex: `OI^2 = ${tex(M4.OD)}^2 + ${tex(M4.ID)}^2` },
        {
          id: 'c2',
          tex: `OI \\approx ${tex(M4.copy.OI)}`,
          holds: `$\\sqrt{${tex(M4.copy.sq)}} \\approx ${tex(M4.copy.OI)}$ صحيح — وهو أطول من الوتر.`,
        },
        {
          id: 'c3',
          tex: `OJ \\approx ${tex(M4.copy.OJ)}`,
          holds: `$${tex(M4.copy.OI)} \\times ${tex(M4.k)} \\approx ${tex(M4.copy.OJ)}$.`,
        },
        {
          id: 'c4',
          tex: `IJ \\approx ${tex(M4.copy.IJ)}\\ \\mathrm{cm}`,
          holds: `$${tex(M4.copy.OI)} + ${tex(M4.copy.OJ)} = ${tex(M4.copy.IJ)}$ — لكنّ اللوح أعلى من الساق كلّها: مستحيل.`,
        },
      ],
      wrong: 'c1',
      why: 'في المثلّث القائم في $I$، $OD$ هو الوتر.',
      fix: 'اكتب على ورقة زميلك السطر الصحيح.',
      line: { text: 'ورقة زميلي: OD هو الوتر، فتُطرح المربّعات.' },
    },
    tool('toolD', 7, 'moved', '(د):', () => board({ found: FOUND })),
    {
      kind: 'work',
      id: 'products',
      stage: 7,
      ask: '(د): بعد تغيير الثقب، هل يبقى $(AB)$ موازيًا لـ $(CD)$؟',
      sheet: 'قارن $\\dfrac{OA}{OD}$ و $\\dfrac{OB}{OC}$ بالجداء المتصالب، ثمّ استنتج.',
      figure: () => board({ found: FOUND }),
      shape: [
        { tex: `${tex(M4.OB2)} \\times ${tex(M4.OD)} =` },
        { box: 'p', label: 'الجداء الأوّل', w: 4 },
        { tex: `\\qquad ${tex(M4.OC2)} \\times ${tex(M4.OA)} =` },
        { box: 'q', label: 'الجداء الثاني', w: 4 },
      ],
      choices: [
        { id: 'stays', text: 'اللوح يبقى أفقيًّا' },
        { id: 'cant', text: 'لا يمكن الحكم عليه' },
        { id: 'tilts', text: 'اللوح لا يبقى أفقيًّا' },
      ],
      check: (v, ctx, choice) => {
        if (!is(v.p, M4.p1))
          return {
            ok: false,
            fact: `$${tex(M4.OB2)} \\times ${tex(M4.OD)} = ${tex(M4.OB2)} \\times ${tex(minus(M4.OD, 5))} + ${tex(M4.OB2)} \\times 5$.`,
          };
        if (!is(v.q, M4.p2))
          return {
            ok: false,
            fact: `$${tex(M4.OC2)} \\times ${tex(M4.OA)} = ${tex(M4.OC2)} \\times ${tex(plus(M4.OA, 1))} - ${tex(M4.OC2)}$.`,
          };
        // after his choice, whatever it is, the world draws the board from A to B₂: tilted
        const figure = board({ moved: true, found: FOUND });
        if (choice === 'stays') return { ok: false, figure, fact: `$${tex(M4.p1)} \\ne ${tex(M4.p2)}$.` };
        if (choice === 'cant') return { ok: false, figure, fact: 'الجداءان مختلفان: النسبتان مختلفتان.' };
        return {
          ok: true,
          figure,
          // three lines: as one, « ورقتي » cut it at both ends
          lines: [
            { tex: `${tex(M4.OB2)} \\times ${tex(M4.OD)} = ${tex(M4.p1)}` },
            { tex: `${tex(M4.OC2)} \\times ${tex(M4.OA)} = ${tex(M4.p2)}` },
            { tex: `${tex(M4.p1)} \\ne ${tex(M4.p2)}` },
            { text: '(د): اللوح لا يبقى أفقيًّا.' },
          ],
        };
      },
    },
    {
      kind: 'work',
      id: 'answer',
      stage: 8,
      pay: 20,
      ask: 'حرّر جوابك.',
      sheet: 'اكتب جملة جواب لكلّ سؤال، بعددها ووحدتها.',
      figure: () => board({ moved: true, found: FOUND }),
      shape: [
        { tex: 'AB =' },
        { box: 'ab', label: 'AB', ...BOX },
        { tex: '\\mathrm{cm} \\qquad IJ =' },
        { box: 'ij', label: 'IJ', ...BOX },
        { tex: '\\mathrm{cm} \\qquad' },
        { box: 'lo', label: 'أصغر ارتفاع مناسب', ...WHOLE },
        { tex: '\\le IJ \\le' },
        { box: 'hi', label: 'أكبر ارتفاع مناسب', ...WHOLE },
      ],
      choices: [
        { id: 'both', text: '(ا) أفقيّ، (د) أفقيّ' },
        { id: 'right', text: '(ا) أفقيّ، (د) ليس أفقيًّا' },
        { id: 'none', text: '(ا) ليس أفقيًّا، (د) ليس أفقيًّا' },
      ],
      check: (v, ctx, choice) => {
        if (!is(v.ab, M4.AB) || !is(v.ij, M4.IJ) || !is(v.lo, M4.low) || !is(v.hi, M4.high))
          return { ok: false, fact: 'أكمل بأعداد ورقتك.' };
        if (choice === 'both') return { ok: false, fact: `$${tex(M4.p1)} \\ne ${tex(M4.p2)}$.` };
        if (choice === 'none') return { ok: false, fact: 'النسبتان متساويتان.' };
        return { ok: true, line: { text: 'اللوح أفقيّ، طوله وارتفاعه مناسبان لريم؛ وبعد تغيير الثقب يميل.' } };
      },
    },
  ],

  model: [
    {
      t: `(ا) $\\dfrac{OA}{OD} = \\dfrac{OB}{OC} = ${tex(M4.k)}$، و $O$ بين $A$ و $D$ وبين $B$ و $C$: $(AB) \\parallel (CD)$.`,
    },
    { t: `(ب) $OC = OD$: $I$ منتصف $[CD]$، $CD = ${tex(M4.CD)}$، و $AB = ${tex(M4.AB)}\\,\\mathrm{cm}$.` },
    { t: '(ج) $(AB) \\parallel (CD)$ و $(OI) \\perp (CD)$، إذن $(OJ) \\perp (AB)$: الارتفاع هو $IJ$.' },
    {
      tex: `OI^2 = ${tex(M4.OD)}^2 - ${tex(M4.ID)}^2 = ${tex(minus(squared(M4.OD), squared(M4.ID)))} \\qquad OI = ${tex(M4.OI)} \\qquad OJ = ${tex(M4.OJ)} \\qquad IJ = ${tex(M4.IJ)}`,
    },
    { t: `$${tex(M4.low)} \\le ${tex(M4.IJ)} \\le ${tex(M4.high)}$: الطاولة تناسب ريم.` },
    { t: `(د) $${tex(M4.OB2)} \\times ${tex(M4.OD)} = ${tex(M4.p1)} \\ne ${tex(M4.p2)}$: اللوح لا يبقى أفقيًّا.` },
  ],
  marker: [
    'كتبتُ الأداة قبل كلّ حساب',
    'في (ا) كتبتُ النسبتين والترتيب',
    'في (ج) سمّيتُ المثلّث القائم ووتره',
    'تحقّقتُ أنّ الارتفاع أصغر من الساق',
    'في (د) استعملتُ الجداء المتصالب',
  ],
};
