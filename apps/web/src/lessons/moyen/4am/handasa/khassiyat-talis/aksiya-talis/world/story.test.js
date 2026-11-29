/**
 * THE STORY of lesson `aksiya-talis` in « الأهرامات », tested as DATA (no test needs the 3D world): the ground of each
 * stage in the shapes of the shared contract (docs/reports/gates/UNIT9_L3_GATE_A_2.md « The shared contract »), the
 * design's table of numbers (UNIT9_L2_AKSIYA_TALIS_DESIGN.md §5) recomputed from the givens, the mission that needs both
 * keys and names no road on its open card (C1), the help ladder, the forges' evidence, and no rule before its seal.
 */
import { describe, it, expect } from 'vitest';
import {
  said,
  agreementErrors,
  looseComma,
  equalitiesHold,
} from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank.js';
import { boxesOf } from '../../../../../../common/gameworld/kit/authoring/forgeBlocks';
import { figureQuality, validateGeoFigure } from '../../../../../../common/components/geoFigure';
import { STAGE_IDS, carryFact } from '../../../../../../common/gameworld/nilePyramids/logic';
import { groundFit } from '../../../../../../common/gameworld/nilePyramids/test/groundFit';
import { NilePyramidsGame } from '../../../../../../common/gameworld/nilePyramids/Game';
import { WORLD_TEXT } from '../../../../../../common/gameworld/nilePyramids/strings';
import { GROUND, JUDGED, MISSION_ORDER, MISSION_ROUND, RECALL_L1, SAY, STEPS, STORY, plantedAt } from './story';
import { TABLETS } from './tablets';
import { KEYS } from './journey';
import { LEGS } from './run';
import { STORY_TEXT } from './text';
import {
  FIELD_BC,
  FIELD_RIGHT,
  K1,
  K2,
  MISSION_RIGHT,
  NUMBERS,
  POINTS,
  SITE,
  YARD_RIGHT,
  approx,
  casePoints,
  equal,
  lengthOf,
  meetDistance,
  meetOf,
  over,
  plus,
  rounded,
  times,
  write,
} from './math';

import { RIGHT_POINTS } from './test/oracle';

/** The right signed knot of every judged slide. */
const RIGHT_KNOTS = Object.fromEntries(Object.entries(JUDGED).map(([k, j]) => [k, j.right]));
/** The distance from P to the line (XY) in metres, as a float — for the design's table. */
const gapOf = (P, X, Y) => {
  const [p, x, y] = [P, X, Y].map((q) => q.map((c) => approx(c)));
  const [du, dv] = [y[0] - x[0], y[1] - x[1]];
  return Math.abs(du * (p[1] - x[1]) - dv * (p[0] - x[0])) / Math.hypot(du, dv);
};
const near = (x, y, eps = 0.01) => expect(Math.abs(x - y), `${x} ≈ ${y}`).toBeLessThan(eps);
/** The world's verdict on a judged step for a signed knot, and the two gaps (first end, stake) in metres. */
function judge(stepId, knot, points = POINTS[JUDGED[stepId].stage]) {
  const s = STEPS[stepId];
  const P = { ...points, ...RIGHT_POINTS };
  const second = s.plants ? plantedAt(stepId, knot) : points[s.stake];
  const [X, Y] = s.judge.ref.map((k) => P[k]);
  const first = P[s.judge.from];
  return { fact: carryFact(first, second, X, Y), g1: gapOf(first, X, Y), g2: gapOf(second, X, Y) };
}

