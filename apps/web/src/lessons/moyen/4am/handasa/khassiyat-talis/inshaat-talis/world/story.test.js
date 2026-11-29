/**
 * THE STORY of lesson `inshaat-talis` in « الأهرامات », as DATA (design v3 §2, §5, §6, §10.1): the three grounds in the
 * shared contract's shapes as built (GAME_WORLD.md §2ter-4), inside their docks' free areas; the design's numbers table
 * recomputed; the mission's every wrong line answered with a fact and its verdict built from HIS lines; what is said
 * before each seal names no rule; the numbers are the platform's own (bank lines, bank sheets, other stories). The step
 * machine itself plays the story in `story.world.test.js`.
 */
import { describe, it, expect } from 'vitest';
import {
  said,
  agreementErrors,
  looseComma,
  equalitiesHold,
} from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import {
  alone,
  collisions,
  linesWithBoth,
  readBank,
  storiesOf,
} from '../../../../../../common/gameworld/kit/authoring/test/bank.js';
import { boxesOf } from '../../../../../../common/gameworld/kit/authoring/forgeBlocks';
import { figureQuality, layoutGeoFigure, validateGeoFigure } from '../../../../../../common/components/geoFigure';
import { GROUND_AREAS } from '../../../../../../common/gameworld/nilePyramids/logic';
import { groundFit } from '../../../../../../common/gameworld/nilePyramids/test/groundFit';
import { SAY, STONES, STORY, missionReads, missionVerdict } from './story';
import { TABLETS } from './tablets';
import { KEYS } from './journey';
import { LEGS } from './run';
import { GIVENS, K1, K2, K3, NUMBERS, equal, lenTex } from './math';
import { RIGHT_MISSION } from './test/oracle';

/** The words of each key (design §3.6 « forbidden words before each seal »): no sentence played before its seal says them. */
const WORDS = {
  [K1]: /متقايس|العلامة الأخيرة|بأيّ فتحة|تقسيم قطعة|\\frac\{k\}\{n\}|موازي/,
  [K2]: /جهتين مختلفتين|جهتان مختلفتان|الجهة نفسها|الحدّ الأصغر|p \+ q/,
  [K3]: /b \\times c|نصل \$C\$ بـ \$E\$|الرابع المتناسب|متناسب/,
};
const fakeGame = ({ log = [] } = {}) => {
  const says = [];
  const builds = [];
  return { says, builds, log, say: (t) => says.push(t), buildOn: (stage, spec) => builds.push({ stage, spec }) };
};
const T = STORY.text;
const slides = (stage) => STORY.ground[stage].steps.filter((s) => s.kind === 'slide');

