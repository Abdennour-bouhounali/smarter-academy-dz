/**
 * The ARABIC words of the experiment `construct` (UNIT9_L3 design § 3.6 — the design's `KIND_TEXT.construct`, with the
 * letters of the round passed in: a round names its own points). FACTS only: no sentence says a rule or names a key
 * (`constructText.ar.test.js` lists each key's forbidden words). A lesson's `spec.text` may replace any of them.
 * France writes `constructText.fr.js` with the same keys; `constructText.js` picks the country.
 */
import { counted } from '../kit/authoring/numbers';

/** « الخطوات السبع », « قطعه الأربع »: the definite number word, 3 … 9 (a number past 9 is written as a numeral). */
const THE = { 3: 'الثلاث', 4: 'الأربع', 5: 'الخمس', 6: 'الستّ', 7: 'السبع', 8: 'الثماني', 9: 'التسع' };
const the = (n) => THE[n] ?? `الـ${n}`;

export const CONSTRUCT_TEXT = {
  /** The chips of the stage strip, in the order of play. */
  stages: {
    steps: 'الخطوات',
    join: 'الوصل',
    square: 'الكوس',
    predict: 'التوقّع',
    reopen: 'الفتحة',
    marks: 'العلامات',
    guess: 'الحجر',
    /** the guess of `fourth` is a side drawn to a knot, not a stone */
    fourth_guess: 'العقدة',
    hyp: 'الوتر',
    parallel: 'الكوس',
    read: 'القراءة',
    shown: 'النتيجة',
  },
  divide: {
    lead: (A, B) => `على نصف مستقيم من $${A}$ اعقد خطوات بالمدوّر، ثمّ صِل علامة بالنقطة $${B}$، وضع الكوس.`,
    steps: 'السهمان ← → يغيّران فتحة المدوّر، والمسافة تعقد خطوة واحدة.',
    /** the round that keeps his first construction: what is already built (gate N1) */
    keepLead: (A) => `الوصل والكوس كما في بنائك الأوّل، على نصف المستقيم الآخر من $${A}$.`,
    join: (B) => `اختر علامة وصِلها بالنقطة $${B}$.`,
    /** an act on the set-square's EDGE (the owner's question, gate B1): the choices are the two lines, by their letters */
    square: 'ضع حافّة الكوس على:',
    /** under the choices: what the world does with the edge, the same for both */
    slide: 'يمرّره البنّاؤون على مسطرة ممدودة على نصف المستقيم، ويرسمون بحافّته مستقيمًا من كلّ علامة أخرى.',
    // one sentence that never leaves « [AB]؟ » alone on a line (the owner's screen, 2026-11-29)
    predict: (A, B) => `أين يقطع المستقيمُ المارّ بـ $P_1$ القطعةَ $[${A}${B}]$؟`,
    reopen: (n) => `اختر فتحة أخرى للمدوّر: يعقد البنّاؤون بها الخطوات ${the(n)} على نصف المستقيم الآخر.`,
    // the lead already says « another opening, the other half-line »: the question alone, on one line (D81)
    predictMove: (A, B) => `بهذه الفتحة: هل تتحرّك النقاط على $[${A}${B}]$؟`,
    predictGiven: (n) => `هذا بناء المتدرّب. هل قطعه ${the(n)} متساوية؟`,
    refuseOpening: 'هذه فتحتك في البناء الأوّل: خذ فتحة أخرى.',
    opening: 'فتحة المدوّر',
    full: 'نصف المستقيم يحمل تسع علامات على الأكثر.',
    marks: 'العلامات',
    choice: {
      before: (lo) => `قبل العقدة ${lo}`,
      between: (lo, hi) => `من العقدة ${lo} إلى العقدة ${hi}`,
      after: (hi) => `بعد العقدة ${hi}`,
      stay: 'تبقى في أماكنها',
      move: 'تتحرّك',
      never: 'لا يقطعها',
      yes: 'نعم',
      no: 'لا',
    },
    btn: {
      step: 'اعقد بالمدوّر',
      undo: 'تراجع',
      join: 'صِل',
      onJoin: (j, B) => `$(P_{${j}}${B})$`,
      onBase: (A, B) => `$(${A}${B})$`,
    },
  },
  ratio: {
    lead: (A, B) =>
      `على الموازي من $${A}$ وعلى الموازي من $${B}$ علامات بالمدوّر. اختر عددها وجهتها على كلّ واحد، ثمّ صِل آخر علامتين.`,
    marks: '← → عدد العلامات، و« فوق / تحت » جهتها.',
    predict: (A, B) => `أين يقطع $(EF)$ المستقيمَ $(${A}${B})$؟`,
    guess: (r) =>
      `السجلّ يضع $${r.name}$ حيث $\\dfrac{${r.name}${r.A}}{${r.name}${r.B}} = \\dfrac{${r.p}}{${r.q}}$. اغرس حجرًا عند عقدة من $[${r.A}${r.B}]$.`,
    given: (A, B) => `هذا بناء المتدرّب: فتحة على الموازي من $${A}$ وفتحة أخرى على الموازي من $${B}$. أين يقع حجره؟`,
    /** the record card, beside the sand */
    record: (r) => `السجلّ: $\\dfrac{${r.name}${r.A}}{${r.name}${r.B}} = \\dfrac{${r.p}}{${r.q}}$`,
    recordIn: (r) => `$${r.name}$ بين $${r.A}$ و $${r.B}$`,
    recordOut: (r) => `$${r.name}$ خارج $[${r.A}${r.B}]$`,
    line: (P) => `الموازي من $${P}$`,
    count: (n) => counted(n, ['علامة واحدة', 'علامتان', 'علامات', 'علامة']),
    knot: 'العقدة',
    /** the apprentice's run of marks: « 5 × 2 » (marks × opening), written at its end on the sand */
    run: (count, unit) => `${count} × ${unit}`,
    choice: {
      in: (A, B) => `بين $${A}$ و $${B}$`,
      beyondB: (B) => `بعد $${B}$`,
      beforeA: (A) => `قبل $${A}$`,
      parallel: 'لا يقطعه',
      record: 'على مكان السجلّ',
      nearA: (A) => `أقرب إلى $${A}$`,
      nearB: (B) => `أقرب إلى $${B}$`,
    },
    btn: { up: 'فوق', down: 'تحت', join: 'صِل', plant: 'اغرس الحجر' },
    /** the stone of the guess, against the record (the two values written side by side) */
    nearA: (A) => `الحجر أقرب إلى $${A}$ ممّا يقول السجلّ.`,
    nearB: (B) => `الحجر أقرب إلى $${B}$ ممّا يقول السجلّ.`,
    /** a point beyond the frame: an edge arrow and its distance */
    far: (A, B, side, d) => `$(EF)$ يقطع $(${A}${B})$ ${side} على بعد $${d}$ من $${A}$.`,
    offOut: (r) => `ليس مكان السجلّ: السجلّ يضع $${r.name}$ خارج $[${r.A}${r.B}]$.`,
    offRatio: (r) =>
      `ليس مكان السجلّ: في السجلّ $\\dfrac{${r.name}${r.A}}{${r.name}${r.B}} = \\dfrac{${r.p}}{${r.q}}$.`,
    offIn: (r) => `ليس مكان السجلّ: السجلّ يضع $${r.name}$ بين $${r.A}$ و $${r.B}$.`,
  },
  fourth: {
    lead: 'على المخطّط: الحبلان $a$ و $b$ على $[Ox)$ والحبل $c$ على $[Oy)$. صِل نقطتين، ومرّر الكوس، ثمّ اختر $x$.',
    /** the record card, on every stage of a round (gate B2): what x is, and the three ropes */
    record: 'المطلوب: $x$ حيث $\\dfrac{a}{b} = \\dfrac{c}{x}$',
    ropes: (a, b, c) => `$a = ${a}$ ، $b = ${b}$ ، $c = ${c}$`,
    /** the dial of round 0: the plan's other side stops at a knot */
    dial: 'العقدة',
    join: 'صِل $E$ بإحدى نقطتي $[Ox)$.',
    // short enough to end on its « ؟ » in the column (D81)
    predict: 'قبل الكوس: هل يكون $OF$ أطول من $OE$ أم أقصر؟',
    given: (J) => `هذا بناء المتدرّب: وصل $E$ بـ $${J}$.`,
    pass: (J) => `حافّة الكوس على $(E${J})$ والمسطرة على $[Ox)$: مرّره حتّى النقطة الأخرى.`,
    read: 'أيّ قطعة هي $x$؟ اضغط عليها.',
    guess: (g) => `ضلع الحديقة $${g[0]}$ صار $${g[2]}$ على المخطّط. ارسم ضلعها الآخر $${g[1]}$ بالحبل: عند أيّ عقدة؟`,
    hyp: 'ارسم الزاوية القائمة بالكوس، والضلعين بالحبل، ثمّ خذ الوتر $h$ بالمدوّر.',
    choice: { longer: 'أطول', shorter: 'أقصر' },
    btn: {
      joinTo: (X) => `صِل $E$ بـ $${X}$`,
      pass: 'مرّر الكوس',
      hyp: 'خذ الوتر بالمدوّر',
      draw: 'ارسم الضلع',
    },
    /** facts of the parallel: OF against OE */
    isLonger: '$OF$ أطول من $OE$.',
    isShorter: '$OF$ أقصر من $OE$.',
    /** the guess: the two shapes' ratios side by side */
    differ: (g1, p1, g2, k) => `الشكلان مختلفان: $\\dfrac{${g1}}{${p1}} \\ne \\dfrac{${g2}}{${k}}$`,
    same: (g1, p1, g2, k) => `$\\dfrac{${g1}}{${p1}} = \\dfrac{${g2}}{${k}}$`,
    garden: 'الحديقة',
    plan: 'المخطّط',
    knot: (k) => `العقدة ${k}`,
    hypIs: 'الوتر $h$ على $[Oy)$:',
  },
  fact: {
    parts: (n, A, B) => `${counted(n, ['قطعة واحدة', 'قطعتان', 'قطع', 'قطعة'])} على $[${A}${B}]$`,
    equal: 'القطع متساوية',
    unequal: 'القطع غير متساوية',
    beyond: (B) => `ونقطة بعد $${B}$`,
    stay: 'النقاط في أماكنها',
    moved: 'النقاط تحرّكت',
    where: {
      in: (A, B) => `بين $${A}$ و $${B}$`,
      beyondB: (B) => `بعد $${B}$`,
      beforeA: (A) => `قبل $${A}$`,
      parallel: (A, B) => `$(EF)$ يوازي $(${A}${B})$: لا يقطعه`,
    },
    record: 'على مكان السجلّ',
    off: 'ليس مكان السجلّ',
    shape: 'المخطّط بشكل الحديقة',
    noShape: 'ليس بشكل الحديقة',
    between: (m) => `الحبل بين العقدتين $${m}$ و $${m + 1}$`,
    /** the fan whose edge lay on (AB): its lines run along it */
    apart: (A, B) => `المستقيمات من العلامات الأخرى لا تقطع $[${A}${B}]$`,
    hit: 'كما قلتَ.',
    miss: 'توقّعك لم يصب هذه المرّة.',
    /** the record's construction, built by the mirror after the third miss (a fact built in front of him) */
    mirrored: 'بنته المرآة: بناء السجلّ.',
    next: 'التالي',
    again: 'ابدأ من جديد',
    mirrorGo: 'ابنِ بناء السجلّ',
    /** a second try at a guess (gate N24) */
    retry: 'جرّب عقدة أخرى',
  },
  /** what a screen reader hears of the sand (plain text: no `$`) */
  sheet: {
    divide: (A, B) => `القطعة ${A}${B} ونصف مستقيم من ${A}`,
    ratio: (A, B) => `القطعة ${A}${B} وموازيان من ${A} و ${B}`,
    fourth: 'نصفا مستقيمين من O',
    guess: 'الحديقة ومخطّطها',
  },
};
