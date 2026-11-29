import { describe, it, expect } from 'vitest';
import { describeTrainer } from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import { linesWithBoth, readBank } from '../../../../../../common/gameworld/kit/authoring/test/bank.js';
import { rng } from '../../../../../../common/gameworld/kit/random';
import { trainerFigure } from '../../../../../../common/gameworld/kit/trainerFigure';
import { validateGeoFigure } from '../../../../../../common/components/geoFigure';
import { answerLabel, check, PLAN_OF, solution, trainer, TRAINER_FIGURES } from './trainer';
import { trainerEvidence } from './evidence';
import { KNOWLEDGE } from './knowledge';
import { GIVENS, equal, over, times, write } from './math';

const CARDS = KNOWLEDGE.graph.nodes.map((n) => n.id);
const EXAM = ['readFan', 'twoLines', 'toWhole', 'fourth', 'root'];

describeTrainer({
  trainer,
  check,
  solution,
  answerLabel,
  evidenceOf: trainerEvidence,
  planOf: PLAN_OF,
  cards: CARDS,
  kinds: ['tap', 'tf', ...EXAM],
});

const all = (seeds = 30) =>
  CARDS.flatMap((card) =>
    Array.from({ length: seeds }, (_, s) => trainer.makeSession(rng((s + 1) * 7907 + card.length), card)).flat(),
  );

describe('« تدرّب » of « إنشاءات هندسية وتطبيقات خاصية طالس » — the lesson’s own', () => {
  it('every exam answer is computed HERE from what the question gives', () => {
    const seen = new Set();
    for (const q of all()) {
      if (q.format !== 'exam' || q.kind === 'tf') continue;
      seen.add(q.kind);
      const v = solution(q);
      switch (q.kind) {
        case 'readFan':
          expect(v.n * q.f.n).toBe(v.d * q.k);
          expect(equal(v.x, over(times(String(q.k), q.f.L), String(q.f.n)))).toBe(true);
          break;
        case 'twoLines':
          expect(v.n * q.r.q).toBe(v.d * q.r.p);
          expect(v.wn * (q.r.where === 'in' ? q.r.p + q.r.q : Math.abs(q.r.p - q.r.q))).toBe(v.wd * q.r.p);
          break;
        case 'toWhole':
          expect(equal(v.x, over(times(String(q.r.p), q.r.AB), String(q.r.p + q.r.q)))).toBe(true);
          break;
        case 'fourth':
          expect(v.join).toBe('C');
          expect(equal(times(q.t.a, v.x), times(q.t.b, q.t.c))).toBe(true);
          break;
        default:
          expect(v.a * v.a * v.m).toBe(q.legs.reduce((s, l) => s + Number(l) ** 2, 0));
      }
    }
    expect([...seen].sort()).toEqual([...EXAM].sort());
  });

  it('the false rules students hold are refused with a hint: n − 1, the exchange, the part for the whole, D joined, the sum', () => {
    let refused = 0;
    for (const q of all(8)) {
      const v = solution(q);
      const tries = [];
      if (q.kind === 'readFan') tries.push({ ...v, d: q.f.n - 1 });
      if (q.kind === 'twoLines') tries.push({ ...v, n: v.d, d: v.n }, { ...v, wn: v.n, wd: v.d });
      if (q.kind === 'toWhole') tries.push({ ...v, n: q.r.p, d: q.r.q });
      if (q.kind === 'fourth') tries.push({ ...v, join: 'D' }, { ...v, x: write(over(times(q.t.a, q.t.c), q.t.b)) });
      if (q.kind === 'root') {
        const s = Number(q.legs[0]) + Number(q.legs[1]);
        tries.push({ ...v, sq: s * s }, { ...v, sq: s });
      }
      for (const t of tries) {
        const r = check(q, t);
        expect(r.ok, `${q.kind} ${JSON.stringify(t)}`).toBe(false);
        expect(r.hint).toBeTruthy();
        refused += 1;
      }
    }
    expect(refused).toBeGreaterThan(40);
  });

  it('the figures are the platform’s own: no two of their numbers on one line of the bank, none the story’s', () => {
    const bank = readBank('inshaat-talis');
    const groups = [
      ...TRAINER_FIGURES.fans.map((f) => [f.L, String(f.n), write(over(f.L, String(f.n)))]),
      ...TRAINER_FIGURES.points.map((r) => [String(r.p), String(r.q), r.AB]),
      ...TRAINER_FIGURES.fourths.map((t) => [t.a, t.b, t.c, write(over(times(t.b, t.c), t.a))]),
      ...TRAINER_FIGURES.roots.map((l) => [...l, String(l.reduce((s, x) => s + Number(x) ** 2, 0))]),
    ];
    for (const xs of groups)
      for (let i = 0; i < xs.length; i += 1)
        for (let j = i + 1; j < xs.length; j += 1)
          if (Math.max(Number(xs[i].replace(',', '.')), Number(xs[j].replace(',', '.'))) >= 10)
            expect(linesWithBoth(bank, xs[i].replace(',', '.'), xs[j].replace(',', '.')), xs.join(' ')).toEqual([]);
    const story = [GIVENS.field.AB, GIVENS.river.AB, GIVENS.mission.AC];
    for (const xs of groups) for (const s of story) expect(xs, s).not.toContain(s);
  });

  it('every figure validates and FITS the trainer at its 12 px floor — every kind, many seeds', () => {
    const DRAWN = ['readFan', 'twoLines', 'fourth', 'root'];
    const seen = new Set();
    for (const q of all(20)) {
      if (!DRAWN.includes(q.kind)) {
        expect(q.figure, q.kind).toBeUndefined();
        continue;
      }
      seen.add(q.kind);
      expect(validateGeoFigure(q.figure), q.prompt).toEqual([]);
      const t = trainerFigure(q.figure);
      expect(t.kind).toBe('plane');
      expect(t.fits, `${q.kind} ${t.width}×${t.height} k=${t.k}`).toBe(true);
      expect(t.label).toBeGreaterThanOrEqual(12);
      // the figure never writes the answer
      const labels = q.figure.segments.map((s) => s.label).filter(Boolean);
      if (q.kind === 'fourth') expect(labels).not.toContain(q.x);
      if (q.kind === 'readFan') expect(labels).not.toContain(q.am);
    }
    expect([...seen].sort()).toEqual(DRAWN.sort());
  });
});
