/**
 * FIXTURES of the shared contract (`docs/reports/gates/UNIT9_L3_GATE_A_2.md` « The shared contract »): one stage of
 * lesson 2 and one of lesson 3 in the contract's shapes, with the designs' own numbers
 * (`UNIT9_L2_AKSIYA_TALIS_DESIGN.md` §2.1, §4; `UNIT9_L3_INSHAAT_TALIS_DESIGN.md` §2, §5). They are test data of the
 * WORLD, not the lessons' stories (those are written in the lessons' folders from the same contract).
 */

/** Lesson 2, stage 1 « the field »: AB = 55, AC = 88 (C = 88 × (44/125, 117/125)); canal 1 from M, canal 2 from P. */
export const L2_FIELD = {
  points: {
    A: ['0', '0'],
    B: ['55', '0'],
    C: ['30,976', '82,368'],
    M: ['30', '0'],
    P: ['-15', '0'],
    T: ['50', '-6'],
  },
  stakes: ['A', 'B', 'C'],
  given: [
    { seg: 'AB', len: '55' },
    { seg: 'AC', len: '88' },
  ],
  lines: [{ from: 'B', to: 'C', kind: 'tape' }],
  area: ['A', 'B', 'C'],
  table: 'T',
  steps: [
    { kind: 'slide', id: 'AM', from: 'A', toward: 'M', stake: 'M', seg: 'AM', target: '30', max: '55' },
    {
      kind: 'slide',
      id: 'N',
      from: 'A',
      toward: 'C',
      max: '88',
      back: '50',
      plants: 'N',
      judge: { kind: 'carry', from: 'M', ref: ['B', 'C'] },
      segment: { from: 'M', to: 'N', kind: 'canal' },
    },
    { kind: 'slide', id: 'AP', from: 'A', toward: 'P', stake: 'P', seg: 'AP', target: '15', max: '30' },
    {
      kind: 'slide',
      id: 'Q',
      from: 'A',
      toward: 'C',
      max: '88',
      back: '50',
      plants: 'Q',
      judge: { kind: 'carry', from: 'P', ref: ['M', 'N'] },
    },
    { kind: 'forge', key: 'al-aksiya' },
  ],
};

/** Lesson 2, stage 3 « the plateau »: two roads crossing at the well O (cos O = 3/5); the old road (AB); C, D, E, F. */
export const L2_PLATEAU = {
  points: {
    O: ['0', '0'],
    A: ['65', '0'],
    C: ['-35', '0'],
    B: ['54,6', '72,8'],
    D: ['-29,4', '-39,2'],
    E: ['29,4', '39,2'],
    F: ['-24,6', '-32,8'],
  },
  stakes: ['O', 'A', 'B', 'C', 'D', 'E', 'F'],
  lines: [
    { from: 'A', to: 'B', kind: 'road' },
    { from: 'A', to: 'C', kind: 'tape' },
    { from: 'B', to: 'D', kind: 'tape' },
  ],
  steps: [{ kind: 'mission', at: 'O' }],
};
export const L2_MISSION = {
  title: 'mission',
  lead: ['$OA = 65$'],
  lines: () => [],
  check: (v) => (v.road === 'D' ? 'ok' : `not ${v.road}`),
  build: (v) => ({
    segments: [{ from: 'C', to: v.road, kind: 'road' }],
    ropes: [{ kind: 'carry', from: 'C', ref: ['A', 'B'], to: v.road }],
  }),
};

/** Lesson 3, stage 1 « the field »: the boundary [AB] = 47 along the bank; seven lots, one more try, then freed. */
export const L3_FIELD = {
  points: { A: ['0', '-20'], B: ['47', '-20'], T: ['20', '-30'] },
  stakes: ['A', 'B'],
  lines: [{ from: 'A', to: 'B', kind: 'tape' }],
  table: 'T',
  steps: [
    { kind: 'slide', id: 'AB', from: 'A', toward: 'B', stake: 'B', seg: 'AB', target: '47', max: '47' },
    {
      kind: 'slide',
      id: 'lot',
      from: 'A',
      toward: 'B',
      max: '8',
      plants: 'L',
      judge: { kind: 'lots', n: 7, truth: '47' },
      until: { tries: 2 },
    },
    { kind: 'forge', key: 'taqsim-qita' },
  ],
};

/** Lesson 3, stage 3 « the plateau »: ABC right-angled at A, AB = 6, AC = 27; BC between the knots 27 and 28. */
export const L3_PLATEAU = {
  points: { A: ['0', '0'], B: ['6', '0'], C: ['0', '27'] },
  stakes: ['A', 'B', 'C'],
  lines: [{ from: 'B', to: 'C', at: 'A', kind: 'right' }],
  steps: [
    { kind: 'slide', id: 'pAB', from: 'A', toward: 'B', stake: 'B', seg: 'AB', target: '6', max: '10' },
    { kind: 'slide', id: 'pAC', from: 'A', toward: 'C', stake: 'C', seg: 'AC', target: '27', max: '30' },
    { kind: 'slide', id: 'pBC', from: 'B', toward: 'C', seg: 'BC', between: true, max: '30' },
    { kind: 'mission', at: 'C' },
  ],
};
export const L3_MISSION = {
  title: 'mission',
  lead: ['$AB = 6$'],
  step: true,
  lines: () => [],
  check: (v) => (v.p === '7' && v.q === '2' ? 'ok' : 'exchanged'),
  verdict: (v) => ({ points: { A: [0, 0], B: [6, 0] }, segments: [{ from: 'A', to: 'B', label: v.p }] }),
};
