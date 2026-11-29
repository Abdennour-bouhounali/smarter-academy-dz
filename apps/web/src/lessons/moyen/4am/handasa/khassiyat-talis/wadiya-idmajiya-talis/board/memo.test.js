import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { MEMO } from './memo';
import { SCRIPT } from './script';
import { M1, M2, M3, M4, compare, equal, minus, over, plus, read, times, write } from '../missions/numbers';
import { MOMENTS } from '../../../../../../../features/classSession/boardLessons';
import { openingFacts, partKeys } from '../../../../../../../features/classSession/lessonMemos';
import { validateGeoFigure } from '../../../../../../common/components/geoFigure';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';

/**
 * « مذكّرة الدرس » of « أدمج تعلّماتي » (unit 9) and its default class test: every number the memo writes is computed
 * here, never trusted — the four missions it describes (read from `../missions/numbers.js`), its own openings, exit
 * ticket and extension.
 */
const OWN = MEMO.ownCheck;
const ASKED = '?';
const formulas = (text) => [...String(text).matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);

// ── an EXACT evaluator of the memo's formulas: numbers « 7{,}5 », \dfrac{…}{…}, \times, \div, +, −, ( ), a power « ^2 »;
// a side with a letter (a segment, x, h, \pi) is skipped; relations =, \neq, <, > between the numeric sides ──
function side(src) {
  const s = src
    .replace(/\{,\}/g, ',')
    .replace(/\\times/g, '*')
    .replace(/\\div/g, '÷')
    .replace(/\\dfrac/g, '§')
    .replace(/\\,|\\ /g, ' ');
  if (/[A-Za-z\\]/.test(s)) return null;
  const tk = s.match(/\d+(?:,\d+)?|§|[{}()*÷+^-]|\S/g) ?? [];
  if (tk.some((x) => !/^(\d+(?:,\d+)?|§|[{}()*÷+^-])$/.test(x))) return null;
  let i = 0;
  const need = (x) => {
    expect(tk[i], src).toBe(x);
    i += 1;
  };
  const braced = () => {
    need('{');
    const v = sum(); // eslint-disable-line no-use-before-define
    need('}');
    return v;
  };
  const atom = () => {
    const x = tk[i];
    let v;
    if (x === '(') {
      i += 1;
      v = sum(); // eslint-disable-line no-use-before-define
      need(')');
    } else if (x === '§') {
      i += 1;
      const [a, b] = [braced(), braced()];
      v = over(a, b);
    } else {
      i += 1;
      v = read(x);
    }
    if (tk[i] === '^') {
      i += 1;
      const n = Number(tk[i]);
      i += 1;
      let p = read(1);
      for (let k = 0; k < n; k += 1) p = times(p, v);
      v = p;
    }
    return v;
  };
  const product = () => {
    let v = atom();
    while (tk[i] === '*' || tk[i] === '÷') {
      const op = tk[i];
      i += 1;
      const u = atom();
      v = op === '*' ? times(v, u) : over(v, u);
    }
    return v;
  };
  function sum() {
    let v = product();
    while (tk[i] === '+' || tk[i] === '-') {
      const op = tk[i];
      i += 1;
      const u = product();
      v = op === '+' ? plus(v, u) : minus(v, u);
    }
    return v;
  }
  const v = sum();
  expect(i, `${src}: read whole`).toBe(tk.length);
  return v;
}
/** Is every relation between the numeric sides of a formula true? null when fewer than two sides are numbers. */
function holds(f) {
  const parts = f.split(/\s*(=|\\neq|<|>)\s*/);
  const sides = parts.filter((_, k) => k % 2 === 0).map(side);
  const rels = parts.filter((_, k) => k % 2 === 1);
  let last = null;
  let between = [];
  let checked = 0;
  for (let k = 0; k < sides.length; k += 1) {
    if (k > 0) between.push(rels[k - 1]);
    if (sides[k] == null) continue;
    if (last != null) {
      const c = compare(sides[last], sides[k]);
      const one = between.length === 1 ? between[0] : null;
      const ok = between.every((r) => r === '=')
        ? c === 0
        : one === '\\neq'
          ? c !== 0
          : one === '<'
            ? c < 0
            : one === '>'
              ? c > 0
              : null;
      if (ok === null) return null;
      if (!ok) return false;
      checked += 1;
    }
    last = k;
    between = [];
  }
  return checked ? true : null;
}
function allTrue(texts) {
  let count = 0;
  for (const tx of texts)
    for (const f of formulas(tx)) {
      const h = holds(f);
      if (h === null) continue;
      expect(h, `« ${f} » in « ${tx} »`).toBe(true);
      count += 1;
    }
  return count;
}
const num = (x) => Number(String(x).replace(',', '.'));
const dist = (fig, a, b) => Math.hypot(...[0, 1].map((k) => fig.points[a][k] - fig.points[b][k]));

