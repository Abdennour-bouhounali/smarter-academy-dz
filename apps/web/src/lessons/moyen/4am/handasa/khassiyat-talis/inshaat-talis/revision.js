/**
 * « صفحة المراجعة » of the lesson (docs/architecture/REVISION_PAGE.md §2): plain data, drawn by features/revision.
 * « No rule is told » does not apply here: the three constructions are told, each with its reason (Thalès, Pythagoras).
 * Own wording and own numbers: nothing is copied from the exercise bank or the textbook. The worked examples are the
 * student's own constructions in the world (design §8: 47 into 7, 5/4 on 46, 8 · 6 · 11, 6/7 √41) — their numbers are
 * IMPORTED from `world/math.js`, never typed; the exercises' numbers are the page's own. Every equality is checked by
 * revision.test.js. The figures (common/components/geoFigure.js) are computed: the steps are equal, the lines with
 * arrows parallel, each length in proportion to its label. Reached only through the lesson's pack (`lesson.pack.js ›
 * revision`).
 */
import { GIVENS, NUMBERS, lenTex, over, partAt, tex, times, toWhole, write } from './world/math';

const F = (p, q) => `\\dfrac{${p}}{${q}}`;
/** The 3-4-5 directions of the figures: a ray of the fan, the two parallels, the second ray. */
const RAY = [0.8, 0.6];
const PAR = [0.6, 0.8];
const at = (p, d, t) => [Math.round((p[0] + d[0] * t) * 1000) / 1000, Math.round((p[1] + d[1] * t) * 1000) / 1000];

/** 🪢 a fan of n steps on [AB] (length L), the last mark joined to B, the parallels through the others. */
function fan(L, n, step, aria) {
  const points = { A: [0, 0], B: [L, 0] };
  const segments = [{ from: 'A', to: 'B', label: String(L).replace('.', ',') }];
  for (let k = 1; k <= n; k += 1) {
    points[`P${k}`] = at([0, 0], RAY, step * k);
    segments.push({ from: k === 1 ? 'A' : `P${k - 1}`, to: `P${k}`, ticks: 1 });
  }
  for (let k = 1; k < n; k += 1) {
    points[`M${k}`] = [Math.round(((L * k) / n) * 1000) / 1000, 0];
    segments.push({ from: `P${k}`, to: `M${k}`, arrows: 1 });
  }
  segments.push({ from: `P${n}`, to: 'B', arrows: 1 });
  return { points, segments, labels: { A: 'sw', B: 'se' }, ariaLabel: aria, maxWidth: 300 };
}

// ── the world's numbers (world/math.js) ──
const FD = GIVENS.field;
const RV = GIVENS.river;
const FO = GIVENS.fourth;
const N1 = NUMBERS.nisba;
const TU = NUMBERS.tul;
const AM2 = partAt(FD.AB, 2, FD.n);
const M = RV.M;
const N = RV.N;
const MW = toWhole(M);
const NW = toWhole(N);
const juz = write(times(over(String(M.p), String(M.q)), RV.AB));
const R1 = FO.R1;
const R4 = FO.R4;
const legs2 = write(times(R4.legs[0], R4.legs[0]));
const legs3 = write(times(R4.legs[1], R4.legs[1]));
const legSum = String(Number(R4.legs[0]) + Number(R4.legs[1]));
/** Where the outside point N stands (the side of the smaller term), and the whole numbers around R4's built length. */
const nSide = N.p > N.q ? 'بعد $B$' : 'قبل $A$';
const xLow = Math.floor((Number(R4.b) / Number(R4.a)) * Math.sqrt(Number(legs2) + Number(legs3)));
const shorter = Number(R1.b) < Number(R1.a);

