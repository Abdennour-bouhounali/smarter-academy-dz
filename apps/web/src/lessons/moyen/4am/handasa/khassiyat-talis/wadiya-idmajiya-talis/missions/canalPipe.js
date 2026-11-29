/**
 * MISSION 2 of « أدمج تعلّماتي » (unit 9) — « أنبوب فوق القناة » (design §3.2; P1, P2's equation, P3). DATA only, played
 * by `gameworld/missions/MissionRunner.jsx` on the figure panel. A crossing from a stake on HIS side: the parallels are
 * the two banks, the vertex S is behind the near bank, the unknown EM is a piece of the side SM — an EQUATION to write
 * and solve. He orders his work, says why the two lines are parallel, chooses the equality, distributes, solves,
 * checks; then judges a classmate's width against the slanted pipe, finds the width, and counts the pieces to buy.
 * Every number comes from `numbers.js › M2`; the pipe and the width the world lays come from `figures.js › canal`.
 */
import { counted } from '../../../../../../common/gameworld/missions/words';
import { canal } from './figures';
import { M2, compare, is, plus, tex, times, valueOf } from './numbers';

const m = (x) => `$${tex(x)}\\,\\mathrm{m}$`;
const BOX = { dec: true, w: 4 };
/** « قطعة واحدة », « قطعتين », « 3 قطع », « 11 قطعة » — after « يشتري ». */
const PIECES = ['قطعة واحدة', 'قطعتين', 'قطع', 'قطعة'];
const FOUND = { EM: M2.x };
/** A pipe of x laid from E: it stops short of the tank's opening M, reaches it, or passes it. */
const laid = (x) => (x && x.n > 0n ? canal({ pipe: x }) : canal());
const EQ_RIGHT = `\\dfrac{${tex(M2.SE)}}{${tex(M2.SE)} + x} = \\dfrac{${tex(M2.EF)}}{${tex(M2.MN)}}`;

