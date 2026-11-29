/**
 * MISSION 3 of « أدمج تعلّماتي » (unit 9) — « الكعكة تحت الغطاء » (design §3.3; P2, P3). DATA only, played by
 * `gameworld/missions/MissionRunner.jsx` on the figure panel. A cylinder inside a cone: the Thalès configuration hides
 * in the solid. He takes the radius from the mould's diameter, chooses the axial section among three drawings, TRIES
 * heights (the world puts the cake under the cover: a gap, or it pierces — the condition « the tallest cake touches »
 * is added to his data once he has seen both), chooses an equality (two routes are right), solves it, writes the two
 * volumes, and judges a classmate's cake larger than its cover. Every number comes from `numbers.js › M3`; the
 * drawings from `figures.js › solids, section, cuts`.
 */
import { ltr } from '../../../../../../common/gameworld/missions/words';
import { cuts, section, solids } from './figures';
import { M3, approx, equal, is, over, read, tex, times, valueOf } from './numbers';

const cm = (x) => `$${tex(x)}\\,\\mathrm{cm}$`;
const BOX = { dec: true, w: 4 };
const ROUTES = {
  SIM: '\\dfrac{SI}{SO} = \\dfrac{IM}{OA}',
  ANM: '\\dfrac{AN}{AO} = \\dfrac{NM}{OS}',
};
/** The cover's volume, cut after its first decimal: « 5066,6… ». */
const coverCut = `${tex(read((Math.floor(approx(M3.cover) * 10) / 10).toFixed(1)))}\\ldots`;
const SAYS = {
  gap: 'الكعكة تحت الغطاء، وبين حافّتها العليا والغطاء فراغ.',
  pierce: 'الكعكة تخترق الغطاء.',
};
const WORD = { gap: 'فراغ', pierce: 'تخترق', touch: 'تلمس' };

