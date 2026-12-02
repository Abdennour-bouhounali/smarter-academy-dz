/**
 * THE SHARED CONTRACT played on the world's step machine (`Game.js`), on a stand-in of the runtime — no renderer: what
 * would be DRAWN is recorded (`drawBuild`, `buildShot`, the stakes), what the world decides is asserted. The fixtures are
 * one stage of lesson 2 and one of lesson 3 in the contract's shapes (`test/grounds.js`).
 */
import { describe, expect, it } from 'vitest';
import { NilePyramidsGame } from './Game';
import { WorldRuntime } from '../kit/WorldRuntime';
import runtimeSrc from '../kit/WorldRuntime.js?raw';
import flowsSrc from '../kit/lessonFlows.js?raw';
import { GROUND_AREAS, STAGE_IDS } from './logic';
import { WORLD_TEXT } from './strings';
import { L2_FIELD, L2_MISSION, L2_PLATEAU, L3_FIELD, L3_MISSION, L3_PLATEAU } from './test/grounds';

/** The world on a stand-in: the story's ground laid out, the stage `at` open, every drawing recorded. */
function world(story, { at = 0, save = null, forges = { 'al-aksiya': {}, 'taqsim-qita': {} } } = {}) {
  const calls = { draw: [], shots: 0, stakes: [], said: [], saves: 0, finale: 0, miss: [], lines: 0 };
  const g = Object.create(NilePyramidsGame.prototype);
  Object.assign(g, {
    lesson: { story, forges },
    flags: {},
    colliders: [],
    interactables: [],
    dead: false,
    audio: { play() {} },
    input: { take: () => false, clear() {} },
    set(patch) {
      this.state = { ...this.state, ...patch };
    },
    save: () => (calls.saves += 1),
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
    buildShot: () => {
      calls.shots += 1;
      return Promise.resolve();
    },
    layRope() {},
    layLine: () => (calls.lines += 1),
  });
  g.initWorld(save);
  g.state = { at, phase: 'play', keys: [], stars: {}, overlay: null, stage: 0 };
  return { g, calls };
}
const flush = () => new Promise((r) => setTimeout(r, 0));
/** E at the step's stake, the knot moved to `knot` and the keys let go (a measuring slide ties there). */
function slideTo(g, knot) {
  g.take(g.stepNow());
  g.hold.s = { ...g.hold.s, pos: knot, way: 0, held: 0 };
}

describe('a story without a ground plays lesson 1’s stages exactly as before', () => {
  it('its points, steps and save are lesson 1’s', () => {
    const { g } = world({}, { at: 0 });
    expect(g.stages.every((st) => !st.ground)).toBe(true);
    expect(g.stages[0].steps.map((s) => s.id).slice(0, 4)).toEqual(['AM', 'AN', 'MN?', 'MN']);
    expect(g.P[0]).toBe(g.pts.field);
    expect(g.L1.field).toBe(g.pts.field);
    expect(Object.keys(g.worldSave())).toEqual(['dock', 'done', 'log', 'mirrorLog', 'stars']);
    expect(g.state.islandName ?? g.worldState(null).islandName).toBe(WORLD_TEXT.docks[0]);
  });
});

