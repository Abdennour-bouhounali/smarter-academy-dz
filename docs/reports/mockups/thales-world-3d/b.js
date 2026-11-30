/**
 * Proposition B « بيت الضوء » — the house of light. Night.
 * The rail runs along x. The flame F is at x = 0 and at the height of the stencil's bottom edge (y0 = 0.35: the stencil
 * stands on a foot, the door is painted on a plinth of the same height — so « flame at floor level » stays exact).
 * Stencil: 1 m wide (z from −0.5 to 0.5), 2 m high, at x = s. Wall at x = 9.
 * Its shadow on the wall is the stencil × k with k = 9 / s (central projection from F), computed below, not by the GPU.
 * Painted door: 3 m wide, 6 m high ⇒ fits exactly when s = 3.
 */
import { THREE, std, glow, box, bar, label, at, robot, makeScene, BLUE, AMBER, GREEN, VIOLET, NAVY } from './common';

const Y0 = 0.35;
const WALL = 9;
const SW = 1;
const SH = 2;
const DOOR_W = 3;
const DOOR_H = 6;

function room(w) {
  // floor, the wall with its plinth, the painted door
  w.add(box(16, 0.4, 16, std(0x3b4a66), 3.5, -0.2, 0));
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 11, 14),
    new THREE.MeshStandardMaterial({ color: 0xe9e2d0, roughness: 0.95 }),
  );
  wall.position.set(WALL + 0.25, 5.5, 0);
  wall.receiveShadow = true;
  w.add(wall);
  w.add(box(0.06, Y0, 14, std(0x8a7a62), WALL - 0.03, Y0 / 2, 0));
}

function door(w, open) {
  const col = open ? GREEN : BLUE;
  const m = glow(col, open ? 1.2 : 0.5);
  const x = WALL - 0.06;
  const z0 = -DOOR_W / 2;
  const z1 = DOOR_W / 2;
  const y1 = Y0 + DOOR_H;
  [
    [
      [x, Y0, z0],
      [x, y1, z0],
    ],
    [
      [x, y1, z0],
      [x, y1, z1],
    ],
    [
      [x, y1, z1],
      [x, Y0, z1],
    ],
    [
      [x, Y0, z1],
      [x, Y0, z0],
    ],
  ].forEach(([p, q]) => w.add(bar(p, q, 0.07, m)));
  if (open) {
    // the door has swung open on its hinge (z = z1): green light from beyond
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.08, DOOR_H, DOOR_W), std(0x91a7ff));
    leaf.geometry.translate(0, 0, -DOOR_W / 2);
    leaf.position.set(x - 0.05, Y0 + DOOR_H / 2, z1);
    leaf.rotation.y = -1.1;
    w.add(leaf);
    const gl = new THREE.PointLight(0x5cf0b0, 30, 12, 2);
    gl.position.set(x - 0.8, Y0 + 3, 0);
    w.add(gl);
  }
}

/** the rail graduated in metres from the flame (0) to the wall (9) */
function rail(w) {
  w.add(box(WALL + 0.2, 0.06, 0.24, std(0x94a3b8), WALL / 2, 0.03, 0));
  for (let i = 0; i <= WALL; i++) {
    w.add(box(0.06, 0.04, 0.7, std(0xffffff), i, 0.06, 0));
    w.add(at(label(String(i), 0.42, NAVY), i, 0.35, 0.95));
  }
}

