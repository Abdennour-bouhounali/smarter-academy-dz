/**
 * The claim kind `converse` (aksiya-talis, E7): its verdict is the ONE law of the converse (`packages/core › thales.js ›
 * converse`), on naturals of one unit. The fixture shared with the server (`claims.test.js`) carries its rows too.
 */
import { describe, expect, it } from 'vitest';
import * as TH from '@smarter-academy/core/arithmetic/thales.js';
import { converseClaim, verifyClaim } from './claims';

describe('the claim `converse` — the law, on naturals', () => {
  it('agrees with core’s converse on every placement of a grid (sides and lengths), « parallel? » said both ways', () => {
    for (const [a, b] of [
      [22, 33],
      [45, 42],
    ])
      for (let c = 1; c <= 50; c += 1)
        for (let d = 1; d <= 50; d += 1)
          for (const beyondC of [false, true])
            for (const beyondD of [false, true]) {
              const law = TH.converse({ b: a, bp: beyondC ? -c : c, c: b, cp: beyondD ? -d : d });
              const claim = { kind: 'converse', a, b, c, d, beyondC, beyondD };
              expect(verifyClaim({ ...claim, says: law.parallel })).toBe(true);
              expect(verifyClaim({ ...claim, says: !law.parallel })).toBe(false);
              if (!law.parallel) expect(verifyClaim({ ...claim, says: false, reason: law.reason })).toBe(true);
            }
  });

  it('a decimal length travels as a natural of a smaller unit: R3a (45, 42, 21, 19,6) in fifths', () => {
    const c = converseClaim({ OA: 45, OB: 42, OC: 21, OD: '19,6', beyondC: true, beyondD: true, says: true });
    expect(c).toEqual({ kind: 'converse', a: 225, b: 210, c: 105, d: 98, beyondC: true, beyondD: true, says: true });
    expect(verifyClaim(c)).toBe(true);
    // R4's second landing: the third ratio is equal, the two from O are not — « not parallel » because of the ratios
    const d2 = converseClaim({ OA: 45, OB: 42, OC: '40,5', OD: '10,8', beyondC: false, beyondD: false, says: false });
    expect(verifyClaim({ ...d2, reason: 'ratios' })).toBe(true);
    expect(verifyClaim({ ...d2, reason: 'order' })).toBe(false);
  });

  it('the order read on the figure must be the figure’s; a length that is not a number is never right', () => {
    const base = { OA: 22, OB: 33, OC: 36, OD: 54, beyondC: false, beyondD: false, says: true };
    expect(verifyClaim(converseClaim({ ...base, order: true }))).toBe(true);
    expect(verifyClaim(converseClaim({ ...base, order: false }))).toBe(false);
    expect(verifyClaim(converseClaim({ ...base, OD: 'abc' }))).toBe(false);
    expect(verifyClaim(converseClaim({ ...base, OD: '-54' }))).toBe(false);
  });
});
