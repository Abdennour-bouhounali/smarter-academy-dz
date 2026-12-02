/**
 * THE STORY of lesson `aksiya-talis` in the world « الأهرامات » (design: docs/reports/UNIT9_L2_AKSIYA_TALIS_DESIGN.md
 * v3, §2 and §4). It follows THE SHARED 3D CONTRACT of lessons 2 and 3 (`docs/reports/gates/UNIT9_L3_GATE_A_2.md`
 * « The shared contract »): every stage is played from `story.ground[stageId]` — its points, stakes, given lengths,
 * lines, field and table, and its steps as DATA; the world builds and judges. Nothing here is 3D: it is data, tested as
 * data (`story.test.js`).
 *
 *   حقل النيل          measure AM; PLANT N (judged by the carried rope to the bank); measure AP behind A; PLANT Q
 *                      (judged to canal 1 — the side is the trap)                                  → forge 🔁 at the table
 *   ورشة البنّائين     measure OC; measure OD, the apprentice's track judged at the tie; PLANT D′   → forge 🧭 at the table
 *   ظلّ الهرم الأكبر   the mission card « طريق الحجارة »: the road he chooses is BUILT and judged, then the card's fact
 * Docks 3 and 4 are off the route (scenery only). Two felucca legs (`run.js`).
 *
 * No rule is told: nothing here names a key or states a rule before its forge (`story.test.js` reads every sentence a
 * stage plays before each seal). The mission needs BOTH keys (§4): E has the right ratio on the wrong side (🔁's order),
 * F a ratio that rounds like the right one (🧭's exact comparison); only D satisfies both.
 */
import { choiceBox, fractionBox, line } from '../../../../../../common/gameworld/kit/authoring/forgeBlocks';
import { LEGS } from './run';
import { STORY_TEXT } from './text';
import {
  K1,
  K2,
  MISSION_RIGHT,
  NUMBERS,
  POINTS,
  SITE,
  approx,
  compare,
  converse,
  equal,
  ltr,
  minus,
  over,
  partner,
  pointAt,
  rounded,
  tex,
  typedFrac,
  write,
} from './math';

const FD = SITE.field;
const YD = SITE.yard;
const PL = SITE.plateau;
const MI = NUMBERS.mission;
const abs = (x) => (compare(x, '0') < 0 ? write(minus('0', x)) : write(x));
const n = (x) => tex(x);

// ───────────────────────────── the ground of each stage (the shared contract § 1–2) ─────────────────────────────

/**
 * The steps' ids are unique in the whole story and never a register key (defects.md D51). `canal` (lesson 2's own:
 * the segment dug at a plant, then the reference of the next step) is listed in the report as a need the shared contract
 * does not state; `seg` on a planting slide is the register row his planted length is written to once the step is done.
 */
const FIELD_STEPS = [
  { kind: 'slide', id: 'measureAM', from: 'A', toward: 'M', stake: 'M', seg: 'AM', target: FD.AM, max: FD.AB },
  {
    kind: 'slide',
    id: 'plantN',
    from: 'A',
    toward: 'C',
    max: FD.AC,
    back: '60',
    plants: 'N',
    seg: 'AN',
    judge: { kind: 'carry', from: 'M', ref: ['B', 'C'] },
    segment: { from: 'M', to: 'N', kind: 'canal' },
  },
  { kind: 'slide', id: 'measureAP', from: 'A', toward: 'P', stake: 'P', seg: 'AP', target: FD.AP, max: '30' },
  {
    kind: 'slide',
    id: 'plantQ',
    from: 'A',
    toward: 'C',
    max: FD.AC,
    back: '60',
    plants: 'Q',
    seg: 'AQ',
    judge: { kind: 'carry', from: 'P', ref: ['M', 'N'] },
    segment: { from: 'P', to: 'Q', kind: 'canal' },
  },
  { kind: 'forge', id: `forge:${K1}`, key: K1 },
];
const YARD_STEPS = [
  { kind: 'slide', id: 'measureOC', from: 'O', toward: 'C', stake: 'C', seg: 'OC', target: YD.OC, max: '60' },
  {
    kind: 'slide',
    id: 'measureOD',
    from: 'O',
    toward: 'D',
    stake: 'D',
    seg: 'OD',
    target: YD.OD,
    max: '60',
    // a measuring slide: judged at the tie, and done on the tie whatever the fact (the world as built)
    judge: { kind: 'carry', from: 'C', ref: ['A', 'B'] },
  },
  {
    kind: 'slide',
    id: 'plantD2',
    from: 'O',
    toward: 'D',
    max: '60',
    plants: "D'",
    seg: "OD'",
    judge: { kind: 'carry', from: 'C', ref: ['A', 'B'] },
    segment: { from: 'C', to: "D'", kind: 'road' },
  },
  { kind: 'forge', id: `forge:${K2}`, key: K2 },
];

