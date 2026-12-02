/**
 * EXAMPLES of the spec shapes a lesson's `inquiries.js` writes for the kind `stake` — the rounds of unit 9 lesson 2
 * (docs/reports/UNIT9_L2_AKSIYA_TALIS_DESIGN.md § 3.1 R1–R4, § 3.2 X1–X5), the lengths as the design gives them. The
 * facts are NOT written here: the tests compute them from the law (`packages/core/arithmetic/thales.js`).
 */
const ABC = { O: 'O', A: 'A', B: 'B', C: 'C', D: 'D' };

/** The sheet H of 🔁 (cos O = 3/5, OA = 45, OB = 42, AB = 39). */
export const H = { names: ABC, cos: '3/5', OA: '45', OB: '42' };
/** The masons' yard of 🧭 (cos O = 3/5, OA = 22, OB = 33). */
export const YARD = { names: ABC, cos: '3/5', OA: '22', OB: '33' };

export const PLANT_SPEC = {
  kind: 'stake',
  mode: 'plant',
  rounds: [
    // R1 — HIS canal 1 (the field: vertex A, the bank (BC), M at 30 on [AB]); his miss 19 first, then 48
    {
      shown: true,
      fig: { names: { O: 'A', A: 'B', B: 'C', C: 'M', D: 'N' }, cos: '44/125', OA: '55', OB: '88', OC: '30' },
      tries: [
        { OD: '19', beyondD: false },
        { OD: '48', beyondD: false },
      ],
    },
    // R2 — HIS canal 2 (the reference is canal 1 (MN); P behind A at 15); towards C first, then behind A
    {
      shown: true,
      fig: {
        names: { O: 'A', A: 'M', B: 'N', C: 'P', D: 'Q' },
        cos: '44/125',
        OA: '30',
        OB: '48',
        OC: '15',
        beyondC: true,
      },
      tries: [
        { OD: '24', beyondD: false },
        { OD: '24', beyondD: true },
      ],
    },
    // R3a — C beyond O at 21, OD = 19,6: he chooses the side; R3b — the other side, the same OD
    { side: 'choose', fig: { ...H, OC: '21', beyondC: true, OD: '19,6' } },
    { side: 'other', fig: { ...H, OC: '21', beyondC: true, OD: '19,6' } },
    // R4 — C between O and A at 40,5; a rope of 35,1 turned round C lands twice on [OB]
    { swing: '35,1', fig: { ...H, OC: '40,5', beyondC: false } },
  ],
};

export const EXTEND_SPEC = {
  kind: 'stake',
  mode: 'extend',
  rounds: [
    // X1 — HIS yard: the apprentice's stake at 42, then his own D′ at 54
    { fig: { ...YARD, OC: '36', OD: '42', beyondD: false } },
    { fig: { ...YARD, names: { ...ABC, D: 'D′' }, OC: '36', OD: '54', beyondD: false } },
    // X2 — 13/22 ≈ 0,591 and 20/33 ≈ 0,606: « 0,6 » both
    { fig: { ...YARD, OC: '13', OD: '20', beyondD: false } },
    // X4 — C and D beyond O at 14 and 21
    { fig: { ...YARD, OC: '14', beyondC: true, OD: '21', beyondD: true } },
    // X5 — the gate's example: OA = 46, OB = 41, OC = OD = 3
    { fig: { names: ABC, cos: '3/5', OA: '46', OB: '41', OC: '3', OD: '3', beyondD: false } },
  ],
};
