/**
 * THE TWO FORGES of lesson `aksiya-talis` « الخاصية العكسية لخاصية طالس وإثبات التوازي » — one per key, each of ITS
 * OWN nature (frame: kit/forge.js; screen: kit/RuleForge.jsx; a case of this lesson is a STAKE case of the world —
 * `{ kind: 'stake', mode, fig }`, drawn by nilePyramids/StakeMirror.jsx, judged by the ONE law `stake.js › stakeLaw`).
 * No rule is told: every false rule the tiles can write is refuted in front of him by a computed case, and the rule
 * gets its name only on its tablet (`tablets.js`). Design: docs/reports/UNIT9_L2_AKSIYA_TALIS_DESIGN.md §3.1, §3.2 and
 * its « As built » (the numbers: `math.js › NUMBERS`, never typed here).
 *
 *   🔁 al-aksiya         « جرّب »: the experiment `stake/plant` (`inquiries.js`) — his two canals (the field's log), then
 *                        figure H: the same lengths on both sides of O (R3), a rope that lands twice (R4). « انقش »:
 *                        « (CD) ∥ (AB) عندما [ما يتساوى] و [أين النقط] » — 3 × 3 = 9 rules; a case's `held` is « the
 *                        carried rope reaches (AB) exactly ». His own sheet refutes the eight false rules; the right one
 *                        survives a nested stake (« on ») and a stake across O with equal ratios (« over »).
 *                        « اختم »: the written proof of « parallel » on a butterfly, one line at a time.
 *   🧭 muqarana-madbuta  « جرّب »: the experiment `stake/extend` — his yard, then X2, X4, X5. « انقش »: « أقارن OC/OA و
 *                        OD/OB بـ[طريقة] » — ONE slot of four methods (cross products, rounded to 0,1, to 0,01, the
 *                        wrong diagonal); a case's `held` is « the prolonged lines never meet ». X2 and X5 refute the
 *                        roundings, X4 and his D′ the wrong diagonal; the right one survives a butterfly that meets and a
 *                        nested pair that does not. « اختم »: the written proof of « NOT parallel », both rounding traps.
 * `forges.test.js` writes every rule the tiles allow, proves exactly one holds per frame, and refutes every other by a
 * computed case of his own sheet.
 *
 * The keys, as LITERALS (the status script finds each id quoted here): 'al-aksiya', 'muqarana-madbuta' — the ids of
 * `math.js` (K1, K2) and `journey.js › KEYS` (forges.test.js checks).
 */
import { slot } from '../../../../../../common/gameworld/kit/forge';
import {
  attacksOf,
  choiceBox,
  firstWrong,
  fractionBox,
  givenFraction,
  judge,
  line,
  noPredictions,
} from '../../../../../../common/gameworld/kit/authoring/forgeBlocks';
import { THALES_TEXT, thalesCase } from '../../../../../../common/gameworld/nilePyramids/ruleForge';
import { stakeLaw, dName, dTex } from '../../../../../../common/gameworld/nilePyramids/stake';
import { stakeCaseId } from '../../../../../../common/gameworld/nilePyramids/StakeMirror';
import { EXTEND_INQUIRY, PLANT_INQUIRY, placement, plantSpec } from './inquiries';
import { JUDGED } from './story';
import {
  K1,
  K2,
  NUMBERS,
  SITE,
  approx,
  compare,
  equal,
  exactRoot,
  ltr,
  meetDistance,
  minus,
  over,
  plus,
  rounded,
  tex,
  times,
  typedFrac,
  typedWhole,
  write,
} from './math';

// ───────────────────────── what both forges share ─────────────────────────

/** A Latin run inside a PLAIN sentence (the bidi algorithm never scrambles it — defects B7). */
const L = (t) => ltr(t);
const ZERO = '0';
const neg = (x) => write(minus(ZERO, x));
/** A ratio of two lengths over a real bar, with its value when it reduces (« 21/45 = 7/15 »). */
const ratioTex = (a, b) => {
  const f = `\\dfrac{${tex(a)}}{${tex(b)}}`;
  const v = tex(over(a, b));
  return f === v ? f : `${f} = ${v}`;
};
/** The signed abscissa of a stake of a placement. */
const signed = (len, beyond) => (beyond ? neg(len) : write(len));

/**
 * The exact values a rule reads on a placement: the four lengths from O, the two ratios, and the squares AB², CD²
 * (|x u − y v|² = x² + y² − 2xy cos O — no root is ever taken: a third ratio is compared by its square, N9).
 */
export function valuesOf(fig) {
  const d2 = (p, q) => minus(plus(times(p, p), times(q, q)), times(times('2', times(p, q)), fig.cos));
  const [oa, ob, oc, od] = [fig.OA, fig.OB, fig.OC, fig.OD].map(write);
  return {
    oa,
    ob,
    oc,
    od,
    r1: write(over(oc, oa)),
    r2: write(over(od, ob)),
    ab2: write(d2(oa, ob)),
    cd2: write(d2(signed(oc, fig.beyondC), signed(od, fig.beyondD))),
  };
}
/** CD / AB when it is a rational number (both lengths may be roots), else null. */
export const thirdRatio = (fig) => {
  const v = valuesOf(fig);
  return exactRoot(write(over(v.cd2, v.ab2)));
};

