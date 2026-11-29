/**
 * THE CONTENT of « أدمج تعلّماتي » (unit 9, « خاصية طالس ») for its world « جزيرة المهمّات » (`gameworld/missionIsle`,
 * design `docs/reports/UNIT9_L4_WADIYA_IDMAJIYA_TALIS_DESIGN.md`): NOT a lesson of keys — four situations of our own
 * played on paper with the figure panel (data: `../missions/`), a sheet of the bank in exam form, the unit's recap, and
 * the bank as training exams. Named in the lesson's pack (`lesson.pack.js`).
 *   missions   the four situations, in order: a height by shadows, a crossing and its equation, a cylinder in a cone,
 *              one object and four tools
 *   bank       mission 5: a sheet of the lesson's bank the world serves in exam form (the kit's sitting, its level 5:
 *              « الوضعيّة الإدماجيّة ») — its first try is evidence, re-judged by the server
 *   endless    the unit's endless game « سباق الأطوال » (`./endless.js`): bare calculations from the missions' own
 *   recap      the unit's lessons, in order: the island shows the rules of each (their worlds' tablets) — a rule the
 *              student has not forged keeps its name hidden; a lesson without a pack yet shows nothing
 *   backdrop   'nile': the isle stands before a static Nile, the unit's own world (engine delta B11)
 */
import { createJourney } from '../../../../../../common/gameworld/kit/journey';
import { SUMMARY } from '../../../../../../common/gameworld/kit/ladder';
import { CAKE_COVER } from '../missions/cakeCover';
import { CANAL_PIPE } from '../missions/canalPipe';
import { IRONING_BOARD } from '../missions/ironingBoard';
import { MINARET_SHADOW } from '../missions/minaretShadow';
import { endless } from './endless';
import { LEVELS, sittings } from './sitting';
import { TEXT } from './text';

/** No practice ladder here: the exam space is open from the first minute (the kit's road asks a ladder for it). */
const ladder = { nodes: [{ id: SUMMARY }], nodeOpen: () => true };

export const lesson = {
  /** No rule is forged in this lesson: its keys are the unit's, shown in the recap. */
  keys: [],
  rules: {},
  keysFromModules: () => [],
  missions: [MINARET_SHADOW, CANAL_PIPE, CAKE_COVER, IRONING_BOARD],
  bank: {
    id: 'bank-sheet',
    level: 5,
    title: 'المهمّة 5',
    sub: 'وضعية إدماجية من تمارين الوحدة، في ورقة امتحان: وحدك.',
  },
  recap: [
    { id: 'talis-hisab-atwal', title: 'خاصية طالس وحساب الأطوال' },
    { id: 'aksiya-talis', title: 'الخاصية العكسية لخاصية طالس' },
    { id: 'inshaat-talis', title: 'إنشاءات هندسية بخاصية طالس' },
  ],
  /** « سباق الأطوال »: the endless game of the unit, a door of the home — a game, never evidence. */
  endless,
  sittings,
  journey: createJourney({ keys: [], ladder, levels: LEVELS, stages: 5, cards: 0 }),
  /** Missions 1 to 4 are never evidence; the sitting sends its own (`sittings.sheetOf`). */
  evidence: { payloadOf: () => null, verify: () => false },
  cards: { ofKey: {}, ofExercise: {}, fallback: null },
  backdrop: 'nile',
  text: TEXT,
};
