// The walks of lesson `inshaat-talis` « إنشاءات هندسية وتطبيقات خاصية طالس », lesson 3 of the world « الأهرامات »
// (`nile-pyramids`) — a DESCRIPTOR for lib/lessonWalk (README there): only what the lesson's files cannot say. Every
// number it types or expects comes from the screen or from the lesson's own data as the library loads it (`ctx.L`:
// the story's grounds, the card's lead, a forge's case, a trainer's question, a board station) and is computed HERE with
// the walk's own exact arithmetic (lib/lessonWalk/worlds/exact.mjs) — never typed, never read from a lesson's answer
// (`math.js › NUMBERS`, `story.js › RIGHT_MISSION`, `trainer.js › solution`, a row's `truth`: defects.md C1).
//
// The story is played by `worlds/nilePyramids.mjs` on the story's OWN grounds (its three docks: field, river, plateau):
//   field    boundary [AB] measured by the rope (47) · the lot planted at the knot under 47/7, then the one over it
//            (`plants.lot`), the world frees him · forge 🪢 at the table (kind `construct`, mode `divide`)
//   leg 0    the felucca's buoys (`run`: bare calculations)
//   river    the bank measured (46) · forge ⚖️ (`construct` · `ratio`)
//   leg 2
//   plateau  forge 📏 (`construct` · `fourth`) · AB (6), AC (27) measured · BC « between the knots 27 and 28 » ·
//            the top view · the mission card at C: the marks exchanged first (`missionWrong` — its verdict figure), then
//            the card computed from its lead (`mission`) → the end
// The experiment kind `construct` is played by `worlds/nilePyramidsConstruct.mjs` (registered in experiments.mjs).
// Hooks written for THIS lesson and not yet in the library (README « Adding to the library »): the board's five
// length stations (`steps['board:…']` — the library's figure station reads its cards as whole numbers, this board's
// are decimals and a root), to move into lib/lessonWalk/board.mjs once they pass.
// WRITTEN 2026-11-29, walked the same day (docs/reports/gates/UNIT9_L3_WALKS.md). Run, ONE part at a time:
//   E2E_SIZE=1366x768 node apps/web/e2e/lesson.mjs inshaat-talis story /tmp/l3   (then hub, trainer, board, launch;
//   sitting alone, once)
import { cmp, eq, mul, q, sub, write } from '../lib/lessonWalk/worlds/exact.mjs';

const add = (a, b) => sub(a, mul(b, '-1'));
const div = (a, b) => mul(a, { n: q(b).d, d: q(b).n });
const abs = (a) => (cmp(a, '0') < 0 ? mul(a, '-1') : q(a));
/** n (a whole) = s² × f with f free of squares → [s, f]. */
function squareOut(n) {
  let s = 1n;
  let f = BigInt(n);
  for (let p = 2n; p * p <= f; p += 1n)
    while (f % (p * p) === 0n) {
      f /= p * p;
      s *= p;
    }
  return [s, f];
}
/** A fraction in two whole boxes, lowest terms. */
const fracBoxes = (x, n, d) => ({ [n]: String(q(x).n), [d]: String(q(x).d) });
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const subOf = (t, k) => `${t}${String(k).replace(/\d/g, (d) => SUB[d])}`;
/** The number after `re` in a sentence (« $AB = 6$ » → '6'). */
const numAfter = (text, re) => {
  const m = new RegExp(`${re.source}\\s*(\\d+(?:[.,]\\d+)?)`).exec(text);
  if (!m) throw new Error(`the walk finds no number after ${re} in « ${text.slice(0, 80)} »`);
  return m[1];
};
/** The fraction written after `name` (« \dfrac{SB}{SC} = \dfrac{7}{2} » → [7, 2]). */
const fracAfter = (text, num, den) => {
  const m = new RegExp(`\\\\dfrac\\{${num}\\}\\{${den}\\}\\s*=\\s*\\\\dfrac\\{(\\d+)\\}\\{(\\d+)\\}`).exec(text);
  if (!m) throw new Error(`the walk finds no ${num}/${den} in « ${text.slice(0, 80)} »`);
  return [Number(m[1]), Number(m[2])];
};

// ───────────────────────── the world's law, re-computed (design §3.1) ─────────────────────────

/**
 * A fan on [AB]: the world draws along the set-square's EDGE (gate B1, 2026-11-29) — the edge on (P_jB): the line
 * through each mark meets (AB) at L·s_k/s_join; the edge on (AB): it runs along (AB) and meets it nowhere (null).
 */