/** The letters of a case in a formula: OC, OA, OD (D₁, D₂ for a landing of the turned rope), CD, AB. */
const segs = (fig) => {
  const n = fig.names;
  const d = dTex(n, fig.landing);
  return {
    O: n.O,
    C: n.C,
    D: d,
    A: n.A,
    B: n.B,
    OC: `${n.O}${n.C}`,
    OA: `${n.O}${n.A}`,
    OD: `${n.O}${d}`,
    OB: `${n.O}${n.B}`,
    CD: `${n.C}${d}`,
    AB: `${n.A}${n.B}`,
  };
};

/**
 * A stake from O, in a plain line: « OD = 19,6 », and « وراء O » when it stands across the vertex. The equality holds
 * no-break spaces: a log row wrapped it as « OD = » / « 21 » (the walk, 2026-11-29 — a formula never breaks).
 */
const stakeWords = (fig, which) => {
  const n = fig.names;
  const name = which === 'C' ? n.C : dName(n, fig.landing);
  const len = which === 'C' ? fig.OC : fig.OD;
  const beyond = which === 'C' ? fig.beyondC : fig.beyondD;
  return `${L(`${n.O}${name}\u00a0=\u00a0${len}`)}${beyond ? ` وراء ${L(n.O)}` : ''}`;
};
const lengthsHead = (fig) => `${stakeWords(fig, 'C')} و ${stakeWords(fig, 'D')}`;

/** A list of a case's lengths in a MathText sentence. */
const givenTex = (fig, keys) => {
  const s = segs(fig);
  const len = { OA: fig.OA, OB: fig.OB, OC: fig.OC, OD: fig.OD };
  return keys.map((k) => `$${s[k]} = ${tex(len[k])}$`).join(' ، ');
};

/** The evidence of a forge: his cases first (each once), then the mirror's — from the world's rows or from cases. */
function evidenceOf(list, fromWorld) {
  const his = [];
  const mirror = [];
  const known = (c) => [...his, ...mirror].some((x) => stakeCaseId(x) === stakeCaseId(c));
  for (const r of list ?? []) {
    const c = r?.kind === 'stake' ? r : typeof r?.step === 'string' ? fromWorld(r) : null;
    if (!c || known(c)) continue;
    (c.mirror ? mirror : his).push(c);
  }
  return [...his, ...mirror];
}
const uniq = (cases) => cases.filter((c, i) => cases.findIndex((x) => stakeCaseId(x) === stakeCaseId(c)) === i);

/** A row of the experiment (`stake.js › rowOf`) back to its placement — the cosine from the round's figure. */
const rowFig = (r, spec) => ({
  names: r.names,
  cos: spec.rounds[r.round].fig.cos,
  OA: r.len.OA,
  OB: r.len.OB,
  OC: r.len.OC,
  beyondC: Boolean(r.beyondC),
  OD: r.len.OD,
  beyondD: Boolean(r.beyondD),
  ...(r.landing ? { landing: r.landing } : {}),
});

// ═════════════════════════ 1. 🔁 al-aksiya — two conditions, and which ratios ═════════════════════════

/** What the carried rope did, in a short tag under a line of evidence (≤ 12 letters as seen). */
const TAG1 = { on: 'متوازيان', short: 'قبل الخطّ', over: 'يتجاوز الخطّ' };
/** …and in a sentence. */
const ROPE = { on: 'بلغ الخطّ تمامًا', short: 'وقف قبل الخطّ', over: 'تجاوز الخطّ' };
const par1 = (yes) => (yes ? 'متوازيان' : 'غير متوازيين');

/** A case of 🔁: a placement on the sheet; `held` = the carried rope reaches (AB) exactly (the law, exact). */
export function plantCase(fig, extra = {}) {
  const law = stakeLaw(fig);
  return { kind: 'stake', mode: 'plant', fig, tag: TAG1[law.fact], ...extra, held: law.parallel };
}

