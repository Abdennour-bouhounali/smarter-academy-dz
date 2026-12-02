/**
 * THE STORY of lesson `inshaat-talis` in the world « الأهرامات » (`gameworld/nilePyramids/Game.js` plays it). Design:
 * `docs/reports/UNIT9_L3_INSHAAT_TALIS_DESIGN.md` v3 §2, §5, §10.1. Every stage plays on the story's OWN ground — the
 * shared contract as built (`GAME_WORLD.md` §2ter-4 « A stage on the story's ground »; `logic.js › groundFit` checks it
 * stands inside each dock's free area, story.test.js). Lesson 1's stakes, figures, labels and records of these three
 * docks are switched off by the ground itself.
 *
 *   حقل النيل     ① the boundary [AB] measured: 47; ② the lot planted from A, laid seven times, two judged tries (the knots
 *                 6 and 7 fall under and over B), then freed by `onMiss` → forge 🪢 at the table; after it six stones
 *   عرض النيل     ① the bank [AB] measured: 46 → forge ⚖️ (the record's ratios are its experiment's first screen)
 *   رمال الهضبة   ① forge 📏 at the plans' table; ② the new field: AB = 6, AC = 27 (the right angle at A, a 3-4-5 mark),
 *                 BC « between the knots 27 and 28 »; ③ the mission card at C, its verdict figure built from HIS lines
 *
 * No rule is told: nothing here names a key or states a rule before its forge (story.test.js reads every sentence a
 * stage plays before each seal). The final mission needs ⚖️ (lines 2, 3, 5, 6), 🪢's k / n (line 3) and P2's built root
 * (line 4) — not 📏's fourth proportional (design §5, said plainly). Its distractors are the bank's errors: the
 * exchanged marks (NISBA-MAQLUBA), 7/2 (JUZ-KULL), before B (JIHA), 33 (FITHAGHURIS-JAM), 7/9 for 7/3 (JADHR-MANSI).
 * Every number is `math.js`'s, computed from its GIVENS.
 */
import { clearLabelDir } from '../../../../../../common/components/geoFigure';
import { slot } from '../../../../../../common/gameworld/kit/forge';
import {
  choiceBox,
  fractionBox,
  givenFraction,
  line,
} from '../../../../../../common/gameworld/kit/authoring/forgeBlocks';
import { LEGS } from './run';
import {
  GIVENS,
  K1,
  K2,
  K3,
  NUMBERS,
  approx,
  equal,
  fracValue,
  lenTex,
  ltr,
  over,
  plus,
  ratioPoint,
  times,
  typedWhole,
  write,
} from './math';

const F = GIVENS.field;
const RV = GIVENS.river;
const MI = GIVENS.mission;
const MN = NUMBERS.mission;
/** A no-break space before the Arabic comma that follows a formula (design N9, defects.md B6). */
const C = ' ،';
const fr = (p, q) => `\\dfrac{${p}}{${q}}`;

/** The robot's sentences of the story — facts and directions, never a rule (`story.test.js`). */
export const SAY = {
  field: 'الفيضان محا حدود القطع. سبع عائلات تأخذ سبع قطع متساوية على حدّ الحقل.',
  river: 'سجلّ شدّادي الحبال يحفظ نسبًا لا أطوالًا: حبالهم لم تكن حبالنا.',
  plateau: 'على رمال الهضبة يرسم البنّاؤون مخطّطات الحقول، بشكلها تمامًا وأصغر منها.',
  /** after the second try of the lot (`onMiss`): the need, said as a fact of the rope */
  freed: 'لا علامة على الحبل إلّا عُقَده، و 47 لا تُقسَم إلى سبع قطع متساوية تنتهي كلّها عند عقدة.',
  key1: 'سبع قطع متساوية، ولا حجر منها على عقدة. قسّمت دون أن تقيس. الفلوكة تنتظرك.',
  key2: 'حجارة السجلّ الثلاثة لها أماكنها الآن، وكلّها بين عقدتين. النسبة صارت نقطة. الفلوكة تنتظرك.',
  key3: 'طول لا تعطيه عقدة، رسمتَه. بقي الحقل الجديد.',
};
const ARRIVE = { field: SAY.field, river: SAY.river, plateau: SAY.plateau };

