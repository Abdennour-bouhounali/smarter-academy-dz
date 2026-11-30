/**
 * THE BAKERY STALL — the set of a cylinder under a cone (design UNIT9_L4 v9.1, v9.3 S2, T1, T2). A WORLD PIECE of « جزيرة
 * المهمّات »: it names no lesson; every size, every place, every verdict and every sentence comes from the LAW the mission
 * hands it (`sit.set.law`, pure and tested in the lesson's folder) — this file only draws and moves.
 *
 * What stands, in metres, in the yard style of mission 1's set (light stone, teal tiles, two palms): a counter under a
 * striped awning, the round tray and O, the TRANSPARENT conical cover (a cheap material: one transparent mesh drawn after
 * the opaque ones, no second render pass; its rim, knob and silhouettes solid), the axis's ruler with « 38 cm », the mould,
 * Sara (`engine/kidFigure3d.js`) behind the counter with her board, the planned cake as a dashed outline — NOT baked yet.
 * What he does (Zero walks; E at a lit point): Sara spreads or lifts 1 cm layers from the empty tray (← →), the glass cuts
 * the solids in its TWO places only (through the axis: the exact axial face; horizontal: two circles, ← → up and down),
 * Sara lifts the cover, the tape checks a length of the statement. The mouse turns the view at any moment. What his
 * answers build (`run`): his cake baked at his h, his batter poured into the mould, the cover's volume he wrote, the
 * classmate's cake.
 */
import * as THREE from 'three';
import { makeKid } from '../../engine/kidFigure3d';
import { slide, slideStep, slideTap, knotsOf, slidePoint } from '../../kit/slide';
import { makeLabel, makePalm } from '../../nilePyramids/scenery';
import { makeBar, makeLitRing, makeMark, makePlaque } from '../setParts';

// a person's box on the screen: from her waist to her crown (`kidFigure3d`: 1,45 m)
const KID_BOX = new THREE.Box3(new THREE.Vector3(-0.32, 0.72, -0.25), new THREE.Vector3(0.32, 1.5, 0.25));
const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });
const CM = 0.01;
const LETTER = { bg: 'rgba(29,78,216,0.92)', px: 20 };
const LIGHT = (px = 20) => ({ bg: 'rgba(255,250,236,0.96)', fg: '#1c2437', px });
const BLUE = 0x1d4ed8;
const SUN = new THREE.Vector3(0.42, 0.78, 0.46).normalize();
/** A bar finer than `makeBar`'s floor of 1 cm: the close-up's marks are millimetres long. */
const fineBar = (a, b, w, mat) => {
  const m = makeBar(a, b, w, w, mat);
  const set = m.userData.set;
  m.userData.set = (p, q) => {
    set(p, q);
    m.scale.z = Math.max(1e-5, Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z));
  };
  m.userData.set(a, b);
  return m;
};
const PALMS = [
  [-3.3, -1.3, 3],
  [3.35, -1.25, 4],
];

export class CakeSet {
  constructor(game, spec, at) {
    this.game = game;
    this.law = spec.law;
    this.S = this.law.STALL;
    this.O = at; // the floor under O, in the world
    this.group = new THREE.Group();
    this.group.position.copy(at);
    this.mode = { scene: false };
    this.layers = 0;
    this.glass = { place: 'off', y: this.law.GLASS.flat.start };
    this.cover = 'on';
    this.hold = null;
    this.fact = null;
    this.factId = 0;
    this.built = { h: null, fit: null, poured: null, coverV: null, mate: false };
    this.its = [];
    this.clipped = [];
    this.idle = 0;
    this.planeAxis = new THREE.Plane(new THREE.Vector3(0, 0, -1), at.z + this.S.O.z + 0.0004);
    this.planeFlat = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
    this.wasClip = game.renderer.localClippingEnabled;
    game.renderer.localClippingEnabled = true;
    this.robotScale = game.robot.group.scale.x;
    game.robot.group.scale.setScalar(this.S.zero);
    this.build();
    game.scene.add(this.group);
    this.attachOrbit();
    this.publish();
  }