// a tile is plain text: its ratio « OC/OA » (a built fraction does not hold legibly in a tile of two lines at the 12 px
// floor); the rule he seals is written through MathText (Tablet.jsx), its ratios real fractions (`tex`)
const EQUALS = [
  {
    id: 'from',
    label: L('OC/OA = OD/OB'),
    tex: '$\\dfrac{OC}{OA} = \\dfrac{OD}{OB}$',
    test: (v) => equal(v.r1, v.r2),
  },
  {
    id: 'third',
    label: L('OC/OA = CD/AB'),
    tex: '$\\dfrac{OC}{OA} = \\dfrac{CD}{AB}$',
    // (OC/OA)² = CD²/AB², exact: OC² × AB² = CD² × OA²
    test: (v) => equal(times(times(v.oc, v.oc), v.ab2), times(v.cd2, times(v.oa, v.oa))),
  },
  { id: 'diff', label: L('OC − OA = OD − OB'), test: (v) => equal(minus(v.oc, v.oa), minus(v.od, v.ob)) },
];
const inside = (f) => !f.beyondC && !f.beyondD && compare(f.OC, f.OA) < 0 && compare(f.OD, f.OB) < 0;
const WHERE = [
  {
    id: 'order',
    // the commas glued to their letter (35 characters with « ␣،␣ » against the tiles' proven 32; a glued comma never
    // starts a line either)
    label: `${L('O')}، ${L('A')}، ${L('C')} و ${L('O')}، ${L('B')}، ${L('D')} بالترتيب نفسه`,
    test: (f) => Boolean(f.beyondC) === Boolean(f.beyondD),
  },
  { id: 'any', label: 'في أيّ مكان على المستقيمين', test: () => true },
  {
    id: 'inside',
    label: `${L('C')} بين ${L('O')} و ${L('A')} ، و ${L('D')} بين ${L('O')} و ${L('B')}`,
    test: inside,
  },
];

const J1 = judge({
  slots: [
    { id: 'eq', label: 'ما يتساوى:', options: EQUALS },
    { id: 'where', label: 'وأين النقط:', options: WHERE },
  ],
  right: { eq: 'from', where: 'order' },
  says: (rule, c, tile) => tile.eq[rule.eq].test(valuesOf(c.fig)) && tile.where[rule.where].test(c.fig),
});

/** What his « ما يتساوى » reads on a case, in words (MathText): the quotients HIS rule forms (gate B2). */
function equalWords(id, c) {
  const f = c.fig;
  const s = segs(f);
  const v = valuesOf(f);
  const yes = J1.tile.eq[id].test(v);
  const two = (y) => (y ? 'متساويتان' : 'غير متساويتين');
  const first = `$\\dfrac{${s.OC}}{${s.OA}} = ${ratioTex(f.OC, f.OA)}$`;
  if (id === 'from') return `${first} و $\\dfrac{${s.OD}}{${s.OB}} = ${ratioTex(f.OD, f.OB)}$ ${two(yes)}`;
  if (id === 'third') {
    const t = thirdRatio(f);
    // a third ratio that is not a fraction is never written by its root: only « ≠ » (N9)
    const third =
      t != null ? `$\\dfrac{${s.CD}}{${s.AB}} = ${tex(t)}$` : `$\\dfrac{${s.CD}}{${s.AB}} \\neq ${tex(v.r1)}$`;
    return `${first} و ${third} ${two(yes)}`;
  }
  const d = (a, b, x, y) => `$${a} - ${b} = ${tex(x)} - ${tex(y)} = ${tex(minus(x, y))}$`;
  return `${d(s.OC, s.OA, f.OC, f.OA)} و ${d(s.OD, s.OB, f.OD, f.OB)} ${yes ? 'متساويان' : 'غير متساويين'}`;
}
/** What his « أين النقط » reads on a case, in words (MathText). */
function whereWords(id, c) {
  const f = c.fig;
  const s = segs(f);
  if (id === 'any') return `$${s.C}$ و $${s.D}$ أينما كانا`;
  if (id === 'inside') {
    const inC = !f.beyondC && compare(f.OC, f.OA) < 0;
    const inD = !f.beyondD && compare(f.OD, f.OB) < 0;
    return `$${s.C}$ ${inC ? '' : 'ليست '}بين $${s.O}$ و $${s.A}$، و $${s.D}$ ${inD ? '' : 'ليست '}بين $${s.O}$ و $${s.B}$`;
  }
  const place = (beyond, ref) => (beyond ? `وراء $${s.O}$` : `من جهة $${ref}$`);
  const same = J1.tile.where.order.test(f);
  return `$${s.C}$ ${place(f.beyondC, s.A)} و $${s.D}$ ${place(f.beyondD, s.B)}: ${same ? 'بالترتيب نفسه' : 'ليست بالترتيب نفسه'}`;
}

/** The field's heads: his two canals, by the step that planted them. */
const CANAL_HEAD = { plantN: 'القناة الأولى', plantQ: 'القناة الثانية' };
const canalHead = (step, fig) => `${CANAL_HEAD[step]}: ${stakeWords(fig, 'D')}`;
const FIELD_COS = SITE.field.cos;
/** A judged try of the field (a row of `story.evidence`) as a case of 🔁. */
function fieldCase(r) {
  if (!CANAL_HEAD[r.step]) return null;
  const fig = placement({ names: r.names, cos: FIELD_COS, OA: r.len.OA, OB: r.len.OB, OC: r.len.OC, OD: r.len.OD });
  return plantCase(fig, { head: canalHead(r.step, fig) });
}

/**
 * HIS CANALS, for the experiment's first two rounds: the field's rows the forge was opened with (`Game.forgeLog` →
 * `evidence(log)`, which the kit calls BEFORE it reads `inquiry` — kit/RuleForge.jsx, at mount). A list of cases (the
 * forge's own evidence after the experiment) leaves them as they are; a log with no field row (lost) gives the right
 * stakes the story guarantees.
 */