/** The six boundary stones planted after 🪢: M_k at k / 7 of [AB] (`game.buildOn`, saved by the world). */
export const STONES = NUMBERS.field.stones.map((s) => ({ name: s.name, on: ['A', 'B'], at: s.at }));

/**
 * THE GROUNDS — the shared contract's fields as built (`GAME_WORLD.md` §2ter-4): points in metres from each dock's
 * anchor (`u` downstream along the bank, `v` inland), the stakes he starts with, nothing given (he measures every length
 * himself), the lines drawn from the start, the field's polygon, the table, the steps in order.
 */
export const GROUND = {
  field: {
    points: { A: [0, 0], B: [F.AB, 0], F1: [F.AB, 30], F2: [0, 30], T: [-6, 8] },
    stakes: ['A', 'B'],
    given: [],
    lines: [{ from: 'A', to: 'B', kind: 'tape' }],
    area: ['A', 'B', 'F1', 'F2'],
    table: 'T',
    steps: [
      { kind: 'slide', id: 'boundary', from: 'A', toward: 'B', seg: 'AB', target: F.AB, stake: 'B', max: '50' },
      {
        kind: 'slide',
        id: 'lot',
        from: 'A',
        toward: 'B',
        max: String(F.lotMax),
        plants: 'L',
        judge: { kind: 'lots', n: F.n, truth: F.AB },
        until: { tries: 2 },
      },
      { kind: 'forge', key: K1 },
    ],
  },
  river: {
    points: { A: [0, 0], B: [RV.AB, 0], T: [12, 8] },
    stakes: ['A', 'B'],
    given: [],
    lines: [{ from: 'A', to: 'B', kind: 'tape' }],
    table: 'T',
    steps: [
      { kind: 'slide', id: 'bank', from: 'A', toward: 'B', seg: 'AB', target: RV.AB, stake: 'B', max: '50' },
      { kind: 'forge', key: K2 },
    ],
  },
  plateau: {
    points: { T: [-8, 4], A: [0, 0], B: [MI.AB, 0], C: [0, MI.AC] },
    stakes: ['A', 'B', 'C'],
    given: [],
    // the right angle at A, the 3-4-5 rope's mark (a line of kind `right`, as built)
    lines: [{ from: 'B', to: 'C', at: 'A', kind: 'right' }],
    table: 'T',
    steps: [
      { kind: 'forge', key: K3 },
      { kind: 'slide', id: 'fieldAB', from: 'A', toward: 'B', seg: 'AB', target: MI.AB, stake: 'B', max: '10' },
      { kind: 'slide', id: 'fieldAC', from: 'A', toward: 'C', seg: 'AC', target: MI.AC, stake: 'C', max: '30' },
      { kind: 'slide', id: 'fieldBC', from: 'B', toward: 'C', seg: 'BC', between: true, max: '30' },
      { kind: 'mission', at: 'C' },
    ],
  },
};

/** The whole instruction of each ground step (it stays on screen; the robot's sentence does not). */
const OBJECTIVE = {
  boundary:
    'قِس حدّ الحقل بالحبل من الوتد $A$ حتّى الوتد $B$: اضغط E عند $A$، ثمّ السهمين حتّى يبلغ الحبل $B$، واتركه هناك.',
  lot: 'سبع عائلات، سبع قطع متساوية على $[AB]$. من الوتد $A$ حرّك العقدة بالسهمين، واغرس الوتد حيث تنتهي القطعة الأولى (Enter أو المسافة): البنّاؤون ينسخونها ستّ مرّات.',
  bank: 'قِس ضفّة النهر بالحبل من الوتد القديم $A$ حتّى الوتد $B$: اضغط E عند $A$، ثمّ السهمين حتّى يبلغ الحبل $B$، واتركه هناك.',
  fieldAB:
    'الحقل الجديد: قِس $AB$ بالحبل من الوتد $A$ حتّى الوتد $B$: اضغط E عند $A$، ثمّ السهمين حتّى يبلغ الحبل $B$.',
  fieldAC:
    'الزاوية عند $A$ قائمة، رسمها البنّاؤون بالحبل $3$ و $4$ و $5$. قِس $AC$ بالحبل من الوتد $A$ حتّى الوتد $C$.',
  fieldBC: 'مُدّ الحبل من الوتد $B$ إلى الوتد $C$، واقرأ ما يقرؤه.',
};

