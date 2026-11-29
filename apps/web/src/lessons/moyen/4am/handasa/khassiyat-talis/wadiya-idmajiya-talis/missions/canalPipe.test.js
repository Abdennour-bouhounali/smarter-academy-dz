import { describe, it, expect } from 'vitest';
import { collisions, readBank } from '../../../../../../common/gameworld/kit/authoring/test/bank.js';
import { CANAL_PIPE as CP } from './canalPipe';
import { M2, minus, read, times, write } from './numbers';
import {
  expectFigure,
  expectNone,
  expectSameForm,
  forbiddenAt,
  labelsOf,
  play,
  stands,
  stepOf,
  stringsOf,
} from './test/rules';

const w = write;
const RIGHT = {
  parallel: { choice: 'banks' },
  equation: { choice: 'right' },
  distribute: { v: { a: w(M2.left), b: w(M2.right) } },
  solve: { v: { x: w(M2.x) } },
  verify: { v: { sm: w(M2.SM), p: w(times(M2.EF, M2.SM)) } },
  width: { v: { hk: w(M2.HK) } },
  buy: { v: { e: w(M2.x), p: w(M2.pipe) }, choice: 'all' },
  answer: { v: { em: w(M2.x), hk: w(M2.HK), n: M2.pieces } },
};
const GIVEN = [M2.SE, M2.EF, M2.MN, M2.SH, M2.into, M2.piece].map(w);
const right = (id) => play(CP, id, RIGHT[id].v ?? {}, RIGHT[id].choice ?? null);
const WRONG = [
  ['parallel', {}, 'aligned', /رأس الوضعية/],
  ['parallel', {}, 'drawing', /لا يُثبت/],
  ['equation', {}, 'piece', /يتجاوز/],
  ['equation', {}, 'flip', /سالبًا/],
  ['distribute', { a: w(M2.wrong.undistributed), b: w(M2.right) }, null, /يوزَّع/],
  ['distribute', { a: w(M2.wrong.added), b: w(M2.right) }, null, /يُضربان/],
  ['distribute', { a: '30', b: w(M2.right) }, null, /احسب/],
  ['distribute', { a: w(M2.left), b: '68,04' }, null, /\\times/],
  ['solve', { x: w(M2.wrong.xPiece) }, null, /يتجاوز/],
  ['solve', { x: '5' }, null, /قبل فتحة الحوض/],
  ['verify', { sm: w(M2.x), p: '43,2' }, null, /من \$S\$ إلى \$M\$/],
  ['verify', { sm: '12', p: '64,8' }, null, /SE \+ EM/],
  ['verify', { sm: w(M2.SM), p: '70' }, null, /الجداء المتصالب/],
  ['width', { hk: w(M2.wrong.width) }, null, /من الوتد/],
  ['width', { hk: w(M2.SH) }, null, /قبل الضفّة البعيدة/],
  ['width', { hk: '7' }, null, /يتجاوز/],
  ['buy', { e: w(M2.SM), p: '15' }, 'all', /من \(ا\)/],
  ['buy', { e: w(M2.x), p: '10' }, 'all', /اجمع/],
  ['buy', { e: w(M2.x), p: w(M2.pipe) }, 'two', /ينقص متر/],
  ['buy', { e: w(M2.x), p: w(M2.pipe) }, 'share', /ربع قطعة/],
  ['answer', { em: w(M2.x), hk: w(M2.SK), n: M2.pieces }, null, /أكمل/],
];

