/**
 * THE THREE FORGES of lesson `inshaat-talis` « إنشاءات هندسية وتطبيقات خاصية طالس » — one per key, each a CONSTRUCTION
 * the student makes in the experiment `construct` (frame: kit/forge.js; screen: kit/RuleForge.jsx; a case of this
 * world is a row of `nilePyramids/construct.js`, drawn by `constructParts.jsx` through forgeParts.jsx). No rule is told:
 * every false rule the tiles can write is refuted in front of him by a computed construction, and the rule gets its
 * name only on its tablet (`tablets.js`). Design: docs/reports/UNIT9_L3_INSHAAT_TALIS_DESIGN.md v3 §4 (« As built »).
 *
 * A CASE is `{ kind: 'construct', mode, of, …the row, held, head, tag }`. Every key reads its case the same way: a rule
 * says « yes » of a construction exactly when the construction is what its tiles describe, and `held` is what the
 * world measured — the n parts equal and filling [AB] (nothing beyond B), the stone on the record's place, the plan in
 * the garden's shape.
 *
 *   🪢 taqsim-qita   « تنقسم [AB] إلى n قطع متساوية عندما [المستقيمات] ، مع [الخطوات] » — 4 × 4 = 16 rules. His R1
 *                    (the right construction, his or the mirror's) refutes every rule with a2, a3, b2, b3 or b4; the
 *                    apprentice's sand (R3: 3, 3, 3, 4) refutes (a4, b1). Attacks: [EF] = 29 into 6 with the parallels
 *                    (« yes »), then with the perpendiculars to (EF) (« no »: 3,2 five times and 13). b2 — the
 *                    perpendiculars, the marks « dropped » onto (AB) — is the mistake students make (gate B 2 of
 *                    unit 9): the experiment builds it (the set-square's right angle on (AB): 4, 4, 4, 4, 4, 4, 23)
 *                    and the mirror's second attack builds it again, so it is MET whichever way he went.
 *   ⚖️ nuqtat-nisba  « لنقطة M من (AB) حيث MA/MB = p/q، على موازيين يشملان A و B: [الجهتان] ، و [العلامات] » —
 *                    4 × 4 = 16 rules. R1 refutes c1-s2, c1-s4, c2-*, c4-*, c3-s2, c3-s4; R3 (the same side) c1-s3; the
 *                    apprentice's two openings (R2) c3-s1, c3-s3. « The side of the smaller term » is MET, not forged:
 *                    no tile carries it (design N1). Attacks on [CD] = 39: K (6/7) built right, then L (5/9) built
 *                    with opposite sides.
 *   📏 insha-tul     « نصل E بـ [C · D] ، والموازي يمرّ بالأخرى، و x هو [OF · EF · DF · OD] » — 2 × 4 = 8 rules: a rule
 *                    is a recipe; it says « the garden's shape » of a plan built by that recipe. R1 and again R3 refute
 *                    every wrong recipe. Attacks: 8, 5, 9 built by the recipe (5,625, « yes »), then 10, 13, 14 joined
 *                    at D (140/13, « no »).
 * Each last step is written ONE LINE AT A TIME (kit/RuleForge.jsx › UseLines `step`): five lines, each one thought,
 * with the design's distractors answered by a fact of their own. `forges.test.js` writes every rule the tiles allow,
 * proves exactly one holds over every construction the lesson can show, and refutes every other by a computed case.
 *
 * The keys, as LITERALS (the status script finds each id quoted here): 'taqsim-qita', 'nuqtat-nisba', 'insha-tul' —
 * the ids of `math.js` (K1…K3) and `journey.js › KEYS` (forges.test.js checks).
 */
import { slot } from '../../../../../../common/gameworld/kit/forge';
import {
  attacksOf,
  choiceBox,
  decimalBox,
  firstWrong,
  fractionBox,
  givenFraction,
  judge,
  line,
  noPredictions,
} from '../../../../../../common/gameworld/kit/authoring/forgeBlocks';
import { counted } from '../../../../../../common/gameworld/kit/authoring/numbers';
import { THALES_TEXT } from '../../../../../../common/gameworld/nilePyramids/ruleForge';
import { divideMeasure } from '../../../../../../common/gameworld/nilePyramids/constructDivide';
import { ratioMeasure, recordX } from '../../../../../../common/gameworld/nilePyramids/constructRatio';
import { fourthMeasure, recordOf } from '../../../../../../common/gameworld/nilePyramids/constructFourth';
import { DIVIDE_INQUIRY, FOURTH_INQUIRY, RATIO_INQUIRY } from './inquiries';
import {
  GIVENS,
  K1,
  K2,
  K3,
  NUMBERS,
  approx,
  compare,
  equal,
  lenCompare,
  lenTex,
  lenWrite,
  ltr,
  over,
  typedNumber,
  typedWhole,
  fracValue,
} from './math';

// ───────────────────────── what every forge shares ─────────────────────────

/** A Latin run inside a PLAIN sentence (the bidi algorithm never scrambles it — defects B7). */
const L = (t) => ltr(t);
const frac = (a, b) => `\\dfrac{${a}}{${b}}`;
/** A ratio of the kind (« 5/6 », « 4 ») over a bar at text size, for a short tag. */
const tfrac = (x) => {
  const [n, d] = String(x).split('/');
  return d == null ? n : `\\tfrac{${n}}{${d}}`;
};
const PARTS = ['قطعة واحدة', 'قطعتان', 'قطع', 'قطعة'];
const STEPS_N = ['خطوة واحدة', 'خطوتان', 'خطوات', 'خطوة'];
const MARKS_N = ['علامة واحدة', 'علامتان', 'علامات', 'علامة'];
const holds = (yes) => (yes ? 'تصدق هنا' : 'لا تصدق هنا');
const SURVIVED = 'صمدت قاعدتك: العالم فعل ما قالته.';

/** The identity of a case: its mode, its round (or the mirror's name for it) and what was built. */
export function caseId(c) {
  const line1 = (x) => `${x.count}x${x.unit}${x.side}`;
  const what =
    c.mode === 'divide'
      ? `${c.steps.join('.')}-${c.join}-${c.square}`
      : c.guess
        ? `k${c.knot}`
        : c.mode === 'ratio'
          ? `${line1(c.a)}-${line1(c.b)}`
          : `${c.join}-${c.read}`;
  return `construct|${c.mode}|${c.id ?? c.round}|${what}`;
}