/** The words of the story, over the world's (`strings.js › withStory`). */
const TEXT = {
  /** This lesson's own title and end (gate B: the world's were lesson 1's story and a builder's note). */
  subtitle:
    'ثلاثة مراسٍ على النيل: تقسّم حقلًا قطعًا متساوية، وتعيّن نقطة بنسبة معلومة، وتبني طولًا مجهولًا، بالمدوّر والكوس.',
  end: { text: 'بنيتَ بالمدوّر والكوس ما لم تقِسه: القطع المتساوية، والنقطة بنسبتها، والطول المجهول.' },
  docks: ['حقل النيل', 'ورشة البنّائين', 'عرض النيل', 'حجر القمّة', 'رمال الهضبة'],
  objective: OBJECTIVE,
  fact: {
    lot: {
      under: 'القطعة السابعة تنتهي قبل الوتد $B$.',
      on: 'القطعة السابعة تنتهي عند الوتد $B$.',
      over: 'القطعة السابعة تتجاوز الوتد $B$.',
    },
  },
  prompt: { plant: 'اغرس الوتد هنا', drop: 'ضع الحبل' },
};

/** The judged tries of a step, as the world logs them. */
const triesOf = (game, step) => (game.log ?? []).filter((l) => l.step === step && l.kind === 'judge');

/** The card « من المرسى السابق »: what the stage before gave — facts he saw, at most three lines. */
function recall(game, id) {
  const out = [];
  if (id === 'river') {
    // short lines (gate B, N12: six lines under the title; a card is four at most)
    const WHERE = { under: 'تنتهي قبل', on: 'تنتهي عند', over: 'تتجاوز' };
    for (const t of triesOf(game, 'lot').slice(-2))
      if (WHERE[t.fact]) out.push(`قطعتك $${t.knot}$ م: ${WHERE[t.fact]} $B$.`);
    out.push(`$AB = ${F.AB}$ م: سبع قطع متساوية، لا حجر على عقدة.`);
  }
  if (id === 'plateau') {
    out.push(`ضفّة النهر $AB = ${RV.AB}$ م.`);
    out.push(`السجلّ: $\\dfrac{MA}{MB} = ${fr(RV.M.p, RV.M.q)}$${C} و $M$ بين عقدتين.`);
  }
  return out.slice(-3);
}

// ───────────────────────────── the final mission « الحقل الجديد » (design §5) ─────────────────────────────

// short options: the line of a record point (two boxes and this choice) stays ONE row of the card — with « جهتين
// مختلفتين / الجهة نفسها » its words wrapped into columns of two words (the walk, 2026-11-29)
const SIDES = [
  { id: 'opposite', text: 'جهتين' },
  { id: 'same', text: 'جهة واحدة' },
];
// a choice's option is PLAIN text (kit/ChoiceToken.jsx): the letters are LTR runs, never « $C$ » (the walk, 2026-11-29)
const PLACES = [
  { id: 'afterC', text: `بعد ${ltr('C')}` },
  { id: 'beforeB', text: `قبل ${ltr('B')}` },
  { id: 'between', text: `بين ${ltr('B')} و ${ltr('C')}` },
];
/** The schematic figure of the card: the field, its legs, the line (BC) — no point of the record drawn. */
const MISSION_FIGURE = {
  points: { A: [0, 0], B: [0, 6], C: [16, 0] },
  segments: [
    { from: 'A', to: 'B', label: MI.AB },
    { from: 'A', to: 'C', label: MI.AC },
    { from: 'B', to: 'C', tone: 'amber' },
  ],
  lines: [{ through: ['B', 'C'], dashed: true }],
  rightAngles: [['B', 'A', 'C']],
  caption: 'الشكل تخطيطيّ',
  ariaLabel: 'الحقل القائم في A وضلعاه',
};