function fan(len, steps, join, square) {
  const L = q(len);
  const marks = steps.reduce((acc, o) => [...acc, add(acc.at(-1) ?? '0', String(o))], []);
  const meets = marks.map((s, i) => (i + 1 === join ? L : square === 'join' ? div(mul(L, s), marks[join - 1]) : null));
  const met = meets.filter((x) => x != null);
  const inside = met.filter((x) => cmp(x, '0') > 0 && cmp(x, L) < 0).sort(cmp);
  const cuts = [q('0'), ...inside, L];
  const parts = cuts.slice(1).map((x, i) => sub(x, cuts[i]));
  return {
    count: parts.length,
    equal: met.length === meets.length && parts.every((p) => eq(p, parts[0])),
    beyond: met.some((x) => cmp(x, L) > 0),
  };
}
/** Two parallels through A and B, marks of one unit (below is minus): (EF) meets (AB) at L·a′/(a′ − b′). */
function meet(len, a, b) {
  const sg = (x) => (x.side === 'down' ? -1 : 1) * x.count * x.unit;
  const [ta, tb] = [sg(a), sg(b)];
  return ta === tb ? null : div(mul(len, String(ta)), String(ta - tb));
}
/** The record's place, from A: L·p/(p + q) between A and B, L·p/(p − q) outside. */
const recordAt = (len, p, qq, where) => div(mul(len, String(p)), String(where === 'in' ? p + qq : p - qq));
/** A length as the world writes it (« 13,75 », « 6/7√41 ») → its square, exact. */
function squareOf(len) {
  const s = String(len).replace(/\s/g, '');
  const at = s.indexOf('√');
  if (at < 0) return mul(s, s);
  const k = s.slice(0, at) === '' ? q('1') : q(s.slice(0, at));
  return mul(mul(k, k), s.slice(at + 1));
}
/** A plan on two square rays: OF = OE × OK / OJ (J joined, K the other); the garden's shape when x = b·c/a. */
function planHeld(c) {
  const c2 = c.legs ? add(mul(c.legs[0], c.legs[0]), mul(c.legs[1], c.legs[1])) : squareOf(c.c);
  const k = c.join === 'C' ? div(c.b, c.a) : div(c.a, c.b);
  const x2 = {
    OF: mul(mul(k, k), c2),
    EF: mul(mul(sub('1', k), sub('1', k)), c2),
    DF: add(mul(c.b, c.b), mul(mul(k, k), c2)),
    OD: mul(c.b, c.b),
  }[c.read];
  return eq(x2, mul(mul(div(c.b, c.a), div(c.b, c.a)), c2));
}

// ───────────────────────── a calculation of the river, of « تدرّب », of the practice ladder ─────────────────────────

/** `\dfrac{A}{B}` → `(A)/(B)`, from the inside out. */
function defrac(s) {
  let t = s;
  for (let guard = 0; guard < 20 && t.includes('\\dfrac{'); guard += 1) {
    const at = t.lastIndexOf('\\dfrac{');
    const group = (from) => {
      let depth = 0;
      for (let i = from; i < t.length; i += 1) {
        if (t[i] === '{') depth += 1;
        if (t[i] === '}') depth -= 1;
        if (depth === 0) return i;
      }
      throw new Error(`the walk cannot read « ${s} »`);
    };
    const e1 = group(at + 6);
    const e2 = group(e1 + 1);
    t = `${t.slice(0, at)}(${t.slice(at + 7, e1)})/(${t.slice(e1 + 2, e2)})${t.slice(e2 + 1)}`;
  }
  return t;
}
/** The value of a bare calculation (numbers, + − × ÷, a fraction bar, a square), exactly. */
function value(tex) {
  const s = defrac(String(tex))
    .replace(/\\times/g, '*')
    .replace(/\\div/g, '/')
    .replace(/\\cdot/g, '*')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, '');
  const toks = s.match(/\d+(?:,\d+)?|[-+*/^()]/g) ?? [];
  if (toks.join('') !== s) throw new Error(`the walk reads only numbers and + − × ÷ ^ in « ${tex} »`);
  let i = 0;
  const atom = () => {
    const t = toks[i++];
    if (t === '(') {
      const v = expr();
      i += 1; // ')'
      return v;
    }
    if (t === '-') return mul(atom(), '-1');
    return q(t);
  };
  const power = () => {
    let v = atom();
    while (toks[i] === '^') {
      i += 1;
      const e = Number(toks[i++]);
      let r = q('1');
      for (let k = 0; k < e; k += 1) r = mul(r, v);
      v = r;
    }
    return v;
  };
  const term = () => {
    let v = power();
    while (toks[i] === '*' || toks[i] === '/') {
      const op = toks[i++];
      v = op === '*' ? mul(v, power()) : div(v, power());
    }
    return v;
  };
  const expr = () => {
    let v = term();
    while (toks[i] === '+' || toks[i] === '-') {
      const op = toks[i++];
      v = op === '+' ? add(v, term()) : sub(v, term());
    }
    return v;
  };
  return expr();
}
/**
 * A buoy (or a tap) is right? — ONE bare calculation (« أكمل » … « = \square », owner 2026-11-27): the left side computed
 * here; a root written on both sides (« \dfrac{3}{4} \times 8\sqrt{5} = \square\sqrt{5} ») leaves its coefficient. No
 * letter, no figure: a buoy that names a point is refused here.
 */