describe('the ground of each stage, in the shapes of the shared contract', () => {
  it('three stages of the world’s, in the order of the docks; one forge per stage with a table; two legs', () => {
    expect(STORY.stages).toEqual(['field', 'workshop', 'plateau']);
    for (const id of STORY.stages) expect(STAGE_IDS).toContain(id);
    expect(Object.keys(STORY.ground)).toEqual(STORY.stages);
    expect(STORY.forges).toEqual({ field: K1, workshop: K2 });
    expect(STORY.legs).toBe(LEGS);
    expect(STORY.legs).toHaveLength(2);
    for (const [stage, key] of Object.entries(STORY.forges)) {
      const g = GROUND[stage];
      expect(g.steps.at(-1)).toMatchObject({ kind: 'forge', key });
      expect(g.points[g.table], stage).toBeTruthy();
    }
    expect(GROUND.plateau.steps).toEqual([{ kind: 'mission', id: 'mission', at: 'O' }]);
  });

  it('every field of the contract: points [u, v] of exact texts, stakes, given lengths, lines, area, steps', () => {
    const ids = [];
    for (const [stage, g] of Object.entries(GROUND)) {
      for (const [name, p] of Object.entries(g.points)) {
        expect(p, `${stage} ${name}`).toHaveLength(2);
        for (const x of p) expect(typeof x, `${stage} ${name}`).toBe('string');
      }
      for (const s of g.stakes) expect(g.points[s], `${stage} stake ${s}`).toBeTruthy();
      for (const { seg, len } of g.given) {
        expect(equal(lengthOf(g.points[seg[0]], g.points[seg[1]]), len), `${stage} ${seg}`).toBe(true);
        // a given length is never one a step asks
        expect(g.steps.map((s) => s.seg)).not.toContain(seg);
      }
      for (const l of g.lines) {
        expect(['tape', 'road', 'canal']).toContain(l.kind);
        for (const k of [l.from, l.to]) expect(g.points[k], `${stage} line ${k}`).toBeTruthy();
      }
      for (const k of g.area ?? []) expect(g.points[k]).toBeTruthy();
      for (const s of g.steps) {
        ids.push(s.id);
        if (s.kind !== 'slide') continue;
        const known = new Set([...Object.keys(g.points), ...g.steps.map((t) => t.plants).filter(Boolean)]);
        for (const k of [s.from, s.toward, s.stake, ...(s.judge ? [s.judge.from, ...s.judge.ref] : [])].filter(Boolean))
          expect(known.has(k), `${s.id}: ${k}`).toBe(true);
        // every line a stake is planted along has a RATIONAL length (exact plants)
        expect(lengthOf(g.points[s.from], g.points[s.toward]), s.id).not.toBe(null);
        // a measuring slide ties on its target: its stake stands at exactly that knot
        if (s.target) expect(equal(lengthOf(g.points[s.from], g.points[s.stake]), s.target), s.id).toBe(true);
        else expect(s.plants, s.id).toBeTruthy();
      }
    }
    expect(new Set(ids).size).toBe(ids.length);
    // a step's id is never a register key (defects.md D51)
    const segs = Object.values(GROUND).flatMap((g) => [...g.given.map((x) => x.seg), ...g.steps.map((s) => s.seg)]);
    for (const id of ids) expect(segs).not.toContain(id);
  });

  it('the field: the bank along u, the field inland, the table outside the field and the triangle APQ', () => {
    const P = GROUND.field.points;
    expect(P.B).toEqual(['-11', '0']);
    expect(P.C).toEqual([write(plus('-11', FIELD_BC)), '0']);
    for (const k of ['A', 'M', 'P']) expect(Number(P[k][1].replace(',', '.'))).toBeGreaterThan(0);
    // T on the other side of (AB) from C, and of (AC) from B
    const side = (p, a, b) => Math.sign(gapSigned(p, a, b));
    expect(side(P.T, P.B, P.A)).not.toBe(side(P.C, P.B, P.A));
  });
});
/** A signed distance to (ab) — for the side tests only. */
const gapSigned = (p, a, b) => {
  const f = (x) => Number(String(x).replace(',', '.'));
  const [ux, uy] = [f(b[0]) - f(a[0]), f(b[1]) - f(a[1])];
  return ux * (f(p[1]) - f(a[1])) - uy * (f(p[0]) - f(a[0]));
};

