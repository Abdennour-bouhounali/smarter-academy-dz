/**
 * « فضاء التدريب » of lesson `inshaat-talis` — the CONTENT of its practice ladder (PURE; design §7.2). The ladder is the
 * kit's (`gameworld/kit/ladder.js`); a level is a run of the kit's rail on the river. Its waves are the felucca's
 * (`run.js › GENERATORS`, `isRight`): one definition of a buoy, here and between the docks. Each key practises ITS
 * calculations only, bare (owner, 2026-11-27): 🪢 the k-th of n parts, one of n parts; ⚖️ a point between A and B, a
 * point outside; 📏 the fourth proportional, the square of a hypotenuse, a fraction of a root (📏 has no felucca leg:
 * its node is where they are sailed).
 */
import { createLadder, SUMMARY } from '../../../../../../common/gameworld/kit/ladder';
import { GENERATORS, isRight } from './run';
import { K1, K2, K3 } from './math';

/** The map: one node per key in the order of the lesson, then the summary node; the second level faster and bigger. */
const BIG = { big: true };
export const PRACTICE_NODES = [
  {
    id: K1,
    levels: [
      {
        speed: 6.0,
        mix: [
          ['part', {}],
          ['lot', {}],
          ['part', {}],
        ],
      },
      {
        speed: 6.6,
        mix: [
          ['part', BIG],
          ['lot', BIG],
          ['part', BIG],
        ],
      },
    ],
  },
  {
    id: K2,
    levels: [
      {
        speed: 6.0,
        mix: [
          ['inside', {}],
          ['outside', {}],
          ['inside', {}],
        ],
      },
      {
        speed: 6.6,
        mix: [
          ['outside', BIG],
          ['inside', BIG],
          ['outside', BIG],
        ],
      },
    ],
  },
  {
    id: K3,
    levels: [
      {
        speed: 6.0,
        mix: [
          ['fourth', {}],
          ['hyp', {}],
          ['rootPart', {}],
        ],
      },
      {
        speed: 6.6,
        mix: [
          ['rootPart', BIG],
          ['fourth', BIG],
          ['hyp', BIG],
        ],
      },
    ],
  },
  // « تحدّي الامتحان »: one of each of the seven kinds (design §7.2)
  {
    id: SUMMARY,
    levels: [
      {
        speed: 6.2,
        mix: [
          ['part', {}],
          ['lot', {}],
          ['inside', {}],
          ['outside', {}],
          ['fourth', {}],
          ['hyp', {}],
          ['rootPart', {}],
        ],
      },
    ],
  },
];
/** The ladder of this lesson: its levels, bound to its nodes and to the felucca's generators. */
export const ladder = createLadder({ nodes: PRACTICE_NODES, generators: GENERATORS, isRight });
export const { waveOf } = ladder;

/**
 * The practice hub draws the ladder as the lesson's mind map (percent of the map box; a node is its disc over its name —
 * `practice.test.js` measures it as lesson 1's). The root and the links say places of the river, never a key's name (the
 * hub shows before the first key).
 */
export const PRACTICE_MAP = {
  root: 'رحلات النيل',
  positions: {
    root: [50, 9],
    [K1]: [76, 32],
    // left and higher: the label « رمال الهضبة » of the edge to 📏 sat on its two-line name (the hub walk, 2026-11-29)
    [K2]: [21, 47],
    [K3]: [74, 72],
    [SUMMARY]: [30, 85],
  },
  edges: [
    ['root', K1, 'الحقل'],
    [K1, K2, 'عرض النيل'],
    [K2, K3, 'رمال الهضبة'],
    [K3, SUMMARY, 'مراجعة'],
  ],
};
