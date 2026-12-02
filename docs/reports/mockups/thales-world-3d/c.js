/**
 * Proposition C « أرض المسّاح » — the land of the surveyor. Day.
 * The near bank's edge is the x axis (z = 0); the far bank's edge is z = −24. Coordinates from the brief:
 *   B = (0, 0) facing the palm T = (0, −24) (TB ⟂ bank) · O = (30, 0) · C = (40, 0) · D = (40, 8) (CD ⟂ bank).
 *   T, O, D are on ONE line: slope 24/30 = 8/10. So TB = CD × BO / OC = 8 × 30 / 10 = 24.
 */
import {
  THREE,
  std,
  glow,
  box,
  bar,
  label,
  at,
  dashed,
  palm,
  robot,
  seeded,
  makeTree,
  makeScene,
  BLUE,
  AMBER,
  GREEN,
  VIOLET,
  NAVY,
} from './common';

const W = 24;
const P = { B: [0, 0], O: [30, 0], C: [40, 0], D: [40, 8], T: [0, -W] };
const WATER_Y = -1.3;
const EYE = 1.15;

function land(w) {
  const rand = seeded(5);
  w.add(box(110, 3, 40, std(0xe2c48a), 15, -1.5, 20));
  w.add(box(110, 3, 40, std(0xe2c48a), 15, -1.5, -W - 20));
  w.add(box(110, 0.6, W, std(0xc9a56a), 15, -2.6, -W / 2));
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(110, W),
    new THREE.MeshStandardMaterial({ color: 0x3fb6b0, roughness: 0.25, transparent: true, opacity: 0.88 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(15, WATER_Y, -W / 2);
  w.add(water);
  // the palm T on the far bank's edge, the grove behind it
  const t = palm(rand, 7);
  t.position.set(P.T[0], 0, P.T[1] - 0.5);
  w.add(t);
  for (let i = 0; i < 16; i++) {
    const p = palm(rand, 5 + rand() * 3);
    p.position.set(-30 + i * 5 + rand() * 2, 0, -W - 4 - rand() * 12);
    w.add(p);
  }
  [
    [-8, 14],
    [55, 12],
    [62, 4],
  ].forEach(([x, z]) => {
    const tr = makeTree('autumn', rand, 1.3);
    tr.position.set(x, 0, z);
    w.add(tr);
  });
}

function stake(w, [x, z], name, ls = 1, tone = '#3B5BDB') {
  w.add(bar([x, -0.2, z], [x, EYE, z], 0.08, std(BLUE)));
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.28, 0.45), std(0xf3f6fb));
  flag.position.set(x, EYE - 0.15, z + 0.24);
  w.add(flag);
  w.add(at(label(name, 0.75 * ls, tone), x, EYE + 0.9 * ls, z));
}

function rightAngle(w, [x, z], sx, sz) {
  const m = std(BLUE);
  w.add(bar([x + sx, 0.04, z], [x + sx, 0.04, z + sz], 0.04, m));
  w.add(bar([x + sx, 0.04, z + sz], [x, 0.04, z + sz], 0.04, m));
}

function survey(w, { sight = true, ropes = true, tb = true, ls = 1 } = {}) {
  ['B', 'O', 'C', 'D'].forEach((k) => stake(w, P[k], k, ls));
  w.add(at(label('T', 0.85 * ls), P.T[0] + 1.4 * ls, 3 + ls, P.T[1] - 0.3));
  if (ropes) {
    const rope = std(0xf3f6fb);
    w.add(bar([0, 0.06, 0.25], [40, 0.06, 0.25], 0.05, rope));
    w.add(bar([40, 0.06, 0], [40, 0.06, 8], 0.05, rope));
    w.add(at(label('30 م', 0.7 * ls, NAVY), 15, 0.7 * ls, 1.6 * ls));
    w.add(at(label('10 م', 0.7 * ls, NAVY), 35, 0.7 * ls, 1.6 * ls));
    w.add(at(label('8 م', 0.7 * ls, NAVY), 40 + 1.6 * ls, 0.7 * ls, 4));
    rightAngle(w, P.B, 0.9, 0.9);
    rightAngle(w, P.C, -0.9, 0.9);
  }
  if (sight) w.add(dashed([40, EYE, 8], [0, EYE, -W + 0.2], 0.07, glow(AMBER, 1.3), 0.9, 0.6));
  // the width TB, unknown
  if (!tb) return;
  w.add(dashed([0, 0.15, 0], [0, 0.15, -W + 0.4], 0.07, glow(BLUE, 0.6), 0.7, 0.5));
  w.add(at(label('؟', 0.9 * ls, '#F59E0B', NAVY), 0, 1.2 * ls, -W / 2));
}

function base() {
  const { scene } = makeScene({ sun: [26, 34, 20], shadowBox: 48 });
  const w = new THREE.Group();
  scene.add(w);
  land(w);
  return { scene, w };
}

/** ① arriving: the wadi, the palm, his stakes and ropes laid, the sight line T–O–D */
export function c1() {
  const { scene, w } = base();
  survey(w, { ls: 2.2 });
  w.add(robot(41.2, 0, 9.4, [-0.78, -0.62]));
  return { scene, view: { target: [21, 0, -8.5], dist: 50, az: 0.05, el: 0.92 } };
}

/** ② the hand: from D he sights along the stake O toward T */
export function c2() {
  const { scene, w } = base();
  survey(w, { ropes: true });
  w.add(robot(40.4, 0, 8.9, [-0.78, -0.62]));
  return { scene, view: { target: [24, 1.2, -4.8], dist: 23, az: 0.96, el: 0.22 } };
}

/** ③ the verdict: a bridge of the length he computed, laid from B toward T (1.8 m beside the line, to pass the palm) */
function c3(L) {
  const { scene, w } = base();
  survey(w, { sight: false, ropes: false, tb: false, ls: 1.6 });
  const ok = Math.abs(L - W) < 1e-9;
  const mat = ok ? glow(GREEN, 0.35) : std(VIOLET);
  const deck = new THREE.Group();
  deck.position.set(-1.8, 0.1, 0);
  const plank = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.4, L), mat);
  plank.position.z = -L / 2;
  plank.castShadow = true;
  deck.add(plank);
  [-0.75, 0.75].forEach((dx) =>
    deck.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, L), std(BLUE)), dx, 0.45, -L / 2)),
  );
  if (L < W) deck.rotation.x = -Math.asin((0.1 - WATER_Y + 0.25) / L); // its end has nothing under it: it dips into the water
  w.add(deck);
  if (L < W) {
    // what is missing: from the bridge's end to the far bank, dashed
    w.add(dashed([-1.8, 0.1, -L], [-1.8, 0.1, -W], 0.09, std(VIOLET), 0.5, 0.35));
    for (let i = 1; i <= 3; i++) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.4 * i + 0.3, 0.4 * i + 0.42, 28),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.6 - i * 0.12,
          side: THREE.DoubleSide,
        }),
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(-1.8, WATER_Y + 0.02, -L + 0.4);
      w.add(ring);
    }
  }
  const tone = ok ? '#12A36B' : '#7C3AED';
  w.add(at(label(`${L} م`, 1.4, tone), -1.8, 3, -L / 2));
  if (ok) w.add(robot(-1.8, 0.2, -W + 1.2, [0, -1]));
  else w.add(robot(-0.5, 0, 1.6, [0, -1]));
  return { scene, view: { target: [-1.8, 2.2, -13], dist: 25, az: -1.52, el: 0.3 } };
}
export const c3short = () => c3(20);
export const c3ok = () => c3(24);
export const c3long = () => c3(28);
