/**
 * THE EXAM SITTING of a unit's last lesson (« جزيرة المهمّات », dev server on :5173 or E2E_BASE):
 *   `node e2e/missionSitting.mjs <lesson> <out>`, e.g. `node e2e/missionSitting.mjs wadiya-idmajiya-talis /tmp/l4-sitting`.
 * The shared sitting walk (`lib/sittingWalk.mjs`) reached from the island's exam door (`world: 'mission-isle'`): EVERY sheet
 * of EVERY level of the lesson's bank, opened from its level, its statement, figure and answer boxes checked against the
 * disk, nothing scrolled or cut, 12 px — the part `sheets`. The parts `five` and `copies` walk « تقدّمي » and the
 * islands' promotion screens, which the island of the missions does not have: they are not run here (the walk prints
 * « NOT a full run » — say so in a report). A sheet ANSWERED and handed in from the island is mission 5's, in
 * `missionHome.mjs <lesson>` (`lib/missions/home.mjs › bankMission`).
 */
import { entryOf } from './lib/missions/data.mjs';
import { sittingWalk } from './lib/sittingWalk.mjs';

const id = process.argv[2];
const out = process.argv[3] ?? `/tmp/mission-sitting-${id}`;
if (!id) {
  console.log('usage: node apps/web/e2e/missionSitting.mjs <lesson> [outDir]');
  process.exit(2);
}
const entry = entryOf(id);
const base = process.env.E2E_BASE || 'http://localhost:5173';
process.env.E2E_PARTS ??= 'sheets';
// lib/walk.mjs reads its screenshot folder from argv[2]
process.argv[2] = out;
await sittingWalk({
  name: `mission-${id}-sitting`,
  grade: entry.grade,
  id,
  url: `${base}/courses/${entry.level}/${entry.grade}/${entry.chapter}/${id}?world=1`,
  keys: [],
  stage: 0,
  uid: 9420,
  world: 'mission-isle',
});