export const GROUND = {
  field: {
    points: POINTS.field,
    stakes: ['A', 'B', 'C', 'M', 'P'],
    given: [
      { seg: 'AB', len: FD.AB },
      { seg: 'AC', len: FD.AC },
    ],
    lines: [],
    area: ['A', 'B', 'C'],
    table: 'T',
    steps: FIELD_STEPS,
  },
  workshop: {
    points: POINTS.workshop,
    stakes: ['O', 'A', 'B', 'C', 'D'],
    given: [
      { seg: 'OA', len: YD.OA },
      { seg: 'OB', len: YD.OB },
    ],
    // the two roads crossing at the well (tape: the line of the road), the old track and the apprentice's (road)
    lines: [
      { from: 'O', to: 'C', kind: 'tape' },
      { from: 'O', to: 'D', kind: 'tape' },
      { from: 'A', to: 'B', kind: 'road' },
      { from: 'C', to: 'D', kind: 'road' },
    ],
    table: 'T',
    steps: YARD_STEPS,
  },
  plateau: {
    points: POINTS.plateau,
    stakes: ['O', 'A', 'B', 'C', 'D', 'E', 'F'],
    given: [],
    lines: [
      { from: 'C', to: 'A', kind: 'tape' },
      { from: 'D', to: 'B', kind: 'tape' },
      { from: 'A', to: 'B', kind: 'road' },
    ],
    steps: [{ kind: 'mission', id: 'mission', at: 'O' }],
  },
};

/** Every step of the story by id. */
export const STEPS = Object.fromEntries(Object.values(GROUND).flatMap((g) => g.steps.map((s) => [s.id, s])));

/**
 * The judged slides seen as two lines through a vertex (`converse`): which point is the vertex, the reference stakes
 * (on the line of the first end, and on the line the stake is planted along), the first end, the planted stake — with
 * their signed abscissas. The RIGHT signed knot is computed (`partner`), never typed.
 */
export const JUDGED = {
  plantN: { stage: 'field', names: { O: 'A', A: 'B', B: 'C', C: 'M', D: 'N' }, OA: FD.AB, OB: FD.AC, OC: FD.AM },
  plantQ: {
    stage: 'field',
    names: { O: 'A', A: 'B', B: 'C', C: 'P', D: 'Q' },
    OA: FD.AB,
    OB: FD.AC,
    OC: write(minus('0', FD.AP)),
  },
  measureOD: { stage: 'workshop', names: { O: 'O', A: 'A', B: 'B', C: 'C', D: 'D' }, OA: YD.OA, OB: YD.OB, OC: YD.OC },
  plantD2: { stage: 'workshop', names: { O: 'O', A: 'A', B: 'B', C: 'C', D: "D'" }, OA: YD.OA, OB: YD.OB, OC: YD.OC },
};
for (const j of Object.values(JUDGED)) j.right = partner({ a: j.OA, b: j.OB, x: j.OC });

