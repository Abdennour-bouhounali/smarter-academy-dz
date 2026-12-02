/**
 * The ARABIC words of the experiment `stake` (UNIT9_L2 design § 3.1, § 3.2 — the design's `KIND_TEXT.stake`, with the
 * letters of the round passed in: a round of the world names its own points). FACTS only: no sentence says a rule or
 * names a key (`stake.test.js` lists the forbidden words). A lesson's `spec.text` may replace any of them.
 * France writes `stakeText.fr.js` with the same keys; `stakeText.js` picks the country.
 */
export const STAKE_TEXT = {
  plant: {
    lead: (n) =>
      `مستقيمان يتقاطعان في $${n.O}$. الوتدان $${n.A}$ و $${n.B}$ والقطعة $[${n.A}${n.B}]$ مغروسة. الوتد الثاني يُغرس على بعد مكتوب من $${n.O}$.`,
    sideFirst: (D) => `اختر جهة الوتد $${D}$.`,
    ask: (D, ref) => `قبل أن يُغرس $${D}$ في الجهة التي اخترتها: هل يوازي المستقيمُ الجديد $${ref}$؟`,
    /** the same question when the side is not his to choose (a side given, a landing of the rope) */
    askAt: (D, ref) => `قبل أن يُغرس $${D}$: هل يوازي المستقيمُ الجديد $${ref}$؟`,
    yes: 'نعم',
    no: 'لا',
    side: { near: (B) => `من جهة $${B}$`, far: (O) => `من الجهة الأخرى لـ $${O}$` },
    rope: (C, ref) => `الحبل من $${C}$ إلى $${ref}$ يُنقل إلى الوتد الجديد.`,
    swing: (C, cd) => `حبل طوله $${cd}$ يدور حول $${C}$ ويلمس المستقيم مرّتين.`,
    /** a round of the world: what the rope did at each of his stakes, in the order he planted them */
    shown: 'هكذا جرى الحبل عند أوتادك.',
    on: (ref) => `الحبل يبلغ $${ref}$ تمامًا عند الطرفين: المستقيمان متوازيان.`,
    short: (ref) => `الحبل يقف قبل $${ref}$: المستقيمان غير متوازيين.`,
    over: (ref) => `الحبل يتجاوز $${ref}$: المستقيمان غير متوازيين.`,
    miss: 'توقّعك لم يصب هذه المرّة.',
    hit: 'كما قلتَ.',
    next: 'التالي',
  },
  extend: {
    lead: (n) =>
      `مستقيمان يتقاطعان في $${n.O}$، وعلى كلّ منهما وتدان. يمدّ العالم المستقيمين $(${n.A}${n.B})$ و $(${n.C}${n.D})$ على الورقة كلّها.`,
    ask: 'إذا مُدّ المستقيمان، هل يلتقيان؟',
    meet: 'يلتقيان',
    parallel: 'متوازيان',
    // the meeting is drawn on the sheet, shrunk: never « خارج الورقة » (gate B, 2026-11-29)
    far: (d, O) => `يلتقيان بعيدًا: على بعد ${d} م من $${O}$.`,
    near: 'يلتقيان على الورقة.',
    none: (ref) => `لا يلتقيان: الحبل يبلغ $${ref}$ تمامًا عند الطرفين.`,
    shown: 'هكذا جرى المستقيمان عند أوتادك.',
    miss: 'توقّعك لم يصب هذه المرّة.',
    hit: 'كما قلتَ.',
    next: 'التالي',
  },
  /** what a screen reader hears of the sheet (plain text: no `$`) */
  sheet: (O) => `مستقيمان يتقاطعان في ${O}`,
};
