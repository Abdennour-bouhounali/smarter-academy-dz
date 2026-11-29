/**
 * MISSION 1 of « أدمج تعلّماتي » (unit 9) — « ظلّ المئذنة » (design §3.1; P1, P3). DATA only, played by
 * `gameworld/missions/MissionRunner.jsx` on the figure panel (`scene: { kind: 'figure' }`). A height by shadows whose END
 * is not on the ground: the minaret's shadow runs 16,5 m along the street, then climbs 2,5 m up the school's wall. He
 * chooses the stick's reading of the same hour, the triangle above the shadow on the wall, writes the equality, adds the
 * wall, and judges his height against the muezzin's balcony. Every number comes from `numbers.js › M1`; the figure the
 * world builds from what he typed comes from `figures.js › minaret`.
 */
import { minaret } from './figures';
import { M1, is, plus, sameRatio, tex, valueOf } from './numbers';

const m = (x) => `$${tex(x)}\\,\\mathrm{m}$`;
const BOX = { dec: true, w: 4 };
/** The figure with the summit at the height his numbers give, and its 10:00 ray (where it meets the wall or the street). */
const built = (H) => (H && H.n > 0n ? minaret({ top: H, L: true, rays: ['ten'] }) : null);

export const MINARET_SHADOW = {
  id: 'minaret-shadow',
  title: 'المهمّة 1',
  session: 'ظلّ المئذنة',
  bem: false,
  intro: 'وضعية إدماجية من الحيّ. حلّها كما في الامتحان: بورقة وقلم. الشكل يرسم ما تكتبه.',
  minutes: 20,
  scene: { kind: 'figure' },
  figure: minaret(),

  paper: [
    { t: 'في يوم مشمس من شهر جوان، أرادت أمينة تقدير ارتفاع مئذنة مسجد الحيّ $[KS]$، وهي ' },
    { t: 'شاقولية', mark: 'vertical' },
    { t: ': $K$ قدمها، والقمّة $S$ فوق $K$ مباشرة. غرست في ساحة ' },
    { t: 'مستوية', mark: 'flat' },
    { t: ' عصا شاقولية طولها ' },
    { t: m(M1.stick), mark: 'stick' },
    { t: '، وقاست ظلّها مرّتين: ' },
    { t: m(M1.ten), mark: 'ten' },
    { t: ' عند الساعة العاشرة صباحًا، و ' },
    { t: m(M1.five), mark: 'five' },
    { t: ' عند الساعة الخامسة مساءً.', br: true },
    { t: 'عند الساعة العاشرة', mark: 'hour' },
    { t: '، يمتدّ ظلّ المئذنة على أرض الشارع المستوية ' },
    { t: m(M1.ground), mark: 'ground' },
    { t: ' من $K$ حتّى جدار المدرسة المقابل، ثمّ يصعد على الجدار ' },
    { t: 'الشاقولي', mark: 'vertical' },
    { t: ' إلى ارتفاع ' },
    { t: m(M1.wall), mark: 'wall' },
    { t: '.', br: true },
    { t: 'سلّم المئذنة ' },
    { t: tex(M1.stairs), mark: 'steps' },
    { t: ' درجة، ارتفاع كلّ درجة ' },
    { t: m(M1.riser), mark: 'step' },
    { t: '، ويصل إلى شرفة المؤذّن تحت القمّة.', br: true },
    { t: '(ا) ' },
    { t: 'احسب ارتفاع المئذنة $KS$', goal: 'height' },
    { t: '.', br: true },
    { t: '(ب) ' },
    { t: 'هل نتيجتك ملائمة؟ علّل باستعمال سلّم المئذنة', goal: 'fit' },
    { t: '.' },
  ],
  data: [
    { id: 'vertical', text: 'المئذنة والجدار شاقوليان', say: 'شرط بلا عدد: المئذنة والجدار عموديان على الأرض.' },
    { id: 'flat', text: 'الساحة والشارع مستويان', say: 'شرط بلا عدد: الأرض أفقية.' },
    { id: 'stick', text: `طول العصا ${m(M1.stick)}`, say: `${m(M1.stick)}: طول العصا الشاقولية.` },
    { id: 'ten', text: `ظلّ العصا ${m(M1.ten)} عند الساعة العاشرة`, say: `${m(M1.ten)}: ظلّ العصا صباحًا.` },
    { id: 'five', text: `ظلّ العصا ${m(M1.five)} عند الساعة الخامسة`, say: `${m(M1.five)}: ظلّ العصا مساءً.` },
    { id: 'hour', text: 'ظلّ المئذنة عند الساعة العاشرة', say: 'شرط: ساعة ظلّ المئذنة.' },
    {
      id: 'ground',
      text: `ظلّ المئذنة على الأرض ${m(M1.ground)}`,
      say: `${m(M1.ground)}: الظلّ على الشارع، من $K$ إلى الجدار.`,
    },
    { id: 'wall', text: `الظلّ على الجدار ${m(M1.wall)}`, say: `${m(M1.wall)}: ما صعده الظلّ على الجدار.` },
    { id: 'steps', text: `السلّم ${tex(M1.stairs)} درجة`, say: `${tex(M1.stairs)}: عدد درجات السلّم.` },
    { id: 'step', text: `ارتفاع الدرجة ${m(M1.riser)}`, say: `${m(M1.riser)}: ارتفاع درجة واحدة.` },
  ],
  goals: [
    { id: 'height', label: '(ا)', text: 'ارتفاع المئذنة $KS$' },
    { id: 'fit', label: '(ب)', text: 'هل النتيجة ملائمة؟' },
  ],

  steps: [
    { kind: 'data', id: 'data', stage: 1 },
    { kind: 'goal', id: 'goal', stage: 2 },
    {
      kind: 'work',
      id: 'hourPick',
      stage: 3,
      ask: 'أيّ ظلّ للعصا تستعمل مع ظلّ المئذنة؟',
      sheet: 'اكتب الظلّ الذي اخترته ولماذا.',
      figure: () => minaret(),
      shape: [],
      choices: [
        { id: 'five', text: `${m(M1.five)}: الظلّ الأطول يُقاس بدقّة أكبر` },
        { id: 'ten', text: `${m(M1.ten)}: قيس في ساعة ظلّ المئذنة` },
        { id: 'any', text: 'أيّهما: نسبة العصا إلى ظلّها لا تتغيّر' },
      ],
      check: (v, ctx, choice) => {
        if (choice === 'five')
          return {
            ok: false,
            figure: minaret({ rays: ['five'] }),
            fact: 'عند الساعة الخامسة تأتي الأشعّة بميل آخر: شعاعها من $S$ لا يمرّ بـ $E$.',
          };
        if (choice === 'any')
          return { ok: false, figure: minaret({ rays: ['ten', 'five'] }), fact: 'الظلّ يتغيّر مع الساعة.' };
        return {
          ok: true,
          line: { text: 'أستعمل ظلّ العصا عند الساعة العاشرة: ساعة ظلّ المئذنة.' },
          fact: 'الشعاعان من الساعة نفسها متوازيان.',
        };
      },
    },
    {
      kind: 'work',
      id: 'triangle',
      stage: 4,
      ask: 'في أيّ مثلّث تحسب ارتفاع المئذنة؟',
      sheet: 'ارسم على ورقتك المثلّث الذي تختاره.',
      figure: () => minaret({ L: true }),
      shape: [],
      choices: [
        { id: 'SKW', text: 'المثلّث $SKW$' },
        { id: 'SLE', text: 'المثلّث $SLE$' },
        { id: 'SKE', text: 'المثلّث $SKE$' },
      ],
      check: (v, ctx, choice) => {
        if (choice === 'SKW')
          return {
            ok: false,
            figure: minaret({ L: true, tint: 'SKW' }),
            fact: 'في هذا المثلّث ينتهي الظلّ عند قدم الجدار، وظلّ المئذنة يصعد على الجدار.',
          };
        if (choice === 'SKE')
          return {
            ok: false,
            figure: minaret({ L: true, tint: 'SKE' }),
            fact: 'الضلع $[KE]$ مائل: ليس ظلًّا على أرض أفقية مثل ظلّ العصا.',
          };
        return {
          ok: true,
          figure: minaret({ L: true, tint: 'SLE', parallel: true }),
          line: { tex: '(LE) \\parallel (KW)' },
        };
      },
    },
    {
      kind: 'work',
      id: 'rectangle',
      stage: 4,
      ask: 'ما طولا ضلعي المستطيل؟',
      sheet: '$KLEW$ مستطيل: اكتب $KL$ و $LE$.',
      figure: () => minaret({ L: true, tint: 'SLE', parallel: true }),
      shape: [
        { tex: 'KL =' },
        { box: 'kl', label: 'KL', ...BOX },
        { tex: '\\mathrm{m} \\qquad LE =' },
        { box: 'le', label: 'LE', ...BOX },
        { tex: '\\mathrm{m}' },
      ],
      check: (v) => {
        if (!is(v.kl, M1.KL)) return { ok: false, fact: '$KL$ على المئذنة، مقابل ما صعده الظلّ على الجدار.' };
        if (!is(v.le, M1.LE)) return { ok: false, fact: '$LE$ يقابل $[KW]$ في المستطيل.' };
        return {
          ok: true,
          lines: [{ tex: `KL = ${tex(M1.KL)}\\ \\mathrm{m}` }, { tex: `LE = ${tex(M1.LE)}\\ \\mathrm{m}` }],
        };
      },
    },
    {
      kind: 'work',
      id: 'equality',
      stage: 5,
      ask: 'ما طول $LS$؟',
      sheet: 'اكتب المساواة في المثلّثين، ثمّ احسب $LS$.',
      figure: () => minaret({ L: true, tint: 'SLE', parallel: true }),
      shape: [
        { frac: { n: 'LS', d: { box: 'le', label: 'مقام النسبة الأولى', ...BOX } } },
        { tex: '=' },
        {
          frac: {
            n: { box: 'a', label: 'بسط النسبة الثانية', ...BOX },
            d: { box: 'b', label: 'مقام النسبة الثانية', ...BOX },
          },
        },
        { tex: '\\qquad LS =' },
        { box: 'ls', label: 'LS', ...BOX },
        { tex: '\\mathrm{m}' },
      ],
      check: (v) => {
        const ls = valueOf(v.ls);
        const figure = built(ls && plus(M1.wall, ls));
        const a = valueOf(v.a);
        const b = valueOf(v.b);
        if (is(v.le, M1.wrong.slant))
          return { ok: false, figure, fact: `$${tex(M1.wrong.slant)}$ ليس طولًا أفقيًّا: جزء منه على الجدار.` };
        if (!is(v.le, M1.LE)) return { ok: false, figure, fact: 'الطول الأفقيّ تحت $[LS]$ في المثلّث $SLE$ هو $LE$.' };
        if (a && b && b.n !== 0n && sameRatio(a, b, M1.ten, M1.stick))
          return { ok: false, figure, fact: 'في المثلّثين، الارتفاع فوق الظلّ في الطرفين.' };
        if (is(v.a, M1.stick) && is(v.b, M1.five))
          return { ok: false, figure, fact: `ظلّ ${m(M1.five)} من الساعة الخامسة.` };
        if (!(a && b && b.n !== 0n && sameRatio(a, b, M1.stick, M1.ten)))
          return { ok: false, figure, fact: 'في الطرف الثاني مثلّث العصا عند الساعة العاشرة: الارتفاع فوق الظلّ.' };
        if (!is(v.ls, M1.LS)) return { ok: false, figure, fact: 'راجع الجداء المتصالب على ورقتك.' };
        return {
          ok: true,
          figure,
          lines: [
            { tex: `\\dfrac{LS}{${tex(M1.LE)}} = \\dfrac{${tex(M1.stick)}}{${tex(M1.ten)}}` },
            { tex: `LS = ${tex(M1.LS)}\\ \\mathrm{m}` },
          ],
        };
      },
    },
    {
      kind: 'work',
      id: 'height',
      stage: 5,
      ask: 'ما ارتفاع المئذنة كلّها؟',
      sheet: '$KS = KL + LS$',
      figure: () => minaret({ L: true, tint: 'SLE', parallel: true }),
      shape: [
        { tex: 'KS =' },
        { box: 'p', label: 'الحدّ الأوّل', ...BOX },
        { tex: '+' },
        { box: 'q', label: 'الحدّ الثاني', ...BOX },
        { tex: '=' },
        { box: 'ks', label: 'KS', ...BOX },
        { tex: '\\mathrm{m}' },
      ],
      check: (v) => {
        const figure = built(valueOf(v.ks));
        if (is(v.ks, M1.wrong.KSnoWall))
          return { ok: false, figure, fact: 'بهذا الارتفاع ينتهي الظلّ عند قدم الجدار، لا على ارتفاع منه.' };
        const terms = [valueOf(v.p), valueOf(v.q)];
        const both = (x, y) => is(v.p, x) && is(v.q, y);
        if (!both(M1.KL, M1.LS) && !both(M1.LS, M1.KL))
          return { ok: false, figure, fact: '$KL$ من المستطيل، و $LS$ من المساواة.' };
        if (!terms.every(Boolean) || !is(v.ks, plus(terms[0], terms[1])))
          return { ok: false, figure, fact: 'اجمع من جديد: $KL + LS$.' };
        return {
          ok: true,
          figure: minaret({ known: true, L: true, rays: ['ten'] }),
          line: { tex: `KS = ${tex(M1.KL)} + ${tex(M1.LS)} = ${tex(M1.KS)}\\ \\mathrm{m}` },
        };
      },
    },
    {
      kind: 'work',
      id: 'fit',
      stage: 6,
      ask: 'هل ارتفاعك ملائم؟',
      sheet: 'احسب ارتفاع الشرفة، وقارنه بارتفاع المئذنة.',
      figure: () => minaret({ known: true, L: true, rays: ['ten'] }),
      shape: [
        { tex: `${tex(M1.stairs)} \\times ${tex(M1.riser)} =` },
        { box: 'b', label: 'ارتفاع الشرفة', ...BOX },
        { tex: '\\mathrm{m}' },
      ],
      choices: [
        { id: 'low', text: 'غير ملائمة: المئذنة أخفض من الشرفة' },
        { id: 'cant', text: 'لا يمكن الحكم: السلّم تحت القمّة' },
        { id: 'fit', text: 'ملائمة: المئذنة أعلى من الشرفة' },
      ],
      check: (v, ctx, choice) => {
        if (!is(v.b, M1.balcony)) return { ok: false, fact: `فاصلة واحدة: $${tex(M1.riser)}$ عُشران.` };
        if (choice === 'low') return { ok: false, fact: 'القمّة فوق الشرفة: قارن العددين.' };
        if (choice === 'cant') return { ok: false, fact: 'السلّم يعطي ارتفاعًا تحت القمّة: قارن به.' };
        return { ok: true, line: { tex: `${tex(M1.balcony)} < ${tex(M1.KS)}` } };
      },
    },
    {
      kind: 'review',
      id: 'copy',
      stage: 7,
      title: 'ورقة زميلك',
      ask: 'ورقة زميل: اقرأها كلّها، ثمّ اضغط على السطر الذي فيه الخطأ.',
      figure: () => minaret({ rays: ['ten', 'five'] }),
      lines: [
        {
          id: 'c1',
          tex: `\\dfrac{LS}{${tex(M1.LE)}} = \\dfrac{${tex(M1.stick)}}{${tex(M1.five)}}`,
        },
        { id: 'c2', tex: `LS = ${tex(M1.wrong.LS17)}`, holds: 'الحساب صحيح.' },
        {
          id: 'c3',
          tex: `KS = ${tex(M1.KL)} + ${tex(M1.wrong.LS17)} = ${tex(M1.wrong.KS17)}\\ \\mathrm{m}`,
          holds: `الجمع صحيح — لكنّ ${m(M1.wrong.KS17)} أخفض من الشرفة: الخطأ قبله.`,
        },
      ],
      wrong: 'c1',
      why: `ظلّ العصا ${m(M1.five)} من الساعة الخامسة، وظلّ المئذنة من العاشرة: الشعاعان ليسا متوازيين.`,
      fix: 'اكتب على ورقة زميلك السطر الصحيح.',
      line: { text: 'ورقة زميلي: ظلّ العصا من الساعة الخامسة، وظلّ المئذنة من العاشرة.' },
    },
    {
      kind: 'work',
      id: 'answer',
      stage: 8,
      pay: 20,
      rtl: true,
      ask: 'حرّر جوابك: جملة لكلّ سؤال.',
      sheet: 'اكتب جملة جواب لكلّ سؤال، بعددها ووحدتها.',
      figure: () => minaret({ known: true, L: true, rays: ['ten'] }),
      shape: [
        { t: 'ارتفاع المئذنة' },
        { box: 'ks', label: 'ارتفاع المئذنة', ...BOX },
        { tex: '\\mathrm{m}' },
        { t: '، وهو أعلى من الشرفة' },
        { box: 'b', label: 'ارتفاع الشرفة', ...BOX },
        { tex: '\\mathrm{m}' },
        { t: ': النتيجة ملائمة.' },
      ],
      check: (v) =>
        is(v.ks, M1.KS) && is(v.b, M1.balcony)
          ? {
              ok: true,
              line: { text: 'ارتفاع المئذنة أعلى من الشرفة: النتيجة ملائمة.' },
            }
          : { ok: false, fact: 'أكمل بأعداد ورقتك.' },
    },
  ],

  model: [
    {
      t: 'أنقل مثلّث العصا حتّى ينتهي ظلّها في $E$: الشعاعان من الساعة نفسها متوازيان، والعصا المنقولة توازي $[KS]$.',
    },
    { t: '$KLEW$ مستطيل.' },
    { tex: `\\dfrac{LS}{LE} = \\dfrac{${tex(M1.stick)}}{${tex(M1.ten)}} \\qquad LS = ${tex(M1.LS)}` },
    { tex: `KS = ${tex(M1.KL)} + ${tex(M1.LS)} = ${tex(M1.KS)}\\ \\mathrm{m}` },
    {
      tex: `${tex(M1.stairs)} \\times ${tex(M1.riser)} = ${tex(M1.balcony)} \\qquad ${tex(M1.balcony)} < ${tex(M1.KS)}`,
    },
    { t: 'المئذنة أعلى من الشرفة: النتيجة ملائمة.' },
  ],
  marker: [
    'كتبتُ لماذا أستعمل ظلّ الساعة العاشرة',
    'رسمتُ المثلّث فوق ظلّ الجدار',
    'كتبتُ المساواة قبل الحساب',
    'جمعتُ ارتفاع الجدار',
    'قارنتُ بالشرفة وكتبتُ جملة الملاءمة',
  ],
};