let fieldRows = [];
let planted = { key: '', spec: PLANT_INQUIRY };
function rememberField(list) {
  const world = (list ?? []).filter((r) => typeof r?.step === 'string' && r.kind !== 'stake');
  if (world.length || !(list ?? []).some((r) => r?.kind === 'stake' && !r.mirror)) fieldRows = world;
}
/** The experiment of 🔁 on his canals — the same object while his canals are the same (the screen keeps its state). */
export function plantInquiry() {
  const spec = plantSpec(fieldRows);
  const key = JSON.stringify(spec.rounds.map((r) => r.tries ?? null));
  if (key !== planted.key) planted = { key, spec };
  return planted.spec;
}

const A = NUMBERS.aksiya;
const H = A.figure;
const hFig = (OC, OD) => placement({ cos: H.cos, OA: H.OA, OB: H.OB, OC, OD });
const attFig = (c) => placement(c);
/** The right rule's attacks (§3.1): a nested stake (0,65 both: on), then one across O with equal ratios (over). */
export const F1_HARD = [
  plantCase(attFig(A.attack1), { head: lengthsHead(attFig(A.attack1)) }),
  plantCase(attFig(A.attack2), { head: lengthsHead(attFig(A.attack2)) }),
];
/**
 * The robot's pairs (« ساعدني يا زيرو »): two placements side by side, the rope on one and not on the other — the
 * contrasts of R3 and R4 and of his first canal, each on the OTHER side of O from where he met it (never a case of his
 * sheet, never an attack).
 */
const J = JUDGED.plantN;
const fieldFig = (OC, OD) => placement({ names: J.names, cos: FIELD_COS, OA: J.OA, OB: J.OB, OC, OD });
const nudgeCase = (fig) => plantCase(fig, { head: lengthsHead(fig) });
export const F1_NUDGES = [
  [nudgeCase(hFig(neg(A.R3a.OC), neg(A.R3a.OD))), nudgeCase(hFig(neg(A.R3a.OC), A.R3a.OD))],
  [nudgeCase(hFig(neg(A.R4.D1.OC), neg(A.R4.D1.OD))), nudgeCase(hFig(neg(A.R4.D2.OC), neg(A.R4.D2.OD)))],
  [nudgeCase(fieldFig(neg(J.OC), neg(J.right))), nudgeCase(fieldFig(neg(J.OC), J.right))],
];
const F1_POOL = [...F1_HARD, ...F1_NUDGES.flat()];