/** The point a knot plants for a judged step (the world's `A + knot × unit(AC)`), exact. */
export const plantedAt = (stepId, knot) => {
  const s = STEPS[stepId];
  const P = POINTS[JUDGED[stepId].stage];
  return pointAt(P[s.from], P[s.toward], knot);
};

// ───────────────────────────── the robot's sentences (§2.5) ─────────────────────────────

/** The robot's sentences — facts and directions, never a rule (`story.test.js`). « مدّادو الحبال »: the owner reads it. */
export const SAY = {
  field:
    'فيضان جديد محا حدود الحقول، فأعاد مدّادو الحبال أوتاد الحقل. الفلّاحون يريدون قناتين على بُعد واحد من الضفّة.',
  workshop: 'في ساحة الورشة طريقان يتقاطعان عند البئر. المتدرّب مدّ مسارًا جديدًا للزلّاجات بجانب المسار القديم.',
  plateau: 'البنّاؤون يحتاجون طريقًا جديدًا من بوّابة المقلع، بجانب الطريق القديم.',
  key1: 'الآن تعرف أين تغرس الوتد قبل أن تُحفر القناة.',
  key2: 'صرت تعرف متى يلتقي المساران، ولو بدَوا متجاورين. الفلوكة تنتظرك.',
};
const ARRIVE = { field: SAY.field, workshop: SAY.workshop, plateau: SAY.plateau };

/** The log's tries of a step, as the world writes them: { stage, step, knot, fact, side }. */
const triesOf = (game, step) => (game.log ?? []).filter((l) => l.kind === 'judge' && l.step === step);
const lastOn = (game, step) => [...triesOf(game, step)].reverse().find((l) => l.fact === 'on') ?? null;
const last = (game, step) => [...triesOf(game, step)].pop() ?? null;

/** The apprentice's track against the old one, in one word of the fact he saw (both keys are sealed at the plateau). */
const trackWord = (fact) => (fact === 'on' ? 'يوازي القديم.' : 'يلتقي القديم إذا مُدّ.');

/** The card « من المرسى السابق »: what the stage before gave — facts he saw, at most three lines. */
function recall(game, id) {
  const out = [];
  if (id === 'workshop') {
    const a = lastOn(game, 'plantN');
    // ONE short line a canal (gate B: eight lines of 14 px repeated the stage's facts word for word); the key 🔁 is
    // sealed when he reads it: « توازي » is his word now
    if (a) out.push(`القناة الأولى: $AM = ${n(FD.AM)}$ ، $AN = ${n(abs(a.knot))}$ — توازي الضفّة.`);
    const b = lastOn(game, 'plantQ');
    if (b) out.push(`القناة الثانية: $AP = ${n(FD.AP)}$ ، $AQ = ${n(abs(b.knot))}$ وراء $A$ — توازي الأولى.`);
  }
  if (id === 'plateau') {
    const d = last(game, 'measureOD');
    if (d) out.push(`مسار المتدرّب: $OC = ${n(YD.OC)}$ ، $OD = ${n(abs(d.knot ?? YD.OD))}$ — ${trackWord(d.fact)}`);
    const e = lastOn(game, 'plantD2');
    if (e) out.push(`وتدك: $OD' = ${n(abs(e.knot))}$ — مسارك يوازي القديم.`);
  }
  return out.slice(-3);
}

/** Where a stake stands on its line, in words: towards the bank, or behind A. */
const whereOf = (x) => (compare(x, '0') < 0 ? 'وراء $A$' : 'نحو الضفّة');