describe('أدمج تعلّماتي (unit 9) — the written memo', () => {
  it('has every part of the model and runs the four moments in a 45-minute hour', () => {
    expect(partKeys()).toHaveLength(9);
    for (const k of ['glance', 'criteria', 'openings', 'phases', 'anticipated', 'sequence', 'written', 'exit'])
      expect(MEMO[k], k).toBeTruthy();
    for (const k of ['title', 'stands', 'connect', 'next']) expect(MEMO[k], k).toBeTruthy();
    expect(MEMO.support.length).toBeGreaterThanOrEqual(2);
    expect(MEMO.extend.length).toBeGreaterThanOrEqual(2);
    expect(MEMO.title).toBe(SCRIPT.title);
    for (const k of ['goal', 'idea', 'trap']) expect(MEMO.glance[k], k).toBeTruthy();
    expect(MEMO.glance.three).toHaveLength(3);
    expect(MEMO.phases.map((p) => p.moment)).toEqual([...MOMENTS]);
    expect(MEMO.glance.minutes.map((m) => m.moment)).toEqual([...MOMENTS]);
    expect(MEMO.glance.minutes.reduce((s, m) => s + m.min, 0)).toBe(45);
    expect(MEMO.phases.map((p) => p.min)).toEqual(MEMO.glance.minutes.map((m) => m.min));
    for (const p of MEMO.phases)
      for (const k of ['name', 'aim', 'teacher', 'class', 'watch']) expect(p[k]).toBeTruthy();
    for (const c of MEMO.criteria) for (const k of ['can', 'see']) expect(c[k]).toBeTruthy();
    expect(MEMO.criteria).toHaveLength(4);
    expect(MEMO.exit).toHaveLength(3);
    // the longest mission fits the hour's mission moment
    const lessonMin = MEMO.phases.find((p) => p.moment === 'lesson').min;
    expect(Math.max(...SCRIPT.steps.map((s) => Number(s.needs[2].match(/\d+/)[0])))).toBeLessThanOrEqual(lessonMin);
    // one mission an hour: mission 1 first, mission 3 second, then 2 and 4
    const lesson = MEMO.phases.find((p) => p.moment === 'lesson');
    expect(lesson.aim).toMatch(/الحصّة الأولى المهمّة 1 .*الحصّة الثانية المهمّة 3/);
    expect(lesson.aim).toMatch(/المهمّتان 2 .* و 4 /);
    expect(MEMO.sequence[0].startsWith('الحصّة الأولى، المهمّة 1')).toBe(true);
    expect(MEMO.sequence[2].startsWith('الحصّة الثانية، المهمّة 3')).toBe(true);
    for (const st of SCRIPT.steps) expect(lesson.aim).toContain(st.title.split(' — ')[1]);
  });

  it('says no « DA », no textbook, no « نقطة التعلّم », no « وضع القسم »', () => {
    const all = JSON.stringify(MEMO);
    expect(all).not.toMatch(/\bDA\b/);
    expect(all).not.toMatch(/الكتاب المدرسي|صفحة|نقطة التعلّم|وضع القسم/);
  });

  it('writes no formula, no Latin letter and no equality where the memo page draws plain text', () => {
    const plain = [
      MEMO.glance.goal,
      MEMO.glance.idea,
      MEMO.glance.trap,
      MEMO.stands,
      MEMO.next,
      ...MEMO.glance.minutes.map((m) => m.label),
      ...MEMO.sequence,
      ...MEMO.criteria.map((c) => c.can),
      ...MEMO.openings.flatMap((o) => [o.title, o.story, o.ask, o.why, o.expect]),
      ...MEMO.phases.flatMap((p) => [p.name, p.aim, p.teacher, p.class, p.watch]),
      ...MEMO.anticipated.flatMap((a) => [a.assess, a.advance]),
      ...MEMO.support,
      ...MEMO.extend,
    ];
    for (const tx of plain) {
      expect(tx, tx).not.toContain('$');
      expect(tx, tx).not.toContain('=');
      expect(tx, tx).not.toMatch(/[A-Za-z]|\d\s*\/\s*\d/);
    }
  });

  it("reads every number of a mission from the missions' module: none of them is typed in memo.js", () => {
    const src = readFileSync(new URL('./memo.js', import.meta.url), 'utf8');
    expect(src).toMatch(/from '\.\.\/missions\/numbers'/);
    // the numbers of three characters and more (a one- or two-digit number may stand anywhere: a minute, a mission's rank)
    const shownOf = [M1.KS, M1.LS, M1.balcony, M1.ground, M2.x, M2.SK, M2.HK, M3.h, M3.V, M4.IJ, M4.leg, M4.p1, M4.p2]
      .map((x) => write(x))
      .filter((x) => x.length >= 3);
    expect(shownOf.length).toBeGreaterThanOrEqual(8);
    for (const shown of shownOf) {
      expect(src, shown).not.toMatch(new RegExp(`(?<![0-9,.{])${shown.replace(',', '\\{?,\\}?')}(?![0-9,}])`));
    }
  });

  it('describes the four missions with their own numbers, every result the right one', () => {
    const see = MEMO.criteria.map((c) => c.see);
    expect(see[0]).toContain(`KS = ${write(M1.wall).replace(',', '{,}')} + `);
    expect(see[0]).toContain(`= ${write(M1.KS).replace(',', '{,}')}$`);
    expect(see[1]).toContain(`x = ${write(M2.x).replace(',', '{,}')}$`);
    expect(see[2]).toContain(`h = ${write(M3.h).replace(',', '{,}')}$`);
    expect(see[2]).toContain(`\\approx ${M3.Vround}$`);
    // mission 1: the right height tops the balcony; mission 2: the root checks the equation; mission 3: the cake touches
    expect(compare(M1.balcony, M1.KS)).toBeLessThan(0);
    expect(equal(over(M2.SE, plus(M2.SE, M2.x)), over(M2.EF, M2.MN))).toBe(true);
    expect(M3.fit(write(M3.h))).toBe('touch');
    // mission 4: the moved hole gives two different products, and the right height lies in her range
    expect(equal(M4.p1, M4.p2)).toBe(false);
    expect(compare(M4.low, M4.IJ) <= 0 && compare(M4.IJ, M4.high) <= 0).toBe(true);
    expect(compare(M4.IJ, M4.leg)).toBeLessThan(0);
    // the sequence says the missions' results
    expect(MEMO.sequence[1]).toContain(write(M1.KS));
    expect(MEMO.sequence[1]).toContain(write(M1.balcony));
    expect(MEMO.sequence[2]).toContain(write(M3.h));
    expect(MEMO.sequence[3]).toContain(write(M2.HK));
    expect(MEMO.sequence[3]).toContain(`عدد القطع ${M2.pieces}`);
    expect(MEMO.sequence[4]).toContain(write(M4.IJ));
  });

  it('anticipates the real mistakes of the four missions, each refuted by a fact of its situation', () => {
    const miss = MEMO.anticipated.filter((a) => a.kind === 'miss');
    expect(miss.length).toBeGreaterThanOrEqual(6);
    expect(MEMO.anticipated.filter((a) => a.kind === 'right').length).toBeGreaterThanOrEqual(1);
    for (const a of MEMO.anticipated) {
      expect(a.assess && a.advance, a.says).toBeTruthy();
      expect(a.assess).not.toBe(a.advance);
      expect(a.assess).toMatch(/؟$/);
    }
    // the 17:00 stick: a minaret below the balcony
    expect(compare(M1.wrong.KS17, M1.balcony)).toBeLessThan(0);
    // the wall forgotten: the summit's ray lands at the wall's FOOT, not on the wall
    expect(M1.ray(M1.wrong.KSnoWall)).toMatchObject({ on: 'street' });
    expect(equal(M1.ray(M1.wrong.KSnoWall).x, M1.ground)).toBe(true);
    // the piece taken for the side: a pipe beyond the basin; the width SK longer than the slanted pipe; a part of a piece
    expect(compare(M2.wrong.xPiece, M2.x)).toBeGreaterThan(0);
    expect(compare(M2.wrong.width, M2.x)).toBeGreaterThan(0);
    expect(read(M2.share).d).not.toBe(1n);
    expect(compare(M2.pieces, M2.share)).toBeGreaterThan(0);
    // the diameter: a cake larger than its cover; h over SO: the cake pierces
    expect(compare(M3.wrong.VD, M3.cover)).toBeGreaterThan(0);
    expect(M3.fit(write(M3.wrong.hFlip))).toBe('pierce');
    // the squares added: a board above the whole leg
    expect(compare(M4.copy.IJ, M4.leg)).toBeGreaterThan(0);
    const says = MEMO.anticipated.map((a) => a.says).join(' ');
    for (const x of [M1.wrong.KS17, M1.wrong.KSnoWall, M2.wrong.xPiece, M2.wrong.width, M3.wrong.VD, M3.wrong.hFlip])
      expect(says).toContain(write(x).replace(',', '{,}'));
  });

  it('writes only true relations, and no formula long enough to break', () => {
    const texts = [
      ...MEMO.glance.three,
      ...MEMO.criteria.map((c) => c.see),
      ...MEMO.anticipated.map((a) => a.says),
      ...MEMO.exit.flatMap((e) => [e.q, e.a]),
      MEMO.connect,
      ...MEMO.written,
    ];
    expect(allTrue(texts)).toBeGreaterThanOrEqual(18);
    for (const tx of texts)
      for (const f of formulas(tx)) expect(f.replace(/\\[a-zA-Z]+/g, 'x').length, f).toBeLessThanOrEqual(46);
    for (const tx of texts) expect(tx, tx).not.toMatch(/\$ ،/);
    // the evaluator itself: a false relation is caught
    expect(holds('2{,}5 + 24 = 26')).toBe(false);
    expect(holds('15^2 \\times 2 = 450')).toBe(true);
    expect(holds('9 \\div 4 = 2{,}25')).toBe(true);
  });

  it('proposes four openings, each with its figure to scale, its numbers computed, « ? » on the length asked', () => {
    expect(MEMO.openings.map((o) => o.id)).toEqual(['post', 'side', 'cone', 'cross']);
    expect(MEMO.openings.filter((o) => o.board)).toHaveLength(0);
    for (const o of MEMO.openings) {
      expect(validateGeoFigure(o.figure), o.id).toEqual([]);
      expect(openingFacts(o).a, o.id).toBe(null); // a geometry opening: nothing laid
    }
    const asked = (o) => o.figure.segments.filter((s) => s.label === ASKED);
    const [post, sidep, cone, cross] = MEMO.openings;
    for (const o of [post, sidep, cone]) expect(asked(o), o.id).toHaveLength(1);
    expect(asked(cross)).toHaveLength(0);
    const { POST, SIDE, SIDE_N, CONE, CROSS } = OWN;
    // the post: 12 × 1,4 ÷ 1,6 = 10,5, drawn: the post as tall as computed, its shadow's tip on the ray
    expect(POST.height).toBe('10,5');
    expect(dist(post.figure, 'P', 'T')).toBeCloseTo(num(POST.height), 9);
    expect(dist(post.figure, 'B', 'C') / dist(post.figure, 'B', 'A')).toBeCloseTo(
      dist(post.figure, 'P', 'T') / dist(post.figure, 'P', 'A'),
      9,
    );
    for (const x of [POST.stick, POST.shadow, POST.ground]) expect(post.story).toContain(x);
    expect(post.why).toContain(POST.height);
    // the side: 4 ÷ (4 + x) = 3 ÷ 7,5 → SM = 10, x = 6; drawn: |MN| = 7,5, |EF| = 3, |EM| = 6
    expect([SIDE.SM, SIDE.x]).toEqual(['10', '6']);
    expect(Math.hypot(...SIDE_N.map(num))).toBeCloseTo(num(SIDE.MN), 9);
    expect(dist(sidep.figure, 'M', 'N')).toBeCloseTo(num(SIDE.MN), 9);
    expect(dist(sidep.figure, 'E', 'F')).toBeCloseTo(num(SIDE.EF), 9);
    expect(dist(sidep.figure, 'E', 'M')).toBeCloseTo(num(SIDE.x), 9);
    for (const x of [SIDE.SE, SIDE.EF, SIDE.MN]) expect(sidep.story).toContain(x);
    expect(sidep.why).toContain(`والمجهول ${SIDE.x}`);
    // the cone: h = 24 × (12 − 7) ÷ 12 = 10; drawn: M on [SA]
    expect(CONE.h).toBe('10');
    const { S, A, M } = cone.figure.points;
    expect((M[0] - A[0]) * (S[1] - A[1]) - (M[1] - A[1]) * (S[0] - A[0])).toBeCloseTo(0, 9);
    expect(dist(cone.figure, 'N', 'M')).toBeCloseTo(num(CONE.h), 9);
    expect(cone.why).toContain(`${CONE.h} سم`);
    // the cross: 5 ÷ 7 = 10 ÷ 14 (parallel, drawn so); with 15 the cross products differ (5 × 15 ≠ 7 × 10)
    expect(equal(over(CROSS.OA, CROSS.OD), over(CROSS.OB, CROSS.OC))).toBe(true);
    expect(equal(times(CROSS.OA, CROSS.OC2), times(CROSS.OD, CROSS.OB))).toBe(false);
    const p = cross.figure.points;
    const ab = [p.B[0] - p.A[0], p.B[1] - p.A[1]];
    const cd = [p.D[0] - p.C[0], p.D[1] - p.C[1]];
    expect(ab[0] * cd[1] - ab[1] * cd[0]).toBeCloseTo(0, 9);
    for (const [a, b] of [
      ['O', 'A'],
      ['O', 'D'],
      ['O', 'B'],
      ['O', 'C'],
    ])
      expect(dist(cross.figure, a, b)).toBeCloseTo(num(CROSS[a === 'O' ? `O${b}` : a]), 9);
  });

  it('gives an exit ticket and an extension whose numbers are true', () => {
    const { EXIT } = OWN;
    // 1: 12 × 1,5 ÷ 2,5 = 7,2; 2: 8 × 15 ÷ 6 = 20, EM = 12; 3: 15 × 4 ÷ 6 = 10, h = 5
    expect([OWN.XH, OWN.XSM, OWN.XSI]).toEqual(['7,2', '20', '10']);
    expect(MEMO.exit[0].a).toContain('7{,}2$ m');
    expect(MEMO.exit[1].a).toContain('= 12$');
    expect(MEMO.exit[2].a).toContain('= 5$ cm');
    for (const x of Object.values(EXIT.cone)) expect(MEMO.exit[2].q).toContain(`$${x}$`);
    // extension 1: the only hole that keeps the board level is the old one (the leg keeps its length)
    expect(equal(MEMO.extendCheck.hole, M4.OA)).toBe(true);
    // extension 2: under the cover of mission 3, the tallest cake is smaller than the cover, whatever the mould
    for (const D of MEMO.extendCheck.moulds) {
      const r = over(D, 2);
      expect(compare(r, M3.R)).toBeLessThan(0);
      const h = over(times(M3.H, minus(M3.R, r)), M3.R);
      expect(compare(times(times(r, r), h), M3.cover)).toBeLessThan(0);
    }
  });

  it('uses only its own numbers in its openings and exit ticket: no pair of the bank, none of another story', () => {
    const bank = readBank('wadiya-idmajiya-talis');
    const stories = storiesOf({ exceptId: 'wadiya-idmajiya-talis' });
    const { POST, SIDE, CONE, CROSS, EXIT } = OWN;
    const groups = [
      Object.values(POST),
      Object.values(SIDE),
      Object.values(CONE),
      [...Object.values(CROSS), write(times(CROSS.OA, CROSS.OC)), write(times(CROSS.OA, CROSS.OC2))],
      [...Object.values(EXIT.shadow), OWN.XH],
      [...Object.values(EXIT.side), OWN.XSM, write(minus(OWN.XSM, EXIT.side.SE))],
      [...Object.values(EXIT.cone), OWN.XSI, write(minus(EXIT.cone.H, OWN.XSI))],
    ];
    for (const g of groups) {
      const nums = [...new Set(g.map(num))];
      expect(collisions(bank, nums, { stories }).clear, g.join(' ; ')).toBe(true);
    }
  });
});