const forge1 = {
  key: K1,
  ...J1,
  chip: (s, o) => (s.id === 'where' ? `و ${o.label}` : o.label),
  ruleText: (rule) => {
    const eq = J1.tile.eq[rule.eq];
    return `${L('(CD) ∥ (AB)')} عندما ${eq.tex ?? eq.label} و ${J1.tile.where[rule.where].label}.`;
  },
  explain(rule, c) {
    const yes = J1.says(rule, c);
    return `قاعدتك هنا: ${equalWords(rule.eq, c)}؛ ${whereWords(rule.where, c)} — فهي تقول: ${par1(yes)}.`;
  },
  caseId: stakeCaseId,
  evidence(list) {
    rememberField(list);
    return evidenceOf(list, fieldCase);
  },
  /** « جرّب »: the experiment `stake/plant`, his canals first (read from the field's log the forge opened with). */
  get inquiry() {
    return plantInquiry();
  },
  fromInquiry: (result) => ({
    rows: uniq(
      result.rows.map((r) => {
        const fig = rowFig(r, PLANT_INQUIRY);
        const step = r.round < 2 ? ['plantN', 'plantQ'][r.round] : null;
        return plantCase(fig, { head: step ? canalHead(step, fig) : lengthsHead(fig), said: r.said ?? null });
      }),
    ),
  }),
  predictCases: noPredictions,
  attacks: (rule, rows) => attacksOf({ ...J1, caseId: stakeCaseId, pool: () => F1_POOL, hard: F1_HARD })(rule, rows),
  nudge: (k) => ({ kind: 'experiment', cases: F1_NUDGES[Math.min(3, Math.max(1, k)) - 1] }),
  use: {
    make: () => USE1,
    figure: () => USE1_FIG,
    lines: (c) => {
      const n = c.names;
      const seg = (a, b) => `${a}${b}`;
      return [
        line(
          [
            // ONE row of the proof (gate B): the two alignments in one clause, then the order he picks
            `النقط ${L(n.A)} ، ${L(n.V)} ، ${L(n.C)} و ${L(n.B)} ، ${L(n.V)} ، ${L(n.D)} في استقامية،`,
            choiceBox('order', 'الترتيب', [
              { id: 'same', text: 'بالترتيب نفسه' },
              { id: 'not', text: 'ليست بالترتيب نفسه' },
            ]),
          ],
          'rtl',
        ),
        line([givenFraction(seg(n.V, n.C), seg(n.V, n.A)), '=', fractionBox('an', 'ad', { w: 2 })]),
        line([givenFraction(seg(n.V, n.D), seg(n.V, n.B)), '=', fractionBox('bn', 'bd', { w: 2 })]),
        line(
          [
            `إذن ${L(`(${n.A}${n.B}) ∥ (${n.C}${n.D})`)} لأنّ`,
            choiceBox('why', 'السبب', [
              { id: 'two', text: 'النسبتين متساويتان والنقط بالترتيب نفسه' },
              { id: 'three', text: 'النسب الثلاث متساوية في وضعية الفراشة' },
              { id: 'third', text: L(`${seg(n.V, n.C)}/${seg(n.V, n.A)} = ${seg(n.C, n.D)}/${seg(n.A, n.B)}`) },
            ]),
          ],
          'rtl',
        ),
      ];
    },
    check(c, v) {
      const r1 = typedFrac(v.an, v.ad);
      const r2 = typedFrac(v.bn, v.bd);
      return firstWrong([
        ['order', v.order === 'same'],
        ['r1', r1 != null && equal(r1, over(c.KG, c.KE))],
        ['r2', r2 != null && equal(r2, over(c.KH, c.KF))],
        [v.why === 'three' ? 'direct' : 'third', v.why === 'two'],
      ]);
    },
  },
  text: {
    ...THALES_TEXT,
    title: 'لوح الحقل',
    log: 'أوتادك',
    frame: `${L('(CD) ∥ (AB)')} عندما:`,
    buildLead: 'اختر بطاقة من كلّ عمود. المرآة تجرّب قاعدتك على كلّ وتد غُرس: على قناتيك وعلى أوتاد الورقة.',
    testing: 'المرآة تمرّ على أوتادك واحدًا واحدًا…',
    agreed: 'قاعدتك توافق كلّ أوتادك. الآن المرآة تتحدّاها بوتدين لم ترهما.',
    yes: 'متوازيان',
    no: 'غير متوازيين',
    says: (yes) => `قاعدتك: ${par1(yes)}`,
    refuted: (m) =>
      `قاعدتك تقول إنّ المستقيمين ${par1(m.says)} هنا — لكنّ الحبل المنقول ${ROPE[stakeLaw(m.fig).fact]}.`,
    attack: (c) => {
      const s = segs(c.fig);
      return `المرآة تغرس وتدين جديدين، جهتاهما على الشكل: ${givenTex(c.fig, ['OA', 'OB', 'OC', 'OD'])}. هل يوازي $(${s.C}${s.D})$ المستقيمَ $(${s.A}${s.B})$؟ ماذا تقول قاعدتك؟`;
    },
    survived: 'صمدت قاعدتك: الحبل فعل ما قالته.',
    broken: (yes) => `قاعدتك انكسرت هنا: قالت « ${par1(yes)} »، والحبل قال « ${par1(!yes)} ».`,
    wordsHint: 'مثال: يتوازى المستقيمان عندما…',
    experiment: 'انظر جيّدًا: المرآة تغرس وتدين. عند أيّهما يبلغ الحبل الخطّ تمامًا؟',
    tryKey: (c) => {
      const n = c.names;
      return `المستقيمان $(${n.A}${n.C})$ و $(${n.B}${n.D})$ يتقاطعان في $${n.V}$: $${n.V}${n.A} = ${tex(c.KE)}$ ، $${n.V}${n.C} = ${tex(c.KG)}$ ، $${n.V}${n.B} = ${tex(c.KF)}$ ، $${n.V}${n.D} = ${tex(c.KH)}$. اكتب البرهان سطرًا سطرًا: هل $(${n.A}${n.B}) \\parallel (${n.C}${n.D})$؟`;
    },
    use: {},
    useOk: 'الترتيب، والنسبتان، والسبب: برهانك كامل. مفتاحك يعمل!',
  },
};

/** 🔁's last step (§3.1): K the vertex, E and G on one line, F and H on the other, G and H across K. */
const U1 = A.use;
export const USE1 = { names: { ...U1.names }, KE: U1.KE, KG: U1.KG, KF: U1.KF, KH: U1.KH };
{
  const n = USE1.names;
  forge1.text.use = {
    order: `على الشكل: ${L(n.C)} من الجهة الأخرى لـ ${L(n.V)} بالنسبة إلى ${L(n.A)}. وأين ${L(n.D)} بالنسبة إلى ${L(n.B)}؟`,
    r1: `النسبة طول من ${L(n.V)} على طول من ${L(n.V)} على المستقيم نفسه: ${L(`${n.V}${n.C}`)} فوق ${L(`${n.V}${n.A}`)}.`,
    r2: `النسبة طول من ${L(n.V)} على طول من ${L(n.V)} على المستقيم نفسه: ${L(`${n.V}${n.D}`)} فوق ${L(`${n.V}${n.B}`)}.`,
    direct: 'هذا يُقال عندما نعرف أنّهما متوازيان — وهذا ما نريد أن نثبته.',
    third: 'حبل بالطول نفسه لمس المستقيم مرّتين، ولم يوازِ إلّا مرّة.',
  };
}
/**
 * The last step drawn (`UseFigure`): the butterfly with its four lengths written and NO chevrons (that is what he
 * proves). EF and GH are not given: the drawing takes the angle of cosine 1/3 at K for its shape only (EF = 51, exact
 * by al-Kashi) and writes neither.
 */
