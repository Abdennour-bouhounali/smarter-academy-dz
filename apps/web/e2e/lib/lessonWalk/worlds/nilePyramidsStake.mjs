// The experiment kind `stake` of the pyramids world (`nilePyramids/InquiryStake.jsx`, its two modes `plant` and `extend`
// — UNIT9_L2 design §3.1, §3.2), registered in ../experiments.mjs › EXPERIMENTS under `stake`. Each round is played
// through the hooks the screen lists in its header (`data-iq-stage`, `[data-iq-stake-side]`, `[data-iq-predict]`,
// `data-iq-rope`, `data-iq-rope-hits`, `data-iq-meet`, `data-iq-meet-at`, `data-iq-fact`, `data-iq-landing`,
// `[data-iq-next]`); every fact the walk expects is computed HERE (./exact.mjs) from what the round GIVES — the lengths
// from O and the sides of the stakes — with the geometry of two lines through O written out below, never the world's
// `stake.js` nor `core/arithmetic/thales.js` (defects.md C1). `window.__inquiry` is read for the control flow only (the
// round, the landing, the try, the stage) and for the round's QUESTION (its figure, his logged stakes), never for a row.
//
// The geometry (the walk's own): O the vertex, u and v the unit vectors of the lines (OA) and (OB), cos (u, v) given. A
// stake at the SIGNED abscissa c on (OA) (negative: across O from A) stands at the height h·(1 − c/OA) above (AB), h the
// height of O — the same h for a stake d on (OB): h·(1 − d/OB). The rope laid square from C to (AB) and carried to D
// reaches the line when the two heights are equal (`on`: (CD) ∥ (AB), i.e. c/OA = d/OB), stops before it when D stands
// higher on the same side (`short`), passes it otherwise (`over`). The lines (AB) and (CD) meet at x·u + y·v with
// x = OA·c·(OB − d) / (OB·c − OA·d), y = OB·d·(c − OA) / (OB·c − OA·d), at |x u + y v| = √(x² + y² + 2xy·cos) from O.
//
// `plant` (🔁): his own canals first (`shown`: each stake he planted, in his order — nothing to predict), then a round
// where he CHOOSES D's side first (the side lit, nothing drawn — C3) and the walk picks the side that makes the new line
// parallel, predicting « نعم »; then the same stake on the OTHER side, predicted « نعم » again (a miss); then a rope
// turned round C that lands twice (`swing`), « نعم » for each landing — the second one a miss. `extend` (🧭): his yard
// (`shown`), then each round predicted « متوازيان » (the rounded trap): the world prolongs the lines and says where they
// meet, the distance computed here. Each player ends before its last « التالي » (`playExperiment` clicks it).
// WRITTEN 2026-11-29, NOT RUN YET.
import { inquiryFits, tellsNothing, WRONG_WORD as WRONG } from '../checks.mjs';
import { cmp, eq, mul, q, rootOf, sub } from './exact.mjs';

const SK = '.np-iq[data-iq="stake"]';
/** The frame of this kind's screen, for checks.mjs › inquiryFits. */
export const SK_FRAME = {
  frame: SK,
  parts: 'button, .np-iq__lead, .np-iq__ask, .np-iq__chain, .np-iq__fact, .np-stake-reg, svg',
  scene: 'svg',
  lines: 0.5,
};
const EXIT = ['.rf-root [data-di-exit]'];
const fits = (ctx, label) => inquiryFits(ctx.w, ctx.page, label, EXIT, SK_FRAME);
const shot = (ctx, label) => ctx.w.shot(ctx.page, label, { exit: EXIT });
const st = (page) => page.evaluate(() => JSON.parse(JSON.stringify(window.__inquiry ?? null)));
const attr = (page, sel, a) => page.getAttribute(`${SK} ${sel}`, a).catch(() => null);
const div = (a, b) => mul(a, { n: q(b).d, d: q(b).n });
const absq = (a) => (cmp(a, '0') < 0 ? mul(a, '-1') : q(a));
const toF = (x) => Number(q(x).n) / Number(q(x).d);
const flip = (side) => (side === 'near' ? 'far' : 'near');

