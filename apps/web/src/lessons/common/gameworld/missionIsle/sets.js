/**
 * THE SETS of « جزيرة المهمّات » (design UNIT9_L4 §5.0 K3′): a mission that is BUILT (`CLAUDE.md`, the owner's rule of
 * 2026-11-29) names its set in its data — `sit.set = { id, law }` — and the isle builds it on the near bank when the
 * mission opens, removes it when it closes. A set is a world piece: it draws and moves what the mission's LAW (pure, in
 * the lesson's folder) decides; it names no lesson. A set gives the isle:
 *   step(dt, phase), camera(phase), walkable(x, z), sunVec(), colliders, setMode({ scene, act, ready }), run(spec),
 *   snapshot() / restore(snap), putDown(), toggleRays(), dispose(); optionally `pace` (Zero's walking pace, 1 by
 *   default) and `shadowBox()` (the sun's shadow box around a small set)
 * and publishes its state as `state.sceneSet` (read by the mission runner's scene HUD).
 */
import { CakeSet } from './sets/cake';
import { MinaretSet } from './sets/minaret';

export const SETS = Object.freeze({ minaret: MinaretSet, cake: CakeSet });