const USE1_COS = '1/3';
const USE1_EF = exactRoot(
  minus(plus(times(USE1.KE, USE1.KE), times(USE1.KF, USE1.KF)), times(times('2', times(USE1.KE, USE1.KF)), USE1_COS)),
);
export const USE1_FIG = thalesCase({
  kind: 'butterfly',
  names: { V: USE1.names.V, M: USE1.names.C, B: USE1.names.A, N: USE1.names.D, C: USE1.names.B },
  len: {
    VM: USE1.KG,
    VB: USE1.KE,
    VN: USE1.KH,
    VC: USE1.KF,
    MN: write(times(USE1_EF, over(USE1.KG, USE1.KE))),
    BC: USE1_EF,
  },
  show: ['VM', 'VB', 'VN', 'VC'],
  parallel: false,
});

// ═════════════════════════ 2. 🧭 muqarana-madbuta — how to compare, so that « different » is a proof ═════════════════════════

const TAG2 = { meet: 'يلتقيان', parallel: 'متوازيان' };
const par2 = (yes) => (yes ? 'متوازيان' : 'يلتقيان');

/** A case of 🧭: a placement whose lines the world prolongs; `held` = they never meet (parallel). */
export function extendCase(fig, extra = {}) {
  const law = stakeLaw(fig);
  return { kind: 'stake', mode: 'extend', fig, tag: TAG2[law.meets ? 'meet' : 'parallel'], ...extra, held: !law.meets };
}

/** The four METHODS — one length each, each with its formula (N4); the label reads after « أقارنهما بـ ». */
const METHODS = [
  {
    id: 'cross',
    label: `الجداءين ${L('OC × OB')} و ${L('OD × OA')}`,
    values: (v) => [times(v.oc, v.ob), times(v.od, v.oa)],
  },
  { id: 'tenth', label: `القيمتين مدوّرتين إلى ${L('0,1')}`, values: (v) => [rounded(v.r1, 1), rounded(v.r2, 1)] },
  { id: 'hundredth', label: `القيمتين مدوّرتين إلى ${L('0,01')}`, values: (v) => [rounded(v.r1, 2), rounded(v.r2, 2)] },
  {
    id: 'diagonal',
    label: `الجداءين ${L('OC × OD')} و ${L('OA × OB')}`,
    values: (v) => [times(v.oc, v.od), times(v.oa, v.ob)],
  },
];
const sameBy = (m, fig) => {
  const [a, b] = m.values(valuesOf(fig));
  return equal(a, b);
};

const J2 = judge({
  slots: [{ id: 'how', label: 'أقارنهما بـ:', options: METHODS }],
  right: { how: 'cross' },
  says: (rule, c, tile) => sameBy(tile.how[rule.how], c.fig),
});

/** His method run on a case, in words (MathText): the two values it compares. */
function methodWords(id, c) {
  const f = c.fig;
  const s = segs(f);
  const v = valuesOf(f);
  const same = sameBy(J2.tile.how[id], f);
  const prod = (a, b, x, y) => `$${a} \\times ${b} = ${tex(x)} \\times ${tex(y)} = ${tex(times(x, y))}$`;
  if (id === 'cross')
    return `${prod(s.OC, s.OB, v.oc, v.ob)} و ${prod(s.OD, s.OA, v.od, v.oa)} ${same ? 'متساويان' : 'مختلفان'}`;
  if (id === 'diagonal')
    return `${prod(s.OC, s.OD, v.oc, v.od)} و ${prod(s.OA, s.OB, v.oa, v.ob)} ${same ? 'متساويان' : 'مختلفان'}`;
  const places = id === 'tenth' ? 1 : 2;
  const q = (a, b, x, y, r) =>
    `$\\dfrac{${a}}{${b}} = \\dfrac{${tex(x)}}{${tex(y)}} \\approx ${tex(rounded(r, places))}$`;
  return `${q(s.OC, s.OA, f.OC, f.OA, v.r1)} و ${q(s.OD, s.OB, f.OD, f.OB, v.r2)} ${same ? 'متساويتان' : 'مختلفتان'}`;
}

const YARD_COS = SITE.yard.cos;
const YARD_HEAD = { measureOD: 'مسار المتدرّب', plantD2: 'وتدك' };
const yardHead = (step, fig) => `${YARD_HEAD[step]}: ${stakeWords(fig, 'D')}`;
/** A judged try of the yard (a row of `story.evidence`) as a case of 🧭. */
function yardCase(r) {
  if (!YARD_HEAD[r.step]) return null;
  const fig = placement({ names: r.names, cos: YARD_COS, OA: r.len.OA, OB: r.len.OB, OC: r.len.OC, OD: r.len.OD });
  return extendCase(fig, { head: yardHead(r.step, fig) });
}