/**
 * THE HELP LADDER (`story.onMiss(game, stepId, n)`, GAME_WORLD.md §2ter-4 as built; design §2.4) — called by the world
 * after the n-th missed try of a judged slide. It ACTS on the game — `game.lightRows(ids)`, `game.say(sentence)`, and the
 * recall card's line through `game.set({ recall })` (the built contract has no hook of its own for a recall line: listed
 * in the report) — and returns what it did, { light, recall?, say? }, for the tests:
 *   n = 1  the world has said the fact; the register lights the rows the stake is computed from
 *   n = 2  the recall card shows lesson 1's 📐 tablet line (never the number); a stake planted with the right length
 *          on the WRONG side gets the side sentence HERE, never at the first miss (N1)
 *   n ≥ 3  Zero asks the question that leads to the computation
 */
const LIGHT = { plantN: ['AM', 'AB', 'AC'], plantQ: ['AP', 'AB', 'AC'], plantD2: ['OC', 'OA', 'OB'] };
const ASK = {
  plantN: '$AM$ جزء من $[AB]$. أيّ جزء من $[AC]$ يكون مثله؟',
  plantQ: '$AP$ جزء من طول $AB$. أيّ جزء من طول $AC$ يكون مثله؟',
  plantD2: "كم مرّة يحوي $OC$ الطول $OA$؟ وكم مرّة يحوي $OD'$ الطول $OB$؟",
};
export const RECALL_L1 = 'من النسب الثلاث نسبتان فيهما المجهول وثلاثة أطوال معلومة.';
function onMiss(game, stepId, k) {
  const j = JUDGED[stepId];
  if (!j || !LIGHT[stepId]) return null;
  const out = { light: LIGHT[stepId] };
  if (k >= 2) out.recall = RECALL_L1;
  const t = last(game, stepId);
  const wrongSide =
    t != null &&
    t.knot != null &&
    STEPS[stepId].back != null &&
    equal(abs(t.knot), abs(j.right)) &&
    compare(t.knot, '0') * compare(j.right, '0') < 0;
  if (k === 2 && wrongSide)
    out.say = `الوتد $${j.names.C}$ ${whereOf(j.OC)}، والوتد $${j.names.D}$ ${whereOf(t.knot)}.`;
  if (k >= 3) out.say = ASK[stepId];
  game.lightRows?.(out.light);
  if (out.recall && typeof game.set === 'function') {
    const card = Array.isArray(game.state?.recall) ? game.state.recall : [];
    if (!card.includes(out.recall)) game.set({ recall: [...card, out.recall].slice(-3) });
  }
  if (out.say) game.say?.(out.say, 7);
  return out;
}

/**
 * THE EVIDENCE of a stage for its forge (`story.evidence(game, stageId) → rows`, the shared contract § 5): every judged
 * try of the stage, as two lines through a vertex — his misses first, as the world logged them (design §3.1 R1, R2;
 * §3.2 X1). A row: { id, step, names, len: { OA, OB, OC, OD } (signed), points (the five, exact), fact (the world's),
 * ratiosEqual, sameOrder, parallel (exact, `converse`) }. The forges' agent forms the mirror's cases from them.
 */
function evidence(game, stageId) {
  const rows = [];
  for (const [step, j] of Object.entries(JUDGED)) {
    if (j.stage !== stageId) continue;
    triesOf(game, step).forEach((t, i) => {
      if (t.knot == null) return;
      const OD = write(t.knot);
      const P = POINTS[stageId];
      const nm = j.names;
      rows.push({
        id: `${step}:${i}`,
        step,
        names: nm,
        len: { OA: j.OA, OB: j.OB, OC: j.OC, OD },
        points: {
          [nm.O]: P[nm.O],
          [nm.A]: P[nm.A],
          [nm.B]: P[nm.B],
          [nm.C]: P[nm.C],
          [nm.D]: STEPS[step].plants ? plantedAt(step, OD) : P[nm.D],
        },
        fact: t.fact,
        ...converse({ a: j.OA, b: j.OB, x: j.OC, y: OD }),
      });
    });
  }
  return rows;
}

// ───────────────────────────── the mission « طريق الحجارة » (§4) ─────────────────────────────