export const CANAL_PIPE = {
  id: 'canal-pipe',
  title: 'المهمّة 2',
  session: 'أنبوب فوق القناة',
  bem: false,
  intro: 'وضعية بثلاثة أسئلة. رتّب خطواتك قبل أيّ حساب.',
  minutes: 25,
  scene: { kind: 'figure' },
  figure: canal(),

  paper: [
    { t: 'في مزرعة، يريد فلّاح مدّ أنبوب ماء فوق قناة سقي مستقيمة ' },
    { t: 'ضفّتاها متوازيتان', mark: 'banks' },
    { t: '، من النقطة $E$ على حافّة الضفّة القريبة منه إلى فتحة الحوض $M$ على حافّة الضفّة البعيدة. ' },
    { t: 'على حافّة الضفّة البعيدة أيضًا عمود كهرباء $N$، والمسافة بينهما في مخطّط المزرعة ' },
    { t: `$MN = ${tex(M2.MN)}\\,\\mathrm{m}$`, mark: 'MN' },
    { t: '.', br: true },
    { t: 'غرس الفلّاح وتدًا $S$ بعيدًا عن القناة بحيث ' },
    { t: 'النقط $S$ و $E$ و $M$ على استقامة واحدة', mark: 'SEM' },
    { t: '، ووتدًا $F$ على حافّة الضفّة القريبة بحيث ' },
    { t: 'النقط $S$ و $F$ و $N$ على استقامة واحدة', mark: 'SFN' },
    { t: '، ثمّ قاس ' },
    { t: `$SE = ${tex(M2.SE)}\\,\\mathrm{m}$`, mark: 'SE' },
    { t: ' و ' },
    { t: `$EF = ${tex(M2.EF)}\\,\\mathrm{m}$`, mark: 'EF' },
    { t: '. المستقيم المارّ بـ $S$ ' },
    { t: 'العمودي على الضفّتين', mark: 'perp' },
    { t: ' يقطع حافّة الضفّة القريبة في $H$ وحافّة الضفّة البعيدة في $K$، و ' },
    { t: `$SH = ${tex(M2.SH)}\\,\\mathrm{m}$`, mark: 'SH' },
    { t: '.', br: true },
    { t: 'يدخل الأنبوب ' },
    { t: `${m(M2.into)} في كلّ ضفّة`, mark: 'into' },
    { t: '، ويُباع ' },
    { t: `قطعًا طول كلّ منها ${m(M2.piece)}`, mark: 'piece' },
    { t: '.', br: true },
    { t: '(ا) ' },
    { t: 'احسب طول الأنبوب فوق الماء $EM$', goal: 'pipe' },
    { t: '.', br: true },
    { t: '(ب) ' },
    { t: 'احسب عرض القناة $HK$', goal: 'width' },
    { t: '.', br: true },
    { t: '(ج) ' },
    { t: 'كم قطعة يشتري الفلّاح؟', goal: 'buy' },
  ],
  data: [
    { id: 'banks', text: 'الضفّتان متوازيتان', say: 'شرط بلا عدد: حافّتا القناة متوازيتان.' },
    {
      id: 'MN',
      text: `$MN = ${tex(M2.MN)}\\,\\mathrm{m}$`,
      say: `${m(M2.MN)}: من فتحة الحوض إلى العمود، على الضفّة البعيدة.`,
    },
    { id: 'SEM', text: '$S$ و $E$ و $M$ على استقامة واحدة', say: 'شرط بلا عدد: الوتد والأنبوب على مستقيم واحد.' },
    { id: 'SFN', text: '$S$ و $F$ و $N$ على استقامة واحدة', say: 'شرط بلا عدد: الوتد والوتد والعمود على مستقيم واحد.' },
    { id: 'SE', text: `$SE = ${tex(M2.SE)}\\,\\mathrm{m}$`, say: `${m(M2.SE)}: من الوتد $S$ إلى الضفّة القريبة.` },
    { id: 'EF', text: `$EF = ${tex(M2.EF)}\\,\\mathrm{m}$`, say: `${m(M2.EF)}: على حافّة الضفّة القريبة.` },
    { id: 'perp', text: '$(HK)$ عمودي على الضفّتين', say: 'شرط بلا عدد: $[HK]$ يقيس عرض القناة.' },
    {
      id: 'SH',
      text: `$SH = ${tex(M2.SH)}\\,\\mathrm{m}$`,
      say: `${m(M2.SH)}: من الوتد $S$ إلى الضفّة القريبة، عموديًّا.`,
    },
    { id: 'into', text: `الأنبوب يدخل ${m(M2.into)} في كلّ ضفّة`, say: `${m(M2.into)}: ما يزيد على $EM$ في كلّ طرف.` },
    { id: 'piece', text: `قطعة الأنبوب ${m(M2.piece)}`, say: `${m(M2.piece)}: طول قطعة واحدة في المحلّ.` },
  ],
  goals: [
    { id: 'pipe', label: '(ا)', text: 'طول الأنبوب فوق الماء $EM$' },
    { id: 'width', label: '(ب)', text: 'عرض القناة $HK$' },
    { id: 'buy', label: '(ج)', text: 'عدد القطع' },
  ],
  /** The steps question (ا) hides, as offered (not in order); `needs` answers a step taken too early. */
  plan: [
    { id: 'eq', text: 'المساواة التي تحمل $EM$', needs: 'المساواة تحتاج مستقيمين متوازيين أوّلًا.' },
    { id: 'x', text: 'الطول $EM$', needs: 'لا مساواة بعد.' },
    { id: 'par', text: 'توازي $(EF)$ و $(MN)$', needs: '' },
  ],

  steps: [
    { kind: 'data', id: 'data', stage: 1 },
    { kind: 'goal', id: 'goal', stage: 2 },
    { kind: 'plan', id: 'plan', stage: 3, order: ['par', 'eq', 'x'] },
    {
      kind: 'work',
      id: 'parallel',
      stage: 4,
      ask: 'لماذا $(EF)$ و $(MN)$ متوازيان؟',
      sheet: 'اكتب لماذا $(EF)$ و $(MN)$ متوازيان.',
      figure: () => canal(),
      shape: [],
      choices: [
        { id: 'aligned', text: 'لأنّ $S$ و $E$ و $M$ على استقامة، و $S$ و $F$ و $N$ على استقامة أخرى' },
        { id: 'banks', text: 'لأنّ $E$ و $F$ على ضفّة، و $M$ و $N$ على الضفّة الأخرى، والضفّتان متوازيتان' },
        { id: 'drawing', text: 'لأنّ $(EF)$ و $(MN)$ يبدوان في الشكل متوازيين، ولا يتقاطعان فيه أبدًا' },
      ],
      check: (v, ctx, choice) => {
        if (choice === 'aligned') return { ok: false, fact: 'الاستقامة تعطي رأس الوضعية $S$، لا التوازي.' };
        if (choice === 'drawing') return { ok: false, fact: 'الشكل لا يُثبت: ما الذي في النصّ يقول ذلك؟' };
        return { ok: true, line: { tex: '(EF) \\parallel (MN)' } };
      },
    },
    {
      kind: 'work',
      id: 'equation',
      stage: 5,
      ask: 'ضع $x = EM$. أيّ مساواة تعطيك $x$؟',
      sheet: 'اكتب على ورقتك المساواة التي تختارها.',
      figure: () => canal(),
      shape: [],
      choices: [
        { id: 'flip', tex: `\\dfrac{${tex(M2.SE)}}{${tex(M2.SE)} + x} = \\dfrac{${tex(M2.MN)}}{${tex(M2.EF)}}` },
        { id: 'right', tex: EQ_RIGHT },
        { id: 'piece', tex: `\\dfrac{${tex(M2.SE)}}{x} = \\dfrac{${tex(M2.EF)}}{${tex(M2.MN)}}` },
      ],
      check: (v, ctx, choice) => {
        if (choice === 'piece')
          return {
            ok: false,
            figure: laid(M2.wrong.xPiece),
            fact: 'بهذه المساواة يتجاوز الأنبوب فتحة الحوض.',
          };
        if (choice === 'flip') return { ok: false, fact: 'هذه المساواة تعطي $x$ سالبًا: لا طول سالب.' };
        return { ok: true, line: { tex: EQ_RIGHT } };
      },
    },
    {
      kind: 'work',
      id: 'distribute',
      stage: 5,
      ask: 'من المساواة إلى معادلة بلا كسر.',
      sheet: 'الجداء المتصالب، ثمّ وزّع.',
      figure: () => canal(),
      shape: [
        { tex: `${tex(M2.EF)}\\,(${tex(M2.SE)} + x) = ${tex(M2.SE)} \\times ${tex(M2.MN)} \\qquad` },
        { box: 'a', label: 'الحدّ الأوّل', ...BOX },
        { tex: `+ ${tex(M2.EF)}\\,x =` },
        { box: 'b', label: 'الطرف الثاني', ...BOX },
      ],
      check: (v) => {
        if (is(v.a, M2.wrong.undistributed))
          return { ok: false, fact: `$${tex(M2.EF)} \\times (${tex(M2.SE)} + x)$: الجداء يوزَّع على الحدّين.` };
        if (is(v.a, M2.wrong.added)) return { ok: false, fact: `$${tex(M2.EF)}$ و $${tex(M2.SE)}$ يُضربان.` };
        if (!is(v.a, M2.left)) return { ok: false, fact: `احسب $${tex(M2.EF)} \\times ${tex(M2.SE)}$.` };
        if (!is(v.b, M2.right)) return { ok: false, fact: `$${tex(M2.SE)} \\times ${tex(M2.MN)}$.` };
        return { ok: true, line: { tex: `${tex(M2.left)} + ${tex(M2.EF)}\\,x = ${tex(M2.right)}` } };
      },
    },
    {
      kind: 'work',
      id: 'solve',
      stage: 6,
      world: 'ضع الأنبوب',
      ask: 'ما قيمة $x$؟ الشكل يضع أنبوبًا بطولها من $E$.',
      sheet: 'احسب $x$.',
      figure: () => canal(),
      shape: [{ tex: 'x =' }, { box: 'x', label: 'x', ...BOX }, { tex: '\\mathrm{m}' }],
      check: (v) => {
        const x = valueOf(v.x);
        if (x && is(v.x, M2.x))
          return {
            ok: true,
            figure: canal({ pipe: x, found: FOUND }),
            lines: [{ tex: `x = ${tex(M2.x)}` }, { tex: `EM = ${tex(M2.x)}\\ \\mathrm{m}` }],
          };
        const short = !x || compare(x, M2.x) < 0;
        return {
          ok: false,
          figure: laid(x),
          fact: short ? 'بهذا الطول يقف الأنبوب قبل فتحة الحوض.' : 'بهذا الطول يتجاوز الأنبوب فتحة الحوض.',
        };
      },
    },
    {
      kind: 'work',
      id: 'verify',
      stage: 6,
      ask: 'هل يحقّق طولك المساواة؟',
      sheet: `تحقّق: احسب $SM$، ثمّ $${tex(M2.EF)} \\times SM$، وقارن بسطرك.`,
      figure: () => canal({ pipe: M2.x, found: FOUND }),
      shape: [
        { tex: 'SM =' },
        { box: 'sm', label: 'SM', ...BOX },
        { tex: `\\qquad ${tex(M2.EF)} \\times SM =` },
        { box: 'p', label: 'الجداء', ...BOX },
      ],
      check: (v) => {
        if (is(v.sm, M2.x)) return { ok: false, fact: '$SM$ من $S$ إلى $M$.' };
        if (!is(v.sm, M2.SM)) return { ok: false, fact: '$SM = SE + EM$.' };
        if (!is(v.p, times(M2.EF, M2.SM))) return { ok: false, fact: 'الجداء المتصالب في سطرك يعطيه.' };
        return {
          ok: true,
          lines: [{ tex: `SM = ${tex(M2.SM)}` }, { tex: `${tex(M2.EF)} \\times ${tex(M2.SM)} = ${tex(M2.right)}` }],
        };
      },
    },
    {
      kind: 'review',
      id: 'copy',
      stage: 7,
      title: 'ورقة زميلك',
      ask: 'زميلك أجاب عن (ب). اقرأ ورقته، ثمّ اضغط على السطر الذي فيه الخطأ.',
      figure: () => canal({ width: M2.SK, found: FOUND, bare: true }),
      lines: [
        { id: 'c1', tex: '\\dfrac{SH}{SK} = \\dfrac{EF}{MN}', holds: 'الحساب صحيح.' },
        { id: 'c2', tex: `SK = ${tex(M2.SK)}`, holds: 'الحساب صحيح.' },
        { id: 'c3', tex: `HK = ${tex(M2.SK)}\\ \\mathrm{m}` },
        {
          id: 'c4',
          t: `عرض القناة ${m(M2.SK)} والأنبوب فوق الماء ${m(M2.x)}`,
          holds: 'أنبوب مائل فوق القناة لا يكون أقصر من عرضها: الخطأ قبله.',
        },
      ],
      wrong: 'c3',
      why: '$SK$ من الوتد؛ العرض جزء منه.',
      fix: 'اكتب على ورقة زميلك السطر الصحيح.',
      line: { text: 'ورقة زميلي: SK من الوتد، وليس عرض القناة.' },
    },
    {
      kind: 'work',
      id: 'width',
      stage: 8,
      world: 'ارسم العرض',
      ask: 'ما عرض القناة؟ الشكل يرسم عرضًا بطوله من $H$.',
      sheet: 'احسب عرض القناة.',
      figure: () => canal({ found: FOUND }),
      shape: [{ tex: 'HK =' }, { box: 'hk', label: 'HK', ...BOX }, { tex: '\\mathrm{m}' }],
      check: (v) => {
        const hk = valueOf(v.hk);
        if (is(v.hk, M2.wrong.width)) return { ok: false, fact: 'هذا $SK$، من الوتد.' };
        if (hk && is(v.hk, M2.HK))
          return {
            ok: true,
            figure: canal({ found: { ...FOUND, HK: hk } }),
            // two lines: on one, « ورقتي » cut it after « 4,8 = »
            lines: [
              { tex: 'HK = SK - SH' },
              { tex: `HK = ${tex(M2.SK)} - ${tex(M2.SH)} = ${tex(M2.HK)}\\ \\mathrm{m}` },
            ],
          };
        const short = !hk || compare(hk, M2.HK) < 0;
        return {
          ok: false,
          figure: hk && hk.n > 0n ? canal({ width: hk, found: FOUND }) : canal({ found: FOUND }),
          fact: short ? 'بهذا العرض يقف الخطّ قبل الضفّة البعيدة.' : 'بهذا العرض يتجاوز الخطّ الضفّة البعيدة.',
        };
      },
    },
    {
      kind: 'work',
      id: 'buy',
      stage: 9,
      ask: 'كم قطعة يشتري الفلّاح؟',
      sheet: 'طول الأنبوب كلّه، ثمّ عدد القطع.',
      figure: () => canal({ found: FOUND }),
      shape: [
        { box: 'e', label: 'طول الأنبوب فوق الماء', ...BOX },
        { tex: `+ ${tex(M2.into)} + ${tex(M2.into)} =` },
        { box: 'p', label: 'طول الأنبوب كلّه', ...BOX },
        { tex: '\\mathrm{m}' },
      ],
      choices: [
        { id: 'two', text: `يشتري ${counted(2, PIECES)} فقط` },
        { id: 'share', text: `يشتري $${tex(M2.share)}$ قطعة` },
        { id: 'all', text: `يشتري ${counted(M2.pieces, PIECES)}` },
      ],
      check: (v, ctx, choice) => {
        const e = valueOf(v.e);
        if (!is(v.e, M2.x)) return { ok: false, fact: '$EM$ من (ا).' };
        if (!is(v.p, plus(e, times(2, M2.into)))) return { ok: false, fact: 'اجمع من جديد.' };
        if (choice === 'two')
          return {
            ok: false,
            fact: `$2 \\times ${tex(M2.piece)} = ${tex(times(2, M2.piece))} < ${tex(M2.pipe)}$: ينقص متر.`,
          };
        if (choice === 'share') return { ok: false, fact: 'لا تُباع ربع قطعة.' };
        return {
          ok: true,
          lines: [
            { tex: `${tex(M2.x)} + ${tex(M2.into)} + ${tex(M2.into)} = ${tex(M2.pipe)}\\ \\mathrm{m}` },
            { tex: `${tex(M2.pipe)} \\div ${tex(M2.piece)} = ${tex(M2.share)}` },
          ],
        };
      },
    },
    {
      kind: 'work',
      id: 'answer',
      stage: 10,
      pay: 20,
      rtl: true,
      ask: 'حرّر جوابك: جملة لكلّ سؤال.',
      sheet: 'اكتب جملة جواب لكلّ سؤال، بعددها ووحدتها.',
      figure: () => canal({ found: { ...FOUND, HK: M2.HK } }),
      shape: [
        { t: 'طول الأنبوب فوق الماء' },
        { box: 'em', label: 'EM', ...BOX },
        { tex: '\\mathrm{m}' },
        { t: '، وعرض القناة' },
        { box: 'hk', label: 'HK', ...BOX },
        { tex: '\\mathrm{m}' },
        { t: '، ويشتري الفلّاح' },
        { box: 'n', label: 'عدد القطع', w: 2 },
        { t: 'قطع.' },
      ],
      check: (v) =>
        is(v.em, M2.x) && is(v.hk, M2.HK) && is(v.n, M2.pieces)
          ? { ok: true, line: { text: 'الأنبوب فوق الماء أطول من عرض القناة: النتيجة ملائمة.' } }
          : { ok: false, fact: 'أكمل بأعداد ورقتك.' },
    },
  ],

  model: [
    { t: 'الضفّتان متوازيتان، و $E$ و $F$ على ضفّة، و $M$ و $N$ على الأخرى: $(EF) \\parallel (MN)$.' },
    { tex: `\\dfrac{SE}{SM} = \\dfrac{EF}{MN} \\qquad ${EQ_RIGHT}` },
    { tex: `${tex(M2.left)} + ${tex(M2.EF)}\\,x = ${tex(M2.right)} \\qquad x = ${tex(M2.x)}` },
    { tex: `\\dfrac{SH}{SK} = ${tex(M2.k)} \\qquad SK = ${tex(M2.SK)} \\qquad HK = ${tex(M2.HK)}` },
    { tex: `${tex(M2.pipe)} \\div ${tex(M2.piece)} = ${tex(M2.share)}` },
    {
      t: `طول الأنبوب فوق الماء ${m(M2.x)}، وعرض القناة ${m(M2.HK)}، ويشتري الفلّاح ${counted(M2.pieces, PIECES)}.`,
    },
  ],
  marker: [
    'كتبتُ لماذا المستقيمان متوازيان',
    `سمّيتُ المجهول وكتبتُ $SM = ${tex(M2.SE)} + x$`,
    'وزّعتُ الجداء',
    'تحقّقتُ من الحلّ',
    'قارنتُ الأنبوب بعرض القناة',
    'عددتُ القطع بالأنبوب كلّه',
  ],
};