const X = NUMBERS.madbuta;
const xCase = (c) => extendCase(placement(c), { head: lengthsHead(placement(c)) });
const flipped = (c) => ({ ...c, OC: neg(c.OC), OD: neg(c.OD) });
/** The right rule's attacks (§3.2): a butterfly that meets (264 ≠ 192), then a nested pair that does not (624). */
export const F2_HARD = [xCase(X.attack1), xCase(X.attack2)];
/**
 * The robot's pairs: two placements the mirror prolongs, one meeting, one not — his yard, X5 against X4, and the two
 * attacks, each across O from where he met it (never a case of his sheet, never an attack). Not X2: its lines stand
 * 7 px apart at the mirror's size (C2).
 */
export const F2_NUDGES = [
  [xCase(flipped(X.X1)), xCase(flipped(X.X1b))],
  [xCase(flipped(X.X5)), xCase(flipped(X.X4))],
  [xCase(flipped(X.attack1)), xCase(flipped(X.attack2))],
];
const F2_POOL = [...F2_HARD, ...F2_NUDGES.flat()];
const EXTEND_HEAD = ['مسار المتدرّب', 'وتدك'];

const forge2 = {
  key: K2,
  ...J2,
  ruleText: (rule) =>
    `أقارن $\\dfrac{OC}{OA}$ و $\\dfrac{OD}{OB}$ ب${J2.tile.how[rule.how].label}: إذا تساوتا توازى المستقيمان، وإذا اختلفتا التقيا.`,
  explain(rule, c) {
    return `بطريقتك: ${methodWords(rule.how, c)} — فهي تقول: ${par2(J2.says(rule, c))}.`;
  },
  caseId: stakeCaseId,
  evidence: (list) => evidenceOf(list, yardCase),
  /** « جرّب »: the experiment `stake/extend` (his yard as the world showed it, then X2, X4, X5). */
  inquiry: EXTEND_INQUIRY,
  fromInquiry: (result) => ({
    rows: uniq(
      result.rows.map((r) => {
        const fig = rowFig(r, EXTEND_INQUIRY);
        const head = r.round < 2 ? `${EXTEND_HEAD[r.round]}: ${stakeWords(fig, 'D')}` : lengthsHead(fig);
        return extendCase(fig, { head, said: r.said ?? null });
      }),
    ),
  }),
  predictCases: noPredictions,
  attacks: (rule, rows) => attacksOf({ ...J2, caseId: stakeCaseId, pool: () => F2_POOL, hard: F2_HARD })(rule, rows),
  nudge: (k) => ({ kind: 'experiment', cases: F2_NUDGES[Math.min(3, Math.max(1, k)) - 1] }),
  use: {
    make: () => USE2,
    figure: () => USE2_FIG,
    lines: (c) => [
      // three lines of a proof (the walk, 2026-11-29: five lines one under the other ran the feedback off the screen):
      // the two ratios, the two cross products, the verdict and its reason
      line([
        givenFraction('AM', 'AB'),
        '=',
        fractionBox('an', 'ad', { w: 2 }),
        ' ; ',
        givenFraction('AN', 'AC'),
        '=',
        fractionBox('bn', 'bd', { w: 2 }),
      ]),
      line([
        `${c.AM} × ${c.AC}`,
        '=',
        slot('p1', 'الجداء الأوّل', 4),
        ' ; ',
        `${c.AB} × ${c.AN}`,
        '=',
        slot('p2', 'الجداء الثاني', 4),
      ]),
      line(
        [
          `إذن ${L('(MN)')}`,
          choiceBox('par', 'الحكم', [
            { id: 'not', text: 'لا يوازي' },
            { id: 'yes', text: 'يوازي' },
          ]),
          `${L('(BC)')} ، لأنّ`,
          choiceBox('why', 'السبب', [
            { id: 'cross', text: 'الجداءين المتصالبين غير متساويين' },
            { id: 'rounded', text: `النسبتين مدوّرتين إلى ${L('0,01')} متساويتان` },
            { id: 'converse', text: 'حسب الخاصية العكسية لخاصية طالس' },
          ]),
        ],
        'rtl',
      ),
    ],
    check(c, v) {
      const r1 = typedFrac(v.an, v.ad);
      const r2 = typedFrac(v.bn, v.bd);
      const whole = (x) => (typedWhole(x) == null ? null : String(typedWhole(x)));
      return firstWrong([
        ['r1', r1 != null && equal(r1, over(c.AM, c.AB))],
        ['r2', r2 != null && equal(r2, over(c.AN, c.AC))],
        ['p1', whole(v.p1) != null && equal(whole(v.p1), times(c.AM, c.AC))],
        ['p2', whole(v.p2) != null && equal(whole(v.p2), times(c.AB, c.AN))],
        ['par', v.par === 'not'],
        [v.why === 'rounded' ? 'rounded' : 'converse', v.why === 'cross'],
      ]);
    },
  },
  text: {
    ...THALES_TEXT,
    title: 'لوح الورشة',
    log: 'مساراتك',
    frame: `أقارن $\\dfrac{OC}{OA}$ و $\\dfrac{OD}{OB}$: إذا تساوتا توازى المستقيمان، وإذا اختلفتا التقيا.`,
    buildLead: 'اختر طريقة. المرآة تحكم بها على كلّ مسار رأيتَه، والعالم يمدّ المستقيمين.',
    testing: 'المرآة تمرّ على مساراتك واحدًا واحدًا…',
    agreed: 'طريقتك توافق كلّ مساراتك. الآن المرآة تتحدّاها بمسارين لم ترهما.',
    yes: 'متوازيان',
    no: 'يلتقيان',
    says: (yes) => `طريقتك: ${par2(yes)}`,
    refuted: (m) => {
      const law = stakeLaw(m.fig);
      const world = m.held ? 'فلم يلتقيا' : `فالتقيا على بعد ${law.OI} م من ${L(m.fig.names.O)}`;
      return `طريقتك تقول إنّ المستقيمين ${par2(m.says)} — لكنّ العالم مدّهما ${world}.`;
    },
    attack: (c) =>
      `المرآة تغرس وتدين جديدين، جهتاهما على الشكل: ${givenTex(c.fig, ['OA', 'OB', 'OC', 'OD'])}. إذا مُدّ المستقيمان، هل يلتقيان؟ ماذا تقول طريقتك؟`,
    survived: 'صمدت طريقتك: المستقيمان فعلا ما قالته.',
    broken: (yes) => `طريقتك انكسرت هنا: قالت « ${par2(yes)} »، والمستقيمان ${yes ? 'التقيا' : 'لم يلتقيا'}.`,
    wordsHint: 'مثال: أقارن النسبتين بـ…',
    experiment: 'انظر جيّدًا: المرآة تمدّ المستقيمين في شكلين. في أيّهما يلتقيان؟',
    tryKey: (c) =>
      `$M$ على $[AB]$ و $N$ على $[AC]$: $AM = ${tex(c.AM)}$ ، $AB = ${tex(c.AB)}$ ، $AN = ${tex(c.AN)}$ ، $AC = ${tex(c.AC)}$. هل $(MN)$ و $(BC)$ متوازيان؟ اكتب البرهان سطرًا سطرًا.`,
    use: {},
    useOk: 'النسبتان، والجداءان، والحكم وسببه: برهانك كامل. مفتاحك يعمل!',
  },
};

