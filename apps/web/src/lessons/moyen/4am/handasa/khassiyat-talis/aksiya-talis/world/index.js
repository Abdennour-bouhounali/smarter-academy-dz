/**
 * THE CONTENT of lesson `aksiya-talis` for its game world « الأهرامات » (`nile-pyramids`): everything the kit's screens
 * and frames need from the lesson, in ONE object (`lesson`). The world's shell hands it down with
 * `<LessonProvider lesson={lesson}>`; a screen of the kit reads it with `useLesson()` and never imports this folder.
 * Named in the lesson's pack (`lesson.pack.js`, wave 3).
 * The two forges are `forges.js` (their experiments: `inquiries.js`).
 */
import { evidence, trainerEvidence } from './evidence';
import { KEYS, journey } from './journey';
import { KNOWLEDGE } from './knowledge';
import { ladder, PRACTICE_MAP } from './practice';
import { LEGS } from './run';
import { sittings } from './sitting';
import { STORY } from './story';
import { TABLETS } from './tablets';
import { TEXT } from './text';
import { trainer } from './trainer';
import { K1, K2 } from './math';

import { FORGES } from './forges';

export const lesson = {
  /** The rules of the lesson, in the order the story gives them. */
  keys: KEYS,
  /** The forge of each rule, keyed by its key (wave 2). */
  forges: FORGES,
  /** The tablet of each rule: its name, after its forge. */
  rules: TABLETS,
  /** What the world « الأهرامات » plays: its three stages from `story.ground`, the two legs, the mission. */
  story: STORY,
  /** The felucca's two legs — the world reads them from the story (`story.legs`); kept here for the road's tests. */
  legs: LEGS,
  /** « فضاء التدريب »: a level is a run of the kit's rail. */
  ladder,
  /** The practice hub: { root, positions, edges }. */
  practiceMap: PRACTICE_MAP,
  /** « الامتحان الأبيض »: the lesson's bank, as it is. */
  sittings,
  /** « تدرّب »: its questions, how they are judged, and which of their answers are evidence. */
  trainer: { ...trainer, evidenceOf: trainerEvidence },
  journey,
  evidence,
  /**
   * Which card of the knowledge map trains what a sitting missed: the KEYS of the questions that lost points first —
   * each has its card in `ofKey` — then `ex:<id>` for the sheets; a sheet whose questions carry no key opens `fallback`.
   */
  cards: {
    ofKey: { [K1]: 'aksiya', [K2]: 'madbuta' },
    ofExercise: {},
    fallback: 'aksiya',
  },
  /** « خريطة المعارف »: { graph, modules, positions }. */
  knowledge: KNOWLEDGE,
  text: TEXT,
};