describe('lesson 2’s field on the story’s ground (the carried rope, the side, the help)', () => {
  const story = () => {
    const seen = [];
    return {
      seen,
      story: {
        stages: ['field'],
        ground: { field: L2_FIELD },
        text: { objective: { N: 'plant N' }, fact: { on: 'the rope reaches the bank' } },
        onMiss: (game, step, n) => {
          seen.push([step, n]);
          if (n === 1) game.lightRows(['AM', 'AB', 'AC']);
        },
        evidence: (game, stageId) => game.log.filter((l) => l.stage === stageId && l.kind === 'judge'),
      },
    };
  };

  it('the stage stands on ITS points (the table on its named point), lesson 1’s field is not there', () => {
    const { g } = world(story().story);
    const a = GROUND_AREAS.field;
    expect(g.P[0].C).toEqual({ x: a.x + 82.368, y: 0, z: a.z - 30.976 });
    expect(g.P[0].table).toEqual({ x: a.x - 6, y: 0, z: a.z - 50 });
    expect(g.pts.field).toBe(g.P[0]);
    expect(g.L1.field.A).not.toEqual(g.P[0].A);
    expect(g.stageNow().steps.map((s) => s.id)).toEqual(['AM', 'N', 'AP', 'Q', 'forge:al-aksiya']);
    expect(g.registerOf().rows.map((r) => r.tex)).toEqual(['AB = 55', 'AC = 88']);
    expect(g.groundWritten('field').C).toEqual(['30,976', '82,368']);
  });

  it('plays the stage: misses kept, the side logged and never said, the canal of a miss replaced, done on « on »', async () => {
    const { story: s, seen } = story();
    const { g, calls } = world(s);
    slideTo(g, 30);
    g.tie();
    expect(g.done.AM).toBe('30');
    // canal 1: a planting slide — never ties, two acts; the story's instruction
    g.take(g.stepNow());
    expect(g.state.rope).toMatchObject({ plant: true });
    expect(g.state.objective).toBe('plant N');
    g.hold.s = { ...g.hold.s, pos: 19 };
    g.drop(); // « put the rope down »: nothing judged
    expect(g.log).toHaveLength(0);
    slideTo(g, 19);
    expect(g.plant).toBeTypeOf('function');
    await g.plant();
    expect(g.state.verdict).toMatchObject({ kind: 'judge', judge: 'carry', fact: 'under', step: 'N', planted: 'N' });
    expect(g.done.N).toBeUndefined();
    expect(seen).toEqual([['N', 1]]);
    expect(
      g
        .registerOf()
        .rows.filter((r) => r.lit)
        .map((r) => r.id),
    ).toEqual(['AB', 'AC', 'AM']);
    expect(calls.said.join(' ')).not.toMatch(/side/);
    // behind A with the right length: under, the SIDE in the log only
    slideTo(g, -48);
    await g.plant();
    expect(g.log.at(-1)).toMatchObject({ stage: 'field', step: 'N', knot: -48, fact: 'under', side: true });
    slideTo(g, 48);
    await g.plant();
    expect(g.done.N).toEqual({ knot: 48, fact: 'on', side: false });
    expect(g.state.verdict.fact).toBe('on');
    expect(g.state.stars.field ?? 0).toBe(0); // not at the first try: no star
    expect(seen).toEqual([
      ['N', 1],
      ['N', 2],
    ]);
    // ONE build of canal 1 is kept — each try took the place of the one before; the planted N moved each time
    expect(g.builds.field.filter((b) => b.id === 'N')).toHaveLength(1);
    expect(g.builds.field[0].segments).toEqual([{ from: 'M', to: 'N', kind: 'canal' }]);
    expect(calls.draw.at(-1).r.ropes[0].fact).toBe('on');
    expect(calls.shots).toBe(3);
    expect(g.groundWritten('field').N).toEqual(['16,896', '44,928']);
    expect(g.registerOf().rows.find((r) => r.id === 'N').tex).toBe('AN = 48');
    // canal 2 from P, to canal 1 — on the wrong side first (equal ratios), then behind A
    slideTo(g, 15);
    g.tie();
    slideTo(g, 24);
    await g.plant();
    expect(g.log.at(-1)).toMatchObject({ step: 'Q', fact: 'over', side: true });
    slideTo(g, -24);
    await g.plant();
    expect(g.done.Q).toMatchObject({ fact: 'on' });
    expect(g.stepNow()).toMatchObject({ kind: 'forge', key: 'al-aksiya' });
    // the forge reads the STORY's evidence, none of lesson 1's canals
    expect(g.forgeLog('field').map((r) => `${r.step}:${r.knot}:${r.fact}`)).toEqual([
      'N:19:under',
      'N:-48:under',
      'N:48:on',
      'Q:24:over',
      'Q:-24:on',
    ]);
  });

  it('the plant button and its keys plant; knot 0 plants nothing; a measuring slide never shows the button', async () => {
    const { g } = world(story().story);
    slideTo(g, 30);
    expect(g.state.rope.plant).toBeUndefined();
    g.tie();
    slideTo(g, 0);
    expect(g.plant()).toBe(null);
    expect(g.hold).not.toBe(null);
  });

  it('a first try « on » gets the stage’s star', async () => {
    const { g } = world(story().story);
    slideTo(g, 30);
    g.tie();
    slideTo(g, 48);
    await g.plant();
    expect(g.state.stars.field).toBe(1);
  });

  it('saved and restored: done, the log, the planted points, what was built — and the next step after a reload', async () => {
    const { story: s } = story();
    const { g } = world(s);
    slideTo(g, 30);
    g.tie();
    slideTo(g, 47);
    await g.plant();
    slideTo(g, 48);
    await g.plant();
    const sv = JSON.parse(JSON.stringify(g.worldSave()));
    expect(sv.planted).toEqual({ field: { N: { step: 'N', knot: 48 } } });
    const { g: h, calls } = world(s, { save: sv });
    expect(h.P[0].N).toEqual(g.P[0].N);
    h.restoreGround();
    expect(calls.stakes).toContain('0:N');
    expect(calls.draw.map((d) => d.spec.id)).toEqual(['N']);
    expect(calls.draw[0].r.ropes[0].fact).toBe('on');
    expect(h.log.filter((l) => l.kind === 'judge')).toHaveLength(2);
    expect(h.stepNow().id).toBe('AP');
  });
});

