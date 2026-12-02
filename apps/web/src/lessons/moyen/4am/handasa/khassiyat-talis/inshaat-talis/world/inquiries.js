/**
 * THE EXPERIMENTS « جرّب » of lesson `inshaat-talis` — the first beat of each of its three forges (`forges.js ›
 * inquiry`). One kind, `construct` (the world's: `nilePyramids/construct.js` and its three modes, the screen
 * `InquiryConstruct.jsx`, its words `constructText.ar.js`), each key in a mode of its own — no two keys share a
 * (kind, mode) (`inquiries.test.js`). Every round is taken from `math.js › GIVENS` (design v3 §3.2–§3.4, « As built »):
 *
 *   🪢 `divide`  R1 HIS boundary [AB] = 47 into 7 · R2 the same, R1's join and set-square kept, another opening on the
 *                ray below · R3 the apprentice's sand [CD] = 26: steps 3, 3, 3, 4, P4 joined, the parallels (6, 6, 6, 8).
 *   ⚖️ `ratio`   on [AB] = 46, one opening of 3 knots on both parallels: R0 the stone at a knot (MA/MB = 5/4, the
 *                guess) · R1 HIS stone M (5/4, between A and B) · R2 the apprentice's two openings (2 and 3) · R3 the
 *                post N (9/5, outside) · R4 the jetty post J (2/9, outside).
 *   📏 `fourth`  R0 the garden 15 → 13 on the plan, its other side 12 at a knot · R1 HIS plan a = 15, b = 13, c = 12
 *                (x = 10,4) · R2 the apprentice joins D · R3 5, 11, 4 (8,8, a plan larger than its model) · R4 a = 7,
 *                b = 6, c the hypotenuse of legs 4 and 5 (√41).
 * Every sentence is the kind's, and a FACT (`inquiries.test.js` lists each key's forbidden words); this file writes no
 * sentence of its own.
 */
import { GIVENS } from './math';

const F = GIVENS.field;
const DV = GIVENS.divide;
const RV = GIVENS.river;
const FO = GIVENS.fourth;

/** The compass lays whole knots: the kind reads an opening or a step as a number. */
const knots = (xs) => xs.map(Number);

/** 🪢 the fan from one ray (mode `divide`). */
export const DIVIDE_INQUIRY = {
  kind: 'construct',
  mode: 'divide',
  rounds: [
    { id: 'R1', seg: { A: 'A', B: 'B', len: F.AB }, n: F.n, mirror: Number(F.opening) },
    { id: 'R2', seg: { A: 'A', B: 'B', len: F.AB }, n: F.n, keep: 'R1' },
    {
      id: 'R3',
      seg: { A: 'C', B: 'D', len: DV.apprentice.L },
      n: DV.apprentice.steps.length,
      given: { steps: knots(DV.apprentice.steps), join: DV.apprentice.steps.length, square: 'join' },
    },
  ],
};

const RIVER_SEG = { A: 'A', B: 'B', len: RV.AB };
const record = (name, r) => ({ seg: RIVER_SEG, p: r.p, q: r.q, where: r.where, name, opening: Number(RV.opening) });

/** ⚖️ the two parallel graduated lines (mode `ratio`). */
export const RATIO_INQUIRY = {
  kind: 'construct',
  mode: 'ratio',
  rounds: [
    { id: 'R0', ...record('M', RV.M), guess: true },
    { id: 'R1', ...record('M', RV.M) },
    {
      id: 'R2',
      ...record('M', RV.M),
      given: {
        a: [RV.M.p, Number(RV.apprentice.a), 'up'],
        b: [RV.M.q, Number(RV.apprentice.b), 'down'],
      },
    },
    { id: 'R3', ...record('N', RV.N) },
    { id: 'R4', ...record('J', RV.J) },
  ],
};

/** 📏 two rays and one parallel, in the bank's layout (mode `fourth`). */
export const FOURTH_INQUIRY = {
  kind: 'construct',
  mode: 'fourth',
  rounds: [
    { id: 'R0', guess: { garden: [FO.garden.side, FO.garden.other], plan: FO.garden.plan } },
    { id: 'R1', ropes: { ...FO.R1 } },
    { id: 'R2', ropes: { ...FO.R1 }, given: { join: 'D' } },
    { id: 'R3', ropes: { ...FO.R3 } },
    { id: 'R4', ropes: { a: FO.R4.a, b: FO.R4.b, legs: [...FO.R4.legs] } },
  ],
};
