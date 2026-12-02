/**
 * The EVIDENCE of lesson `inshaat-talis` — PURE. Which answers count (written format, first try, no help) and what is
 * sent is the kit's rule (`gameworld/kit/evidence.js`); the verdict of a claim is the kit's too (`kit/claims.js`, the
 * same rule as the server's). Here: the الكفاءة each key proves, and the CLAIM each kind of trainer answer makes.
 *
 * THREE KEYS, TWO الكفاءات (the catalogue's P1 and P2; design §1.1, D50):
 *   🪢 → P1  a segment cut into n equal parts (its exam answer: k / n, then AM_k);
 *   ⚖️ → P1  a point given by a ratio (MA / MB from the marks, then AM / AB; AM / AB then AM);
 *   📏 → P2  a length built: the hypotenuse's square, then a√m.
 * The claims, all of the kind `fraction` (unreduced: any equal writing is right):
 *   his ratio p / q equals the figure's;  op '*'  his length equals k / n × L;  op '+'  his BC² equals l1² + l2²;
 *   op '*'  BC² equals a² × m (his a and m).
 * THE RULE OF A CLAIM (defects.md A6): the claim is TRUE exactly when the lesson's `check` (world/trainer.js) accepts the
 * WHOLE answer. An answer in several parts sends the claim of its FIRST part that is not right, else of its last.
 * Never evidence: a tap, a true / false, the 📏 layout (« نصل $E$ بـ » is a CHOICE no claim kind states), a second try,
 * an answer after help.
 */
import { counts, createEvidence } from '../../../../../../common/gameworld/kit/evidence';
import { K1, K2, K3, equal, fracValue, over, read, times, typedNumber, typedWhole, write } from './math';

/** The الكفاءة each key proves (the codes of the catalogue's `pointsToLearn`) — see the header. */
export const POINTS = { [K1]: 'P1', [K2]: 'P1', [K3]: 'P2' };
/** The evidence of this lesson. It has no real-world case: nothing is claimed from one. */
export const evidence = { ...createEvidence({ grade: '4am', points: POINTS }), caseEvidence: () => null };

const nat = (x) => Number(x);
/** A typed length as a fraction n / d of naturals, or [null, null]. */
function typedParts(x) {
  const t = typedNumber(x);
  if (t == null) return [null, null];
  const v = read(t);
  return [nat(v.n), nat(v.d)];
}
/** « his ratio p / q equals a / b » (the figure's ratio, exact). */
function ratioClaim(truth, n, d) {
  const v = read(truth);
  return { kind: 'fraction', a: nat(v.n), b: nat(v.d), p: typedWhole(n), q: typedWhole(d), reduced: false };
}
/** « his length equals x/y × z/w » — the server computes the product itself. */
function productClaim(typed, first, second) {
  const [a, b] = typedParts(typed);
  const [f, s] = [read(first), read(second)];
  return {
    kind: 'fraction',
    a,
    b,
    p: a,
    q: b,
    op: '*',
    x: nat(f.n),
    y: nat(f.d),
    z: nat(s.n),
    w: nat(s.d),
    reduced: false,
  };
}
/** AM / AB of a record point (the same as the trainer's). */
const wholeOf = (r) => write(over(String(r.p), String(r.where === 'in' ? r.p + r.q : Math.abs(r.p - r.q))));

/**
 * Evidence of a TRAINER answer, or null when it does not count.
 * ctx = { firstTry, helped } — helped: a model sheet or the rule was opened before this answer.
 */
export function trainerEvidence(q, value, ctx) {
  if (q.format !== 'exam' || !counts(ctx)) return null;
  const v = value ?? {};
  switch (q.kind) {
    case 'readFan': {
      const k = write(over(String(q.k), String(q.f.n)));
      const r = fracValue(v.n, v.d);
      if (r == null || !equal(r, k)) return { key: q.key, claim: ratioClaim(k, v.n, v.d) };
      return { key: q.key, claim: productClaim(v.x, k, q.f.L) };
    }
    case 'twoLines': {
      const pq = write(over(String(q.r.p), String(q.r.q)));
      const r = fracValue(v.n, v.d);
      if (r == null || !equal(r, pq)) return { key: q.key, claim: ratioClaim(pq, v.n, v.d) };
      return { key: q.key, claim: ratioClaim(wholeOf(q.r), v.wn, v.wd) };
    }
    case 'toWhole': {
      const w = wholeOf(q.r);
      const r = fracValue(v.n, v.d);
      if (r == null || !equal(r, w)) return { key: q.key, claim: ratioClaim(w, v.n, v.d) };
      return { key: q.key, claim: productClaim(v.x, w, q.r.AB) };
    }
    case 'root': {
      const [l1, l2] = q.legs.map((l) => write(times(l, l)));
      const sq = typedWhole(v.sq);
      const sum = {
        kind: 'fraction',
        a: sq,
        b: 1,
        p: sq,
        q: 1,
        op: '+',
        x: nat(l1),
        y: 1,
        z: nat(l2),
        w: 1,
        reduced: false,
      };
      if (sq !== q.sq) return { key: q.key, claim: sum };
      const [a, m] = [typedWhole(v.a), typedWhole(v.m)];
      return {
        key: q.key,
        claim: {
          kind: 'fraction',
          a: q.sq,
          b: 1,
          p: q.sq,
          q: 1,
          op: '*',
          x: a == null ? null : a * a,
          y: 1,
          z: m,
          w: 1,
          reduced: false,
        },
      };
    }
    default:
      return null;
  }
}