/** His construction of a record point from a line of the card: { p, q, sides } — or null when it is not one. */
const builtOf = (p, q, sides) => {
  const [x, y] = [typedWhole(p), typedWhole(q)];
  if (!x || !y || !SIDES.some((s) => s.id === sides)) return null;
  return { p: x, q: y, sides };
};

/**
 * THE VERDICT (`mission.verdict`, design §5): the card's own figure, redrawn TRUE TO SCALE from HIS lines 2 and 5,
 * whatever he wrote — the two parallels through B and C with his marks, the line joining the last two, its point on
 * (BC), and through it the channel parallel to (AB) down to (AC), where the rope reads TA and TC (UA and UC). A GeoFigure
 * spec (y up: A at the origin, C along the x axis, B above A).
 */
export const missionVerdict = (v = {}) => verdictOf(v).figure;

/**
 * What the rope reads on (AC) for each point he built, one sentence each, written UNDER the verdict's figure (gate B,
 * 2026-11-29: four lengths on (AC) piled at C — « C63 » — and T, U were named nowhere): « من S قناة توازي (AB) إلى T:
 * AT = 21 ، TC = 6. »
 */
export const missionReads = (v = {}) =>
  verdictOf(v).reads.map(({ names: [, , X, Y], at, MA, MB }) =>
    at == null
      ? `$${X}$: المستقيم الذي يصل العلامتين يوازي $(BC)$، فلا نقطة.`
      : `من $${X}$ قناة توازي $(AB)$ إلى $${Y}$: $A${Y} = ${lenTex(MA)}$ ، $${Y}C = ${lenTex(MB)}$.`,
  );

function verdictOf(v) {
  const [AB, AC] = [approx(MI.AB), approx(MI.AC)];
  const P = { A: [0, 0], B: [0, AB], C: [AC, 0] };
  const segments = [
    { from: 'A', to: 'B', label: MI.AB },
    { from: 'B', to: 'C' },
  ];
  // the direction of the two parallels: square to (BC), away from A; the compass's opening on the card
  const len = Math.hypot(AC, AB);
  const d = [AB / len, AC / len];
  const u = 1.2;
  const reads = [];
  // the names where nothing else stands (the walk, 2026-11-29: F, B, S, T piled near B): B on the left of (AB), the
  // marks' ends away from each other (F up-left, G up-right — they coincide when both write the same marks from B), and
  // each point of (BC) on the side of its channel's other end (T under S, or over it beyond C), T towards its longer
  // part; C is GeoFigure's (its marks stand above or under it, whatever he wrote)
  const labels = { A: 'sw', B: 'w' };
  const MARK_END = { F: 'nw', G: 'ne' };
  const build = (c, names) => {
    if (!c) return;
    const [F1, E1, X, Y] = names;
    const side = c.sides === 'opposite' ? -1 : 1;
    P[F1] = [P.B[0] + c.p * u * d[0], P.B[1] + c.p * u * d[1]];
    P[E1] = [P.C[0] + side * c.q * u * d[0], P.C[1] + side * c.q * u * d[1]];
    segments.push({ from: 'B', to: F1, ticks: 1, tone: 'violet' }, { from: 'C', to: E1, ticks: 1, tone: 'violet' });
    labels[F1] = MARK_END[F1];
    const pt = ratioPoint(MI.AC, c.p, c.q, c.sides);
    if (pt.at == null) {
      reads.push({ names, where: 'parallel' });
      return;
    }
    // the point of (BC) and its channel: at the same fraction t of (BC) and of (AC) (the channel is parallel to (AB))
    const t = approx(over(pt.at, MI.AC));
    P[X] = [t * AC, AB * (1 - t)];
    P[Y] = [t * AC, 0];
    const above = P[X][1] > 0;
    const longerOnA = t > 0.5 || t < 0;
    labels[X] = above ? 'n' : 's';
    labels[Y] = above ? (longerOnA ? 'sw' : 'se') : 'n';
    segments.push(
      { from: F1, to: E1, dashed: true },
      { from: X, to: Y, tone: 'amber', bold: true },
      // the lengths the rope reads are written UNDER the figure (`missionReads`), never four numbers piled at C
      { from: 'A', to: Y },
      { from: 'C', to: Y },
    );
    reads.push({ names, ...pt });
  };
  build(builtOf(v.sp, v.sq, v.ss), ['F', 'E', 'S', 'T']);
  build(builtOf(v.wp, v.wq, v.ws), ['G', 'H', 'W', 'U']);
  if (!reads.some((r) => r.at != null)) segments.push({ from: 'A', to: 'C', label: MI.AC });
  const figure = {
    points: P,
    segments,
    lines: [{ through: ['B', 'C'], dashed: true }],
    rightAngles: [['B', 'A', 'C']],
    labels,
    // the marks' ends carry no name: the verdict speaks of S, W and where their channels meet (AC), T and U
    hidden: ['E', 'F', 'G', 'H'].filter((k) => P[k]),
    ariaLabel: 'الحقل كما بنيتَه: الموازيان والعلامات والقناتان',
    // C meets up to six lines, which turn with what he wrote: its name a little further out, where none of them passes
    // (gate B 2: « C » struck through by the dashed (BC) and a line of marks on the verdict of a wrong answer)
    labelGaps: { C: 7 },
  };
  labels.C = clearLabelDir(figure, 'C');
  return { figure, reads };
}