/** His evidence: the cases of THIS key, one per construction — his own first, then the mirror's (marked 🪞). */
const evidenceOf = (key) => (rows) => {
  const own = rows.filter((r) => r.kind === 'construct' && r.of === key);
  const uniq = own.filter((c, i) => own.findIndex((x) => caseId(x) === caseId(c)) === i);
  return [...uniq.filter((c) => !c.mirror), ...uniq.filter((c) => c.mirror)];
};

/** Two cases built in the mirror, the world's « yes » on one and « no » on the other — never a choice of rules. */
const nudgeOf = (pairs) => (k) => ({ kind: 'experiment', cases: pairs[Math.min(3, Math.max(1, k)) - 1] });

// ═════════════════════════ 1. 🪢 taqsim-qita — n equal parts of a segment, without measuring ═════════════════════════

const allSame = (xs) => xs.every((x) => x === xs[0]);
const STEP_TILES = [
  {
    id: 'a1',
    label: `${L('n')} خطوات متساوية على نصف مستقيم، بأيّ فتحة`,
    test: (c) => c.steps.length === c.n && allSame(c.steps),
  },
  {
    id: 'a2',
    label: `${L('n')} خطوات فتحتها طول قطعة من ${L('[AB]')}`,
    test: (c) => c.steps.length === c.n && c.steps.every((s) => equal(String(s), over(c.seg.len, String(c.n)))),
  },
  { id: 'a3', label: `${L('n − 1')} خطوة متساوية`, test: (c) => c.steps.length === c.n - 1 && allSame(c.steps) },
  { id: 'a4', label: `${L('n')} خطوات، متساوية أو لا`, test: (c) => c.steps.length === c.n },
];
const LINE_TILES = [
  {
    id: 'b1',
    label: `نصل آخر علامة بـ ${L('B')}، ونرسم من غيرها موازيات له`,
    test: (c) => c.join === c.steps.length && c.square === 'join',
  },
  {
    id: 'b2',
    // the set-square's right angle on (AB): the perpendiculars through the marks — the real mistake (gate B 2 of unit
    // 9, 2026-11-29; for one batch it had become « parallels to (AB) », which nobody believes)
    label: `نصل آخر علامة بـ ${L('B')}، ونرسم من غيرها عموديات على ${L('(AB)')}`,
    test: (c) => c.join === c.steps.length && c.square === 'perp',
  },
  // every mark joined to B: no construction of the experiment is that — the rule never sees its parts equal
  { id: 'b3', label: `نصل كلّ علامة بـ ${L('B')}`, test: () => false },
  {
    id: 'b4',
    label: `نصل العلامة قبل الأخيرة بـ ${L('B')}، ونرسم موازيات له`,
    test: (c) => c.join === c.steps.length - 1 && c.square === 'join',
  },
];

const J1 = judge({
  slots: [
    { id: 'lines', label: 'المستقيمات:', options: LINE_TILES },
    { id: 'steps', label: 'الخطوات:', options: STEP_TILES },
  ],
  right: { lines: 'b1', steps: 'a1' },
  says: (rule, c, tile) => tile.lines[rule.lines].test(c) && tile.steps[rule.steps].test(c),
});

const eqWord = (yes) => (yes ? 'متساوية' : 'غير متساوية');
/** What the world measured on a fan, in plain words: « 7 قطع متساوية », « 6 قطع متساوية ونقطة بعد B ». */
function partsWords(c) {
  const two = c.count === 2;
  const word = two ? (c.equal ? 'متساويتان' : 'غير متساويتين') : eqWord(c.equal);
  return `${counted(c.count, PARTS)} ${word}${c.beyond.length ? ` ونقطة بعد ${L(c.seg.B)}` : ''}`;
}
/** The steps of a fan (MathText): « 7 خطوات فتحتها $5$ », « 4 خطوات غير متساوية ». */
const stepsWords = (c) =>
  `${counted(c.steps.length, STEPS_N)} ${allSame(c.steps) ? `فتحتها $${c.steps[0]}$` : 'غير متساوية'}`;
/** How the set-square was laid (MathText): its edge on (P_jB), or its right angle on (AB). */
const squareWords = (c) =>
  c.square === 'join'
    ? `حافّة الكوس على $(P_{${c.join}}${c.seg.B})$`
    : `زاوية الكوس القائمة على $(${c.seg.A}${c.seg.B})$`;
/** The joined mark and the set-square (MathText). */
const linesWords = (c) => `$P_{${c.join}}$ موصولة بـ $${c.seg.B}$ و${squareWords(c)}`;
const DIVIDE_HEAD = { given: 'رمل المتدرّب', keep: 'فتحة أخرى' };
function divideHead(c) {
  if (c.world && DIVIDE_HEAD[c.world]) return DIVIDE_HEAD[c.world];
  return c.id === 'R1' ? 'حدّ الحقل' : `$[${c.seg.A}${c.seg.B}]$`;
}
function divideTag(c) {
  if (c.held) return 'متساوية';
  if (!c.equal) return 'غير متساوية';
  return c.beyond.length ? `نقطة بعد $${c.seg.B}$` : counted(c.count, PARTS);
}
/**
 * A fan as a case of 🪢 (a row of the mode `divide`): `held` = the n parts the world measured are equal AND fill [AB]
 * — a mark laid past the joined one throws a point beyond B, and that is not « [AB] into n parts » (the kind's own
 * `held` counts the parts only).
 */
export function divideCase(row) {
  const c = { ...row, kind: 'construct', of: K1 };
  c.held = row.count === row.n && row.equal && row.beyond.length === 0;
  // how the set-square lay: two cards of one segment are told apart by it (gate B 2, « حدّ الحقل » twice)
  return { ...c, head: divideHead(c), act: squareWords(c), tag: divideTag(c) };
}
/** A fan the mirror builds: segment, n, the steps (whole knots), the joined mark, the set-square. */
export const fan = (id, seg, n, steps, join, square) =>
  divideCase({
    round: null,
    id,
    mode: 'divide',
    seg,
    n,
    ray: 'up',
    steps: [...steps],
    join,
    square,
    ...divideMeasure(seg.len, steps, join, square),
    world: null,
  });

