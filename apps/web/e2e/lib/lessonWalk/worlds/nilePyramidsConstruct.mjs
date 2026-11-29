// The experiment kind `construct` of the pyramids world (`nilePyramids/InquiryConstruct.jsx`, its three modes `divide`,
// `ratio`, `fourth` — UNIT9_L3 design §3), registered in ../experiments.mjs › EXPERIMENTS under `construct`. Each mode
// is played through the `data-iq-*` hooks its screen lists in its header; every prediction the walk makes and every
// fact it expects is computed HERE (./exact.mjs) from what the round GIVES — the segment, the record's ratio, the ropes,
// the apprentice's construction drawn on the sand — and from what the walk itself built; `window.__inquiry` is read for
// the state of the controls only (the stage, the opening, the counts), never for a row's truth (defects.md C1).
// The world's law, as the design states it (§3.1) and the walk re-computes it: a ray leaves A in the 3-4-5 direction;
// the set-square is laid with its EDGE on (P_jB) — the world draws along it the parallels to (P_jB) — or with its RIGHT
// ANGLE on (AB) — the perpendiculars to (AB) through the marks, which meet it at s·4/5 (gate B 2, 2026-11-29); in
// both it rests against a ruler on the ray and slides along it; two parallels through A and B carry marks of
// one opening; on [Ox) OC = a, OD = b, on [Oy) OE = c, the rays square.
// Shots of the stages a gate must see (UNIT9_L3_GATE_B § D): 🪢 the join, the set-square's preview, the slide's end,
// the reopen; ⚖️ the marks and the prediction, the second stone; 📏 the hypotenuse taken, the join, the pass, the read.
// Each player ends before its last « التالي » (`playExperiment` clicks it).
import { inquiryFits, tellsNothing, WRONG_WORD as WRONG } from '../checks.mjs';
import { cmp, eq, mul, q, sub, write } from './exact.mjs';

const CX = '.np-iq[data-iq="construct"]';
/** The frame of this kind's screen, for checks.mjs › inquiryFits. */
export const CX_FRAME = {
  frame: CX,
  parts:
    'button, .np-iq__lead, .np-cx__say, .np-cx__strip, .np-cx__dial, .np-cx__facts, .np-cx__fact, .np-cx__record, .np-cx__note, svg',
  scene: 'svg',
  lines: 0.5,
};
const EXIT = ['.rf-root [data-di-exit]'];
const fits = (ctx, label) => inquiryFits(ctx.w, ctx.page, label, EXIT, CX_FRAME);
const shot = (ctx, label) => ctx.w.shot(ctx.page, label, { exit: EXIT });
const st = (page) => page.evaluate(() => window.__inquiry ?? null);
const attr = (page, sel, a) => page.getAttribute(`${CX} ${sel}`, a).catch(() => null);
const add = (a, b) => sub(a, mul(b, '-1'));
const div = (a, b) => mul(a, { n: q(b).d, d: q(b).n });
const absq = (a) => (cmp(a, '0') < 0 ? mul(a, '-1') : q(a));
/** A ratio as the world writes it on its hook: « 5/4 », « 9 » (lowest terms). */
const ratioText = (x) => (q(x).d === 1n ? String(q(x).n) : `${q(x).n}/${q(x).d}`);