describe('the story hands the world what the shared contract asks (as built)', () => {
  it('three docks, two felucca legs (from the field and from the river), the forges in the order of the keys', () => {
    expect(STORY.stages).toEqual(['field', 'river', 'plateau']);
    expect(STORY.legs).toBe(LEGS);
    expect(Object.keys(STORY.ground)).toEqual(STORY.stages);
    const forges = STORY.stages.flatMap((s) =>
      STORY.ground[s].steps.filter((x) => x.kind === 'forge').map((x) => x.key),
    );
    expect(forges).toEqual(KEYS);
    expect(T.docks).toHaveLength(5);
    expect([T.docks[0], T.docks[2], T.docks[4]]).toEqual(['حقل النيل', 'عرض النيل', 'رمال الهضبة']);
    expect(STORY.evidence()).toEqual([]);
  });

  it('every ground stands inside its dock’s free area (`groundFit`), every slide in the contract’s shapes', () => {
    const ids = [];
    for (const stage of STORY.stages) {
      const g = STORY.ground[stage];
      expect(groundFit(stage, g), stage).toEqual([]);
      expect(GROUND_AREAS[stage]).toBeTruthy();
      expect(g.points[g.table], stage).toBeTruthy();
      for (const k of g.stakes) expect(g.points[k], `${stage} ${k}`).toBeTruthy();
      for (const l of g.lines ?? []) {
        expect(['tape', 'road', 'canal', 'right']).toContain(l.kind);
        for (const p of [l.from, l.to, l.at].filter(Boolean)) expect(g.points[p], `${stage} ${p}`).toBeTruthy();
      }
      for (const s of g.steps) {
        expect(['slide', 'forge', 'mission']).toContain(s.kind);
        if (s.kind !== 'slide') continue;
        ids.push(s.id);
        expect(g.points[s.from] && g.points[s.toward], s.id).toBeTruthy();
        expect(s.max, s.id).toBeTruthy();
        if (s.target)
          expect(
            equal(s.target, String(Math.hypot(...g.points[s.toward].map((v, i) => v - g.points[s.from][i])))),
            s.id,
          ).toBe(true);
      }
    }
    expect(new Set(ids).size).toBe(ids.length);
    // the lot: a PLANTING slide (no target), judged by lots, freed after two tries, its max before B
    const lot = slides('field').find((s) => s.id === 'lot');
    expect(lot).toMatchObject({ judge: { kind: 'lots', n: 7, truth: '47' }, until: { tries: 2 }, max: '8' });
    expect(lot.target).toBeUndefined();
    expect(slides('plateau').find((s) => s.id === 'fieldBC')).toMatchObject({ between: true, seg: 'BC' });
    expect(STORY.ground.plateau.lines).toEqual([{ from: 'B', to: 'C', at: 'A', kind: 'right' }]);
    expect(STORY.ground.plateau.steps.at(-1)).toEqual({ kind: 'mission', at: 'C' });
  });

  it('every slide has its whole instruction; the lot’s facts are the contract’s three; the plant’s and drop’s words', () => {
    for (const stage of STORY.stages)
      for (const s of slides(stage)) {
        const o = T.objective[s.id];
        expect(o, s.id).toBeTruthy();
        said(o);
        expect([...o].length, o).toBeLessThanOrEqual(212);
      }
    expect(Object.keys(T.fact.lot).sort()).toEqual(['on', 'over', 'under']);
    expect(T.prompt).toEqual({ plant: 'اغرس الوتد هنا', drop: 'ضع الحبل' });
  });
});

