// The walks of lesson `aksiya-talis` « الخاصية العكسية لخاصية طالس وإثبات التوازي », lesson 2 of the world « الأهرامات »
// (`nile-pyramids`) — a DESCRIPTOR for lib/lessonWalk (README there): only what the lesson's files cannot say. Every
// number it plants, types or expects comes from the screen or from the lesson's own data as the library loads it
// (`ctx.L`: the story's grounds — their givens and the points the world draws —, the card's lead and figure, a forge's
// case, a trainer's question, a board station) and is computed HERE with the walk's own exact arithmetic
// (lib/lessonWalk/worlds/exact.mjs) — never typed, never read from a lesson's answer (`math.js › NUMBERS`,
// `story.js › RIGHT_KNOTS` / `MISSION_RIGHT`, `trainer.js › solution`, a row's `parallel`: defects.md C1).
//
// The story is played by `worlds/nilePyramids.mjs` on the story's OWN grounds (its three docks: field, yard, plateau):
//   field    AM measured by the rope (35) · N planted at the knot of the ratio upside down first (AM × AB / AC, 22:
//            short of the bank), then at AM × AC / AB (56) · AP measured behind A (15) · Q planted on the bank's side
//            first (+24: past the first canal, the side fact), then behind A (−24) · forge 🔁 at the table (kind
//            `stake`, mode `plant`)
//   leg 0    the felucca's buoys (`run`: bare calculations)
//   yard     OC (38) · OD (45), the apprentice's track judged at the tie (« over ») · D′ planted at OC × OB / OA (57) ·
//            forge 🧭 (`stake` · `extend`)
//   leg 1
//   plateau  the mission card at O « طريق الحجارة »: the road (CF) first (`missionWrong`: the world stakes it and the
//            rope passes by), then the card computed from its lead and its figure (`mission`) → the end
// The experiment kind `stake` is played by `worlds/nilePyramidsStake.mjs` (registered in experiments.mjs); the board's
// three VERDICT stations (cards in words) by the word-card branch of `lib/lessonWalk/board.mjs`, its product station by
// the figure branch — both read `board[stationId](step)` below.
// WRITTEN 2026-11-29, WALKED the same night (docs/reports/gates/UNIT9_L2_WALKS.md). Run, ONE part at a time:
//   E2E_SIZE=1366x768 node apps/web/e2e/lesson.mjs aksiya-talis story /tmp/l2   (then hub, trainer, board, launch;
//   sitting alone, once)
// The board's tent stations said « قضيب », a noun the pyramids' text rules forbid: now « خيط », and the board walk reads
// the world's text rules (lib/lessonWalk/board.mjs, 2026-11-29).
import { cmp, eq, mul, q, write } from '../lib/lessonWalk/worlds/exact.mjs';

const div = (a, b) => mul(a, { n: q(b).d, d: q(b).n });
const toF = (x) => Number(q(x).n) / Number(q(x).d);
/** A point of the lesson's data ([u, v] as exact text, or already drawn as numbers) as numbers. */
const P = (p) => p.map((x) => (typeof x === 'number' ? x : toF(x)));
const dot = (a, b, o) => (a[0] - o[0]) * (b[0] - o[0]) + (a[1] - o[1]) * (b[1] - o[1]);
const distOf = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** The length of a given segment of a ground (`ground.given`: what the register writes on arrival). */
const givenOf = (ground, seg) => {
  const g = ground.given.find((x) => x.seg === seg);
  if (!g) throw new Error(`the walk finds no given ${seg} on the ground`);
  return g.len;
};
/** A whole knot from an exact length (the rope ties on whole metres): the nearest one. */
const knotOf = (x) => Math.round(toF(x));
/** A fraction in two whole boxes, lowest terms. */
const fracBoxes = (x, n, d) => ({ [n]: String(q(x).n), [d]: String(q(x).d) });
/** The number after `re` in a sentence (« $OA = 65$ » → '65'). */
const numAfter = (text, re) => {
  const m = new RegExp(`${re.source}\\s*(\\d+(?:[.,]\\d+)?)`).exec(text);
  if (!m) throw new Error(`the walk finds no number after ${re} in « ${text.slice(0, 80)} »`);
  return m[1].replace('.', ',');
};

