// The players of the missions walked through `lib/missions/play.mjs`, lesson by lesson, in the order of the lesson's
// `world/index.js › missions`. Unit 1's « أدمج تعلّماتي » (`wadiya-idmajiya-aadad`) keeps its own walk in e2e/mission.mjs.
import { CAKE_COVER } from './cakeCover.mjs';
import { CANAL_PIPE } from './canalPipe.mjs';
import { IRONING_BOARD } from './ironingBoard.mjs';
import { MINARET_SHADOW } from './minaretShadow.mjs';

export const PLAYERS = {
  'wadiya-idmajiya-talis': [MINARET_SHADOW, CANAL_PIPE, CAKE_COVER, IRONING_BOARD],
};

/** The player of `mission` (its id, or its number 1…) in `lessonId`, or null. */
export function playerOf(lessonId, mission) {
  const list = PLAYERS[lessonId] ?? [];
  return list.find((x) => x.id === mission || String(x.n) === String(mission)) ?? null;
}