describe('the numbers of the lesson, recomputed against the design’s table (§6)', () => {
  const N = NUMBERS;
  it('stage 1 and 🪢: 47 into 7; the knots 6 and 7 fall under and over; the wrongs he can make', () => {
    expect(N.field.share).toBe('47/7');
    expect([N.field.lots[6], N.field.lots[7], N.field.lots[8]]).toEqual([
      { laid: '42', fact: 'under' },
      { laid: '49', fact: 'over' },
      { laid: '56', fact: 'over' },
    ]);
    // no knot is « on »: 47 is prime, and 47/7 has no finite decimal
    expect(Object.values(N.field.lots).some((l) => l.fact === 'on')).toBe(false);
    expect(N.taqsim.R1.p6.slice(-2)).toEqual(['47', '329/6']);
    expect(N.taqsim.R1.p6[0]).toBe('47/6');
    expect(N.taqsim.R1.square).toEqual(['4', '8', '12', '16', '20', '24']);
    expect(N.taqsim.R1.unequal[0]).toBe('235/37');
    expect(N.taqsim.R2).toMatchObject({ AP7: '28' });
    expect(N.taqsim.R2.right).toEqual(N.taqsim.R1.right);
    expect(N.taqsim.R3).toEqual({ L: '26', points: ['6', '12', '18', '26'], share: '6,5' });
    expect(N.taqsim.attack).toMatchObject({ share: '29/6', square: ['3,2', '6,4', '9,6', '12,8', '16'] });
    expect(N.taqsim.use).toMatchObject({ first: '8,5', kth: '42,5' });
    expect(STONES.map((s) => s.at)).toEqual(['1/7', '2/7', '3/7', '4/7', '5/7', '6/7']);
  });
  it('⚖️ on 46: 5/4, 9/5, 2/9; the apprentice 5/6; the attacks on 39; the last step on 48', () => {
    const P = N.nisba;
    expect(P.R0).toEqual({ 25: '25/21', 26: '1,3' });
    expect(P.R1.right).toEqual({ at: '230/9', MA: '230/9', MB: '184/9', where: 'in' });
    expect(P.R1.exchanged.MA).toBe('184/9');
    expect(P.R1.same).toMatchObject({ MA: '230', where: 'beyondB' });
    expect(P.R2).toMatchObject({ ratio: '5/6', point: { MA: '230/11', MB: '276/11' } });
    expect(P.R3.right).toMatchObject({ MA: '103,5', MB: '57,5', where: 'beyondB' });
    expect(P.R3.opposite.MA).toBe('207/7');
    expect(P.R3.exchanged.where).toBe('beforeA');
    expect(P.R4.right).toMatchObject({ MA: '92/7', MB: '414/7', where: 'beforeA' });
    expect(P.R4.opposite.MA).toBe('92/11');
    expect(P.R4.exchanged.where).toBe('beyondB');
    expect(P.attack.K).toMatchObject({ MA: '18', MB: '21' });
    expect(P.attack.crooked.MA).toBe('195/14');
    expect(P.attack.L).toMatchObject({ MA: '48,75', MB: '87,75', where: 'beforeA' });
    expect(P.use.K).toMatchObject({ MA: '27', MB: '21' });
    expect(equal(P.use.KtoWhole, '9/16')).toBe(true);
    expect(P.use.L).toMatchObject({ MA: '84', MB: '36', where: 'beyondB' });
  });
  it('📏: 10,4 and 180/13; 8,8 and 20/11; √41 between 6 and 7, then 6/7 √41; the attacks; the last step 13,75, 3√29, 12/7 √29', () => {
    const P = N.tul;
    expect(P.R0.truth).toBe('10,4');
    expect(P.R1).toEqual({ x: '10,4', inverted: '180/13' });
    expect(P.R3).toEqual({ x: '8,8', inverted: '20/11' });
    expect(P.R4).toMatchObject({ c: '√41', cKnot: 6, x: '6/7√41', inverted: '7/6√41' });
    expect(P.attacks.map((a) => [a.x, a.inverted])).toEqual([
      ['5,625', '14,4'],
      ['18,2', '140/13'],
    ]);
    expect(P.use).toEqual({ x: '13,75', inverted: '80/11', hyp2: '261', hyp: '3√29', part: '12/7√29' });
  });
  it('the mission: 765 = 9 × 85, BC = 3√85 between 27 and 28; BS = 7/3 √85; TA = 21, TC = 6; UA = 63, UC = 36', () => {
    const M = N.mission;
    expect(M).toMatchObject({ BC2: '765', BC: '3√85', BCknot: 27, StoWhole: '7/9', BS: '7/3√85' });
    expect(M.T).toMatchObject({ MA: '21', MB: '6', where: 'in' });
    expect(M.U).toMatchObject({ MA: '63', MB: '36', where: 'beyondB' });
  });
});