const DV = GIVENS.divide;
const EF = { A: 'E', B: 'F', len: DV.attack.L };
const six = (o) => Array(DV.attack.n).fill(o);
const OPENING = Number(DV.attack.opening);
/** The right rule's attacks (design §4.1): [EF] = 29 into 6, opening 4 — the parallels, then the perpendiculars to
 *  (EF) (b2's construction, met here whatever he built in the experiment). */
export const F1_HARD = [
  fan('EF', EF, DV.attack.n, six(OPENING), 6, 'join'),
  fan('EF', EF, DV.attack.n, six(OPENING), 6, 'perp'),
];
/** The constructions the mirror may build on [EF] to break a false rule. */
const F1_POOL = (() => {
  const out = [];
  for (const o of [3, 4, 5])
    for (const k of [DV.attack.n - 1, DV.attack.n, DV.attack.n + 1])
      for (const j of [k, k - 1])
        for (const sq of ['join', 'perp']) out.push(fan('EF', EF, DV.attack.n, Array(k).fill(o), j, sq));
  out.push(fan('EF', EF, DV.attack.n, [...six(OPENING).slice(1), OPENING + 1], 6, 'join'));
  return out;
})();
const F1_NUDGES = [
  [fan('N1', EF, 6, six(5), 6, 'join'), fan('N1', EF, 6, six(5), 6, 'perp')],
  [fan('N2', EF, 6, six(3), 6, 'join'), fan('N2', EF, 6, six(3), 5, 'join')],
  [fan('N3', EF, 6, six(5), 6, 'join'), fan('N3', EF, 6, [3, 3, 3, 3, 3, 4], 6, 'join')],
];

/** 🪢's last step (design §4.1): [GH] = 51 into 6, M₁ … M₅ from G; GM₅ = 42,5. */
export const USE1 = {
  seg: { A: 'G', B: 'H', len: DV.use.L },
  n: DV.use.n,
  k: DV.use.k,
  first: NUMBERS.taqsim.use.first,
  kth: NUMBERS.taqsim.use.kth,
};
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const sub = (t, k) => `${t}${String(k).replace(/\d/g, (d) => SUB[d])}`;
/** The facts of 🪢's last step (plain): each points at the construction, none writes the number asked (design N13). */
const USE1_TEXT = (() => {
  const { A: G, B: H } = USE1.seg;
  const [last, before, first] = [sub('P', USE1.n), sub('P', USE1.n - 1), sub('P', 1)];
  const gm = `${G}${sub('M', USE1.k)}`;
  return {
    count: `عدد قطع نصف المستقيم هو عدد قطع ${L(`[${G}${H}]`)}.`,
    joinBefore: `انظر: بـ ${L(before)} يقع الموازي من ${L(last)} بعد ${L(H)}.`,
    joinFirst: `بـ ${L(first)} تقع الموازيات من العلامات الأخرى كلّها بعد ${L(H)}.`,
    parJoined: `العلامة الموصولة بـ ${L(H)} لا يمرّ بها موازٍ.`,
    par: `موازٍ واحد من كلّ علامة لم توصل بـ ${L(H)}.`,
    ratio: `عدّ القطع: ${L(`${G}${H}`)} كلّها، و ${L(gm)} من ${L(G)} إلى ${L(sub('M', USE1.k))}.`,
    gmFirst: `هذه ${L(`${G}${sub('M', 1)}`)}.`,
    gm: `${L(gm)}: القطع من ${L(G)} إلى ${L(sub('M', USE1.k))}، كلّ واحدة منها جزء من ${L(`${G}${H}`)}.`,
  };
})();

const forge1 = {
  key: K1,
  ...J1,
  chip: (s, o) => (s.id === 'steps' ? `بعد أن نعقد ${o.label}` : o.label),
  ruleText: (rule) =>
    `تنقسم ${L('[AB]')} إلى ${L('n')} قطع متساوية عندما ${J1.tile.lines[rule.lines].label}، بعد أن نعقد ${J1.tile.steps[rule.steps].label}.`,
  explain(rule, c) {
    const st = J1.tile.steps[rule.steps];
    const ln = J1.tile.lines[rule.lines];
    const whyA2 =
      rule.steps === 'a2' && c.steps.length === c.n && allSame(c.steps) && !st.test(c)
        ? `، لأنّ فتحتك $${c.steps[0]}$ وليست طول قطعة`
        : '';
    return `على هذا البناء: ${stepsWords(c)}، و ${linesWords(c)}. بطاقة الخطوات ${holds(st.test(c))}، وبطاقة المستقيمات ${holds(ln.test(c))}؛ فقاعدتك تقول: ${eqWord(J1.says(rule, c))}${whyA2}.`;
  },
  caseId,
  evidence: evidenceOf(K1),
  inquiry: DIVIDE_INQUIRY,
  /** Every try of the experiment (his, the world's rounds, the mirror's 🪞) becomes a line of his evidence. */
  fromInquiry: (result) => ({ rows: evidenceOf(K1)(result.rows.map(divideCase)) }),
  predictCases: noPredictions,
  attacks: (rule, rows) => attacksOf({ ...J1, caseId, pool: () => F1_POOL, hard: F1_HARD })(rule, rows),
  nudge: nudgeOf(F1_NUDGES),
  use: {
    make: () => USE1,
    lines: (c) => {
      const { A, B } = c.seg;
      const last = sub('P', c.n);
      return [
        line(['على نصف المستقيم المساعد نعيّن', slot('count', 'عدد القطع', 1), 'قطع متساوية'], 'rtl'),
        line(
          [
            `نصل بـ ${L(B)} العلامة`,
            choiceBox(
              'join',
              'العلامة',
              [last, sub('P', c.n - 1), sub('P', 1)].map((t) => ({ id: t, text: t })),
              { dir: 'ltr' },
            ),
          ],
          'rtl',
        ),
        line(['ونرسم', slot('par', 'عدد الموازيات', 1), 'موازيات'], 'rtl'),
        line([{ frac: { n: `${A}${sub('M', c.k)}`, d: `${A}${B}` } }, '=', fractionBox('fn', 'fd', { w: 2 })]),
        line([`${A}${sub('M', c.k)} =`, decimalBox('gm', `${A}${sub('M', c.k)}`, 4), 'م']),
      ];
    },
    check(c, v) {
      const n = typedWhole(v.count);
      const par = typedWhole(v.par);
      const r = fracValue(v.fn, v.fd);
      const gm = typedNumber(v.gm);
      return firstWrong([
        ['count', n === c.n],
        [v.join === sub('P', c.n - 1) ? 'joinBefore' : 'joinFirst', v.join === sub('P', c.n)],
        [par === c.n ? 'parJoined' : 'par', par === c.n - 1],
        ['ratio', r != null && equal(r, over(String(c.k), String(c.n)))],
        [gm != null && equal(gm, c.first) ? 'gmFirst' : 'gm', gm != null && equal(gm, c.kth)],
      ]);
    },
  },
  text: {
    ...THALES_TEXT,
    title: 'لوح الحدود',
    log: 'ما بنيتَه على الحدّ',
    frame: `تنقسم ${L('[AB]')} إلى ${L('n')} قطع متساوية عندما:`,
    buildLead:
      'اختر بطاقة من كلّ عمود. المرآة تقرأ قاعدتك على كلّ بناء بنيتَه، وعلى بناء المتدرّب، ثمّ تقارن بما قاسه العالم.',
    testing: 'المرآة تمرّ على بناءاتك واحدًا واحدًا…',
    agreed: 'قاعدتك توافق كلّ ما بنيتَه. الآن المرآة تتحدّاها على قطعة لم ترها.',
    yes: 'متساوية',
    no: 'غير متساوية',
    says: (yes) => `قاعدتك: ${eqWord(yes)}`,
    refuted: (m) =>
      `قاعدتك تقول: ${eqWord(m.says)} — لكنّ العالم قاس على ${L(`[${m.seg.A}${m.seg.B}]`)} ${partsWords(m)}.`,
    attack: (c) =>
      `المرآة تبني على $[${c.seg.A}${c.seg.B}]$: ${stepsWords(c)}، و ${linesWords(c)}. هل تنقسم $[${c.seg.A}${c.seg.B}]$ إلى ${counted(c.n, PARTS)} متساوية؟ ماذا تقول قاعدتك؟`,
    survived: SURVIVED,
    broken: (yes) => `قاعدتك انكسرت هنا: قالت « ${eqWord(yes)} »، والقطع ${eqWord(!yes)}.`,
    wordsHint: 'مثال: تنقسم القطعة إلى قطع متساوية عندما…',
    experiment: 'انظر جيّدًا: بناءان تبنيهما المرآة على قطعة واحدة. في أيّهما تتساوى القطع؟',
    tryKey: (c) =>
      `$[${c.seg.A}${c.seg.B}]$ طولها $${c.seg.len}$ م: قسّمها إلى ${counted(c.n, ['قطعة واحدة', 'قطعتين', 'قطع', 'قطعة'])} متساوية دون قياس، $M_1 … M_${c.n - 1}$ ابتداءً من $${c.seg.A}$.`,
    use: USE1_TEXT,
    useOk: 'قطع متساوية دون قياس، ونقطة على كسر من الطول: مفتاحك يعمل!',
  },
};