function buoy(ask, tex, gate) {
  const t = String(tex ?? '')
    .replace(/\\displaystyle\s*/g, '')
    .replace(/\{,\}/g, ',')
    .trim();
  if (/[A-Z]/.test(t.replace(/\\[a-z]+/g, ''))) throw new Error(`the walk reads only bare calculations, not ${t}`);
  const [lhs, rhs] = t.split('=');
  const root = /\\sqrt\{(\d+)\}/.exec(rhs ?? '');
  if (!rhs || !rhs.includes('\\square')) throw new Error(`the walk cannot read the buoy « ${ask} » ${t}`);
  const left = root ? lhs.replace(new RegExp(`\\\\sqrt\\{${root[1]}\\}`, 'g'), '') : lhs;
  const g = /\\dfrac/.test(String(gate)) ? value(gate) : q(String(gate));
  return eq(value(left), g);
}

// ───────────────────────── « صحيح أم خطأ؟ علّل » ─────────────────────────

/** A statement of « تدرّب » is true? — its own numbers, the world's law (as plain text: `$` gone). */
function statement(text) {
  const t = String(text);
  let m = /إلى (\d+) قطع متقايسة نعيّن (\d+) خطوات(?:، وعدد الموازيات (\d+))?/.exec(t);
  if (m) return Number(m[2]) === Number(m[1]) && m[3] != null && Number(m[3]) === Number(m[1]) - 1;
  if (/بفتحة مدوّر أخرى/.test(t)) return /تبقى/.test(t);
  m = /\\dfrac\{MA\}\{MB\} = \\dfrac\{(\d+)\}\{(\d+)\}/.exec(t);
  if (m && /من \[AB\]/.test(t)) {
    const [p, qq] = [Number(m[1]), Number(m[2])];
    const w = /إذن \\dfrac\{AM\}\{AB\} = \\dfrac\{(\d+)\}\{(\d+)\}/.exec(t);
    if (w) return eq(`${w[1]}/${w[2]}`, `${p}/${p + qq}`);
    // a point of [AB]: (EF) cuts (AB) between A and B exactly when the marks stand on opposite sides
    return /جهتين مختلفتين/.test(t);
  }
  m = /\\dfrac\{(\d+)\}\{(\d+)\} = \\dfrac\{(\d+)\}\{x\} ، إذن x = (.+)$/.exec(t);
  if (m) return eq(value(m[4]), div(mul(m[2], m[3]), m[1]));
  throw new Error(`the walk cannot judge « ${t.slice(0, 80)} »`);
}
/**
 * A reason proves the statement when it writes its facts as formulas and every equality between numbers in them holds
 * (computed here). A reason that writes no formula states nothing that can be checked: it proves nothing.
 */
function reasonTrue(text) {
  const formulas = [...String(text).matchAll(/\$([^$]+)\$/g)].map((x) => x[1]);
  if (!formulas.length) return false;
  for (const f of formulas) {
    const sides = f.split('=');
    if (sides.length < 2) continue;
    let vals;
    try {
      vals = sides.map((x) => value(x));
    } catch {
      continue; // an equality of letters (« \dfrac{AM_1}{AB} = \dfrac{1}{5} ») is the statement's own, not a number
    }
    if (!vals.every((v) => eq(v, vals[0]))) return false;
  }
  return true;
}

