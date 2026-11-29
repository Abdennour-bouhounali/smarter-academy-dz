/**
 * THE PLATFORM'S CHILD IN 3D — the counterpart of `manipulations/primitives/KidFigure.jsx` (design UNIT9_L4 §2.4; the
 * owner's people rule, `CLAUDE.md`): ONE shared module, built in code, low-poly like Zero. A girl ALWAYS in Islamic
 * dress — a hijab that covers the head, the ears and the neck and is draped over the shoulders, a long tunic to the
 * ankles, sleeves to the wrists, shoes; a boy in a hoodie and trousers. The colours are `KidFigure`'s own palette
 * (`primitives/kidFigure.js`: SKINS, HAIRS, OUTFITS, SCARVES — read, never redrawn by hand). No face detail beyond two
 * eyes. 1,45 m tall by default (a girl of 4AM); the crown is at `height`, the soles on y = 0.
 *
 * `makeKid({ girl, height, skin, scarf, outfit, hair })` → { group, hand, height, pose(name), update(dt, { speed }) }:
 *   hand    an Object3D in her right hand: a thing she holds is added to it (it then follows every pose)
 *   pose    'stand' | 'hold' (the right arm out, holding a thing upright at arm's length) | 'point' | 'nod'
 * It names no lesson and no world; a world adds her name label (its own label maker).
 */
import * as THREE from 'three';
import { HAIRS, OUTFITS, SCARVES, SKINS } from '../../manipulations/primitives/kidFigure.js';

const mat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, flatShading: true });

/** The proportions, in parts of the height (tested: the crown on `height`, the soles on 0). */
export const KID = Object.freeze({
  sole: 0.05,
  shoulder: 0.79,
  neck: 0.82,
  head: 0.885, // the head's centre
  headR: 0.078,
  armL: 0.36,
  wide: 0.135, // half the shoulders
});