/** Waits until the screen's state satisfies `fn(state, arg)` (a function body run in the page). */
async function until(page, fn, arg, label, ms = 8000) {
  await page
    .waitForFunction(
      ([src, a]) => new Function('s', 'a', `return (${src})(s, a)`)(window.__inquiry, a),
      [String(fn), arg],
      {
        timeout: ms,
      },
    )
    .catch(() => {
      throw new Error(`construct: ${label} — the screen never got there`);
    });
}
const click = async (page, sel) => {
  await page.click(`${CX} ${sel}`);
  await page.waitForTimeout(60);
};
/** The facts card after a try: what the walk expects of each hook, then the hit / miss of his prediction. */
async function factsAre(ctx, label, want, predicted, truth) {
  const { w, page } = ctx;
  await page.waitForSelector(`${CX} .np-cx__facts`, { timeout: 8000 });
  const got = {};
  for (const k of Object.keys(want)) got[k] = await attr(page, `[data-iq-${k}]`, `data-iq-${k}`);
  w.check(
    Object.keys(want).every((k) => String(got[k]) === String(want[k])),
    `${label}: the world measures what the walk computed (${JSON.stringify(want)}; the screen ${JSON.stringify(got)})`,
  );
  if (predicted != null) {
    const fact = await attr(page, '[data-iq-fact]', 'data-iq-fact');
    w.check(
      fact === (predicted === truth ? 'hit' : 'miss'),
      `${label}: said « ${predicted} », the world did « ${truth} » (computed here) — « ${fact} »`,
    );
  }
  const said = ((await page.textContent(`${CX} .np-cx__facts`).catch(() => '')) ?? '').trim();
  w.check(
    said.length > 4 && !WRONG.test(said),
    `${label}: the facts are facts, never « wrong » (« ${said.slice(0, 80)} »)`,
  );
}
/** « ابدأ من جديد » after a construction that misses the record; « التالي » once the round may close. */
async function again(ctx, label) {
  ctx.w.expect(
    (await ctx.page.locator(`${CX} [data-iq-again]`).count()) === 1 &&
      (await ctx.page.locator(`${CX} [data-iq-next]`).count()) === 0,
    `${label}: a construction that misses offers « ابدأ من جديد », not « التالي »`,
  );
  await click(ctx.page, '[data-iq-again]');
}
async function next(ctx, label) {
  ctx.w.expect(
    (await ctx.page.locator(`${CX} [data-iq-next]`).count()) === 1,
    `${label}: the round may close (« التالي »)`,
  );
  const i = (await st(ctx.page)).i;
  await click(ctx.page, '[data-iq-next]');
  await until(ctx.page, (s, a) => s && s.i === a, i + 1, `${label}: the next round`);
}

// ─────────────────────────────────── divide (🪢) ───────────────────────────────────

/** The world's fan, re-computed: where the line through each mark meets (AB), the parts of [AB], equal or not. */
export function fanOf(len, steps, join, square) {
  const L = q(len);
  const marks = steps.reduce((acc, o) => [...acc, add(acc.at(-1) ?? '0', String(o))], []);
  const sj = marks[join - 1];
  // the right angle on (AB): the perpendicular through a mark meets (AB) at its foot, s·4/5 from A (the 3-4-5 ray)
  const meets = marks.map((s, i) =>
    i + 1 === join ? L : square === 'join' ? div(mul(L, s), sj) : mul(s, { n: 4n, d: 5n }),
  );
  const inside = meets.filter((x) => cmp(x, '0') > 0 && cmp(x, L) < 0).sort(cmp);
  const cuts = [q('0'), ...inside, L];
  const parts = cuts.slice(1).map((x, i) => sub(x, cuts[i]));
  return {
    meets,
    parts,
    count: parts.length,
    equal: parts.every((p) => eq(p, parts[0])),
    beyond: meets.filter((x) => cmp(x, L) > 0).length,
  };
}
/** The prediction of R1: M1 before the knot below L / n, between the two knots (closed), or after. */
function placeOf(len, n, x) {
  const lo = q(len).n / (q(len).d * BigInt(n));
  if (cmp(x, String(lo)) < 0) return 'before';
  if (cmp(x, String(lo + 1n)) > 0) return 'after';
  return 'between';
}
async function setOpening(page, want, label) {
  for (let k = 0; k < 12; k += 1) {
    const o = (await st(page)).opening;
    if (o === want) return;
    await click(page, `[data-iq-open="${o < want ? 1 : -1}"]`);
  }
  throw new Error(`construct: ${label} — the opening never reached ${want}`);
}
/** His own fan on the sand: n steps of `opening`, the mark `join` joined to B, the set-square laid `square` (its
 *  edge on (P_jB), or its right angle on (AB)). `look`: shoot the join, the set-square's previews (still, then each
 *  choice focused) and the slide's end. */
