import { describe, it, expect } from 'vitest';
import { describeEvidence } from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { rng } from '../../../../../../common/gameworld/kit/random';
import CATALOGUE from '../../../../../../../../../../packages/core/curriculum/dz/lessons_4am_2026_2027.json';
import { evidence, POINTS, trainerEvidence } from './evidence';
import { KEYS } from './journey';
import { KNOWLEDGE } from './knowledge';
import { check, solution, trainer } from './trainer';
import { K1, K2 } from './math';

const ID = 'aksiya-talis';
const FIRST = { firstTry: true, helped: false };
const CARDS = KNOWLEDGE.graph.nodes.map((n) => n.id);
/**
 * The lesson's الكفاءات as the CATALOGUE counts them: P1, P2 (gate A §2; ledger D50). The lesson's own `lesson.config.js`
 * is rewritten by the pack's agent (wave 3) — until then the shared suite reads the catalogue's two points: the new
 * config must teach exactly these.
 */
const entry = CATALOGUE.lessons.find((l) => l.code === ID);
const POINT_IDS = entry.pointsToLearn.map((_, i) => `4am_${ID}_P${i + 1}`);
const CONFIG = { modules: [{ teachesLearningPointIds: POINT_IDS }] };

const BOXES = {
  nisbatan: ['n1', 'd1', 'n2', 'd2'],
  burhan: ['order', 'n1', 'd1', 'n2', 'd2', 'verdict'],
  adam: ['n1', 'd1', 'n2', 'd2', 'p1', 'p2', 'verdict', 'reason'],
  mawdi: ['x', 'side'],
};
/** THE MISTAKES of this lesson's students, each a whole answer. */
function mistakes(q, right) {
  switch (q.kind) {
    case 'nisbatan':
      return [
        { ...right, n1: right.n1 * 3, d1: right.d1 * 3 },
        { ...right, n2: right.d2, d2: right.n2 },
      ];
    case 'burhan':
      return [
        { ...right, n1: right.n1 * 2, d1: right.d1 * 2 }, // equal: right
        { ...right, verdict: 'parallel' }, // equal ratios, the wrong side forgotten
        { ...right, order: right.order === 'same' ? 'other' : 'same' },
        { ...right, verdict: undefined },
      ];
    case 'adam':
      return [
        { ...right, verdict: 'parallel', reason: 'rounded' },
        { ...right, reason: 'rounded' },
        { ...right, reason: 'converse' },
        { ...right, reason: undefined },
      ];
    case 'mawdi':
      return [
        { ...right, side: right.side === 'near' ? 'far' : 'near' },
        { ...right, side: undefined },
        { ...right, x: `${right.x},0` },
      ];
    default:
      return [];
  }
}

describeEvidence({
  id: ID,
  keys: KEYS,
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

describe('the evidence of « الخاصية العكسية لخاصية طالس » — the lesson’s own', () => {
  it('🔁 proves P2 (the order), 🧭 P1 — the catalogue’s two points, both proved', () => {
    expect(POINT_IDS).toEqual([`4am_${ID}_P1`, `4am_${ID}_P2`]);
    expect(KEYS.map((k) => evidence.learningPointOf(ID, k))).toEqual([`4am_${ID}_P2`, `4am_${ID}_P1`]);
    expect(POINTS).toEqual({ [K1]: 'P2', [K2]: 'P1' });
    expect(evidence.caseEvidence()).toBe(null);
  });

  it('a right answer states itself whole, on natural numbers of the server’s range; every claiming kind is seen', () => {
    const seen = new Set();
    for (const card of CARDS)
      for (let seed = 1; seed <= 20; seed += 1)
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

  it('the claims, written out: « where to plant D » sends his length and side with « parallel »; the proof its order', () => {
    const q = { format: 'exam', kind: 'mawdi', key: K1, f: { a: '24', b: '30', c: '10', d: '12,5' } };
    expect(trainerEvidence(q, { x: '12,5', side: 'near' }, FIRST).claim).toEqual({
      kind: 'converse',
      a: 48,
      b: 60,
      c: 20,
      d: 25,
      beyondC: false,
      beyondD: false,
      says: true,
    });
    expect(verifyClaim(trainerEvidence(q, { x: '12,5', side: 'far' }, FIRST).claim)).toBe(false);
    const b = { format: 'exam', kind: 'burhan', key: K1, f: { a: '32', b: '56', c: '12', d: '-21' } };
    const right = { order: 'other', n1: 3, d1: 8, n2: 3, d2: 8, verdict: 'apart' };
    expect(verifyClaim(trainerEvidence(b, right, FIRST).claim)).toBe(true);
    expect(verifyClaim(trainerEvidence(b, { ...right, verdict: 'parallel' }, FIRST).claim)).toBe(false);
    // never: a second try, a helped answer, a true / false, « same order? » alone, « how many placements »
    expect(trainerEvidence(b, right, { firstTry: false, helped: false })).toBe(null);
    expect(trainerEvidence(b, right, { firstTry: true, helped: true })).toBe(null);
    expect(trainerEvidence({ ...b, kind: 'tartib' }, { order: 'other' }, FIRST)).toBe(null);
    expect(trainerEvidence({ ...b, kind: 'arba' }, { count: 2 }, FIRST)).toBe(null);
  });
});