/** 🧭's last step (§3.2): a nested figure with both rounding traps — 23/41 ≈ 0,561 and 18/32 = 0,5625. */
export const USE2 = { ...X.use };
{
  const [p1, p2] = [times(USE2.AM, USE2.AC), times(USE2.AB, USE2.AN)].map(write);
  const X5 = X.X5;
  forge2.text.use = {
    r1: `النسبة الأولى: ${L('AM')} فوق ${L('AB')}.`,
    r2: `النسبة الثانية: ${L('AN')} فوق ${L('AC')}.`,
    p1: `${L(`${USE2.AM} × ${USE2.AC}`)}: البسط الأوّل في المقام الثاني.`,
    p2: `${L(`${USE2.AB} × ${USE2.AN}`)}: المقام الأوّل في البسط الثاني.`,
    par: `${L(`${p1} ≠ ${p2}`)}: النسبتان غير متساويتين، ولو بقليل.`,
    rounded: `النسبتان المدوّرتان متساويتان، والمضبوطتان ليستا متساويتين: في التجربة التقى مستقيمان نسبتاهما ${L(rounded(X5.r1, 2))} و ${L(rounded(X5.r2, 2))} على بعد ${meetDistance(X5)} م.`,
    converse: 'الخاصية العكسية تُثبت التوازي عندما تتساوى النسبتان؛ هنا لا تتساويان.',
  };
}
/**
 * The last step drawn: the nested figure with its four lengths and no chevrons. MN and BC are not given: the drawing
 * takes the lesson's angle (cos A = 3/5, the yard's) for its shape only.
 */
export const USE2_FIG = thalesCase({
  names: { V: 'A', M: 'M', B: 'B', N: 'N', C: 'C' },
  len: { VM: USE2.AM, VB: USE2.AB, VN: USE2.AN, VC: USE2.AC, MN: null, BC: null },
  draw: { VM: USE2.AM, VB: USE2.AB, VN: USE2.AN, VC: USE2.AC, MN: null, BC: null, cos: approx(YARD_COS) },
  show: ['VM', 'VB', 'VN', 'VC'],
  parallel: false,
});

/** The forges of the lesson, keyed by its keys in the order of the story. */
export const FORGES = {
  'al-aksiya': forge1,
  'muqarana-madbuta': forge2,
};