async function buildFan(ctx, label, { n, opening, join, square, undo = false, space = false, look = false }) {
  const { page, w } = ctx;
  await setOpening(page, opening, label);
  for (let k = 0; k < n + (undo ? 1 : 0); k += 1) {
    if (space && k === 0) {
      // the compass by its key: the focus off every button first (a focused button would take the Space itself)
      await page.evaluate(() => document.activeElement?.blur?.());
      await page.keyboard.press('Space');
      await page.waitForTimeout(60);
    } else await click(page, '[data-iq-step]');
  }
  if (undo) {
    await click(page, '[data-iq-undo]');
    w.check((await st(page)).steps.length === n, `${label}: « تراجع » takes back the last step (${n} left)`);
  }
  const laid = await page.getAttribute(CX, 'data-iq-steps');
  w.check(
    laid === Array(n).fill(opening).join(','),
    `${label}: ${n} steps of ${opening} laid on the ray (« ${laid} »)`,
  );
  await click(page, '[data-iq-join]');
  await until(page, (s) => s.stage === 'join', null, `${label}: the marks to join`);
  if (look) await shot(ctx, `${ctx.name}-join`);
  await click(page, `[data-iq-mark="${join}"]`);
  await until(page, (s) => s.stage === 'square', null, `${label}: the set-square`);
  // the choice names how the set-square is laid; the sand shows it laid BEFORE he picks: the first choice with no
  // pointer at all (a still preview, gate B 2 of unit 9), the one focused or hovered, and the last one looked at when
  // the focus leaves (the pointer leaves the mark it clicked first: a choice under a resting pointer is « pointed at »)
  await page.mouse.move(4, 760);
  await page.waitForTimeout(80);
  const first = await page.getAttribute(`${CX} [data-iq-square]`, 'data-iq-square');
  w.check(
    (await page.locator(`${CX} [data-cx-preview="${first}"]`).count()) === 1 &&
      (await page.locator(`${CX} [data-iq-square="${first}"][data-iq-laid]`).count()) === 1,
    `${label}: with no pointer and no focus the set-square already lies on the sand, as the first choice says (« ${first} »)`,
  );
  if (look) await shot(ctx, `${ctx.name}-square-still`);
  for (const on of look ? ['perp', 'join'] : [square]) {
    await page.focus(`${CX} [data-iq-square="${on}"]`);
    await page.waitForTimeout(80);
    w.check(
      (await page.locator(`${CX} [data-cx-preview="${on}"][data-cx-edge-on="${on}"]`).count()) === 1 &&
        (await page.locator(`${CX} [data-cx-tool="ruler"]`).count()) === 1,
      `${label}: focusing « ${on} » lays the set-square there, against a ruler on the ray (the preview)`,
    );
    // the set-square rests ON the ruler: one of its corners on the ray's line, its body on the other side from the
    // ruler (gate B 2: for (AB) it lay ACROSS the ruler)
    const rest = await page.evaluate((cx) => {
      const sq = document.querySelector(`${cx} [data-cx-tool="square"]`);
      return sq?.getAttribute('data-cx-rest') ?? null;
    }, CX);
    w.check(rest === 'ruler', `${label}: « ${on} »'s set-square rests against the ruler (« ${rest} »)`);
    if (look) await shot(ctx, `${ctx.name}-square-${on}`);
  }
  if (look) {
    await page.evaluate(() => document.activeElement?.blur?.());
    await page.waitForTimeout(80);
    w.check(
      (await page.locator(`${CX} [data-cx-preview="join"]`).count()) === 1,
      `${label}: the focus gone, the last choice looked at stays laid (a still preview)`,
    );
  }
  await click(page, `[data-iq-square="${square}"]`);
  await until(page, (s) => s.stage === 'predict', null, `${label}: the prediction`);
  // the world slides it along the ruler through every other mark, drawing each line as it passes
  await page.waitForSelector(`${CX} [data-cx-slid][data-cx-edge-on="${square}"]`, { timeout: 15000 });
  w.check(
    (await page.locator(`${CX} [data-cx-line].is-waiting`).count()) === 0 &&
      (await page.locator(`${CX} [data-cx-line]`).count()) === n - 1,
    `${label}: the slide drew ${n - 1} lines, one from every mark but the joined one`,
  );
  if (look) await shot(ctx, `${ctx.name}-slid`);
}

