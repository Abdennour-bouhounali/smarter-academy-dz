/**
 * The rounds of the experiment `construct` as the design writes them (UNIT9_L3_INSHAAT_TALIS_DESIGN v3 § 3.2–§ 3.4,
 * § 4.1–§ 4.3, 📏's triples as built: 15, 13, 12) — EXAMPLES of the spec shapes a lesson's `inquiries.js` writes, played by the tests.
 */
export const DIVIDE_SPEC = {
  kind: 'construct',
  mode: 'divide',
  rounds: [
    { id: 'R1', seg: { A: 'A', B: 'B', len: '47' }, n: 7 },
    { id: 'R2', seg: { A: 'A', B: 'B', len: '47' }, n: 7, keep: 'R1' },
    { id: 'R3', seg: { A: 'C', B: 'D', len: '26' }, n: 4, given: { steps: [3, 3, 3, 4], join: 4, square: 'join' } },
  ],
};

export const RATIO_SPEC = {
  kind: 'construct',
  mode: 'ratio',
  rounds: [
    { id: 'R0', seg: { A: 'A', B: 'B', len: '46' }, p: 5, q: 4, where: 'in', name: 'M', guess: true },
    { id: 'R1', seg: { A: 'A', B: 'B', len: '46' }, p: 5, q: 4, where: 'in', name: 'M' },
    {
      id: 'R2',
      seg: { A: 'A', B: 'B', len: '46' },
      p: 5,
      q: 4,
      where: 'in',
      name: 'M',
      given: { a: [5, 2, 'up'], b: [4, 3, 'down'] },
    },
    { id: 'R3', seg: { A: 'A', B: 'B', len: '46' }, p: 9, q: 5, where: 'out', name: 'N' },
    { id: 'R4', seg: { A: 'A', B: 'B', len: '46' }, p: 2, q: 9, where: 'out', name: 'J' },
  ],
};

export const FOURTH_SPEC = {
  kind: 'construct',
  mode: 'fourth',
  rounds: [
    { id: 'R0', guess: { garden: ['15', '12'], plan: '13' } },
    { id: 'R1', ropes: { a: '15', b: '13', c: '12' } },
    { id: 'R2', ropes: { a: '15', b: '13', c: '12' }, given: { join: 'D' } },
    { id: 'R3', ropes: { a: '5', b: '11', c: '4' } },
    { id: 'R4', ropes: { a: '7', b: '6', legs: ['4', '5'] } },
  ],
};