describe('lesson 3’s field: the lot slide, its seven lots, freed after two tries', () => {
  it('two judged tries end the step whatever their facts; the last try’s lots come back after a reload', async () => {
    const seen = [];
    const s = {
      stages: ['field'],
      ground: { field: L3_FIELD },
      onMiss: (game, step, n) => seen.push([step, n]),
    };
    const { g } = world(s);
    slideTo(g, 47);
    g.tie();
    slideTo(g, 6);
    await g.plant();
    expect(g.state.verdict).toMatchObject({ judge: 'lots', fact: 'under' });
    expect(g.stepNow().id).toBe('lot');
    slideTo(g, 7);
    await g.plant();
    expect(g.done.lot).toEqual({ knot: 7, fact: 'over', side: false });
    expect(seen).toEqual([
      ['lot', 1],
      ['lot', 2],
    ]);
    expect(g.stepNow()).toMatchObject({ kind: 'forge', key: 'taqsim-qita' });
    expect(g.groundWritten('field').L).toEqual(['7', '-20']);
    const { g: h, calls } = world(s, { save: JSON.parse(JSON.stringify(g.worldSave())) });
    h.restoreGround();
    expect(calls.draw).toHaveLength(1);
    expect(calls.draw[0].r.ropes[0].pieces).toHaveLength(7);
    expect(calls.draw[0].r.ropes[0].pieces.at(-1)[1].u).toBeCloseTo(49, 9);
  });

  it('game.buildOn lays the six stones at 47k/7 (an afterKey): named points of the ground, saved', () => {
    const { g, calls } = world({ stages: ['field'], ground: { field: L3_FIELD } });
    const marks = [1, 2, 3, 4, 5, 6].map((k) => ({ name: `S${k}`, on: ['A', 'B'], at: `${k}/7` }));
    g.buildOn('field', { id: 'stones', marks }, { animate: false });
    expect(g.groundWritten('field').S3).toEqual(['141/7', '-20']);
    expect(calls.stakes.filter((k) => k.startsWith('0:S'))).toHaveLength(6);
    expect(g.worldSave().builds.field[0].id).toBe('stones');
    expect(() => g.buildOn('river', { marks })).toThrow(/no ground/);
  });
});

