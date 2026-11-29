import { describe, it, expect } from 'vitest';
import { describeTrainer } from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import { linesWithBoth, readBank } from '../../../../../../common/gameworld/kit/authoring/test/bank.js';
import { rng } from '../../../../../../common/gameworld/kit/random';
import { trainerFigure } from '../../../../../../common/gameworld/kit/trainerFigure';
import { layoutGeoFigure, validateGeoFigure } from '../../../../../../common/components/geoFigure';
import { NAMES, answerLabel, check, PLAN_OF, solution, stakeFigure, trainer } from './trainer';
import { trainerEvidence } from './evidence';
import { KNOWLEDGE } from './knowledge';
import { FIGURES, converse, equal, over, partner, read, times, write } from './math';

const CARDS = KNOWLEDGE.graph.nodes.map((n) => n.id);
const EXAM = ['nisbatan', 'tartib', 'burhan', 'adam', 'mawdi', 'arba'];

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
const absT = (x) => x.replace('-', '');

describe('« تدرّب » of « الخاصية العكسية لخاصية طالس » — the lesson’s own', () => {
  it('every exam answer is computed HERE from the lengths and the sides the figure gives', () => {
    const seen = new Set();
    for (const q of all()) {
      if (q.format !== 'exam' || q.kind === 'tf') continue;
      seen.add(q.kind);
      const v = solution(q);
      const f = q.f;
      const law = converse({ a: f.a, b: f.b, x: f.c, y: f.d });
      if (['nisbatan', 'burhan', 'adam'].includes(q.kind)) {
        expect(equal(`${v.n1}/${v.d1}`, over(absT(f.c), f.a))).toBe(true);
        expect(equal(`${v.n2}/${v.d2}`, over(absT(f.d), f.b))).toBe(true);
      }
      if (q.kind === 'burhan')
        expect([v.order, v.verdict]).toEqual([law.sameOrder ? 'same' : 'other', law.parallel ? 'parallel' : 'apart']);
      if (q.kind === 'adam') {
        expect(law.ratiosEqual).toBe(false);
        expect([v.p1, v.p2]).toEqual([write(times(absT(f.c), f.b)), write(times(absT(f.d), f.a))]);
      }
      if (q.kind === 'tartib') expect(v.order).toBe(law.sameOrder ? 'same' : 'other');
      if (q.kind === 'mawdi') {
        // his D at that length on that side makes (CD) ∥ (AB)
        const d = v.side === 'far' ? `-${v.x}` : v.x;
        expect(converse({ a: f.a, b: f.b, x: f.c, y: d }).parallel, q.prompt).toBe(true);
        expect(equal(v.x, absT(partner({ a: f.a, b: f.b, x: f.c })))).toBe(true);
      }
      if (q.kind === 'arba')
        expect(Number(v.count)).toBe(
          q.placements.filter((p) => converse({ a: f.a, b: f.b, x: p.c, y: p.d }).parallel).length,
        );
    }
    expect([...seen].sort()).toEqual([...EXAM].sort());
  });

  it('the false rules students hold are refused with a hint: equal ratios on the wrong side, the rounded values, the inverted ratio, the side forgotten', () => {
    let refused = 0;
    for (const q of all(10)) {
      const v = solution(q);
      const tries = [];
      if (q.kind === 'burhan' && v.order === 'other') tries.push({ ...v, verdict: 'parallel' });
      if (q.kind === 'burhan') tries.push({ ...v, order: v.order === 'same' ? 'other' : 'same' });
      if (q.kind === 'adam')
        tries.push({ ...v, verdict: 'parallel' }, { ...v, reason: 'rounded' }, { ...v, reason: 'converse' });
      if (q.kind === 'mawdi')
        tries.push(
          { ...v, side: v.side === 'near' ? 'far' : 'near' },
          { ...v, x: write(over(times(q.f.a, q.f.b), absT(q.f.c))) },
        );
      if (q.kind === 'nisbatan') tries.push({ ...v, n1: v.n1 * 2, d1: v.d1 * 2 }, { ...v, n1: v.d1, d1: v.n1 });
      for (const t of tries) {
        const r = check(q, t);
        expect(r.ok, `${q.kind} ${JSON.stringify(t)}`).toBe(false);
        expect(r.hint).toBeTruthy();
        expect(r.hint).not.toMatch(/خطأ|خاطئ|غلط/);
        refused += 1;
      }
    }
    expect(refused).toBeGreaterThan(40);
  });

  it('the figures are the platform’s own: no two of their numbers stand on one line of the bank', () => {
    const bank = readBank('aksiya-talis');
    for (const fig of [...FIGURES.parallel, ...FIGURES.order, ...FIGURES.apart, ...FIGURES.plant]) {
      const xs = [...new Set(Object.values(fig).map(absT))];
      for (let i = 0; i < xs.length; i += 1)
        for (let j = i + 1; j < xs.length; j += 1)
          expect(linesWithBoth(bank, xs[i].replace(',', '.'), xs[j].replace(',', '.')), `${xs[i]} ; ${xs[j]}`).toEqual(
            [],
          );
    }
  });

  it('every question about a configuration carries its figure, valid, and it FITS the trainer at its 12 px floor', () => {
    const DRAWN = ['tf', ...EXAM];
    for (const q of all(30)) {
      if (!DRAWN.includes(q.kind)) {
        expect(q.figure, q.kind).toBeUndefined();
        continue;
      }
      expect(validateGeoFigure(q.figure), q.prompt).toEqual([]);
      const t = trainerFigure(q.figure);
      // a form with a line of three fractions or more puts its figure ABOVE the question (Trainer.jsx › besideIt): it
      // must fit there, the lowest turn (the trainer walk, 2026-11-29); any other figure stands beside it
      const wide = (q.form?.lines ?? []).some((l) => (l.tokens ?? []).filter((x) => x?.frac).length >= 3);
      if (wide) expect(t.fitsAbove, `${q.kind} above: ${t.width}×${t.height}`).toBe(true);
      else expect(t.fits, `${q.kind} ${t.width}×${t.height}`).toBe(true);
      expect(t.label).toBeGreaterThanOrEqual(12);
    }
  });

  it('a figure never gives the answer away: « where to plant D » and « four placements » draw no D; no prompt says a side', () => {
    for (const q of all(10)) {
      if (!q.figure) continue;
      if (['mawdi', 'arba'].includes(q.kind)) expect(Object.keys(q.figure.points)).not.toContain(q.names.D);
      if (['tartib', 'burhan', 'nisbatan', 'adam', 'mawdi'].includes(q.kind))
        expect(q.prompt).not.toMatch(/الجهة|وراء|بين/);
      const label = q.figure.segments.map((s) => s.label).filter(Boolean);
      if (q.kind === 'mawdi') expect(label).not.toContain(solution(q).x);
    }
    expect(read('1').d).toBe(1n);
  });
});