export const CAKE_COVER = {
  id: 'cake-cover',
  title: 'المهمّة 3',
  session: 'الكعكة تحت الغطاء',
  bem: false,
  intro: 'مجسّمان، أحدهما داخل الآخر. ابحث عن المستوي الذي يُظهر وضعية طالس.',
  minutes: 25,
  scene: { kind: 'figure' },
  figure: solids(),

  paper: [
    { t: 'في واجهة محلّ حلويات، تُعرض كعكة تحت غطاء شفّاف على شكل مخروط دوران، ارتفاعه ' },
    { t: cm(M3.H), mark: 'H' },
    { t: ' ونصف قطر قاعدته ' },
    { t: cm(M3.R), mark: 'R' },
    { t: '. الكعكة أسطوانة دوران، قاعدتها على قاعدة الغطاء، تُخبز في قالب قطره ' },
    { t: cm(M3.D), mark: 'D' },
    { t: '.', br: true },
    { t: '(ا) ' },
    { t: 'ما أكبر ارتفاع $h$ يمكن أن تكون عليه الكعكة تحت الغطاء؟', goal: 'tallest', br: true },
    { t: '(ب) ' },
    { t: 'احسب حجم الكعكة، ثمّ أعط قيمته المقرّبة إلى $1\\,\\mathrm{cm}^3$', goal: 'volume' },
    { t: '.', br: true },
    { t: '(ج) ' },
    { t: 'قارن حجم الكعكة بحجم الغطاء: هل نتيجتك ملائمة؟', goal: 'compare' },
  ],
  data: [
    { id: 'H', text: `ارتفاع الغطاء ${cm(M3.H)}`, say: `${cm(M3.H)}: ارتفاع المخروط.` },
    { id: 'R', text: `نصف قطر قاعدة الغطاء ${cm(M3.R)}`, say: `${cm(M3.R)}: نصف قطر قاعدة المخروط.` },
    { id: 'D', text: `قطر القالب ${cm(M3.D)}`, say: `${cm(M3.D)}: قطر قالب الكعكة.` },
    { id: 'touch', text: 'أكبر كعكة تلمس دائرتها العليا الغطاء', late: true },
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
      ask: 'ما نصف قطر الكعكة؟',
      sheet: 'اكتب نصف قطر الكعكة.',
      figure: () => solids(),
      shape: [{ tex: 'r =' }, { box: 'r', label: 'نصف قطر الكعكة', w: 2 }, { tex: '\\mathrm{cm}' }],
      check: (v) => {
        if (is(v.r, M3.D)) return { ok: false, fact: `${cm(M3.D)} قطر القالب، ونصف القطر نصفه.` };
        if (!is(v.r, M3.r)) return { ok: false, fact: 'نصف قطر الكعكة نصف قطر القالب.' };
        return { ok: true, line: { tex: `r = ${tex(M3.D)} \\div 2 = ${tex(M3.r)}\\ \\mathrm{cm}` } };
      },
    },
    {
      kind: 'work',
      id: 'cut',
      stage: 4,
      ask: 'قُصّ الغطاء والكعكة بمستوٍ يمرّ بالمحور: ماذا ترى؟',
      sheet: 'ارسم على ورقتك ما تراه في المستوي.',
      figure: () => solids(),
      shape: [],
      choices: [
        { id: 'circles', figure: cuts.circles() },
        { id: 'section', figure: cuts.section() },
        { id: 'apart', figure: cuts.apart() },
      ],
      check: (v, ctx, choice) => {
        if (choice === 'circles') return { ok: false, fact: 'هذا منظر من الأعلى: لا يُظهر الارتفاعين.' };
        if (choice === 'apart') return { ok: false, fact: 'الغطاء قطعة واحدة: مثلّث كامل، والكعكة داخله.' };
        return {
          ok: true,
          figure: section({ h: null }),
          line: { text: 'المقطع المحوري: مثلّث متساوي الساقين، وعلى قاعدته مستطيل.' },
        };
      },
    },
    {
      kind: 'tries',
      id: 'tries',
      stage: 5,
      label: 'ارتفاع الكعكة:',
      world: 'ضع الكعكة',
      go: 'أبحث عن الأكبر',
      max: approx(M3.H),
      figure: () => section({ h: null }),
      ask: (ctx) => {
        const t = ctx.vals.tries;
        if (!t || (!t.worked.length && !t.fails.length)) return 'جرّب ارتفاعًا للكعكة: الشكل يضعها تحت الغطاء.';
        if (!t.worked.length) return 'الكعكة تخترق الغطاء. جرّب ارتفاعًا أصغر.';
        if (!t.fails.length) return 'تحت الغطاء فراغ. جرّب ارتفاعًا أكبر.';
        return 'جرّب ارتفاعات أخرى، أو ابحث عن الأكبر.';
      },
      /** The world puts a cake of height n under the cover, whatever n is: a gap, or it pierces. */
      try: (n, ctx) => {
        const fit = M3.fit(n);
        const ok = fit !== 'pierce';
        const was = ctx.vals.tries ?? { worked: [], fails: [] };
        // « the tallest cake touches » is added to his data on the try that completes one gap AND one pierce
        const both = ok ? was.fails.length > 0 : was.worked.length > 0;
        return {
          ok,
          figure: section({ h: n, bare: false }),
          lines: [{ text: `${ltr(`h = ${n}`)}: ${WORD[fit]}`, tone: ok ? 'ok' : 'left' }],
          ...(both ? { owe: 'touch' } : {}),
          fact: SAYS[fit] ?? SAYS.gap,
        };
      },
      ready: (ctx) =>
        Boolean(ctx.vals.tries?.worked.length && ctx.vals.tries?.fails.length) && ctx.data.includes('touch'),
    },
    {
      kind: 'work',
      id: 'equality',
      stage: 6,
      ask: 'أيّ مساواة تعطيك أكبر ارتفاع $h$؟',
      sheet: 'اكتب على ورقتك المساواة التي تختارها.',
      figure: () => section({ h: null }),
      shape: [],
      choices: [
        { id: 'h', tex: '\\dfrac{h}{SO} = \\dfrac{IM}{OA}' },
        { id: 'SIM', tex: ROUTES.SIM },
        { id: 'io', tex: '\\dfrac{SI}{IO} = \\dfrac{IM}{OA}' },
        { id: 'ANM', tex: ROUTES.ANM },
      ],
      check: (v, ctx, choice) => {
        if (choice === 'h')
          return {
            ok: false,
            figure: section({ h: M3.wrong.hFlip }),
            fact: '$h$ هو $IO$، لا $SI$. بهذه المساواة تخترق الكعكة الغطاء.',
          };
        if (choice === 'io') return { ok: false, fact: '$IO$ قطعة، والضلع من الرأس هو $SO$.' };
        return { ok: true, figure: section({ tint: choice, bare: true }), line: { tex: ROUTES[choice] } };
      },
    },
    {
      kind: 'work',
      id: 'solve',
      stage: 7,
      world: 'ضع الكعكة',
      ask: 'ما أكبر ارتفاع للكعكة؟',
      sheet: 'حلّ المساواة التي اخترتها.',
      figure: () => section({ h: null }),
      shape: [{ tex: 'h =' }, { box: 'h', label: 'h', ...BOX }, { tex: '\\mathrm{cm}' }],
      check: (v) => {
        const h = valueOf(v.h);
        const figure = h ? section({ h, bare: false }) : null;
        if (is(v.h, M3.SI)) return { ok: false, figure, fact: 'هذا $SI$، جزء المحور فوق الكعكة.' };
        if (h && is(v.h, M3.h)) return { ok: true, figure, line: { tex: `h = ${tex(M3.h)}\\ \\mathrm{cm}` } };
        const fit = h ? M3.fit(h) : 'gap';
        return {
          ok: false,
          figure,
          fact: fit === 'pierce' ? 'بهذا الارتفاع تخترق الكعكة الغطاء.' : 'بهذا الارتفاع يبقى فراغ تحت الغطاء.',
        };
      },
    },
    {
      kind: 'work',
      id: 'volume',
      stage: 8,
      ask: 'ما حجم الكعكة؟',
      sheet: 'اكتب حجم الكعكة بدلالة $\\pi$.',
      figure: () => section({ bare: false }),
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
        if (is(v.r, M3.D) || is(v.v, M3.wrong.VD))
          return { ok: false, fact: `${cm(M3.D)} قطر القالب: نصف قطر الكعكة ${cm(M3.r)}.` };
        if (!is(v.r, M3.r)) return { ok: false, fact: 'نصف قطر الكعكة نصف قطر القالب.' };
        if (!is(v.h, M3.h)) return { ok: false, fact: 'ارتفاع الكعكة هو $h$ الذي وجدته.' };
        if (is(v.v, M3.wrong.Vflat)) return { ok: false, fact: `$${tex(M3.r)}^2 = ${tex(times(M3.r, M3.r))}$.` };
        if (is(v.v, M3.wrong.Vthird)) return { ok: false, fact: 'الكعكة أسطوانة: لا ثلث في حجمها.' };
        if (!is(v.v, M3.V)) return { ok: false, fact: `$${tex(M3.r)}^2 \\times ${tex(M3.h)}$: احسبه من جديد.` };
        return {
          ok: true,
          line: { tex: `V = \\pi \\times ${tex(M3.r)}^2 \\times ${tex(M3.h)} = ${tex(M3.V)}\\,\\pi` },
        };
      },
    },
    {
      kind: 'work',
      id: 'round',
      stage: 8,
      ask: 'ما القيمة المقرّبة لحجم الكعكة؟',
      sheet: 'القيمة المقرّبة إلى $1\\,\\mathrm{cm}^3$.',
      figure: () => section({ bare: false }),
      shape: [{ tex: 'V \\approx' }, { box: 'v', label: 'القيمة المقرّبة', w: 5 }, { tex: '\\mathrm{cm}^3' }],
      check: (v) => {
        if (is(v.v, M3.wrong.V314round))
          return { ok: false, fact: 'بـ $3{,}14$ تبتعد عن $\\pi$: استعمل $\\pi$ في الحاسبة.' };
        if (!is(v.v, M3.Vround))
          return { ok: false, fact: `احسب $${tex(M3.V)} \\times \\pi$ بالحاسبة، ثمّ قرّب إلى الوحدة.` };
        return { ok: true, line: { tex: `V \\approx ${M3.Vround}\\ \\mathrm{cm}^3` } };
      },
    },
    {
      kind: 'work',
      id: 'cover',
      stage: 9,
      ask: 'وما حجم الغطاء؟',
      sheet: 'اكتب حجم الغطاء بدلالة $\\pi$.',
      figure: () => solids(),
      shape: [
        { tex: "V' =" },
        { frac: { n: { box: 'n', label: 'البسط', w: 5 }, d: { box: 'd', label: 'المقام', w: 2 } } },
        { tex: '\\pi' },
      ],
      check: (v) => {
        const n = valueOf(v.n);
        const d = valueOf(v.d);
        const value = n && d && d.n !== 0n ? over(n, d) : null;
        if (value && equal(value, M3.wrong.coverCyl)) return { ok: false, fact: 'الغطاء مخروط.' };
        if (!value || !equal(value, M3.cover))
          return { ok: false, fact: `الغطاء مخروط: نصف قطر قاعدته ${cm(M3.R)} وارتفاعه ${cm(M3.H)}.` };
        return { ok: true, line: { tex: `V' = ${tex(M3.cover)}\\,\\pi` } };
      },
    },
    {
      kind: 'review',
      id: 'copy',
      stage: 10,
      title: 'ورقة زميلك',
      ask: `زميلك وجد $V \\approx ${M3.wrong.VDround}\\,\\mathrm{cm}^3$، والغطاء $\\approx ${M3.coverRound}\\,\\mathrm{cm}^3$. اضغط على السطر الذي فيه الخطأ.`,
      figure: () => section({ bare: false }),
      lines: [
        {
          id: 'c1',
          tex: `\\dfrac{${tex(M3.H)}-h}{${tex(M3.H)}} = \\dfrac{${tex(M3.r)}}{${tex(M3.R)}}`,
          holds: 'المساواة صحيحة.',
        },
        { id: 'c2', tex: `h = ${tex(M3.h)}`, holds: 'حلّ المساواة صحيح.' },
        { id: 'c3', tex: `V = \\pi \\times ${tex(M3.D)}^2 \\times ${tex(M3.h)}` },
        {
          id: 'c4',
          tex: `V = ${tex(M3.wrong.VD)}\\pi \\approx ${M3.wrong.VDround}\\ \\mathrm{cm}^3`,
          holds: 'الحساب صحيح — لكنّ الكعكة لا تكون أكبر من غطائها: الخطأ قبله.',
        },
      ],
      wrong: 'c3',
      why: `${cm(M3.D)} قطر القالب.`,
      fix: 'صحّح السطر على ورقة زميلك: نصف القطر، لا القطر.',
      line: { text: 'ورقة زميلي: نصف القطر، لا القطر.' },
    },
    {
      kind: 'work',
      id: 'answer',
      stage: 11,
      pay: 20,
      rtl: true,
      ask: 'حرّر جوابك: جملة لكلّ سؤال.',
      sheet: 'اكتب جملة جواب لكلّ سؤال، بعددها ووحدتها.',
      figure: () => section({ bare: false }),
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
        is(v.h, M3.h) && is(v.v, M3.V) && is(v.a, M3.Vround)
          ? { ok: true, line: { text: 'حجم الكعكة أصغر من حجم الغطاء: النتيجة ملائمة.' } }
          : { ok: false, fact: 'أكمل بأعداد ورقتك.' },
    },
  ],

  model: [
    { t: "المقطع المحوري: مثلّث متساوي الساقين $SAA'$، وعلى قاعدته مستطيل الكعكة $MNN'M'$." },
    { t: 'أكبر كعكة تلمس دائرتها العليا الغطاء: $M$ على $[SA]$، و $(IM) \\parallel (OA)$.' },
    { t: 'طريقان صحيحان، في المثلّث $SIM$ أو في المثلّث $ANM$:' },
    {
      tex: `\\dfrac{${tex(M3.H)}-h}{${tex(M3.H)}} = \\dfrac{${tex(M3.r)}}{${tex(M3.R)}} \\qquad \\dfrac{${tex(M3.R)}-${tex(M3.r)}}{${tex(M3.R)}} = \\dfrac{h}{${tex(M3.H)}} \\qquad h = ${tex(M3.h)}`,
    },
    {
      t: `الغطاء فوق الكعكة مخروط صغير: $k = ${tex(M3.k)}$، و $SI = ${tex(M3.H)} \\times ${tex(M3.k)} = ${tex(M3.SI)}$.`,
    },
    { tex: `V = ${tex(M3.V)}\\,\\pi \\approx ${M3.Vround}\\ \\mathrm{cm}^3 \\qquad V' = ${tex(M3.cover)}\\,\\pi` },
    { tex: `${tex(M3.V)} < ${coverCut}` },
    { t: 'حجم الكعكة أصغر من حجم الغطاء: النتيجة ملائمة.' },
  ],
  marker: [
    'رسمتُ المقطع المحوري',
    'كتبتُ لماذا أكبر كعكة تلمس الغطاء',
    'كتبتُ المساواة وحللتُها',
    'استعملتُ نصف القطر لا القطر',
    'كتبتُ الحجم بدلالة $\\pi$ ثمّ قيمته المقرّبة',
    'قارنتُ بحجم الغطاء',
  ],
};