describe('the design’s table of numbers (§5), recomputed from the givens', () => {
  it('the field: BC = 85,8; AN = 48 towards C; AQ = 24 behind A; PQ = 23,4', () => {
    expect(FIELD_BC).toBe('85,8');
    expect(FIELD_RIGHT).toEqual({ AN: '56', AQ: '-24' });
    expect(RIGHT_KNOTS).toMatchObject({ plantN: '56', plantQ: '-24', measureOD: '57', plantD2: '57' });
    expect(lengthOf(RIGHT_POINTS.Q, POINTS.field.P)).toBe('23,4');
  });

  it('canal 1 (to the bank): 56 on (19,2 and 19,2); 57 over by 0,6; 22 under by 20,4; 68 over by 7,2; 56 behind A under by 67,2', () => {
    const rows = [
      ['56', 'on', 19.2, 19.2],
      ['57', 'over', 19.2, 18.6],
      ['22', 'under', 19.2, 39.6],
      ['68', 'over', 19.2, 12],
      ['-56', 'under', 19.2, 86.4],
    ];
    for (const [k, fact, g1, g2] of rows) {
      const j = judge('plantN', k);
      expect(j.fact, k).toBe(fact);
      near(j.g1, g1);
      near(j.g2, g2);
    }
    // the inverted ratio's nearest knot: 21,875 → 22; the difference 88 − (55 − 35) = 68
    expect(write(over(times(SITE.field.AB, SITE.field.AM), SITE.field.AC))).toBe('21,875');
  });

  it('canal 2 (to canal 1): 24 behind A on (48); 24 towards C over by 28,8; 9 behind over by 9; 25 behind under by 0,6', () => {
    const rows = [
      ['-24', 'on', 48, 48],
      ['24', 'over', 48, 19.2],
      ['-9', 'over', 48, 39],
      ['-25', 'under', 48, 48.6],
    ];
    for (const [k, fact, g1, g2] of rows) {
      const j = judge('plantQ', k);
      expect(j.fact, k).toBe(fact);
      near(j.g1, g1);
      near(j.g2, g2);
    }
  });

  it('the yard: the apprentice’s 45 passes the old track by about 8 m (21,92 laid, 13,95 needed); D′ at 57 on; they meet ≈ 99 m away', () => {
    const a = judge('measureOD', null);
    expect(a.fact).toBe('over');
    near(a.g1, 21.92);
    near(a.g2, 13.95);
    expect(YARD_RIGHT.OD2).toBe('57');
    expect(judge('plantD2', '57').fact).toBe('on');
    expect(meetDistance(NUMBERS.madbuta.X1)).toBe(99);
    expect(meetDistance(NUMBERS.madbuta.X1b)).toBe(null);
  });

  it('🔁 plant: H’s AB = 39; R3 7/15 (19,6 either side: on, over), CD 18,2; R4 k = 0,9 — D₁ 37,8 on, D₂ 10,8 under, CD 35,1', () => {
    const A = NUMBERS.aksiya;
    expect(A.figure.AB).toBe('39');
    expect([A.R3a.OD, A.R3b.OD]).toEqual(['-19,6', '19,6']);
    expect([A.R3a.r1, A.R3a.r2]).toEqual(['7/15', '7/15']);
    expect([A.R3a.parallel, A.R3b.parallel, A.R3b.ratiosEqual]).toEqual([true, false, true]);
    const P = (c) => casePoints(c);
    const verdictOf = (c) => {
      const p = P(c);
      return { fact: carryFact(p.C, p.D, p.A, p.B), g1: gapOf(p.C, p.A, p.B), g2: gapOf(p.D, p.A, p.B) };
    };
    expect(verdictOf(A.R3a).fact).toBe('on');
    near(verdictOf(A.R3a).g1, 56.86);
    expect(verdictOf(A.R3b).fact).toBe('over');
    near(verdictOf(A.R3b).g2, 20.68);
    expect(lengthOf(P(A.R3a).C, P(A.R3a).D)).toBe('18,2');
    expect(lengthOf(P(A.R3b).C, P(A.R3b).D)).toBe(null);
    expect([A.R4.D1.OC, A.R4.D1.OD, A.R4.D2.OD, A.R4.CD]).toEqual(['40,5', '37,8', '10,8', '35,1']);
    expect(lengthOf(P(A.R4.D1).C, P(A.R4.D1).D)).toBe('35,1');
    expect(lengthOf(P(A.R4.D2).C, P(A.R4.D2).D)).toBe('35,1');
    expect(verdictOf(A.R4.D1).fact).toBe('on');
    expect(verdictOf(A.R4.D2).fact).toBe('under');
    near(verdictOf(A.R4.D2).g1, 3.88);
    near(verdictOf(A.R4.D2).g2, 28.8);
    expect(A.R4.D2.r2).toBe('9/35');
    // the third ratio holds on D₂ AND the order is the same — and the rope stops short (E2·S1 refuted, C6)
    expect(equal(over(A.R4.CD, A.figure.AB), A.R4.D2.r1)).toBe(true);
    expect(A.R4.D2.sameOrder).toBe(true);
    // the attacks on 40 / 36: nested 26 → 23,4 on; 34 beyond O, 30,6 on B's side: over (62,36 against 5,06)
    expect(A.attack1.OD).toBe('23,4');
    expect(verdictOf(A.attack1).fact).toBe('on');
    expect(A.attack2.OD).toBe('30,6');
    expect(verdictOf(A.attack2).fact).toBe('over');
    near(verdictOf(A.attack2).g1, 62.36);
    near(verdictOf(A.attack2).g2, 5.06);
    // the last step: 18/34 = 27/51 = 9/17
    expect(write(over(A.use.KG, A.use.KE))).toBe('9/17');
    expect(write(over(A.use.KH, A.use.KF))).toBe('9/17');
  });

  it('🧭 extend: X2 « 0,8 » both, 312 ≠ 304, meets 140 m away; X4 parallel 336; X5 « 0,07 » and « 0,1 » both, 123 ≠ 138, 314 m', () => {
    const X = NUMBERS.madbuta;
    expect(X.X1.cross).toEqual(['912', '720']);
    expect(X.X1b.cross).toEqual(['912', '912']);
    expect(X.X1b.wrongDiagonal).toEqual(['2166', '384']);
    expect([rounded(X.X2.r1, 1), rounded(X.X2.r2, 1)]).toEqual(['0,8', '0,8']);
    expect([rounded(X.X2.r1, 2), rounded(X.X2.r2, 2)]).toEqual(['0,81', '0,79']);
    expect(X.X2.cross).toEqual(['312', '304']);
    expect(X.X2.wrongDiagonal).toEqual(['247', '384']);
    expect(meetDistance(X.X2)).toBe(140);
    // C2: at the figure the two lines stand about 3 m apart, the figure 24 m wide — seen
    const p2 = casePoints(X.X2);
    near(gapOf(p2.C, p2.A, p2.B), 2.99, 0.02);
    near(gapOf(p2.D, p2.A, p2.B), 3.32, 0.02);
    expect(X.X4.OD).toBe('-21');
    expect(X.X4.parallel).toBe(true);
    expect(X.X4.cross).toEqual(['336', '336']);
    expect(X.X4.wrongDiagonal).toEqual(['294', '384']);
    expect([rounded(X.X5.r1, 2), rounded(X.X5.r2, 2), rounded(X.X5.r1, 1), rounded(X.X5.r2, 1)]).toEqual([
      '0,07',
      '0,07',
      '0,1',
      '0,1',
    ]);
    expect(X.X5.cross).toEqual(['123', '138']);
    expect(X.X5.wrongDiagonal).toEqual(['9', '1886']);
    expect(meetDistance(X.X5)).toBe(314);
    // C2: the two lines start ~36 m apart at the figure
    const p = casePoints(X.X5);
    near(gapOf(p.C, p.A, p.B), 36.01, 0.02);
    near(gapOf(p.D, p.A, p.B), 35.71, 0.02);
    // the attacks: a butterfly 11 / 12 (264 ≠ 192, ≈ 89 m); nested 26 / 39 parallel (624)
    expect(X.attack1.cross).toEqual(['264', '192']);
    expect(meetDistance(X.attack1)).toBe(89);
    expect(X.attack2.OD).toBe('39');
    expect(X.attack2.cross).toEqual(['624', '624']);
    expect(X.attack2.parallel).toBe(true);
    // the last step: 23/41 and 18/32 round alike to 0,1 and 0,01; 736 ≠ 738
    const U = X.use;
    const [r1, r2] = [over(U.AM, U.AB), over(U.AN, U.AC)];
    expect([rounded(r1, 1), rounded(r2, 1), rounded(r1, 2), rounded(r2, 2)]).toEqual(['0,6', '0,6', '0,56', '0,56']);
    expect([write(times(U.AM, U.AC)), write(times(U.AB, U.AN))]).toEqual(['736', '738']);
  });

  it('the mission: (CD) on (99 m laid); (CF) over by 5,66; (CE) over by 69,3 and meets (AB) ≈ 80 m from O; 2665 ≠ 3185', () => {
    const P = POINTS.plateau;
    const road = (s) => ({ fact: carryFact(P.C, P[s], P.A, P.B), g1: gapOf(P.C, P.A, P.B), g2: gapOf(P[s], P.A, P.B) });
    expect(road('D').fact).toBe('on');
    near(road('D').g1, 98.99);
    expect(road('F').fact).toBe('over');
    near(road('F').g1 - road('F').g2, 5.66);
    expect(road('E').fact).toBe('over');
    near(road('E').g1 - road('E').g2, 69.3);
    const I = meetOf(P.C, P.E, P.A, P.B).map(approx);
    near(Math.hypot(...I), 79.9, 0.1);
    expect([MISSION_RIGHT, MISSION_ORDER, MISSION_ROUND]).toEqual(['D', 'E', 'F']);
    const MI = NUMBERS.mission;
    expect([write(times(MI.OF, MI.OA)), write(times(MI.OB, MI.OC))]).toEqual(['2665', '3185']);
    expect([write(over(MI.OC, MI.OA)), write(over(MI.OD, MI.OB)), write(over(MI.OF, MI.OB))]).toEqual([
      '7/13',
      '7/13',
      '41/91',
    ]);
    expect([rounded(over(MI.OF, MI.OB), 1), rounded(over(MI.OC, MI.OA), 1)]).toEqual(['0,5', '0,5']);
  });

  it('no evidence column writes a number twice (N10): 🔁’s field, H and attacks; 🧭’s yard, X2, X4, X5, attacks', () => {
    const column = (cases, extra = []) => {
      const xs = [...extra, ...cases.flatMap((c) => [c.OA, c.OB, c.OC, c.OD].map((x) => x.replace('-', '')))];
      return xs;
    };
    const A = NUMBERS.aksiya;
    const k1 = new Set(column([A.R3a, A.R4.D1, A.R4.D2, A.attack1, A.attack2]));
    // H's OA, OB repeat across its rounds: the figure is one; across figures no number of one stands in another
    const f = SITE.field;
    for (const x of [f.AB, f.AC, f.AM, f.AP, FIELD_RIGHT.AN, '24']) expect(k1.has(x), x).toBe(false);
    const X = NUMBERS.madbuta;
    const yard = new Set([SITE.yard.OA, SITE.yard.OB, SITE.yard.OC, SITE.yard.OD, YARD_RIGHT.OD2]);
    for (const c of [X.X2, X.X4, X.X5, X.attack1, X.attack2])
      for (const x of [c.OC, c.OD].map((v) => v.replace('-', ''))) expect(yard.has(x), x).toBe(false);
  });

  it('its pairs are the platform’s own: none on a line of the bank or of another story (lesson-bank-numbers --check)', () => {
    const bank = readBank('aksiya-talis');
    const stories = storiesOf({ exceptId: 'aksiya-talis' });
    const A = NUMBERS.aksiya;
    const X = NUMBERS.madbuta;
    const groups = [
      [SITE.field.AB, SITE.field.AC, SITE.field.AM, FIELD_RIGHT.AN, SITE.field.AP, '24', '85,8', '23,4'],
      [A.figure.OA, A.figure.OB, A.figure.AB, '21', '19,6', '18,2', A.R4.D1.OC, A.R4.D1.OD, A.R4.D2.OD, A.R4.CD],
      [A.attack1.OA, A.attack1.OB, A.attack1.OC, A.attack1.OD, '34', A.attack2.OD.replace('-', '')],
      [A.use.KE, A.use.KG, A.use.KF, A.use.KH],
      [SITE.yard.OA, SITE.yard.OB, SITE.yard.OC, SITE.yard.OD, YARD_RIGHT.OD2],
      [X.X2.OC, X.X2.OD],
      [X.X4.OC.replace('-', ''), X.X4.OD.replace('-', '')],
      [X.X5.OA, X.X5.OB, X.X5.OC],
      [X.attack1.OC.replace('-', ''), X.attack1.OD.replace('-', '')],
      [X.attack2.OC, X.attack2.OD],
      [X.use.AM, X.use.AB, X.use.AN, X.use.AC, '736', '738'],
      [...Object.values(NUMBERS.mission), '2665', '3185'],
    ];
    const found = [];
    for (const g of groups) {
      const nums = [...new Set(g)].map((x) => Number(String(x).replace(',', '.')));
      for (let i = 0; i < nums.length; i += 1)
        for (let j = i + 1; j < nums.length; j += 1) {
          const c = collisions(bank, [nums[i], nums[j]], { stories });
          if (!c.clear) found.push(`${nums[i]};${nums[j]}${c.bankLines.length ? ' bank' : ''}`);
        }
    }
    // Checked pair by pair (the design's `--check` passed groups of more than two numbers, for which
    // scripts/lesson-bank-numbers.mjs checks only the numbers ≥ 100): NO pair stands on a line of the BANK (the design's
    // 30 ; 24, 22 ; 33, 36 ; 54 and 13 ; 20 did — replaced 2026-11-28, each round keeping its role). These pairs stand
    // only on a line of ANOTHER lesson's story (a buoy list, a comment): kept, by the orchestrator's decision.
    expect(found.filter((x) => x.endsWith('bank'))).toEqual([]);
    const KNOWN = [
      '35;15', // field AM, AP
      '35;24', // field AM, AQ
      '35;56', // field AM, AN
      '36;26', // 🔁 attack 1 (OB, OC)
      '36;34', // 🔁 attack 2 (OB, OC)
      '18;27', // 🔁 last step KG, KH
      '11;12', // 🧭 attack 1
      '26;39', // 🧭 attack 2
      '65;91', // the mission's OA, OB
      '35;91', // the mission's OC, OB
    ];
    expect(found.sort()).toEqual(KNOWN.sort());
  });
});