async function divideRounds(ctx, spec) {
  const { page, w } = ctx;
  for (const [i, r] of spec.rounds.entries()) {
    const tag = `${ctx.name}, ${r.id ?? `round ${i + 1}`}`;
    await until(page, (s, a) => s && s.i === a, i, `${tag} opens`);
    const len = r.seg.len;
    const opening = Number(r.mirror ?? 5);
    if (r.given) {
      // the apprentice's sand: equal parts exactly when his n parts are equal (computed from the steps drawn)
      const m = fanOf(len, r.given.steps, r.given.join, r.given.square);
      const truth = m.equal && m.count === r.n ? 'yes' : 'no';
      await click(page, `[data-iq-predict="${truth}"]`);
      await factsAre(ctx, tag, { equal: m.equal ? 'yes' : 'no', count: m.count }, truth, truth);
      await fits(ctx, `${ctx.name}-given`);
    } else if (r.keep != null) {
      // the kept construction (his right one): the world refuses his first opening, takes another, lays the n steps
      await shot(ctx, `${ctx.name}-reopen`);
      const kept = (await st(page)).opening;
      await click(page, '[data-iq-step]');
      w.check(
        (await page.locator(`${CX} .np-cx__note.is-refused`).count()) === 1 && (await st(page)).stage === 'reopen',
        `${tag}: his first opening (${kept}) is refused — another one`,
      );
      await click(page, '[data-iq-open="1"]');
      const other = (await st(page)).opening;
      await click(page, '[data-iq-step]');
      await until(page, (s) => s.stage === 'predict', null, `${tag}: the prediction`);
      const before = fanOf(len, Array(r.n).fill(kept), r.n, 'join');
      const now = fanOf(len, Array(r.n).fill(other), r.n, 'join');
      const stay = before.meets.every((x, k) => eq(x, now.meets[k]));
      const truth = stay ? 'stay' : 'move';
      await click(page, `[data-iq-predict="${truth}"]`);
      await factsAre(ctx, tag, { equal: now.equal ? 'yes' : 'no', count: now.count }, truth, truth);
      await fits(ctx, `${ctx.name}-keep`);
    } else {
      // R1: first the set-square's right angle on (AB) (the perpendiculars: unequal parts), then the right fan
      const wrong = fanOf(len, Array(r.n).fill(opening), r.n, 'perp');
      await buildFan(ctx, `${tag}, the right angle on (AB)`, {
        n: r.n,
        opening,
        join: r.n,
        square: 'perp',
        undo: true,
        look: true,
      });
      await fits(ctx, `${ctx.name}-predict`);
      const t1 = placeOf(len, r.n, wrong.meets[0]);
      await click(page, `[data-iq-predict="${t1}"]`);
      await factsAre(
        ctx,
        `${tag}, the right angle on (AB)`,
        {
          parts: wrong.parts.map((p) => write(p)).join(';'),
          equal: wrong.equal ? 'yes' : 'no',
          count: wrong.count,
        },
        t1,
        t1,
      );
      await shot(ctx, `${ctx.name}-unequal`);
      w.check(!wrong.equal, `${tag}: the perpendiculars cut [AB] into unequal parts (computed here)`);
      await again(ctx, `${tag}, the right angle on (AB)`);
      await until(page, (s) => s.stage === 'steps' && s.steps.length === 0, null, `${tag}: the sand again`);
      const right = fanOf(len, Array(r.n).fill(opening), r.n, 'join');
      await buildFan(ctx, `${tag}, the parallels`, { n: r.n, opening, join: r.n, square: 'join', space: true });
      const t2 = placeOf(len, r.n, right.meets[0]);
      await click(page, `[data-iq-predict="${t2}"]`);
      await factsAre(
        ctx,
        `${tag}, the parallels`,
        { parts: right.parts.map((p) => write(p)).join(';'), equal: right.equal ? 'yes' : 'no', count: right.count },
        t2,
        t2,
      );
      w.check(right.equal && right.count === r.n, `${tag}: the walk's own fan cuts [AB] into ${r.n} equal parts`);
      await shot(ctx, `${ctx.name}-equal`);
    }
    await tellsNothing(w, page, tag, ctx.forbid(), CX);
    if (i < spec.rounds.length - 1) await next(ctx, tag);
  }
}

// ─────────────────────────────────── ratio (⚖️) ───────────────────────────────────