// ═════════════════════════ 2. ⚖️ nuqtat-nisba — a point given by a ratio, on two parallel lines ═════════════════════════

const opposite = (c) => c.a.side !== c.b.side;
const sameUnit = (c) => c.a.unit === c.b.unit;
const MARK_TILES = [
  {
    id: 'c1',
    label: `${L('p')} من ${L('A')} و ${L('q')} من ${L('B')}، بفتحة واحدة`,
    test: (c) => c.a.count === c.p && c.b.count === c.q && sameUnit(c),
  },
  {
    id: 'c2',
    label: `${L('q')} علامة من ${L('A')} و ${L('p')} علامة من ${L('B')}`,
    test: (c) => c.a.count === c.q && c.b.count === c.p && sameUnit(c),
  },
  {
    id: 'c3',
    label: `${L('p')} من ${L('A')} و ${L('q')} من ${L('B')}، ولو اختلفت الفتحتان`,
    test: (c) => c.a.count === c.p && c.b.count === c.q,
  },
  {
    id: 'c4',
    label: `${L('p')} من ${L('A')} و ${L('p + q')} من ${L('B')}`,
    test: (c) => c.a.count === c.p && c.b.count === c.p + c.q && sameUnit(c),
  },
];
const SIDE_TILES = [
  {
    id: 's1',
    label: `في جهتين مختلفتين لنقطة داخل ${L('[AB]')}، وفي الجهة نفسها لنقطة خارجها`,
    test: (c) => opposite(c) === (c.where === 'in'),
  },
  {
    id: 's2',
    label: `في الجهة نفسها لنقطة داخل ${L('[AB]')}، وفي جهتين مختلفتين لنقطة خارجها`,
    test: (c) => opposite(c) === (c.where === 'out'),
  },
  { id: 's3', label: 'في جهتين مختلفتين دائمًا', test: (c) => opposite(c) },
  { id: 's4', label: 'في الجهة نفسها دائمًا', test: (c) => !opposite(c) },
];

const J2 = judge({
  slots: [
    { id: 'sides', label: 'العلامات على الموازيين:', options: SIDE_TILES },
    { id: 'marks', label: 'وعددها:', options: MARK_TILES },
  ],
  right: { sides: 's1', marks: 'c1' },
  says: (rule, c, tile) => tile.sides[rule.sides].test(c) && tile.marks[rule.marks].test(c),
});

const recWord = (yes) => (yes ? 'على مكان السجلّ' : 'ليس مكان السجلّ');
/** Where the point fell, in plain words. */
function whereWords(c) {
  const { A, B } = c.seg;
  if (c.meet === 'in') return `بين ${L(A)} و ${L(B)}`;
  if (c.meet === 'beyondB') return `بعد ${L(B)}`;
  return `قبل ${L(A)}`;
}
/** The marks on one parallel (MathText): « 5 علامات من $A$ فوق، بفتحة $3$ ». */
const marksWords = (x, P) =>
  `${counted(x.count, MARKS_N)} من $${P}$ ${x.side === 'up' ? 'فوق' : 'تحت'} بفتحة $${x.unit}$`;