// ───────────────────────── the board: a station that asks a length (decimals, a root) ─────────────────────────

const labelsOf = (step) => {
  const out = {};
  for (const x of step.figure.segments) {
    if (x.label == null || x.label === '?') continue;
    out[x.from + x.to] = String(x.label);
    out[x.to + x.from] = String(x.label);
  }
  return out;
};
/** A length of a card: { k, r } = k√r (r = 1 for a rational). */
function lengthOf(text) {
  const s = String(text).replace(/\s/g, '');
  const at = s.indexOf('√');
  if (at < 0) return { k: q(s), r: 1n };
  const [o, f] = squareOut(s.slice(at + 1));
  return { k: mul(at ? q(s.slice(0, at)) : q('1'), String(o)), r: f };
}
const sameLength = (a, b) => a.r === b.r && eq(a.k, b.k);
/** The station's length, from what its figure writes and its text gives (never its `answer`). */
const BOARD = {
  // a fence of AB cut into n equal parts by n equal steps on a ray: AM1 = AB / n
  fence: (s) => {
    const n = Object.keys(s.figure.points).filter((p) => /^P\d+$/.test(p)).length;
    return { k: div(labelsOf(s).AB, String(n)), r: 1n };
  },
  // a lamp M of [PQ] with MP / MQ = p / q: PM = PQ × p / (p + q)
  road: (s) => {
    const [p, qq] = fracAfter(s.text, 'MP', 'MQ');
    return { k: recordAt(labelsOf(s).PQ, p, qq, 'in'), r: 1n };
  },
  // a tank N outside [PQ] with NP / NQ = p / q: PN = PQ × p / (p − q)
  tank: (s) => {
    const [p, qq] = fracAfter(s.text, 'NP', 'NQ');
    return { k: abs(recordAt(labelsOf(s).PQ, p, qq, 'out')), r: 1n };
  },
  // two rays from O, (DF) ∥ (CE): OF = OD × OE / OC
  plan: (s) => {
    const l = labelsOf(s);
    return { k: div(mul(l.OD, l.OE), l.OC), r: 1n };
  },
  // a right triangle at A: BC = √(AB² + AC²)
  yard: (s) => {
    const l = labelsOf(s);
    const sq = add(mul(l.AB, l.AB), mul(l.AC, l.AC));
    if (q(sq).d !== 1n) throw new Error('the yard: the legs are whole');
    const [o, f] = squareOut(q(sq).n);
    return { k: q(String(o)), r: f };
  },
};
/** The station played: a wrong card proved by the figure, « again », the card computed here. */
const askLength =
  (id) =>
  async ({ page, check, expect, shot, clean, step }) => {
    const want = BOARD[id](step);
    const right = step.options.filter((o) => sameLength(lengthOf(o), want));
    const wrong = step.options.find((o) => !sameLength(lengthOf(o), want));
    expect(
      right.length === 1 && wrong != null,
      `${id}: ONE card is the length asked — computed here from the figure (${step.options.join(' · ')})`,
    );
    const shown = await page.$$eval('[data-cs-ask-option]', (els) => els.map((e) => e.dataset.csAskOption));
    expect(shown.join('|') === step.options.join('|'), `${id}: the cards on the board are ${step.options.join(' · ')}`);
    check((await page.locator('[data-cs-figure]').count()) === 1, `${id}: the station draws its figure`);
    await clean(`${id}-open`);
    await shot(`ask-${id}-open`);
    await page.click(`[data-cs-ask-option="${wrong}"]`);
    await page.click('[data-cs-ask-check]');
    const look = await page.getAttribute('[data-cs-ask-result]', 'data-cs-ask-result');
    const said = (await page.textContent('[data-cs-ask-result]')) ?? '';
    expect(look === 'look', `${id}: a wrong card (${wrong}) is answered by the figure's proof (${look})`);
    check(!/خطأ|خاطئ/.test(said), `${id}: the proof never says « wrong »`);
    await clean(`${id}-look`);
    await shot(`ask-${id}-look`);
    await page.click('[data-cs-ask-again]');
    await page.click(`[data-cs-ask-option="${right[0]}"]`);
    await page.click('[data-cs-ask-check]');
    expect(
      (await page.getAttribute('[data-cs-ask-result]', 'data-cs-ask-result')) === 'right',
      `${id}: the card ${right[0]} is the length asked`,
    );
    await clean(id);
    await shot(`ask-${id}`);
  };