describe('« أنبوب فوق القناة » (mission 2), as data', () => {
  it('ten data, none late; three questions; the plan of (ا) and what each step needs first', () => {
    const marks = [...new Set(CP.paper.filter((p) => p.mark).map((p) => p.mark))];
    expect(marks).toEqual(CP.data.map((d) => d.id));
    expect(CP.data).toHaveLength(10);
    expect(CP.data.some((d) => d.late)).toBe(false);
    expect(CP.paper.filter((p) => p.goal).map((p) => p.goal)).toEqual(['pipe', 'width', 'buy']);
    const plan = stepOf(CP, 'plan');
    expect(CP.plan.map((p) => p.id).sort()).toEqual([...plan.order].sort());
    expect(plan.order[0]).toBe('par');
    CP.plan.filter((p) => p.id !== plan.order[0]).forEach((p) => expect(p.needs.length).toBeGreaterThan(8));
    expect(CP.goals[0].id).toBe('pipe');
    // the near and the far bank, by name, all through
    expect(stringsOf(CP)).not.toMatch(/الضفّة الأولى|الضفّة الثانية/);
    // the width found is no number of the card
    expect(CP.paper.some((p) => stands(M2.HK).test(p.t))).toBe(false);
  });
  it('the chain holds: banks, 6/(6 + x), 32,4 + 5,4x = 75,6, x = 8, SM = 14, HK = 6,4, 9 m and 3 pieces', () => {
    for (const id of Object.keys(RIGHT)) expect(right(id).ok, id).toBe(true);
    expect(right('distribute').line.tex).toBe('32{,}4 + 5{,}4\\,x = 75{,}6');
    expect(right('width').lines.map((l) => l.tex)).toEqual([
      'HK = SK - SH',
      'HK = 11{,}2 - 4{,}8 = 6{,}4\\ \\mathrm{m}',
    ]);
    expect(right('buy').lines.map((l) => l.tex)).toEqual(['8 + 0{,}5 + 0{,}5 = 9\\ \\mathrm{m}', '9 \\div 4 = 2{,}25']);
    // the right x lays the pipe exactly to the tank's opening M
    const p = right('solve').figure.points;
    expect(p.p[0]).toBeCloseTo(p.M[0], 9);
    expect(p.p[1]).toBeCloseTo(p.M[1], 9);
  });
  it('every distractor gets its fact; the world lays the pipe and the width he wrote', () => {
    for (const [id, v, choice, said] of WRONG) {
      const r = play(CP, id, v, choice);
      expect(r.ok, `${id} ${JSON.stringify(v)} ${choice}`).toBe(false);
      expect(r.said, id).toMatch(said);
      expect(r.said).not.toMatch(/خطأ/);
    }
    // the piece taken for the side: a pipe of 14 that passes M by 6 m
    const passed = play(CP, 'equation', {}, 'piece').figure.points;
    expect(Math.hypot(passed.p[0] - passed.M[0], passed.p[1] - passed.M[1])).toBeCloseTo(6, 9);
    // the classmate's width SK, drawn from H, beyond the far bank
    const copy = stepOf(CP, 'copy').figure({});
    expect(copy.points.w[1]).toBeGreaterThan(copy.points.K[1]);
    // the inverted equality really gives a negative x; 2 pieces miss 1 m; 2,25 is a quarter beyond 2
    expect(M2.wrong.xFlip.n < 0n).toBe(true);
    expect(w(minus(M2.pipe, times(2, M2.piece)))).toBe('1');
    expect(w(minus(M2.share, 2))).toBe(w(read('1/4')));
  });
  it("the classmate's copy: line ③ takes SK for the width; ④ is refuted by the slanted pipe", () => {
    const copy = stepOf(CP, 'copy');
    expect(copy.wrong).toBe('c3');
    copy.lines.filter((l) => l.id !== copy.wrong).forEach((l) => expect(l.holds.length).toBeGreaterThan(8));
    expect(copy.lines.find((l) => l.id === 'c4').holds).toMatch(/أقصر من عرضها/);
    // the copy stands before his own width (gate 2, note 8)
    const ids = CP.steps.map((s) => s.id);
    expect(ids.indexOf('copy')).toBeLessThan(ids.indexOf('width'));
  });
  it('no fact, sheet or figure of a step holds a value that step or a later one asks first', () => {
    const forbid = forbiddenAt(CP, RIGHT);
    const free = (id, o) => forbid(id, o).filter((x) => !GIVEN.includes(w(read(String(x)))));
    for (const s of CP.steps) {
      const texts = [s.sheet, s.ask, ...labelsOf(s.figure?.({ vals: {} }))];
      if (s.kind === 'review') texts.push(s.why, s.fix, ...s.lines.map((l) => l.holds));
      expectNone(texts, free(s.id), `${s.id} (sheet, ask, figure)`);
    }
    for (const [id, v, choice] of WRONG) {
      const r = play(CP, id, v, choice);
      const boxesRight = choice != null && Object.keys(v).length > 0;
      expectNone([r.said, ...labelsOf(r.figure)], free(id, { boxesRight }), `${id} fact`);
    }
  });
  it('no right option is told by the ask or found by its length', () => {
    for (const s of CP.steps.filter((x) => x.choices)) {
      expectSameForm(s, [RIGHT[s.id].choice]);
      const r = s.choices.find((c) => c.id === RIGHT[s.id].choice);
      expect(`${s.ask} ${s.sheet}`).not.toContain(r.text ?? r.tex);
    }
  });
  it('every figure is a GeoFigure spec, its labels plain text', () => {
    expectFigure(CP.figure, 'first');
    for (const s of CP.steps.filter((x) => x.figure)) expectFigure(s.figure({ vals: {} }), s.id);
    for (const [id, v, choice] of WRONG) {
      const f = play(CP, id, v, choice).figure;
      if (f) expectFigure(f, id);
    }
  });
  it('no « DA », no lost backslash, no forbidden number; the triangle pairs clear the bank and the stories', () => {
    const text = stringsOf(CP);
    expect(text).not.toMatch(/DA/);
    expect(text).not.toMatch(/(?<!\\)(?:dfrac|mathrm|qquad)/);
    const bank = readBank('wadiya-idmajiya-talis');
    for (const pair of [
      [M2.EF, M2.MN],
      [M2.SH, M2.SK],
      [M2.HK, M2.SK],
      [M2.left, M2.right],
      [M2.pipe, M2.share],
    ].map((p) => p.map(w)))
      expect(collisions(bank, pair).clear, pair.join(' ; ')).toBe(true);
    // REPORTED (2026-11-28): « 6 ; 8 » (SE, x) stands on a line of the bank (l1-009, a right triangle 6, 8) and of two
    // 1AM stories; « 6 ; 14 » (SE, SM) on a line of a unit-1 story. Single digits and a 14 — kept as designed (§4.3).
    expect(collisions(bank, [w(M2.SE), w(M2.x)]).clear).toBe(false);
  });
});