/** The record of a case (MathText): « $\dfrac{MA}{MB} = \dfrac{5}{4}$ و $M$ بين $A$ و $B$ ». */
function recordWords(c, small = false) {
  const { A, B } = c.seg;
  const nm = c.name;
  const f = small ? (a, b) => `\\tfrac{${a}}{${b}}` : frac;
  const place = c.where === 'in' ? `بين $${A}$ و $${B}$` : `خارج $[${A}${B}]$`;
  return `$${f(`${nm}${A}`, `${nm}${B}`)} = ${f(c.p, c.q)}$ و $${nm}$ ${place}`;
}
/** The marks of both parallels in one phrase (MathText): « 6 علامات من $C$ فوق و 7 من $D$ تحت، بفتحة $3$ ». */
function marksPair(c) {
  const { A, B } = c.seg;
  const side = (x) => (x.side === 'up' ? 'فوق' : 'تحت');
  if (c.a.unit !== c.b.unit) return `${marksWords(c.a, A)}، و ${marksWords(c.b, B)}`;
  return `${counted(c.a.count, MARKS_N)} من $${A}$ ${side(c.a)} و ${c.b.count} من $${B}$ ${side(c.b)}، بفتحة $${c.a.unit}$`;
}
const ratioTag = (c) =>
  c.ratio == null ? 'لا يقطع' : `$\\tfrac{${c.name}${c.seg.A}}{${c.name}${c.seg.B}} = ${tfrac(c.ratio)}$`;
/** Where (EF) put the point of a case (MathText): « $M$ بين $A$ و $B$ », « $N$ بعد $B$ », « $J$ قبل $A$ ». */
function pointWhere(c) {
  const { A, B } = c.seg;
  if (c.ratio == null) return `$(EF)$ لا يقطع $(${A}${B})$`;
  const place = c.meet === 'in' ? `بين $${A}$ و $${B}$` : c.meet === 'beyondB' ? `بعد $${B}$` : `قبل $${A}$`;
  return `$${c.name}$ ${place}`;
}
/** A construction of the mode `ratio` as a case of ⚖️: `held` = the point is the record's. */
export function ratioCase(row) {
  const c = { ...row, kind: 'construct', of: K2 };
  return {
    ...c,
    // where the point fell: two cases of one record are told apart by it (gate N3)
    head: c.world === 'given' ? 'بناء المتدرّب' : pointWhere(c),
    tag: ratioTag(c),
  };
}
/** A construction the mirror builds: the record, then the marks [count, unit, side] on A's line and on B's. */
export function parallels(id, seg, name, rec, [ac, au, as], [bc, bu, bs]) {
  const a = { count: ac, unit: au, side: as };
  const b = { count: bc, unit: bu, side: bs };
  const m = ratioMeasure(seg.len, a, b);
  const record = recordX({ seg, p: rec.p, q: rec.q, where: rec.where });
  return ratioCase({
    round: null,
    id,
    mode: 'ratio',
    seg,
    p: rec.p,
    q: rec.q,
    where: rec.where,
    name,
    a,
    b,
    ...m,
    record,
    held: m.x != null && compare(m.x, record) === 0,
    world: null,
  });
}

const RA = GIVENS.ratio;
const RV = GIVENS.river;
const CD = { A: 'C', B: 'D', len: RA.attack.CD };
const AB46 = { A: 'A', B: 'B', len: RV.AB };
const U = Number(RV.opening);
const { K: REC_K, L: REC_L } = RA.attack;
/** The right rule's attacks (design §4.2): K (6/7) built right, then L (5/9) built with OPPOSITE sides (inside). */
export const F2_HARD = [
  parallels('K', CD, 'K', REC_K, [REC_K.p, U, 'up'], [REC_K.q, U, 'down']),
  parallels('L', CD, 'L', REC_L, [REC_L.p, U, 'up'], [REC_L.q, U, 'down']),
];
const F2_POOL = (() => {
  const out = [];
  for (const [name, rec] of [
    ['K', REC_K],
    ['L', REC_L],
  ])
    for (const [ca, cb] of [
      [rec.p, rec.q],
      [rec.q, rec.p],
      [rec.p, rec.p + rec.q],
    ])
      for (const [ua, ub] of [
        [U, U],
        [2, U],
      ])
        for (const sb of ['down', 'up'])
          if (ca <= 9 && cb <= 9) out.push(parallels(name, CD, name, rec, [ca, ua, 'up'], [cb, ub, sb]));
  return out;
})();
const F2_NUDGES = [
  [
    parallels('N1', AB46, 'M', RV.M, [RV.M.p, 2, 'up'], [RV.M.q, 2, 'down']),
    parallels('N1', AB46, 'M', RV.M, [RV.M.p, 2, 'up'], [RV.M.q, 2, 'up']),
  ],
  [
    parallels('N2', CD, 'L', REC_L, [REC_L.p, U, 'up'], [REC_L.q, U, 'up']),
    parallels('N2', CD, 'L', REC_L, [REC_L.q, U, 'up'], [REC_L.p, U, 'up']),
  ],
  [
    parallels('N3', AB46, 'N', RV.N, [RV.N.p, 2, 'up'], [RV.N.q, 2, 'up']),
    parallels('N3', AB46, 'N', RV.N, [RV.N.p, 2, 'up'], [RV.N.q, 2, 'down']),
  ],
];

/** ⚖️'s last step (design §4.2, gate C1: the segment is [RT]): K of [RT] with KR/KT = 9/7, L outside with 7/3. */
export const USE2 = {
  RT: RA.use.RT,
  K: { ...RA.use.K, ...NUMBERS.nisba.use.K },
  L: { ...RA.use.L, ...NUMBERS.nisba.use.L },
  partForWhole: NUMBERS.nisba.use.partForWhole,
};
/** Is a typed length the slip « p/q × the whole » (9/7 × 48 ≈ 61,7 — typed to one or two decimals)? */
const near = (typed, x) => typed != null && Math.abs(approx(typed) - approx(x)) < 0.06;
const WHERE_L = { afterT: 'beyondB', beforeR: 'beforeA', between: 'in' };

