/**
 * THE MINARET'S YARD — the set of a height by shadows (design UNIT9_L4 v5.1 §3.1, §5.0 S1′). A WORLD PIECE of « جزيرة
 * المهمّات »: it names no lesson; every shape, every position, every shadow, every mark and every sentence of the world
 * comes from the LAW the mission hands it (`sit.set.law`, pure and tested in the lesson's folder) — this file only draws
 * and moves.
 *
 * What stands: the yard and the street, the minaret (a square shaft, its gallery behind a solid parapet, a spire ending
 * in a point), its door with the plaque and the first stair, the mosque with its CLOCK, the row of houses, the school's
 * wall, Amina (`engine/kidFigure3d.js`) with her stick, her table. What he does (Zero walks; ← → turn him, ↑ ↓ walk): E at
 * a lit point — call Amina to a spot in the sun, take the tape along the line he FACES, read the plaque, turn the clock
 * (the sun sweeps the sky in 3 s and every drawn shadow follows), open the paper at the table; with the tape in hand ← →
 * slide its end mark by mark (0,1 m) and E ties it on a lit mark (the datum goes to « المعطيات ») or puts it down. Step 6:
 * the level string from E to the face (Zero rises on his board), the ghost of the stick's triangle slid along the street
 * or along the string. The built verdicts (`run`): his light inside the minaret and its 10:00 ray, the gallery, the
 * classmate's light, the hour turned to show why.
 */
import * as THREE from 'three';
import { makeKid } from '../../engine/kidFigure3d';
import { makeHoverboard } from '../../engine/builders';
import { slide, slideStep, slideTap, knotsOf, slidePoint } from '../../kit/slide';
import {
  makeFlightBeam,
  makeGhostStick,
  makeGroundShadow,
  makeLabel,
  makePalm,
  makeRay,
  makeStick,
} from '../../nilePyramids/scenery';
import {
  makeBar as makeTape,
  makeClock,
  makeDrawnShadows,
  makeLaidTape,
  makeLevelString,
  makeLitRing,
  makeMark,
  makePlaque,
  makeTapeMeasure,
  makeYardTable,
} from '../setParts';

// a person's box on the screen: from her waist to her crown (`kidFigure3d`: 1,45 m)
const KID_BOX = new THREE.Box3(new THREE.Vector3(-0.32, 0.72, -0.25), new THREE.Vector3(0.32, 1.5, 0.25));
const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });
const STONE = 0xf4ecdc;
const TILE = 0x1f8a70;
const SWEEP = 3; // seconds the sun takes between the two hours
// Zero's size in the yard (the polish): 1,5 m — Amina's size, the helper beside the minaret, never the foreground's subject
const ZERO = 0.72;

export class MinaretSet {
  constructor(game, spec, at) {
    this.game = game;
    this.law = spec.law;
    this.O = at; // where K stands in the world
    this.Y = this.law.YARD;
    this.group = new THREE.Group();
    this.group.position.copy(at);
    this.hour = 10;
    this.sunT = 0; // 0 = 10:00, 1 = 17:00
    this.sweep = null;
    this.amina = false;
    this.data = [];
    this.laid = new Map();
    this.hold = null;
    this.mode = { scene: false, act: null, ready: false };
    this.str = { phase: 'none', h: 1.2, pos: 0 };
    this.ghost = { state: null, s: null, on: null };
    this.fact = null;
    this.factId = 0;
    this.table = 0;
    this.rays = false;
    this.idle = 0;
    this.built = { ray: null };
    this.its = [];
    this.robotScale = game.robot.group.scale.x;
    game.robot.group.scale.setScalar(ZERO);
    this.build();
    game.scene.add(this.group);
    this.attachOrbit();
    this.publish();
  }