export function makeKid({
  girl = true,
  height = 1.45,
  skin = 'wheat',
  scarf = 'lavender',
  outfit = 'teal',
  hair = 'brown',
} = {}) {
  const H = height;
  const S = SKINS[skin] ?? SKINS.wheat;
  const O = OUTFITS[outfit] ?? OUTFITS.teal;
  const SC = SCARVES[scarf] ?? SCARVES.lavender;
  const group = new THREE.Group();
  const rig = new THREE.Group();
  group.add(rig);
  const skinM = mat(S.skin);
  const shoeM = mat(O.shoes);
  const add = (m, parent = rig) => {
    m.castShadow = true;
    parent.add(m);
    return m;
  };

  // the shoes
  for (const s of [-1, 1]) {
    const shoe = add(new THREE.Mesh(new THREE.BoxGeometry(0.09, KID.sole * H, 0.17), shoeM));
    shoe.position.set(s * 0.055, (KID.sole * H) / 2, 0.02);
  }
  if (girl) {
    // the long tunic, from the shoulders to the ankles: a tapered cylinder, wider at the hem
    const tunH = (KID.shoulder - KID.sole) * H;
    const tunic = add(
      new THREE.Mesh(new THREE.CylinderGeometry(KID.wide * H * 0.78, KID.wide * H * 1.28, tunH, 9), mat(O.top)),
    );
    tunic.position.y = KID.sole * H + tunH / 2;
    const hem = add(
      new THREE.Mesh(new THREE.CylinderGeometry(KID.wide * H * 1.3, KID.wide * H * 1.3, 0.025, 9), mat(O.topDark)),
    );
    hem.position.y = KID.sole * H + 0.02;
  } else {
    // trousers and a hoodie
    for (const s of [-1, 1]) {
      const leg = add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.4 * H, 7), mat(O.pants)));
      leg.position.set(s * 0.055, KID.sole * H + 0.2 * H, 0);
    }
    const hoodie = add(
      new THREE.Mesh(new THREE.CylinderGeometry(KID.wide * H * 0.82, KID.wide * H, 0.34 * H, 9), mat(O.top)),
    );
    hoodie.position.y = (KID.shoulder - 0.17) * H;
  }
  // the arms: sleeves to the wrists, the hand bare
  const arms = [-1, 1].map((s) => {
    const pivot = new THREE.Group();
    pivot.position.set(s * KID.wide * H, KID.shoulder * H - 0.02, 0);
    rig.add(pivot);
    const L = KID.armL * H;
    const sleeve = add(new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.046, L * 0.9, 7), mat(O.topDark)), pivot);
    sleeve.position.y = -L * 0.45;
    const hand = add(new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 6), skinM), pivot);
    hand.position.y = -L * 0.96;
    pivot.rotation.z = s * 0.1;
    return { pivot, hand, s };
  });
  const handR = new THREE.Object3D();
  arms[1].hand.add(handR);

  // the head
  const head = new THREE.Group();
  head.position.y = KID.head * H;
  rig.add(head);
  const r = KID.headR * H;
  const face = add(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), skinM), head);
  face.scale.set(0.92, 1, 0.94);
  const eyeM = new THREE.MeshBasicMaterial({ color: 0x2b1b12 });
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(r * 0.12, 8, 6), eyeM);
    e.position.set(s * r * 0.36, r * 0.08, r * 0.86);
    head.add(e);
  }
  if (girl) {
    // THE HIJAB: a cap over the head and the ears, open on the face only, and a drape over the neck and the shoulders
    const capM = mat(SC.main);
    const cap = add(
      new THREE.Mesh(new THREE.SphereGeometry(r * 1.16, 16, 12, Math.PI * 0.8, Math.PI * 1.4, 0, Math.PI * 0.82), capM),
      head,
    );
    cap.position.z = -r * 0.04;
    // the scarf's edge framing the face
    const band = add(new THREE.Mesh(new THREE.TorusGeometry(r * 0.9, r * 0.13, 6, 20), mat(SC.inner)), head);
    band.scale.set(0.95, 1.12, 1);
    band.position.set(0, -r * 0.02, r * 0.6);
    const drapeH = (KID.head - KID.shoulder + 0.05) * H;
    const drape = add(new THREE.Mesh(new THREE.ConeGeometry(KID.wide * H * 1.12, drapeH, 12, 1, true), capM));
    drape.material.side = THREE.DoubleSide;
    drape.position.y = (KID.shoulder - 0.05) * H + drapeH / 2;
    const pin = new THREE.Mesh(
      new THREE.SphereGeometry(0.012, 6, 4),
      new THREE.MeshStandardMaterial({ color: 0xffffff }),
    );
    pin.position.set(r * 0.62, -r * 0.82, r * 0.64);
    head.add(pin);
  } else {
    const hairM = mat(HAIRS[hair] ?? HAIRS.brown);
    const cut = add(
      new THREE.Mesh(new THREE.SphereGeometry(r * 1.06, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), hairM),
      head,
    );
    cut.rotation.x = -0.25;
    const hood = add(new THREE.Mesh(new THREE.TorusGeometry(r * 1.15, r * 0.3, 6, 14), mat(O.topDark)));
    hood.rotation.x = Math.PI / 2;
    hood.position.y = KID.neck * H;
  }

  let pose = 'stand';
  let t = 0;
  const POSES = {
    stand: { r: 0.1, rx: 0, l: 0.1, nod: 0 },
    hold: { r: 0.55, rx: -0.55, l: 0.12, nod: 0 },
    point: { r: 1.2, rx: -1.1, l: 0.1, nod: 0 },
    nod: { r: 0.1, rx: 0, l: 0.1, nod: 1 },
  };
  return {
    group,
    hand: handR,
    height: H,
    head,
    pose(name) {
      if (POSES[name]) pose = name;
    },
    update(dt, { speed = 0 } = {}) {
      t += dt;
      const P = POSES[pose];
      const k = 1 - Math.exp(-10 * dt);
      const [left, right] = arms;
      // right arm: out to the side and forward (holding), the left at rest
      right.pivot.rotation.z += (P.r - right.pivot.rotation.z) * k;
      right.pivot.rotation.x += (P.rx - right.pivot.rotation.x) * k;
      left.pivot.rotation.z += (-P.l - left.pivot.rotation.z) * k;
      const swing = speed > 0.2 ? Math.sin(t * 9) * 0.35 : 0;
      left.pivot.rotation.x += (swing - left.pivot.rotation.x) * k;
      rig.position.y = speed > 0.2 ? Math.abs(Math.sin(t * 9)) * 0.025 : 0;
      head.rotation.x = P.nod ? Math.max(0, Math.sin(t * 6)) * 0.3 : head.rotation.x * (1 - k);
    },
  };
}