/** A game that records what the story makes it say. */
const fakeGame = ({ log = [] } = {}) => {
  const says = [];
  const lit = [];
  const g = { says, lit, log, done: {}, T: WORLD_TEXT, state: { recall: [] }, say: (t) => says.push(t) };
  g.lightRows = (ids) => lit.push(ids);
  g.set = (patch) => (g.state = { ...g.state, ...patch });
  return g;
};
/** A log through the two stages, as the world writes it ({ stage, step, knot, fact, side }) — misses first. */
const LOG = [
  { stage: 'field', kind: 'judge', step: 'plantN', knot: 22, fact: 'under', side: false },
  { stage: 'field', kind: 'judge', step: 'plantN', knot: 56, fact: 'on', side: false },
  { stage: 'field', kind: 'judge', step: 'plantQ', knot: 24, fact: 'over', side: true },
  { stage: 'field', kind: 'judge', step: 'plantQ', knot: -24, fact: 'on', side: false },
  { stage: 'workshop', kind: 'judge', step: 'measureOD', knot: 45, fact: 'over', side: false },
  { stage: 'workshop', kind: 'judge', step: 'plantD2', knot: 50, fact: 'under', side: false },
  { stage: 'workshop', kind: 'judge', step: 'plantD2', knot: 57, fact: 'on', side: false },
];