// ───────────────────────── the walk's own law of two lines through a vertex ─────────────────────────

/** (CD) ∥ (AB) for signed abscissas (negative: across the vertex): c / OA = d / OB, exactly. */
const parallelOf = (OA, OB, c, d) => eq(div(c, OA), div(d, OB));
/** The signed abscissa of a stake X on the line of `ref` from the vertex V, its length `len`, read on the drawing. */
const signedOn = (pts, V, ref, X, len) => (dot(P(pts[X]), P(pts[ref]), P(pts[V])) < 0 ? mul(len, '-1') : q(len));
/** A placement of the forges (lengths as text, sides as `beyondC` / `beyondD`) → (CD) ∥ (AB)? */
const figParallel = (f) =>
  parallelOf(f.OA, f.OB, f.beyondC ? mul(f.OC, '-1') : q(f.OC), f.beyondD ? mul(f.OD, '-1') : q(f.OD));

// ───────────────────────── a calculation of the river, of « تدرّب », of the practice ladder ─────────────────────────

/** `\dfrac{A}{B} = \dfrac{C}{D}` with ONE \square, or `a \times b`: the value the box needs, exactly. */
function boxValue(tex) {
  const t = String(tex ?? '')
    .replace(/\\displaystyle\s*/g, '')
    .replace(/\{,\}/g, ',')
    .replace(/\s+/g, '');
  const prod = /^(\d+(?:,\d+)?)\\times(\d+(?:,\d+)?)$/.exec(t);
  if (prod) return mul(prod[1], prod[2]);
  const m = /^\\dfrac\{([^{}]+)\}\{([^{}]+)\}=\\dfrac\{([^{}]+)\}\{([^{}]+)\}$/.exec(t);
  if (!m) throw new Error(`the walk reads only « a/b = c/d » with one box, or « a × b », not « ${tex} »`);
  const terms = m.slice(1, 5);
  const at = terms.indexOf('\\square');
  if (at < 0 || terms.filter((x) => x === '\\square').length !== 1) throw new Error(`one box in « ${tex} »`);
  const [a, b, c, d] = terms;
  // a·d = b·c, the box one of the four
  if (at === 0) return div(mul(b, c), d);
  if (at === 1) return div(mul(a, d), c);
  if (at === 2) return div(mul(a, d), b);
  return div(mul(b, c), a);
}
/** A buoy (or a tap) is right? — ONE bare calculation, its box computed here; no letter, no figure. */
function buoy(ask, tex, gate) {
  const t = String(tex ?? '').replace(/\\[a-z]+/g, '');
  if (/[A-Z]/.test(t)) throw new Error(`the walk reads only bare calculations, not ${tex}`);
  return eq(boxValue(tex), q(String(gate)));
}

// ───────────────────────── « صحيح أم خطأ؟ علّل »: a reason that proves ─────────────────────────

/** The value of « \dfrac{a}{b} », « a \times b » or a number, exactly (null when it holds a letter). */
function valueOf(x) {
  const s = String(x).replace(/\{,\}/g, ',').replace(/\s+/g, '');
  const f = /^\\dfrac\{(\d+(?:,\d+)?)\}\{(\d+(?:,\d+)?)\}$/.exec(s);
  if (f) return div(f[1], f[2]);
  const p = /^(\d+(?:,\d+)?)\\times(\d+(?:,\d+)?)$/.exec(s);
  if (p) return mul(p[1], p[2]);
  if (/^\d+(?:,\d+)?$/.test(s)) return q(s);
  return null;
}
/**
 * A reason proves the statement when it writes its facts as formulas and each holds — every « = » between two values
 * equal, every « \neq » between two values different (computed here). A reason with no formula states nothing that can
 * be checked: it proves nothing.
 */
function reasonTrue(text) {
  const formulas = [...String(text).matchAll(/\$([^$]+)\$/g)].map((x) => x[1]);
  if (!formulas.length) return false;
  for (const f of formulas) {
    const groups = f.split('\\neq').map((g) => g.split('=').map(valueOf));
    if (groups.flat().some((v) => v == null)) continue; // letters: the statement's own writing, not a number
    for (const g of groups) if (!g.every((v) => eq(v, g[0]))) return false;
    for (let k = 1; k < groups.length; k += 1) if (eq(groups[k - 1].at(-1), groups[k][0])) return false;
  }
  return true;
}