describe('the missions on a ground: no flight, no noon; built in 3D (lesson 2) or drawn true to scale (lesson 3)', () => {
  it('lesson 2: the road he chose is BUILT and judged before the card’s fact; on « ok », the finale (no box)', async () => {
    const story = { stages: ['plateau'], ground: { plateau: L2_PLATEAU }, mission: L2_MISSION };
    const { g, calls } = world(story, { at: 4 });
    expect(g.stepNow()).toMatchObject({ id: 'mission', at: 'O' });
    g.checkMission({ road: 'F' });
    await flush();
    expect(calls.draw.at(-1).r.ropes[0].fact).toBe('over');
    expect(calls.said.at(-1)).toBe('not F');
    expect(g.done.mission).toBeUndefined();
    expect(g.flags.noon).toBeUndefined();
    g.checkMission({ road: 'D' });
    await flush();
    expect(calls.draw.at(-1).r.ropes[0].fact).toBe('on');
    expect(g.builds.plateau.filter((b) => b.id === 'mission')).toHaveLength(1);
    expect(g.done.mission).toBe('1');
    expect(calls.finale).toBe(1);
    expect(g.flags.noon).toBeUndefined();
  });

  it('lesson 3: between, a right angle on the ground, then the card’s verdict figure; « continue » ends it', () => {
    const story = { stages: ['plateau'], ground: { plateau: L3_PLATEAU }, mission: L3_MISSION };
    const { g, calls } = world(story, { at: 4 });
    slideTo(g, 6);
    g.tie();
    slideTo(g, 27);
    g.tie();
    expect(g.stepNow().id).toBe('pBC');
    g.take(g.stepNow());
    expect(g.hold.s.target).toBe(27); // the knot before C: the rope ties there and reads « between 27 and 28 »
    g.hold.s = { ...g.hold.s, pos: 27, way: 0 };
    g.tie();
    expect(g.done.pBC).toEqual({ between: 27 });
    expect(g.state.verdict).toMatchObject({ kind: 'between', m: 27 });
    expect(calls.lines).toBe(1);
    expect(g.registerOf().rows.map((r) => r.tex)).toEqual(['AB = 6', 'AC = 27', '27 < BC < 28']);
    const wrong = g.checkMission({ p: '2', q: '7' });
    expect(wrong).toMatchObject({ ok: false, fact: 'exchanged' });
    expect(wrong.figure.segments[0].label).toBe('2');
    const right = g.checkMission({ p: '7', q: '2' });
    expect(right).toMatchObject({ ok: true, fact: null });
    expect(calls.finale).toBe(0);
    g.state.phase = 'dialog';
    g.closeVerdict();
    expect(calls.finale).toBe(1);
    expect(g.flags.noon).toBeUndefined();
  });
});

describe('the words of a ground stage', () => {
  it('every ground step has its instruction; the world’s defaults name no rule', () => {
    const { g } = world({ stages: ['plateau'], ground: { plateau: L3_PLATEAU }, mission: L3_MISSION }, { at: 4 });
    for (const st of g.stages[4].steps) expect(g.objectiveOf(st).length).toBeGreaterThan(10);
    expect(STAGE_IDS[4]).toBe('plateau');
  });
});

describe('the ground contract overrides nothing of the kit (the kit’s constructor calls `this.build()`)', () => {
  /** The kit's hooks this world MEANS to answer — every other name of `WorldRuntime` stays the kit's. */
  const HOOKS = [
    'busy',
    'cameraShot',
    'dispose',
    'fogRange',
    'fov',
    'freeLook',
    'lanesLive',
    'onGround',
    'onStart',
    'openHub',
    'robotPose',
    'shadowBox',
    'steers',
    'stepPhase',
    'stepWorld',
    'sunDir',
    'turnKeys',
    'updateCamera',
  ];
  it('no method of the world shadows a method of the runtime (or its mixed-in flows) other than its hooks', () => {
    const base = new Set();
    for (let p = WorldRuntime.prototype; p && p !== Object.prototype; p = Object.getPrototypeOf(p))
      for (const n of Object.getOwnPropertyNames(p)) base.add(n);
    const own = Object.getOwnPropertyNames(NilePyramidsGame.prototype).filter((n) => n !== 'constructor');
    expect(own.filter((n) => base.has(n)).sort()).toEqual(HOOKS);
    expect(base.has('build')).toBe(true);
    expect(Object.hasOwn(NilePyramidsGame.prototype, 'build')).toBe(false);
  });
  it('no field the ground contract adds is a field the kit writes', () => {
    const kit = `${runtimeSrc}\n${flowsSrc}`;
    for (const f of ['planted', 'builds', 'litRows', 'guideOf', 'buildGroups', 'L1'])
      expect(kit, f).not.toMatch(new RegExp(`this\\.${f}\\b`));
  });
});
