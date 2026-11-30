/**
 * Proposition A « جسر العوارض » — the bridge of beams.
 * Triangle from the numbers of the brief: AB = 20, AC = 24, BC = 16; A (the post) at the origin on the near bank,
 * the far bank's edge is the line z = −H through B and C (parallel to the x axis: « the bank's direction »).
 *   B = (xB, −H), C = (xB + 16, −H) with xB² + H² = 400 and (xB + 16)² + H² = 576 ⇒ xB = −2.5, H = √393.75 ≈ 19.843.
 * A beam at AM = m lies on z = −H·m/20 between M = (m/20)·B and N = (m/20)·C: its length is 16·m/20 (exact by construction).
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
  makeTree,
  seeded,
  makeScene,
  BLUE,
  BLUE_SOFT,
  AMBER,
  GREEN,
  VIOLET,
  NAVY,
} from './common';

const AB = 20;
const AC = 24;
const BC = 16;
const xB = (AB * AB - AC * AC + BC * BC) / (2 * BC); // −2.5
const H = Math.sqrt(AB * AB - xB * xB);
const B = [xB, -H];
const C = [xB + BC, -H];
const RAIL_W = 0.34;
const RAIL_H = 0.5;
const NEAR_EDGE = -3; // the near bank ends at z = −3; the water runs from −3 to −H
const WATER_Y = -1.1;

/** point at distance d from A along the rail toward P (P = B or C, of length len) */
const along = (P, len, d) => [(P[0] * d) / len, (P[1] * d) / len];
const M = (m) => along(B, AB, m);
const N = (m) => along(C, AC, (m * AC) / AB);
const beamZ = (m) => (-H * m) / AB;
const beamLen = (m) => (BC * m) / AB;

function ground(w) {
  const rand = seeded(11);
  const sand = std(0xe8cf98);
  const grass = std(0x8cc65a);
  // near bank
  w.add(box(70, 3, 18, sand, 6, -1.5, NEAR_EDGE + 9));
  w.add(box(70, 0.1, 15, grass, 6, 0.0, NEAR_EDGE + 10.5));
  // far bank
  w.add(box(70, 3, 30, sand, 6, -1.5, -H - 15));
  w.add(box(70, 0.1, 26, grass, 6, 0.0, -H - 17));
  // river bed and water
  w.add(box(70, 0.4, H + NEAR_EDGE + 0.2, std(0xb99a62), 6, -3, (-H + NEAR_EDGE) / 2));
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(70, H + NEAR_EDGE),
    new THREE.MeshStandardMaterial({
      color: 0x3fb6b0,
      roughness: 0.25,
      metalness: 0.1,
      transparent: true,
      opacity: 0.88,
    }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(6, WATER_Y, (-H + NEAR_EDGE) / 2);
  water.receiveShadow = true;
  w.add(water);
  // the far bank's stone edge, and [BC] marked on it in blue
  w.add(box(70, 0.35, 0.5, std(0xcbb68a), 6, 0.12, -H - 0.25));
  w.add(box(BC, 0.12, 0.56, glow(BLUE, 0.35), (B[0] + C[0]) / 2, 0.35, -H - 0.25));
  // trees and palms
  for (let i = 0; i < 9; i++) {
    const p = palm(rand, 5 + rand() * 3);
    p.position.set(-22 + i * 6 + rand() * 2, 0, -H - 6 - rand() * 10);
    w.add(p);
  }
  [
    [-14, 6],
    [20, 7],
    [26, 2],
    [-18, 0],
  ].forEach(([x, z]) => {
    const t = makeTree('meadow', rand, 1.4);
    t.position.set(x, 0, z);
    w.add(t);
  });
}

/** the two rails from the post, graduated in metres; piers under them; the post A */
function rails(w, { numbers = true, ls = 1 } = {}) {
  const railMat = std(BLUE, { flatShading: false, roughness: 0.5 });
  const tick = std(0xffffff);
  [
    [B, AB],
    [C, AC],
  ].forEach(([P, len]) => {
    const ang = Math.atan2(P[0], P[1]); // the rail's direction in the ground plane
    const g = new THREE.Mesh(new THREE.BoxGeometry(RAIL_W, RAIL_H, len + 0.6), railMat);
    g.position.set(P[0] / 2, RAIL_H / 2, P[1] / 2);
    g.rotation.y = ang;
    g.castShadow = true;
    g.receiveShadow = true;
    w.add(g);
    for (let d = 1; d <= len; d++) {
      const [x, z] = along(P, len, d);
      const big = d % (len === AB ? 5 : 6) === 0;
      const t = new THREE.Mesh(new THREE.BoxGeometry(RAIL_W + (big ? 0.24 : 0.04), 0.03, big ? 0.14 : 0.07), tick);
      t.position.set(x, RAIL_H + 0.015, z);
      t.rotation.y = ang;
      w.add(t);
      if (numbers && big) {
        const side = len === AB ? -1 : 1;
        w.add(at(label(String(d), 0.62 * ls, NAVY), x + side * 0.9 * ls, RAIL_H + 0.5 * ls, z));
      }
    }
    // piers every 4 m over the water
    for (let d = 4; d < len; d += 4) {
      const [x, z] = along(P, len, d);
      if (z > NEAR_EDGE) continue;
      w.add(bar([x, -3, z], [x, 0.02, z], 0.16, std(0x8b98b8)));
    }
  });
  w.add(bar([0, -0.4, 0], [0, 2.4, 0], 0.34, std(0x2b44b0, { flatShading: false })));
  w.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 10), std(0x2b44b0)), 0, 2.45, 0));
  w.add(at(label('A', 0.8 * ls), 0, 3.4, 0));
  w.add(at(label('B', 0.8 * ls), B[0] - 0.7 * ls, 1.6 * ls, B[1] - 0.6));
  w.add(at(label('C', 0.8 * ls), C[0] + 0.7 * ls, 1.6 * ls, C[1] - 0.6));
}

