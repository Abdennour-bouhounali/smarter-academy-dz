/**
 * The EVIDENCE of lesson `aksiya-talis` — PURE. Which answers count (written format, first try, no help) and what is
 * sent is the kit's rule (`gameworld/kit/evidence.js`); the verdict of a claim is the kit's too (`kit/claims.js`, the
 * same rule as the server's). Here: the الكفاءة each key proves, and the CLAIM each kind of trainer answer makes.
 *
 * TWO KEYS, TWO الكفاءات (the catalogue's P1, P2 — design §1.1). `createEvidence` maps a key to ONE point:
 *   🔁 → P2  its exam answers carry the ORDER of the points (`burhan`, `mawdi`): « the alignment and the same order »;
 *   🧭 → P1  its exam answers prove « parallel or NOT parallel » by the exact comparison (`nisbatan`, `adam`).
 * Both points are proved; 🔁's proof of « parallel » is P1 too in the catalogue's words — the kit sends one point a key.
 *
 * The claims, all of kinds that exist (`fraction`, and `converse` added for this lesson, E7):
 *   `fraction`            his ratio p/q equals the ratio from the vertex (`reduced: true` when the sheet asks its
 *                         simplest form, `false` in a proof);
 *   `fraction` op '*'     his cross product equals c × b — the server multiplies;
 *   `converse`            (`claims.js › converseClaim`) the four lengths, the sides of C and D, his verdict `says`,
 *                         and, when the answer gives them, his reading of the `order` and the `reason` he names; for
 *                         « where to plant D? » his length and side for D with `says: true`.
 * THE RULE OF A CLAIM (defects.md A6): the claim is TRUE exactly when the lesson's `check` (world/trainer.js) accepts the
 * WHOLE answer. An answer in several parts sends the claim of its FIRST part that is not right, else of its last.
 * Never evidence: a tap, a true / false, « same order? » alone and « how many placements » (no claim kind states them),
 * a second try, an answer after help.
 */
import { counts, createEvidence } from '../../../../../../common/gameworld/kit/evidence';
import { converseClaim } from '../../../../../../common/gameworld/kit/claims';
import { compare, equal, K1, K2, over, read, times, typedFrac, typedNumber, typedWhole, write } from './math';

/** The الكفاءة each key proves (the codes of the catalogue's `pointsToLearn`) — see the header. */
export const POINTS = { [K1]: 'P2', [K2]: 'P1' };
/** The evidence of this lesson. It has no real-world case: nothing is claimed from one. */
export const evidence = { ...createEvidence({ grade: '4am', points: POINTS }), caseEvidence: () => null };

const abs = (x) => (compare(x, '0') < 0 ? write(times(x, '-1')) : write(x));
const beyond = (x) => compare(x, '0') < 0;

/** « his p/q equals len/of » (any writing when `reduced` is false). */
function ratioClaim(len, of, n, d, reduced) {
  const k = read(over(len, of));
  return { kind: 'fraction', a: Number(k.n), b: Number(k.d), p: typedWhole(n), q: typedWhole(d), reduced };
}
const ratioRight = (len, of, n, d, reduced) => {
  const t = typedFrac(n, d);
  if (t == null || !equal(t, over(len, of))) return false;
  return !reduced || typedWhole(n) === Number(read(t).n);
};
/** « his product = x × y », the server multiplies. */
function productClaim(x, y, typed) {
  const t = typedWhole(typed);
  return { kind: 'fraction', a: t, b: 1, p: t, q: 1, op: '*', x: Number(x), y: 1, z: Number(y), w: 1, reduced: false };
}
const bool = (v, yes, no) => (v === yes ? true : v === no ? false : 'none');

/**
 * Evidence of a TRAINER answer, or null when it does not count.
 * ctx = { firstTry, helped } — helped: a model sheet or the rule was opened before this answer.
 */
export function trainerEvidence(q, value, ctx) {
  if (q.format !== 'exam' || !counts(ctx)) return null;
  const v = value ?? {};
  const f = q.f;
  const [c, d] = [abs(f.c ?? '1'), abs(f.d ?? '1')];
  const parts = (reduced) => [
    [ratioRight(c, f.a, v.n1, v.d1, reduced), ratioClaim(c, f.a, v.n1, v.d1, reduced)],
    [ratioRight(d, f.b, v.n2, v.d2, reduced), ratioClaim(d, f.b, v.n2, v.d2, reduced)],
  ];
  const firstWrong = (list, last) => list.find(([ok]) => !ok)?.[1] ?? last;
  const lengths = { OA: f.a, OB: f.b, OC: c, OD: d, beyondC: beyond(f.c), beyondD: beyond(f.d) };
  switch (q.kind) {
    case 'nisbatan': {
      const p = parts(true);
      return { key: q.key, claim: firstWrong(p.slice(0, 1), p[1][1]) };
    }
    case 'burhan': {
      const verdict = converseClaim({
        ...lengths,
        says: bool(v.verdict, 'parallel', 'apart'),
        order: bool(v.order, 'same', 'other'),
      });
      // the order is the first line: when it is wrong the converse claim states it (and is false)
      const orderRight = v.order === (lengths.beyondC === lengths.beyondD ? 'same' : 'other');
      if (!orderRight) return { key: q.key, claim: verdict };
      return { key: q.key, claim: firstWrong(parts(false), verdict) };
    }
    case 'adam': {
      const products = [
        [typedNumber(v.p1) != null && equal(typedNumber(v.p1), times(c, f.b)), productClaim(c, f.b, v.p1)],
        [typedNumber(v.p2) != null && equal(typedNumber(v.p2), times(d, f.a)), productClaim(d, f.a, v.p2)],
      ];
      const verdict = converseClaim({
        ...lengths,
        says: bool(v.verdict, 'parallel', 'apart'),
        reason: v.reason === 'cross' ? 'ratios' : 'none',
      });
      return { key: q.key, claim: firstWrong([...parts(false), ...products], verdict) };
    }
    case 'mawdi': {
      // his D: his length, on his side; « with my D, (CD) ∥ (AB) »
      const x = typedNumber(v.x);
      return {
        key: q.key,
        claim: converseClaim({
          ...lengths,
          OD: x ?? 'x',
          beyondD: v.side === 'far' ? true : v.side === 'near' ? false : 'none',
          says: true,
        }),
      };
    }
    default:
      return null;
  }
}