/** The record's point, from A: inside AB·p/(p+q), outside AB·p/(p−q) (negative: before A). */
const recordAt = (len, p, qq, where) => div(mul(len, String(p)), String(where === 'in' ? p + qq : p - qq));
/** Where (EF) meets (AB) for HIS marks (signed: below is minus), what the world writes of it. */
export function meetOf(len, a, b) {
  const sg = (x) => (x.side === 'down' ? -1 : 1) * x.count * x.unit;
  const [ta, tb] = [sg(a), sg(b)];
  if (ta === tb) return { meet: 'parallel', x: null, ratio: null };
  const x = div(mul(len, String(ta)), String(ta - tb));
  const meet = ta * tb < 0 ? 'in' : Math.abs(ta) > Math.abs(tb) ? 'beyondB' : 'beforeA';
  return { meet, x, ratio: ratioText(div(absq(x), absq(sub(x, len)))) };
}
async function setLine(page, P, count, side, label) {
  for (let k = 0; k < 12; k += 1) {
    const [c] = String(await attr(page, `[data-iq-line="${P}"]`, 'data-iq-marks')).split(':');
    if (Number(c) === count) break;
    await click(page, `[data-iq-marks-step="${P}:${Number(c) < count ? 1 : -1}"]`);
  }
  await click(page, `[data-iq-side="${P}:${side}"]`);
  const now = await attr(page, `[data-iq-line="${P}"]`, 'data-iq-marks');
  if (now !== `${count}:${side}`) throw new Error(`construct: ${label} — the line of ${P} shows « ${now} »`);
}
/** One construction of his on the two parallels, his prediction, the world's facts. `say` forces a prediction;
 *  `look` shoots the marks and the prediction. */
async function marksTry(ctx, r, label, a, b, say = null, look = false) {
  const { page, w } = ctx;
  await until(page, (s) => s.stage === 'marks', null, `${label}: the marks`);
  const unit = Number(r.opening ?? 3);
  await setLine(page, 'A', a[0], a[1], label);
  await setLine(page, 'B', b[0], b[1], label);
  // each run of marks writes its count at its end on the sand (gate N2)
  w.check(
    (await page.locator(`${CX} [data-cx-run="F:${a[0]}"]`).count()) === 1 &&
      (await page.locator(`${CX} [data-cx-run="E:${b[0]}"]`).count()) === 1,
    `${label}: the sand writes ${a[0]} at F's run and ${b[0]} at E's`,
  );
  if (look) await shot(ctx, `${ctx.name}-marks`);
  await click(page, '[data-iq-join]');
  await until(page, (s) => s.stage === 'predict', null, `${label}: the prediction`);
  if (look) await shot(ctx, `${ctx.name}-predict`);
  const m = meetOf(r.seg.len, { count: a[0], unit, side: a[1] }, { count: b[0], unit, side: b[1] });
  const held = m.x != null && eq(m.x, recordAt(r.seg.len, r.p, r.q, r.where));
  const predicted = say ?? m.meet;
  await click(page, `[data-iq-predict="${predicted}"]`);
  await factsAre(ctx, label, { meet: m.meet, ratio: m.ratio ?? '', record: held ? 'yes' : 'no' }, predicted, m.meet);
  return { ...m, held };
}