// ───────────────────────── the board: a verdict read off its figure ─────────────────────────

const labelsOf = (step) => {
  const out = {};
  for (const x of step.figure.segments) {
    if (Array.isArray(x) || x.label == null || x.label === '?') continue;
    out[x.from + x.to] = String(x.label);
    out[x.to + x.from] = String(x.label);
  }
  return out;
};
/** A card that says NO (« لا يوازي … », « غير متوازيين ») — the walk reads the words as a student does. */
const saysNo = (card) => /^(لا|غير)\s/.test(String(card).trim());
/**
 * The verdict of a figure station: V the vertex, [A, C] on one line, [B, D] on the other, the reference (AB) and the cut
 * (CD) — the lengths as the figure writes them, each stake's side as the figure draws it.
 */
const verdictOf = (V, A, C, B, D) => (s) => {
  const l = labelsOf(s);
  const pts = s.figure.points;
  const c = signedOn(pts, V, A, C, l[V + C]);
  const d = signedOn(pts, V, B, D, l[V + D]);
  const yes = parallelOf(l[V + A], l[V + B], c, d);
  const card = s.options.find((o) => saysNo(o) !== yes);
  if (card == null) throw new Error(`${s.id}: no card says « ${yes ? 'parallel' : 'not parallel'} »`);
  return card;
};

/** The last step of each forge, computed from the numbers it shows (its case `use.make()`). */
const USE = {
  // 🔁 the butterfly through K: the order (both stakes across K, as the step's figure draws them), the two ratios from K
  // as the lengths are written, the reason that is true — two ratios equal AND the order
  'al-aksiya': (u) => ({
    order: 'same',
    an: String(u.KG),
    ad: String(u.KE),
    bn: String(u.KH),
    bd: String(u.KF),
    why: eq(div(u.KG, u.KE), div(u.KH, u.KF)) ? 'two' : 'third',
  }),
  // 🧭 the nested figure: the two ratios, the two cross products, the verdict they give, the reason that is the products'
  'muqarana-madbuta': (u) => {
    const [p1, p2] = [mul(u.AM, u.AC), mul(u.AB, u.AN)];
    return {
      an: String(u.AM),
      ad: String(u.AB),
      bn: String(u.AN),
      bd: String(u.AC),
      p1: write(p1),
      p2: write(p2),
      par: eq(p1, p2) ? 'yes' : 'not',
      why: 'cross',
    };
  },
};

/** The mission card's figure, kept when the story's first planting reads the lesson (the card's sides are drawn). */
let MISSION_FIGURE = null;
const remember = (ctx) => {
  MISSION_FIGURE ??= ctx.L.lesson.story.mission.figure;
};

