/**
 * « صفحة المراجعة » of `aksiya-talis` (docs/architecture/REVISION_PAGE.md §2): plain data, drawn by features/revision.
 * Own wording and own numbers: nothing is copied from the exercise bank or the textbook; no number of the student's
 * world. Every equality between numbers is checked by revision.test.js; a FALSE one is written with \neq or in words.
 * « No rule is told » does not apply here: the page tells the two keys of the lesson, in the words of its tablets.
 * The figures (common/components/geoFigure.js) are computed, not drawn by eye: the parallels are parallel, aligned points
 * are aligned. Reached only through the lesson's pack (`lesson.pack.js › revision`).
 */
export const REVISION = {
  intro:
    'هذه الصفحة للمراجعة، اقرأها خطوة بخطوة. حُلّ كلّ تمرين على ورقتك قبل أن تفتح الحلّ. وحدة الطول هي cm ما لم تُذكر وحدة أخرى.',
  steps: [
    {
      id: 'recall',
      short: 'أتذكّر',
      title: 'أتذكّر: خاصية طالس، من التوازي إلى النسب',
      blocks: [
        {
          kind: 'text',
          text: 'في الدرس السابق كان التوازي معطى، فاستنتجنا النسب. في هذا الدرس نسير في الاتّجاه المعاكس: من النسب إلى التوازي.',
        },
        {
          kind: 'rule',
          tag: null,
          body: [
            { p: '$M \\in [AB]$ و $N \\in [AC]$. إذا كان $(MN) \\parallel (BC)$ فإنّ:' },
            { formula: '$\\dfrac{AM}{AB} = \\dfrac{AN}{AC} = \\dfrac{MN}{BC}$' },
          ],
        },
        {
          kind: 'example',
          tag: 'مثال',
          body: [
            {
              p: '$(MN) \\parallel (BC)$ و $AM = 4$ و $AB = 10$ و $AN = 6$: $\\dfrac{4}{10} = \\dfrac{6}{AC}$ ، إذن $AC = \\dfrac{6 \\times 10}{4} = 15$.',
            },
          ],
        },
        {
          kind: 'task',
          title: 'تحقّق',
          level: null,
          body: [{ p: '$(MN) \\parallel (BC)$ و $AM = 2$ و $AB = 9$ و $AN = 4$. احسب $AC$.' }],
          solution: ['$\\dfrac{2}{9} = \\dfrac{4}{AC}$ ، إذن $AC = \\dfrac{4 \\times 9}{2} = 18$.'],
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
          tag: 'الخاصية العكسية لخاصية طالس',
          body: [
            {
              p: 'إذا كانت النقط $A$ ، $M$ ، $B$ والنقط $A$ ، $N$ ، $C$ في استقامية وبالترتيب نفسه، وكانت:',
            },
            { formula: '$\\dfrac{AM}{\\textcolor{#e11d48}{AB}} = \\dfrac{AN}{\\textcolor{#e11d48}{AC}}$' },
            { p: 'فإنّ $(MN) \\parallel (BC)$. نقارن النسبتين من نقطة التقاطع $A$ فقط.' },
          ],
        },
        {
          kind: 'figure',
          figure: {
            points: { A: [7, 12], B: [0, 0], C: [20, 0], M: [4.2, 7.2], N: [12.2, 7.2] },
            segments: [['A', 'B'], ['A', 'C'], { from: 'B', to: 'C', arrows: 1 }, { from: 'M', to: 'N', arrows: 1 }],
            ariaLabel: 'مثلث ABC، M من [AB] و N من [AC] بالترتيب نفسه، و (MN) يوازي (BC)',
            maxWidth: 280,
          },
        },
        {
          kind: 'example',
          tag: 'مثال',
          body: [
            {
              p: '$AM = 9$ و $AB = 21$ و $AN = 12$ و $AC = 28$: $\\dfrac{9}{21} = \\dfrac{3}{7}$ و $\\dfrac{12}{28} = \\dfrac{3}{7}$، والنقط بالترتيب نفسه، إذن $(MN) \\parallel (BC)$.',
            },
          ],
        },
        {
          kind: 'rule',
          tag: 'في وضعية الفراشة',
          body: [
            {
              p: 'النقط $E$ ، $O$ ، $G$ في استقامية والنقط $F$ ، $O$ ، $H$ في استقامية، و $G$ و $H$ من الجهة الأخرى للنقطة $O$. إذا كان:',
            },
            { formula: '$\\dfrac{OG}{OE} = \\dfrac{OH}{OF}$' },
            { p: 'فإنّ $(EF) \\parallel (GH)$.' },
          ],
        },
        {
          kind: 'figure',
          figure: {
            points: { O: [0, 0], E: [-4.698, 1.71], F: [3.064, 2.571], G: [7.518, -2.736], H: [-4.903, -4.114] },
            segments: [['E', 'G'], ['F', 'H'], { from: 'E', to: 'F', arrows: 1 }, { from: 'G', to: 'H', arrows: 1 }],
            labels: { O: 'n' },
            ariaLabel: 'وضعية الفراشة: (EG) و (FH) متقاطعان في O، و G و H من الجهة الأخرى، و (EF) يوازي (GH)',
            maxWidth: 240,
          },
        },
        {
          kind: 'example',
          tag: 'مثال',
          body: [
            {
              p: '$OE = 3$ و $OG = 12$ و $OF = 5$ و $OH = 20$: $\\dfrac{12}{3} = 4$ و $\\dfrac{20}{5} = 4$، و $G$ و $H$ من الجهة الأخرى للنقطة $O$، إذن $(EF) \\parallel (GH)$.',
            },
          ],
        },
        {
          kind: 'rule',
          tag: 'بالترتيب نفسه',
          body: [
            {
              p: 'النسبتان المتساويتان لا تكفيان وحدهما: إذا كانت $M$ من جهة $B$ و $N$ من الجهة الأخرى للنقطة $A$ ، فالمستقيمان غير متوازيين ولو تساوت النسبتان. الترتيب يُقرأ على الشكل.',
            },
          ],
        },
        {
          kind: 'figure',
          figure: {
            points: { A: [7, 12], B: [0, 0], C: [20, 0], M: [4.2, 7.2], N: [1.8, 16.8] },
            segments: [['A', 'B'], ['N', 'C'], ['B', 'C'], { from: 'M', to: 'N', tone: 'rose' }],
            ariaLabel: 'المثلث ABC، M من [AB] و N على امتداد [CA] من الجهة الأخرى للنقطة A: (MN) لا يوازي (BC)',
            maxWidth: 260,
          },
        },
        {
          kind: 'example',
          tag: 'مثال',
          body: [
            {
              p: '$AM = 9$ و $AB = 21$ و $AN = 12$ و $AC = 28$، لكنّ $N$ من الجهة الأخرى للنقطة $A$: $\\dfrac{9}{21} = \\dfrac{12}{28}$ ومع ذلك $(MN)$ لا يوازي $(BC)$.',
            },
          ],
        },
        {
          kind: 'rule',
          tag: 'أيّ النسبتين؟',
          body: [
            {
              p: 'النسبة الثالثة $\\dfrac{MN}{BC}$ لا تُثبت التوازي: قد تساوي $\\dfrac{AM}{AB}$ والمستقيمان غير متوازيين. نقارن دائمًا $\\dfrac{AM}{AB}$ و $\\dfrac{AN}{AC}$.',
            },
          ],
        },
        {
          kind: 'example',
          tag: 'مثال',
          body: [
            {
              p: '$AM = 15$ و $AB = 30$ و $MN = 13$ و $BC = 26$ و $AN = 4$ و $AC = 28$: $\\dfrac{13}{26} = \\dfrac{15}{30} = \\dfrac{1}{2}$ ، لكنّ $\\dfrac{4}{28} = \\dfrac{1}{7} \\neq \\dfrac{1}{2}$: $(MN)$ لا يوازي $(BC)$.',
            },
          ],
        },
        {
          kind: 'rule',
          tag: 'المقارنة المضبوطة',
          body: [
            {
              p: 'نقارن النسبتين مقارنة مضبوطة: بالجداءين المتصالبين، أو بالكسرين مختزلين — لا بقيمتين مدوّرتين.',
            },
            {
              formula:
                '$\\dfrac{AM}{AB} = \\dfrac{AN}{AC} \\;\\Leftrightarrow\\; \\textcolor{#e11d48}{AM \\times AC = AB \\times AN}$',
            },
          ],
        },
        {
          kind: 'example',
          tag: 'مثال',
          body: [
            {
              p: '$\\dfrac{13}{24} \\approx 0{,}54$ و $\\dfrac{20}{37} \\approx 0{,}54$ ، لكنّ $13 \\times 37 = 481$ و $24 \\times 20 = 480$: الكسران غير متساويين.',
            },
          ],
        },
        {
          kind: 'rule',
          tag: 'إثبات عدم التوازي',
          body: [
            {
              p: 'إذا اختلفت النسبتان فالمستقيمان غير متوازيين: لو توازيا لتساوت النسبتان حسب خاصية طالس.',
            },
          ],
        },
        {
          kind: 'example',
          tag: 'مثال',
          body: [
            {
              p: '$AM = 13$ و $AB = 24$ و $AN = 20$ و $AC = 37$: $13 \\times 37 = 481$ و $24 \\times 20 = 480$ ، و $481 \\neq 480$ ، إذن $(MN)$ و $(BC)$ غير متوازيين.',
            },
          ],
        },
        {
          kind: 'rule',
          tag: 'أين نضع النقطة؟',
          body: [
            {
              p: 'لكي يكون $(MN) \\parallel (BC)$ نحتاج طولًا وجهة معًا: $AN = \\dfrac{AM \\times AC}{AB}$ ، و $N$ في الجهة نفسها التي فيها $M$ بالنسبة إلى $A$.',
            },
          ],
        },
        {
          kind: 'example',
          tag: 'مثال',
          body: [
            {
              p: '$M \\in [AB]$ و $AM = 10$ و $AB = 16$ و $AC = 24$: $AN = \\dfrac{10 \\times 24}{16} = 15$ ، و $N$ على $[AC]$.',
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
          tag: 'مثال 1: هل $(UV) \\parallel (ST)$؟',
          body: [
            { p: '$RST$ مثلث، $U \\in [RS]$ و $V \\in [RT]$ ، مع $RU = 6$ و $RS = 21$ و $RV = 8$ و $RT = 28$.' },
            {
              steps: [
                'النقط $R$ ، $U$ ، $S$ والنقط $R$ ، $V$ ، $T$ في استقامية وبالترتيب نفسه.',
                '$\\dfrac{RU}{RS} = \\dfrac{6}{21} = \\dfrac{2}{7}$ و $\\dfrac{RV}{RT} = \\dfrac{8}{28} = \\dfrac{2}{7}$.',
                'النسبتان متساويتان، حسب الخاصية العكسية لخاصية طالس.',
              ],
            },
            { concl: '$(UV) \\parallel (ST)$.' },
          ],
        },
        {
          kind: 'example',
          tag: 'مثال 2: وضعية الفراشة',
          body: [
            {
              p: 'النقط $E$ ، $O$ ، $G$ في استقامية والنقط $F$ ، $O$ ، $H$ في استقامية، و $G$ و $H$ من الجهة الأخرى للنقطة $O$ ، مع $OE = 9$ و $OG = 15$ و $OF = 12$ و $OH = 20$.',
            },
            {
              steps: [
                'النقط بالترتيب نفسه على المستقيمين: $E$ و $G$ من جهتين مختلفتين، و $F$ و $H$ كذلك.',
                '$\\dfrac{OE}{OG} = \\dfrac{9}{15} = \\dfrac{3}{5}$ و $\\dfrac{OF}{OH} = \\dfrac{12}{20} = \\dfrac{3}{5}$.',
              ],
            },
            { concl: 'حسب الخاصية العكسية لخاصية طالس: $(EF) \\parallel (GH)$.' },
          ],
        },
        {
          kind: 'example',
          tag: 'مثال 3: إثبات عدم التوازي',
          body: [
            { p: '$C \\in [OA)$ و $D \\in [OB)$ ، مع $OA = 14$ و $OC = 25$ و $OB = 19$ و $OD = 34$.' },
            {
              steps: [
                '$\\dfrac{OC}{OA} = \\dfrac{25}{14}$ و $\\dfrac{OD}{OB} = \\dfrac{34}{19}$: مدوّرتين إلى $0{,}01$ تعطيان $1{,}79$ و $1{,}79$ ، فلا نحكم بهما.',
                'الجداءان المتصالبان: $25 \\times 19 = 475$ و $14 \\times 34 = 476$ ، و $475 \\neq 476$.',
                'النسبتان غير متساويتين؛ لو كان $(AB) \\parallel (CD)$ لتساوتا حسب خاصية طالس.',
              ],
            },
            { concl: '$(AB)$ و $(CD)$ غير متوازيين.' },
          ],
        },
        {
          kind: 'example',
          tag: 'مثال 4: وضعية، سياج في أرض مثلّثة',
          body: [
            {
              p: 'أرض مثلّثة $ABC$. يُمدّ سياج مستقيم $[MN]$ حيث $M \\in [AB]$ و $N \\in [AC]$ ، مع $AM = 14$ m و $AB = 35$ m و $AN = 18$ m و $AC = 45$ m. هل يوازي السياج الضلع $[BC]$؟',
            },
            {
              steps: [
                'النقط $A$ ، $M$ ، $B$ والنقط $A$ ، $N$ ، $C$ بالترتيب نفسه.',
                '$14 \\times 45 = 630$ و $35 \\times 18 = 630$: النسبتان متساويتان، و $\\dfrac{14}{35} = \\dfrac{18}{45} = \\dfrac{2}{5}$.',
              ],
            },
            { concl: 'حسب الخاصية العكسية لخاصية طالس، السياج يوازي $[BC]$.' },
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
          tag: 'خطأ 1: نسيان الترتيب',
          body: [
            {
              p: 'نسبتان متساويتان و $N$ من الجهة الأخرى للنقطة $A$: المستقيمان غير متوازيين. اقرأ على الشكل أين تقع كلّ نقطة قبل أن تستنتج.',
            },
          ],
        },
        {
          kind: 'trap',
          tag: 'خطأ 2: النسبة الثالثة',
          body: [
            {
              p: '$\\dfrac{MN}{BC} = \\dfrac{AM}{AB}$ لا تُثبت شيئًا: في المثال $\\dfrac{13}{26} = \\dfrac{15}{30}$ والمستقيمان غير متوازيين. النسبتان من نقطة التقاطع فقط.',
            },
          ],
        },
        {
          kind: 'trap',
          tag: 'خطأ 3: القيم المدوّرة',
          body: [
            {
              p: '$\\dfrac{13}{24}$ و $\\dfrac{20}{37}$ مدوّرتين إلى $0{,}01$ متساويتان، والكسران غير متساويين: $481 \\neq 480$. لا تحكم بقيمتين مدوّرتين.',
            },
          ],
        },
        {
          kind: 'trap',
          tag: 'خطأ 4: الجداءان غير المتقابلين',
          body: [
            {
              p: 'نضرب كلّ بسط في مقام الكسر الآخر: $AM \\times AC$ و $AB \\times AN$ ، لا $AM \\times AN$ و $AB \\times AC$.',
            },
          ],
        },
        {
          kind: 'trap',
          tag: 'خطأ 5: الخاصية المقلوبة',
          body: [
            {
              p: '«حسب خاصية طالس، المستقيمان متوازيان» خطأ: خاصية طالس تبدأ من التوازي. لإثبات التوازي نكتب «حسب الخاصية العكسية لخاصية طالس».',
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
              p: '$M \\in [AB]$ و $N \\in [AC]$ ، مع $AM = 5$ و $AB = 20$ و $AN = 7$ و $AC = 28$. هل $(MN) \\parallel (BC)$؟',
            },
          ],
          solution: [
            '$\\dfrac{5}{20} = \\dfrac{1}{4}$ و $\\dfrac{7}{28} = \\dfrac{1}{4}$ ، والنقط بالترتيب نفسه.',
            'حسب الخاصية العكسية لخاصية طالس: $(MN) \\parallel (BC)$.',
          ],
        },
        {
          kind: 'task',
          title: 'تمرين 2',
          level: 'سهل',
          body: [{ p: 'هل الكسران $\\dfrac{7}{15}$ و $\\dfrac{9}{19}$ متساويان؟' }],
          solution: ['$7 \\times 19 = 133$ و $15 \\times 9 = 135$ ، و $133 \\neq 135$: الكسران غير متساويين.'],
        },
        {
          kind: 'task',
          title: 'تمرين 3',
          level: 'متوسّط',
          body: [
            {
              p: 'النقط $A$ ، $O$ ، $C$ في استقامية والنقط $B$ ، $O$ ، $D$ في استقامية، و $C$ و $D$ من الجهة الأخرى للنقطة $O$ ، مع $OA = 8$ و $OC = 14$ و $OB = 12$ و $OD = 21$. هل $(AB) \\parallel (CD)$؟',
            },
          ],
          solution: [
            '$\\dfrac{OC}{OA} = \\dfrac{14}{8} = \\dfrac{7}{4}$ و $\\dfrac{OD}{OB} = \\dfrac{21}{12} = \\dfrac{7}{4}$ ، والنقط بالترتيب نفسه.',
            'إذن $(AB) \\parallel (CD)$.',
          ],
        },
        {
          kind: 'task',
          title: 'تمرين 4',
          level: 'متوسّط',
          body: [
            {
              p: 'الأطوال نفسها كما في التمرين 3، لكنّ $C$ من الجهة الأخرى للنقطة $O$ و $D$ من جهة $B$. هل $(AB) \\parallel (CD)$؟',
            },
          ],
          solution: [
            'النسبتان متساويتان، لكنّ النقط ليست بالترتيب نفسه على المستقيمين.',
            'لا تنطبق الخاصية العكسية: $(AB)$ و $(CD)$ غير متوازيين.',
          ],
        },
        {
          kind: 'task',
          title: 'تمرين 5',
          level: 'متوسّط',
          body: [
            {
              p: '$M \\in [AB]$ ، مع $AM = 6$ و $AB = 16$ و $AC = 24$. أين نضع $N$ لكي يكون $(MN) \\parallel (BC)$؟',
            },
          ],
          solution: [
            '$\\dfrac{AN}{24} = \\dfrac{6}{16}$ ، إذن $AN = \\dfrac{6 \\times 24}{16} = 9$.',
            'و $N$ على $[AC]$ ، في جهة $C$ من $A$ مثل $M$.',
          ],
        },
        {
          kind: 'task',
          title: 'تمرين 6',
          level: 'نحو الامتحان',
          body: [
            {
              p: '$M \\in [AB]$ و $N \\in [AC]$ ، مع $AM = 17$ و $AB = 30$ و $AN = 19$ و $AC = 34$. تلميذ كتب: «$\\dfrac{17}{30} \\approx 0{,}6$ و $\\dfrac{19}{34} \\approx 0{,}6$ ، إذن متوازيان». هل هو على حقّ؟',
            },
          ],
          solution: [
            '$17 \\times 34 = 578$ و $30 \\times 19 = 570$ ، و $578 \\neq 570$: النسبتان غير متساويتين.',
            'لو كان $(MN) \\parallel (BC)$ لتساوتا حسب خاصية طالس: $(MN)$ و $(BC)$ غير متوازيين، والتلميذ ليس على حقّ.',
          ],
        },
        {
          kind: 'task',
          title: 'تمرين 7',
          level: 'نحو الامتحان',
          body: [
            {
              p: '$M \\in [AB]$ و $N \\in [AC]$ ، مع $AM = 8$ و $AB = 20$ و $MN = 6$ و $BC = 15$ و $AN = 2{,}8$ و $AC = 25$. 1) قارن $\\dfrac{MN}{BC}$ و $\\dfrac{AM}{AB}$. 2) هل $(MN) \\parallel (BC)$؟',
            },
          ],
          solution: [
            '1) $\\dfrac{6}{15} = \\dfrac{2}{5}$ و $\\dfrac{8}{20} = \\dfrac{2}{5}$: متساويتان.',
            '2) $\\dfrac{AN}{AC} = \\dfrac{2{,}8}{25} = 0{,}112$ و $\\dfrac{AM}{AB} = 0{,}4$ ، و $0{,}112 \\neq 0{,}4$: غير متوازيين. النسبة الثالثة لا تُثبت التوازي.',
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
              'الخاصية العكسية: نسبتان متساويتان من نقطة التقاطع والنقط بالترتيب نفسه',
              '$\\dfrac{AM}{AB} = \\dfrac{AN}{AC} \\Rightarrow (MN) \\parallel (BC)$',
              '$\\dfrac{9}{21} = \\dfrac{12}{28}$',
              'الترتيب يُقرأ على الشكل',
            ],
            [
              'النسبتان من نقطة التقاطع فقط',
              '$\\dfrac{AM}{AB}$ و $\\dfrac{AN}{AC}$',
              '$\\dfrac{13}{26} = \\dfrac{15}{30}$ لا تكفي',
              'النسبة الثالثة لا تُثبت التوازي',
            ],
            [
              'المقارنة المضبوطة: الجداءان المتصالبان أو الكسران مختزلين',
              '$AM \\times AC = AB \\times AN$',
              '$481 \\neq 480$',
              'لا نحكم بقيمتين مدوّرتين',
            ],
            [
              'إثبات عدم التوازي: نسبتان مختلفتان',
              '$\\dfrac{AM}{AB} \\neq \\dfrac{AN}{AC}$',
              '$578 \\neq 570$',
              'السبب: لو توازيا لتساوتا حسب خاصية طالس',
            ],
          ],
        },
        {
          kind: 'note',
          text: 'في الامتحان: اكتب أنّ النقط في استقامية وبالترتيب نفسه، ثمّ احسب النسبتين أو الجداءين المتصالبين، ثمّ استنتج «حسب الخاصية العكسية لخاصية طالس»؛ وإذا اختلفتا فاكتب أنّ المستقيمين غير متوازيين لأنّهما لو توازيا لتساوت النسبتان.',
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
      q: 'لإثبات أنّ $(MN) \\parallel (BC)$ في مثلث $ABC$ نقارن:',
      options: [
        '$\\dfrac{AM}{AB}$ و $\\dfrac{MN}{BC}$',
        '$\\dfrac{AM}{AB}$ و $\\dfrac{AN}{AC}$',
        '$\\dfrac{AM}{MB}$ و $\\dfrac{AC}{AN}$',
      ],
      correct: 1,
      why: 'النسبتان من نقطة التقاطع $A$ على المستقيمين؛ النسبة الثالثة لا تُثبت التوازي.',
    },
    {
      q: '$AM = 4$ و $AB = 14$ و $AN = 6$ و $AC = 21$ ، و $M \\in [AB]$ و $N \\in [AC]$. المستقيمان $(MN)$ و $(BC)$:',
      options: ['متوازيان', 'غير متوازيين', 'لا يمكن أن نعرف'],
      correct: 0,
      why: '$\\dfrac{4}{14} = \\dfrac{2}{7}$ و $\\dfrac{6}{21} = \\dfrac{2}{7}$ ، والنقط بالترتيب نفسه.',
    },
    {
      q: 'الأطوال نفسها، لكنّ $N$ من الجهة الأخرى للنقطة $A$. المستقيمان $(MN)$ و $(BC)$:',
      options: ['متوازيان', 'لا يمكن أن نعرف', 'غير متوازيين'],
      correct: 2,
      why: 'النقط ليست بالترتيب نفسه: النسبتان المتساويتان لا تكفيان.',
    },
    {
      q: '$\\dfrac{5}{8}$ و $\\dfrac{3}{5}$ مدوّرتين إلى $0{,}1$ تعطيان $0{,}6$. هل هما متساويان؟',
      options: ['نعم', 'لا'],
      correct: 1,
      why: '$5 \\times 5 = 25$ و $8 \\times 3 = 24$ ، و $25 \\neq 24$.',
    },
    {
      q: 'لنقارن $\\dfrac{OC}{OA}$ و $\\dfrac{OD}{OB}$ نحسب:',
      options: ['$OC \\times OD$ و $OA \\times OB$', '$OC \\times OB$ و $OD \\times OA$', '$OC + OB$ و $OD + OA$'],
      correct: 1,
      why: 'كلّ بسط في مقام الكسر الآخر: الجداءان المتصالبان.',
    },
    {
      q: 'وجدنا $\\dfrac{AM}{AB} \\neq \\dfrac{AN}{AC}$. نستنتج أنّ:',
      options: ['$(MN)$ و $(BC)$ غير متوازيين', '$(MN) \\parallel (BC)$', 'لا شيء'],
      correct: 0,
      why: 'لو توازيا لتساوت النسبتان حسب خاصية طالس.',
    },
    {
      q: '$M \\in [AB]$ و $AM = 5$ و $AB = 8$ و $AC = 11$. لكي يكون $(MN) \\parallel (BC)$ يكون $AN$:',
      options: ['$\\dfrac{55}{8}$', '$8$', '$\\dfrac{88}{5}$'],
      correct: 0,
      why: '$AN = \\dfrac{5 \\times 11}{8} = \\dfrac{55}{8}$ ، و $N$ على $[AC]$.',
    },
  ],
  next: 'الدرس القادم: إنشاءات هندسية وتطبيقات خاصية طالس، كيف نقسم قطعة مستقيم إلى أجزاء متساوية؟',
};
