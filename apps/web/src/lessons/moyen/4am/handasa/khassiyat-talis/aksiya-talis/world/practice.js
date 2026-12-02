/**
 * « فضاء التدريب » of lesson `aksiya-talis` — the CONTENT of its practice ladder (PURE; design §6.1). The ladder is the
 * kit's (`gameworld/kit/ladder.js`); a level is a run of the kit's rail, on the river; its waves are the felucca's
 * (`run.js › GENERATORS`, `isRight`): one definition of a buoy, here and between the docks. Each key practises ITS
 * calculations only, bare (owner, 2026-11-27): 🔁 where to plant (the fourth term) and a ratio reduced; 🧭 a cross
 * product and two fractions on one denominator.
 */
import { createLadder, SUMMARY } from '../../../../../../common/gameworld/kit/ladder';
import { GENERATORS, isRight, LEG_MIX } from './run';
import { K1, K2 } from './math';

const BIG = { big: true };
/**
 * The map: one node per key in the order of the lesson, then the summary node; the leg after a key is the first level
 * of its node; the second level is faster with bigger numbers (🔁's `stake` then ends in « ,5 »).
 */
export const PRACTICE_NODES = [
  {
    id: K1,
    levels: [
      { speed: 6.0, mix: LEG_MIX[0] },
      {
        speed: 6.6,
        mix: [
          ['stake', BIG],
          ['reduce', BIG],
          ['stake', BIG],
        ],
      },
    ],
  },
  {
    id: K2,
    levels: [
      { speed: 6.0, mix: LEG_MIX[1] },
      {
        speed: 6.6,
        mix: [
          ['product', BIG],
          ['expand', BIG],
          ['product', BIG],
        ],
      },
    ],
  },
  {
    id: SUMMARY,
    levels: [
      {
        speed: 6.2,
        mix: [
          ['stake', {}],
          ['product', {}],
          ['reduce', {}],
          ['expand', {}],
        ],
      },
      {
        speed: 6.8,
        mix: [
          ['stake', BIG],
          ['product', BIG],
          ['reduce', BIG],
          ['expand', BIG],
        ],
      },
    ],
  },
];
export const ladder = createLadder({ nodes: PRACTICE_NODES, generators: GENERATORS, isRight });
export const { waveOf } = ladder;

/**
 * The practice hub draws the ladder as a mind map (percent of the map box, about 590 × 408 px at 1366×768; a node is
 * its disc over its name — `practice.test.js` measures it). The root and the links say places, never a key's name.
 */
export const PRACTICE_MAP = {
  root: 'رحلات النيل',
  positions: {
    // 🧭's name takes two lines: at [26, 56] it lay under the link « مراجعة » (the hub walk, 2026-11-29) — 🧭 higher, the
    // exam further right, the link's middle clear of both names
    root: [50, 10],
    [K1]: [76, 40],
    [K2]: [24, 46],
    [SUMMARY]: [80, 84],
  },
  edges: [
    ['root', K1, 'الحقل'],
    [K1, K2, 'الساحة'],
    [K2, SUMMARY, 'مراجعة'],
  ],
};