describe('the final mission « الحقل الجديد » needs the lesson (design §5)', () => {
  const M = STORY.mission;
  it('the right card is accepted; its boxes are the answer’s; six lines at most, four boxes a line', () => {
    expect(M.check(RIGHT_MISSION)).toBe('ok');
    const lines = M.lines();
    expect(lines.length).toBeLessThanOrEqual(6);
    const names = lines.flatMap((l) => boxesOf(l.tokens).map((t) => t.slot ?? t.choice));
    expect(names.sort()).toEqual(Object.keys(RIGHT_MISSION).sort());
    for (const l of lines) expect(boxesOf(l.tokens).length, JSON.stringify(l)).toBeLessThanOrEqual(4);
    for (const s of [M.title, ...M.lead]) said(s);
    expect(validateGeoFigure(M.figure)).toEqual([]);
    // an equal fraction is right too
    expect(M.check({ ...RIGHT_MISSION, rn: '14', rd: '18' })).toBe('ok');
  });

  it('every wrong line is answered with a FACT — the bank’s errors: the sum, the exchange, the side, the part for the whole, the root, the side of W', () => {
    const wrong = [
      { bc2: '33' }, // FITHAGHURIS-JAM
      { bc2: '1089' },
      { bc2: '700' },
      { sp: '2', sq: '7' }, // NISBA-MAQLUBA
      { sp: '5', sq: '8' },
      { ss: 'same' },
      { ss: undefined },
      { rn: '7', rd: '2' }, // JUZ-KULL
      { bn: '7', bd: '9' }, // JADHR-MANSI
      { ws: 'opposite' },
      { wp: '4', wq: '7' },
      { wat: 'beforeB' }, // JIHA
      { wat: 'between' },
    ];
    for (const w of wrong) {
      const out = M.check({ ...RIGHT_MISSION, ...w });
      expect(out, JSON.stringify(w)).not.toBe('ok');
      said(out);
      expect(out).not.toMatch(/خطأ|خاطئ|غلط/);
      expect(looseComma(out)).toBe(false);
    }
  });

  it('the verdict is the card’s figure built from HIS lines: only 7 and 2 on opposite sides read 21 to 6 on (AC)', () => {
    const labels = (fig) => fig.segments.filter((s) => s.label != null).map((s) => `${s.from}${s.to}:${s.label}`);
    const right = missionVerdict(RIGHT_MISSION);
    expect(validateGeoFigure(right)).toEqual([]);
    // what the rope reads on (AC) is written under the figure, one sentence a point (gate B: four lengths piled at C)
    const reads = (v) => missionReads(v).join(' ');
    expect(reads(RIGHT_MISSION)).toContain('$AT = 21$ ، $TC = 6$');
    expect(reads(RIGHT_MISSION)).toContain('$AU = 63$ ، $UC = 36$');
    expect(missionReads(RIGHT_MISSION)).toHaveLength(2);
    expect(reads({ ...RIGHT_MISSION, sp: '2', sq: '7' })).toContain('$AT = 6$ ، $TC = 21$');
    // the gate's case 5/8: its own ratio, read on (AC) — 27 × 5/13, never 21
    expect(reads({ ...RIGHT_MISSION, sp: '5', sq: '8' })).toMatch(/AT = .*135.*13.*TC = .*216.*13/);
    // no length is written on (AC) any more, and the marks' ends carry no name
    expect(labels(right).filter((l) => /^[AC][TU]:/.test(l))).toEqual([]);
    expect(right.hidden).toEqual(['E', 'F', 'G', 'H']);
    // the same side for S: its channel meets (AC) outside [AC]
    const out = missionVerdict({ ...RIGHT_MISSION, ss: 'same' });
    expect(out.points.T[0]).toBeGreaterThan(27);
    // nothing written: the field alone, true to scale
    const bare = missionVerdict({});
    expect(validateGeoFigure(bare)).toEqual([]);
    expect(labels(bare)).toEqual(['AB:6', 'AC:27']);
  });

  it('the verdict names each point where no other name stands (F, B, S, T crowded near B — the walk, 2026-11-29)', () => {
    const cards = [
      RIGHT_MISSION,
      { ...RIGHT_MISSION, sp: '2', sq: '7' },
      { ...RIGHT_MISSION, sp: '5', sq: '8' },
      { ...RIGHT_MISSION, ss: 'same' },
      { ...RIGHT_MISSION, ws: 'opposite' },
      { ...RIGHT_MISSION, wp: '2', wq: '7' },
    ];
    // the field is a wide band (63 by 22): its aspect is the field's, only the names are judged
    for (const v of cards)
      expect(
        figureQuality(missionVerdict(v)).filter((q) => q.startsWith('label')),
        JSON.stringify(v),
      ).toEqual([]);
  });

  it('« C » is never struck through: its name stands clear of every line, whatever he wrote (gate B 2, `80`)', () => {
    const cards = [
      RIGHT_MISSION,
      // the walk's wrong answer of `80-plateau-mission-1-verdict.png`: S 2 and 7 on two sides, W 7 and 4 on one
      { ...RIGHT_MISSION, sp: '2', sq: '7', ss: 'opposite', wp: '7', wq: '4', ws: 'same' },
      { ...RIGHT_MISSION, sp: '2', sq: '7' },
      { ...RIGHT_MISSION, ss: 'same' },
      { ...RIGHT_MISSION, ws: 'opposite' },
      { ...RIGHT_MISSION, wp: '2', wq: '7' },
      { ...RIGHT_MISSION, sp: '5', sq: '8', ws: 'opposite' },
      {},
    ];
    const toSeg = (p, [a, b]) => {
      const d = [b[0] - a[0], b[1] - a[1]];
      const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1)));
      return Math.hypot(p[0] - a[0] - t * d[0], p[1] - a[1] - t * d[1]);
    };
    for (const v of cards) {
      const fig = missionVerdict(v);
      const L = layoutGeoFigure(fig);
      const strokes = [...fig.segments.map((s) => [L.P[s.from], L.P[s.to]]), ...fig.lines.map((l) => L.lineEnds(l))];
      const [x, y] = L.pointLabels.C;
      // the letter's centre at least 9 px from every line (a letter is about 12 px wide, 16 px tall)
      const room = Math.min(...strokes.map((s) => toSeg([x, y - 5], s)));
      expect(room, `${JSON.stringify(v)}: C at ${fig.labels.C}`).toBeGreaterThanOrEqual(9);
    }
  });
});