/** The last step of each forge, computed from the numbers it shows (its case `use.make()`). */
const USE = {
  // 🪢 [GH] into n: n steps, the last mark P_n joined, n − 1 parallels, GM_k / GH = k / n, GM_k = k / n × GH
  'taqsim-qita': (u) => ({
    count: String(u.n),
    join: subOf('P', u.n),
    par: String(u.n - 1),
    ...fracBoxes(div(String(u.k), String(u.n)), 'fn', 'fd'),
    gm: write(mul(div(String(u.k), String(u.n)), u.seg.len)),
  }),
  // ⚖️ [RT]: K inside (p and q marks, opposite sides, RK = RT·p/(p+q)); L outside (the same side, past the smaller term)
  'nuqtat-nisba': (u) => ({
    kr: String(u.K.p),
    kt: String(u.K.q),
    ks: 'opp',
    rk: write(recordAt(u.RT, u.K.p, u.K.q, 'in')),
    ls: 'same',
    lw: u.L.p > u.L.q ? 'afterT' : 'beforeR',
    rl: write(abs(recordAt(u.RT, u.L.p, u.L.q, 'out'))),
  }),
  // 📏 E joined to C, x = b·c / a; h² = l1² + l2², h = s√f, k × h = (k·s)√f
  'insha-tul': (u) => {
    const h2 = add(mul(u.legs[0], u.legs[0]), mul(u.legs[1], u.legs[1]));
    const [o] = squareOut(q(h2).n);
    return {
      join: 'C',
      x: write(div(mul(u.b, u.c), u.a)),
      h2: write(h2),
      hc: String(o),
      ...fracBoxes(mul(u.k, String(o)), 'pn', 'pd'),
    };
  },
};