export default {
  id: 'aksiya-talis',
  uid: 9880,
  // the words of each key's name that no screen shows before its tablet (its tablet's title is always added; the
  // lesson's own title « الخاصية العكسية لخاصية طالس وإثبات التوازي » stands on the title screen and is excepted by the
  // library). Not « بالترتيب نفسه »: 🔁's tiles write it (the rule he builds), and the tiles are read against these words.
  forbidden: {
    'al-aksiya': ['الخاصية العكسية', 'العكسية لخاصية'],
    'muqarana-madbuta': ['مقارنة مضبوطة', 'المضبوطة', 'المتصالب'],
  },
  // ── the story's grounds: the knots planted, the last one the right one, each from the givens and the drawing ──
  plants: {
    // N on (AC): first the ratio upside down (AM × AB / AC — short of the bank), then AM × AC / AB
    plantN: (ctx) => {
      remember(ctx);
      const g = ctx.L.lesson.story.ground.field;
      const [AB, AC] = [givenOf(g, 'AB'), givenOf(g, 'AC')];
      const AM = String(Math.round(distOf(P(g.points.A), P(g.points.M))));
      return [knotOf(div(mul(AM, AB), AC)), knotOf(div(mul(AM, AC), AB))];
    },
    // Q on (AC) for P behind A: the right length on the bank's side first (the side fact), then behind A
    plantQ: (ctx) => {
      remember(ctx);
      const g = ctx.L.lesson.story.ground.field;
      const [AB, AC] = [givenOf(g, 'AB'), givenOf(g, 'AC')];
      const AP = String(Math.round(distOf(P(g.points.A), P(g.points.P))));
      const p = signedOn(g.points, 'A', 'B', 'P', AP);
      const right = knotOf(div(mul(p, AC), AB));
      return [-right, right];
    },
    // D′ on (OD) of the yard: OC × OB / OA, on the side of B (C stands on the side of A)
    plantD2: (ctx) => {
      remember(ctx);
      const g = ctx.L.lesson.story.ground.workshop;
      const [OA, OB] = [givenOf(g, 'OA'), givenOf(g, 'OB')];
      const OC = String(Math.round(distOf(P(g.points.O), P(g.points.C))));
      const c = signedOn(g.points, 'O', 'A', 'C', OC);
      return [knotOf(div(mul(c, OB), OA))];
    },
  },
  // the final mission « طريق الحجارة », from its card's lead (the lengths) and its figure (the sides): line 1 OC / OA in
  // lowest terms; lines 2–3 the stakes' ratios as the card's lengths; the road is the stake whose ratio is OC / OA AND
  // which stands across O as C does; the other two: the one on the wrong side, the one whose cross products differ
  mission: (lead) => {
    const t = lead.replace(/\$/g, '');
    const L = Object.fromEntries(
      ['OA', 'OC', 'OB', 'OD', 'OE', 'OF'].map((s) => [s, numAfter(t, new RegExp(`${s} =`))]),
    );
    const pts = MISSION_FIGURE?.points;
    if (!pts) throw new Error('the mission: the walk has not read the card’s figure (plants run first)');
    const across = (X, ref) => dot(P(pts[X]), P(pts[ref]), P(pts.O)) < 0;
    const c = across('C', 'A') ? mul(L.OC, '-1') : q(L.OC);
    const stakes = ['D', 'E', 'F'].map((X) => ({
      X,
      d: across(X, 'B') ? mul(L[`O${X}`], '-1') : q(L[`O${X}`]),
      ratio: eq(mul(L.OC, L.OB), mul(L[`O${X}`], L.OA)),
    }));
    const road = stakes.find((s) => parallelOf(L.OA, L.OB, c, s.d));
    const order = stakes.find((s) => s.ratio && s !== road);
    const cross = stakes.find((s) => !s.ratio);
    if (!road || !order || !cross)
      throw new Error('the mission: the walk finds no road, no wrong side or no other ratio');
    return {
      ...fracBoxes(div(L.OC, L.OA), 'r1n', 'r1d'),
      r2n: L.OD,
      r2d: L.OB,
      r3n: L.OF,
      r3d: L.OB,
      road: `C${road.X}`,
      order: order.X,
      cross: cross.X,
    };
  },
  // first the road of the stake whose ratio only ROUNDS like OC / OA: the world stakes it, the rope passes by
  missionWrong: (v) => ({ ...v, road: `C${v.cross}` }),
  // ── the forges: what the world does with a case — the carried rope reaches (AB) / the lines never meet ──
  truth: {
    'al-aksiya': (c) => figParallel(c.fig),
    'muqarana-madbuta': (c) => figParallel(c.fig),
  },
  // the false rule each forge plays first: 🔁 the third ratio, in order (refuted on the rope's second landing); 🧭 the
  // ratios rounded to 0,1 (refuted on X2)
  falseTiles: {
    'al-aksiya': ['eq:third', 'where:order'],
    'muqarana-madbuta': ['how:tenth'],
  },
  use: USE,
  // the first wrong last step of each forge (design §8): 🔁 line 1 « not in the same order »; 🧭 line 5 « parallel »
  useWrong: {
    'al-aksiya': (u) => ({ ...USE['al-aksiya'](u), order: 'not' }),
    'muqarana-madbuta': (u) => ({ ...USE['muqarana-madbuta'](u), par: 'yes' }),
  },
  // ── « تدرّب »: each form answered from what its prompt and its figure GIVE (`f`: OA = a, OB = b, the signed c, d) ──
  solve: {
    nisbatan: (x) => ({
      ...fracBoxes(div(q(x.f.c).n < 0n ? mul(x.f.c, '-1') : x.f.c, x.f.a), 'n1', 'd1'),
      ...fracBoxes(div(q(x.f.d).n < 0n ? mul(x.f.d, '-1') : x.f.d, x.f.b), 'n2', 'd2'),
    }),
    tartib: (x) => ({ order: cmp(x.f.c, '0') === cmp(x.f.d, '0') ? 'same' : 'other' }),
    burhan: (x) => {
      const abs = (y) => (cmp(y, '0') < 0 ? mul(y, '-1') : q(y));
      return {
        order: cmp(x.f.c, '0') === cmp(x.f.d, '0') ? 'same' : 'other',
        ...fracBoxes(div(abs(x.f.c), x.f.a), 'n1', 'd1'),
        ...fracBoxes(div(abs(x.f.d), x.f.b), 'n2', 'd2'),
        verdict: parallelOf(x.f.a, x.f.b, x.f.c, x.f.d) ? 'parallel' : 'apart',
      };
    },
    adam: (x) => {
      const abs = (y) => (cmp(y, '0') < 0 ? mul(y, '-1') : q(y));
      const [p1, p2] = [mul(abs(x.f.c), x.f.b), mul(abs(x.f.d), x.f.a)];
      return {
        ...fracBoxes(div(abs(x.f.c), x.f.a), 'n1', 'd1'),
        ...fracBoxes(div(abs(x.f.d), x.f.b), 'n2', 'd2'),
        p1: write(p1),
        p2: write(p2),
        verdict: eq(p1, p2) ? 'parallel' : 'apart',
        reason: 'cross',
      };
    },
    // D on (VB) so that (CD) ∥ (AB): VD = VC × VB / VA, on the side of B when C is on the side of A (D is not given)
    mawdi: (x) => {
      const d = div(mul(x.f.c, x.f.b), x.f.a);
      return { x: write(cmp(d, '0') < 0 ? mul(d, '-1') : d), side: cmp(d, '0') < 0 ? 'far' : 'near' };
    },
    arba: (x) => ({ count: String(x.placements.filter((p) => parallelOf(x.f.a, x.f.b, p.c, p.d)).length) }),
  },
  reasonTrue,
  // a tap of « تدرّب » and a wave of the practice ladder: the same calculations as the buoys
  gate: Object.fromEntries(['stake', 'reduce', 'product', 'expand'].map((t) => [t, (x, n) => buoy(x.say, x.tex, n)])),
  // a buoy of the felucca's legs and of the practice levels (lib/lessonWalk/gateRun.mjs)
  run: buoy,
  // the board: the three verdicts read off their figures (word cards), the product the pupil's must be compared with
  board: {
    tent: verdictOf('S', 'A', 'M', 'B', 'N'),
    bar: verdictOf('S', 'A', 'M', 'B', 'N'),
    pipes: verdictOf('O', 'A', 'C', 'B', 'D'),
    // OC × OB is written in the text; the product it is compared with is OA × OD (the cross partner)
    rounded: (s) => {
      const l = labelsOf(s);
      return mul(l.OA, l.OD);
    },
  },
  // the learning net gives this lesson TWO tools with a family (launchkit.test.js; the walk of 2026-11-29 met two in
  // the bag): the triangle's ratios of 3AM first (core), then the equal fractions of 3AM (support) — as lesson 1
  launch: {
    scenario: 'pair',
    tools: [
      {
        item: '3am.m2.r03',
        name: 'النسب في المثلث',
        year: 'من السنة الثالثة متوسط',
        home: 'تناسبية الأطوال في المثلث',
        homeSoon: true,
        memo: 4,
        second: 'write',
        // the very first question: a fourth proportional of a triangle with sides of 8 at most
        firstOk: (x) => x.calc?.op === 'fourth' && x.calc.b <= 8 && Number.isInteger((x.calc.b * x.calc.c) / x.calc.a),
      },
      {
        item: '3am.m1.r08',
        name: 'كسران متساويان',
        year: 'من السنة الثالثة متوسط',
        home: 'العمليات على الأعداد الناطقة',
        memo: 3,
        // the level-1 « equal » form is a SORT of three equalities
        second: 'sort',
        firstOk: () => true,
      },
    ],
  },
};
