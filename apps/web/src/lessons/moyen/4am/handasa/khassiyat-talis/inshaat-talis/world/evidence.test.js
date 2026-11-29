import { describe, it, expect } from 'vitest';
import { describeEvidence } from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { rng } from '../../../../../../common/gameworld/kit/random';
import CATALOGUE from '../../../../../../../../../../packages/core/curriculum/dz/lessons_4am_2026_2027.json';
import { evidence, POINTS, trainerEvidence } from './evidence';
import { KEYS } from './journey';
import { KNOWLEDGE } from './knowledge';
import { check, solution, trainer } from './trainer';
import { K1, K2, K3 } from './math';

const ID = 'inshaat-talis';
const FIRST = { firstTry: true, helped: false };
const CARDS = KNOWLEDGE.graph.nodes.map((n) => n.id);
/**
 * The lesson's الكفاءات as the CATALOGUE counts them (`packages/core/curriculum/dz`): P1, P2 (design §1.1, D50). The
 * shared suite reads a `lesson.config.js`'s modules: the lesson's NEW config is the pack agent's (the old one is never
 * read), so the suite is handed the catalogue's two points — the new config must teach exactly these.
 */
const entry = CATALOGUE.lessons.find((l) => l.code === ID);
const POINT_IDS = entry.pointsToLearn.map((_, i) => `4am_${ID}_P${i + 1}`);
const CONFIG = { modules: [{ teachesLearningPointIds: POINT_IDS }] };

/** The boxes of each kind of exam question that claims. */
const BOXES = {
  readFan: ['n', 'd', 'x'],
  twoLines: ['n', 'd', 'wn', 'wd'],
  toWhole: ['n', 'd', 'x'],
  root: ['sq', 'a', 'm'],
};

/** THE MISTAKES of this lesson's students, each a whole answer (design §1.1's signatures). */
function mistakes(q, right) {
  switch (q.kind) {
    case 'readFan':
      return [
        { ...right, d: q.f.n - 1 }, // the parallels counted (ADAD-AL-ALAMAT)
        { ...right, n: right.n * 2, d: right.d * 2 }, // equal: right
        { ...right, x: q.f.L },
      ];
    case 'twoLines':
      return [
        { ...right, n: right.d, d: right.n }, // NISBA-MAQLUBA
        { ...right, wn: right.n, wd: right.d }, // NISBA-JUZ-KULL
      ];
    case 'toWhole':
      return [
        { ...right, n: q.r.p, d: q.r.q },
        { ...right, x: q.r.AB },
      ];
    case 'root': {
      const s = Number(q.legs[0]) + Number(q.legs[1]);
      return [
        { ...right, sq: s * s }, // FITHAGHURIS-JAM
        { ...right, sq: s },
        { ...right, a: 1, m: q.sq }, // √sq unsimplified: right
        { ...right, a: right.a * right.a }, // JADHR-MANSI
      ];
    }
    default:
      return [];
  }
}

// each key proves ONE الكفاءة of its own — ⚖️'s is 🪢's (P1), so the shared check runs on the two others
describeEvidence({
  id: ID,
  keys: [K1, K3],
  evidence,
  trainerEvidence,
  trainer,
  check,
  solution,
  config: CONFIG,
  cards: CARDS,
  boxes: (q) => BOXES[q.kind] ?? null,
  kinds: Object.keys(BOXES),
  mistakes,
  seeds: 30,
  minPerKind: 20,
});

describe('the evidence of « إنشاءات هندسية وتطبيقات خاصية طالس » — the lesson’s own', () => {
  it('🪢 P1, ⚖️ P1, 📏 P2 — by the catalogue’s ids; the catalogue has exactly two', () => {
    expect(POINT_IDS).toEqual([`4am_${ID}_P1`, `4am_${ID}_P2`]);
    expect(KEYS.map((k) => evidence.learningPointOf(ID, k))).toEqual([POINT_IDS[0], POINT_IDS[0], POINT_IDS[1]]);
    expect(POINTS[K2]).toBe(POINTS[K1]);
    expect(evidence.caseEvidence()).toBe(null);
  });

  it('a right answer states itself whole, on natural numbers of the server’s range; every kind is seen; 📏’s layout never claims', () => {
    const seen = new Set();
    for (const card of CARDS)
      for (let seed = 1; seed <= 30; seed += 1)
        for (const q of trainer.makeSession(rng(seed * 31 + 7), card)) {
          const ev = trainerEvidence(q, solution(q), FIRST);
          if (!BOXES[q.kind] || q.format !== 'exam') {
            expect(ev, q.kind).toBe(null);
            continue;
          }
          seen.add(q.kind);
          expect(verifyClaim(ev.claim), `${q.prompt} ${JSON.stringify(ev.claim)}`).toBe(true);
          for (const x of Object.values(ev.claim).filter((y) => typeof y === 'number'))
            expect(x).toBeLessThanOrEqual(1000000);
        }
    expect([...seen].sort()).toEqual(Object.keys(BOXES).sort());
  });

  it('the claims, written out: k / n then AM, a ratio then its whole, BC² then a√m', () => {
    const ex = (q) => ({ format: 'exam', ...q });
    const fan = ex({ kind: 'readFan', key: K1, f: { L: '63', n: 7 }, k: 3 });
    expect(trainerEvidence(fan, { n: 3, d: 6, x: '27' }, FIRST).claim).toEqual({
      kind: 'fraction',
      a: 3,
      b: 7,
      p: 3,
      q: 6,
      reduced: false,
    });
    expect(verifyClaim(trainerEvidence(fan, { n: 3, d: 7, x: '27' }, FIRST).claim)).toBe(true);
    expect(verifyClaim(trainerEvidence(fan, { n: 3, d: 7, x: '21' }, FIRST).claim)).toBe(false);
    const root = ex({ kind: 'root', key: K3, legs: ['3', '6'], sq: 45, parts: [3, 5] });
    expect(verifyClaim(trainerEvidence(root, { sq: 81, a: 3, m: 5 }, FIRST).claim)).toBe(false);
    expect(verifyClaim(trainerEvidence(root, { sq: 45, a: 3, m: 5 }, FIRST).claim)).toBe(true);
    expect(verifyClaim(trainerEvidence(root, { sq: 45, a: 9, m: 5 }, FIRST).claim)).toBe(false);
    expect(trainerEvidence(root, { sq: 45, a: 3, m: 5 }, { firstTry: false, helped: false })).toBe(null);
    expect(trainerEvidence({ ...root, format: 'game' }, { sq: 45 }, FIRST)).toBe(null);
    expect(trainerEvidence(ex({ kind: 'fourth', key: K3 }), { join: 'C', x: '24' }, FIRST)).toBe(null);
  });
});
