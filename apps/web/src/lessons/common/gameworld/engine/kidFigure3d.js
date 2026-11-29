/**
 * THE PLATFORM'S CHILD IN 3D — the counterpart of `manipulations/primitives/KidFigure.jsx` (design UNIT9_L4 §2.4; the
 * owner's people rule, `CLAUDE.md`): ONE shared module, built in code, low-poly like Zero. A girl ALWAYS in Islamic
 * dress — a hijab that covers the head, the ears and the neck and is draped over the shoulders, a long tunic to the
 * ankles, sleeves to the wrists, shoes; a boy in a hoodie and trousers. The colours are `KidFigure`'s own palette
 * (`primitives/kidFigure.js`: SKINS, HAIRS, OUTFITS, SCARVES — read, never redrawn by hand). No face detail beyond two
 * eyes. 1,45 m tall by default (a girl of 4AM); the crown is at `height`, the soles on y = 0.
 *
 * `makeKid({ girl, height, skin, scarf, outfit, hair })` → { group, hand, height, pose(name), turn(yaw, dt), update(dt, { speed }) }:
 *   hand    an Object3D in her right hand: a thing she holds is added to it (it then follows every pose)
 *   pose    'stand' | 'hold' (the right arm out, holding a thing upright at arm's length) | 'point' | 'nod'
 * It names no lesson and no world; a world adds her name label (its own label maker).
 */
import * as THREE from 'three';
import { HAIRS, OUTFITS, SCARVES, SKINS } from '../../manipulations/primitives/kidFigure.js';

const mat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, flatShading: true });

/** The proportions, in parts of the height (tested: the crown on `height`, the soles on 0). */
const KID = Object.freeze({
  sole: 0.05,
  shoulder: 0.79,
  neck: 0.82,
  head: 0.885, // the head's centre
  headR: 0.078,
  armL: 0.36,
  wide: 0.135, // half the shoulders
  waist: 0.5, // the tunic's sash
  flap: 0.6, // the bottom of the scarf's back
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
    // the long tunic, from the shoulders to the ankles, in two pieces so that she reads as a girl and not as a cone from
    // any side (gate UNIT9_L4, « a purple head on a teal cone from behind »): a bodice to the waist, a skirt that widens to
    // the hem, a sash at the waist; rounded shoulders under the scarf
    const waist = KID.waist * H;
    const bodH = KID.shoulder * H - waist;
    const bodice = add(
      new THREE.Mesh(new THREE.CylinderGeometry(KID.wide * H * 0.86, KID.wide * H * 0.8, bodH, 12), mat(O.top)),
    );
    bodice.scale.z = 0.78;
    bodice.position.y = waist + bodH / 2;
    const skirtH = waist - KID.sole * H;
    const skirt = add(
      new THREE.Mesh(new THREE.CylinderGeometry(KID.wide * H * 0.82, KID.wide * H * 1.22, skirtH, 14), mat(O.top)),
    );
    skirt.scale.z = 0.86;
    skirt.position.y = KID.sole * H + skirtH / 2;
    const sash = add(
      new THREE.Mesh(
        new THREE.CylinderGeometry(KID.wide * H * 0.84, KID.wide * H * 0.84, 0.035 * H, 12),
        mat(O.topDark),
      ),
    );
    sash.scale.z = 0.82;
    sash.position.y = waist;
    const hem = add(
      new THREE.Mesh(new THREE.CylinderGeometry(KID.wide * H * 1.24, KID.wide * H * 1.24, 0.025, 14), mat(O.topDark)),
    );
    hem.scale.z = 0.88;
    hem.position.y = KID.sole * H + 0.02;
    for (const s of [-1, 1]) {
      const sh = add(new THREE.Mesh(new THREE.SphereGeometry(KID.wide * H * 0.36, 10, 8), mat(O.top)));
      sh.scale.set(1.1, 0.7, 0.95);
      sh.position.set(s * KID.wide * H * 0.86, KID.shoulder * H - 0.025 * H, 0);
    }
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
    // ITS BACK (read from behind): the scarf falls over the shoulders' back to the middle of the back, a rounded flap
    // with a darker fold down its middle and a darker edge — never a bare cone
    const flapTop = (KID.shoulder - 0.02) * H;
    const flapBot = KID.flap * H;
    const flapM = mat(SC.main);
    flapM.side = THREE.DoubleSide;
    const flap = add(
      new THREE.Mesh(
        new THREE.CylinderGeometry(
          KID.wide * H * 0.98,
          KID.wide * H * 0.9,
          flapTop - flapBot,
          12,
          1,
          true,
          Math.PI - 0.95,
          1.9,
        ),
        flapM,
      ),
    );
    flap.scale.z = 0.9;
    flap.position.y = (flapTop + flapBot) / 2;
    const darkM = mat(SC.dark);
    const edge = add(
      new THREE.Mesh(
        new THREE.CylinderGeometry(
          KID.wide * H * 0.92,
          KID.wide * H * 0.92,
          0.02 * H,
          12,
          1,
          true,
          Math.PI - 0.95,
          1.9,
        ),
        darkM,
      ),
    );
    edge.material.side = THREE.DoubleSide;
    edge.scale.z = 0.9;
    edge.position.y = flapBot + 0.01 * H;
    const fold = add(new THREE.Mesh(new THREE.BoxGeometry(0.018 * H, flapTop - flapBot + 0.06 * H, 0.012), darkM));
    fold.position.set(0, (flapTop + flapBot) / 2 + 0.03 * H, -KID.wide * H * 0.9 * 0.9 - 0.006);
    // the scarf's knot at the nape, darker (the back of the head reads as a scarf, not as a ball)
    const knot = add(new THREE.Mesh(new THREE.SphereGeometry(r * 0.32, 8, 6), darkM), head);
    knot.scale.set(1.2, 0.8, 0.8);
    knot.position.set(0, -r * 0.55, -r * 1.02);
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
    /** Turns her a little towards `yaw` (radians about y) each frame — never a snap. */
    turn(yaw, dt) {
      const d = Math.atan2(Math.sin(yaw - group.rotation.y), Math.cos(yaw - group.rotation.y));
      group.rotation.y += d * (1 - Math.exp(-4 * dt));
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