/** A beam on the bridge at AM = m. kind: laid | ok | short | long | ghost */
function beam(w, m, kind = 'laid', len = beamLen(m)) {
  const z = beamZ(m);
  const xm = M(m)[0];
  const xn = N(m)[0];
  const cx = (xm + xn) / 2;
  const mats = {
    laid: std(BLUE_SOFT),
    ok: glow(GREEN, 0.45),
    short: std(VIOLET),
    long: std(VIOLET),
  };
  if (kind === 'ghost') {
    const g = new THREE.Mesh(
      new THREE.BoxGeometry(xn - xm, 0.2, 0.7),
      new THREE.MeshBasicMaterial({ color: AMBER, transparent: true, opacity: 0.35, depthWrite: false }),
    );
    g.position.set(cx, RAIL_H - 0.1, z);
    w.add(g);
    w.add(dashed([xm, RAIL_H + 0.05, z], [xn, RAIL_H + 0.05, z], 0.06, glow(AMBER, 1.2), 0.45, 0.3));
    [xm, xn].forEach((x) =>
      w.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), glow(AMBER, 1.6)), x, RAIL_H + 0.2, z)),
    );
    return;
  }
  const b = new THREE.Mesh(new THREE.BoxGeometry(len, 0.22, 0.7), mats[kind]);
  b.castShadow = true;
  b.receiveShadow = true;
  if (kind === 'laid' || kind === 'ok') b.position.set(cx, RAIL_H - 0.11, z);
  if (kind === 'long') b.position.set(cx, RAIL_H + 0.11, z); // it cannot go down between the rails: it rests on them
  if (kind === 'short') {
    // it fell between the rails and floats downstream, half sunk
    b.position.set(cx + 5.2, WATER_Y + 0.07, z - 0.4);
    b.rotation.set(0.15, 0.5, 0.12);
    for (let i = 1; i <= 3; i++) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.35 * i + 0.2, 0.35 * i + 0.3, 28),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.55 - i * 0.12,
          side: THREE.DoubleSide,
        }),
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(cx, WATER_Y + 0.02, z);
      w.add(ring);
    }
  }
  w.add(b);
}

function workshop(w) {
  const x = -7.5;
  const z = 1.2;
  w.add(box(4.4, 2.6, 3.4, std(0xe9dcc4), x, 1.3, z));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.4, 4), std(0xc0703a));
  roof.position.set(x, 3.3, z);
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  w.add(roof);
  w.add(box(1.1, 1.8, 0.1, std(0x6b4a2b), x + 0.6, 0.9, z - 1.75));
  // beams waiting at the workshop
  for (let i = 0; i < 4; i++)
    w.add(box(3 + i * 0.6, 0.2, 0.5, std(BLUE_SOFT), x + 3.6, 0.12 + i * 0.22, z + 0.6 - i * 0.05));
}

function lightColumn(w) {
  const col = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.4, 34, 20, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffe08a,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  col.position.set((B[0] + C[0]) / 2, 17, -H - 4);
  w.add(col);
  w.add(
    at(
      new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.1, 20), glow(0xffe08a, 1.2)),
      (B[0] + C[0]) / 2,
      0.08,
      -H - 4,
    ),
  );
}

function base(opts = {}) {
  const { scene } = makeScene({ sun: [18, 30, 14], shadowBox: 34 });
  const w = new THREE.Group();
  scene.add(w);
  ground(w);
  rails(w, opts);
  return { scene, w };
}