describe('the mission « طريق الحجارة » needs both keys (§4)', () => {
  const RIGHT = { r1n: '7', r1d: '13', r2n: '49', r2d: '91', r3n: '41', r3d: '91', road: 'CD', order: 'E', cross: 'F' };
  it('the right card is accepted; every wrong line is answered with a fact, never « wrong »', () => {
    expect(STORY.mission.check(RIGHT)).toBe('ok');
    expect(STORY.mission.check({ ...RIGHT, r1n: '35', r1d: '65' })).toBe('ok');
    const names = STORY.mission.lines().flatMap((l) => boxesOf(l.tokens).map((t) => t.slot ?? t.choice));
    expect(names.sort()).toEqual(Object.keys(RIGHT).sort());
    const wrong = [
      { r1n: '13', r1d: '7' },
      { r1n: '', r1d: '' },
      { r2n: '49', r2d: '65' },
      { r3n: '49', r3d: '91' },
      { road: 'CE' },
      { road: 'CF' },
      { road: undefined },
      { order: 'F' },
      { order: 'D' },
      { cross: 'E' },
      { cross: 'D' },
    ];
    for (const w of wrong) {
      const out = STORY.mission.check({ ...RIGHT, ...w });
      expect(out, JSON.stringify(w)).not.toBe('ok');
      said(out);
      expect(out).not.toMatch(/خطأ|خاطئ|غلط/);
    }
    expect(STORY.mission.check({ ...RIGHT, road: 'CF' })).toContain('0{,}1');
  });

  it('the world builds the road he chose BEFORE the fact — a wrong one too; nothing without a road', () => {
    for (const s of ['D', 'E', 'F'])
      expect(STORY.mission.build({ road: `C${s}` })).toEqual({
        segments: [{ from: 'C', to: s, kind: 'road' }],
        ropes: [{ kind: 'carry', from: 'C', ref: ['A', 'B'], to: s }],
        shot: s,
      });
    expect(STORY.mission.build({})).toBe(null);
    expect(STORY.mission.build({ road: 'CX' })).toBe(null);
  });

  it('C1: no printed word of the open card names a road, and line 5 prints no stake’s number', () => {
    const lines = STORY.mission.lines();
    const printed = (l) =>
      l.tokens.flatMap((t) =>
        typeof t === 'string' ? [t] : t?.frac ? [t.frac.n, t.frac.d].filter((x) => typeof x === 'string') : [],
      );
    const words = [STORY.mission.title, ...STORY.mission.lead, ...lines.flatMap(printed)].join(' ');
    for (const r of ['CD', 'CE', 'CF']) expect(words, r).not.toContain(r);
    expect(printed(lines[4]).join(' ')).not.toMatch(/\d/);
    // line 4 offers the three roads, lines 5 and 6 the three stakes each
    const choices = lines.flatMap((l) => l.tokens.filter((t) => t?.choice));
    expect(choices.map((c) => c.options.map((o) => o.id))).toEqual([
      ['CD', 'CE', 'CF'],
      ['D', 'E', 'F'],
      ['D', 'E', 'F'],
    ]);
  });

  it('its figure is a valid schematic GeoFigure; the card: six lines, at most two boxes or two fractions a line', () => {
    expect(validateGeoFigure(STORY.mission.figure)).toEqual([]);
    // no name on another (« F » sat on the road between its point and D — the final pass, 2026-11-29)
    expect(figureQuality(STORY.mission.figure).filter((q) => q.startsWith('label'))).toEqual([]);
    const lines = STORY.mission.lines();
    expect(lines).toHaveLength(6);
    for (const l of lines) expect(boxesOf(l.tokens).length).toBeLessThanOrEqual(2);
    for (const s of [STORY.mission.title, ...STORY.mission.lead]) said(s);
  });
});