// ─────────────────────────────────── the walk's own law ───────────────────────────────────

/** A stake's signed abscissa: its length from O, negative across O. */
const signed = (len, beyond) => (beyond ? mul(len, '-1') : q(len));

/** What the world does with a placement `fig` (lengths as text, sides as `beyondC` / `beyondD`), computed here. */
export function stakeTruth(fig) {
  const c = signed(fig.OC, fig.beyondC);
  const d = signed(fig.OD, fig.beyondD);
  const [hC, hD] = [sub('1', div(c, fig.OA)), sub('1', div(d, fig.OB))];
  const parallel = eq(hC, hD);
  const [sC, sD] = [cmp(hC, '0'), cmp(hD, '0')];
  const higher = cmp(absq(hD), absq(hC));
  const fact = parallel ? 'on' : sC !== 0 && sC === sD && higher > 0 ? 'short' : 'over';
  const det = sub(mul(fig.OB, c), mul(fig.OA, d));
  let OI = null;
  if (!eq(det, '0')) {
    const x = div(mul(mul(fig.OA, c), sub(fig.OB, d)), det);
    const y = div(mul(mul(fig.OB, d), sub(c, fig.OA)), det);
    const [X, Y] = [toF(x), toF(y)];
    OI = Math.round(Math.sqrt(X * X + Y * Y + 2 * X * Y * toF(fig.cos)));
  }
  return { parallel, fact, meets: OI !== null, OI };
}

/** The two landings of a rope of length `cd` turned round C on (OB): |c·u − t·v| = cd, the farther from O first. */
export function landingsOf(fig, cd) {
  const c = signed(fig.OC, fig.beyondC);
  const cc = mul(c, fig.cos);
  const disc = sub(mul(cc, cc), sub(mul(c, c), mul(cd, cd)));
  const r = rootOf(disc);
  if (!r) throw new Error(`stake: the rope of ${cd} lands on no exact knot (computed here)`);
  const ts = [sub(cc, mul(r, '-1')), sub(cc, r)].sort((a, b) => cmp(b, a));
  return ts.map((t) => ({ OD: absq(t), beyondD: cmp(t, '0') < 0 }));
}

// ─────────────────────────────────── the screen ───────────────────────────────────

/** Waits until the screen's state satisfies `fn(state, arg)` (a function body run in the page). */
async function until(page, fn, arg, label, ms = 8000) {
  await page
    .waitForFunction(
      ([src, a]) => new Function('s', 'a', `return (${src})(s, a)`)(window.__inquiry, a),
      [String(fn), arg],
      { timeout: ms },
    )
    .catch(() => {
      throw new Error(`stake: ${label} — the screen never got there`);
    });
}
const click = async (page, sel) => {
  await page.click(`${SK} ${sel}`);
  await page.waitForTimeout(80);
};
/** The facts of a drawn step: what the walk computed, then the hit / miss of his prediction, the words facts only. */
async function factsAre(ctx, label, want, predicted, truth) {
  const { w, page } = ctx;
  await page.waitForSelector(`${SK} .np-iq__out`, { timeout: 8000 });
  const got = {};
  for (const k of Object.keys(want)) got[k] = await attr(page, `[data-iq-${k}]`, `data-iq-${k}`);
  w.check(
    Object.keys(want).every((k) => String(got[k]) === String(want[k])),
    `${label}: the world does what the walk computed (${JSON.stringify(want)}; the screen ${JSON.stringify(got)})`,
  );
  if (predicted != null) {
    const fact = await attr(page, '[data-iq-fact]', 'data-iq-fact');
    w.check(
      fact === (predicted === truth ? 'hit' : 'miss'),
      `${label}: said « ${predicted} », the world did « ${truth} » (computed here) — « ${fact} »`,
    );
  }
  const said = ((await page.textContent(`${SK} .np-iq__out`).catch(() => '')) ?? '').trim();
  w.check(
    said.length > 4 && !WRONG.test(said),
    `${label}: the facts are facts, never « wrong » (« ${said.slice(0, 80)} »)`,
  );
}
/** « التالي »: to the next round (or the next landing, the next of his stakes) — `want` the state awaited. */
async function next(ctx, label, want) {
  ctx.w.expect((await ctx.page.locator(`${SK} [data-iq-next]`).count()) === 1, `${label}: « التالي » on screen`);
  await click(ctx.page, '[data-iq-next]');
  await until(ctx.page, (s, a) => s && s.i === a.i && s.j === a.j && s.t === a.t, want, `${label}: then the next step`);
}
const isLast = (spec, i) => i === spec.rounds.length - 1;

