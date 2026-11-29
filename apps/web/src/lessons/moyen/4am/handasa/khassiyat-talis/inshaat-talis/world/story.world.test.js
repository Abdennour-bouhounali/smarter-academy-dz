/**
 * THE STORY of `inshaat-talis` played on the world's REAL step machine (`nilePyramids/Game.js`) on a stand-in of the
 * runtime — no renderer, the way `nilePyramids/groundGame.test.js` plays its fixtures: what would be DRAWN is recorded,
 * what the world decides is asserted. The forges are stand-ins (their agent writes `forges.js`).
 */
import { describe, expect, it } from 'vitest';
import { NilePyramidsGame } from '../../../../../../common/gameworld/nilePyramids/Game';
import { SAY, STONES, STORY } from './story';
import { RIGHT_MISSION } from './test/oracle';
import { K1, K2, K3 } from './math';

function world(story, { at = 0, save = null } = {}) {
  const calls = { draw: [], said: [], finale: 0, stakes: [] };
  const g = Object.create(NilePyramidsGame.prototype);
  Object.assign(g, {
    lesson: { story, forges: { [K1]: {}, [K2]: {}, [K3]: {} } },
    flags: {},
    colliders: [],
    interactables: [],
    dead: false,
    audio: { play() {} },
    input: { take: () => false, clear() {} },
    set(patch) {
      this.state = { ...this.state, ...patch };
    },
    save: () => {},
    say: (t) => calls.said.push(t),
    wait: () => Promise.resolve(),
    finale: () => (calls.finale += 1),
    rope: { visible: false, userData: { set() {}, label: { userData: { set() {} } } } },
    laid: { add() {} },
    scene: { add() {}, remove() {} },
    stakes: {},
    tables: {},
    docks: [],
    guides: [],
    guideOf: {},
    addGroundStake: (i, k) => calls.stakes.push(`${i}:${k}`),
    drawBuild: (i, spec, r) => calls.draw.push({ i, spec, r }),
    buildShot: () => Promise.resolve(),
    layRope() {},
    layLine() {},
  });
  g.initWorld(save);
  g.state = { at, phase: 'play', keys: [], stars: {}, overlay: null, stage: 0 };
  return { g, calls };
}
/** E at the step's stake, the knot moved to `knot` and the keys let go. */
function slideTo(g, knot) {
  g.take(g.stepNow());
  g.hold.s = { ...g.hold.s, pos: knot, way: 0, held: 0 };
}

describe('the field on the world’s step machine: 47, two lots judged, freed, the forge, the stones', () => {
  it('plays as the design writes it (§2, §9 step 1)', async () => {
    const { g, calls } = world(STORY);
    expect(g.stepNow().id).toBe('boundary');
    expect(g.objectiveOf(g.stepNow())).toBe(STORY.text.objective.boundary);
    slideTo(g, 47);
    g.tie();
    expect(g.stepNow().id).toBe('lot');
    slideTo(g, 6);
    await g.plant();
    expect(g.state.verdict).toMatchObject({ judge: 'lots', fact: 'under' });
    expect(g.stepNow().id).toBe('lot');
    slideTo(g, 7);
    await g.plant();
    expect(g.done.lot).toMatchObject({ knot: 7, fact: 'over' });
    expect(calls.said).toContain(SAY.freed);
    expect(g.stepNow()).toMatchObject({ kind: 'forge', key: K1 });
    // the last try's seven lots stay drawn (a build of the step's id)
    expect(calls.draw.at(-1).r.ropes[0].pieces).toHaveLength(7);
    // after 🪢: the six stones, named points of the field
    STORY.afterKey[K1](g);
    expect(g.groundWritten('field').M3).toEqual(['141/7', '0']);
    expect(calls.stakes.filter((k) => k.startsWith('0:M'))).toHaveLength(STONES.length);
  });
});

describe('the plateau: the forge first, then AB, AC, BC « between », and the mission card', () => {
  it('the slides tie, BC reads between 27 and 28, the verdict draws in the card, the right card ends the story', () => {
    const { g, calls } = world(STORY, { at: 4 });
    expect(g.stepNow()).toMatchObject({ kind: 'forge', key: K3 });
    // the forge is its agent's: a sealed key is held (`stepDone` of a forge step)
    g.state.keys = [K1, K2, K3];
    expect(g.stepNow().id).toBe('fieldAB');
    slideTo(g, 6);
    g.tie();
    slideTo(g, 27);
    g.tie();
    expect(g.stepNow().id).toBe('fieldBC');
    g.take(g.stepNow());
    expect(g.hold.s.target).toBe(27);
    g.hold.s = { ...g.hold.s, pos: 27, way: 0 };
    g.tie();
    expect(g.done.fieldBC).toEqual({ between: 27 });
    expect(g.stepNow()).toMatchObject({ kind: 'mission', at: 'C' });
    const wrong = g.checkMission({ ...RIGHT_MISSION, sp: '2', sq: '7' });
    expect(wrong.ok).toBe(false);
    expect(wrong.figure.points.T).toBeTruthy();
    const right = g.checkMission(RIGHT_MISSION);
    expect(right.ok).toBe(true);
    expect(calls.finale).toBe(0);
    g.state.phase = 'dialog';
    g.closeVerdict();
    expect(calls.finale).toBe(1);
    expect(g.flags.noon).toBeUndefined();
  });
});