describe('the help ladder and the forges’ evidence', () => {
  it('n = 1 lights the register rows; n = 2 shows lesson 1’s tablet line — and the side sentence only for the wrong side', () => {
    const g = fakeGame({ log: LOG.slice(0, 3) });
    expect(STORY.onMiss(g, 'plantQ', 1)).toEqual({ light: ['AP', 'AB', 'AC'] });
    const two = STORY.onMiss(g, 'plantQ', 2);
    expect(two.recall).toBe(RECALL_L1);
    expect(two.say).toBe('الوتد $P$ وراء $A$، والوتد $Q$ نحو الضفّة.');
    // canal 1 missed at 22: no side sentence at the second miss
    const g1 = fakeGame({ log: LOG.slice(0, 1) });
    expect(STORY.onMiss(g1, 'plantN', 2).say).toBeUndefined();
    expect(STORY.onMiss(g1, 'plantN', 3).say).toContain('$[AC]$');
    expect(STORY.onMiss(g1, 'measureOD', 1)).toBe(null);
    for (const k of [1, 2, 3])
      for (const id of ['plantN', 'plantQ', 'plantD2']) said(JSON.stringify(STORY.onMiss(g, id, k)));
  });

  it('story.evidence: every judged try of the stage as two lines through a vertex, the world’s fact = the exact law', () => {
    const g = fakeGame({ log: LOG });
    const field = STORY.evidence(g, 'field');
    expect(field.map((r) => r.id)).toEqual(['plantN:0', 'plantN:1', 'plantQ:0', 'plantQ:1']);
    expect(field[1]).toMatchObject({ len: { OA: '55', OB: '88', OC: '35', OD: '56' }, fact: 'on', parallel: true });
    expect(field[2]).toMatchObject({
      len: { OC: '-15', OD: '24' },
      ratiosEqual: true,
      sameOrder: false,
      parallel: false,
    });
    const yard = STORY.evidence(g, 'workshop');
    expect(yard.map((r) => r.len.OD)).toEqual(['45', '50', '57']);
    for (const r of [...field, ...yard]) {
      // the rope the world carried says what the exact law says
      expect(r.fact === 'on', r.id).toBe(r.parallel);
      for (const p of Object.values(r.points)) expect(p).toHaveLength(2);
    }
    expect(STORY.evidence(g, 'plateau')).toEqual([]);
  });
});