async function ratioRounds(ctx, spec) {
  const { page, w } = ctx;
  const exchanged = new Set();
  for (const [i, r] of spec.rounds.entries()) {
    const tag = `${ctx.name}, ${r.id ?? `round ${i + 1}`}`;
    await until(page, (s, a) => s && s.i === a, i, `${tag} opens`);
    const rec = recordAt(r.seg.len, r.p, r.q, r.where);
    if (r.guess) {
      // the stone at the knot just below the record's place (it reaches no knot): nearer A, its ratio written
      const knot = Number(q(rec).n / q(rec).d);
      for (let k = 0; k < 40; k += 1) {
        const at = Number(await attr(page, '[data-iq-guess]', 'data-iq-guess'));
        if (at === knot) break;
        await click(page, `[data-iq-knot="${at < knot ? 1 : -1}"]`);
      }
      await fits(ctx, `${ctx.name}-guess`);
      await click(page, '[data-iq-plant]');
      await factsAre(ctx, tag, { ratio: ratioText(div(String(knot), sub(r.seg.len, String(knot)))) });
      w.check(
        eq(rec, String(knot)) === false,
        `${tag}: no knot of [AB] is the record's place (${write(rec)}, computed here)`,
      );
      await shot(ctx, `${ctx.name}-guess`);
      // a second stone (gate N24): from where the first stands, one knot toward B — the other side of the record
      w.expect(
        (await page.locator(`${CX} [data-iq-retry]`).count()) === 1,
        `${tag}: after one stone, another may be planted`,
      );
      await click(page, '[data-iq-retry]');
      await until(page, (s) => s.stage === 'guess', null, `${tag}: the stone again`);
      await click(page, '[data-iq-knot="1"]');
      await click(page, '[data-iq-plant]');
      const k2 = knot + 1;
      await factsAre(ctx, `${tag}, the second stone`, {
        ratio: ratioText(div(String(k2), sub(r.seg.len, String(k2)))),
      });
      w.check((await page.locator(`${CX} [data-iq-retry]`).count()) === 0, `${tag}: two stones, then « التالي » alone`);
      await shot(ctx, `${ctx.name}-guess-2`);
    } else if (r.given) {
      // the apprentice's two openings: his stone by its ratio MA / MB against the record's p / q
      const g = r.given;
      // each run says its marks × its opening on the sand (gate N2)
      w.check(
        (await page.locator(`${CX} [data-cx-run="F:${g.a[0]}x${g.a[1]}"]`).count()) === 1 &&
          (await page.locator(`${CX} [data-cx-run="E:${g.b[0]}x${g.b[1]}"]`).count()) === 1,
        `${tag}: the apprentice's openings written on the sand (${g.a[0]} × ${g.a[1]}, ${g.b[0]} × ${g.b[1]})`,
      );
      const m = meetOf(
        r.seg.len,
        { count: g.a[0], unit: g.a[1], side: g.a[2] },
        { count: g.b[0], unit: g.b[1], side: g.b[2] },
      );
      const c = m.ratio == null ? null : cmp(m.ratio, `${r.p}/${r.q}`);
      const truth = c == null ? 'parallel' : c === 0 ? 'record' : c < 0 ? 'nearA' : 'nearB';
      await click(page, `[data-iq-predict="${truth}"]`);
      await factsAre(ctx, tag, { record: truth === 'record' ? 'yes' : 'no' }, truth, truth);
      await fits(ctx, `${ctx.name}-given`);
    } else {
      // his own constructions: the first try of each record misses ON PURPOSE (the bank's errors), then the record
      const right = [
        [r.p, 'up'],
        [r.q, r.where === 'in' ? 'down' : 'up'],
      ];
      if (r.where === 'in' && !exchanged.has('in')) {
        // the exchanged marks (q from A, p from B): a point between A and B, not the record's
        exchanged.add('in');
        const t = await marksTry(ctx, r, `${tag}, the marks exchanged`, [r.q, 'up'], [r.p, 'down'], null, true);
        w.check(!t.held, `${tag}: the marks exchanged put the point elsewhere (${t.ratio})`);
        await shot(ctx, `${ctx.name}-exchanged`);
        await again(ctx, tag);
      } else if (r.where === 'out' && !exchanged.has('opposite')) {
        // opposite sides for a point outside, saying « after B »: the point falls between A and B — a miss
        exchanged.add('opposite');
        const t = await marksTry(ctx, r, `${tag}, opposite sides`, [r.p, 'up'], [r.q, 'down'], 'beyondB');
        w.check(t.meet === 'in' && !t.held, `${tag}: opposite sides give a point between A and B (computed here)`);
        await fits(ctx, `${ctx.name}-miss`);
        await again(ctx, tag);
      } else if (r.where === 'out') {
        // the marks exchanged on the same side, saying « before A »: the point falls on the other side — a miss
        const t = await marksTry(ctx, r, `${tag}, the marks exchanged`, [r.q, 'up'], [r.p, 'up'], 'beforeA');
        w.check(!t.held && t.meet !== 'beforeA', `${tag}: the marks exchanged throw the point ${t.meet}`);
        await again(ctx, tag);
      }
      const t = await marksTry(ctx, r, `${tag}, the record`, right[0], right[1]);
      w.expect(
        t.held,
        `${tag}: ${r.p} marks from A and ${r.q} from B (${right[1][1]}) — the record's place, ${write(rec)}`,
      );
      if (r.where === 'out') await shot(ctx, `${ctx.name}-${r.id ?? i}-outside`);
    }
    await tellsNothing(w, page, tag, ctx.forbid(), CX);
    if (i < spec.rounds.length - 1) await next(ctx, tag);
  }
}

// ─────────────────────────────────── fourth (📏) ───────────────────────────────────