export default {
  id: 'inshaat-talis',
  uid: 9870,
  // the words of each key's name that no screen shows before its tablet (its tablet's title is always added; the
  // lesson's own title « …(تقسيم قطعة مستقيم) » stands on the title screen and is excepted by the library)
  forbidden: {
    'taqsim-qita': ['متقايسة', 'تقسيم قطعة إلى'],
    'nuqtat-nisba': ['بنسبة معلومة', 'تقسم قطعة بنسبة'],
    'insha-tul': ['طولها معلوم', 'الرابع المتناسب'],
  },
  // ── the story's grounds ──
  // the lot of the field: planted at the knot under L / n, then at the knot over it (each laid n times: under, over)
  plants: {
    lot: ({ L }) => {
      const st = L.lesson.story.ground.field.steps.find((x) => x.id === 'lot');
      const { n, truth } = st.judge;
      const under = Number(q(truth).n / (q(truth).d * BigInt(n)));
      return [under, under + 1];
    },
  },
  // the final mission « الحقل الجديد », from its card's lead only: BC² = AB² + AC², S of [BC] (opposite sides),
  // BS / BC = p / (p + q), BS = that × BC = (coefficient)√m, W outside (the same side) beyond the side of the smaller term
  mission: (lead) => {
    const t = lead.replace(/\$/g, '');
    const [ab, ac] = [numAfter(t, /AB =/), numAfter(t, /AC =/)];
    const [sp, sq] = fracAfter(t, 'SB', 'SC');
    const [wp, wq] = fracAfter(t, 'WB', 'WC');
    const bc2 = add(mul(ab, ab), mul(ac, ac));
    const [o] = squareOut(q(bc2).n);
    const toWhole = div(String(sp), String(sp + sq));
    return {
      bc2: write(bc2),
      sp: String(sp),
      sq: String(sq),
      ss: 'opposite',
      ...fracBoxes(toWhole, 'rn', 'rd'),
      ...fracBoxes(mul(toWhole, String(o)), 'bn', 'bd'),
      wp: String(wp),
      wq: String(wq),
      ws: 'same',
      wat: wp > wq ? 'afterC' : 'beforeB',
    };
  },
  // first the marks exchanged on line 2 (q from B, p from C): the verdict figure reads the record upside down
  missionWrong: (v) => ({ ...v, sp: v.sq, sq: v.sp }),
  // ── the forges: what the world does with a case, computed here ──
  truth: {
    // 🪢 the n parts the world measures are equal and fill [AB] (nothing beyond B)
    'taqsim-qita': (c) => {
      const m = fan(c.seg.len, c.steps, c.join, c.square);
      return m.count === c.n && m.equal && !m.beyond;
    },
    // ⚖️ the stone on the record's place
    'nuqtat-nisba': (c) => {
      const x = meet(c.seg.len, c.a, c.b);
      return x != null && eq(x, recordAt(c.seg.len, c.p, c.q, c.where));
    },
    // 📏 the plan has the garden's shape: x = b·c / a
    'insha-tul': (c) => planHeld(c),
  },
  // the false rule each forge plays first (the slots' order: 🪢 lines, steps · ⚖️ sides, marks · 📏 join, read)
  falseTiles: {
    'taqsim-qita': ['lines:b1', 'steps:a4'],
    'nuqtat-nisba': ['sides:s1', 'marks:c3'],
    'insha-tul': ['join:D', 'read:OF'],
  },
  use: USE,
  // the first wrong last step of each forge (design §9): line 1 typed n + 1; K's marks on the same side; E joined to D
  useWrong: {
    'taqsim-qita': (u) => ({ ...USE['taqsim-qita'](u), count: String(u.n + 1) }),
    'nuqtat-nisba': (u) => ({ ...USE['nuqtat-nisba'](u), ks: 'same' }),
    'insha-tul': (u) => ({ ...USE['insha-tul'](u), join: 'D' }),
  },
  // ── « تدرّب »: each form answered from what its prompt GIVES ──
  solve: {
    // a fan of L into n drawn: AM_k / AB = k / n, AM_k = k / n × L
    readFan: (x) => ({
      ...fracBoxes(div(String(x.k), String(x.f.n)), 'n', 'd'),
      x: write(mul(div(String(x.k), String(x.f.n)), x.f.L)),
    }),
    // two graduated parallels: MA / MB = p / q, AM / AB = p / (p + q) inside, p / |p − q| outside
    twoLines: (x) => ({
      ...fracBoxes(div(String(x.r.p), String(x.r.q)), 'n', 'd'),
      ...fracBoxes(
        div(String(x.r.p), String(x.r.where === 'in' ? x.r.p + x.r.q : Math.abs(x.r.p - x.r.q))),
        'wn',
        'wd',
      ),
    }),
    // MA / MB = p / q and M of [AB]: AM / AB = p / (p + q), AM = that × AB
    toWhole: (x) => ({
      ...fracBoxes(div(String(x.r.p), String(x.r.p + x.r.q)), 'n', 'd'),
      x: write(mul(div(String(x.r.p), String(x.r.p + x.r.q)), x.r.AB)),
    }),
    // a / b = c / x on two rays: E joined to C, x = b·c / a
    fourth: (x) => ({ join: 'C', x: write(div(mul(x.t.b, x.t.c), x.t.a)) }),
    // a right triangle: BC² = AB² + AC², BC = a√m
    root: (x) => {
      const sq = add(mul(x.legs[0], x.legs[0]), mul(x.legs[1], x.legs[1]));
      const [a, m] = squareOut(q(sq).n);
      return { sq: write(sq), a: String(a), m: String(m) };
    },
  },
  statement,
  reasonTrue,
  // a tap of « تدرّب » and a wave of the practice ladder: the same calculations as the buoys
  gate: Object.fromEntries(
    ['part', 'lot', 'inside', 'outside', 'fourth', 'hyp', 'rootPart'].map((t) => [t, (x, n) => buoy(x.say, x.tex, n)]),
  ),
  // a buoy of the felucca's legs and of the practice levels (lib/lessonWalk/gateRun.mjs)
  run: buoy,
  // the board's five length stations (hooks, to move into lib/lessonWalk/board.mjs: see the header)
  steps: Object.fromEntries(Object.keys(BOARD).map((id) => [`board:${id}`, askLength(id)])),
  // every Thalès lesson's bag holds TWO tools (the learning net's core `3am.m2.r03` and the support `3am.m1.r08`):
  // lesson 2's walk found it on 2026-11-29 (UNIT9_L2_WALKS.md, defect 11) — the same pair here
  launch: {
    scenario: 'pair',
    tools: [
      {
        item: '3am.m2.r03',
        name: 'النسب في المثلث',
        year: 'من السنة الثالثة متوسط',
        home: 'تناسبية الأطوال في المثلث',
        // a 3AM lesson not built on the platform: the result card says « الدرس قريبًا »
        homeSoon: true,
        memo: 4,
        second: 'write',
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