const STAKES = Object.keys(PL.stakes);
/** The stake whose ratio is right but stands on the other side of O (🔁's order) — E. */
export const MISSION_ORDER = STAKES.find((s) => {
  const c = converse({ a: PL.OA, b: PL.OB, x: PL.OC, y: PL.stakes[s] });
  return c.ratiosEqual && !c.sameOrder;
});
/** The stake whose ratio differs from OC/OA, yet rounds like it to 0,1 (🧭's exact comparison) — F. */
export const MISSION_ROUND = STAKES.find(
  (s) => !converse({ a: PL.OA, b: PL.OB, x: PL.OC, y: PL.stakes[s] }).ratiosEqual,
);
const R1 = over(MI.OC, MI.OA);
const RATIO = (s) => over(MI[`O${s}`], MI.OB);
const frac = (a, b) => ({ frac: { n: a, d: b } });

/** The schematic figure of the card (not to scale — the card says so): the two roads, the old road, the stakes. */
const MISSION_FIGURE = {
  points: Object.fromEntries(Object.entries(POINTS.plateau).map(([k, [u, v]]) => [k, [approx(u), approx(v)]])),
  segments: [
    { from: 'C', to: 'A' },
    { from: 'D', to: 'B' },
    { from: 'A', to: 'B', tone: 'rose', bold: true },
  ],
  // F and D stand 8 m apart on the same road: F's name on the road's other side from D's (the final pass, 2026-11-29:
  // « F » sat on the road between its point and D)
  labels: { F: 'nw', D: 'se' },
  ariaLabel: 'طريقان يتقاطعان عند البئر O، والطريق القديم (AB)، والأوتاد D و E و F',
};

