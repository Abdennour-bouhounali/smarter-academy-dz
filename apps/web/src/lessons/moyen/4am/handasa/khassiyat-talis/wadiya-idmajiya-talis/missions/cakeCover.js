/**
 * MISSION 2 of « أدمج تعلّماتي » (unit 9) — « الكعكة تحت الغطاء », BUILT (design v9.1; P2, P3; the owner's rule of
 * 2026-11-29: « every exercise is BUILT »). DATA only, played by `gameworld/missions/MissionRunner.jsx` on the set « cake »
 * of the isle (`gameworld/missionIsle/sets/cake.js`), which draws what the LAW decides (`./cakeCover.law.js`).
 *
 * TWO THINGS SIDE BY SIDE (the owner's model, design v8.0): the EXERCISE — the whole statement, every number, and its
 * questions answered in order on the paper as on an exam sheet — and the WORLD of the same situation, a free sandbox: the
 * bakery stall with the transparent conical cover on its tray, the mould, and Sara, who has NOT baked the cake yet (a
 * dashed outline; she spreads or lifts 1 cm layers from the empty tray: a gap up to 9, it pierces from 10). He may turn
 * around it with the mouse at any moment, cut the solids with the glass in its two places (through the axis: the axial
 * section; horizontal: two circles), have the cover lifted, lay the tape on the statement's lengths. No step waits for the
 * world; a student who never touches it answers every question. What his answers BUILD — his cake baked at his h, his
 * volume poured into the mould, his cover's volume, the classmate's cake — the world shows as a consequence; the verdict is
 * the paper's. Every number comes from `numbers.js › M2S`.
 */
import * as LAW from './cakeCover.law';
import { M2S, approx, equal, is, over, tex, valueOf, write } from './numbers';

const cm = (x) => `$${tex(x)}\\,\\mathrm{cm}$`;
const BOX = { dec: true, w: 4 };
const ROUTES = {
  SIM: '\\dfrac{SI}{SO} = \\dfrac{IM}{OA}',
  ANM: '\\dfrac{AN}{AO} = \\dfrac{NM}{OS}',
};
/** What his baked cake does under the cover (the law's verdict), in the paper's words. */
const BAKED = {
  touch: 'كعكتك تلمس الغطاء: حافّتها العليا على الزجاج.',
  gap: 'بهذا الارتفاع يبقى فراغ بين الكعكة والغطاء.',
  pierce: 'بهذا الارتفاع تخترق الكعكة الغطاء.',
};
/** His volume poured into the mould, against the line of his h. */
const POURED = {
  short: 'العجين يقف تحت خطّ ارتفاع الكعكة في القالب.',
  above: 'العجين يتجاوز خطّ ارتفاع الكعكة في القالب.',
  over: 'العجين يفيض من القالب.',
};
/** The cover's volume, cut after its first decimal: « 5066,6… » (the model's comparison). */
const coverCut = `${tex((Math.floor(approx(M2S.cover) * 10) / 10).toFixed(1).replace('.', ','))}\\ldots`;