describe('أدمج تعلّماتي (unit 9) — the default class test', () => {
  const test = JSON.parse(
    readFileSync(
      new URL('../../../../../../../../../../content/class-tests/4am/wadiya-idmajiya-talis.json', import.meta.url),
      'utf8',
    ),
  );
  const all = [...test.start, ...test.end, ...test.pool];

  it('is the file of this lesson, in its grade, with no textbook and no « DA »', () => {
    expect([test.lesson, test.grade]).toEqual(['wadiya-idmajiya-talis', '4am']);
    expect(JSON.stringify(all)).not.toMatch(/\bDA\b|الكتاب|صفحة|نقطة التعلّم/);
  });

  it('asks the cylinder in a cone both ways, from its axial section (a nested Thalès configuration)', () => {
    const cones = all.filter((q) => q.text.includes('مخروط'));
    expect(cones.map((q) => q.check.ask).sort()).toEqual(['p1', 'p1', 'p1', 's3', 's3']);
    for (const q of cones) {
      expect(q.check.type).toBe('thales');
      expect(q.text).toContain('$(IM) \\parallel (OA)$');
      const [SO, , OA] = q.check.b;
      expect(q.text).toContain(`$SO = ${SO}$`);
      expect(q.text).toContain(`$OA = ${OA}$`);
    }
  });

  it('uses only its own numbers: no pair of the bank, none of another lesson’s story', () => {
    const bank = readBank('wadiya-idmajiya-talis');
    const stories = storiesOf({ exceptId: 'wadiya-idmajiya-talis' });
    for (const q of all) {
      const c = q.check;
      const list = (x) => (Array.isArray(x) ? x : [x]);
      const given = [...list(c.s), ...list(c.b), ...list(c.p), c.a, c.c];
      const nums = [
        ...new Set(
          [...given, typeof q.answer === 'number' ? q.answer : null]
            .filter((x) => x != null && !Array.isArray(x) && /^[\d,]+$/.test(String(x)))
            .map(num),
        ),
      ];
      if (nums.length) expect(collisions(bank, nums, { stories }).clear, `${q.id}: ${nums.join(' ; ')}`).toBe(true);
    }
  });
});
