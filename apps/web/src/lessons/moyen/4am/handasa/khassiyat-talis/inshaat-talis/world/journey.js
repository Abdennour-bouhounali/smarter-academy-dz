/**
 * The student's road through lesson `inshaat-talis`: its three keys, bound to its practice ladder and its exam levels.
 * What a road is — when the exam space opens, a promotion, « تقدّمي », the next step — is the kit's (`kit/journey.js`).
 */
import { createJourney } from '../../../../../../common/gameworld/kit/journey';
import { KNOWLEDGE_GRAPH } from './knowledge';
import { ladder } from './practice';
import { LEVELS } from './sitting';

/**
 * The three rules of the lesson, in the order the story gives them — 🪢 ⚖️ 📏 (design §1.3). The ONE list: the status
 * script reads this line (single-quoted literals); `math.js` holds the same ids as K1…K3, and `forges.js` (the forges'
 * agent) will quote each one: journey.test.js checks they agree.
 */
export const KEYS = ['taqsim-qita', 'nuqtat-nisba', 'insha-tul'];

/** The stages of this story: the three docks it plays (`story.js › STORY.stages`: field, river, plateau). */
export const STAGES = 3;

export const journey = createJourney({
  keys: KEYS,
  ladder,
  levels: LEVELS,
  stages: STAGES,
  cards: KNOWLEDGE_GRAPH.nodes.length,
});
