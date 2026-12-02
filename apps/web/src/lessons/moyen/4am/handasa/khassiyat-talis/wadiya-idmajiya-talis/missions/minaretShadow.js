/**
 * MISSION 1 of « أدمج تعلّماتي » (unit 9) — « ظلّ المئذنة », BUILT (design v5.1 §3.1; P1, P3; the owner's rule of
 * 2026-11-29: « every exercise is BUILT »). DATA only, played by `gameworld/missions/MissionRunner.jsx` on the set
 * « minaret » of the isle (`gameworld/missionIsle/sets/minaret.js`), which draws what the LAW decides
 * (`./minaretShadow.law.js`: the yard, the sun at two hours, every shadow, the tape's lines and marks, his ray).
 *
 * TWO THINGS SIDE BY SIDE (owner, 2026-11-29): the EXERCISE — the whole statement and its questions, answered in order
 * on the paper exactly as an exam sheet — and the WORLD of the same situation, a free sandbox (`set: { id: 'minaret' }`):
 * he may turn around it with the mouse, open it (« إلى الساحة ») and walk, turn the mosque's clock, stretch the tape, slide
 * the stick's triangle along the level string; it shows the statement's numbers and letters, « ؟ » on the minaret. No step
 * waits for the world; a student who never touches it answers every question. What his answers BUILD (the hour he picked,
 * his height and its 10:00 ray, the gallery, the classmate's light) the world shows, as a consequence he may look at; the
 * verdict is the paper's check (the law computes where his ray lands). Every
 * number comes from `numbers.js › M1S`.
 */
import * as LAW from './minaretShadow.law';
import { M1S, is, plus, sameRatio, tex, times, valueOf, write } from './numbers';

const m = (x) => `$${tex(x)}\\,\\mathrm{m}$`;
const BOX = { dec: true, w: 4 };
/** His KW, as he wrote it at step 5 (exact), or null. */
const kwOf = (ctx) => valueOf(ctx.vals.kw?.kw);

/** The fact of where his ray landed (the set's verdict, `law.rayVerdict`). */
const RAY_SAY = {
  street: 'شعاعك يصل إلى الشارع قبل الجدار.',
  foot: 'شعاعك ينتهي عند قدم الجدار.',
  below: 'شعاعك ينتهي على الجدار تحت $E$.',
  above: 'شعاعك ينتهي على الجدار فوق $E$.',
  over: 'شعاعك يمرّ فوق الجدار.',
};
/** The thing his KW forgot (gate 4, condition 3: the fact never gives the second box). */
const KW_SAY = {
  face: '$K$ مركز القاعدة، لا واجهتها.',
  whole: 'الضلع كلّه من واجهة إلى واجهة.',
  terms: 'من $K$ إلى الواجهة، ثمّ من الواجهة إلى الجدار.',
};

