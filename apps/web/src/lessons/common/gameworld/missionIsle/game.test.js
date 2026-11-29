// « جزيرة المهمّات » without its depot (B5, B11): a mission of figures (`scene: { kind: 'figure' }`) and a lesson whose
// backdrop is the Nile never reach the depot — nothing throws, nothing is crated, the world is never asked to act. The
// world's methods are called on a stand-in of the game (no WebGL in a unit test): what is tested is what each method
// reads, not the 3D it draws.
import { describe, it, expect, vi } from 'vitest';
import * as THREE from 'three';
import { MissionIsleGame } from './Game';

const G = MissionIsleGame.prototype;
const depot = () => ({
  clearSim: vi.fn(),
  clearPlot: vi.fn(),
  setPlot: vi.fn(),
  setStock: vi.fn(),
  stockLabel: vi.fn(),
  runRing: vi.fn(() => 'ring'),
  runLots: vi.fn(),
  runPairing: vi.fn(),
  robotSpot: new THREE.Vector3(1, 0, 2),
  camPos: new THREE.Vector3(0, 10, 10),
  camLook: new THREE.Vector3(),
});
const stand = (more) => ({
  audio: { unlock: vi.fn(), startMusic: vi.fn() },
  input: { clear: vi.fn() },
  set(patch) {
    this.state = { ...this.state, ...patch };
  },
  state: {},
  lesson: { missions: [], text: {} },
  ...more,
});

describe('a mission of figures (B5)', () => {
  const sit = { id: 'm', scene: { kind: 'figure' } };
  it('opens with no crates and no plot: the depot is only cleared', () => {
    const g = stand({ depot: depot() });
    G.startMission.call(g, sit);
    expect(g.state.mission).toBe(sit);
    expect(g.depot.setStock).not.toHaveBeenCalled();
    expect(g.depot.setPlot).not.toHaveBeenCalled();
    expect(g.depot.clearPlot).toHaveBeenCalled();
  });
  it('the world never acts for it, even if asked', async () => {
    const g = stand({ depot: depot(), state: { mission: sit } });
    expect(await G.missionRun.call(g, { ring: { d: 6 } })).toBeNull();
    expect(await G.missionRun.call(g, undefined)).toBeNull();
    expect(g.depot.runRing).not.toHaveBeenCalled();
    G.missionStock.call(g, 1, 2);
    expect(g.depot.stockLabel).not.toHaveBeenCalled();
  });
  it('a ring mission still reaches the depot (the model lesson)', async () => {
    const g = stand({ depot: depot(), state: { mission: { id: 'r', scene: { kind: 'ring' } } } });
    expect(await G.missionRun.call(g, { ring: { d: 6 } })).toBe('ring');
  });
});

describe('the Nile backdrop: no depot (B11)', () => {
  const nile = {
    robotSpot: new THREE.Vector3(-340, 0, 280),
    camPos: new THREE.Vector3(),
    camLook: new THREE.Vector3(),
  };
  it('a mission opens, plays and is left with no depot built', async () => {
    const g = stand({ depot: undefined, nile, lesson: { missions: [], text: {}, backdrop: 'nile' } });
    for (const sit of [{ id: 'f', scene: { kind: 'figure' } }, { id: 'old' }]) {
      expect(() => G.startMission.call(g, sit)).not.toThrow();
      expect(await G.missionRun.call(g, { lots: [] })).toBeNull();
      expect(() => G.missionStock.call(g, 1, 2)).not.toThrow();
      expect(() => G.leaveMission.call(g)).not.toThrow();
      expect(g.state.phase).toBe('home');
    }
  });
  it('the robot and the camera take the bank’s spot', () => {
    const spot = Object.getOwnPropertyDescriptor(G, 'spot').get;
    expect(spot.call({ nile })).toBe(nile);
    const d = depot();
    expect(spot.call({ depot: d, nile })).toBe(d);
    expect(G.spawnPoint.call({ spot: nile }).toArray()).toEqual([-340, 0, 280]);
  });
  it('its fog lets the far bank be seen; the isle keeps its own', () => {
    const [near, far] = G.fogRange.call({ lesson: { backdrop: 'nile' } });
    expect(near).toBeGreaterThanOrEqual(600);
    expect(far).toBeGreaterThanOrEqual(5000);
    expect(G.fogRange.call({ lesson: {} })).toEqual([70, 300]);
    expect(G.skyTarget.call({ lesson: {} })).not.toEqual(G.skyTarget.call({ lesson: { backdrop: 'nile' } }));
  });
});