/** A length as the world writes it (« 13,75 », « 6/7√41 », « √41 ») → its square, exact. */
export function squareOf(len) {
  const s = String(len).replace(/\s/g, '');
  const at = s.indexOf('√');
  if (at < 0) return mul(s, s);
  const head = s.slice(0, at);
  const k = head === '' ? q('1') : q(head);
  return mul(mul(k, k), s.slice(at + 1));
}
/** The plan the walk builds: its x read on the segment `read`, and whether it has the garden's shape (x = b·c / a). */
export function planOf(ropes, join, read) {
  const c2 = ropes.legs
    ? add(mul(ropes.legs[0], ropes.legs[0]), mul(ropes.legs[1], ropes.legs[1]))
    : mul(ropes.c, ropes.c);
  const [J, K] = join === 'C' ? [ropes.a, ropes.b] : [ropes.b, ropes.a];
  const k = div(K, J); // OF = k × OE
  const x2 = {
    OF: mul(mul(k, k), c2),
    EF: mul(mul(sub('1', k), sub('1', k)), c2),
    DF: add(mul(ropes.b, ropes.b), mul(mul(k, k), c2)),
    OD: mul(ropes.b, ropes.b),
  }[read];
  const record2 = mul(mul(div(ropes.b, ropes.a), div(ropes.b, ropes.a)), c2);
  return { x2, held: eq(x2, record2), longer: cmp(k, '1') > 0, c2 };
}
/** One plan: the join, the prediction, the pass, the read. `look` shoots the join (its rope previewed), the pass (its
 *  end previewed) and the read; the record card (what x is) stands on every stage (gate B2). */
async function planTry(ctx, r, label, join, read, look = false) {
  const { page, w } = ctx;
  const card = async (stage) =>
    w.check(
      (await page.locator(`${CX} [data-iq-record-card]`).count()) === 1,
      `${label}: the record card says what x is (${stage})`,
    );
  await until(page, (s) => s.stage === 'join', null, `${label}: the join`);
  await card('join');
  // the ropes named on the sand: « a = … », « b = … », « c = … »
  w.check(
    (await page.locator(`${CX} [data-cx-rope-name]`).count()) === 3,
    `${label}: the three ropes carry their names on the sand`,
  );
  if (look) {
    await page.focus(`${CX} [data-iq-join-to="${join}"]`);
    await page.waitForTimeout(80);
    w.check(
      (await page.locator(`${CX} [data-cx-preview="${join}"]`).count()) === 1,
      `${label}: focusing « صِل E بـ ${join} » shows the rope there`,
    );
    await shot(ctx, `${ctx.name}-join`);
  }
  await click(page, `[data-iq-join-to="${join}"]`);
  await until(page, (s) => s.stage === 'predict', null, `${label}: the prediction`);
  const p = planOf(r.ropes, join, read);
  const say = p.longer ? 'longer' : 'shorter';
  await click(page, `[data-iq-predict="${say}"]`);
  await until(page, (s) => s.stage === 'parallel', null, `${label}: the set-square`);
  await card('the pass');
  w.check(
    (await page.locator(`${CX} [data-cx-edge-on="E${join}"]`).count()) === 1 &&
      (await page.locator(`${CX} [data-cx-tool="ruler"]`).count()) === 1,
    `${label}: the set-square's edge on (E${join}), a ruler on [Ox)`,
  );
  if (look) {
    await page.focus(`${CX} [data-iq-parallel]`);
    await page.waitForTimeout(80);
    w.check(
      (await page.locator(`${CX} [data-cx-preview="pass"]`).count()) === 1,
      `${label}: focusing « مرّر الكوس » shows where the slide ends`,
    );
    await shot(ctx, `${ctx.name}-pass`);
  }
  await click(page, '[data-iq-parallel]');
  await until(page, (s) => s.stage === 'read', null, `${label}: x to read`);
  await page.waitForSelector(`${CX} [data-cx-slid]`, { timeout: 15000 });
  await card('the read');
  if (look) await shot(ctx, `${ctx.name}-read`);
  await click(page, `[data-iq-read="${read}"]`);
  await factsAre(ctx, label, { shape: p.held ? 'yes' : 'no' }, say, say);
  const x = await attr(page, '[data-iq-x]', 'data-iq-x');
  ctx.w.check(
    x != null && eq(squareOf(x), p.x2),
    `${label}: x = ${read} = « ${x} », its square ${write(p.x2)} computed here`,
  );
  return p;
}