  // ───────────── THE VIEW WITH THE MOUSE, at any moment (owner, 2026-11-29) — mission 1's orbit, at the stall's scale ─────────────
  attachOrbit() {
    this.orbit = { on: false, turned: false, yaw: 0, pitch: 0.3, dist: 2, at: null };
    const el = this.game.canvas;
    this.onOrbitDown = (e) => {
      if (e.button !== 0) return;
      e.preventDefault(); // never moves the focus out of the answer box
      this.drag = { x: e.clientX, y: e.clientY };
      if (!this.orbit.on) this.startOrbit();
    };
    this.onOrbitMove = (e) => {
      if (!this.drag) return;
      const o = this.orbit;
      o.yaw -= (e.clientX - this.drag.x) * 0.006;
      o.pitch = Math.max(-0.05, Math.min(1.35, o.pitch + (e.clientY - this.drag.y) * 0.004));
      this.drag = { x: e.clientX, y: e.clientY };
      if (!o.turned) {
        o.turned = true;
        this.publish();
      }
    };
    this.onOrbitUp = () => {
      if (this.drag) this.publish();
      this.drag = null;
    };
    this.onOrbitWheel = (e) => {
      e.preventDefault();
      if (!this.orbit.on) this.startOrbit();
      this.orbit.dist = Math.max(0.55, Math.min(4.5, this.orbit.dist * (e.deltaY > 0 ? 1.1 : 0.9)));
    };
    this.onOrbitMouse = (e) => e.button === 0 && e.preventDefault();
    el.addEventListener('pointerdown', this.onOrbitDown);
    el.addEventListener('mousedown', this.onOrbitMouse);
    el.addEventListener('wheel', this.onOrbitWheel, { passive: false });
    window.addEventListener('pointermove', this.onOrbitMove);
    window.addEventListener('pointerup', this.onOrbitUp);
  }
  orbitCentre() {
    return new THREE.Vector3(this.O.x + this.S.O.x + 0.08, this.O.y + this.S.O.y + 0.14, this.O.z + this.S.O.z);
  }
  /** The orbit starts where the camera stands now: no jump. */
  startOrbit() {
    const C = this.orbit.at ?? this.orbitCentre();
    const d = this.game.camera.position.clone().sub(C);
    const o = this.orbit;
    o.dist = Math.max(0.55, Math.min(4.5, d.length()));
    o.yaw = Math.atan2(d.x, d.z);
    o.pitch = Math.max(-0.05, Math.min(1.35, Math.asin(d.y / o.dist)));
    o.on = true;
    this.shot = null;
    this.establish = 0;
    this.publish();
  }
  resetView() {
    this.orbit.on = false;
    this.orbit.at = null;
    this.publish();
  }
  /** Where a letter of the statement stands (the set's frame). */
  spotAt(id) {
    const sp = this.letters.get(id);
    return sp ? sp.position.clone() : null;
  }
  /** THE POINTS, EXPLAINED (the legend): the letter's place pulses in gold and comes into sight. Never an answer. */
  spotPoint(id) {
    const at = this.spotAt(id);
    if (!at) return false;
    if (!this.spotM) {
      this.spotM = new THREE.Mesh(
        new THREE.RingGeometry(0.03, 0.042, 40),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, depthTest: false, toneMapped: false }),
      );
      this.spotM.renderOrder = 90;
      this.group.add(this.spotM);
    }
    this.spotM.position.copy(at);
    this.spotM.visible = true;
    this.spotT = 3.2;
    this.spotId = id;
    const o = this.orbit;
    o.at = new THREE.Vector3(this.O.x + at.x, this.O.y + at.y, this.O.z + at.z);
    o.yaw = 0.35;
    o.pitch = 0.22;
    o.dist = 1.05;
    o.on = true;
    this.shot = null;
    this.establish = 0;
    this.publish();
    return true;
  }
  stepSpot(dt) {
    if (!(this.spotT > 0)) return;
    this.spotT -= dt;
    const m = this.spotM;
    m.quaternion.copy(this.game.camera.quaternion);
    m.scale.setScalar(1 + 0.35 * Math.abs(Math.sin(this.game.time * 4)));
    m.material.opacity = Math.min(1, this.spotT / 0.6);
    if (this.spotT <= 0) {
      m.visible = false;
      this.publish();
    }
  }

  // ───────────────────────────── the stall ─────────────────────────────
  build() {
    const S = this.S;
    const g = this.group;
    const add = (mesh, x, y, z, parent = g) => {
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.solid = true; // it hides a label behind it (`labelDeclutter.js`)
      parent.add(mesh);
      return mesh;
    };
    // THE FLOOR: light tiles with teal joints (the yard's colours)
    const fl = S.floor;
    const tiles = document.createElement('canvas');
    tiles.width = 256;
    tiles.height = 256;
    const tx = tiles.getContext('2d');
    for (let i = 0; i < 4; i += 1)
      for (let j = 0; j < 4; j += 1) {
        tx.fillStyle = (i + j) % 2 ? '#efe4cf' : '#f8f1e2';
        tx.fillRect(i * 64, j * 64, 64, 64);
      }
    tx.strokeStyle = '#9fcdbf';
    tx.lineWidth = 3;
    for (let k = 0; k <= 4; k += 1) {
      tx.beginPath();
      tx.moveTo(k * 64, 0);
      tx.lineTo(k * 64, 256);
      tx.moveTo(0, k * 64);
      tx.lineTo(256, k * 64);
      tx.stroke();
    }
    const tileTex = new THREE.CanvasTexture(tiles);
    tileTex.colorSpace = THREE.SRGBColorSpace;
    tileTex.wrapS = THREE.RepeatWrapping;
    tileTex.wrapT = THREE.RepeatWrapping;
    tileTex.repeat.set((fl.x1 - fl.x0) / 1.2, (fl.z1 - fl.z0) / 1.2);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(fl.x1 - fl.x0, fl.z1 - fl.z0),
      new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.9 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set((fl.x0 + fl.x1) / 2, 0.012, (fl.z0 + fl.z1) / 2);
    floor.receiveShadow = true;
    g.add(floor);
    // THE SHOP'S FRONT behind the stall: light stone, a teal tile band, two shelves of pastries, its name
    const wallZ = fl.z0 + 0.05;
    add(new THREE.Mesh(new THREE.BoxGeometry(fl.x1 - fl.x0, 2.7, 0.12), M(0xf4ecdc)), 0, 1.35, wallZ);
    add(
      new THREE.Mesh(new THREE.BoxGeometry(fl.x1 - fl.x0, 0.16, 0.13), M(0x1f8a70, { roughness: 0.5 })),
      0,
      2.2,
      wallZ,
    );
    for (const [y, w] of [
      [1.0, 1.3],
      [1.45, 1.3],
    ]) {
      add(new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, 0.22), M(0xb07a48)), 1.3, y, wallZ + 0.16);
      for (let k = 0; k < 6; k += 1) {
        const c = add(
          new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.05, 16), M([0xf2c48d, 0xf7c6d9, 0xe8b27a][k % 3])),
          1.3 - w / 2 + 0.12 + k * 0.21,
          y + 0.04,
          wallZ + 0.16,
        );
        c.castShadow = false;
      }
    }
    const sign = makePlaque('حلويات الحيّ', { w: 1.1, h: 0.32 });
    sign.position.set(-0.05, 2.45, wallZ + 0.07);
    g.add(sign);
    // THE AWNING over the counter: red and cream stripes on four posts
    const awn = new THREE.Group();
    const stripes = 9;
    for (let k = 0; k < stripes; k += 1) {
      const s = new THREE.Mesh(
        new THREE.BoxGeometry(3.0 / stripes, 0.02, 1.5),
        M(k % 2 ? 0xfff5e6 : 0xe85d5d, { roughness: 0.9 }),
      );
      s.position.set(-1.5 + (k + 0.5) * (3.0 / stripes), 0, 0);
      s.castShadow = true;
      awn.add(s);
    }
    for (let k = 0; k < stripes; k += 1) {
      const v = new THREE.Mesh(new THREE.BoxGeometry(3.0 / stripes, 0.16, 0.015), M(k % 2 ? 0xe85d5d : 0xfff5e6));
      v.position.set(-1.5 + (k + 0.5) * (3.0 / stripes), -0.08, 0.75);
      awn.add(v);
    }
    awn.position.set(0, 2.42, -0.3);
    awn.rotation.x = 0.16;
    g.add(awn);
    for (const x of [-1.45, 1.45])
      for (const z of [-1.0, 0.4])
        add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 10), M(0x9a6a3c)), x, 1.2, z);
    // two palms at the stall's back corners (beside the shop's front: never between the lens and the counter)
    for (const [x, z, s] of PALMS) {
      const p = makePalm(s, 3.6);
      p.position.set(x, 0, z);
      g.add(p);
    }
    // THE COUNTER: a wooden body with a teal tile band, a light marble top
    const c = S.counter;
    const cw = c.x1 - c.x0;
    const cd = c.z1 - c.z0;
    add(new THREE.Mesh(new THREE.BoxGeometry(cw, c.h - 0.04, cd), M(0xc08a55)), 0, (c.h - 0.04) / 2, 0);
    add(
      new THREE.Mesh(new THREE.BoxGeometry(cw + 0.004, 0.1, cd + 0.004), M(0x1f8a70, { roughness: 0.5 })),
      0,
      0.55,
      0,
    );
    add(
      new THREE.Mesh(new THREE.BoxGeometry(cw + 0.06, 0.04, cd + 0.06), M(0xf6f1e8, { roughness: 0.35 })),
      0,
      c.h - 0.02,
      0,
    );
    // THE TRAY and O (a small cross at its centre)
    const O = S.O;
    const tray = add(
      new THREE.Mesh(
        new THREE.CylinderGeometry(S.tray.r, S.tray.r * 0.97, S.tray.t, 48),
        M(0xdfe3e8, { roughness: 0.3, metalness: 0.5 }),
      ),
      O.x,
      c.h + S.tray.t / 2,
      O.z,
    );
    tray.castShadow = false;
    const ink = new THREE.MeshBasicMaterial({ color: BLUE });
    for (const r of [0, Math.PI / 2]) {
      const k = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.0015, 0.004), ink);
      k.rotation.y = r;
      k.position.set(O.x, O.y + 0.0008, O.z);
      g.add(k);
    }
    // the solids' group: centimetres → metres, O at its origin
    this.solids = new THREE.Group();
    this.solids.position.set(O.x, O.y, O.z);
    g.add(this.solids);
    this.buildCover();
    this.buildCake();
    this.buildMould();
    this.buildGlass();
    this.buildDims();
    // SARA behind the counter, her palette knife, her board
    this.kid = makeKid({ girl: true, scarf: 'rose', outfit: 'violet', skin: 'light' });
    this.kid.group.userData.solid = true;
    this.kid.group.position.set(S.sara.x, 0, S.sara.z);
    this.kid.group.rotation.y = 0;
    g.add(this.kid.group);
    const knife = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.14, 0.004),
      M(0xc9ced6, { metalness: 0.6, roughness: 0.3 }),
    );
    knife.position.y = -0.05;
    this.kid.hand.add(knife);
    this.kidLabel = makeLabel('سارة', { bg: 'rgba(121,80,242,0.92)', px: 20 });
    this.kidLabel.position.set(0.32, 1.3, 0);
    this.kid.group.add(this.kidLabel);
    const b = S.board;
    add(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.03), M(0x2f5d50, { roughness: 0.95 })), b.x, b.y, b.z);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.02), M(0xb07a48)), b.x, b.y, b.z - 0.012);
    for (const dx of [-0.18, 0.18]) {
      const leg = add(
        new THREE.Mesh(new THREE.BoxGeometry(0.025, b.y, 0.025), M(0xb07a48)),
        b.x + dx,
        b.y / 2,
        b.z - 0.06,
      );
      leg.rotation.x = -0.08;
    }
    this.boardLabel = makeLabel(this.law.layersWord(0), {
      bg: 'rgba(47,93,80,0.96)',
      fg: '#fffbea',
      px: 22,
      width: 300,
    });
    this.boardLabel.position.set(b.x, b.y, b.z + 0.04);
    g.add(this.boardLabel);
    // the statement's letters and numbers, readable from every side
    this.statement = new THREE.Group();
    g.add(this.statement);
    this.letters = new Map();
    this.drawLabels();
    // the lit points, Zero's tools
    this.rings = new Map();
    this.tape = this.makeTape();
    g.add(this.tape);
    this.marks = new THREE.Group();
    g.add(this.marks);
    const cl = [-0.7, -0.35, 0, 0.35, 0.7].map((x) => ({ x, z: 0, r: 0.12 }));
    this.colliders = [...cl, ...PALMS.map(([x, z]) => ({ x, z, r: 0.18 }))];
    this.drawCake();
    this.drawGlass();
  }

  /** THE COVER (T1): a transparent cone of height 38 and base radius 20, its rim, knob, axis and silhouettes solid. */
  buildCover() {
    const { SO, OA } = this.law.SIZE;
    const c = new THREE.Group();
    this.coverG = c;
    this.solids.add(c);
    const glassM = new THREE.MeshStandardMaterial({
      color: 0xe6f6ff,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      side: THREE.DoubleSide,
      roughness: 0.08,
      metalness: 0.1,
    });
    this.clip(glassM);
    const shell = new THREE.Mesh(new THREE.ConeGeometry(OA * CM, SO * CM, 72, 1, true), glassM);
    shell.position.y = (SO * CM) / 2;
    shell.renderOrder = 20; // after the opaque meshes
    c.add(shell);
    const solid = this.clip(new THREE.MeshStandardMaterial({ color: 0x9cc9e6, roughness: 0.3, metalness: 0.2 }));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(OA * CM, 0.0035, 8, 96), solid);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.002;
    c.add(rim);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.011, 16, 10), this.clip(M(0x0b7285, { roughness: 0.4 })));
    knob.position.y = SO * CM + 0.006;
    c.add(knob);
    // the two silhouettes, turned to the camera every frame (a cone's outline from where he looks)
    this.silM = this.clip(new THREE.MeshBasicMaterial({ color: 0x7fb3d5, transparent: true, opacity: 0.85 }));
    this.sil = [0, 1].map(() => {
      const m = makeBar({ x: 0, y: SO * CM, z: 0 }, { x: OA * CM, y: 0, z: 0 }, 0.0022, 0.0022, this.silM);
      m.castShadow = false;
      c.add(m);
      return m;
    });
    // the axis S → O, dashed, and the glint where a touching cake meets the glass
    const axis = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, SO * CM, 0),
    ]);
    const dashed = this.clip(
      new THREE.LineDashedMaterial({ color: BLUE, dashSize: 0.012, gapSize: 0.008, transparent: true, opacity: 0.9 }),
    );
    const axisL = new THREE.Line(axis, dashed);
    axisL.computeLineDistances();
    this.solids.add(axisL);
  }

  /** THE PLANNED CAKE (dashed outline, NOT baked — gate 6, condition 1), Sara's layers, the baked cake, the crack. */
  buildCake() {
    const { r, h } = this.law.SIZE;
    const R = r * CM;
    const dash = this.clip(
      new THREE.LineDashedMaterial({
        color: 0xc2410c,
        dashSize: 0.012,
        gapSize: 0.009,
        transparent: true,
        opacity: 0.95,
      }),
    );
    this.outline = new THREE.Group();
    const circle = (y) => {
      const pts = [];
      for (let k = 0; k <= 96; k += 1) {
        const a = (k / 96) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * R, y, Math.sin(a) * R));
      }
      const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), dash);
      l.computeLineDistances();
      return l;
    };
    this.outline.add(circle(0.001), circle(h * CM));
    for (const a of [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]) {
      const l = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(Math.cos(a) * R, 0, Math.sin(a) * R),
          new THREE.Vector3(Math.cos(a) * R, h * CM, Math.sin(a) * R),
        ]),
        dash,
      );
      l.computeLineDistances();
      this.outline.add(l);
    }
    this.solids.add(this.outline);
    this.layerG = new THREE.Group();
    this.layerG.userData.solid = true;
    this.solids.add(this.layerG);
    this.layerM = [this.clip(M(0xfbe7c2, { roughness: 0.9 })), this.clip(M(0xf5b9cf, { roughness: 0.85 }))];
    this.layerGeo = new THREE.CylinderGeometry(R, R, CM * 0.98, 64);
    // the baked cake: golden sides, cream top, three berries
    this.baked = new THREE.Group();
    this.baked.userData.solid = true;
    this.bakedBody = new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, 1, 64),
      this.clip(M(0xd99a52, { roughness: 0.7 })),
    );
    this.bakedTop = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.99, R * 0.99, 0.006, 64), this.clip(M(0xfff4e0)));
    this.baked.add(this.bakedBody, this.bakedTop);
    for (const [x, z] of [
      [0.04, 0.02],
      [-0.03, 0.05],
      [0.01, -0.05],
    ]) {
      const berry = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), this.clip(M(0xc1121f, { roughness: 0.4 })));
      berry.position.set(x, 0, z);
      berry.userData.berry = true;
      this.baked.add(berry);
    }
    this.baked.visible = false;
    this.solids.add(this.baked);
    // the crack of the glass where the cake's wall meets the cone (r = 15 at h)
    const ck = this.law.crackAt();
    this.crack = new THREE.Group();
    const crackM = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 });
    for (let k = 0; k < 14; k += 1) {
      const a = (k / 14) * Math.PI * 2;
      const pts = [];
      for (let j = 0; j < 4; j += 1) {
        const rr = ck.r * CM + 0.002;
        const da = (j % 2 ? 0.05 : -0.04) + a;
        pts.push(new THREE.Vector3(Math.cos(da) * rr, ck.y * CM + (j - 1.5) * 0.012, Math.sin(da) * rr));
      }
      this.crack.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), crackM));
    }
    this.crack.visible = false;
    this.coverG.add(this.crack);
    // the glint where a touching cake meets the glass (a small star, pulsing)
    this.glint = new THREE.Mesh(
      new THREE.RingGeometry(0.004, 0.012, 4),
      new THREE.MeshBasicMaterial({ color: 0xfff6c2, transparent: true, depthTest: false, toneMapped: false }),
    );
    this.glint.renderOrder = 80;
    this.glint.visible = false;
    this.solids.add(this.glint);
    // the classmate's cake (his copy: radius 30), orange and see-through
    const mate = this.law.classmate();
    this.mateM = new THREE.Mesh(
      new THREE.CylinderGeometry(mate.r * CM, mate.r * CM, mate.h * CM, 64),
      this.clip(new THREE.MeshStandardMaterial({ color: 0xf97316, transparent: true, opacity: 0.55, roughness: 0.7 })),
    );
    this.mateM.position.y = (mate.h * CM) / 2;
    this.mateM.visible = false;
    this.solids.add(this.mateM);
    this.mateLabel = makeLabel('كعكة زميلك', { bg: 'rgba(234,88,12,0.94)', px: 20 });
    this.mateLabel.position.set(-mate.r * CM - 0.05, mate.h * CM + 0.05, 0.05);
    this.mateLabel.visible = false;
    this.solids.add(this.mateLabel);
    // THE CLOSE-UP'S OWN MARKS (drawn only in the magnifier, `inset`): the cover's wall in the plane of M (the
    // generatrix [SA]) and the horizontal room between the top edge and the cover, with its two end ticks
    const markM = (color) =>
      new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true, toneMapped: false });
    const { SO, OA } = this.law.SIZE;
    this.insetMarks = new THREE.Group();
    this.wallLine = makeBar(
      { x: OA * CM, y: 0, z: 0.0005 },
      { x: 0, y: SO * CM, z: 0.0005 },
      0.0005,
      0.0005,
      markM(0x1d4ed8),
    );
    this.roomBar = fineBar({ x: 0, y: 0, z: 0 }, { x: 0.001, y: 0, z: 0 }, 0.0005, markM(0xb91c1c));
    this.roomTicks = [0, 1].map(() => {
      const t = fineBar({ x: 0, y: -0.0012, z: 0 }, { x: 0, y: 0.0012, z: 0 }, 0.0004, markM(0xb91c1c));
      this.insetMarks.add(t);
      return t;
    });
    for (const m of [this.wallLine, this.roomBar, ...this.roomTicks]) {
      m.castShadow = false;
      m.renderOrder = 95;
    }
    this.insetMarks.add(this.wallLine, this.roomBar);
    this.insetMarks.visible = false;
    this.solids.add(this.insetMarks);
  }

  /** THE MOULD (diameter 30): a metal ring with no line (gate 6, note 7) until his h; the batter he pours. */
  buildMould() {
    const S = this.S;
    const m = new THREE.Group();
    m.position.set(S.mould.x, S.counter.h, S.mould.z);
    this.group.add(m);
    const r = (this.law.SIZE.D / 2) * CM;
    const H = S.mould.h * CM;
    const metal = M(0xb9c2cc, { roughness: 0.25, metalness: 0.7, side: THREE.DoubleSide });
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.004, r + 0.004, H, 64, 1, true), metal);
    wall.userData.solid = true;
    wall.position.y = H / 2;
    m.add(wall);
    const bottom = new THREE.Mesh(new THREE.CircleGeometry(r + 0.004, 48), metal);
    bottom.rotation.x = -Math.PI / 2;
    bottom.position.y = 0.002;
    m.add(bottom);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(r + 0.004, 0.003, 8, 72), metal);
    lip.rotation.x = Math.PI / 2;
    lip.position.y = H;
    m.add(lip);
    this.batter = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 64), M(0xf2d49b, { roughness: 0.6 }));
    this.batter.visible = false;
    m.add(this.batter);
    this.spill = new THREE.Mesh(new THREE.CircleGeometry(r + 0.11, 48), M(0xe9c27c, { roughness: 0.6 }));
    this.spill.rotation.x = -Math.PI / 2;
    this.spill.position.y = 0.003;
    this.spill.visible = false;
    m.add(this.spill);
    this.hLine = new THREE.Mesh(
      new THREE.TorusGeometry(r + 0.0065, 0.0022, 6, 72),
      new THREE.MeshBasicMaterial({ color: BLUE, toneMapped: false }),
    );
    this.hLine.rotation.x = Math.PI / 2;
    this.hLine.visible = false;
    m.add(this.hLine);
    this.mould = m;
  }

  /** THE CUTTING GLASS (T2): a pane on its stand; its two places, the exact face of the cut. */
  buildGlass() {
    const S = this.S;
    const pane = new THREE.Group();
    const paneM = new THREE.MeshBasicMaterial({
      color: 0xbfe6ff,
      transparent: true,
      opacity: 0.1,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const frameM = new THREE.MeshStandardMaterial({ color: 0x5fa3c9, roughness: 0.3, metalness: 0.3 });
    const W = 0.62;
    const H = 0.5;
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(W, H), paneM);
    sheet.renderOrder = 30;
    pane.add(sheet);
    for (const [a, b] of [
      [
        [-W / 2, -H / 2],
        [W / 2, -H / 2],
      ],
      [
        [W / 2, -H / 2],
        [W / 2, H / 2],
      ],
      [
        [W / 2, H / 2],
        [-W / 2, H / 2],
      ],
      [
        [-W / 2, H / 2],
        [-W / 2, -H / 2],
      ],
    ])
      pane.add(makeBar({ x: a[0], y: a[1], z: 0 }, { x: b[0], y: b[1], z: 0 }, 0.008, 0.008, frameM));
    this.pane = pane;
    this.group.add(pane);
    // its stand at the counter's left
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.1), M(0x9a6a3c));
    stand.position.set(S.glass.x, S.counter.h + 0.015, S.glass.z);
    this.group.add(stand);
    // the face of the cut, drawn exactly by the law (cm → m), never a stencil
    this.face = new THREE.Group();
    this.face.scale.setScalar(CM);
    this.solids.add(this.face);
  }

  /** The dimension lines the statement's numbers stand by: the axis's ruler (38), [OA] (20), the mould (30). */
  buildDims() {
    const d = this.law.dims();
    const white = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    const navy = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
    const bar = (a, b, w, m = white) => {
      const x = makeBar(
        { x: a.x * CM, y: a.y * CM, z: a.z * CM },
        { x: b.x * CM, y: b.y * CM + 1e-6, z: b.z * CM },
        w,
        w,
        m,
      );
      x.castShadow = false;
      this.solids.add(x);
      return x;
    };
    // the ruler: a slim post from the tray to S's level, its ticks every 2 cm, a dashed level from S to it
    bar(d.SO.a, d.SO.b, 0.006, navy);
    for (let y = 0; y <= this.law.SIZE.SO; y += 2)
      bar({ x: d.SO.a.x - 0.8, y, z: 0 }, { x: d.SO.a.x + (y % 10 ? 0.8 : 1.6), y, z: 0 }, 0.0016, white);
    const lvl = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(d.SO.b.x * CM, d.SO.b.y * CM, 0),
        new THREE.Vector3(0, d.SO.b.y * CM, 0),
      ]),
      new THREE.LineDashedMaterial({ color: 0x334155, dashSize: 0.01, gapSize: 0.008 }),
    );
    lvl.computeLineDistances();
    this.solids.add(lvl);
    bar(d.OA.a, d.OA.b, 0.0035);
    bar(d.D.a, d.D.b, 0.0035);
    for (const p of [d.OA.a, d.OA.b, d.D.a, d.D.b]) bar({ ...p, y: p.y - 1 }, { ...p, y: p.y + 1 }, 0.003);
  }

  /** A material clipped by the glass when it stands in the solids. */
  clip(m) {
    this.clipped.push(m);
    return m;
  }

  /** The labels of the statement now (« ؟ » on [IO] until his h; S and A follow the lifted cover). */
  drawLabels() {
    for (const c of [...this.statement.children]) this.statement.remove(c);
    this.letters.clear();
    const io = this.built.h != null ? this.built.hText : null;
    for (const l of this.law.statementLabels({ io, cover: this.cover })) {
      const letter = l.text.length === 1 && /[A-Z]/.test(l.text);
      const sp = makeLabel(
        l.text,
        letter ? LETTER : { ...LIGHT(l.id === 'IO' ? 22 : 20), width: l.id === 'IO' ? 210 : 0 },
      );
      const p = this.law.toStall(l.at);
      sp.position.set(p.x, p.y, p.z);
      sp.userData.statement = l.id;
      this.statement.add(sp);
      this.letters.set(l.id, sp);
    }
    if (this.built.coverV) {
      const sp = makeLabel(this.law.coverText(...this.built.coverV), LIGHT(20));
      const p = this.law.toStall({ x: 16, y: 40 + (this.cover === 'up' ? this.law.LIFT * 100 : 0), z: 0 });
      sp.position.set(p.x, p.y, p.z);
      this.statement.add(sp);
    }
  }
  /** The labels the screen places apart every frame (`labelDeclutter.js`): the most important stays on its point. */
  sceneLabels() {
    return [
      { sprite: this.tape.userData.label, prio: 6 },
      // « ؟ » / his h stands on [IO], the axis INSIDE the cake: a dimension, always read (never faded as hidden)
      ...this.statement.children.map((sprite) =>
        sprite.userData.statement === 'IO' ? { sprite, prio: 5, through: true } : { sprite, prio: 4 },
      ),
      { sprite: this.boardLabel, prio: 3 },
      { sprite: this.mateLabel, prio: 3 },
      { sprite: this.kidLabel, prio: 2, own: 'sara' },
    ];
  }
  people() {
    // her body from the waist up (what stands in sight above a counter or the yard's things), never the floor under her
    return [{ id: 'sara', obj: this.kid.group, box: KID_BOX }];
  }
  /**
   * THE MAGNIFIER AT M (the polish): the room between the cake's top edge and the cover is a fraction of a centimetre
   * (« ≈ 0,26 cm » at 9 layers) — invisible at the stall's scale. While a cake stands under the cover, a close-up of the
   * SAME 3D (a narrow lens a few centimetres from M: never a drawing, never a change of scale in the scene) shows the edge,
   * the cover's wall in the plane of M, the room between them and its true size (`law.edgeRoom`); the touch and the
   * pierce likewise. → { at, from, fov, word, value, only } for `Game.js › renderInset`, or null.
   */
  inset() {
    const top = this.cakeTop();
    if (top == null || this.cover !== 'on' || this.shot === 'mould' || this.shot === 'mate') return null;
    // while he holds the tape or slides the flat glass, the close-up would speak of something else
    if (this.hold && this.hold.kind !== 'layers') return null;
    const law = this.law;
    const room = law.edgeRoom(this.built.h != null ? this.built.hText : this.layers);
    // a length the close-up cannot frame (the baked 28,5: 19 cm through) is seen in the stall itself (gate B, note 7)
    if (room.size > law.INSET_MAX) return null;
    const { r, h: meet } = law.SIZE;
    const y = top * CM;
    // the TRUE measure of a gap (gate B, note 1): the horizontal room; a pierce is framed from where the cake's wall meets
    // the cover (9,5) to its top, with no bar and no number
    const pierce = room.fit === 'pierce';
    const a = pierce ? { x: r * CM, y: meet * CM } : { x: r * CM, y };
    const b = pierce ? { x: r * CM, y } : { x: (r + room.room) * CM, y };
    // a pierce shows the cake through the cover, never a measured depth (gate B, second reading, N2)
    this.roomBar.visible = room.fit === 'gap';
    this.roomBar.userData.set({ ...a, z: 0.0006 }, { ...b, z: 0.0006 });
    // the end ticks cross the bar: vertical on the gap's horizontal bar, horizontal on the pierce's vertical one
    const t = 0.0012;
    for (const [k, p] of [a, b].entries())
      this.roomTicks[k].userData.set(
        { x: p.x - (pierce ? t : 0), y: p.y - (pierce ? 0 : t), z: 0.0006 },
        { x: p.x + (pierce ? t : 0), y: p.y + (pierce ? 0 : t), z: 0.0006 },
      );
    this.roomTicks[0].visible = !pierce;
    this.roomTicks[1].visible = room.fit === 'gap';
    const M = this.solids.localToWorld((this.tmpM ??= new THREE.Vector3()).set((a.x + b.x) / 2, (a.y + b.y) / 2, 0));
    // the lens steps back as the length grows, so that the whole bar stays in its frame
    const back = Math.max(0.13, (room.size / 100) * 14);
    return {
      at: M.clone(),
      from: M.clone().add(new THREE.Vector3(0, 0.003, back)),
      fov: 6,
      word: room.word,
      value: room.value,
      keep: this.solids,
      body: this.coverG, // what the close-up never covers on the screen (`Game.js › insetRect`)
      hide: [this.face, this.mateM, this.mateLabel, this.glint],
      only: [this.insetMarks],
    };
  }
  /** The texts of the labels standing in the stall now (the walks read them: never an answer). */
  labels() {
    return [
      ...this.statement.children,
      this.boardLabel,
      this.kidLabel,
      ...(this.mateLabel.visible ? [this.mateLabel] : []),
    ]
      .filter((sp) => sp?.isSprite && sp.visible)
      .map((sp) => sp.userData.text);
  }

  // ───────────────────────────── the cake: layers, baked, outline ─────────────────────────────
  /** The top of the cake that exists now (cm): his baked cake, or Sara's layers, or none. */
  cakeTop() {
    if (this.built.h != null) return Math.min(this.built.h, 45);
    return this.layers > 0 ? this.layers : null;
  }
  drawCake() {
    const L = this.layerG;
    for (const c of [...L.children]) L.remove(c);
    const baked = this.built.h != null;
    if (!baked)
      for (let k = 0; k < this.layers; k += 1) {
        const m = new THREE.Mesh(this.layerGeo, this.layerM[k % 2]);
        m.position.y = (k + 0.5) * CM;
        m.castShadow = true;
        L.add(m);
      }
    this.outline.visible = !baked;
    this.baked.visible = baked;
    const v = baked ? this.built.fit : this.law.layersFit(this.layers);
    this.crack.visible = v === 'pierce';
    this.glint.visible = baked && v === 'touch';
    this.boardLabel.userData.set(this.law.layersWord(baked ? 0 : this.layers));
    this.boardLabel.visible = !baked;
    this.drawFace();
  }
  setBaked(h) {
    const H = Math.max(0.2, Math.min(h, 45)) * CM;
    this.bakedBody.scale.y = H;
    this.bakedBody.position.y = H / 2;
    this.bakedTop.position.y = H + 0.003;
    for (const b of this.baked.children) if (b.userData.berry) b.position.y = H + 0.012;
  }

  // ───────────────────────────── the glass and the cut face ─────────────────────────────
  drawGlass() {
    const S = this.S;
    const p = this.pane;
    const place = this.glass.place;
    if (place === 'off') {
      p.rotation.set(0, 0.25, 0);
      p.scale.setScalar(0.55);
      p.position.set(S.glass.x, S.counter.h + 0.03 + 0.25 * 0.55, S.glass.z);
    } else if (place === 'axis') {
      p.rotation.set(0, 0, 0);
      p.scale.setScalar(1);
      p.position.set(S.O.x, S.O.y + 0.24, S.O.z);
    } else {
      p.rotation.set(-Math.PI / 2, 0, 0);
      p.scale.setScalar(1);
      p.position.set(S.O.x, S.O.y + this.glass.y * CM, S.O.z);
    }
    const plane = place === 'axis' ? this.planeAxis : place === 'flat' ? this.planeFlat : null;
    if (plane === this.planeFlat) plane.constant = this.O.y + S.O.y + this.glass.y * CM + 0.0004;
    for (const m of this.clipped) {
      m.clippingPlanes = plane ? [plane] : [];
      m.needsUpdate = true;
    }
    this.drawFace();
  }
  /** The face of the cut, exact (the law's): the axial section, or the two circles at the glass's height. */
  drawFace() {
    const F = this.face;
    for (const c of [...F.children]) {
      c.geometry?.dispose();
      F.remove(c);
    }
    const place = this.glass.place;
    if (place === 'off') return;
    const top = this.cakeTop();
    const mat = (color, opacity, extra = {}) =>
      new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, side: THREE.DoubleSide, ...extra });
    const fill = (pts, m, z = 0) => {
      const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
      const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), m);
      mesh.position.z = z;
      mesh.renderOrder = 40;
      F.add(mesh);
      return mesh;
    };
    const seg = (a, b, w = 0.45, color = BLUE, z = 0.12) => {
      const m = makeBar({ x: a[0], y: a[1], z }, { x: b[0], y: b[1] + 1e-6, z }, w, w, mat(color, 1));
      m.castShadow = false;
      m.renderOrder = 45;
      F.add(m);
      return m;
    };
    if (place === 'axis') {
      const f = this.law.axialFace({ top });
      fill(f.tri, mat(0xcfe8ff, 0.55), 0.02);
      fill(f.half, mat(0xffd166, 0.55), 0.05);
      if (f.cake) fill(f.cake, mat(this.built.h != null ? 0xd99a52 : 0xf5b9cf, 1), 0.08);
      seg(f.tri[0], f.tri[1]);
      seg(f.tri[0], f.tri[2]);
      seg(f.tri[1], f.tri[2]);
      // the planned cake's outline MNN′M′, dashed (short pieces)
      const dashTo = (a, b) => {
        const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.4));
        for (let k = 0; k < n; k += 2) {
          const t0 = k / n;
          const t1 = Math.min(1, (k + 1) / n);
          seg(
            [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0],
            [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1],
            0.35,
            0xc2410c,
            0.14,
          );
        }
      };
      const o = f.outline;
      dashTo(o[0], o[3]);
      dashTo(o[1], o[2]);
      dashTo(o[3], o[2]);
      const P = f.points;
      // [IM] and [OA] bold, each with its two ticks (∥)
      seg(P.I, P.M, 0.55, 0x0f766e, 0.16);
      seg(P.O, P.A, 0.55, 0x0f766e, 0.16);
      seg(P.O, P.S, 0.3, BLUE, 0.13);
      seg(P.M, P.N, 0.3, 0x0f766e, 0.16);
      for (const [a, b] of f.parallel) {
        const A = P[a];
        const B = P[b];
        const mx = (A[0] + B[0]) / 2;
        for (const d of [-0.7, 0.7]) seg([mx + d - 0.6, A[1] - 1.3], [mx + d + 0.6, A[1] + 1.3], 0.32, 0x0f766e, 0.18);
      }
      // the right angles at O, I and N (small squares)
      for (const [a, v, b] of f.right) {
        const V = P[v];
        const u = [Math.sign(P[a][0] - V[0]) * 2.2, Math.sign(P[a][1] - V[1]) * 2.2];
        const w = [Math.sign(P[b][0] - V[0]) * 2.2, Math.sign(P[b][1] - V[1]) * 2.2];
        const c1 = [V[0] + u[0], V[1] + u[1]];
        const c2 = [V[0] + u[0] + w[0], V[1] + u[1] + w[1]];
        const c3 = [V[0] + w[0], V[1] + w[1]];
        seg(c1, c2, 0.28, BLUE, 0.18);
        seg(c2, c3, 0.28, BLUE, 0.18);
      }
      F.rotation.set(0, 0, 0);
      F.position.set(0, 0, 0.05);
      return;
    }
    // horizontal: the cover's circle, the cake's, the outline's (dashed), in the plane y = glass
    const f = this.law.flatFace(this.glass.y, { top });
    const ring = (r, w, color, opacity = 1, dashed = false) => {
      const segs = dashed ? 48 : 1;
      for (let k = 0; k < segs; k += 1) {
        if (dashed && k % 2) continue;
        const a0 = dashed ? (k / segs) * Math.PI * 2 : 0;
        const a1 = dashed ? ((k + 1) / segs) * Math.PI * 2 : Math.PI * 2;
        const m = new THREE.Mesh(new THREE.RingGeometry(r - w, r, 96, 1, a0, a1 - a0), mat(color, opacity));
        m.renderOrder = 45;
        F.add(m);
      }
    };
    if (f.cover) {
      const disc = new THREE.Mesh(new THREE.CircleGeometry(f.cover, 96), mat(0xcfe8ff, 0.45));
      disc.renderOrder = 40;
      F.add(disc);
      ring(f.cover, 0.5, BLUE);
    }
    if (f.cake) {
      const disc = new THREE.Mesh(new THREE.CircleGeometry(f.cake, 96), mat(0xf5b9cf, 1));
      disc.position.z = 0.03;
      disc.renderOrder = 42;
      F.add(disc);
      ring(f.cake, 0.4, 0x0f766e);
    } else if (f.outline) ring(f.outline, 0.35, 0xc2410c, 1, true);
    F.rotation.set(-Math.PI / 2, 0, 0);
    F.position.set(0, this.glass.y * CM + 0.0006, 0);
  }

  // ───────────────────────────── the lit points and the acts ─────────────────────────────
  points() {
    return this.law.POINTS;
  }
  placePoints() {
    const game = this.game;
    game.interactables = game.interactables.filter((it) => !this.its.includes(it));
    this.its = [];
    for (const r of this.rings.values()) this.group.remove(r);
    this.rings.clear();
    if (!this.mode.scene) return;
    const O = this.O;
    this.handIt = game.addInteract(
      0,
      0,
      () => (this.hold ? this.holdPrompt() : null),
      () => this.holdAct(),
      0.6,
      1.6,
    );
    this.its.push(this.handIt);
    for (const p of this.points()) {
      const it = game.addInteract(
        O.x + p.stand.x,
        O.z + p.stand.z,
        () => this.prompt(p),
        () => this.act(p),
        p.r,
        1.6,
      );
      this.its.push(it);
      const ring = makeLitRing(0x37e0ff, 0.17);
      ring.position.set(p.stand.x, 0, p.stand.z);
      ring.userData.point = p;
      this.group.add(ring);
      this.rings.set(p.id, ring);
    }
  }
  prompt(p) {
    if (this.hold || this.busy) return null;
    const T = this.law.TEXT;
    if (p.id === 'glass') return T.glass[this.glass.place];
    if (p.id === 'sara') return this.built.h != null ? null : T.sara;
    if (p.id === 'cover') return T.cover[this.cover];
    if (p.tape) return T.take(this.law.TAPES[p.tape]).replace(/\$/g, '');
    return null;
  }
  act(p) {
    if (this.hold || this.busy) return;
    this.idle = 0;
    const T = this.law.TEXT;
    if (p.id === 'glass') {
      this.glass.place = this.law.nextGlass(this.glass.place);
      this.game.audio.play('pick');
      if (this.glass.place === 'flat') {
        const F = this.law.GLASS.flat;
        this.hold = {
          kind: 'glass',
          s: {
            ...slide({
              id: 'glass',
              from: { x: 0, y: 0, z: 0 },
              dir: { x: 0, y: 1, z: 0 },
              max: F.max,
              min: F.min,
              top: 14,
              step: 1,
            }),
            pos: this.glass.y,
          },
        };
      }
      this.drawGlass();
      this.say(T.glassSay[this.glass.place]);
      return;
    }
    if (p.id === 'sara') {
      if (this.built.h != null) return;
      this.hold = { kind: 'layers' };
      this.kid.pose('hold');
      this.game.audio.play('pick');
      this.say(T.saraSay);
      return;
    }
    if (p.id === 'cover') return this.liftCover();
    if (p.tape) return this.takeTape(this.law.TAPES[p.tape]);
  }
  async liftCover() {
    const up = this.cover === 'on';
    this.busy = true;
    this.kid.pose('hold');
    this.game.audio.play('pick');
    const y0 = this.coverG.position.y;
    const y1 = up ? this.law.LIFT : 0;
    await this.game.tween(1.1, (e) => (this.coverG.position.y = y0 + (y1 - y0) * e));
    this.cover = up ? 'up' : 'on';
    this.kid.pose('stand');
    this.busy = false;
    this.drawLabels();
    this.say(this.law.TEXT.coverSay[this.cover]);
  }
  holdPrompt() {
    const T = this.law.TEXT;
    const h = this.hold;
    if (h.kind === 'tape') return knotsOf(h.s) === h.line.mark ? T.tie : T.putDown;
    if (h.kind === 'glass') return T.glassHold;
    if (h.kind === 'layers') return T.saraHold;
    return null;
  }
  holdAct() {
    const h = this.hold;
    if (!h) return;
    this.idle = 0;
    if (h.kind === 'tape') {
      const r = this.law.tieAt(h.line, knotsOf(h.s));
      if (r.tied) {
        this.checkedIds = [...new Set([...(this.checkedIds ?? []), h.line.id])];
        this.game.audio.play('gate');
      }
      this.release();
      return this.say(r.say, r.tied ? 'good' : 'fact');
    }
    this.release();
    if (h.kind === 'layers') this.kid.pose('stand');
  }
  /** « اترك »: what he holds goes back, nothing is written. */
  putDown() {
    if (this.hold?.kind === 'layers') this.kid.pose('stand');
    if (this.hold) this.release();
  }
  release() {
    this.hold = null;
    this.tape.visible = false;
    for (const c of [...this.marks.children]) this.marks.remove(c);
    this.publish();
  }
  say(text, tone = 'fact') {
    this.factId += 1;
    this.fact = { text, tone, id: this.factId };
    this.publish();
  }

  // ───────────────────────────── the tape (cm marks) ─────────────────────────────
  makeTape() {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffd02e,
      roughness: 0.45,
      emissive: 0x6b4d00,
      emissiveIntensity: 0.3,
    });
    const bar = makeBar({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0.1 }, 0.012, 0.003, mat);
    const end = new THREE.Mesh(
      new THREE.SphereGeometry(0.008, 12, 8),
      new THREE.MeshStandardMaterial({ color: 0xffc94d, emissive: 0xffb21e, emissiveIntensity: 1.4 }),
    );
    const label = makeLabel('0 cm', { bg: 'rgba(120,72,12,0.94)', px: 24, width: 300 });
    g.add(bar, end, label);
    g.visible = false;
    g.userData.set = (a, b, text) => {
      bar.userData.set(a, b);
      end.position.set(b.x, b.y, b.z);
      label.position.set(b.x, b.y + 0.07, b.z);
      label.userData.set(text);
    };
    g.userData.label = label;
    return g;
  }
  takeTape(line) {
    const from = this.law.toStall(line.from);
    this.hold = {
      kind: 'tape',
      line,
      s: slide({ id: line.id, from, dir: line.dir, max: line.max, top: 18, step: CM }),
    };
    this.game.audio.play('pick');
    for (const c of [...this.marks.children]) this.marks.remove(c);
    const m = makeMark();
    m.scale.setScalar(0.12);
    const p = slidePoint({ from, dir: line.dir, step: CM }, line.mark);
    m.position.set(p.x, p.y + (line.kind === 'ground' ? 0.003 : 0), p.z + (line.kind === 'up' ? 0.01 : 0));
    if (line.kind === 'ground') m.rotation.x = Math.PI / 2;
    this.marks.add(m);
    this.tape.visible = true;
    this.publish();
  }

  // ───────────────────────────── the built consequences (`run`) ─────────────────────────────
  /**
   * What a paper step builds: `{ bake: h }` his cake at his h (touch, gap or pierce); `{ pour: V }` his batter into the
   * mould, the line of his h on it; `{ coverV: [n, d] }` the cover's volume written on it; `{ classmate: D }` the
   * classmate's cake of radius D on the tray.
   */
  async run(spec) {
    const law = this.law;
    this.orbit.on = false;
    if (spec.bake != null) {
      const b = law.bake(spec.bake);
      this.shot = 'cake';
      if (this.cover === 'up') await this.liftCover();
      this.built.hText = spec.bake;
      this.built.fit = b.fit;
      this.layers = 0;
      this.built.h = b.h;
      this.setBaked(0.2);
      this.drawCake();
      this.glint.visible = false;
      this.crack.visible = false;
      this.game.audio.play('star', 1);
      await this.game.tween(1.8, (e) => this.setBaked(Math.max(0.2, Math.min(b.h, 45) * e)));
      this.drawCake();
      if (b.fit === 'touch') {
        const { r, h } = law.SIZE;
        this.glint.position.set(r * CM, h * CM, 0.004);
        this.game.audio.play('success');
      } else this.game.audio.play('hit');
      this.drawLabels();
      this.publish();
      return b.fit;
    }
    if (spec.pour != null) {
      const p = law.pour(spec.pour, this.built.hText ?? '9,5');
      this.shot = 'mould';
      const H = (this.built.h ?? law.SIZE.h) * CM;
      this.hLine.position.y = H;
      this.hLine.visible = true;
      this.spill.visible = false;
      this.batter.visible = true;
      this.game.audio.play('star', 1);
      const top = p.shown * CM;
      await this.game.tween(2, (e) => {
        const y = Math.max(0.001, top * e);
        this.batter.scale.y = y;
        this.batter.position.y = y / 2;
      });
      this.spill.visible = p.verdict === 'over';
      this.built.poured = spec.pour;
      this.game.audio.play(p.verdict === 'line' ? 'success' : 'hit');
      this.publish();
      return p.verdict;
    }
    if (spec.coverV != null) {
      this.built.coverV = spec.coverV;
      this.shot = 'cake';
      this.drawLabels();
      this.publish();
      return null;
    }
    if (spec.classmate != null) {
      this.shot = 'mate';
      this.mateM.visible = true;
      this.mateLabel.visible = true;
      this.built.mate = true;
      this.game.audio.play('hit');
      await this.game.tween(1.2, (e) => this.mateM.scale.set(0.3 + 0.7 * e, 1, 0.3 + 0.7 * e));
      this.publish();
      return null;
    }
    this.shot = null;
    return null;
  }

  // ───────────────────────────── the runner's side ─────────────────────────────
  setMode({ scene }) {
    const was = this.mode.scene;
    this.mode = { scene };
    if (scene) this.shot = null;
    if (!scene && this.hold) this.putDown();
    if (scene && !was) this.enter();
    this.placePoints();
    this.publish();
  }
  enter() {
    const hero = this.game.hero;
    if (!this.entered) {
      hero.pos.set(this.O.x + 0.15, 0, this.O.z + 1.45);
      this.game.view = Math.PI;
      hero.yaw = Math.PI;
      this.game.keyTurn = { view: Math.PI, way: 0, held: 0 };
      this.entered = true;
      this.establish = 1.6;
    }
    hero.vel.set(0, 0, 0);
    hero.grounded = true;
    this.idle = 0;
  }
  walkable(x, z) {
    const w = this.S.walk;
    const lx = x - this.O.x;
    const lz = z - this.O.z;
    return lx >= w.x0 && lx <= w.x1 && lz >= w.z0 && lz <= w.z1;
  }
  /** Zero walks slower among the stall's small things (the runtime's pace is the isle's). */
  get pace() {
    return 0.42;
  }
  sunVec() {
    return SUN;
  }
  shadowBox() {
    return (this.box ??= { half: 3.2, near: 0.5, far: 40, distance: 14, at: { x: this.O.x, z: this.O.z } });
  }
  snap() {
    return {
      layers: this.layers,
      glass: { ...this.glass },
      cover: this.cover,
      built: { ...this.built },
    };
  }
  snapshot() {
    return this.snap();
  }
  restore(snap) {
    if (!snap || snap.layers == null) return;
    this.layers = snap.layers;
    this.glass = { ...this.glass, ...(snap.glass ?? {}) };
    this.cover = snap.cover === 'up' ? 'up' : 'on';
    this.coverG.position.y = this.cover === 'up' ? this.law.LIFT : 0;
    const b = snap.built ?? {};
    this.built = { ...this.built, ...b };
    if (b.h != null) this.setBaked(b.h);
    if (b.poured != null) {
      const p = this.law.pour(b.poured, b.hText ?? '9,5');
      this.batter.visible = true;
      this.batter.scale.y = Math.max(0.001, p.shown * CM);
      this.batter.position.y = this.batter.scale.y / 2;
      this.hLine.visible = true;
      this.hLine.position.y = (b.h ?? this.law.SIZE.h) * CM;
      this.spill.visible = p.verdict === 'over';
    }
    this.mateM.visible = Boolean(b.mate);
    this.mateLabel.visible = Boolean(b.mate);
    if (b.fit === 'touch') this.glint.position.set(this.law.SIZE.r * CM, this.law.SIZE.h * CM, 0.004);
    this.drawCake();
    this.drawGlass();
    this.drawLabels();
    this.publish();
  }
  toggleRays() {}
  publish() {
    const h = this.hold;
    const T = this.law.TEXT;
    const snap = this.snap();
    this.game.set({
      sceneSet: {
        on: this.mode.scene,
        sun: false,
        layers: this.layers,
        layersFit: this.law.layersFit(this.layers),
        glass: this.glass.place,
        glassY: this.glass.place === 'flat' ? this.glass.y : null,
        cover: this.cover,
        baked: this.built.h != null ? { h: this.built.hText, fit: this.built.fit } : null,
        poured: this.built.poured,
        mate: this.built.mate,
        data: [],
        tape: h?.kind === 'tape' ? { id: h.line.id, read: String(knotsOf(h.s)), unit: 'cm' } : null,
        hold: h?.kind ?? null,
        holdSay: h ? { tape: T.holdTape, glass: T.holdGlass, layers: T.holdSara }[h.kind] : null,
        fact: this.fact,
        checked: this.checkedIds ?? [],
        idle: Math.floor(this.idle),
        orbit: { on: Boolean(this.orbit?.on), turned: Boolean(this.orbit?.turned), yaw: this.orbit?.yaw ?? 0 },
        spot: this.spotT > 0 ? this.spotId : null,
        snap,
        snapKey: JSON.stringify(snap),
      },
    });
  }

  // ───────────────────────────── each frame ─────────────────────────────
  step(dt, ph) {
    this.stepSpot(dt);
    if (this.establish > 0) this.establish -= dt;
    const t = this.game.time;
    for (const r of this.rings.values()) {
      r.visible = this.mode.scene && !this.hold && Boolean(this.prompt(r.userData.point));
      r.userData.animate(t);
    }
    this.kid.update(dt, { speed: 0 });
    // Sara turns towards the side the lens looks from (never her back to him), within what her place allows
    const kp = this.kid.group.getWorldPosition((this.tmpK ??= new THREE.Vector3()));
    const cam = this.game.camera.position;
    this.kid.turn(Math.max(-1.1, Math.min(1.1, Math.atan2(cam.x - kp.x, cam.z - kp.z))), dt);
    this.turnSilhouettes();
    if (this.glint.visible) {
      this.glint.quaternion.copy(this.game.camera.quaternion);
      this.glint.scale.setScalar(1 + 0.5 * Math.abs(Math.sin(t * 5)));
    }
    if (this.handIt) {
      this.handIt.x = this.game.hero.pos.x;
      this.handIt.z = this.game.hero.pos.z;
    }
    if (this.orbit.on && ph === 'play' && !this.hold && Math.abs(this.game.input.axis().y) > 0.5) this.resetView();
    if (ph === 'play' && this.mode.scene && !this.hold) this.idle += dt;
    if (ph !== 'play' || !this.hold) return;
    const inp = this.game.input;
    const h = this.hold;
    if (h.kind === 'layers') {
      let n = this.layers;
      if (inp.take('right')) n += 1;
      if (inp.take('left')) n -= 1;
      n = Math.max(0, Math.min(this.law.LAYERS.max, n));
      if (n !== this.layers) {
        this.layers = n;
        this.drawCake();
        const v = this.law.layersFit(n);
        this.game.audio.play(v === 'pierce' ? 'hit' : 'pick');
        this.say(v === 'empty' ? this.law.TEXT.layers.empty : this.law.TEXT.layers[v](n));
      }
      return;
    }
    let s = h.s;
    if (inp.take('right')) s = slideTap(s, 1);
    if (inp.take('left')) s = slideTap(s, -1);
    const ax = inp.axis().x;
    s = slideStep(s, Math.abs(ax) > 0.5 ? Math.sign(ax) : 0, dt);
    h.s = s;
    const k = knotsOf(s);
    if (h.kind === 'glass') {
      const F = this.law.GLASS.flat;
      const y = Math.max(F.min, Math.min(F.max, k));
      if (y !== this.glass.y) {
        this.glass.y = y;
        this.drawGlass();
        this.publish();
      }
      return;
    }
    const p = slidePoint(s);
    const a = this.law.toStall(h.line.from);
    const end =
      h.line.kind === 'up'
        ? { x: p.x, y: Math.max(a.y + 0.001, p.y), z: p.z + 0.01 }
        : { x: p.x, y: p.y + 0.002, z: p.z };
    this.tape.userData.set({ ...a, z: a.z + (h.line.kind === 'up' ? 0.01 : 0) }, end, `${k} cm`);
    if (k !== this.lastKnots) {
      this.lastKnots = k;
      this.publish();
    }
  }
  /** The cone's two outlines, from where the camera looks (a solid line on each side of the glass). */
  turnSilhouettes() {
    const cam = this.game.camera.position;
    const c = this.coverG.getWorldPosition((this.tmp ??= new THREE.Vector3()));
    const a = Math.atan2(cam.x - c.x, cam.z - c.z);
    const { SO, OA } = this.law.SIZE;
    this.sil.forEach((m, k) => {
      const s = k ? 1 : -1;
      const x = Math.cos(a) * s * OA * CM;
      const z = -Math.sin(a) * s * OA * CM;
      m.userData.set({ x: 0, y: SO * CM, z: 0 }, { x, y: 0.001, z });
    });
  }
  /** The camera: the stall first, then near Zero; a held thing framed; a consequence shown close. */
  camera(ph) {
    const O = this.O;
    const S = this.S;
    const c = (this.cam ??= { pos: new THREE.Vector3(), look: new THREE.Vector3() });
    const at = (x, y, z) => new THREE.Vector3(O.x + x, O.y + y, O.z + z);
    if (this.orbit.on) {
      const o = this.orbit;
      const C = o.at ?? this.orbitCentre();
      c.pos.set(
        C.x + Math.sin(o.yaw) * Math.cos(o.pitch) * o.dist,
        C.y + Math.sin(o.pitch) * o.dist,
        C.z + Math.cos(o.yaw) * Math.cos(o.pitch) * o.dist,
      );
      c.look.copy(C);
      return { pos: c.pos, look: c.look, k: 9 };
    }
    if (this.shot === 'mould') {
      c.pos.copy(at(S.mould.x + 0.02, 1.4, 0.9));
      c.look.copy(at(S.mould.x + 0.06, 0.97, 0));
      return { pos: c.pos, look: c.look, k: 2.4 };
    }
    if (this.shot === 'cake') {
      c.pos.copy(at(0.22, 1.24, 0.9));
      c.look.copy(at(0.06, 1.06, 0));
      return { pos: c.pos, look: c.look, k: 2.4 };
    }
    if (this.shot === 'mate') {
      c.pos.copy(at(0.3, 1.5, 1.25));
      c.look.copy(at(0, 0.98, 0));
      return { pos: c.pos, look: c.look, k: 2.4 };
    }
    if (ph !== 'play' || this.establish > 0) {
      // beside the paper: the stall in the middle of the screen, the cover and its numbers close
      c.pos.copy(at(0.2, 1.42, 1.5));
      c.look.copy(at(0.18, 1.03, 0));
      return { pos: c.pos, look: c.look, k: 2.2 };
    }
    const h = this.hold;
    if (h?.kind === 'tape') {
      const a = this.law.toStall(h.line.from);
      const L = (h.line.max * CM) / 2;
      const mid = { x: a.x + h.line.dir.x * L, y: a.y + h.line.dir.y * L, z: a.z };
      c.pos.copy(at(mid.x + 0.35, mid.y + 0.4, 1.05));
      c.look.copy(at(mid.x, mid.y, mid.z));
      return { pos: c.pos, look: c.look, k: 3 };
    }
    if (this.glass.place === 'flat') {
      c.pos.copy(at(0.06, 1.5, 0.72));
      c.look.copy(at(0.03, 1.0, 0));
      return { pos: c.pos, look: c.look, k: 3 };
    }
    if (h?.kind === 'layers' || this.glass.place === 'axis') {
      c.pos.copy(at(0.08, 1.15, 0.95));
      c.look.copy(at(0.04, 1.11, 0));
      return { pos: c.pos, look: c.look, k: 3 };
    }
    const hp = this.game.hero.pos;
    const lx = hp.x - O.x;
    // high and far enough that Zero (0,95 m) stands low in the picture: the stall is the subject, he the helper
    c.pos.copy(at(lx * 0.45 + 0.1, 2.15, Math.max(3.0, hp.z - O.z + 2.6)));
    c.look.copy(at(lx * 0.3 + 0.08, 0.95, 0));
    return { pos: c.pos, look: c.look, k: 4 };
  }
  dispose() {
    const el = this.game.canvas;
    el.removeEventListener('pointerdown', this.onOrbitDown);
    el.removeEventListener('mousedown', this.onOrbitMouse);
    el.removeEventListener('wheel', this.onOrbitWheel);
    window.removeEventListener('pointermove', this.onOrbitMove);
    window.removeEventListener('pointerup', this.onOrbitUp);
    this.game.interactables = this.game.interactables.filter((it) => !this.its.includes(it));
    this.game.renderer.localClippingEnabled = this.wasClip;
    this.game.robot.group.scale.setScalar(this.robotScale);
    this.group.removeFromParent();
    this.group.traverse((o) => {
      o.geometry?.dispose?.();
    });
  }
}