describe('no rule before its key: the robot, the instructions, the facts and the card « من المرسى السابق »', () => {
  const log = [
    { stage: 'field', step: 'lot', kind: 'judge', judge: 'lots', knot: 6, fact: 'under', side: false },
    { stage: 'field', step: 'lot', kind: 'judge', judge: 'lots', knot: 7, fact: 'over', side: false },
  ];
  /** Every sentence the world can show on a stage BEFORE its forge, with the keys still missing then. */
  const before = [
    [KEYS, [SAY.field, T.objective.boundary, T.objective.lot, ...Object.values(T.fact.lot), SAY.freed]],
    [
      [K2, K3],
      [SAY.key1, SAY.river, T.objective.bank, ...STORY.recall(fakeGame({ log }), 'river')],
    ],
    [[K3], [SAY.key2, SAY.plateau, ...STORY.recall(fakeGame({ log }), 'plateau')]],
  ];
  it('each sentence names no key still missing; all whole, agreed, joined by no-break commas', () => {
    for (const [keys, lines] of before)
      for (const line of lines) {
        said(line);
        expect(agreementErrors(line), line).toEqual([]);
        expect(looseComma(line), line).toBe(false);
        for (const k of keys) expect(line, `${k}: ${line}`).not.toMatch(WORDS[k]);
      }
  });

  it('the cards « من المرسى السابق »: the lot’s two facts and the boundary at the river; the record at the plateau', () => {
    expect(STORY.recall(fakeGame(), 'field')).toEqual([]);
    expect(STORY.recall(fakeGame({ log }), 'river')).toHaveLength(3);
    expect(STORY.recall(fakeGame({ log }), 'plateau')).toHaveLength(2);
  });

  it('onArrive bears being run twice; onMiss frees the lot after two tries only; afterKey plants the six stones', () => {
    for (const id of STORY.stages) {
      const g = fakeGame();
      STORY.onArrive(g, id);
      STORY.onArrive(g, id);
      expect(g.says).toHaveLength(2);
      expect(g.says[0]).toBe(g.says[1]);
    }
    const g = fakeGame();
    STORY.onMiss(g, 'lot', 1);
    expect(g.says).toEqual([]);
    STORY.onMiss(g, 'lot', 2);
    expect(g.says).toEqual([SAY.freed]);
    const k = fakeGame();
    STORY.afterKey[K1](k);
    expect(k.builds).toEqual([{ stage: 'field', spec: { id: 'stones', marks: STONES } }]);
    for (const [key, later] of [
      [K1, [K2, K3]],
      [K2, [K3]],
    ]) {
      const h = fakeGame();
      STORY.afterKey[key](h);
      for (const l of later) expect(h.says[0]).not.toMatch(WORDS[l]);
    }
    const h = fakeGame();
    STORY.afterKey[K3](h);
    expect(h.says).toEqual([SAY.key3]);
  });

  it('the robot’s sentences are whole and plain', () => {
    for (const s of Object.values(SAY)) {
      said(s);
      expect(s).not.toMatch(/\$|\\/);
    }
  });
});