describe('the names of a figure stand clear of its lengths (the trainer walk, 2026-11-29: « C » on « 12 », « D » on « 49 »)', () => {
  const boxes = (spec) => {
    const L = layoutGeoFigure(spec);
    const names = Object.entries(L.pointLabels).map(([k, [x, y]]) => ({ k, x, y: y - 4, hw: 5, hh: 7 }));
    const lengths = spec.segments
      .filter((g) => g.label != null)
      .map((g) => {
        const [x, y] = L.segmentLabel(g.from, g.to, g.labelSide, g.label, g.labelGap);
        return { k: `${g.from}${g.to}:${g.label}`, x, y: y - 4.5, hw: (String(g.label).length * 7.4) / 2, hh: 7 };
      });
    return { names, lengths, L };
  };
  const meet = (a, b) => Math.abs(a.x - b.x) < a.hw + b.hw && Math.abs(a.y - b.y) < a.hh + b.hh;
  const all = Object.values(FIGURES).flat();
  it.each(all.map((f) => [JSON.stringify(f), f]))('%s', (_, f) => {
    for (const opts of [{}, { show: ['VA', 'VB', 'VC'], hide: ['D'] }, { ask: ['VD'] }]) {
      const spec = stakeFigure(f, NAMES[0], opts);
      expect(validateGeoFigure(spec)).toEqual([]);
      // a whole length that holds the other stake carries its NAME (gate B: « 56 » beside [WJ] read WJ = 56)
      const n = NAMES[0];
      // …and no two lengths on each other (gate B: « 19SM = 16 »)
      const { lengths: ls } = boxes(spec);
      for (const [i, a] of ls.entries())
        for (const b of ls.slice(i + 1)) expect(meet(a, b), `${a.k} ~ ${b.k}`).toBe(false);
      const num = (x) => Number(read(x).n) / Number(read(x).d);
      for (const [big, small, P] of [
        ['c', 'a', n.C],
        ['a', 'c', n.A],
        ['d', 'b', n.D],
        ['b', 'd', n.B],
      ]) {
        const s = spec.segments.find((g) => g.from === n.V && g.to === P);
        if (s?.label && s.label !== '?' && num(f[big]) > num(f[small]) && num(f[small]) > 0)
          expect(s.label.startsWith(`${n.V}${P} = `), s.label).toBe(true);
      }
      const { names, lengths, L } = boxes(spec);
      for (const n of names) {
        for (const b of [...lengths, ...names.filter((m) => m !== n)])
          expect(meet(n, b), `${n.k} ~ ${b.k}`).toBe(false);
        for (const [k, p] of Object.entries(L.P))
          if (k !== n.k) expect(Math.hypot(n.x - p[0], n.y - p[1]), `${n.k} on ${k}`).toBeGreaterThan(8);
      }
    }
  });
});
