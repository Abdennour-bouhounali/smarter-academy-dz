/**
 * THE PARTS OF A MISSION'S SET on « جزيرة المهمّات » (design UNIT9_L4 §5.0 K5′) that no world had: a shadow DRAWN up a
 * vertical wall or on a roof (what carries mathematics is never the shadow map), the lit ring of a point he can use, a
 * mark that ties a tape, the yellow tape with its reading, the level string with its bubble, the lit table, the clock.
 * Built on the pyramids' parts (`nilePyramids/scenery.js`, imported read-only). They name no lesson.
 */
import * as THREE from 'three';
import { makeLabel } from '../nilePyramids/scenery';

const Z = new THREE.Vector3(0, 0, 1);
/**
 * A bar from a to b (a thin box), oriented by a quaternion — never by `lookAt`, which turns a vertical bar at random (a
 * tape up a stick or a wall is vertical). `set(a, b)`.
 */
export function makeBar(a, b, w, h, mat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 1), mat);
  const A = new THREE.Vector3();
  const B = new THREE.Vector3();
  const set = (p, q) => {
    A.set(p.x, p.y, p.z);
    B.set(q.x, q.y, q.z);
    const L = Math.max(0.01, A.distanceTo(B));
    m.scale.set(1, 1, L);
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(Z, B.clone().sub(A).normalize());
  };
  set(a, b);
  m.castShadow = true;
  m.userData.set = set;
  return m;
}
const makeTape = makeBar;

const SHADOW = { color: 0x2a2014, opacity: 0.46 };
const shadowMat = () =>
  new THREE.MeshBasicMaterial({
    color: SHADOW.color,
    transparent: true,
    opacity: SHADOW.opacity,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });

/**
 * A group of drawn shadows that is re-drawn when the sun moves: `set(polys)` — polygons of [a, b] points laid by `place`
 * ('ground' (x, z) at height `at`; 'wallX' (z, y) on the vertical plane x = `at`, facing `face` ±1 along x).
 */
export function makeDrawnShadows(kind, at = 0, face = -1) {
  const g = new THREE.Group();
  const mat = shadowMat();
  g.renderOrder = 3;
  g.userData.set = (polys) => {
    for (const c of [...g.children]) {
      c.geometry.dispose();
      g.remove(c);
    }
    for (const poly of polys) {
      if (poly.length < 3) continue;
      const geo = new THREE.BufferGeometry();
      const pts = [];
      for (let i = 1; i < poly.length - 1; i += 1)
        for (const q of [poly[0], poly[i], poly[i + 1]]) {
          if (kind === 'ground') pts.push(q[0], at + 0.03, q[1]);
          else pts.push(at + face * 0.02, q[1], q[0]);
        }
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      const m = new THREE.Mesh(geo, mat);
      m.renderOrder = 3;
      g.add(m);
    }
  };
  return g;
}

/** The lit ring on the ground of a point he can use (`play.md` §1: a glow and a ring), and its soft column of light. */
export function makeLitRing(color = 0x37e0ff, r = 0.75) {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(r, 0.07, 8, 36),
    new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: true, opacity: 0.95 }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.06;
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(r, 32),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.18, depthWrite: false, toneMapped: false }),
  );
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.05;
  g.add(ring, disc);
  g.userData.animate = (t) => {
    ring.scale.setScalar(1 + Math.sin(t * 3) * 0.06);
  };
  return g;
}

/** A mark that ties a tape: a small glowing ring standing at `at`, facing `normal` (a mark on a wall, on a stick). */
export function makeMark(color = 0xffd34d) {
  const m = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.04, 8, 24),
    new THREE.MeshBasicMaterial({ color, toneMapped: false, depthTest: false, transparent: true }),
  );
  m.renderOrder = 60;
  return m;
}

const TAPE_MAT = new THREE.MeshStandardMaterial({
  color: 0xffd02e,
  roughness: 0.45,
  emissive: 0x6b4d00,
  emissiveIntensity: 0.3,
});
const TAPE_LAID = new THREE.MeshStandardMaterial({ color: 0xf1c232, roughness: 0.6 });

/** THE TAPE in Zero's hand: yellow, from its start to its end, its reading over the end (≥ 18 px). `set(a, b, text)`. */
export function makeTapeMeasure() {
  const g = new THREE.Group();
  const tape = makeTape({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }, 0.09, 0.025, TAPE_MAT);
  const end = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 12, 8),
    new THREE.MeshStandardMaterial({ color: 0xffc94d, emissive: 0xffb21e, emissiveIntensity: 1.4 }),
  );
  const label = makeLabel('0 m', { bg: 'rgba(120,72,12,0.94)', px: 24, width: 300 });
  g.add(tape, end, label);
  g.visible = false;
  g.userData.set = (a, b, text) => {
    tape.userData.set(a, b);
    end.position.set(b.x, b.y, b.z);
    label.position.set(b.x, b.y + 0.9, b.z);
    label.userData.set(text);
  };
  g.userData.label = label;
  return g;
}
/** A tape TIED and left on the thing it measured (thin, no label). */
export const makeLaidTape = (a, b) => makeTape(a, b, 0.07, 0.02, TAPE_LAID);