/** ① arriving: beams at 5 and 10 laid, the place at 15 lit, the column of light beyond. */
export function a1() {
  const { scene, w } = base({ ls: 1.5 });
  workshop(w);
  lightColumn(w);
  beam(w, 5);
  beam(w, 10);
  beam(w, 15, 'ghost');
  w.add(at(label('4 م', 1.1, '#3B5BDB'), (M(5)[0] + N(5)[0]) / 2, 1.5, beamZ(5)));
  w.add(at(label('8 م', 1.1, '#3B5BDB'), (M(10)[0] + N(10)[0]) / 2, 1.5, beamZ(10)));
  w.add(at(label('؟', 1.4, '#F59E0B', NAVY), (M(15)[0] + N(15)[0]) / 2, 1.9, beamZ(15)));
  w.add(robot(1.6, 0, 1.6, [0, -1]));
  return { scene, view: { target: [3.5, 0, -8.5], dist: 27, az: -0.12, el: 0.6 } };
}

/** ② the hand: the carriage on [AB] at M (AM = 15), its arm in the bank's direction lights N (AN = 18). */
export function a2() {
  const { scene, w } = base();
  beam(w, 5);
  beam(w, 10);
  const m = 15;
  const [mx, mz] = M(m);
  const [nx, nz] = N(m);
  const ang = Math.atan2(B[0], B[1]);
  const cart = new THREE.Group();
  cart.add(box(1.0, 0.5, 1.4, std(0xf3f6fb), 0, RAIL_H + 0.35, 0));
  [-0.5, 0.5].forEach((dz) =>
    cart.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 12), std(0x1c2540)), 0.45, RAIL_H + 0.15, dz)),
  );
  cart.children.slice(1).forEach((o) => (o.rotation.z = Math.PI / 2));
  cart.position.set(mx, 0, mz);
  cart.rotation.y = ang;
  w.add(cart);
  // the arm: a mast on the carriage and a horizontal arm parallel to the bank, to N
  const armY = 1.75;
  w.add(bar([mx, RAIL_H + 0.6, mz], [mx, armY, mz], 0.08, std(0x1c2540)));
  w.add(bar([mx, armY, mz], [nx, armY, nz], 0.09, glow(AMBER, 0.9)));
  w.add(bar([nx, armY, nz], [nx, RAIL_H + 0.1, nz], 0.04, glow(AMBER, 1.4)));
  w.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), glow(AMBER, 2)), nx, RAIL_H + 0.15, nz));
  const spot = new THREE.Mesh(new THREE.CircleGeometry(0.6, 20), glow(AMBER, 1.5, { transparent: true, opacity: 0.6 }));
  spot.rotation.x = -Math.PI / 2;
  spot.position.set(nx, RAIL_H + 0.02, nz);
  w.add(spot);
  w.add(at(label('M', 0.75), mx - 1.1, 2.4, mz));
  w.add(at(label('N', 0.75, '#F59E0B', NAVY), nx + 0.9, 2.4, nz));
  w.add(at(label('AM = 15', 0.6, NAVY), mx - 2.6, 1.2, mz + 2));
  w.add(at(label('AN = 18', 0.6, NAVY), nx + 2.4, 1.2, nz + 2.6));
  // the robot pushes the carriage, standing on the rail just behind it
  const [rx, rz] = M(13.4);
  w.add(robot(rx, RAIL_H - 0.3, rz, [B[0], B[1]]));
  return { scene, view: { target: [4, 0.8, -12.5], dist: 17, az: -0.35, el: 0.55 } };
}

/** ③ the verdict at AM = 5 (the right beam is 4 m): ok | short (1 m) | long (16·5/15 ≈ 5.33 m) */
function a3(kind) {
  const { scene, w } = base({ ls: 0.75 });
  const m = 5;
  const z = beamZ(m);
  const cx = (M(m)[0] + N(m)[0]) / 2;
  if (kind === 'ok') {
    beam(w, m, 'ok');
    w.add(at(label('4 م', 0.6, '#12A36B'), cx - 1.2, 0.9, z + 0.9));
    w.add(robot(cx, RAIL_H, z, [1, 0], { cheer: false }));
  }
  if (kind === 'short') {
    beam(w, m, 'ghost');
    beam(w, m, 'short', 1);
    w.add(at(label('1 م', 0.6, '#7C3AED'), cx + 5.2, 0.4, z - 0.4));
  }
  if (kind === 'long') {
    beam(w, m, 'long', (BC * 5) / 15);
    w.add(at(label('5,33 م', 0.6, '#7C3AED'), cx, 1.4, z + 0.2));
  }
  w.add(at(label('M', 0.55), M(m)[0] + 0.3, 1.0, z + 1.1));
  w.add(at(label('N', 0.55), N(m)[0] - 0.3, 1.0, z + 1.1));
  return { scene, view: { target: [2.6, 0, -5.4], dist: 11.5, az: 0.5, el: 0.72 } };
}
export const a3ok = () => a3('ok');
export const a3short = () => a3('short');
export const a3long = () => a3('long');