/** A round of the world (`shown`): each of his stakes in his order, the rope's fact (and the meeting) computed here. */
async function shownRound(ctx, spec, i, tag) {
  const { page, w } = ctx;
  for (let guard = 0; guard < 12; guard += 1) {
    const s = await st(page);
    if (s.i !== i) break;
    w.check(
      s.stage === 'shown' && (await page.locator(`${SK} [data-iq-predict]`).count()) === 0,
      `${tag}: his own stakes, as the world laid them — nothing to predict`,
    );
    const r = s.question;
    const fig = { ...r.fig, ...(r.tries ? r.tries[s.t] : {}) };
    const law = stakeTruth(fig);
    const want =
      spec.mode === 'plant'
        ? { rope: law.fact }
        : law.meets
          ? { meet: 'yes', 'meet-at': law.OI }
          : { rope: 'on', meet: 'none' };
    await factsAre(ctx, `${tag}, his stake ${fig.beyondD ? '−' : ''}${fig.OD}`, want, null, null);
    if (guard === 0) await fits(ctx, `${ctx.name}-${spec.mode}-shown`);
    const more = r.tries && s.t + 1 < r.tries.length;
    if (more) await next(ctx, tag, { i, j: s.j, t: s.t + 1 });
    else {
      if (!isLast(spec, i)) await next(ctx, tag, { i: i + 1, j: 0, t: 0 });
      break;
    }
  }
}

// ─────────────────────────────────── plant (🔁) ───────────────────────────────────

async function plantRounds(ctx, spec) {
  const { page, w } = ctx;
  let lastSide = null;
  for (const [i, r] of spec.rounds.entries()) {
    const tag = `${ctx.name}, round ${i + 1}`;
    await until(page, (s, a) => s && s.i === a, i, `${tag} opens`);
    if (r.shown) {
      await shownRound(ctx, spec, i, tag);
      lastSide = null;
      continue;
    }
    if (r.swing) {
      // a rope of a given length turned round C: its two landings, a prediction for each BEFORE its line is drawn
      const lands = landingsOf(r.fig, r.swing);
      for (const [j, D] of lands.entries()) {
        await until(page, (s, a) => s.j === a && s.stage === 'predict', j, `${tag}: landing ${j + 1} to predict`);
        w.check(
          (await page.getAttribute(SK, 'data-iq-landing')) === String(j + 1) &&
            (await page.locator(`${SK} [data-iq-rope]`).count()) === 0,
          `${tag}: the rope's landing ${j + 1} marked, its line not drawn yet`,
        );
        if (j === 0) await fits(ctx, `${ctx.name}-swing`);
        const law = stakeTruth({ ...r.fig, ...D });
        await click(page, '[data-iq-predict="yes"]');
        await factsAre(ctx, `${tag}, landing ${j + 1}`, { rope: law.fact }, 'yes', law.parallel ? 'yes' : 'no');
        w.check(
          (await page.getAttribute(`${SK} .np-stake__sheet`, 'data-iq-rope-hits')) === '2',
          `${tag}: the rope's two landings stand marked on the line`,
        );
        await shot(ctx, `${ctx.name}-swing-${j + 1}`);
        if (j === 0) await next(ctx, `${tag}, landing 1`, { i, j: 1, t: 0 });
      }
    } else {
      let side;
      if (r.side === 'choose') {
        // the side FIRST (C3): lit, nothing drawn, no prediction asked yet
        await until(page, (s) => s.stage === 'side', null, `${tag}: the side first`);
        w.check(
          (await page.locator(`${SK} [data-iq-rope]`).count()) === 0 &&
            (await page.locator(`${SK} [data-iq-predict]`).count()) === 0,
          `${tag}: D's side is asked first — nothing drawn, nothing to predict`,
        );
        await fits(ctx, `${ctx.name}-side`);
        // the side that makes the new line parallel, computed here (else the near one)
        side = ['near', 'far'].find((v) => stakeTruth({ ...r.fig, beyondD: v === 'far' }).parallel) ?? 'near';
        await click(page, `[data-iq-stake-side="${side}"]`);
        await until(page, (s) => s.stage === 'predict', null, `${tag}: the prediction`);
        w.check(
          (await page.getAttribute(SK, 'data-iq-side')) === side,
          `${tag}: the side he chose (${side}) stays lit`,
        );
        // the prediction asked once the side is chosen (gate B of lesson 2: never seen)
        await shot(ctx, `${ctx.name}-${i + 1}-predict`);
      } else {
        await until(page, (s) => s.stage === 'predict', null, `${tag}: the prediction`);
        side = await page.getAttribute(SK, 'data-iq-side');
        if (r.side === 'other' && lastSide)
          w.check(side === flip(lastSide), `${tag}: the same stake on the other side (${side}, after ${lastSide})`);
      }
      const law = stakeTruth({ ...r.fig, beyondD: side === 'far' });
      await click(page, '[data-iq-predict="yes"]');
      await factsAre(ctx, `${tag} (${side})`, { rope: law.fact }, 'yes', law.parallel ? 'yes' : 'no');
      await shot(ctx, `${ctx.name}-${i + 1}-${side}`);
      lastSide = side;
    }
    await tellsNothing(w, page, tag, ctx.forbid(), SK);
    if (!isLast(spec, i)) await next(ctx, tag, { i: i + 1, j: 0, t: 0 });
  }
}