/** The level string from `a` to `b`, white, its bubble level drawn at its middle. `set(a, b)`. */
export function makeLevelString() {
  const g = new THREE.Group();
  const str = makeTape(
    { x: 0, y: 0, z: 0 },
    { x: 0, y: 0, z: 1 },
    0.035,
    0.035,
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
  );
  const level = new THREE.Group();
  const tube = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.09, 0.09),
    new THREE.MeshStandardMaterial({ color: 0x2f9e44, roughness: 0.4 }),
  );
  const bubble = new THREE.Mesh(
    new THREE.SphereGeometry(0.035, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xd3f9d8, toneMapped: false }),
  );
  bubble.position.y = 0.05;
  level.add(tube, bubble);
  g.add(str, level);
  g.visible = false;
  g.userData.set = (a, b) => {
    str.userData.set(a, b);
    level.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.06, (a.z + b.z) / 2);
    level.rotation.y = Math.atan2(-(b.z - a.z), b.x - a.x);
  };
  return g;
}

/** A table of the yard (her table): a wooden top on four legs; its top glows while it calls him. */
export function makeYardTable() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x9a6a3c, roughness: 0.8 });
  const top = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.08, 0.9),
    new THREE.MeshStandardMaterial({ color: 0xc89b62, roughness: 0.7, emissive: 0xffb21e, emissiveIntensity: 0 }),
  );
  top.position.y = 0.78;
  top.castShadow = true;
  g.add(top);
  for (const [x, z] of [
    [-0.7, -0.36],
    [0.7, -0.36],
    [-0.7, 0.36],
    [0.7, 0.36],
  ]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.76, 0.07), wood);
    leg.position.set(x, 0.38, z);
    leg.castShadow = true;
    g.add(leg);
  }
  // her sheet and her pencil on it
  const sheet = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.01, 0.3),
    new THREE.MeshStandardMaterial({ color: 0xffffff }),
  );
  sheet.position.set(0.2, 0.83, 0);
  sheet.rotation.y = 0.2;
  g.add(sheet);
  g.userData.glow = (on) => {
    top.material.emissiveIntensity = on ? 0.55 : 0;
  };
  return g;
}

/** The mosque's clock: a round face with its two hands, and the hour written under it. `set(hour, t)` (t: 0–1 between hours). */
export function makeClock() {
  const g = new THREE.Group();
  const face = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.62, 0.08, 32),
    new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.5, emissive: 0xfff3c4, emissiveIntensity: 0.25 }),
  );
  face.rotation.z = Math.PI / 2;
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.64, 0.06, 8, 32),
    new THREE.MeshStandardMaterial({ color: 0x0b7285, roughness: 0.4 }),
  );
  rim.rotation.y = Math.PI / 2;
  const ink = new THREE.MeshBasicMaterial({ color: 0x1c2540 });
  const hands = [0.42, 0.3].map((L, k) => {
    const pivot = new THREE.Group();
    pivot.position.x = 0.06;
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.02, L, k ? 0.07 : 0.045), ink);
    h.position.y = L / 2;
    pivot.add(h);
    g.add(pivot);
    return pivot;
  });
  for (let k = 0; k < 12; k += 1) {
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.09, 0.03), ink);
    const a = (k / 12) * Math.PI * 2;
    tick.position.set(0.05, Math.cos(a) * 0.52, -Math.sin(a) * 0.52);
    tick.rotation.x = a;
    g.add(tick);
  }
  const label = makeLabel('10:00', { bg: 'rgba(11,114,133,0.94)', px: 22, width: 280 });
  label.position.set(0.2, 1.15, 0);
  g.add(face, rim, label);
  g.userData.label = label;
  g.userData.set = (minutes) => {
    const hrs = minutes / 60;
    hands[0].rotation.x = -((minutes % 60) / 60) * Math.PI * 2;
    hands[1].rotation.x = -((hrs % 12) / 12) * Math.PI * 2;
    const h = Math.floor(hrs);
    const mm = Math.floor(minutes % 60);
    label.userData.set(`${h}:${String(mm).padStart(2, '0')}`);
  };
  return g;
}

/** A small plaque with a short text (a door's plaque): a canvas on a board. */
export function makePlaque(text, { w = 0.7, h = 0.36 } = {}) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = Math.round((512 * h) / w);
  const x = c.getContext('2d');
  x.fillStyle = '#0b5a3c';
  x.fillRect(0, 0, c.width, c.height);
  x.strokeStyle = '#f2d16b';
  x.lineWidth = 14;
  x.strokeRect(10, 10, c.width - 20, c.height - 20);
  x.fillStyle = '#fff8e1';
  x.font = '700 120px "Noto Naskh Arabic", "Segoe UI", Tahoma, sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.direction = 'rtl';
  x.fillText(text, c.width / 2, c.height / 2 + 8);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
}