describe('no rule before its key: the robot, the instructions, the facts and the card « من المرسى السابق »', () => {
  /** The words of each key: no sentence played before its seal says them. */
  const WORDS = {
    [K1]: /العكسية|بالترتيب نفسه|نفس الترتيب|تكفي|النسبتان من/,
    [K2]: /مضبوط|عدم التوازي|المدوّر|متصالب|بالخلف/,
  };
  const before = {
    field: [K1, K2],
    workshop: [K2],
    plateau: [],
  };
  const stageWords = (id) => [
    ...GROUND[id].steps.map((s) => STORY_TEXT.objective[s.id]).filter(Boolean),
    ...GROUND[id].steps.flatMap((s) => Object.values(STORY_TEXT.fact[s.id] ?? {})),
    ...GROUND[id].steps.flatMap((s) =>
      [1, 2, 3].map((k) => JSON.stringify(STORY.onMiss(fakeGame({ log: LOG }), s.id, k) ?? '')),
    ),
  ];

  it('each stage’s card says what the stage before gave — facts, at most three lines', () => {
    const g = fakeGame({ log: LOG });
    expect(STORY.recall(g, 'field')).toEqual([]);
    expect(STORY.recall(g, 'workshop')).toHaveLength(2);
    expect(STORY.recall(g, 'plateau')).toHaveLength(2);
    expect(STORY.recall(fakeGame(), 'workshop')).toEqual([]);
    expect(STORY.recall(g, 'workshop')[1]).toContain('AQ = 24');
  });

  it('what is said or shown at each stage names no key still missing; after a seal, no later key', () => {
    for (const [id, keys] of Object.entries(before)) {
      const g = fakeGame({ log: LOG });
      STORY.onArrive(g, id);
      STORY.onArrive(g, id);
      expect(g.says[0]).toBe(g.says[1]);
      for (const line of [...g.says, ...STORY.recall(g, id), ...stageWords(id)]) {
        said(line);
        expect(agreementErrors(line), line).toEqual([]);
        expect(looseComma(line), line).toBe(false);
        expect(line).not.toMatch(/خطأ|خاطئ|غلط/);
        for (const k of keys) expect(line, `${id} / ${k}: ${line}`).not.toMatch(WORDS[k]);
      }
    }
    // the mission (both keys sealed) may say them; the robot's sentence after 🔁 names no 🧭 word
    const g = fakeGame();
    STORY.afterKey[K1](g);
    expect(g.says[0]).not.toMatch(WORDS[K2]);
    STORY.afterKey[K2](g);
    expect(g.says).toEqual([SAY.key1, SAY.key2]);
  });

  it('every step has its whole instruction; the robot’s sentences are whole and plain; no size is written in a fact', () => {
    for (const s of Object.values(STEPS)) if (s.kind !== 'forge') expect(STORY_TEXT.objective[s.id], s.id).toBeTruthy();
    for (const s of Object.values(SAY)) {
      said(s);
      expect(s).not.toMatch(/\$|\\/);
    }
    const facts = Object.values(STORY_TEXT.fact).flatMap((x) => (typeof x === 'string' ? [x] : Object.values(x)));
    for (const f of facts) expect(f, f).not.toMatch(/\d/);
    expect(STORY_TEXT.prompt).toEqual({ plant: 'اغرس الوتد هنا', drop: 'ضع الحبل' });
    for (const id of ['plantN', 'plantQ', 'plantD2']) expect(STORY_TEXT.objective[id]).toContain('« اغرس الوتد هنا »');
  });
});

