/**
 * The student's road through lesson `aksiya-talis`: its two keys, bound to its practice ladder and its exam levels.
 * What a road is — when the exam space opens, a promotion, « تقدّمي », the next step — is the kit's (`kit/journey.js`).
 */
import { createJourney } from '../../../../../../common/gameworld/kit/journey';
import { KNOWLEDGE_GRAPH } from './knowledge';
import { ladder } from './practice';
import { LEVELS } from './sitting';

/**
 * The two rules of the lesson, in the order the story gives them — 🔁 🧭 (design §1.4). The ONE list: the status script
 * reads this line (single-quoted literals); `math.js` holds the same ids as K1, K2, and `forges.js` (wave 2) quotes each.
 */
export const KEYS = ['al-aksiya', 'muqarana-madbuta'];

/** The stages this story plays on « الأهرامات »: the field, the yard, the plateau (`story.stages`). */
export const STAGES = 3;

export const journey = createJourney({
  keys: KEYS,
  ladder,
  levels: LEVELS,
  stages: STAGES,
  cards: KNOWLEDGE_GRAPH.nodes.length,
});