export const MINARET_SHADOW = {
  id: 'minaret-shadow',
  title: 'المهمّة 1',
  session: 'ظلّ المئذنة',
  bem: false,
  intro: 'وضعية إدماجية من الحيّ: التمرين كاملًا كما في الامتحان، وساحة المسجد أمامك بأعداده لتفهمه وتبني جوابك فيها.',
  minutes: 30,
  // the set of the isle, and the law it draws
  set: { id: 'minaret', law: LAW },
  // the sandbox's own words (the runner's scene HUD and the first-time ring: an invitation, never a task)
  sandbox: {
    ask: 'ساحة التمرين: الساعة والشريط ومثلّث العصا والخيط بين يديك.',
    tour: 'هنا ساحة المسألة: يمكنك أن تحرّك الشمس بساعة المسجد وتشاهد الظلال، وتدور حولها بالفأرة.',
  },

  // THE STATEMENT IS WHOLE, as an exam sheet gives it (owner, 2026-11-29: « the student sees the exercise exactly like
  // the exam, with all the numbers, and support that with the world of the exercise »); the world shows the SAME numbers
  // on the things they measure (`law.statementLabels`)
  paper: [
    { t: 'في يوم مشمس من شهر جوان، أرادت أمينة تقدير ارتفاع مئذنة مسجد الحيّ، وهي ' },
    { t: 'شاقولية', mark: 'vertical' },
    { t: '، قاعدتها مربّع ضلعه ' },
    { t: m(M1S.side), mark: 'side' },
    { t: ' مركزه $K$، وتنتهي بقمّة مدبّبة $S$ فوق $K$ مباشرة.', br: true },
    { t: 'غرست أمينة في الساحة ' },
    { t: 'المستوية', mark: 'flat' },
    { t: ' عصا شاقولية طولها ' },
    { t: m(M1S.stick), mark: 'stick' },
    { t: '، فكان ظلّها ' },
    { t: m(M1S.ten), mark: 'ten' },
    { t: ' عند الساعة العاشرة صباحًا، و ' },
    { t: m(M1S.five), mark: 'five' },
    { t: ' عند الساعة الخامسة مساءً.', br: true },
    { t: 'عند الساعة العاشرة', mark: 'hour' },
    { t: '، يعبر ظلّ المئذنة الشارع من واجهتها إلى جدار المدرسة المقابل، على مسافة ' },
    { t: m(M1S.face), mark: 'face' },
    { t: '، ثمّ يصعد على الجدار، وينتهي ظلّ القمّة $S$ في النقطة $E$ على ارتفاع ' },
    { t: m(M1S.E), mark: 'wall' },
    { t: '.', br: true },
    { t: 'سلّم المئذنة ' },
    { t: tex(M1S.stairs), mark: 'stairs' },
    { t: ' درجة، ارتفاع كلّ درجة ' },
    { t: m(M1S.riser), mark: 'riser' },
    { t: '، ويصل إلى شرفة المؤذّن.', br: true },
    { t: '(ا) ' },
    { t: 'احسب ارتفاع المئذنة $KS$', goal: 'height' },
    { t: '.', br: true },
    { t: '(ب) ' },
    { t: 'هل نتيجتك ملائمة؟ علّل باستعمال سلّم المئذنة', goal: 'fit' },
    { t: '.' },
  ],
  // one short line each: « المعطيات » holds eleven of them in its column (16,5rem) without leaving the screen
  data: [
    { id: 'vertical', text: 'شاقولية: المئذنة، العصا، الجدار', say: 'شرط بلا عدد: عمودية على الأرض.' },
    { id: 'side', text: `ضلع القاعدة ${m(M1S.side)}`, say: `${m(M1S.side)}: ضلع القاعدة، مركزها $K$.` },
    { id: 'flat', text: 'الساحة والشارع مستويان', say: 'شرط بلا عدد: الأرض أفقية.' },
    { id: 'stick', text: `العصا ${m(M1S.stick)}`, say: `${m(M1S.stick)}: طول العصا.` },
    { id: 'ten', text: `ظلّها ${m(M1S.ten)} (العاشرة)`, say: `${m(M1S.ten)}: ظلّ العصا صباحًا.` },
    { id: 'five', text: `ظلّها ${m(M1S.five)} (الخامسة)`, say: `${m(M1S.five)}: ظلّ العصا مساءً.` },
    { id: 'hour', text: 'ظلّ المئذنة: العاشرة', say: 'شرط: ساعة ظلّ المئذنة.' },
    { id: 'face', text: `الواجهة–الجدار ${m(M1S.face)}`, say: `${m(M1S.face)}: من الواجهة إلى الجدار.` },
    { id: 'wall', text: `$E$ على الجدار ${m(M1S.E)}`, say: `${m(M1S.E)}: أين ينتهي ظلّ القمّة.` },
    { id: 'stairs', text: `السلّم ${tex(M1S.stairs)} درجة`, say: `${tex(M1S.stairs)}: عدد درجات السلّم.` },
    { id: 'riser', text: `الدرجة ${m(M1S.riser)}`, say: `${m(M1S.riser)}: ارتفاع درجة واحدة.` },
  ],
  // THE POINTS, EXPLAINED (the legend « النقاط », opened from the paper; owner, 2026-11-29): one line each, from the
  // statement and the steps' own sentences, never a number; a point met only at a later step is listed from it (`from`)
  points: [
    { id: 'K', text: 'مركز قاعدة المئذنة، على الأرض.' },
    { id: 'S', text: 'قمّة المئذنة المدبّبة، فوق $K$ مباشرة.' },
    { id: 'E', text: 'على جدار المدرسة: فيها ينتهي ظلّ القمّة $S$.' },
    { id: 'W', text: 'قدم الجدار تحت $E$، على الأرض.', from: 'kw' },
    { id: 'L', text: 'على $[KS]$ في مستوى $E$.', from: 'kl' },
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
      shape: [],
      choices: [
        { id: 'ten', text: `${m(M1S.ten)}: ظلّ الساعة العاشرة` },
        { id: 'five', text: `${m(M1S.five)}: ظلّ الساعة الخامسة` },
      ],
      check: (v, ctx, choice) =>
        choice === 'five'
          ? {
              ok: false,
              scene: { hour: 17 },
              fact: 'عند الساعة الخامسة لا يصل ظلّ المئذنة إلى الجدار: الظلّان ليسا من الساعة نفسها.',
            }
          : {
              ok: true,
              line: { text: 'أستعمل ظلّ العصا عند الساعة العاشرة: ساعة ظلّ المئذنة على الجدار.' },
            },
    },
    {
      kind: 'work',
      id: 'kw',
      stage: 4,
      ask: 'كم من $K$ إلى الجدار؟',
      sheet: 'اكتب $KW$ بأعداد التمرين.',
      shape: [
        { tex: 'KW =' },
        { box: 'a', label: 'الحدّ الأوّل', ...BOX },
        { tex: '+' },
        { box: 'b', label: 'الحدّ الثاني', ...BOX },
        { tex: '=' },
        { box: 'kw', label: 'KW', ...BOX },
        { tex: '\\mathrm{m}' },
      ],
      // K is the base's CENTRE (gate B, B3, 2026-11-29): the two terms are the face–wall distance and HALF the side, in
      // either order; « 16,5 + 0 » (K at the face) or « 16,5 + 3 » (the whole side) is refused by its fact
      check: (v) => {
        const a = valueOf(v.a);
        const b = valueOf(v.b);
        if (!a || !b || !is(v.kw, plus(a, b))) return { ok: false, fact: 'اجمع من جديد.' };
        const terms = (x, y) => (is(v.a, x) && is(v.b, y)) || (is(v.a, y) && is(v.b, x));
        if (terms(M1S.face, M1S.half))
          return { ok: true, line: { tex: `KW = ${tex(a)} + ${tex(b)} = ${tex(M1S.KW)}\\ \\mathrm{m}` } };
        if (terms(M1S.face, M1S.side) || is(v.kw, M1S.wrong.KWwhole)) return { ok: false, fact: KW_SAY.whole };
        if (is(v.kw, M1S.wrong.KWface) || is(v.a, 0) || is(v.b, 0)) return { ok: false, fact: KW_SAY.face };
        return { ok: false, fact: KW_SAY.terms };
      },
    },
    {
      kind: 'work',
      id: 'kl',
      stage: 5,
      ask: 'اكتب $KL$ و $LE$.',
      sheet: '$L$ على $[KS]$ في مستوى $E$، و $KLEW$ مستطيل: اكتب $KL$ و $LE$.',
      shape: [
        { tex: 'KL =' },
        { box: 'kl', label: 'KL', ...BOX },
        { tex: '\\mathrm{m} \\qquad LE =' },
        { box: 'le', label: 'LE', ...BOX },
        { tex: '\\mathrm{m}' },
      ],
      check: (v, ctx) => {
        if (!is(v.kl, M1S.E)) return { ok: false, fact: '$KL$ ارتفاع الخيط.' };
        const kw = kwOf(ctx);
        if (!kw || !is(v.le, kw)) return { ok: false, fact: '$LE$ يقابل $KW$.' };
        return {
          ok: true,
          lines: [
            { tex: '(LE) \\parallel (KW)' },
            { tex: `KL = ${tex(M1S.E)}\\ \\mathrm{m}` },
            { tex: `LE = ${tex(kw)}\\ \\mathrm{m}` },
          ],
        };
      },
    },
    {
      kind: 'work',
      id: 'ratio',
      stage: 5,
      ask: 'اكتب المساواة في المثلّثين، ثمّ احسب $LS$.',
      sheet: 'اكتب المساواة في المثلّثين، ثمّ احسب $LS$.',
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
      check: (v, ctx) => {
        const kw = kwOf(ctx);
        const a = valueOf(v.a);
        const b = valueOf(v.b);
        if (!kw || !is(v.le, kw)) return { ok: false, fact: 'الطول الأفقيّ تحت $[LS]$ في المثلّث $SLE$ هو $LE$.' };
        if (is(v.a, M1S.stick) && is(v.b, M1S.five))
          return { ok: false, fact: `ظلّ ${m(M1S.five)} من الساعة الخامسة.` };
        if (a && b && b.n !== 0n && sameRatio(a, b, M1S.ten, M1S.stick))
          return { ok: false, fact: 'في المثلّثين، الارتفاع فوق الظلّ في الطرفين.' };
        if (!(a && b && b.n !== 0n && sameRatio(a, b, M1S.stick, M1S.ten)))
          return { ok: false, fact: 'في الطرف الثاني مثلّث العصا عند الساعة العاشرة: الارتفاع فوق الظلّ.' };
        if (!is(v.ls, times(kw, M1S.slope10))) return { ok: false, fact: 'راجع الجداء المتصالب على ورقتك.' };
        return {
          ok: true,
          lines: [
            { tex: `\\dfrac{LS}{${tex(kw)}} = \\dfrac{${tex(a)}}{${tex(b)}}` },
            { tex: `LS = ${tex(valueOf(v.ls))}\\ \\mathrm{m}` },
          ],
        };
      },
    },
    {
      kind: 'work',
      id: 'height',
      stage: 6,
      // one line in the header at 1366×768 (gate B, second reading: its second line was cut)
      ask: 'ما ارتفاع المئذنة $KS$؟ من ارتفاعك يخرج شعاع العاشرة.',
      sheet: '$KS = KL + LS$',
      world: 'ابنِ ارتفاعي',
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
        const p = valueOf(v.p);
        const q = valueOf(v.q);
        const ks = valueOf(v.ks);
        if (!p || !q || !ks || !is(v.ks, plus(p, q))) return { ok: false, fact: 'اجمع من جديد: $KL + LS$.' };
        const scene = { ray: write(ks) };
        const v9 = LAW.rayVerdict(ks);
        // his KW of step 4 is the right one (its check refuses any other); KS is KL + LS, in either order
        const terms = (is(v.p, M1S.E) && is(v.q, M1S.LS)) || (is(v.p, M1S.LS) && is(v.q, M1S.E));
        if (v9.on === 'on-E' && terms)
          return {
            ok: true,
            scene,
            fact: 'شعاعك ينتهي في $E$، حيث ينتهي ظلّ القمّة.',
            line: { tex: `KS = ${tex(p)} + ${tex(q)} = ${tex(ks)}\\ \\mathrm{m}` },
          };
        // the right total from other terms: nothing is built from it
        if (v9.on === 'on-E') return { ok: false, fact: '$KL$ من الخيط، و $LS$ من المساواة.' };
        const said = RAY_SAY[v9.on];
        if (!is(v.p, M1S.E) && !is(v.q, M1S.E)) return { ok: false, scene, fact: `${said} أين $KL$؟` };
        return { ok: false, scene, fact: `${said} $KL$ من الخيط، و $LS$ من المساواة.` };
      },
    },
    {
      kind: 'work',
      id: 'fit',
      stage: 7,
      ask: 'هل نتيجتك ملائمة؟ قارن بالشرفة.',
      sheet: 'احسب ارتفاع الشرفة من السلّم، وقارنه بارتفاع المئذنة.',
      shape: [
        { tex: `${tex(M1S.stairs)} \\times ${tex(M1S.riser)} =` },
        { box: 'b', label: 'ارتفاع الشرفة', ...BOX },
        { tex: '\\mathrm{m}' },
      ],
      choices: [
        { id: 'low', text: 'غير ملائمة: المئذنة أخفض من الشرفة' },
        { id: 'cant', text: 'لا يمكن الحكم: السلّم تحت القمّة' },
        { id: 'fit', text: 'ملائمة: المئذنة أعلى من الشرفة' },
      ],
      check: (v, ctx, choice) => {
        if (!is(v.b, M1S.balcony)) return { ok: false, fact: `فاصلة واحدة: $${tex(M1S.riser)}$ عُشران.` };
        if (choice === 'low')
          return { ok: false, scene: { gallery: true }, fact: 'الشرفة تضيء تحت ضوئك: قارن العددين.' };
        if (choice === 'cant') return { ok: false, fact: 'السلّم يعطي ارتفاعًا تحت القمّة: قارن به.' };
        return {
          ok: true,
          scene: { gallery: true },
          fact: 'الشرفة تضيء تحت ضوئك.',
          lines: [
            { tex: `${tex(M1S.stairs)} \\times ${tex(M1S.riser)} = ${tex(M1S.balcony)}\\ \\mathrm{m}` },
            { tex: `${tex(M1S.balcony)} < ${tex(M1S.KS)}` },
          ],
        };
      },
    },
    {
      kind: 'review',
      id: 'copy',
      stage: 8,
      title: 'ورقة زميلك',
      ask: 'ورقة زميل: اقرأها كلّها، ثمّ اضغط على السطر الذي فيه الخطأ.',
      scene: { classmate: write(M1S.wrong.KS17) },
      lines: [
        { id: 'c1', tex: `\\dfrac{LS}{${tex(M1S.KW)}} = \\dfrac{${tex(M1S.stick)}}{${tex(M1S.five)}}` },
        { id: 'c2', tex: `LS = ${tex(M1S.wrong.LS17)}`, holds: 'الحساب صحيح.' },
        {
          id: 'c3',
          tex: `KS = ${tex(M1S.E)} + ${tex(M1S.wrong.LS17)} = ${tex(M1S.wrong.KS17)}\\ \\mathrm{m}`,
          holds: `الجمع صحيح — لكنّ ${m(M1S.wrong.KS17)} أخفض من الشرفة: الخطأ قبله.`,
        },
      ],
      wrong: 'c1',
      why: `ظلّ العصا ${m(M1S.five)} من الساعة الخامسة، وظلّ المئذنة على الجدار من العاشرة: ضوء زميلك تحت الشرفة.`,
      fix: 'اكتب على ورقة زميلك السطر الصحيح.',
      line: { text: 'ورقة زميلي: ظلّ العصا من الساعة الخامسة، وظلّ المئذنة من العاشرة.' },
    },
    {
      kind: 'work',
      id: 'answer',
      stage: 9,
      pay: 20,
      rtl: true,
      ask: 'حرّر جوابك: جملة لكلّ سؤال.',
      sheet: 'اكتب جملة جواب لكلّ سؤال، بعددها ووحدتها.',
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
        is(v.ks, M1S.KS) && is(v.b, M1S.balcony)
          ? { ok: true, line: { text: 'ارتفاع المئذنة أعلى من الشرفة: النتيجة ملائمة.' } }
          : { ok: false, fact: 'أكمل بأعداد ورقتك.' },
    },
  ],

  model: [
    { tex: `KW = ${tex(M1S.face)} + ${tex(M1S.half)} = ${tex(M1S.KW)}\\ \\mathrm{m}` },
    { t: 'أنقل مثلّث العصا على الخيط الأفقي حتّى ينتهي ظلّها في $E$: الشعاعان من الساعة نفسها متوازيان.' },
    { t: 'حسب خاصية طالس في المثلّثين المتداخلين:' },
    {
      tex: `\\dfrac{LS}{LE} = \\dfrac{${tex(M1S.stick)}}{${tex(M1S.ten)}} \\qquad LS = ${tex(M1S.LS)}\\ \\mathrm{m}`,
    },
    { tex: `KS = ${tex(M1S.E)} + ${tex(M1S.LS)} = ${tex(M1S.KS)}\\ \\mathrm{m}` },
    {
      tex: `${tex(M1S.stairs)} \\times ${tex(M1S.riser)} = ${tex(M1S.balcony)} \\qquad ${tex(M1S.balcony)} < ${tex(M1S.KS)}`,
    },
    { t: 'المئذنة أعلى من الشرفة: النتيجة ملائمة.' },
  ],
  marker: [
    'سطّرتُ المعطيات ورأيتها في الساحة',
    'أضفتُ نصف الضلع: $K$ مركز القاعدة',
    'كتبتُ المساواة قبل الحساب',
    'جمعتُ $KL$ و $LS$',
    'قارنتُ بالشرفة وكتبتُ جملة الملاءمة',
  ],
};