/** the lantern: the flame F at (0, Y0, 0), and its light (no GPU shadow: the shadow on the wall is drawn exactly) */
function lantern(w) {
  w.add(box(0.5, Y0 - 0.12, 0.5, std(0x475569), 0, (Y0 - 0.12) / 2, 0));
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), glow(0xffd166, 3));
  flame.scale.y = 1.4;
  flame.position.set(0, Y0, 0);
  w.add(flame);
  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 16, 12),
    new THREE.MeshBasicMaterial({
      color: 0xffc94d,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  halo.position.set(0, Y0, 0);
  w.add(halo);
  const pl = new THREE.PointLight(0xffd79a, 260, 0, 2);
  pl.position.set(0, Y0 + 0.05, 0);
  w.add(pl);
}

/** the stencil at x = s, its exact shadow on the wall, and the four rays through its corners */
function stencil(w, s, tone) {
  const k = WALL / s;
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.06, SH, SW), std(0x2b44b0));
  board.position.set(s, Y0 + SH / 2, 0);
  w.add(board);
  w.add(box(0.5, Y0, 0.3, std(0x1c2540), s, Y0 / 2, 0)); // its foot on the rail
  // the shadow: z ∈ [−k/2, k/2], y ∈ [Y0, Y0 + 2k]
  const sh = new THREE.Mesh(
    new THREE.PlaneGeometry(SW * k, SH * k),
    new THREE.MeshBasicMaterial({ color: 0x141c33, transparent: true, opacity: 0.93 }),
  );
  sh.rotation.y = -Math.PI / 2;
  sh.position.set(WALL - 0.02, Y0 + (SH * k) / 2, 0);
  w.add(sh);
  // the light on the wall around it: a warm patch bounded by nothing (the lantern lights the whole wall)
  const rayMat = glow(AMBER, 1.1, { transparent: true, opacity: 0.85 });
  [
    [Y0, -SW / 2],
    [Y0, SW / 2],
    [Y0 + SH, -SW / 2],
    [Y0 + SH, SW / 2],
  ].forEach(([y, z]) => {
    w.add(bar([0, Y0, 0], [WALL - 0.03, Y0 + (y - Y0) * k, z * k], 0.025, rayMat));
  });
  // the cone of light grazing the stencil, faint
  const pos = [];
  const F = [0, Y0, 0];
  const c = [
    [WALL - 0.03, Y0, (-SW / 2) * k],
    [WALL - 0.03, Y0, (SW / 2) * k],
    [WALL - 0.03, Y0 + SH * k, (SW / 2) * k],
    [WALL - 0.03, Y0 + SH * k, (-SW / 2) * k],
  ];
  for (let i = 0; i < 4; i++) pos.push(...F, ...c[i], ...c[(i + 1) % 4]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  w.add(
    new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({
        color: 0xffd166,
        transparent: true,
        opacity: 0.1,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    ),
  );
  if (tone) {
    const t = label(`${String(SH * k).replace('.', ',')} م`, 1.0, tone);
    t.position.set(WALL - 0.4, Y0 + SH * k + 0.6, -SW * k * 0.5 - 0.9);
    w.add(t);
  }
  return k;
}

function base() {
  const { scene } = makeScene({ night: true });
  const w = new THREE.Group();
  scene.add(w);
  room(w);
  rail(w);
  lantern(w);
  return { scene, w };
}

/** the robot stands beside the stencil, far enough that its own shadow falls beyond the wall's edge */
const robotAt = (s) => robot(s - 0.2, 0, 7.2 * (s / WALL) + 1.6, [0, -1]);

/** ① arriving: lantern at 0, stencil at 6 (its shadow is too small), the painted door waiting. */
export function b1() {
  const { scene, w } = base();
  door(w, false);
  stencil(w, 6);
  w.add(robotAt(6));
  w.add(at(label('F', 0.6, '#F59E0B', NAVY), 0, Y0 + 1, 0));
  w.add(at(label('3 م', 0.6), WALL - 0.4, Y0 + DOOR_H + 0.7, 0));
  w.add(at(label('6 م', 0.6), WALL - 0.4, Y0 + DOOR_H / 2, DOOR_W / 2 + 0.9));
  return { scene, view: { target: [5, 2.6, 0], dist: 20, az: -1.05, el: 0.32 } };
}

/** ② the hand: he slides the stencil to 3 m; the distances 3 and 9 are read on the rail */
export function b2() {
  const { scene, w } = base();
  door(w, false);
  stencil(w, 3);
  w.add(robotAt(3));
  // his hand on the stencil: a low push-bar from the robot to the stencil's foot (below the flame: no shadow on the wall)
  w.add(bar([2.85, 0.22, 7.2 / 3 + 1.6 - 0.45], [3, 0.22, 0.15], 0.05, std(0xf3f6fb)));
  w.add(at(label('3 م', 0.55, '#F59E0B', NAVY), 1.5, 0.75, -0.9));
  w.add(at(label('9 م', 0.55, '#F59E0B', NAVY), 6, 0.75, -0.9));
  return { scene, view: { target: [3.5, 2.2, 0], dist: 13.5, az: -1.9, el: 0.28 } };
}

/** ③ the verdict: s = 2 (k = 4.5: the shadow is 9 m, it spills), s = 3 (fits: the door opens), s = 4.5 (k = 2: margin) */
function b3(s) {
  const { scene, w } = base();
  const fits = s === 3;
  door(w, fits);
  stencil(w, s, fits ? '#12A36B' : '#7C3AED');
  w.add(robotAt(s));
  w.add(at(label(`${String(s).replace('.', ',')} م`, 0.8, '#F59E0B', NAVY), s, 3.1, 0));
  return { scene, view: { target: [5.6, 4.9, 0], dist: 17, az: -1.12, el: 0.2 } };
}
export const b3spill = () => b3(2);
export const b3fit = () => b3(3);
export const b3small = () => b3(4.5);