export const REVISION = {
  intro:
    'هذه الصفحة للمراجعة، اقرأها خطوة بخطوة. حُلّ كلّ تمرين على ورقتك قبل أن تفتح الحلّ. الأدوات ثلاث: مسطرة غير مدرّجة ومدوّر وكوس؛ وكلّ إنشاء يبرَّر بخاصية طالس.',
  steps: [
    {
      id: 'recall',
      short: 'أتذكّر',
      title: 'أتذكّر: خاصية طالس وخاصية فيثاغورس',
      blocks: [
        {
          kind: 'text',
          text: 'الإنشاءات الثلاثة تستعمل خاصيتين درستهما: خاصية طالس في الوضعيتين، وخاصية فيثاغورس في المثلث القائم.',
        },
        {
          kind: 'rule',
          tag: 'خاصية طالس',
          body: [
            {
              p: '$M$ من $(AB)$ و $N$ من $(AC)$ ، في الوضعية المتداخلة أو في وضعية الفراشة. إذا كان $(MN) \\parallel (BC)$ فإنّ:',
            },
            { formula: '$\\dfrac{AM}{AB} = \\dfrac{AN}{AC} = \\dfrac{MN}{BC}$' },
          ],
        },
        {
          kind: 'rule',
          tag: 'خاصية فيثاغورس',
          body: [{ p: 'في المثلث $ABC$ القائم في $A$:' }, { formula: '$BC^{2} = AB^{2} + AC^{2}$' }],
        },
        {
          kind: 'example',
          tag: 'مثال',
          body: [
            {
              p: '$AM = 3$ و $AB = 5$ و $AN = 6$ مع $(MN) \\parallel (BC)$: $AC = \\dfrac{6 \\times 5}{3} = 10$. ومثلث قائم ضلعاه $5$ و $12$: $5^{2} + 12^{2} = 169$ و $\\sqrt{169} = 13$.',
            },
          ],
        },
        {
          kind: 'task',
          title: 'تحقّق',
          level: null,
          body: [{ p: 'المثلث $ABC$ قائم في $A$ ، مع $AB = 8$ و $AC = 6$. احسب $BC$.' }],
          solution: ['$BC^{2} = 8^{2} + 6^{2} = 64 + 36 = 100$ ، إذن $BC = \\sqrt{100} = 10$.'],
        },
      ],
    },
    {
      id: 'lesson',
      short: 'الدرس',
      title: 'الدرس',
      blocks: [
        {
          kind: 'rule',
          tag: 'تقسيم قطعة إلى قطع متقايسة',
          body: [
            { p: 'لتقسيم $[AB]$ إلى $n$ قطع متقايسة دون قياس:' },
            {
              steps: [
                'نرسم من $A$ نصف مستقيم مساعدًا، ونعيّن عليه بالمدوّر $n$ خطوات متساوية بأيّ فتحة: $P_1$ ، … ، $P_n$.',
                'نصل العلامة الأخيرة $P_n$ بالنقطة $B$.',
                'نرسم من العلامات الأخرى موازيات للمستقيم $(P_nB)$: عددها $n - 1$ ، وتقطع $[AB]$ في $M_1$ ، … ، $M_{n-1}$.',
              ],
            },
            { p: 'في المثلث $AP_nB$ تعطي خاصية طالس:' },
            { formula: '$\\dfrac{AM_k}{AB} = \\dfrac{AP_k}{AP_n} = \\textcolor{#e11d48}{\\dfrac{k}{n}}$' },
          ],
        },
        {
          kind: 'figure',
          figure: fan(
            12,
            3,
            3.5,
            'القطعة [AB] ونصف مستقيم من A عليه ثلاث خطوات متساوية؛ (P3B) والموازيات له من P1 و P2',
          ),
        },
        {
          kind: 'example',
          tag: 'مثال',
          body: [
            {
              p: `$[AB]$ طولها $${FD.AB}$ إلى $${FD.n}$ قطع: $${FD.n}$ خطوات، نصل $P_${FD.n}$ بـ $B$ ونرسم $${FD.n - 1}$ موازيات؛ و $AM_2 = ${F(2, FD.n)} \\times ${FD.AB} = ${tex(AM2)}$.`,
            },
          ],
        },
        {
          kind: 'rule',
          tag: 'نقطة تقسم قطعة بنسبة معلومة',
          body: [
            {
              p: 'لتعيين $M$ من $(AB)$ حيث $\\dfrac{MA}{MB} = \\dfrac{p}{q}$: نرسم موازيين من $A$ ومن $B$ ، ونعيّن بفتحة واحدة $p$ علامة على موازي $A$ و $q$ علامة على موازي $B$ ، ثمّ نصل آخر علامتين $F$ و $E$.',
            },
            {
              list: [
                'العلامات في جهتين مختلفتين: $M$ بين $A$ و $B$ ، و $\\dfrac{AM}{AB} = \\textcolor{#e11d48}{\\dfrac{p}{p+q}}$.',
                'العلامات في الجهة نفسها: $M$ خارج $[AB]$ ، من جهة الحدّ الأصغر، و $\\dfrac{AM}{AB} = \\dfrac{p}{p-q}$ إذا كان $p > q$.',
              ],
            },
            {
              p: 'المثلثان $MAF$ و $MBE$ فراشة أو وضعية متداخلة، إذن $\\dfrac{MA}{MB} = \\dfrac{AF}{BE} = \\dfrac{p}{q}$.',
            },
          ],
        },
        {
          kind: 'figure',
          figure: {
            points: {
              A: [0, 0],
              B: [10, 0],
              F: at([0, 0], PAR, 6),
              E: at([10, 0], PAR, -4),
              M: [6, 0],
              f1: at([0, 0], PAR, 2),
              f2: at([0, 0], PAR, 4),
              e1: at([10, 0], PAR, -2),
            },
            segments: [
              ['A', 'B'],
              { from: 'A', to: 'f1', ticks: 1, arrows: 1 },
              { from: 'f1', to: 'f2', ticks: 1 },
              { from: 'f2', to: 'F', ticks: 1 },
              { from: 'B', to: 'e1', ticks: 1, arrows: 1 },
              { from: 'e1', to: 'E', ticks: 1 },
              { from: 'F', to: 'E', dashed: true },
            ],
            hidden: ['f1', 'f2', 'e1'],
            labels: { A: 'sw', B: 'ne', M: 'se' },
            ariaLabel: 'موازيان من A ومن B: ثلاث علامات من A وعلامتان من B في جهتين مختلفتين؛ (EF) يقطع [AB] في M',
            maxWidth: 260,
          },
        },
        {
          kind: 'example',
          tag: 'مثال',
          body: [
            {
              p: `$AB = ${RV.AB}$ و $\\dfrac{MA}{MB} = ${F(M.p, M.q)}$: $${M.p}$ علامات و $${M.q}$ في جهتين مختلفتين، و $AM = ${tex(MW)} \\times ${RV.AB} = ${tex(N1.R1.right.MA)}$.`,
            },
          ],
        },
        {
          kind: 'rule',
          tag: 'إنشاء قطعة طولها معلوم',
          body: [
            {
              p: 'لإنشاء $x$ حيث $\\dfrac{a}{b} = \\dfrac{c}{x}$: نعيّن $OC = a$ و $OD = b$ على $[Ox)$ ، و $OE = c$ على $[Oy)$ ، ونصل $C$ بـ $E$ ، ثمّ نرسم من $D$ الموازي لـ $(CE)$ فيقطع $[Oy)$ في $F$:',
            },
            { formula: '$x = OF = \\textcolor{#e11d48}{\\dfrac{b \\times c}{a}}$' },
            {
              p: 'وطول غير ناطق مثل $\\sqrt{m}$ يُرسم وترًا لمثلث قائم ضلعاه القائمان عددان معلومان، ثمّ يُبنى منه أو يُقسَم.',
            },
          ],
        },
        {
          kind: 'figure',
          figure: {
            points: { O: [0, 0], D: [6, 0], C: [8, 0], F: at([0, 0], PAR, 7.5), E: at([0, 0], PAR, 10) },
            segments: [['O', 'C'], ['O', 'E'], { from: 'C', to: 'E', arrows: 1 }, { from: 'D', to: 'F', arrows: 1 }],
            labels: { O: 'sw', D: 's', C: 'se' },
            ariaLabel: 'نصفا مستقيم من O: C و D على [Ox) و E و F على [Oy)، و(DF) يوازي (CE)',
            maxWidth: 240,
          },
        },
        {
          kind: 'example',
          tag: 'مثال',
          body: [
            {
              p: `$${F(R1.a, R1.b)} = ${F(R1.c, 'x')}$: $OC = ${R1.a}$ و $OD = ${R1.b}$ و $OE = ${R1.c}$ ، إذن $x = ${F(`${R1.b} \\times ${R1.c}`, R1.a)} = ${tex(TU.R1.x)}$.`,
            },
          ],
        },
      ],
    },
    {
      id: 'examples',
      short: 'أمثلة محلولة',
      title: 'أمثلة محلولة',
      blocks: [
        {
          kind: 'example',
          tag: `مثال 1: تقسيم قطعة طولها $${FD.AB}$ إلى $${FD.n}$ قطع متقايسة`,
          body: [
            {
              steps: [
                `من $A$ نصف مستقيم، وعليه $${FD.n}$ خطوات متساوية بالمدوّر: $P_1$ ، … ، $P_${FD.n}$.`,
                `نصل $P_${FD.n}$ بـ $B$ ، ونرسم من $P_1$ ، … ، $P_${FD.n - 1}$ موازيات لـ $(P_${FD.n}B)$.`,
                `في المثلث $AP_${FD.n}B$: $\\dfrac{AM_2}{AB} = \\dfrac{AP_2}{AP_${FD.n}} = ${F(2, FD.n)}$ ، إذن $AM_2 = ${F(2, FD.n)} \\times ${FD.AB} = ${tex(AM2)}$.`,
              ],
            },
            { concl: `طول كلّ قطعة $${tex(NUMBERS.field.share)}$: لا يُقرأ على مسطرة، والإنشاء يعطيه بالضبط.` },
          ],
        },
        {
          kind: 'example',
          tag: `مثال 2: نقطتان على $(AB)$ حيث $AB = ${RV.AB}$`,
          body: [
            {
              steps: [
                `$\\dfrac{MA}{MB} = ${F(M.p, M.q)}$ و $M$ بين $A$ و $B$: $${M.p}$ علامات من $A$ و $${M.q}$ من $B$ في جهتين مختلفتين؛ $AM = ${tex(MW)} \\times ${RV.AB} = ${tex(N1.R1.right.MA)}$ و $MB = ${tex(N1.R1.right.MB)}$.`,
                `$\\dfrac{NA}{NB} = ${F(N.p, N.q)}$ و $N$ خارج $[AB]$: العلامات في الجهة نفسها، و $N$ من جهة الحدّ الأصغر، أي ${nSide}.`,
                `$\\dfrac{AN}{AB} = ${F(N.p, `${N.p} - ${N.q}`)} = ${tex(NW)}$ ، إذن $AN = ${tex(NW)} \\times ${RV.AB} = ${tex(N1.R3.right.MA)}$ و $NB = ${tex(N1.R3.right.MB)}$.`,
              ],
            },
            { concl: `$AM = ${tex(N1.R1.right.MA)}$ و $AN = ${tex(N1.R3.right.MA)}$.` },
          ],
        },
        {
          kind: 'example',
          tag: `مثال 3: إنشاء $x$ حيث $${F(R1.a, R1.b)} = ${F(R1.c, 'x')}$`,
          body: [
            {
              steps: [
                `على $[Ox)$: $OC = ${R1.a}$ و $OD = ${R1.b}$؛ وعلى $[Oy)$: $OE = ${R1.c}$.`,
                'نصل $C$ بـ $E$ ، ونرسم من $D$ الموازي لـ $(CE)$ فيقطع $[Oy)$ في $F$.',
                `في المثلث $OCE$: $\\dfrac{OD}{OC} = \\dfrac{OF}{OE}$ ، إذن $OF = ${F(`${R1.b} \\times ${R1.c}`, R1.a)} = ${tex(TU.R1.x)}$.`,
              ],
            },
            {
              concl: `$x = ${tex(TU.R1.x)}$ ، ${shorter ? 'أقصر' : 'أطول'} من $${R1.c}$ لأنّ $${R1.b} ${shorter ? '<' : '>'} ${R1.a}$.`,
            },
          ],
        },
        {
          kind: 'example',
          tag: 'مثال 4: وضعية، ضلع لا تعطيه عقدة',
          body: [
            {
              p: `بنّاء حبله معقود عند كلّ متر. يريد ضلعًا $x$ حيث $${F(R4.a, R4.b)} = ${F(lenTex(TU.R4.c), 'x')}$.`,
            },
            {
              steps: [
                `يرسم بالكوس زاوية قائمة، وضلعيها $${R4.legs[0]}$ و $${R4.legs[1]}$ بالحبل: الوتر $\\sqrt{${legs2} + ${legs3}} = ${lenTex(TU.R4.c)}$ ، بين العقدتين $${TU.R4.cKnot}$ و $${TU.R4.cKnot + 1}$.`,
                `ينقل الوتر بالمدوّر إلى $[Oy)$ ، و $OC = ${R4.a}$ و $OD = ${R4.b}$ على $[Ox)$ ، ثمّ الموازي.`,
                `$x = OF = ${F(R4.b, R4.a)} \\times ${lenTex(TU.R4.c)} = ${lenTex(TU.R4.x)}$.`,
              ],
            },
            { concl: `$x = ${lenTex(TU.R4.x)}$ ، بين $${xLow}$ و $${xLow + 1}$.` },
          ],
        },
      ],
    },
    {
      id: 'traps',
      short: 'أخطاء شائعة',
      title: 'أخطاء شائعة',
      blocks: [
        {
          kind: 'trap',
          tag: 'خطأ 1: موازٍ زائد أو علامة خطأ',
          body: [
            {
              p: `الموازيات $n - 1$ لا $n$: العلامة الموصولة بـ $B$ لا يمرّ بها موازٍ. ولو وصلنا $P_${FD.n - 1}$ بـ $B$ لصارت القطع $${FD.n - 1}$ لا $${FD.n}$.`,
            },
          ],
        },
        {
          kind: 'trap',
          tag: 'خطأ 2: نسبة جزأين ليست نسبة الجزء إلى الكلّ',
          body: [
            {
              p: `$\\dfrac{MA}{MB} = ${F(M.p, M.q)}$ لا تعني $\\dfrac{AM}{AB} = ${F(M.p, M.q)}$: الكلّ $${M.p} + ${M.q} = ${M.p + M.q}$ جزءًا. و $${F(M.p, M.q)} \\times ${RV.AB} = ${tex(juz)}$ أطول من $AB$ نفسها.`,
            },
          ],
        },
        {
          kind: 'trap',
          tag: 'خطأ 3: العلامات المقلوبة',
          body: [
            {
              p: `$${M.q}$ علامات من $A$ و $${M.p}$ من $B$ تعطي $\\dfrac{MA}{MB} = ${F(M.q, M.p)}$: علامات $A$ للحدّ الأوّل $${M.p}$ ، وعلامات $B$ للحدّ الثاني.`,
            },
          ],
        },
        {
          kind: 'trap',
          tag: 'خطأ 4: النقطة الخارجية في الجهة الأخرى',
          body: [
            {
              p: `$\\dfrac{NA}{NB} = ${F(N.p, N.q)}$ تعني $NA > NB$: النقطة أقرب إلى $B$ ، فهي بعد $B$ لا قبل $A$.`,
            },
          ],
        },
        {
          kind: 'trap',
          tag: 'خطأ 5: الجداء المقلوب',
          body: [
            {
              p: `وصل $E$ بـ $D$ يعطي $${F(`${R1.a} \\times ${R1.c}`, R1.b)} = ${tex(TU.R1.inverted)}$ لا $${tex(TU.R1.x)}$: نصل $E$ بطرف الحدّ الأوّل $a$.`,
            },
          ],
        },
        {
          kind: 'trap',
          tag: 'خطأ 6: الوتر ليس مجموع الضلعين',
          body: [
            {
              p: `$${lenTex(TU.R4.c)} \\neq ${R4.legs[0]} + ${R4.legs[1]}$: الوتر أقصر من مجموع الضلعين؛ نجمع المربّعين ثمّ نأخذ الجذر، $${legs2} + ${legs3}$ لا $${legSum}^{2}$.`,
            },
          ],
        },
      ],
    },
    {
      id: 'exercises',
      short: 'تمارين',
      title: 'تمارين',
      blocks: [
        {
          kind: 'text',
          text: 'حُلّ على ورقتك ثمّ افتح الحلّ وقارن. التمارين مرتّبة من الأسهل إلى الأصعب.',
        },
        {
          kind: 'task',
          title: 'تمرين 1',
          level: 'سهل',
          body: [
            {
              p: 'نقسم $[AB]$ التي طولها $10$ إلى $4$ قطع متقايسة. كم خطوة نعيّن على نصف المستقيم؟ كم موازيًا نرسم؟ ما الطول $AM_1$؟',
            },
          ],
          solution: ['$4$ خطوات و $4 - 1 = 3$ موازيات، و $AM_1 = \\dfrac{1}{4} \\times 10 = 2{,}5$.'],
        },
        {
          kind: 'task',
          title: 'تمرين 2',
          level: 'سهل',
          body: [
            {
              p: '$M$ من $[AB]$ حيث $\\dfrac{MA}{MB} = \\dfrac{3}{2}$ و $AB = 20$. كم علامة على كلّ موازٍ؟ احسب $AM$ و $MB$.',
            },
          ],
          solution: [
            '$3$ علامات على موازي $A$ و $2$ على موازي $B$ ، في جهتين مختلفتين.',
            '$\\dfrac{AM}{AB} = \\dfrac{3}{5}$ ، إذن $AM = \\dfrac{3}{5} \\times 20 = 12$ و $MB = 20 - 12 = 8$.',
          ],
        },
        {
          kind: 'task',
          title: 'تمرين 3',
          level: 'متوسّط',
          body: [
            {
              p: '$N$ من $(AB)$ خارج $[AB]$ حيث $\\dfrac{NA}{NB} = \\dfrac{7}{2}$ و $AB = 15$. أين تقع $N$؟ احسب $AN$ و $NB$.',
            },
          ],
          solution: [
            'العلامات في الجهة نفسها، و $NA > NB$: $N$ بعد $B$.',
            '$\\dfrac{AN}{AB} = \\dfrac{7}{7 - 2} = \\dfrac{7}{5}$ ، إذن $AN = \\dfrac{7}{5} \\times 15 = 21$ و $NB = 21 - 15 = 6$.',
          ],
        },
        {
          kind: 'task',
          title: 'تمرين 4',
          level: 'متوسّط',
          body: [{ p: 'صف إنشاء القطعة $x$ حيث $\\dfrac{4}{7} = \\dfrac{6}{x}$ ، ثمّ احسب طولها.' }],
          solution: [
            '$OC = 4$ و $OD = 7$ على $[Ox)$ ، و $OE = 6$ على $[Oy)$؛ نصل $C$ بـ $E$ ونرسم من $D$ الموازي لـ $(CE)$ فيقطع $[Oy)$ في $F$.',
            '$x = OF = \\dfrac{7 \\times 6}{4} = 10{,}5$.',
          ],
        },
        {
          kind: 'task',
          title: 'تمرين 5',
          level: 'متوسّط',
          body: [
            {
              p: 'ارسم قطعة طولها $\\sqrt{58}$ ، ثمّ عيّن عليها النقطة التي تبعد عن طرفها $\\dfrac{3}{4}$ طولها. ما بُعدها؟',
            },
          ],
          solution: [
            'مثلث قائم ضلعاه $3$ و $7$: $3^{2} + 7^{2} = 9 + 49 = 58$ ، فوتره $\\sqrt{58}$.',
            'نقسم الوتر إلى $4$ قطع متقايسة ونأخذ ثلاثًا منها: $\\dfrac{3}{4}\\sqrt{58}$.',
          ],
        },
        {
          kind: 'task',
          title: 'تمرين 6',
          level: 'نحو الامتحان',
          body: [
            { p: '$[AB]$ قطعة طولها $12$.' },
            {
              p: '1) قسّمها إلى $5$ قطع متقايسة، واحسب $AM_2$.\n2) $M$ من $[AB]$ حيث $\\dfrac{MA}{MB} = \\dfrac{2}{3}$: احسب $AM$. ماذا تلاحظ؟\n3) $N$ من $(AB)$ خارج $[AB]$ حيث $\\dfrac{NA}{NB} = \\dfrac{3}{2}$: أين تقع $N$؟ احسب $AN$.',
            },
          ],
          solution: [
            '1) $AM_2 = \\dfrac{2}{5} \\times 12 = 4{,}8$.',
            '2) $\\dfrac{AM}{AB} = \\dfrac{2}{2 + 3} = \\dfrac{2}{5}$ ، إذن $AM = 4{,}8$: النقطة $M$ هي $M_2$.',
            '3) $NA > NB$ ، إذن $N$ بعد $B$؛ و $\\dfrac{AN}{AB} = \\dfrac{3}{3 - 2} = 3$ ، إذن $AN = 3 \\times 12 = 36$ و $NB = 24$.',
          ],
        },
      ],
    },
    {
      id: 'summary',
      short: 'ملخّص القواعد',
      title: 'ملخّص القواعد',
      blocks: [
        {
          kind: 'table',
          head: ['القاعدة', 'بالرموز', 'مثال', 'انتبه'],
          rows: [
            [
              'تقسيم قطعة: $n$ خطوات، العلامة الأخيرة بالطرف، ثمّ الموازيات',
              '$\\dfrac{AM_k}{AB} = \\dfrac{k}{n}$',
              `$AM_2 = ${F(2, FD.n)} \\times ${FD.AB} = ${tex(AM2)}$`,
              '$n - 1$ موازيات لا $n$',
            ],
            [
              'نقطة داخل القطعة: علامات في جهتين مختلفتين',
              '$\\dfrac{AM}{AB} = \\dfrac{p}{p+q}$',
              `$AM = ${tex(MW)} \\times ${RV.AB} = ${tex(N1.R1.right.MA)}$`,
              'علامات $A$ للحدّ الأوّل',
            ],
            [
              'نقطة خارج القطعة: علامات في الجهة نفسها',
              '$\\dfrac{AN}{AB} = \\dfrac{p}{p-q}$',
              `$AN = ${tex(NW)} \\times ${RV.AB} = ${tex(N1.R3.right.MA)}$`,
              'من جهة الحدّ الأصغر',
            ],
            [
              'طول معلوم: نصفا مستقيم وموازٍ؛ والجذر وتر',
              '$x = \\dfrac{b \\times c}{a}$',
              `$${F(`${R1.b} \\times ${R1.c}`, R1.a)} = ${tex(TU.R1.x)}$`,
              'نصل $E$ بـ $C$ لا بـ $D$',
            ],
          ],
        },
        {
          kind: 'note',
          text: 'في الامتحان: صف الإنشاء خطوة خطوة (نصف المستقيم، العلامات، الموازي)، ثمّ برّره: «حسب خاصية طالس في المثلث …» واكتب النسبة واحسب.',
        },
      ],
    },
    {
      id: 'quiz',
      short: 'اختبار سريع',
      title: 'اختبار سريع',
      blocks: [
        {
          kind: 'text',
          text: 'اختر الإجابة الصحيحة. تظهر النتيجة فورًا.',
        },
      ],
    },
  ],
  quiz: [
    {
      q: 'لتقسيم قطعة إلى $6$ قطع متقايسة، كم موازيًا نرسم بعد وصل العلامة الأخيرة بالطرف؟',
      options: ['$6$', '$5$', '$7$'],
      correct: 1,
      why: 'العلامة الموصولة بالطرف لا يمرّ بها موازٍ: $6 - 1 = 5$.',
    },
    {
      q: 'على نصف المستقيم المساعد $P_1$ ، … ، $P_8$. أيّ علامة نصل بالطرف $B$؟',
      options: ['$P_8$', '$P_7$', '$P_1$'],
      correct: 0,
      why: 'نصل العلامة الأخيرة $P_8$ ، فتكون القطع ثمانيًا.',
    },
    {
      q: '$M$ من $[AB]$ حيث $\\dfrac{MA}{MB} = \\dfrac{2}{3}$. النسبة $\\dfrac{AM}{AB}$ تساوي:',
      options: ['$\\dfrac{2}{3}$', '$\\dfrac{3}{5}$', '$\\dfrac{2}{5}$'],
      correct: 2,
      why: 'الكلّ $2 + 3 = 5$ أجزاء، و $AM$ جزءان منها.',
    },
    {
      q: '$N$ من $(AB)$ خارج $[AB]$ حيث $\\dfrac{NA}{NB} = \\dfrac{5}{2}$. أين تقع $N$؟',
      options: ['بعد $B$', 'قبل $A$', 'بين $A$ و $B$'],
      correct: 0,
      why: '$NA > NB$: $N$ أقرب إلى $B$ ، من جهة الحدّ الأصغر.',
    },
    {
      q: 'لإنشاء $x$ حيث $\\dfrac{a}{b} = \\dfrac{c}{x}$ نجد $x =$',
      options: ['$\\dfrac{a \\times c}{b}$', '$\\dfrac{a \\times b}{c}$', '$\\dfrac{b \\times c}{a}$'],
      correct: 2,
      why: 'الجداء المتصالب: $a \\times x = b \\times c$.',
    },
    {
      q: 'طول الوتر لمثلث قائم ضلعاه $1$ و $2$ هو:',
      options: ['$3$', '$\\sqrt{5}$', '$\\sqrt{3}$'],
      correct: 1,
      why: '$1^{2} + 2^{2} = 5$.',
    },
    {
      q: 'نعيد التقسيم بفتحة أخرى للمدوّر. نقاط التقسيم على $[AB]$:',
      options: ['تتحرّك', 'تبقى في أماكنها', 'تزيد واحدة'],
      correct: 1,
      why: '$\\dfrac{AM_k}{AB} = \\dfrac{k}{n}$ لا تتعلّق بالفتحة.',
    },
  ],
  next: 'الدرس القادم: «أدمج تعلّماتي»، وضعيات هندسية مركّبة نستعمل فيها خاصية طالس وعكسها وهذه الإنشاءات.',
};