async function fourthRounds(ctx, spec) {
  const { page, w } = ctx;
  for (const [i, r] of spec.rounds.entries()) {
    const tag = `${ctx.name}, ${r.id ?? `round ${i + 1}`}`;
    await until(page, (s, a) => s && s.i === a, i, `${tag} opens`);
    if (r.guess) {
      // the plan's other side at the knot just below garden[1] × plan / garden[0] (no knot reaches it)
      const [g1, g2] = r.guess.garden;
      const want = div(mul(g2, r.guess.plan), g1);
      const knot = Number(q(want).n / q(want).d);
      for (let k = 0; k < 40; k += 1) {
        const at = Number(await attr(page, '[data-iq-guess]', 'data-iq-guess'));
        if (at === knot) break;
        await click(page, `[data-iq-knot="${at < knot ? 1 : -1}"]`);
      }
      await fits(ctx, `${ctx.name}-guess`);
      await click(page, '[data-iq-draw]');
      await factsAre(ctx, tag, { shape: eq(want, String(knot)) ? 'yes' : 'no' });
      await shot(ctx, `${ctx.name}-guess`);
    } else if (r.given) {
      // the apprentice joined E to D: is OF longer than OE? (OF = OE × a / b)
      const p = planOf(r.ropes, r.given.join, r.given.read ?? 'OF');
      const say = p.longer ? 'longer' : 'shorter';
      await click(page, `[data-iq-predict="${say}"]`);
      await factsAre(ctx, tag, { shape: p.held ? 'yes' : 'no' }, say, say);
      await fits(ctx, `${ctx.name}-given`);
    } else {
      if (r.ropes.legs) {
        // c is first built: the right angle, the two legs, the hypotenuse by the compass — between two knots
        await until(page, (s) => s.stage === 'hyp', null, `${tag}: the hypotenuse`);
        await click(page, '[data-iq-hyp]');
        const c2 = add(mul(r.ropes.legs[0], r.ropes.legs[0]), mul(r.ropes.legs[1], r.ropes.legs[1]));
        let m = 0n;
        while (cmp(String((m + 1n) * (m + 1n)), c2) <= 0) m += 1n;
        const said = await attr(page, '[data-iq-hyp-between]', 'data-iq-hyp-between');
        await shot(ctx, `${ctx.name}-hyp-taken`);
        w.check(
          said === String(m),
          `${tag}: the hypotenuse between the knots ${m} and ${m + 1n} (computed here; « ${said} »)`,
        );
        await fits(ctx, `${ctx.name}-hyp`);
      }
      if (i === 1) {
        // the first plan: E joined to D (the inverted product), then the right join read on EF — two plans that miss
        const d = await planTry(ctx, r, `${tag}, E joined to D`, 'D', 'OF', true);
        w.check(!d.held, `${tag}: E joined to D — not the garden's shape`);
        await shot(ctx, `${ctx.name}-joinD`);
        await again(ctx, tag);
        const e = await planTry(ctx, r, `${tag}, x read on EF`, 'C', 'EF');
        w.check(!e.held, `${tag}: x read on EF — not the garden's shape`);
        await again(ctx, tag);
      }
      const p = await planTry(ctx, r, `${tag}, the recipe`, 'C', 'OF');
      w.expect(p.held, `${tag}: E joined to C, x = OF — the garden's shape (computed here)`);
      if (i === 1) await shot(ctx, `${ctx.name}-shape`);
    }
    await tellsNothing(w, page, tag, ctx.forbid(), CX);
    if (i < spec.rounds.length - 1) await next(ctx, tag);
  }
}

const MODES = { divide: divideRounds, ratio: ratioRounds, fourth: fourthRounds };

/** `construct` — its three modes; the opening checked, then every round of the spec. */
export async function constructExperiment(ctx, spec) {
  const { w, page } = ctx;
  await page.waitForSelector(CX, { timeout: 15000 });
  const mode = await page.getAttribute(CX, 'data-iq-mode');
  w.expect(
    mode === spec.mode && MODES[mode],
    `${ctx.name}: the experiment « construct » opens in its mode « ${spec.mode} »`,
  );
  await tellsNothing(w, page, `${ctx.name}, the opening`, ctx.forbid(), CX);
  await fits(ctx, `${ctx.name}-open`);
  await MODES[mode](ctx, spec);
  await fits(ctx, `${ctx.name}-end`);
}