// ─────────────────────────────────── extend (🧭) ───────────────────────────────────

async function extendRounds(ctx, spec) {
  const { page, w } = ctx;
  for (const [i, r] of spec.rounds.entries()) {
    const tag = `${ctx.name}, round ${i + 1}`;
    await until(page, (s, a) => s && s.i === a, i, `${tag} opens`);
    if (r.shown) {
      await shownRound(ctx, spec, i, tag);
      continue;
    }
    await until(page, (s) => s.stage === 'predict', null, `${tag}: the prediction`);
    if (i === spec.rounds.length - 1) await fits(ctx, `${ctx.name}-predict`);
    // the trap of the rounded ratios: « متوازيان » said, the lines prolonged by the world
    const law = stakeTruth(r.fig);
    await click(page, '[data-iq-predict="parallel"]');
    const want = law.meets ? { meet: 'yes', 'meet-at': law.OI } : { rope: 'on', meet: 'none' };
    await factsAre(ctx, tag, want, 'parallel', law.meets ? 'meet' : 'parallel');
    await shot(ctx, `${ctx.name}-${i + 1}-${law.meets ? `meet-${law.OI}` : 'parallel'}`);
    await tellsNothing(w, page, tag, ctx.forbid(), SK);
    if (!isLast(spec, i)) await next(ctx, tag, { i: i + 1, j: 0, t: 0 });
  }
}

const MODES = { plant: plantRounds, extend: extendRounds };

/** `stake` — its two modes; the opening checked, then every round of the spec. */
export async function stakeExperiment(ctx, spec) {
  const { w, page } = ctx;
  await page.waitForSelector(SK, { timeout: 15000 });
  const mode = await page.getAttribute(SK, 'data-iq-mode');
  w.expect(
    mode === spec.mode && MODES[mode],
    `${ctx.name}: the experiment « stake » opens in its mode « ${spec.mode} »`,
  );
  await tellsNothing(w, page, `${ctx.name}, the opening`, ctx.forbid(), SK);
  await fits(ctx, `${ctx.name}-open`);
  await MODES[mode](ctx, spec);
  await fits(ctx, `${ctx.name}-end`);
}