/** THE FINAL MISSION « الحقل الجديد » (design §5): six lines on the card at once, one « تحقّق ». */
const MISSION = {
  title: 'بطاقة المهمّة — الحقل الجديد',
  lead: [
    `الحقل $ABC$ قائم في $A$: $AB = ${MI.AB}$ م و $AC = ${MI.AC}$ م. السجلّ: بوّابة $S$ من $[BC]$ حيث $\\dfrac{SB}{SC} = ${fr(MI.S.p, MI.S.q)}$${C} وشادوف $W$ من $(BC)$ خارج $[BC]$ حيث $\\dfrac{WB}{WC} = ${fr(MI.W.p, MI.W.q)}$.`,
  ],
  figure: MISSION_FIGURE,
  lines: () => [
    line(['BC² = AB² + AC² =', slot('bc2', 'BC²', 4)]),
    line(
      [
        'S دون قياس:',
        slot('sp', 'من B', 1),
        'علامات من B و',
        slot('sq', 'من C', 1),
        'من C، في',
        choiceBox('ss', 'الجهتان', SIDES),
      ],
      'rtl',
    ),
    line([givenFraction('BS', 'BC'), '=', fractionBox('rn', 'rd', { w: 2 })]),
    line(['BS =', fractionBox('bn', 'bd', { w: 2 }), '√85']),
    line(
      [
        'W:',
        slot('wp', 'من B', 1),
        'علامات من B و',
        slot('wq', 'من C', 1),
        'من C، في',
        choiceBox('ws', 'الجهتان', SIDES),
      ],
      'rtl',
    ),
    line(['W تقع', choiceBox('wat', 'المكان', PLACES)], 'rtl'),
  ],
  /** 'ok', or a FACT about the first line that does not hold yet (never « wrong »). */
  check(v) {
    const bc2 = typedWhole(v.bc2);
    const sum = write(plus(MI.AB, MI.AC));
    if (bc2 == null || !equal(String(bc2), MN.BC2)) {
      if (bc2 != null && equal(String(bc2), sum))
        return `السطر الأوّل: $${MI.AB} + ${MI.AC} = ${sum}$ مجموع الضلعين، لا مجموع مربّعيهما.`;
      if (bc2 != null && equal(String(bc2), times(sum, sum)))
        return `السطر الأوّل: $${sum} \\times ${sum} = ${bc2}$ مربّع مجموع الضلعين.`;
      return `السطر الأوّل: $${MI.AB} \\times ${MI.AB} + ${MI.AC} \\times ${MI.AC}$ لم يُكتب بعد.`;
    }
    const s = builtOf(v.sp, v.sq, v.ss);
    if (!s) return 'السطر الثاني: عدد العلامات على كلّ موازٍ، ثمّ جهتهما.';
    if (s.p !== MI.S.p || s.q !== MI.S.q) {
      if (s.p === MI.S.q && s.q === MI.S.p) return 'السطر الثاني: بهذه العلامات تنقلب $\\dfrac{SB}{SC}$.';
      return `السطر الثاني: بهذه العلامات $\\dfrac{SB}{SC} = ${fr(s.p, s.q)}$.`;
    }
    if (s.sides !== 'opposite') return 'السطر الثاني: المستقيم الذي يصل آخر علامتين يقطع $(BC)$ خارج $[BC]$.';
    const r = fracValue(v.rn, v.rd);
    if (r == null || !equal(r, NUMBERS.mission.StoWhole)) {
      if (r != null && equal(r, over(String(MI.S.p), String(MI.S.q))))
        return `السطر الثالث: $${fr(MI.S.p, MI.S.q)}$ نسبة جزأين.`;
      return `السطر الثالث: $[BC]$ كلّه $${MI.S.p} + ${MI.S.q}$ جزءًا.`;
    }
    const bs = fracValue(v.bn, v.bd);
    const coef = MN.BS.split('√')[0];
    if (bs == null || !equal(bs, coef)) {
      if (bs != null && equal(bs, NUMBERS.mission.StoWhole))
        return `السطر الرابع: $BC = ${lenTex(MN.BC)}$ لا $\\sqrt{85}$.`;
      return `السطر الرابع: $BS = ${fr(MI.S.p, MI.S.p + MI.S.q)} \\times ${lenTex(MN.BC)}$.`;
    }
    const w = builtOf(v.wp, v.wq, v.ws);
    if (!w) return 'السطر الخامس: عدد العلامات على كلّ موازٍ، ثمّ جهتهما.';
    if (w.sides !== 'same') return 'السطر الخامس: هذه نقطة بين $B$ و $C$.';
    if (w.p !== MI.W.p || w.q !== MI.W.q) {
      if (w.p === MI.W.q && w.q === MI.W.p) return 'السطر الخامس: بهذه العلامات تنقلب $\\dfrac{WB}{WC}$.';
      return `السطر الخامس: بهذه العلامات $\\dfrac{WB}{WC} = ${fr(w.p, w.q)}$.`;
    }
    if (v.wat !== 'afterC') {
      if (v.wat === 'beforeB') return 'السطر السادس: $WB > WC$.';
      return 'السطر السادس: السجلّ يضع $W$ خارج $[BC]$.';
    }
    return 'ok';
  },
  /** The card's figure redrawn true to scale from his lines 2 and 5, right or wrong (D16). */
  verdict: (v) => missionVerdict(v),
  /** …and under it, what the rope reads on (AC) for each point he built. */
  verdictReads: (v) => missionReads(v),
};

export const STORY = {
  /** The three docks this story plays: the field, the river, the plateau (design §2). */
  stages: ['field', 'river', 'plateau'],
  /** The felucca's legs by dock: from the field after 🪢, from the river after ⚖️ (`run.js`). */
  legs: LEGS,
  ground: GROUND,
  text: TEXT,
  mission: MISSION,
  recall,
  /** On arriving at a stage: one sentence of the robot (a fact of the place). Run twice, it says it twice — nothing more. */
  onArrive(game, id) {
    if (ARRIVE[id]) game.say(ARRIVE[id], 6);
  },
  /** After the second judged try of the lot, the world frees the step (`until: { tries: 2 }`): the robot says why. */
  onMiss(game, stepId, n) {
    if (stepId === 'lot' && n >= 2) game.say(SAY.freed, 7);
  },
  /** The forges read their own experiments (design §10.1, part 5): a ground stage gives the mirror no case of its own. */
  evidence: () => [],
  afterKey: {
    [K1]: (game) => {
      game.buildOn('field', { id: 'stones', marks: STONES });
      game.say(SAY.key1, 7);
    },
    [K2]: (game) => game.say(SAY.key2, 7),
    [K3]: (game) => game.say(SAY.key3, 6),
  },
};