  // ───────────── THE VIEW WITH THE MOUSE (owner, 2026-11-29: « at any moment … turn around the world of the exercise to
  // see the numbers, the letters … specially when the input of the answer appears … just with the mouse ») ─────────────
  /**
   * Drag on the scene to turn around it (its centre: the street between the minaret and the wall), the wheel to come
   * closer or go farther — in the scene AND while the paper is open (the middle of the screen stays the live scene). The
   * pointer never takes the keyboard's focus: a box he is typing in keeps it. Walking (↑ ↓) gives the camera back to Zero;
   * « المشهد من البداية » gives it back to the mission's own shot.
   */
  attachOrbit() {
    this.orbit = { on: false, turned: false, yaw: 0, pitch: 0.2, dist: 32 };
    const el = this.game.canvas;
    const C = this.orbitCentre();
    this.onOrbitDown = (e) => {
      if (e.button !== 0) return;
      e.preventDefault(); // never moves the focus out of the answer box
      this.drag = { x: e.clientX, y: e.clientY };
      if (!this.orbit.on) this.startOrbit(C);
    };
    this.onOrbitMove = (e) => {
      if (!this.drag) return;
      const o = this.orbit;
      o.yaw -= (e.clientX - this.drag.x) * 0.006;
      o.pitch = Math.max(0.04, Math.min(1.25, o.pitch + (e.clientY - this.drag.y) * 0.004));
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
      if (!this.orbit.on) this.startOrbit(C);
      this.orbit.dist = Math.max(12, Math.min(62, this.orbit.dist * (e.deltaY > 0 ? 1.1 : 0.9)));
    };
    this.onOrbitMouse = (e) => e.button === 0 && e.preventDefault();
    el.addEventListener('pointerdown', this.onOrbitDown);
    el.addEventListener('mousedown', this.onOrbitMouse);
    el.addEventListener('wheel', this.onOrbitWheel, { passive: false });
    window.addEventListener('pointermove', this.onOrbitMove);
    window.addEventListener('pointerup', this.onOrbitUp);
  }
  orbitCentre() {
    return new THREE.Vector3(this.O.x + 8, 6, this.O.z);
  }
  /** The orbit starts where the camera stands now: no jump. */
  startOrbit(C = this.orbitCentre()) {
    const p = this.game.camera.position;
    const d = p.clone().sub(C);
    const o = this.orbit;
    o.at = null;
    o.dist = Math.max(12, Math.min(62, d.length()));
    o.yaw = Math.atan2(d.x, d.z);
    o.pitch = Math.max(0.04, Math.min(1.25, Math.asin(d.y / o.dist)));
    o.on = true;
    this.sky = 0;
    this.establish = 0;
    this.publish();
  }
  /** « المشهد من البداية »: the mission's own shot again. */
  resetView() {
    this.orbit.on = false;
    this.orbit.at = null;
    this.publish();
  }
  /** Where a letter of the statement stands in the yard (the set's frame); L, before the string is tied, where it will. */
  spotAt(id) {
    const half = this.Y.shaft.half;
    const lh = this.L.visible ? this.L.position.y : this.law.STRING.up.at / 10;
    const at = {
      K: this.labelK.position,
      S: this.labelS.position,
      W: this.labelW.position,
      E: this.labelE.position,
      L: new THREE.Vector3(half + 0.3, lh + 0.75, 0),
    }[id];
    return at ? at.clone() : null;
  }
  /**
   * THE POINTS, EXPLAINED (owner, 2026-11-29: « hovering or clicking a letter … highlights that point in the world »): its
   * place pulses in gold for a few seconds and the view turns so that it is in sight — the mouse's orbit, centred on the
   * point, from the street (the wall's letters from the minaret's side). Never an answer: a letter and where it is.
   */
  spotPoint(id) {
    const at = this.spotAt(id);
    if (!at) return false;
    if (!this.spotM) {
      this.spotM = new THREE.Mesh(
        new THREE.RingGeometry(0.62, 0.86, 40),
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
    o.at = new THREE.Vector3(this.O.x + at.x, Math.max(2.5, Math.min(at.y, 14)), this.O.z + at.z);
    o.yaw = at.x > this.Y.wall.x - 2 ? -0.8 : 0.8;
    o.pitch = 0.32;
    o.dist = at.y > 14 ? 34 : 24;
    o.on = true;
    this.sky = 0;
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

  // ───────────────────────────── the yard ─────────────────────────────
  build() {
    const Y = this.Y;
    const g = this.group;
    const add = (mesh, x, y, z) => {
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.solid = true; // it hides a label behind it (`labelDeclutter.js`)
      g.add(mesh);
      return mesh;
    };
    // the paved yard and street
    const pave = new THREE.Mesh(
      new THREE.PlaneGeometry(Y.wall.x - Y.houses.front + 6, Y.ground.z1 - Y.ground.z0 + 6),
      M(0xe6d6b8, { roughness: 0.95 }),
    );
    pave.rotation.x = -Math.PI / 2;
    pave.position.set((Y.wall.x + Y.houses.front) / 2, 0.02, (Y.ground.z1 + Y.ground.z0) / 2);
    pave.receiveShadow = true;
    g.add(pave);
    // paving joints along the street (a line every metre: the street reads as a street, never as a scale)
    const joint = new THREE.MeshBasicMaterial({ color: 0xcdb991 });
    for (let k = -2; k <= 18; k += 2) {
      const j = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.01, Y.ground.z1 - Y.ground.z0 + 4), joint);
      j.position.set(k + 0.5, 0.03, (Y.ground.z1 + Y.ground.z0) / 2);
      g.add(j);
    }
    // THE MINARET: the shaft (no shadow map: its shadow is DRAWN), tile bands and niches flush on the faces
    const { half, top } = Y.shaft;
    const shaft = add(
      new THREE.Mesh(new THREE.BoxGeometry(half * 2, top, half * 2), M(STONE, { roughness: 0.7 })),
      0,
      top / 2,
      0,
    );
    shaft.castShadow = false;
    this.shaft = shaft;
    const tileM = M(TILE, { roughness: 0.5 });
    const nicheM = new THREE.MeshStandardMaterial({ color: 0x8c6d4a, roughness: 0.9 });
    const faceSkin = (y, h, mat, w = half * 2, inset = 0) => {
      for (const [nx, nz, ry] of [
        [1, 0, Math.PI / 2],
        [-1, 0, -Math.PI / 2],
        [0, 1, 0],
        [0, -1, Math.PI],
      ]) {
        const p = new THREE.Mesh(new THREE.PlaneGeometry(w - inset, h), mat);
        p.position.set(nx * (half + 0.01), y, nz * (half + 0.01));
        p.rotation.y = ry;
        g.add(p);
      }
    };
    faceSkin(Y.gallery - 0.25, 0.35, tileM); // the band under the gallery
    faceSkin(top - 0.12, 0.24, tileM); // the parapet's coping
    faceSkin(14, 0.3, tileM);
    // the gallery's arches: recessed niches drawn on the SOLID parapet (gate 4, condition 8)
    for (const [nx, nz, ry] of [
      [1, 0, Math.PI / 2],
      [-1, 0, -Math.PI / 2],
      [0, 1, 0],
      [0, -1, Math.PI],
    ])
      for (const o of [-0.85, 0, 0.85]) {
        const n = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.62), nicheM);
        const along = new THREE.Vector3(-nz, 0, nx).multiplyScalar(o);
        n.position.set(nx * (half + 0.015) + along.x, Y.gallery + 0.45, nz * (half + 0.015) + along.z);
        n.rotation.y = ry;
        g.add(n);
        const arch = new THREE.Mesh(new THREE.CircleGeometry(0.25, 12, 0, Math.PI), nicheM);
        arch.position.set(n.position.x, Y.gallery + 0.76, n.position.z);
        arch.rotation.y = ry;
        g.add(arch);
      }
    // the gallery's floor line, lit by the verdict of (ب)
    this.galleryGlow = new THREE.Mesh(
      new THREE.BoxGeometry(half * 2 + 0.08, 0.12, half * 2 + 0.08),
      new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0, toneMapped: false }),
    );
    this.galleryGlow.position.y = Y.gallery;
    g.add(this.galleryGlow);
    // the spire, ending in the point S
    const sp = Y.spire;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(sp.r, sp.top - sp.base, 24), M(TILE, { roughness: 0.45 }));
    cone.position.y = (sp.top + sp.base) / 2;
    cone.userData.solid = true;
    g.add(cone);
    this.labelS = makeLabel('S', { bg: 'rgba(29,78,216,0.92)', px: 20 });
    this.labelS.position.set(0, sp.top + 1.2, 0);
    g.add(this.labelS);
    // narrow windows up the shaft (flush), the door on the north face, its plaque and its first stair
    for (let y = 4; y < 22; y += 4.5) {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.8), nicheM);
      w.position.set(half + 0.012, y, 0);
      w.rotation.y = Math.PI / 2;
      g.add(w);
    }
    const door = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 2.05), M(0x6b4423));
    door.position.set(Y.door.x, 1.05 + Y.stair.rise, half + 0.012);
    g.add(door);
    const arch = new THREE.Mesh(new THREE.CircleGeometry(0.475, 14, 0, Math.PI), M(0x6b4423));
    arch.position.set(Y.door.x, 2.1 + Y.stair.rise, half + 0.012);
    g.add(arch);
    const plaque = makePlaque(this.law.PLAQUE.text.replace(/^.*: /, ''), { w: 0.62, h: 0.3 });
    plaque.position.set(Y.plaque.x, Y.plaque.y, half + 0.015);
    g.add(plaque);
    add(
      new THREE.Mesh(new THREE.BoxGeometry(1.2, Y.stair.rise, Y.stair.depth), M(0xd9c7a3)),
      Y.door.x,
      Y.stair.rise / 2,
      half + Y.stair.depth / 2,
    );
    // THE MOSQUE behind the yard: its hall, its dome, its CLOCK
    const mq = Y.mosque;
    add(
      new THREE.Mesh(new THREE.BoxGeometry(mq.front - mq.back, mq.h, mq.z1 - mq.z0), M(0xfbf6ec)),
      (mq.front + mq.back) / 2,
      mq.h / 2,
      (mq.z0 + mq.z1) / 2,
    );
    const dome = add(
      new THREE.Mesh(
        new THREE.SphereGeometry(4, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2),
        M(0x2b8a6e, { roughness: 0.4 }),
      ),
      (mq.front + mq.back) / 2,
      mq.h,
      (mq.z0 + mq.z1) / 2,
    );
    dome.castShadow = true;
    for (let z = mq.z0 + 1.8; z < mq.z1 - 1; z += 2.6) {
      if (Math.abs(z - Y.clock.z) < 1.2) continue;
      const w = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.8), M(0x2f6f8f));
      w.position.set(mq.front + 0.02, 3, z);
      w.rotation.y = Math.PI / 2;
      g.add(w);
    }
    this.clock = makeClock();
    this.clock.position.set(Y.clock.x + 0.06, Y.clock.y, Y.clock.z);
    g.add(this.clock);
    // THE HOUSES: a row of flat-roofed houses behind the minaret (the 17:00 shadow lies on their roofs)
    const hs = Y.houses;
    const tints = [0xf1e3c8, 0xeedcc4, 0xf6ead6, 0xe9d8bb];
    const n = 4;
    for (let k = 0; k < n; k += 1) {
      const x0 = hs.back + ((hs.front - hs.back) * k) / n;
      const x1 = hs.back + ((hs.front - hs.back) * (k + 1)) / n;
      add(
        new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, hs.h, hs.z1 - hs.z0), M(tints[k])),
        (x0 + x1) / 2,
        hs.h / 2,
        (hs.z0 + hs.z1) / 2,
      );
    }
    for (let z = hs.z0 + 1.5; z < hs.z1 - 0.5; z += 3) {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.3), M(0x3b6e8f));
      w.position.set(hs.front + 0.02, 4.4, z);
      w.rotation.y = Math.PI / 2;
      g.add(w);
    }
    // THE SCHOOL'S WALL across the street, and the school behind it
    const W = Y.wall;
    add(
      new THREE.Mesh(new THREE.BoxGeometry(W.t, W.h, W.z1 - W.z0), M(0xf7efe0)),
      W.x + W.t / 2,
      W.h / 2,
      (W.z0 + W.z1) / 2,
    );
    add(
      new THREE.Mesh(new THREE.BoxGeometry(W.t + 0.12, 0.14, W.z1 - W.z0), M(0xb58a5a)),
      W.x + W.t / 2,
      W.h + 0.07,
      (W.z0 + W.z1) / 2,
    );
    add(new THREE.Mesh(new THREE.BoxGeometry(16, 8, 26), M(0xf3d9b1)), 38, 4, 0);
    const so = Y.south;
    add(
      new THREE.Mesh(new THREE.BoxGeometry(so.x1 - so.x0, so.h, 0.35), M(0xf1e3c8)),
      (so.x0 + so.x1) / 2,
      so.h / 2,
      so.z,
    );
    add(
      new THREE.Mesh(new THREE.BoxGeometry(so.x1 - so.x0, 0.1, 0.45), M(0x1f8a70)),
      (so.x0 + so.x1) / 2,
      so.h + 0.05,
      so.z,
    );
    this.labelW = makeLabel('W', { bg: 'rgba(29,78,216,0.92)', px: 20 });
    this.labelW.position.set(W.x - 0.25, 0.55, 1.0);
    g.add(this.labelW);
    // two palms at the yard's corners (their shadows are the map's: they carry no mathematics)
    for (const [x, z, s] of [
      [14.5, -9.5, 3],
      [-2.2, 11.5, 4],
    ]) {
      const p = makePalm(s, 6.5);
      p.position.set(x, 0, z);
      g.add(p);
    }
    this.colliders = [
      { x: 0, z: 0, r: 2.12 },
      { x: 14.5, z: -9.5, r: 0.5 },
      { x: -2.2, z: 11.5, r: 0.5 },
    ];

    // AMINA, her stick and her table
    this.kid = makeKid({ girl: true, scarf: 'lavender', outfit: 'teal', skin: 'wheat' });
    this.kid.group.userData.solid = true;
    this.kid.group.position.set(Y.amina.x, 0, Y.amina.z);
    this.kid.group.rotation.y = Math.PI;
    g.add(this.kid.group);
    this.kidLabel = makeLabel('أمينة', { bg: 'rgba(121,80,242,0.92)', px: 20 });
    this.kidLabel.position.set(0, 1.95, 0);
    this.kid.group.add(this.kidLabel);
    this.stick = makeStick(1.6);
    this.stick.castShadow = false;
    this.kid.group.add(this.stick); // in her hand while she waits
    this.stick.position.set(0.28, 0, 0.12);
    this.tableM = makeYardTable();
    this.tableM.position.set(Y.table.x, 0, Y.table.z);
    g.add(this.tableM);
    this.colliders.push({ x: Y.table.x, z: Y.table.z, r: 0.9 });
    // Amina holds her stick upright at its spot in the sun from the start (the statement's stick, its shadow)
    this.plantStick();

    // DRAWN SHADOWS — every one from the law, re-drawn when the sun moves
    this.sh = {
      ground: makeDrawnShadows('ground', 0),
      wall: makeDrawnShadows('wallX', W.x, -1),
      front: makeDrawnShadows('wallX', hs.front, 1),
      roof: makeDrawnShadows('ground', hs.h),
    };
    for (const s of Object.values(this.sh)) g.add(s);
    this.stickShadow = null;

    // the tape, the marks, the string, the ghost, the light
    this.tape = makeTapeMeasure();
    g.add(this.tape);
    this.marks = new THREE.Group();
    g.add(this.marks);
    this.string = makeLevelString();
    g.add(this.string);
    this.board = makeHoverboard();
    this.board.visible = false;
    this.board.scale.setScalar(0.7);
    g.add(this.board);
    this.ghostM = makeGhostStick(1.6, 1.2);
    this.ghostM.visible = false;
    g.add(this.ghostM);
    // the statement's letters stand on their points from the start, readable from every side (sprites drawn over all)
    this.labelE = makeLabel('E', { bg: 'rgba(29,78,216,0.92)', px: 20 });
    this.labelE.position.set(Y.wall.x - 0.35, this.law.STRING.up.at / 10 + 0.55, -0.4);
    this.labelK = makeLabel('K', { bg: 'rgba(29,78,216,0.92)', px: 20 });
    this.labelK.position.set(0, 0.5, 0);
    g.add(this.labelK);
    g.add(this.labelE);
    this.markE = makeMark(0xffd34d);
    this.markE.rotation.y = Math.PI / 2;
    this.markE.visible = false;
    g.add(this.markE);
    this.L = new THREE.Group();
    const ringL = new THREE.Mesh(
      new THREE.TorusGeometry(0.3, 0.05, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0x1d4ed8, depthTest: false, transparent: true, toneMapped: false }),
    );
    ringL.rotation.y = Math.PI / 2;
    ringL.renderOrder = 70;
    const window_ = new THREE.Mesh(
      new THREE.CircleGeometry(0.7, 28),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false }),
    );
    window_.rotation.y = Math.PI / 2;
    window_.position.x = half + 0.02;
    const lbl = makeLabel('L', { bg: 'rgba(29,78,216,0.92)', px: 20 });
    lbl.position.set(half + 0.3, 0.75, 0);
    this.L.add(ringL, window_, lbl);
    this.L.visible = false;
    g.add(this.L);
    this.tri = new THREE.Group();
    g.add(this.tri);
    this.beam = makeFlightBeam();
    this.beam.scale.set(0.42, 1, 0.42); // the pyramid's ring is 3,2 m: here it rings the 3 m shaft
    g.add(this.beam);
    this.mate = makeFlightBeam();
    this.mate.scale.set(0.36, 1, 0.36);
    this.mate.children[1].material = this.mate.children[1].material.clone();
    this.mate.children[1].material.color.set(0xf97316);
    g.add(this.mate);
    this.rayG = new THREE.Group();
    g.add(this.rayG);
    this.sunRays = new THREE.Group();
    g.add(this.sunRays);

    // THE STATEMENT'S NUMBERS on the things they measure (owner, 2026-11-29), its dimension lines, « ؟ » on the minaret
    this.statement = new THREE.Group();
    g.add(this.statement);
    const dimM = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    const D = this.law.DIMS;
    this.dimStreet = makeTape(D.street.a, D.street.b, 0.06, 0.02, dimM);
    this.dimWall = makeTape(D.wall.a, { ...D.wall.b, z: D.wall.b.z + 0.0001 }, 0.06, 0.06, dimM);
    g.add(this.dimStreet, this.dimWall);
    // one canvas width for « ؟ » and his number (a label's texture keeps its first width)
    this.labelKS = makeLabel(this.law.UNKNOWN, { ...LIGHT_LABEL(26), width: 340 });
    this.labelKS.position.set(half + 0.6, 13, 0.4);
    g.add(this.labelKS);
    // the lit points: one ring each, re-placed when the hour or Amina changes
    this.rings = new Map();
    this.drawShadows();
    this.drawLabels();
    this.placePoints();
  }

  /** The statement's labels at the hour (none of the hour's own while the sun moves). */
  drawLabels() {
    for (const c of [...this.statement.children]) this.statement.remove(c);
    const all = this.law.statementLabels(this.sweep ? null : this.hour, { amina: this.amina === true });
    for (const l of all) {
      const sp = makeLabel(l.text, LIGHT_LABEL(20));
      sp.position.set(l.at.x, l.at.y, l.at.z);
      sp.userData.statement = l.id;
      this.statement.add(sp);
    }
    this.dimWall.visible = !this.sweep && this.hour === 10;
  }
  /** The labels the screen places apart every frame (`labelDeclutter.js`): the most important stays on its point. */
  sceneLabels() {
    const letters = [this.labelS, this.labelW, this.labelE, this.labelK, ...this.L.children.filter((c) => c.isSprite)];
    return [
      { sprite: this.tape.userData.label, prio: 6 },
      { sprite: this.labelKS, prio: 5 },
      ...this.statement.children.map((sprite) => ({ sprite, prio: 4 })),
      // K is the centre of the minaret's base, INSIDE the shaft: a letter always read (never faded as hidden)
      ...letters.map((sprite) => ({ sprite, prio: 4, through: sprite === this.labelK })),
      { sprite: this.clock.userData.label, prio: 2 },
      { sprite: this.kidLabel, prio: 2, own: 'amina' },
    ];
  }
  people() {
    // her body from the waist up (what stands in sight above a counter or the yard's things), never the floor under her
    return [{ id: 'amina', obj: this.kid.group, box: KID_BOX }];
  }
  /**
   * AMINA FACES THE LENS when she is the focus (the polish): while he measures her stick or its shadow, or stands near
   * her, she steps round her stick to the side the camera looks from and faces it — the stick held upright in front of
   * her right hand, as before; her spot and the stick never move (the statement's stick stays where it is).
   */
  stepAmina(dt) {
    if (!this.amina) return;
    const Y = this.Y;
    const h = this.hold;
    const near =
      Math.hypot(this.game.hero.pos.x - this.O.x - Y.stick.x, this.game.hero.pos.z - this.O.z - Y.stick.z) < 5;
    const focus = (h?.kind === 'tape' && /^stick/.test(h.line.id)) || (near && !this.orbit.on);
    const cam = this.game.camera.position;
    const want = focus ? Math.atan2(cam.x - this.O.x - Y.stick.x, cam.z - this.O.z - Y.stick.z) : 0.25;
    this.kid.turn(want, dt);
    // the stick stays at her right, a little in front (its place in her frame when she faced 0,25)
    const a = this.kid.group.rotation.y;
    const right = { x: Math.cos(a), z: -Math.sin(a) };
    const front = { x: Math.sin(a), z: Math.cos(a) };
    this.kid.group.position.set(
      Y.stick.x - 0.255 * right.x - 0.375 * front.x,
      0,
      Y.stick.z - 0.255 * right.z - 0.375 * front.z,
    );
  }
  /** The texts of the statement's labels standing in the yard now (the walks read them: never an answer). */
  labels() {
    const letters = [this.labelS, this.labelW, this.labelE, this.labelK, ...(this.L.visible ? this.L.children : [])];
    return [...this.statement.children, this.labelKS, ...letters]
      .filter((sp) => sp?.isSprite && sp.visible)
      .map((sp) => sp.userData.text);
  }

  // ───────────────────────────── the sun and the shadows ─────────────────────────────
  get sun() {
    return this.sweep ? this.law.sunAt(this.sunT) : this.law.HOURS[this.hour];
  }
  sunVec() {
    const u = this.law.toSun(this.sun);
    return (this.sunV ??= new THREE.Vector3()).set(u.x, u.y, u.z);
  }
  drawShadows() {
    const s = this.law.shadows(this.sun);
    this.sh.ground.userData.set([...s.minaret.ground, ...s.wall.ground]);
    this.sh.wall.userData.set(s.minaret.wall);
    this.sh.front.userData.set(s.minaret.front);
    this.sh.roof.userData.set(s.minaret.roof);
    if (this.stickShadow) {
      this.group.remove(this.stickShadow);
      this.stickShadow.geometry.dispose();
      this.stickShadow = null;
    }
    if (this.amina) {
      const [[ax, az], [bx, bz]] = s.stick;
      const nx = -(bz - az);
      const nz = bx - ax;
      const l = Math.hypot(nx, nz) || 1;
      const w = 0.07;
      const pts = [
        { x: ax + (nx / l) * w, z: az + (nz / l) * w },
        { x: bx + (nx / l) * w * 0.6, z: bz + (nz / l) * w * 0.6 },
        { x: bx - (nx / l) * w * 0.6, z: bz - (nz / l) * w * 0.6 },
        { x: ax - (nx / l) * w, z: az - (nz / l) * w },
      ];
      this.stickShadow = makeGroundShadow(pts, 0.5);
      this.group.add(this.stickShadow);
    }
    this.drawSunRays();
  }
  /** The rays: amber lines from the sun's side through S and through the stick's top, to where their shadows end. */
  drawSunRays() {
    for (const c of [...this.sunRays.children]) {
      c.geometry.dispose();
      this.sunRays.remove(c);
    }
    if (!this.rays || this.sweep) return;
    const u = this.law.toSun(this.sun);
    const S = { x: 0, y: this.Y.spire.top, z: 0 };
    const hit = (p) => {
      // where the ray through p meets the ground or the wall (10:00) / the roofs (17:00)
      const t0 = p.y / u.y;
      let q = { x: p.x - u.x * t0, y: 0, z: p.z - u.z * t0 };
      if (u.x < 0 && q.x > this.Y.wall.x) {
        const t = (p.x - this.Y.wall.x) / u.x;
        q = { x: this.Y.wall.x, y: p.y - u.y * t, z: p.z - u.z * t };
      }
      if (u.x > 0 && q.x < this.Y.houses.front) {
        const t = (p.y - this.Y.houses.h) / u.y;
        q = { x: p.x - u.x * t, y: this.Y.houses.h, z: p.z - u.z * t };
      }
      return q;
    };
    const from = (p) => ({ x: p.x + u.x * 9, y: p.y + u.y * 9, z: p.z + u.z * 9 });
    this.sunRays.add(makeRay(from(S), hit(S), 0.05, 0xffb21e));
    if (this.amina) {
      const T = { x: this.Y.stick.x, y: 1.6, z: this.Y.stick.z };
      this.sunRays.add(makeRay(from(T), hit(T), 0.03, 0xffb21e));
    }
  }
  /** E at the clock: the sun sweeps to the other hour in 3 s, every shadow following. */
  turnClock() {
    if (this.sweep || this.hold) return;
    const to = this.hour === 10 ? 17 : 10;
    this.sweep = { from: this.sunT, to: to === 17 ? 1 : 0, t: 0, hour: to };
    // the whole yard from high up while the sun moves, and a moment after: every shadow turns, the minaret's lands
    this.sky = SWEEP + 2.6;
    this.turns = (this.turns ?? 0) + 1;
    this.drawLabels();
    this.say(to === 17 ? 'أمينة: نعود عند الساعة الخامسة؟' : 'أمينة: عدنا إلى الساعة العاشرة.');
    this.game.audio.play('star', 1);
    return new Promise((res) => {
      this.sweep.done = res;
    });
  }
  stepSweep(dt) {
    const s = this.sweep;
    s.t = Math.min(1, s.t + dt / SWEEP);
    const e = s.t < 0.5 ? 2 * s.t * s.t : 1 - (-2 * s.t + 2) ** 2 / 2;
    this.sunT = s.from + (s.to - s.from) * e;
    this.clock.userData.set(600 + 420 * this.sunT);
    this.drawShadows();
    if (s.t >= 1) {
      this.hour = s.hour;
      this.sweep = null;
      this.drawShadows();
      this.drawLabels();
      this.placePoints();
      this.publish();
      s.done?.();
    }
  }

  // ───────────────────────────── the lit points ─────────────────────────────
  points() {
    return this.law.litPoints(this.hour, { amina: this.amina === true, string: this.str.phase === 'tied' });
  }
  /** Re-places the interactables of the yard (the runtime's `addInteract`) and their rings. */
  placePoints() {
    const game = this.game;
    game.interactables = game.interactables.filter((it) => !this.its.includes(it));
    this.its = [];
    for (const r of this.rings.values()) this.group.remove(r);
    this.rings.clear();
    if (!this.mode.scene) return;
    const O = this.O;
    // the hand: while he holds the tape, the string or the ghost, E acts where he stands
    const hand = game.addInteract(
      0,
      0,
      () => (this.hold ? this.holdPrompt() : null),
      () => this.holdAct(),
      0.6,
      2.6,
    );
    this.handIt = hand;
    this.its.push(hand);
    for (const p of this.points()) {
      const it = game.addInteract(
        O.x + p.stand.x,
        O.z + p.stand.z,
        () => this.prompt(p),
        () => this.act(p),
        p.r,
        2.4,
      );
      this.its.push(it);
      const ring = makeLitRing(p.table ? 0xffc94d : 0x37e0ff, Math.min(0.8, p.r * 0.7));
      ring.position.set(p.stand.x, 0, p.stand.z);
      ring.userData.point = p;
      this.group.add(ring);
      this.rings.set(p.id, ring);
    }
  }
  /** His horizontal facing (unit), from the view he walks along. */
  facing() {
    const v = this.game.view ?? this.game.hero.yaw;
    return { x: Math.sin(v), z: Math.cos(v) };
  }
  pointLive(p) {
    if (this.sweep) return false;
    if (p.table) return this.mode.ready;
    if (p.ghost) return this.ghost.state === 'hand';
    return true;
  }
  prompt(p) {
    if (this.hold || !this.pointLive(p)) return null;
    const T = this.law.TEXT;
    if (p.call) return this.amina ? null : T.call;
    if (p.read) return T.read;
    if (p.clock) return this.hour === 10 ? T.clock17 : T.clock10;
    if (p.table) return T.table;
    if (p.ghost) return T.ghostString;
    if (p.takeGhost) return this.ghost.state === 'hand' ? null : this.ghost.state ? T.ghostAgain : T.ghostTake;
    // the world is a FREE sandbox (owner, 2026-11-29): every tool at any moment, the one he faces
    if (p.id === 'face' && this.ghost.state === 'hand') return T.ghostStreet;
    if (p.id === 'wallFoot' && this.str.phase !== 'tied' && this.facing().x < 0) return T.stringTake;
    const line = this.law.facedLine(p, this.facing());
    return line ? `${T.take}: ${line.label.replace(/\$/g, '')}` : null;
  }
  act(p) {
    if (this.hold || !this.pointLive(p)) return;
    this.idle = 0;
    if (p.call) return this.amina ? undefined : this.callAmina();
    if (p.read) return this.write(p.read, this.law.TEXT.readSay);
    if (p.clock) return this.turnClock();
    if (p.table) {
      this.table += 1;
      this.game.audio.play('star', 2);
      return this.publish();
    }
    if (p.ghost) return this.layGhost('string');
    if (p.takeGhost) return this.ghost.state === 'hand' ? undefined : this.takeGhost();
    if (p.id === 'face' && this.ghost.state === 'hand') return this.layGhost('street');
    if (p.id === 'wallFoot' && this.str.phase !== 'tied' && this.facing().x < 0) return this.takeString();
    const line = this.law.facedLine(p, this.facing());
    if (!line) return;
    if (line.refuse) {
      this.game.audio.play('hit');
      return this.say(this.law.SAY[line.refuse]);
    }
    return this.takeTape(line);
  }
  /** E at the spot in the sun: « أمينة، هنا » — she walks there and holds her stick upright; its shadow appears. */
  async callAmina() {
    const Y = this.Y;
    this.say(this.law.TEXT.called);
    this.amina = 'walking';
    this.placePoints();
    const k = this.kid.group;
    const a = k.position.clone();
    const b = new THREE.Vector3(Y.stick.x - 0.34, 0, Y.stick.z - 0.3);
    k.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
    this.walking = true;
    await this.game.tween(1.6, (e) => k.position.lerpVectors(a, b, e));
    this.walking = false;
    k.rotation.y = 0.25;
    this.kid.pose('hold');
    this.group.add(this.stick);
    this.stick.position.set(Y.stick.x, 0.8, Y.stick.z);
    this.amina = true;
    this.game.colliders.push({ x: this.O.x + Y.stick.x - 0.34, z: this.O.z + Y.stick.z - 0.3, r: 0.35 });
    this.drawShadows();
    this.drawLabels();
    this.placePoints();
    this.publish();
  }
  /** Amina stands at her spot with her stick (from the start: nothing has to be done for the statement's numbers). */
  plantStick() {
    const Y = this.Y;
    this.kid.group.position.set(Y.stick.x - 0.34, 0, Y.stick.z - 0.3);
    this.kid.group.rotation.y = 0.25;
    this.kid.pose('hold');
    this.group.add(this.stick);
    this.stick.position.set(Y.stick.x, 0.8, Y.stick.z);
    this.amina = true;
    this.colliders.push({ x: Y.stick.x - 0.34, z: Y.stick.z - 0.3, r: 0.35 });
  }
  /** Amina stands at her spot with her stick, at once (a resumed mission). */
  aminaAt() {
    const Y = this.Y;
    this.kid.group.position.set(Y.stick.x - 0.34, 0, Y.stick.z - 0.3);
    this.kid.group.rotation.y = 0.25;
    this.kid.pose('hold');
    this.group.add(this.stick);
    this.stick.position.set(Y.stick.x, 0.8, Y.stick.z);
    this.amina = true;
    this.game.colliders.push({ x: this.O.x + Y.stick.x - 0.34, z: this.O.z + Y.stick.z - 0.3, r: 0.35 });
  }

  // ───────────────────────────── the tape ─────────────────────────────
  takeTape(line) {
    this.hold = {
      kind: 'tape',
      line,
      s: slide({
        id: line.id,
        from: line.from,
        dir: line.dir,
        max: line.max,
        top: Math.max(6, line.max / 5),
        step: 0.1,
      }),
    };
    this.game.audio.play('pick');
    this.drawMarks(line);
    this.tape.visible = true;
    this.publish();
  }
  drawMarks(line) {
    for (const c of [...this.marks.children]) this.marks.remove(c);
    for (const k of line.marks) {
      const m = makeMark();
      const p = slidePoint({ from: line.from, dir: line.dir, step: 0.1 }, k.at);
      m.position.set(p.x, p.y + (line.kind === 'ground' ? 0.06 : 0), p.z);
      if (line.kind === 'ground') m.rotation.x = Math.PI / 2;
      else m.rotation.y = line.face.x ? Math.PI / 2 : 0;
      this.marks.add(m);
    }
  }
  holdPrompt() {
    const T = this.law.TEXT;
    const h = this.hold;
    if (h.kind === 'tape') return h.line.marks.some((k) => k.at === knotsOf(h.s)) ? T.tie : T.putDown;
    if (h.kind === 'string') return h.phase === 'up' ? T.stringTieE : T.stringTieFace;
    return null;
  }
  holdAct() {
    const h = this.hold;
    if (!h) return;
    this.idle = 0;
    if (h.kind === 'tape') {
      const r = this.law.tieAt(h.line, knotsOf(h.s));
      if (r.tied) {
        const a = h.line.from;
        const b = slidePoint(h.s);
        const up = h.line.kind === 'up';
        const ox = up ? -h.line.face.x * 0.14 : 0;
        const oz = up ? -h.line.face.z * 0.14 : 0;
        const laid = makeLaidTape(
          { x: a.x + ox, y: a.y + 0.03, z: a.z + oz },
          { x: b.x + ox, y: b.y + 0.03, z: b.z + oz },
        );
        this.group.add(laid);
        this.laid.get(r.datum.id)?.removeFromParent();
        this.laid.set(r.datum.id, laid);
        this.release();
        // the tape CHECKS a number of the statement (owner, 2026-11-29): nothing is written, the world says it agrees
        const known = this.law.IN_STATEMENT.includes(r.datum.id);
        this.checkedIds = [...new Set([...(this.checkedIds ?? []), r.datum.id])];
        this.game.audio.play('gate');
        this.say(known ? this.law.checked(r.datum) : this.law.TEXT.read10(r.datum), 'good');
      } else {
        this.release();
        this.say(r.say);
      }
      return;
    }
    if (h.kind === 'string') this.stringAct();
  }
  /** « اترك » (the HUD's button, or E off a mark): what he holds goes back, nothing is written. */
  putDown() {
    if (!this.hold) return;
    if (this.hold.kind === 'ghost') {
      this.ghost.state = 'hand';
      this.ghostM.visible = false;
    }
    if (this.hold.kind === 'string' && this.str.phase !== 'tied') {
      this.str.phase = 'none';
      this.string.visible = false;
    }
    this.release();
  }
  release() {
    this.hold = null;
    this.tape.visible = false;
    for (const c of [...this.marks.children]) this.marks.remove(c);
    this.board.visible = false;
    const h = this.game.hero;
    h.pos.y = 0;
    h.grounded = true;
    this.publish();
  }
  write(datum, sentence) {
    if (!this.data.some((d) => d.id === datum.id)) this.data = [...this.data, datum];
    else this.data = this.data.map((d) => (d.id === datum.id ? datum : d));
    this.game.audio.play('gate');
    this.game.robot.cheer();
    this.say(sentence, 'good');
  }
  say(text, tone = 'fact') {
    this.factId += 1;
    this.fact = { text, tone, id: this.factId };
    this.publish();
  }

  // ───────────────────────────── the level string (step 6) ─────────────────────────────
  takeString() {
    this.str = { phase: 'up', h: 1.2 };
    this.hold = { kind: 'string', phase: 'up' };
    this.board.visible = true;
    this.string.visible = true;
    this.markE.visible = true;
    this.say(this.law.TEXT.stringUp);
  }
  stringAct() {
    const law = this.law;
    const W = this.Y.wall.x;
    const s = this.str;
    if (this.hold.phase === 'up') {
      if (Math.round(s.h * 10) !== law.STRING.up.at) return this.say(law.STRING.say.notE);
      this.hold.phase = 'level';
      s.phase = 'level';
      s.pos = 0;
      this.hold.s = slide({
        id: 'string',
        from: { x: W, y: s.h, z: 0 },
        dir: { x: -1, y: 0, z: 0 },
        max: law.STRING.level.max,
        top: 30,
        step: 0.1,
      });
      this.game.audio.play('pick');
      return this.say(law.TEXT.stringLevel);
    }
    if (knotsOf(this.hold.s) !== law.STRING.level.max) return this.say(law.STRING.say.notFace);
    s.phase = 'tied';
    this.L.position.set(0, s.h, 0);
    this.L.visible = true;
    this.hold = null;
    this.board.visible = false;
    const hero = this.game.hero;
    hero.pos.set(this.O.x + this.Y.shaft.half + 1.2, 0, this.O.z - 0.9);
    this.game.audio.play('gate');
    this.placePoints();
    this.say(law.TEXT.stringTied, 'good');
  }
  stepString(dt) {
    const W = this.Y.wall.x;
    const s = this.str;
    const inp = this.game.input;
    if (this.hold.phase === 'up') {
      // ↑ ↓ move him up and down the wall's line, 0,1 m a press (a key held keeps going)
      const ax = inp.axis().y;
      s.hold = Math.abs(ax) > 0.5 ? (s.hold ?? 0) + dt : 0;
      if (Math.abs(ax) > 0.5 && (s.hold === dt || s.hold > 0.3)) {
        s.acc = (s.acc ?? 0) + (s.hold === dt ? 1 : dt * 8);
        while (s.acc >= 1) {
          s.acc -= 1;
          s.h = Math.max(1.2, Math.min(4, Math.round((s.h + Math.sign(ax) * 0.1) * 10) / 10));
        }
      } else if (!Math.abs(ax)) s.acc = 0;
      inp.take('left');
      inp.take('right');
      this.string.userData.set({ x: W, y: s.h, z: 0 }, { x: W - 0.3, y: s.h, z: 0 });
      if (s.h !== this.lastH) {
        this.lastH = s.h;
        this.publish();
      }
      this.markE.position.set(W - 0.03, this.law.STRING.up.at / 10, 0);
      this.placeZeroAt(W - 0.55, s.h, -0.35);
      this.game.view = -Math.PI / 2;
      return;
    }
    let sl = this.hold.s;
    if (inp.take('left')) sl = slideTap(sl, 1);
    if (inp.take('right')) sl = slideTap(sl, -1);
    const ax = inp.axis().x;
    sl = slideStep(sl, Math.abs(ax) > 0.5 ? -Math.sign(ax) : 0, dt);
    this.hold.s = sl;
    const p = slidePoint(sl);
    this.string.userData.set({ x: W, y: s.h, z: 0 }, p);
    this.placeZeroAt(p.x + 0.45, s.h, -0.45);
    this.game.view = -Math.PI / 2;
    if (knotsOf(sl) !== this.lastKnots) {
      this.lastKnots = knotsOf(sl);
      this.publish();
    }
  }
  /** Zero on his board with his hand at `hand` m (his hand is 0,9 m above his feet at his full size). */
  placeZeroAt(x, hand, z) {
    const hero = this.game.hero;
    const y = Math.max(0, hand - 0.9 * ZERO);
    hero.pos.set(this.O.x + x, y, this.O.z + z);
    hero.vel.set(0, 0, 0);
    hero.grounded = true;
    this.board.visible = y > 0.05;
    this.board.position.set(x, y + 0.02, z);
    this.board.rotation.y = Math.PI / 2;
  }

  // ───────────────────────────── the ghost of the stick's triangle (step 6) ─────────────────────────────
  takeGhost() {
    this.ghost = { state: 'hand', s: null, on: null };
    this.ghostM.visible = false;
    this.tri.clear();
    this.game.audio.play('pick');
    this.placePoints();
    this.say(this.law.TEXT.ghostTaken);
  }
  layGhost(on) {
    const l = this.law.ghostLine(on);
    this.ghost = { state: on, on, s: slide({ id: 'ghost', from: l.from, dir: l.dir, max: l.max, top: 30, step: 0.1 }) };
    this.hold = { kind: 'ghost', on };
    this.ghostM.visible = true;
    this.game.audio.play('pick');
    this.publish();
  }
  stepGhost(dt) {
    const inp = this.game.input;
    let sl = this.ghost.s;
    // ← → : he faces the wall (+x): right is towards the wall
    if (inp.take('left')) sl = slideTap(sl, -1);
    if (inp.take('right')) sl = slideTap(sl, 1);
    const ax = inp.axis().x;
    sl = slideStep(sl, Math.abs(ax) > 0.5 ? Math.sign(ax) : 0, dt);
    this.ghost.s = sl;
    const p = slidePoint(sl);
    this.ghostM.position.set(p.x, p.y, p.z);
    const on = this.ghost.on;
    this.placeZeroAt(p.x - 0.2, on === 'string' ? p.y + 0.4 : 0.9, -0.8);
    this.game.view = Math.PI / 2;
    if (knotsOf(sl) !== this.lastKnots) {
      this.lastKnots = knotsOf(sl);
      this.publish();
    }
    const v = this.law.ghostVerdict(on, knotsOf(sl));
    if (v === on) return;
    if (v === 'wall') {
      this.ghost.state = 'wall';
      this.hold = null;
      this.board.visible = false;
      this.game.audio.play('hit');
      this.placePoints();
      return this.say(this.law.GHOST_SAY.wall);
    }
    if (v === 'on-E') this.ghostOnE();
  }
  ghostOnE() {
    this.ghost.state = 'on-E';
    this.hold = null;
    this.board.visible = false;
    const hero = this.game.hero;
    hero.pos.set(this.O.x + 15, 0, this.O.z - 1.6);
    const Y = this.Y;
    const E = { x: Y.wall.x, y: this.law.STRING.up.at / 10, z: 0 };
    const S = { x: 0, y: Y.spire.top, z: 0 };
    const L = { x: 0, y: E.y, z: 0 };
    this.drawTriangle(S, L, E);
    this.game.audio.play('success');
    this.game.robot.cheer();
    this.placePoints();
    this.say(this.law.TEXT.ghostOnE, 'good');
  }
  drawTriangle(S, L, E) {
    this.tri.clear();
    const mat = new THREE.MeshBasicMaterial({
      color: 0x1d4ed8,
      depthTest: false,
      transparent: true,
      opacity: 0.9,
      toneMapped: false,
    });
    const seg = (a, b, w = 0.07) => {
      const m = makeTape(a, b, w, w, mat);
      m.renderOrder = 65;
      this.tri.add(m);
    };
    seg(S, L);
    seg(L, E);
    this.tri.add(makeRay(S, E, 0.06, 0xffb21e));
    // (LE) ∥ (KW): the same double tick on both
    const tick = (x, y) => {
      for (const d of [-0.12, 0.12]) {
        const t = makeTape(
          { x: x + d - 0.1, y: y - 0.18, z: 0 },
          { x: x + d + 0.1, y: y + 0.18, z: 0 },
          0.04,
          0.04,
          mat,
        );
        t.renderOrder = 66;
        this.tri.add(t);
      }
    };
    tick((L.x + E.x) / 2, L.y);
    tick((Y_HALF(this) + E.x) / 2, 0.05);
    this.labelE.position.set(E.x - 0.35, E.y + 0.55, -0.4);
    this.labelE.visible = true;
  }

  // ───────────────────────────── the built verdicts (`run`) ─────────────────────────────
  /**
   * What a paper step builds: `{ ray: KS }` his light at KS inside the minaret and its 10:00 ray (→ the law's verdict);
   * `{ gallery: true }` the gallery lit under his light; `{ classmate: KS }` the classmate's light; `{ hour: 17 }` the clock
   * turned to show the hour, then back.
   */
  async run(spec) {
    const law = this.law;
    this.orbit.on = false; // what his answer builds is shown by the mission's own shot
    this.shot = 'verdict';
    if (spec.hour) {
      const was = this.hour;
      if (this.hour !== spec.hour) await this.turnClock();
      await this.game.wait(2.4);
      if (was !== this.hour) await this.turnClock();
      this.shot = null;
      return { hour: spec.hour };
    }
    if (spec.ray != null) {
      if (this.hour !== 10) await this.turnClock();
      const v = law.rayVerdict(spec.ray);
      const H = law.num(spec.ray);
      this.beam.visible = true;
      this.game.audio.play('star', 1);
      await this.game.tween(1.6, (e) => this.beam.userData.set(Math.max(0.01, H * e)));
      const end = { x: law.num(v.x), y: law.num(v.y), z: 0 };
      this.rayG.clear();
      const ray = makeRay({ x: 0, y: H, z: 0 }, end, 0.08, 0xffb21e);
      this.rayG.add(ray);
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 14, 10),
        new THREE.MeshBasicMaterial({
          color: v.on === 'on-E' ? 0x2fe37a : 0xff9f1c,
          toneMapped: false,
          depthTest: false,
        }),
      );
      dot.renderOrder = 70;
      dot.position.set(end.x - 0.1, end.y + 0.02, end.z);
      this.rayG.add(dot);
      if (v.on === 'on-E') {
        this.markE.visible = true;
        this.markE.position.set(this.Y.wall.x - 0.03, law.STRING.up.at / 10, 0);
        this.game.audio.play('success');
      } else this.game.audio.play('hit');
      this.built.ray = v.on;
      // then close on the wall: where his ray lands beside E (0,5 m reads only from near)
      this.shot = 'landing';
      this.labelKS.userData.set(this.law.lengthText(spec.ray));
      this.labelKS.position.y = Math.min(H, 26) * 0.5;
      this.publish();
      await this.game.wait(2.2);
      return v; // the close shot stays while the paper is folded on the verdict (until the mode changes)
    }
    if (spec.gallery) {
      this.shot = 'gallery';
      await this.game.tween(1, (e) => (this.galleryGlow.material.opacity = 0.9 * e));
      await this.game.wait(1.6);
      return { gallery: true }; // the shot stays on the gallery while the paper is folded on it
    }
    if (spec.classmate != null) {
      this.shot = 'gallery';
      const H = law.num(spec.classmate);
      this.mate.visible = true;
      this.mate.position.set(0.35, 0, 0);
      await this.game.tween(1.4, (e) => this.mate.userData.set(Math.max(0.01, H * e)));
      this.galleryGlow.material.opacity = 0.9;
      await this.game.wait(1.8);
      return { classmate: true };
    }
    this.shot = null;
    return null;
  }

  // ───────────────────────────── the runner's side ─────────────────────────────
  /** The runner says whether the scene is open (Zero walks), which act is live, and whether the table opens. */
  setMode({ scene, act = null, ready = false, lit = null }) {
    const was = this.mode.scene;
    const fresh = scene && act !== this.mode.act;
    this.mode = { scene, act, ready, lit };
    if (scene) this.shot = null;
    if (fresh) {
      // a new act: the world's last sentence was about the one before; he faces the minaret again
      this.fact = null;
      if (was) this.faceYard();
    }
    this.tableM.userData.glow(ready);
    if (!scene && this.hold) this.putDown();
    if (scene && !was) this.enter();
    this.placePoints();
    this.publish();
  }
  /** The scene opens: Zero stands in the yard facing the street, the camera shows the yard first. */
  enter() {
    const hero = this.game.hero;
    if (!this.entered) {
      hero.pos.set(this.O.x + this.Y.table.x + 2.2, 0, this.O.z + this.Y.table.z - 3.2);
      this.game.view = Math.PI * 0.82;
      hero.yaw = this.game.view;
      this.entered = true;
      this.establish = 2.2;
    }
    hero.vel.set(0, 0, 0);
    hero.grounded = true;
    this.idle = 0;
  }
  faceYard() {
    const h = this.game.hero.pos;
    const a = Math.atan2(this.O.x + 4 - h.x, this.O.z - h.z);
    this.game.view = a;
    this.game.hero.yaw = a;
    this.game.keyTurn = { view: a, way: 0, held: 0 };
  }
  walkable(x, z) {
    const g = this.Y.ground;
    const lx = x - this.O.x;
    const lz = z - this.O.z;
    return lx >= g.x0 && lx <= g.x1 && lz >= g.z0 && lz <= g.z1;
  }
  /** What the half-way save keeps of the yard, and how a resumed mission rebuilds it. */
  snapshot() {
    return {
      hour: this.hour,
      amina: this.amina === true,
      data: this.data,
      string: this.str.phase === 'tied',
      ghost: this.ghost.state === 'on-E' ? 'on-E' : null,
      turns: this.turns ?? 0,
    };
  }
  restore(snap) {
    if (!snap) return;
    this.hour = snap.hour === 17 ? 17 : 10;
    this.sunT = this.hour === 17 ? 1 : 0;
    this.clock.userData.set(this.hour * 60);
    if (snap.amina && !this.amina) this.aminaAt();
    this.data = [...(snap.data ?? [])];
    if (snap.string) {
      this.str.phase = 'tied';
      this.str.h = this.law.STRING.up.at / 10;
      this.string.visible = true;
      this.string.userData.set(
        { x: this.Y.wall.x, y: this.str.h, z: 0 },
        { x: this.Y.shaft.half, y: this.str.h, z: 0 },
      );
      this.L.position.set(0, this.str.h, 0);
      this.L.visible = true;
    }
    if (snap.ghost === 'on-E') {
      this.ghostM.visible = true;
      const l = this.law.ghostLine('string');
      const p = slidePoint({ from: l.from, dir: l.dir, step: 0.1 }, l.max);
      this.ghostM.position.set(p.x, p.y, p.z);
      this.ghost = { state: 'on-E', on: 'string', s: null };
      const E = { x: this.Y.wall.x, y: this.str.h, z: 0 };
      this.drawTriangle({ x: 0, y: this.Y.spire.top, z: 0 }, { x: 0, y: E.y, z: 0 }, E);
    }
    this.turns = snap.turns ?? 0;
    this.drawShadows();
    this.drawLabels();
    this.placePoints();
    this.publish();
  }
  toggleRays() {
    this.rays = !this.rays;
    this.drawSunRays();
    this.publish();
  }
  publish() {
    const h = this.hold;
    let tape = null;
    if (h?.kind === 'tape') tape = { id: h.line.id, read: this.law.write10(knotsOf(h.s)) };
    this.game.set({
      sceneSet: {
        on: this.mode.scene,
        hour: this.sweep ? null : this.hour,
        sunT: this.sunT,
        amina: this.amina === true,
        data: this.data,
        tape,
        hold: h?.kind ?? null,
        fact: this.fact,
        ghost: this.ghost.state,
        string: this.str.phase,
        table: this.table,
        ready: this.mode.ready,
        ray: this.built.ray,
        rays: this.rays,
        idle: Math.floor(this.idle),
        turns: this.turns ?? 0,
        checked: this.checkedIds ?? [],
        orbit: { on: Boolean(this.orbit?.on), turned: Boolean(this.orbit?.turned), yaw: this.orbit?.yaw ?? 0 },
        spot: this.spotT > 0 ? this.spotId : null,
        // where the string and the ghost stand now (marks of 0,1 m; the string's height in metres) — for the walks' eyes
        stringH: this.str.phase === 'up' ? Math.round(this.str.h * 10) / 10 : null,
        stringAt: h?.kind === 'string' && h.s ? knotsOf(h.s) : null,
        ghostAt: this.ghost.s ? knotsOf(this.ghost.s) : null,
      },
    });
  }

  // ───────────────────────────── each frame ─────────────────────────────
  step(dt, ph) {
    if (this.sweep) this.stepSweep(dt);
    this.stepSpot(dt);
    if (this.establish > 0) this.establish -= dt;
    if (this.sky > 0) this.sky -= dt;
    const t = this.game.time;
    for (const r of this.rings.values()) {
      const p = r.userData.point;
      r.visible = this.mode.scene && this.pointLive(p) && !this.hold && Boolean(this.prompt(p));
      r.userData.animate(t);
    }
    this.kid.update(dt, { speed: this.walking ? 1 : 0 });
    this.stepAmina(dt);
    if (this.handIt) {
      this.handIt.x = this.game.hero.pos.x;
      this.handIt.z = this.game.hero.pos.z;
    }
    if (this.orbit.on && ph === 'play' && !this.hold && Math.abs(this.game.input.axis().y) > 0.5) this.resetView();
    if (ph === 'play' && this.mode.scene && !this.hold) {
      this.idle += dt;
      if (Math.floor(this.idle) % 10 === 0 && Math.floor(this.idle) !== this.idleSent) {
        this.idleSent = Math.floor(this.idle);
        this.publish();
      }
    }
    if (ph !== 'play' || !this.hold) return;
    if (this.hold.kind === 'string') return this.stepString(dt);
    if (this.hold.kind === 'ghost') return this.stepGhost(dt);
    const h = this.hold;
    const inp = this.game.input;
    // HIS SLIDE IS THE LENGTH (`kit/slide.js`): a tap is 0,1 m, a key held goes faster and faster
    const sign = h.line.kind === 'up' ? 1 : this.slideSign(h.line);
    let s = h.s;
    if (inp.take('left')) s = slideTap(s, -sign);
    if (inp.take('right')) s = slideTap(s, sign);
    const ax = inp.axis().x;
    s = slideStep(s, Math.abs(ax) > 0.5 ? Math.sign(ax) * sign : 0, dt);
    h.s = s;
    const p = slidePoint(s);
    const knots = knotsOf(s);
    const read = this.law.write10(knots);
    // a rising tape is drawn a hand in front of what it measures (towards him), never inside the stick or the wall
    const f = h.line.face;
    const lift = h.line.kind === 'up' ? { x: -f.x * 0.14, z: -f.z * 0.14 } : { x: 0, z: 0 };
    const from = { x: h.line.from.x + lift.x, y: h.line.from.y, z: h.line.from.z + lift.z };
    const end =
      h.line.kind === 'up' ? { x: p.x + lift.x, y: Math.max(0.01, p.y), z: p.z + lift.z } : { x: p.x, y: 0.04, z: p.z };
    this.tape.userData.set(from, end, `${read} m`);
    const hero = this.game.hero;
    hero.vel.set(0, 0, 0);
    if (h.line.kind === 'ground') {
      const side = h.line.side ?? { x: 0, z: -0.7 };
      // he walks with the end, half a step behind it (never on the thing the line ends at)
      const back = Math.min(0.6, (knots / 10) * 0.5);
      hero.pos.set(this.O.x + p.x - h.line.dir.x * back + side.x, 0, this.O.z + p.z - h.line.dir.z * back + side.z);
      this.game.view = Math.atan2(h.line.dir.x, h.line.dir.z);
    }
    if (knots !== this.lastKnots) {
      this.lastKnots = knots;
      this.publish();
    }
  }
  /** On a ground line, → moves the end towards the screen's right — the right of the lens that frames the line now. */
  slideSign(line) {
    const c = this.cam;
    if (!c) return 1;
    const fx = c.look.x - c.pos.x;
    const fz = c.look.z - c.pos.z;
    // the screen's right, on the ground: (−f.z, f.x)
    const d = line.dir.x * -fz + line.dir.z * fx;
    return d >= 0 ? 1 : -1;
  }
  /** The camera: the yard first, then behind Zero; a held line is framed whole; a verdict shows the minaret and the wall. */
  camera(ph) {
    const O = this.O;
    const c = (this.cam ??= { pos: new THREE.Vector3(), look: new THREE.Vector3() });
    if (this.orbit.on) {
      const o = this.orbit;
      const C = o.at ?? this.orbitCentre();
      // never behind the mosque and the houses (gate B, note 6: a grey wall and the dome, the labels over nothing): the
      // lens stays in front of their façade (x > −2 in the yard's frame); a turn into that side stops at its edge
      const lim = -Math.min(1, (C.x - this.O.x + 2) / Math.max(1e-3, Math.cos(o.pitch) * o.dist));
      if (Math.sin(o.yaw) < lim) {
        const y = ((((o.yaw + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
        const a = Math.asin(lim);
        o.yaw = y > -Math.PI / 2 ? a : -Math.PI - a;
      }
      c.pos.set(
        C.x + Math.sin(o.yaw) * Math.cos(o.pitch) * o.dist,
        C.y + Math.sin(o.pitch) * o.dist,
        C.z + Math.cos(o.yaw) * Math.cos(o.pitch) * o.dist,
      );
      c.look.copy(C);
      return { pos: c.pos, look: c.look, k: 9 };
    }
    if (this.sky > 0) {
      c.pos.set(O.x + 15, 25, O.z + 27);
      c.look.set(O.x - 7, 1.5, O.z - 1);
      return { pos: c.pos, look: c.look, k: 2 };
    }
    if (this.shot === 'gallery') {
      c.pos.set(O.x + 17, 15, O.z + 25);
      c.look.set(O.x, 22.4, O.z);
      return { pos: c.pos, look: c.look, k: 2.2 };
    }
    if (this.shot === 'landing') {
      c.pos.set(O.x + 11.5, 3.6, O.z + 8.5);
      c.look.set(O.x + 17.6, 2.2, O.z);
      return { pos: c.pos, look: c.look, k: 2.4 };
    }
    if (this.shot === 'verdict' || ph !== 'play' || this.establish > 0) {
      c.pos.set(O.x + 8.5, 9.5, O.z + 31);
      c.look.set(O.x + 7.5, 8.2, O.z);
      return { pos: c.pos, look: c.look, k: 2.2 };
    }
    const h = this.game.hero.pos;
    const hold = this.hold;
    if (hold?.kind === 'tape' && hold.line.kind === 'up') {
      // a line that rises is framed whole with what it measures: a stick from its side, a wall or a stair from the front
      const f = hold.line.face;
      const a = hold.line.from;
      const top = Math.max(1, ...hold.line.marks.map((k) => k.at / 10));
      const d = 3.2 + top * 1.3;
      const free = hold.line.id === 'stick';
      const n = Math.abs(f.x) > 0.5 ? { x: 0, z: 1 } : { x: 1, z: 0 };
      // the stick: from the side and a little behind it (Zero stands in front of it: never between the lens and the stick)
      const bx = free ? n.x * d * 0.85 + f.x * d * 0.5 : -f.x * d + n.x * d * 0.45;
      const bz = free ? n.z * d * 0.85 + f.z * d * 0.5 : -f.z * d + n.z * d * 0.45;
      c.pos.set(O.x + a.x + bx, 0.9 + top * 0.6, O.z + a.z + bz);
      c.look.set(O.x + a.x, top * 0.5, O.z + a.z);
      return { pos: c.pos, look: c.look, k: 3 };
    }
    if (hold?.kind === 'tape' && hold.line.kind === 'ground') {
      // a line on the ground is framed whole from the south side of the yard, a little above
      const a = hold.line.from;
      const L = hold.line.max / 10;
      const mid = { x: a.x + (hold.line.dir.x * L) / 2, z: a.z + (hold.line.dir.z * L) / 2 };
      const d = Math.max(6.5, L * 0.8);
      const along = Math.abs(hold.line.dir.x) > 0.5;
      c.pos.set(O.x + mid.x + (along ? 0 : d * 0.75), 3.5 + L * 0.38, O.z + mid.z + (along ? d : d * 0.6));
      c.look.set(O.x + mid.x, 0.4, O.z + mid.z);
      return { pos: c.pos, look: c.look, k: 3 };
    }
    if (hold?.kind === 'string' || hold?.kind === 'ghost' || this.ghost.state === 'on-E') {
      c.pos.set(O.x + 10, 6, O.z + 17);
      c.look.set(O.x + 10, 3.6, O.z);
      return { pos: c.pos, look: c.look, k: 2.6 };
    }
    // behind and above Zero (1,5 m here): he stands low in the picture, the yard is the subject
    const d = this.game.camDir;
    c.pos.set(h.x - d.x * 9.6, 5.6, h.z - d.y * 9.6);
    c.look.set(h.x + d.x * 5, 1.9, h.z + d.y * 5);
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
    this.game.robot.group.scale.setScalar(this.robotScale);
    this.group.removeFromParent();
    this.group.traverse((o) => {
      o.geometry?.dispose?.();
    });
  }
}
const Y_HALF = (set) => set.Y.shaft.half;
/** The statement's numbers in the world: the paper's own colours (light), readable on stone and sand. */
const LIGHT_LABEL = (px) => ({ bg: 'rgba(255,250,236,0.96)', fg: '#1c2437', px });