const forge2 = {
  key: K2,
  ...J2,
  chip: (s, o) => (s.id === 'marks' ? `و ${o.label}` : `العلامات ${o.label}`),
  ruleText: (rule) =>
    `لنقطة ${L('M')} من ${L('(AB)')} حيث $${frac('MA', 'MB')} = ${frac('p', 'q')}$: العلامات ${J2.tile.sides[rule.sides].label} و ${J2.tile.marks[rule.marks].label}.`,
  explain(rule, c) {
    const sd = J2.tile.sides[rule.sides];
    const mk = J2.tile.marks[rule.marks];
    return `السجلّ: ${recordWords(c)}. البناء: ${marksWords(c.a, c.seg.A)}، و ${marksWords(c.b, c.seg.B)}. بطاقة الجهتين ${holds(sd.test(c))}، وبطاقة العلامات ${holds(mk.test(c))}؛ فقاعدتك تقول: ${recWord(J2.says(rule, c))}.`;
  },
  caseId,
  evidence: evidenceOf(K2),
  inquiry: RATIO_INQUIRY,
  /** His constructions (the stone of R0 is the need, not a construction: it is no line of evidence). */
  fromInquiry: (result) => ({ rows: evidenceOf(K2)(result.rows.filter((r) => !r.guess).map(ratioCase)) }),
  predictCases: noPredictions,
  attacks: (rule, rows) => attacksOf({ ...J2, caseId, pool: () => F2_POOL, hard: F2_HARD })(rule, rows),
  nudge: nudgeOf(F2_NUDGES),
  use: {
    make: () => USE2,
    lines: () => {
      const sides = (name) =>
        choiceBox(name, 'الجهتان', [
          { id: 'opp', text: 'جهتين مختلفتين' },
          { id: 'same', text: 'الجهة نفسها' },
        ]);
      return [
        line(
          [
            `${L('K')}: على الموازي من ${L('R')}`,
            slot('kr', 'العلامات من R', 1),
            `علامات، وعلى الموازي من ${L('T')}`,
            slot('kt', 'العلامات من T', 1),
            'علامات، في',
            sides('ks'),
          ],
          'rtl',
        ),
        line(['RK =', decimalBox('rk', 'RK', 5), 'م']),
        line(
          [
            `${L('L')}: العلامات في`,
            choiceBox('ls', 'الجهتان', [
              { id: 'same', text: 'الجهة نفسها' },
              { id: 'opp', text: 'جهتين مختلفتين' },
            ]),
          ],
          'rtl',
        ),
        line(
          [
            `${L('L')} تقع`,
            choiceBox('lw', 'مكان L', [
              { id: 'afterT', text: `بعد ${L('T')}` },
              { id: 'beforeR', text: `قبل ${L('R')}` },
              { id: 'between', text: `بين ${L('R')} و ${L('T')}` },
            ]),
          ],
          'rtl',
        ),
        line(['RL =', decimalBox('rl', 'RL', 5), 'م']),
      ];
    },
    check(c, v) {
      const [kr, kt] = [typedWhole(v.kr), typedWhole(v.kt)];
      const rk = typedNumber(v.rk);
      const rl = typedNumber(v.rl);
      const marksOk = kr === c.K.p && kt === c.K.q;
      const swapped = kr === c.K.q && kt === c.K.p;
      const wantL = Object.keys(WHERE_L).find((k) => WHERE_L[k] === c.L.where);
      const rkMiss = rk != null && equal(rk, c.K.MB) ? 'rkPiece' : near(rk, c.partForWhole) ? 'rkWhole' : 'rk';
      return firstWrong([
        [swapped ? 'swapped' : 'marks', marksOk],
        ['kSame', v.ks === 'opp'],
        [rkMiss, rk != null && equal(rk, c.K.MA)],
        ['lOpp', v.ls === 'same'],
        [v.lw === 'beforeR' ? 'lBefore' : 'lBetween', v.lw === wantL],
        [rl != null && equal(rl, c.L.MB) ? 'rlPiece' : 'rl', rl != null && equal(rl, c.L.MA)],
      ]);
    },
  },
  text: {
    ...THALES_TEXT,
    title: 'لوح السجلّ',
    log: 'ما بنيتَه على الضفّة',
    frame: `لنقطة ${L('M')} من ${L('(AB)')} حيث $${frac('MA', 'MB')} = ${frac('p', 'q')}$، على موازيين يشملان ${L('A')} و ${L('B')}:`,
    buildLead:
      'اختر بطاقة من كلّ عمود. المرآة تقرأ قاعدتك على كلّ بناء بنيتَه، وعلى بناء المتدرّب، ثمّ تقارن بما وضعه العالم.',
    testing: 'المرآة تمرّ على بناءاتك واحدًا واحدًا…',
    agreed: 'قاعدتك توافق كلّ ما بنيتَه. الآن المرآة تتحدّاها بسجلّ لم تره.',
    yes: 'على مكان السجلّ',
    no: 'ليس مكان السجلّ',
    says: (yes) => `قاعدتك: ${recWord(yes)}`,
    refuted: (m) =>
      `قاعدتك تقول: ${recWord(m.says)} — لكنّ المستقيم الذي يصل آخر علامتين ${
        m.ratio == null ? `يوازي ${L(`(${m.seg.A}${m.seg.B})`)}` : `وضع ${L(m.name)} ${whereWords(m)}`
      }، ${m.held ? 'على مكان السجلّ' : 'في غير مكان السجلّ'}.`,
    attack: (c) => `السجلّ: ${recordWords(c, true)}. المرآة تعقد ${marksPair(c)}. هل حجرها على مكان السجلّ؟`,
    survived: SURVIVED,
    broken: (yes) =>
      `قاعدتك انكسرت هنا: قالت « ${recWord(yes)} »، والحجر ${yes ? 'في غير مكان السجلّ' : 'على مكان السجلّ'}.`,
    wordsHint: 'مثال: على الموازيين، العلامات…',
    experiment: 'انظر جيّدًا: بناءان تبنيهما المرآة لسجلّ واحد. في أيّهما يقع الحجر على مكان السجلّ؟',
    tryKey: (c) =>
      `$[RT]$ طولها $${c.RT}$ م. السجلّ: $K$ من $[RT]$ حيث $${frac('KR', 'KT')} = ${frac(c.K.p, c.K.q)}$، و $L$ من $(RT)$ خارج $[RT]$ حيث $${frac('LR', 'LT')} = ${frac(c.L.p, c.L.q)}$.`,
    use: {
      swapped: `بهذه العلامات تنقلب النسبة $${frac('KR', 'KT')}$.`,
      marks: `على كلّ موازٍ عدد العلامات هو حدّ النسبة $${frac('KR', 'KT')}$ الذي عند نقطته.`,
      kSame: `المستقيم الذي يصل آخر علامتين يقطع ${L('(RT)')} خارج ${L('[RT]')}.`,
      rkPiece: `هذه ${L('KT')}.`,
      rkWhole: `$${frac('KR', 'KT')}$ نسبة جزأين، و ${L('RK')} جزء من الكلّ ${L('RT')}.`,
      rk: `${L('RK')}: الأجزاء من ${L('R')} إلى ${L('K')}، من أجزاء ${L('RT')} المتساوية كلّها.`,
      lOpp: `هذه نقطة بين ${L('R')} و ${L('T')}.`,
      lBefore: `${L('LR > LT')}.`,
      lBetween: `السجلّ يضع ${L('L')} خارج ${L('[RT]')}.`,
      rlPiece: `هذه ${L('LT')}.`,
      rl: `${L('RL')}: من ${L('R')} إلى ${L('L')}، والنقطة ${L('L')} خارج ${L('[RT]')}.`,
    },
    useOk: 'نسبتان صارتا نقطتين، دون قياس: مفتاحك يعمل!',
  },
};

