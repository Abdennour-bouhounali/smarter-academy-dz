/**
 * THE EXPERIMENTS « جرّب » of lesson `aksiya-talis` — the first beat of its two forges (`forges.js › inquiry`). Both are
 * the world's kind `stake` (`nilePyramids/stake.js`, the screen `InquiryStake.jsx`, the words `stakeText.js`), one MODE
 * each (no two keys share a (kind, mode) — `inquiries.test.js`). Every number is `math.js`'s, computed (design §3.1,
 * §3.2, « As built »); every verdict is the law's (`packages/core/arithmetic/thales.js`), never written here.
 *
 *   🔁 `plant`   the sheet shows LENGTHS only (gate B2). R1, R2: HIS two canals as the world logged them, his misses
 *               first (`plantSpec(rows)` builds them from the field's evidence, `story.evidence`; with no log, the right
 *               stakes the story guarantees). R3a: figure H (cos O = 3/5, OA = 45, OB = 42), C beyond O at 21, OD = 19,6
 *               — he chooses D's side FIRST (lit, nothing drawn), then predicts, then the world plants and lays the
 *               carried rope (gate C3); R3b: the same OD on the other side. R4: C between O and A at 40,5, a rope of
 *               CD = 35,1 turned round C lands twice on [OB] (37,8 and 10,8) — a prediction for each landing.
 *   🧭 `extend`  the two quotients stand on the sheet (🔁 is sealed). X1: HIS yard — the apprentice's track (38, 45),
 *               then his own stake D′ (57), as the world showed them; X2 (13, 19: « 0,8 » both), X4 (beyond O, 14 and
 *               21), X5 (its own figure 46 / 41, OC = OD = 3: « 0,07 » and « 0,1 » both) — he predicts « يلتقيان » ·
 *               « متوازيان », the world prolongs the lines and shows where they meet, or the carried rope.
 * Every sentence is a FACT (the kind's `STAKE_TEXT`; this lesson adds none): no key's name, no rule (`inquiries.test.js`).
 */
import { K1, K2, NUMBERS, SITE, compare, equal, minus, write } from './math';
import { JUDGED } from './story';

const ZERO = '0';
const isBeyond = (x) => compare(x, ZERO) < 0;
const lengthOf = (x) => (isBeyond(x) ? write(minus(ZERO, x)) : write(x));

/** The letters of a figure of the sheet (the vertex O, A and C on one line, B and D on the other). */
const LETTERS = { O: 'O', A: 'A', B: 'B', C: 'C', D: 'D' };

/**
 * A placement of the kind `stake` from SIGNED abscissas (negative: across the vertex from the reference stake), as
 * `math.js` writes them: lengths as text, the sides as `beyondC` / `beyondD`. Without `OD` the stake D is not placed.
 */
export function placement({ names = LETTERS, cos, OA, OB, OC, OD }) {
  return {
    names,
    cos,
    OA: write(OA),
    OB: write(OB),
    OC: lengthOf(OC),
    beyondC: isBeyond(OC),
    ...(OD != null ? { OD: lengthOf(OD), beyondD: isBeyond(OD) } : {}),
  };
}
/** A placement's stake D from a signed abscissa. */
export const stakeAt = (od) => ({ OD: lengthOf(od), beyondD: isBeyond(od) });

// ═════════════════════════ 🔁 `plant` ═════════════════════════

const FIELD_COS = SITE.field.cos;
/** HIS two canals: the field's judged slides (`story.js › JUDGED`), the reference stakes and the first end. */
const CANALS = ['plantN', 'plantQ'];
const canalFig = (step) => {
  const j = JUDGED[step];
  return placement({ names: j.names, cos: FIELD_COS, OA: j.OA, OB: j.OB, OC: j.OC });
};
/** At most this many misses of a canal are shown before the stake that reached the line (the log's column). */
export const MISSES_SHOWN = 3;

/**
 * His tries of a canal, as the world logged them (`story.evidence` rows of that step): the misses first, in his order,
 * each knot once, the last `MISSES_SHOWN`; then the stake that reached the line — the right one, which the story
 * guarantees (the step is done only on it), even when the log lost it.
 */
export function canalTries(rows, step) {
  const j = JUDGED[step];
  const knots = [];
  for (const r of rows ?? []) {
    if (r?.step !== step || r.len?.OD == null || equal(r.len.OD, ZERO) || equal(r.len.OD, j.right)) continue;
    if (!knots.some((k) => equal(k, r.len.OD))) knots.push(write(r.len.OD));
  }
  return [...knots.slice(-MISSES_SHOWN), j.right].map(stakeAt);
}

const H = NUMBERS.aksiya.figure;
const R3 = NUMBERS.aksiya.R3a;
const R4 = NUMBERS.aksiya.R4;
/** R3's figure: C beyond O at 21, the stake D at 19,6 — its side is HIS to choose (no `beyondD`). */
const R3_FIG = (() => {
  const { beyondD: _side, ...fig } = placement({ cos: H.cos, OA: H.OA, OB: H.OB, OC: R3.OC, OD: R3.OD });
  return fig;
})();

/** The rounds of 🔁's experiment, his canals from the field's evidence (`story.evidence(game, 'field')`). */
export function plantSpec(rows = []) {
  return {
    kind: 'stake',
    mode: 'plant',
    rounds: [
      ...CANALS.map((step) => ({ shown: true, fig: canalFig(step), tries: canalTries(rows, step) })),
      { side: 'choose', fig: R3_FIG },
      { side: 'other', fig: R3_FIG },
      { swing: R4.CD, fig: placement({ cos: H.cos, OA: H.OA, OB: H.OB, OC: R4.D1.OC }) },
    ],
  };
}
/** The experiment with no log (his two right canals only) — and the shape of every `plantSpec`. */
export const PLANT_INQUIRY = plantSpec([]);
/** The round of each part of the experiment. */
export const PLANT_ROUNDS = { canal1: 0, canal2: 1, R3a: 2, R3b: 3, R4: 4 };

// ═════════════════════════ 🧭 `extend` ═════════════════════════

const X = NUMBERS.madbuta;
const yardFig = (step, c) => placement({ names: JUDGED[step].names, ...c });

export const EXTEND_INQUIRY = {
  kind: 'stake',
  mode: 'extend',
  rounds: [
    // X1 — HIS yard, as the world showed it: the apprentice's track, then his own stake D′
    { shown: true, fig: yardFig('measureOD', X.X1) },
    { shown: true, fig: yardFig('plantD2', X.X1b) },
    // X2 — 13/16 and 19/24, « 0,8 » both; X4 — C and D beyond O; X5 — its own figure, « 0,07 » and « 0,1 » both
    { fig: placement(X.X2) },
    { fig: placement(X.X4) },
    { fig: placement(X.X5) },
  ],
};
/** The round of each part of the experiment. */
export const EXTEND_ROUNDS = { apprentice: 0, his: 1, X2: 2, X4: 3, X5: 4 };

/** The experiment of each key (its spec; 🔁's with no log). */
export const INQUIRIES = { [K1]: PLANT_INQUIRY, [K2]: EXTEND_INQUIRY };