const MISSION = {
  title: 'بطاقة المهمّة — طريق الحجارة',
  lead: [
    `طريقان مستقيمان يتقاطعان عند البئر $O$. الطريق القديم $(AB)$. البنّاؤون يريدون من بوّابة المقلع $C$ طريقًا يوازي $(AB)$، وغرسوا ثلاثة أوتاد $D$ و $E$ و $F$. ${['OA', 'OC', 'OB', 'OD', 'OE', 'OF'].map((s) => `$${s} = ${n(MI[s])}$ م`).join('، ')}.`,
  ],
  figure: MISSION_FIGURE,
  /** The three ratios on ONE row of the card (the world's `mission.row`): five lines one under the other did not fit. */
  row: 3,
  lines: () => [
    line([frac('OC', 'OA'), '=', fractionBox('r1n', 'r1d', { w: 2 })]),
    line([frac('OD', 'OB'), '=', frac('OE', 'OB'), '=', fractionBox('r2n', 'r2d', { w: 2 })]),
    line([frac('OF', 'OB'), '=', fractionBox('r3n', 'r3d', { w: 2 })]),
    line(
      [
        `الطريق الذي يوازي ${ltr('(AB)')} هو`,
        choiceBox(
          'road',
          'الطريق',
          STAKES.map((s) => ({ id: `C${s}`, text: `(C${s})` })),
          { dir: 'ltr' },
        ),
      ],
      'rtl',
    ),
    // one line asks ONE thing (play.md §3): the two other stakes, each on its own line
    line(
      [
        'الوتد',
        choiceBox(
          'order',
          'الوتد',
          STAKES.map((s) => ({ id: s, text: s })),
        ),
        'ليس بالترتيب نفسه.',
      ],
      'rtl',
    ),
    line(
      [
        'الوتد',
        choiceBox(
          'cross',
          'الوتد',
          STAKES.map((s) => ({ id: s, text: s })),
        ),
        'جداءاه المتصالبان مختلفان.',
      ],
      'rtl',
    ),
  ],
  /** 'ok', or a FACT about the first line that does not hold yet (shown after « تحقّق », never on the open card). */
  check(v) {
    const ratio = (k, num, den, value, where) => {
      const r = typedFrac(v[`${k}n`], v[`${k}d`]);
      if (r == null) return `${where}: املأ البسط والمقام.`;
      if (equal(r, value)) return null;
      if (equal(r, over(den.len, num.len)))
        return `${where}: النسبة طول من $O$ على طول من $O$ على المستقيم نفسه: $${num.seg}$ فوق $${den.seg}$.`;
      return `${where}: $${num.seg} = ${n(num.len)}$ و $${den.seg} = ${n(den.len)}$.`;
    };
    const L = (seg) => ({ seg, len: MI[seg] });
    const r =
      ratio('r1', L('OC'), L('OA'), R1, 'النسبة الأولى') ??
      ratio('r2', L('OD'), L('OB'), RATIO('D'), 'النسبة الثانية') ??
      ratio('r3', L('OF'), L('OB'), RATIO('F'), 'النسبة الثالثة');
    if (r) return r;
    const right = `C${MISSION_RIGHT}`;
    if (v.road !== right) {
      if (v.road === `C${MISSION_ORDER}`)
        return `السطر الثاني: على الشكل، $C$ من الجهة الأخرى لـ $O$ بالنسبة إلى $A$، و $${MISSION_ORDER}$ من جهة $B$.`;
      if (v.road === `C${MISSION_ROUND}`) {
        const f = RATIO(MISSION_ROUND);
        return `السطر الثاني: $${n(f)}$ و $${n(R1)} = \\dfrac{${MI[`O${MISSION_RIGHT}`]}}{${MI.OB}}$: مدوّرتين إلى $0{,}1$ تبدوان واحدة، $${n(rounded(f, 1))}$.`;
      }
      return 'السطر الثاني: اختر طريقًا من الطرق الثلاثة.';
    }
    if (v.order !== MISSION_ORDER) return 'السطر الثالث: على الشكل، أيّ وتد من جهة $B$؟';
    if (v.cross !== MISSION_ROUND)
      return 'السطر الرابع: $\\dfrac{OD}{OB}$ و $\\dfrac{OE}{OB}$ تساويان $\\dfrac{OC}{OA}$؛ وأيّ وتد نسبته غير ذلك؟';
    return 'ok';
  },
  /**
   * THE WORLD'S VERDICT, built (GAME_WORLD.md §2ter-4 `mission.build(vals)`: the world lays it with `game.buildOn`): the road he chose on line 4 is staked from C
   * and the rope carried from C, laid square to (AB), to its stake — a close shot on its end; built BEFORE the card's
   * fact, right or wrong (D16). No road chosen: nothing is built.
   */
  build(v) {
    const stake = typeof v?.road === 'string' ? v.road.slice(1) : null;
    if (!STAKES.includes(stake)) return null;
    return {
      segments: [{ from: 'C', to: stake, kind: 'road' }],
      ropes: [{ kind: 'carry', from: 'C', ref: ['A', 'B'], to: stake }],
      shot: stake,
    };
  },
};

export const STORY = {
  /** The docks this story plays (`logic.js › STAGE_IDS`): docks 3 and 4 keep their scenery only. */
  stages: ['field', 'workshop', 'plateau'],
  /** The felucca's two legs (`run.js`): `legs[i]` sails from dock i to the route's next dock (0 → 1, 1 → 4). */
  legs: LEGS,
  /** The forge played at each stage's table (`forges.js`, wave 2) — also the `forge` step of each ground. */
  forges: { field: K1, workshop: K2 },
  ground: GROUND,
  text: STORY_TEXT,
  mission: MISSION,
  recall,
  onMiss,
  evidence,
  /** On arriving at a stage: one sentence of the robot. Run twice, it says it twice — nothing more. */
  onArrive(game, id) {
    if (ARRIVE[id]) game.say(ARRIVE[id], 6);
  },
  afterKey: {
    [K1]: (game) => game.say(SAY.key1, 6),
    [K2]: (game) => game.say(SAY.key2, 6),
  },
};