// ═════════════════════════ 3. 📏 insha-tul — a length MADE, in the bank's layout ═════════════════════════

const JOIN_TILES = [
  { id: 'C', label: L('C') },
  { id: 'D', label: L('D') },
];
const READ_TILES = ['OF', 'EF', 'DF', 'OD'].map((id) => ({ id, label: L(id) }));
const J3 = judge({
  slots: [
    { id: 'join', label: `نصل ${L('E')} بـ:`, options: JOIN_TILES },
    { id: 'read', label: `و ${L('x')} هو:`, options: READ_TILES },
  ],
  right: { join: 'C', read: 'OF' },
  says: (rule, c) => c.join === rule.join && c.read === rule.read,
});

const shapeWord = (yes) => (yes ? 'بشكل الحديقة' : 'ليس بشكلها');
/** The ropes of a case, as the mode reads them. */
const ropesOf = (c) => (c.legs ? { a: c.a, b: c.b, legs: c.legs } : { a: c.a, b: c.b, c: c.c });
/** A plan of the mode `fourth` as a case of 📏: `held` = the plan has the garden's shape (x = b·c/a). */
export function fourthCase(row) {
  const c = { ...row, kind: 'construct', of: K3 };
  return {
    ...c,
    // three formulas glued to their commas by no-break spaces: a line never starts with « · » (the walk, 2026-11-29)
    head: c.world === 'given' ? 'بناء المتدرّب' : `$a = ${c.a}$\u00a0، $b = ${c.b}$\u00a0، $c = ${lenTex(c.c)}$`,
    // what he did, which tells two plans on the same ropes apart (gate N3)
    act: `$E$ بـ $${c.join}$ ، $x = ${c.read}$`,
    tag: c.held ? 'بشكل الحديقة' : 'ليس بشكلها',
  };
}
/** A plan the mirror builds: the ropes, E joined to C or D, the segment read as x. */
export function plan(id, ropes, join, read) {
  const m = fourthMeasure(ropes, join);
  const x = lenWrite(m[read]);
  return fourthCase({
    round: null,
    id,
    mode: 'fourth',
    a: String(ropes.a),
    b: String(ropes.b),
    c: m.c,
    legs: ropes.legs ?? null,
    join,
    read,
    OF: m.OF,
    EF: m.EF,
    DF: m.DF,
    OD: m.OD,
    x,
    held: lenCompare(x, recordOf(ropes)) === 0,
    world: null,
  });
}

const FO = GIVENS.fourth;
const [ROPES_A1, ROPES_A2] = FO.attacks;
/** The right rule's attacks (design §4.3): 8, 5, 9 by the recipe (5,625) — then 10, 13, 14 joined at D (140/13). */
export const F3_HARD = [plan('A1', ROPES_A1, 'C', 'OF'), plan('A2', ROPES_A2, 'D', 'OF')];
const F3_POOL = [
  ['A1', ROPES_A1],
  ['A2', ROPES_A2],
].flatMap(([id, ropes]) => ['C', 'D'].flatMap((j) => READ_TILES.map((r) => plan(id, ropes, j, r.id))));
const R4_ROPES = { a: FO.R4.a, b: FO.R4.b, legs: FO.R4.legs };
const F3_NUDGES = [
  [plan('N1', FO.R3, 'C', 'OF'), plan('N1', FO.R3, 'C', 'EF')],
  [plan('N2', FO.R1, 'C', 'OF'), plan('N2', FO.R1, 'C', 'OD')],
  [plan('N3', R4_ROPES, 'C', 'OF'), plan('N3', R4_ROPES, 'D', 'OF')],
];

/** 📏's last step (design §4.3, gate C9): a = 8, b = 11, c = 10 → x = 13,75; legs 6 and 15 → h = 3√29, 4/7 h. */
export const USE3 = { ...FO.use, ...NUMBERS.tul.use };
/** h = q√r: its coefficient and its root (3 and 29). */
export function rootParts(x) {
  const t = String(x);
  const [q, r] = t.includes('√') ? t.split('√') : [t, '1'];
  return { q: q === '' ? '1' : q, r };
}
/** The facts of 📏's last step (plain), their numbers computed from the case (design §4.3). */
const USE3_TEXT = (() => {
  const [l1, l2] = USE3.legs;
  const { q, r } = rootParts(USE3.hyp);
  const sq = `${Number(q) * Number(q)}`;
  return {
    joinD: `انظر: $${frac('OC', 'OD')}$ و $${frac('OE', 'OF')}$ في ترتيبين مختلفين.`,
    x: `${L('OF')}: $${frac('OC', 'OD')} = ${frac('OE', 'OF')}$، ثمّ الجداء المتصالب.`,
    h2Square: `${L(`(${l1} + ${l2})²`)} ليس مجموع المربّعين.`,
    h2Sum: 'هذا مجموع الضلعين، لا مجموع مربّعيهما.',
    h2: `${L('h²')}: مربّع الضلع الأوّل زائد مربّع الضلع الثاني.`,
    hcSquare: `${L(`${USE3.hyp2} = ${sq} × ${r}`)}.`,
    hc: `${L(`h = √${USE3.hyp2}`)}: اكتب ${L(USE3.hyp2)} جداء مربّع تامّ في ${L(r)}.`,
    partRoot: `${L(`h = ${USE3.hyp}`)} لا ${L(`√${r}`)}.`,
    part: `اضرب العدد أمام ${L(`√${r}`)} في ${L('h')} بالكسر المعطى.`,
  };
})();