describe('the tablets: each key named after its seal, its numbers the story’s', () => {
  it('one tablet per key; two lines under 150 characters, two formulas, four lines in all', () => {
    expect(Object.keys(TABLETS)).toEqual(KEYS);
    for (const k of KEYS) {
      const t = TABLETS[k];
      expect(t.lines.length).toBeLessThanOrEqual(2);
      expect(t.math.length).toBeLessThanOrEqual(2);
      expect(t.lines.length + t.math.length + t.notes.length).toBeLessThanOrEqual(4);
      // N18: under 150 characters as READ (a formula counts its letters and digits, not its LaTeX)
      for (const l of t.lines) expect([...l.replace(/\\[a-z]+|[{}$]/g, '')].length, l).toBeLessThan(150);
      for (const s of [t.title, ...t.lines, ...t.math]) said(s);
    }
    expect(TABLETS[K1].lines.join(' ')).toMatch(WORDS[K1]);
    expect(TABLETS[K2].lines.join(' ')).toMatch(/جهتان مختلفتان/);
    expect(TABLETS[K2].lines.join(' ')).toMatch(/الجهة نفسها/);
    expect(TABLETS[K2].lines.join(' ')).toMatch(/الحدّ الأصغر/);
    expect(equalitiesHold(TABLETS[K1].math[1].replace(/^AM_2 = /, ''))).toBe(1);
    expect(TABLETS[K1].math[1]).toBe('AM_2 = \\dfrac{2}{7} \\times 47 = \\dfrac{94}{7}');
    expect(TABLETS[K2].math).toEqual([
      '\\dfrac{MA}{MB} = \\dfrac{5}{4} \\Rightarrow \\dfrac{AM}{AB} = \\dfrac{5}{9}',
      '\\dfrac{NA}{NB} = \\dfrac{9}{5} \\Rightarrow \\dfrac{AN}{AB} = \\dfrac{9}{4}',
    ]);
    expect(TABLETS[K3].math).toEqual([
      '\\dfrac{15}{13} = \\dfrac{12}{x} \\Rightarrow x = 10{,}4',
      `OF = ${lenTex('6/7√41')}`,
    ]);
  });
});