describe('the tablets — the names first, in the words of the lines', () => {
  it('one tablet per key, two lines and two formulas at most; their formulas of numbers are true', () => {
    expect(Object.keys(TABLETS)).toEqual(KEYS);
    for (const k of KEYS) {
      const t = TABLETS[k];
      expect(t.lines.length + t.math.length + t.notes.length).toBeLessThanOrEqual(4);
      for (const s of [t.title, ...t.lines, ...t.math]) said(s);
    }
    expect(TABLETS[K1].lines.join(' ')).toContain('الخاصية العكسية لخاصية طالس');
    expect(TABLETS[K1].lines.join(' ')).toContain('بالترتيب نفسه');
    expect(TABLETS[K2].lines.join(' ')).toContain('بالجداءين المتصالبين');
    expect(TABLETS[K1].math[0]).toBe('\\dfrac{35}{55} = \\dfrac{56}{88} = \\dfrac{7}{11}');
    expect(equalitiesHold(TABLETS[K1].math[0])).toBe(1);
    expect(TABLETS[K1].math[1]).toContain('\\dfrac{15}{55} = \\dfrac{24}{88}');
    expect(TABLETS[K2].math[1]).toBe('13 \\times 24 = 312 \\neq 304 = 16 \\times 19');
  });
});

/** The world's step machine on a stand-in of the runtime (as `nilePyramids/groundGame.test.js` does): no renderer. */
function world(story, at) {
  const calls = { draw: [], said: [] };
  const g = Object.create(NilePyramidsGame.prototype);
  Object.assign(g, {
    lesson: { story, forges: { [K1]: {}, [K2]: {} } },
    flags: {},
    colliders: [],
    interactables: [],
    dead: false,
    audio: { play() {} },
    input: { take: () => false, clear() {} },
    set(patch) {
      this.state = { ...this.state, ...patch };
    },
    save() {},
    say: (t) => calls.said.push(t),
    wait: () => Promise.resolve(),
    finale() {},
    rope: { visible: false, userData: { set() {}, label: { userData: { set() {} } } } },
    laid: { add() {} },
    scene: { add() {}, remove() {} },
    stakes: {},
    tables: {},
    docks: [],
    guides: [],
    guideOf: {},
    addGroundStake() {},
    drawBuild: (i, spec) => calls.draw.push({ i, spec }),
    buildShot: () => Promise.resolve(),
    layRope() {},
    layLine() {},
  });
  g.initWorld(null);
  g.state = { at, phase: 'play', keys: [], stars: {}, overlay: null, stage: 0, recall: [] };
  return { g, calls };
}
const slideTo = (g, knot) => {
  g.take(g.stepNow());
  g.hold.s = { ...g.hold.s, pos: knot, way: 0, held: 0 };
};

describe('the story on the world as BUILT (GAME_WORLD.md §2ter-4): the free areas and the step machine', () => {
  it('every ground stands inside its dock’s free area — every point, the table, every slide’s reach (groundFit)', () => {
    for (const [stage, g] of Object.entries(GROUND)) expect(groundFit(stage, g), stage).toEqual([]);
  });

  it('the field played: AM ties; N at 22 is under (rows lit), at 56 on; AP ties; Q at 24 towards C is over, at −24 on; the forge', async () => {
    const { g } = world(STORY, 0);
    expect(g.stageNow().steps.map((s) => s.id)).toEqual(GROUND.field.steps.map((s) => s.id));
    slideTo(g, 35);
    g.tie();
    expect(g.done.measureAM).toBe('35');
    for (const [knot, fact] of [
      [22, 'under'],
      [56, 'on'],
    ]) {
      slideTo(g, knot);
      await g.plant();
      expect(g.log.at(-1)).toMatchObject({ step: 'plantN', knot, fact });
    }
    expect(g.done.plantN).toMatchObject({ knot: 56, fact: 'on' });
    expect([...g.litRows].sort()).toEqual(['AB', 'AC', 'AM']);
    slideTo(g, 15);
    g.tie();
    for (const [knot, fact, side] of [
      [24, 'over', true],
      [-24, 'on', false],
    ]) {
      slideTo(g, knot);
      await g.plant();
      expect(g.log.at(-1)).toMatchObject({ step: 'plantQ', knot, fact, side });
    }
    expect(g.stepNow()).toMatchObject({ kind: 'forge', key: K1 });
    // the forge's evidence: every judged try of the field, the world's fact = the exact law
    const rows = STORY.evidence(g, 'field');
    expect(rows.map((r) => [r.len.OD, r.fact, r.parallel])).toEqual([
      ['22', 'under', false],
      ['56', 'on', true],
      ['24', 'over', false],
      ['-24', 'on', true],
    ]);
  });

  it('the yard played: OC ties; OD ties at 45 and is judged over, the step done; D′ at 57 on; the forge', async () => {
    const { g } = world(STORY, 1);
    slideTo(g, 38);
    g.tie();
    slideTo(g, 45);
    await g.tie();
    expect(g.log.at(-1)).toMatchObject({ step: 'measureOD', fact: 'over' });
    expect(g.done.measureOD).toBe('45');
    slideTo(g, 57);
    await g.plant();
    expect(g.log.at(-1)).toMatchObject({ step: 'plantD2', knot: 57, fact: 'on' });
    expect(g.stepNow()).toMatchObject({ kind: 'forge', key: K2 });
  });
});