const forge3 = {
  key: K3,
  ...J3,
  chip: (s, o) => (s.id === 'join' ? `نصل ${L('E')} بـ ${o.label}` : `${L('x')} = ${o.label}`),
  ruleText: (rule) =>
    `نصل ${L('E')} بـ ${L(rule.join)}، والموازي يمرّ بالأخرى، و ${L('x')} هو ${L(rule.read)} — حيث ${L('OC = a')} و ${L('OD = b')} و ${L('OE = c')}.`,
  explain(rule, c) {
    const his = fourthMeasure(ropesOf(c), rule.join)[rule.read];
    const mine = J3.says(rule, c);
    return `قاعدتك: نصل $E$ بـ $${rule.join}$ و $x = ${rule.read}$، وهنا $${rule.read} = ${lenTex(his)}$. هذا البناء: $E$ موصولة بـ $${c.join}$ و $x = ${c.read}$ — ${mine ? 'هو بناء قاعدتك' : 'ليس بناء قاعدتك'}، فقاعدتك تقول: ${shapeWord(mine)}.`;
  },
  caseId,
  evidence: evidenceOf(K3),
  inquiry: FOURTH_INQUIRY,
  /** His plans (the garden's knot of R0 is the need, not a construction: it is no line of evidence). */
  fromInquiry: (result) => ({ rows: evidenceOf(K3)(result.rows.filter((r) => !r.guess).map(fourthCase)) }),
  predictCases: noPredictions,
  attacks: (rule, rows) => attacksOf({ ...J3, caseId, pool: () => F3_POOL, hard: F3_HARD })(rule, rows),
  nudge: nudgeOf(F3_NUDGES),
  use: {
    make: () => USE3,
    lines: (c) => {
      const [l1, l2] = c.legs;
      const { r } = rootParts(c.hyp);
      const [kn, kd] = c.k.split('/');
      return [
        line(
          [
            `نصل ${L('E')} بـ`,
            choiceBox(
              'join',
              'النقطة',
              [
                { id: 'C', text: 'C' },
                { id: 'D', text: 'D' },
              ],
              { dir: 'ltr' },
            ),
            'ونرسم الموازي من النقطة الأخرى',
          ],
          'rtl',
        ),
        line(['x = OF =', decimalBox('x', 'x', 5)]),
        line([`h² = ${l1}² + ${l2}² =`, slot('h2', 'h²', 3)]),
        line(['h =', slot('hc', 'العدد أمام الجذر', 2), `√${r}`]),
        line([givenFraction(kn, kd), 'h =', fractionBox('pn', 'pd', { w: 2 }), `√${r}`]),
      ];
    },
    check(c, v) {
      const x = typedNumber(v.x);
      const h2 = typedWhole(v.h2);
      const hc = typedWhole(v.hc);
      const part = fracValue(v.pn, v.pd);
      const [l1, l2] = c.legs.map(Number);
      const { q } = rootParts(c.hyp);
      const { q: pq } = rootParts(c.part);
      return firstWrong([
        ['joinD', v.join === 'C'],
        [near(x, c.inverted) ? 'joinD' : 'x', x != null && equal(x, c.x)],
        [h2 === (l1 + l2) ** 2 ? 'h2Square' : h2 === l1 + l2 ? 'h2Sum' : 'h2', h2 != null && equal(String(h2), c.hyp2)],
        [hc === Number(q) ** 2 ? 'hcSquare' : 'hc', hc != null && equal(String(hc), q)],
        [part != null && equal(part, c.k) ? 'partRoot' : 'part', part != null && equal(part, pq)],
      ]);
    },
  },
  text: {
    ...THALES_TEXT,
    title: 'لوح المخطّطات',
    log: 'مخطّطاتك',
    // through MathText, a word between every two formulas (gate N7: « على [Ox) OC = a » read « a[Ox) »)
    frame:
      'على $[Ox)$ النقطتان $C$ و $D$ حيث $OC = a$ و $OD = b$، وعلى $[Oy)$ النقطة $E$ حيث $OE = c$؛ والموازي يمرّ بالنقطة الأخرى:',
    buildLead:
      'اختر بطاقة من كلّ عمود. المرآة تقرأ قاعدتك على كلّ مخطّط بنيتَه، وعلى بناء المتدرّب، ثمّ تقارن بشكل الحديقة.',
    testing: 'المرآة تمرّ على مخطّطاتك واحدًا واحدًا…',
    agreed: 'قاعدتك توافق كلّ مخطّطاتك. الآن المرآة تتحدّاها بحبال لم ترها.',
    yes: 'بشكل الحديقة',
    no: 'ليس بشكلها',
    says: (yes) => `قاعدتك: ${shapeWord(yes)}`,
    refuted: (m) =>
      `قاعدتك تقول: ${shapeWord(m.says)} — لكنّ هذا البناء أعطى مخطّطًا ${m.held ? 'بشكل الحديقة' : 'ليس بشكل الحديقة'}.`,
    attack: (c) =>
      `المرآة تبني مخطّطًا: $a = ${c.a}$ و $b = ${c.b}$ و $c = ${lenTex(c.c)}$؛ تصل $E$ بـ $${c.join}$ وتأخذ $x = ${c.read}$. هل هو بشكل الحديقة؟ ماذا تقول قاعدتك؟`,
    survived: SURVIVED,
    broken: (yes) => `قاعدتك انكسرت هنا: قالت « ${shapeWord(yes)} »، والمخطّط ${yes ? 'ليس بشكلها' : 'بشكلها'}.`,
    wordsHint: 'مثال: نصل E بـ…',
    experiment: 'انظر جيّدًا: مخطّطان تبنيهما المرآة بالحبال نفسها. أيّهما بشكل الحديقة؟',
    tryKey: (c) =>
      `$a = ${c.a}$ و $b = ${c.b}$ و $c = ${c.c}$: ابنِ $x$ حيث $${frac('a', 'b')} = ${frac('c', 'x')}$. ثمّ $h$ وتر مثلّث قائم ضلعاه $${c.legs[0]}$ و $${c.legs[1]}$: ابنِ $${frac(...c.k.split('/'))}h$.`,
    use: USE3_TEXT,
    useOk: 'طولان لا تعطيهما عقدة، بنيتَهما: مفتاحك يعمل!',
  },
};

/** The forges of the lesson, keyed by its keys in the order of the story. */
export const FORGES = {
  'taqsim-qita': forge1,
  'nuqtat-nisba': forge2,
  'insha-tul': forge3,
};