describe('the numbers are the platform’s own (design §6: free at line AND sheet level)', () => {
  const bank = readBank('inshaat-talis');
  /** The design's groups (§6), each as the screen writes it. */
  const GROUPS = [
    ['47', '42', '49', '47/7'],
    ['47/6', '329/6'],
    ['235/37', '329/37'],
    ['26', '6,5'],
    ['29', '29/6', '3,2', '13'],
    ['51', '8,5', '42,5', '5/6'],
    ['46', '5/4', '5/9', '230/9', '184/9', '230', '184', '25', '26', '25/21', '1,3'],
    ['5/6', '230/11', '276/11'],
    ['9/5', '9/4', '103,5', '57,5', '207/7', '5/9'],
    ['2/9', '2/7', '92/7', '414/7', '92/11', '9/2'],
    ['39', '6/7', '18', '21', '5/9', '48,75', '87,75', '195/14'],
    ['48', '9/7', '9/16', '27', '7/3', '7/4', '84', '36'],
    ['15', '13', '12', '10,4', '180/13', '15/13', '6/5', '12/11'],
    ['5', '11', '4', '8,8', '20/11'],
    ['41', '7', '6/7', '7/6'],
    ['8', '5', '9', '5,625', '14,4'],
    ['10', '13', '14', '18,2', '140/13'],
    ['8', '11', '10', '13,75', '80/11'],
    ['6', '15', '261', '441', '4/7', '12/7'],
    ['6', '27', '765', '33', '1089', '85', '7/2', '7/9', '7/3', '7/4', '36', '63'],
  ];
  const big = (x) => /[,/]/.test(x) || Number(x) >= 10;
  const known = { 'l4-008': ['2/9', '9/2'], 'l5-010': ['48', '36'] }; // the gate's two incidental hits (§3)
  /**
   * The pairs of small numbers of the design's groups that DO stand on one line of the bank — the design's line check
   * (`lesson-bank-numbers.mjs --check`) read a group of more than two numbers for its headline numbers only. Judged by
   * ROLE (the coordinator, 2026-11-29): a pair used as the bank sheet uses it was replaced (📏 R0–R1 8 · 6 · 11 met
   * l4-004's 6 × 4/3 = 8 → 15 · 13 · 12; A1 10 · 7 · 11 met l2-007's construction of 10/7 → 8 · 5 · 9; A2 4 · 11 · 6 met
   * l4-001's factor 11/4 → 10 · 13 · 14). What is left is incidental, each for its reason:
   */
  const SMALL_HITS = {
    '8;11': 'last step 8/11 = 10/x, a fourth proportional; l4-001 multiplies 11/4 by a length 8',
    '11;4': 'R3 5/11 = 4/x, 11 and 4 in two different ratios; l4-001 divides at the ratio 11/4',
    '8;10': 'last step a = 8, c = 10 of a fourth proportional; l2-010 a triangle with sides 8 and 10',
    '6;15': 'the legs of a hypotenuse (6² + 15²), never a ratio; l5-006 writes 15/6 = 10/x',
  };
  it('no pair of a group stands on one line of the bank, but the small pairs reported (SMALL_HITS)', () => {
    const hits = new Set();
    for (const g of GROUPS)
      for (let i = 0; i < g.length; i += 1)
        for (let j = i + 1; j < g.length; j += 1) {
          const [x, y] = [g[i], g[j]];
          if (!big(x) && !big(y)) continue;
          const lines = linesWithBoth(bank, x.replace(',', '.'), y.replace(',', '.')).filter(
            (l) => !Object.entries(known).some(([s, v]) => l.includes(s) && v.includes(x) && v.includes(y)),
          );
          if (lines.length) hits.add(`${x};${y}`);
        }
    expect([...hits].sort()).toEqual(Object.keys(SMALL_HITS).sort());
  });
  it('no sheet holds all the non-trivial numbers of a group (the sheet-level check, C12)', () => {
    // `kit/authoring/test/bank.js › sheetCollisions` replaces this once the main session adds it (K3)
    for (const g of GROUPS) {
      const xs = g.filter(big);
      const hit = bank.sheets.filter((s) => xs.every((x) => alone(x.replace(',', '.')).test(s.body)));
      expect(
        hit.map((s) => s.file),
        g.join(' '),
      ).toEqual([]);
    }
  });
  it('the headline numbers (100 or more) stand in no sheet and no other lesson’s story', () => {
    const stories = storiesOf({ exceptId: 'inshaat-talis' });
    for (const n of ['765', '1089', '230', '184', '261', '441'])
      expect(collisions(bank, [n], { stories }).clear, n).toBe(true);
    expect(GIVENS.field.AB).toBe('47');
  });
});