export const CAKE_COVER = {
  id: 'cake-cover',
  title: 'المهمّة 2',
  session: 'الكعكة تحت الغطاء',
  bem: false,
  intro: 'وضعية إدماجية من الحيّ: التمرين كاملًا كما في الامتحان، ومحلّ الحلويات أمامك بأعداده لتفهمه وتبني جوابك فيه.',
  minutes: 25,
  set: { id: 'cake', law: LAW },
  // the sandbox's own words (the runner's scene HUD and the first-time ring)
  sandbox: {
    ask: 'محلّ الحلويات: طبقات سارة، الغطاء، زجاج القطع والشريط بين يديك.',
    tour: 'هنا محلّ المسألة: يمكنك أن تطلب من سارة طبقات، وتقصّ المجسّمين بالزجاج، وتدور حولهما بالفأرة.',
  },

  // THE STATEMENT IS WHOLE, as an exam sheet gives it (design v9.1); the world shows the SAME numbers (`law.statementLabels`)
  paper: [
    { t: 'في محلّ حلويات الحيّ، تريد سارة أن تخبز أكبر كعكة تُعرض تحت غطاء شفّاف على شكل ' },
    { t: 'مخروط دوران', mark: 'cone' },
    { t: ' رأسه $S$، ارتفاعه ' },
    { t: `$SO = ${tex(M2S.H)}\\,\\mathrm{cm}$`, mark: 'SO' },
    { t: ' ونصف قطر قاعدته ' },
    { t: `$OA = ${tex(M2S.R)}\\,\\mathrm{cm}$`, mark: 'OA' },
    { t: '. الكعكة ' },
    { t: 'أسطوانة دوران', mark: 'cyl' },
    { t: '، ' },
    { t: 'قاعدتها على قاعدة الغطاء ومحورها محوره', mark: 'base' },
    { t: '، تُخبز في قالب قطره ' },
    { t: cm(M2S.D), mark: 'D' },
    { t: '.', br: true },
    { t: 'في المقطع المحوري، $I$ مركز الدائرة العليا للكعكة و $M$ نقطة من حافّتها العليا ' },
    { t: 'على الغطاء', mark: 'touch' },
    { t: '، و $N$ قدم $M$ على القاعدة.', br: true },
    { t: '(ا) ' },
    { t: 'ما أكبر ارتفاع $h$ يمكن أن تكون عليه الكعكة تحت الغطاء؟', goal: 'tallest', br: true },
    { t: '(ب) ' },
    { t: 'احسب حجم الكعكة بدلالة $\\pi$، ثمّ أعط قيمته المقرّبة إلى $1\\,\\mathrm{cm}^3$', goal: 'volume' },
    { t: '.', br: true },
    { t: '(ج) ' },
    { t: 'قارن حجم الكعكة بحجم الغطاء: هل نتيجتك ملائمة؟', goal: 'compare' },
  ],
  data: [
    { id: 'cone', text: 'الغطاء مخروط دوران', say: 'شرط بلا عدد: الغطاء مخروط دوران رأسه $S$.' },
    { id: 'SO', text: `$SO = ${tex(M2S.H)}\\,\\mathrm{cm}$`, say: `${cm(M2S.H)}: ارتفاع الغطاء.` },
    { id: 'OA', text: `$OA = ${tex(M2S.R)}\\,\\mathrm{cm}$`, say: `${cm(M2S.R)}: نصف قطر قاعدة الغطاء.` },
    { id: 'cyl', text: 'الكعكة أسطوانة دوران', say: 'شرط بلا عدد: الكعكة أسطوانة دوران.' },
    { id: 'base', text: 'على قاعدة الغطاء، والمحور نفسه', say: 'شرط بلا عدد: الكعكة والغطاء لهما المحور نفسه.' },
    { id: 'D', text: `قطر القالب ${cm(M2S.D)}`, say: `${cm(M2S.D)}: قطر قالب الكعكة.` },
    { id: 'touch', text: '$M$ على الغطاء', say: 'شرط بلا عدد: أكبر كعكة تلمس حافّتها العليا الغطاء.' },
  ],
  // THE POINTS, EXPLAINED (the legend « النقاط »; gate 6, note 8): one line each, never a number
  points: [
    { id: 'S', text: 'رأس الغطاء.' },
    { id: 'O', text: 'مركز القاعدة.' },
    { id: 'A', text: 'نقطة من حافّة القاعدة.' },
    { id: 'I', text: 'مركز الدائرة العليا للكعكة، و $IO = h$.' },
    { id: 'M', text: 'نقطة من حافّتها العليا، على الغطاء.' },
    { id: 'N', text: 'قدم $M$ على القاعدة.' },
  ],
  goals: [
    { id: 'tallest', label: '(ا)', text: 'أكبر ارتفاع $h$ للكعكة' },
    { id: 'volume', label: '(ب)', text: 'حجم الكعكة وقيمته المقرّبة' },
    { id: 'compare', label: '(ج)', text: 'مقارنة الحجمين' },
  ],

  steps: [
    { kind: 'data', id: 'data', stage: 1 },
    { kind: 'goal', id: 'goal', stage: 2 },
    {
      kind: 'work',
      id: 'radius',
      stage: 3,
      ask: 'اكتب نصف قطر الكعكة.',
      sheet: 'اكتب نصف قطر الكعكة.',
      shape: [{ tex: 'r =' }, { box: 'r', label: 'نصف قطر الكعكة', w: 2 }, { tex: '\\mathrm{cm}' }],
      check: (v) => {
        if (is(v.r, M2S.D)) return { ok: false, fact: `${cm(M2S.D)} قطر القالب، ونصف القطر نصفه.` };
        if (!is(v.r, M2S.r)) return { ok: false, fact: 'نصف قطر الكعكة نصف قطر القالب.' };
        return { ok: true, line: { tex: `r = ${tex(M2S.D)} \\div 2 = ${tex(M2S.r)}\\ \\mathrm{cm}` } };
      },
    },
    {
      kind: 'work',
      id: 'cut',
      stage: 4,
      ask: 'ما الشكل الذي يُظهر $h$ و $SO$ معًا؟',
      sheet: 'ارسم على ورقتك الشكل الذي اخترته.',
      shape: [],
      choices: [
        { id: 'flat', text: 'مقطع أفقيّ: دائرتان متداخلتان' },
        { id: 'axis', text: 'المقطع المحوري: مثلّث ومستطيل' },
        { id: 'top', text: 'منظر من الأعلى: دائرتان' },
      ],
      check: (v, ctx, choice) => {
        if (choice === 'flat') return { ok: false, fact: 'الدائرتان لا تُظهران الارتفاعين.' };
        if (choice === 'top') return { ok: false, fact: 'من الأعلى لا يظهر أيّ ارتفاع.' };
        return { ok: true, line: { text: 'المقطع المحوري: مثلّث متساوي الساقين، وعلى قاعدته مستطيل الكعكة.' } };
      },
    },
    {
      kind: 'work',
      id: 'equality',
      stage: 5,
      ask: 'أيّ مساواة تعطيك $h$؟',
      sheet: 'اكتب على ورقتك المساواة التي اخترتها.',
      shape: [],
      choices: [
        { id: 'h', tex: '\\dfrac{h}{SO} = \\dfrac{IM}{OA}' },
        { id: 'SIM', tex: ROUTES.SIM },
        { id: 'io', tex: '\\dfrac{SI}{IO} = \\dfrac{IM}{OA}' },
        { id: 'ANM', tex: ROUTES.ANM },
      ],
      check: (v, ctx, choice) => {
        if (choice === 'h') return { ok: false, fact: '$h$ هو $IO$، لا $SI$. بهذه المساواة تخترق الكعكة الغطاء.' };
        if (choice === 'io') return { ok: false, fact: '$IO$ قطعة، والضلع من الرأس هو $SO$.' };
        return { ok: true, line: { tex: ROUTES[choice] } };
      },
    },
    {
      kind: 'work',
      id: 'solve',
      stage: 6,
      ask: 'ما أكبر ارتفاع للكعكة؟',
      sheet: 'حلّ المساواة التي اخترتها.',
      world: 'تخبز سارة كعكتي',
      shape: [{ tex: 'h =' }, { box: 'h', label: 'h', ...BOX }, { tex: '\\mathrm{cm}' }],
      check: (v) => {
        const h = valueOf(v.h);
        if (!h || h.n <= 0n) return { ok: false, fact: 'لا ارتفاع سالب: ارتفاع الكعكة عدد موجب.' };
        const scene = { bake: write(h) };
        if (is(v.h, M2S.SI)) return { ok: false, scene, fact: 'هذا $SI$، جزء المحور فوق الكعكة.' };
        const fit = LAW.fit(write(h));
        if (fit === 'touch')
          return { ok: true, scene, fact: BAKED.touch, line: { tex: `h = ${tex(M2S.h)}\\ \\mathrm{cm}` } };
        return { ok: false, scene, fact: BAKED[fit] };
      },
    },
    {
      kind: 'work',
      id: 'volume',
      stage: 7,
      ask: 'اكتب حجم الكعكة بدلالة $\\pi$.',
      sheet: 'اكتب حجم الكعكة بدلالة $\\pi$.',
      world: 'اسكبي عجيني يا سارة',
      shape: [
        { tex: 'V = \\pi \\times' },
        { box: 'r', label: 'نصف القطر', w: 2 },
        { tex: '{}^2 \\times' },
        { box: 'h', label: 'الارتفاع', ...BOX },
        { tex: '=' },
        { box: 'v', label: 'الحجم', dec: true, w: 6 },
        { tex: '\\pi' },
      ],
      check: (v) => {
        const V = valueOf(v.v);
        const scene = V && V.n > 0n ? { pour: write(V) } : undefined;
        const poured = scene ? LAW.pour(write(V)).verdict : null;
        const said = (x) => (poured && poured !== 'line' ? `${x} ${POURED[poured]}` : x);
        if (is(v.r, M2S.D) || is(v.v, M2S.wrong.VD))
          return { ok: false, scene, fact: said(`${cm(M2S.D)} قطر القالب.`) };
        if (!is(v.r, M2S.r)) return { ok: false, scene, fact: said('نصف قطر الكعكة نصف قطر القالب.') };
        if (!is(v.h, M2S.h)) return { ok: false, scene, fact: said('ارتفاع الكعكة هو $h$ الذي وجدته.') };
        if (is(v.v, M2S.wrong.Vflat)) return { ok: false, scene, fact: said('ربِّع نصف القطر.') };
        if (is(v.v, M2S.wrong.Vthird)) return { ok: false, scene, fact: said('الكعكة أسطوانة: لا ثلث في حجمها.') };
        if (!is(v.v, M2S.V)) return { ok: false, scene, fact: said('احسب الجداء من جديد.') };
        return {
          ok: true,
          scene,
          fact: 'العجين يصل إلى خطّ ارتفاع الكعكة في القالب.',
          line: { tex: `V = \\pi \\times ${tex(M2S.r)}^2 \\times ${tex(M2S.h)} = ${tex(M2S.V)}\\,\\pi` },
        };
      },
    },
    {
      kind: 'work',
      id: 'round',
      stage: 7,
      ask: 'أعط القيمة المقرّبة إلى $1\\,\\mathrm{cm}^3$.',
      sheet: 'القيمة المقرّبة إلى $1\\,\\mathrm{cm}^3$.',
      shape: [{ tex: 'V \\approx' }, { box: 'v', label: 'القيمة المقرّبة', w: 5 }, { tex: '\\mathrm{cm}^3' }],
      check: (v) => {
        if (is(v.v, M2S.wrong.V314round)) return { ok: false, fact: 'استعمل $\\pi$ في الحاسبة، لا $3{,}14$.' };
        if (!is(v.v, M2S.Vround))
          return { ok: false, fact: `احسب $${tex(M2S.V)} \\times \\pi$ بالحاسبة، ثمّ قرّب إلى الوحدة.` };
        return { ok: true, line: { tex: `V \\approx ${M2S.Vround}\\ \\mathrm{cm}^3` } };
      },
    },
    {
      kind: 'work',
      id: 'cover',
      stage: 8,
      ask: 'اكتب حجم الغطاء بدلالة $\\pi$.',
      sheet: 'اكتب حجم الغطاء بدلالة $\\pi$.',
      shape: [
        { tex: "V' =" },
        { frac: { n: { box: 'n', label: 'البسط', w: 5 }, d: { box: 'd', label: 'المقام', w: 2 } } },
        { tex: '\\pi' },
      ],
      check: (v) => {
        const n = valueOf(v.n);
        const d = valueOf(v.d);
        const value = n && d && d.n !== 0n ? over(n, d) : null;
        const scene = value ? { coverV: [write(n), write(d)] } : undefined;
        if (value && equal(value, M2S.wrong.coverCyl)) return { ok: false, scene, fact: 'الغطاء مخروط.' };
        if (!value || !equal(value, M2S.cover))
          return {
            ok: false,
            scene,
            fact: `الغطاء مخروط: نصف قطر قاعدته ${cm(M2S.R)} وارتفاعه ${cm(M2S.H)}.`,
          };
        return { ok: true, scene, line: { tex: `V' = ${tex(M2S.cover)}\\,\\pi` } };
      },
    },
    {
      kind: 'review',
      id: 'copy',
      stage: 9,
      title: 'ورقة زميلك',
      ask: `زميلك وجد $V \\approx ${M2S.wrong.VDround}\\,\\mathrm{cm}^3$ والغطاء $\\approx ${M2S.coverRound}\\,\\mathrm{cm}^3$. اضغط على السطر الذي فيه الخطأ.`,
      scene: { classmate: write(M2S.D) },
      lines: [
        {
          id: 'c1',
          tex: `\\dfrac{${tex(M2S.H)}-h}{${tex(M2S.H)}} = \\dfrac{${tex(M2S.r)}}{${tex(M2S.R)}}`,
          holds: 'المساواة صحيحة.',
        },
        { id: 'c2', tex: `h = ${tex(M2S.h)}`, holds: 'حلّ المساواة صحيح.' },
        { id: 'c3', tex: `V = \\pi \\times ${tex(M2S.D)}^2 \\times ${tex(M2S.h)}` },
        {
          id: 'c4',
          tex: `V = ${tex(M2S.wrong.VD)}\\pi \\approx ${M2S.wrong.VDround}`,
          holds: 'الحساب صحيح — لكنّ الكعكة لا تكون أكبر من غطائها: السطر الذي فيه الخطأ قبله.',
        },
      ],
      wrong: 'c3',
      why: `${cm(M2S.D)} قطر القالب: كعكة زميلك أعرض من قاعدة الغطاء.`,
      fix: 'صحّح السطر على ورقة زميلك: نصف القطر، لا القطر.',
      line: { text: 'ورقة زميلي: نصف القطر، لا القطر.' },
    },
    {
      kind: 'work',
      id: 'answer',
      stage: 10,
      pay: 20,
      rtl: true,
      ask: 'حرّر جوابك: جملة لكلّ سؤال.',
      sheet: 'اكتب جملة جواب لكلّ سؤال، بعددها ووحدتها.',
      shape: [
        { t: 'أكبر ارتفاع' },
        { box: 'h', label: 'أكبر ارتفاع', ...BOX },
        { tex: '\\mathrm{cm}' },
        { t: '، وحجم الكعكة' },
        { box: 'v', label: 'الحجم بدلالة π', dec: true, w: 6 },
        { tex: '\\pi \\approx' },
        { box: 'a', label: 'القيمة المقرّبة', w: 5 },
        { tex: '\\mathrm{cm}^3' },
        { t: '، أصغر من حجم الغطاء: النتيجة ملائمة.' },
      ],
      check: (v) =>
        is(v.h, M2S.h) && is(v.v, M2S.V) && is(v.a, M2S.Vround)
          ? { ok: true, line: { text: 'حجم الكعكة أصغر من حجم الغطاء: النتيجة ملائمة.' } }
          : { ok: false, fact: 'أكمل بأعداد ورقتك.' },
    },
  ],

  model: [
    { t: "المقطع المحوري: مثلّث متساوي الساقين $SAA'$، وعلى قاعدته مستطيل الكعكة $MNN'M'$." },
    { t: 'أكبر كعكة تلمس حافّتها العليا الغطاء: $M$ على $[SA]$، و $(IM) \\parallel (OA)$.' },
    {
      t: 'حسب خاصية طالس، طريقان صحيحان: في المثلّث $SOA$ و $(IM) \\parallel (OA)$، أو في المثلّث $AOS$ و $(NM) \\parallel (OS)$:',
    },
    {
      tex: `\\dfrac{${tex(M2S.H)}-h}{${tex(M2S.H)}} = \\dfrac{${tex(M2S.r)}}{${tex(M2S.R)}} \\qquad \\dfrac{${tex(M2S.R)}-${tex(M2S.r)}}{${tex(M2S.R)}} = \\dfrac{h}{${tex(M2S.H)}} \\qquad h = ${tex(M2S.h)}`,
    },
    {
      t: `الغطاء فوق الكعكة مخروط صغير: $k = ${tex(M2S.k)}$، و $SI = ${tex(M2S.H)} \\times ${tex(M2S.k)} = ${tex(M2S.SI)}$.`,
    },
    { tex: `V = ${tex(M2S.V)}\\,\\pi \\approx ${M2S.Vround}\\ \\mathrm{cm}^3 \\qquad V' = ${tex(M2S.cover)}\\,\\pi` },
    { tex: `${tex(M2S.V)} < ${coverCut}` },
    { t: 'حجم الكعكة أصغر من حجم الغطاء: النتيجة ملائمة.' },
  ],
  marker: [
    'سطّرتُ المعطيات ورأيتها في المحلّ',
    'رسمتُ المقطع المحوري',
    'كتبتُ المساواة وحللتُها',
    'استعملتُ نصف القطر لا القطر',
    'كتبتُ الحجم بدلالة $\\pi$ ثمّ قيمته المقرّبة',
    'قارنتُ بحجم الغطاء',
  ],
};
