/**
 * « جزيرة المهمّات » — THE WORLD OF A UNIT'S LAST LESSON (« أدمج تعلّماتي », `INTEGRATION_LESSON_PLAN.md` §4): one island,
 * the oasis depot, and nothing to forge. The lesson gives its missions as DATA (`lesson.missions`); this world shows
 * them from the island's home, plays the one he opens (the scenes are the depot's: `divisorIsles/Depot.js`), keeps
 * what he finished (stars, coins) in his save, and opens the lesson's exam sitting (the bank, the kit's screen).
 * It names no lesson. The robot does not walk here: the island is the stage of the missions.
 *
 * `lesson.backdrop: 'nile'` (unit 9, B11): no depot is built — a STATIC Nile stands behind the missions (the river and its
 * two banks, palms, three stepped pyramids on the far bank, the physical sky: the exports of `nilePyramids/scenery.js`,
 * imported and never edited). The robot and the camera then take the bank's spot (`spot`); every use of the depot goes
 * through `this.depot?.`. A mission whose scene is `{ kind: 'figure' }` (B5) never touches the 3D: no crates, no plot.
 */
import * as THREE from 'three';
import { WorldRuntime } from '../kit/WorldRuntime';
import { Depot } from '../divisorIsles/Depot';
import { glow, makeHoverboard } from '../engine/builders';
import { makeGround, makePalm, makePhysicalSky, makeStepPyramid, RIVER_W } from '../nilePyramids/scenery';
import { SETS } from './sets';
import { LabelDeclutter } from './labelDeclutter';

const SKY = [0x3a8dff, 0xcfeeff, 0xfff6e6, 2.6, 1.0, 0];
const MISSION_PAN = new THREE.Vector3(0, 2.4, 3.2); // the notebook and the paper stand on the two sides
const CENTRE = { x: -340, z: 280 };
// « سباق الأعداد »: the rail of light, out at sea beside the island. The robot stays at RUN.x; the gates come to him.
// The lanes, the gap between two gates and the hearts are those of lesson 1's run (`divisorIsles/logic.js › DASH`).
const RUN = { x: CENTRE.x - 10, z: CENTRE.z + 60, y: 0.3, lanes: [-2.5, 0, 2.5], gap: 34, hearts: 3, pause: 2.4 };
const laneZ = (lane) => RUN.z + RUN.lanes[lane];
// faster than lesson 1's run from the first gate (owner, 2026-11-20: « the game is too slow »), and it keeps rising
const speedOf = (level, score) => Math.min(17, 10.5 + 0.7 * (level - 1) + 0.05 * score);
// THE NILE BACKDROP: the near bank's edge 30 m in front of the robot (who stands at CENTRE), the river across the view,
// the pyramids on the far bank. The scenery's own frame (the river along z, the east bank x ≥ 0) is turned a quarter so
// that the camera looks across it (-z). Its light: the pyramids world's sky and a fixed afternoon sun behind the camera.
const NILE_AT = { x: CENTRE.x, z: CENTRE.z - 30 };
const NILE_SKY = [0xa9c4dd, 0xe6cfa2, 0xfff0d6, 4.4, 0.35, 0]; // the values of `nilePyramids/Game.js › SKY`
const NILE_SUN = new THREE.Vector3(0.5, 0.62, 0.6).normalize();
// A BUILT MISSION'S SET (`sets.js`) stands on the near bank, K (its origin) a little left of the isle's centre so that
// the yard, the street and the wall face the camera, the Nile behind them
const SET_AT = new THREE.Vector3(CENTRE.x - 8, 0, CENTRE.z - 4);
// in a set Zero walks as in « الأهرامات »: ← → turn him by 5° a press, ↑ ↓ walk along his facing (`kit/steer.js`)
const SET_TURN = Object.freeze({ step: 5, rate: 90, delay: 0.3 });

export class MissionIsleGame extends WorldRuntime {
  initWorld(sv) {
    this.done = { ...(sv?.missions ?? {}) };
    this.best = sv?.endless?.best ?? 0;
    this.partial = { ...(sv?.partial ?? {}) }; // a mission left half-way: what his copy held (private, like the save)
  }
  worldState() {
    return {
      mission: null,
      missions: this.done,
      stars: {},
      islandName: this.lesson.text.island,
      run: null,
      partial: this.partial,
      sceneSet: null,
    };
  }
  worldSave() {
    return { missions: this.done, endless: { best: this.best }, partial: this.partial };
  }
  worldCentre() {
    return CENTRE;
  }
  buildWorld() {
    if (this.lesson.backdrop === 'nile') this.buildNile();
    else this.depot = new Depot(this);
    this.buildTrack();
  }
  /** Where the robot stands and where the camera looks from: the depot's, or the Nile bank's. */
  get spot() {
    return this.depot ?? this.nile;
  }
  /** The static Nile behind the missions (B11): built once, nothing in it moves or answers. */
  buildNile() {
    // the physical sky replaces the kit's painted one; no sea of clouds over a desert
    this.sky.visible = false;
    for (const c of this.clouds) c.visible = false;
    this.renderer.toneMappingExposure = 0.5;
    const sky = makePhysicalSky();
    this.scene.add(sky.sky);
    const g = new THREE.Group();
    g.rotation.y = -Math.PI / 2;
    g.position.set(NILE_AT.x, 0, NILE_AT.z);
    g.add(makeGround({ x0: -10, x1: 260, z0: -320, z1: 320 }));
    // palms on both banks, kept off the middle of the view (the near ones flank it)
    for (let k = 0; k < 10; k += 1) {
      const side = k % 2 ? 1 : -1;
      const p = makePalm(k + 1, 7 + ((k * 37) % 50) / 10);
      p.position.set(10 + ((k * 13) % 26), 0, side * (34 + k * 16));
      g.add(p);
    }
    for (let k = 0; k < 12; k += 1) {
      const p = makePalm(k + 21, 8 + ((k * 29) % 40) / 10);
      p.position.set(-RIVER_W - 20 - ((k * 17) % 50), 0, -330 + k * 58);
      g.add(p);
    }
    for (const [base, h, courses, x, z] of [
      [230, 146, 64, -RIVER_W - 420, 40],
      [214, 136, 60, -RIVER_W - 640, -300],
      [104, 65, 30, -RIVER_W - 300, 330],
    ]) {
      const m = makeStepPyramid({ base, h, courses });
      m.position.set(x, 0, z);
      g.add(m);
    }
    this.scene.add(g);
    this.nile = {
      sky,
      env: null,
      robotSpot: new THREE.Vector3(CENTRE.x, 0, CENTRE.z),
      camPos: new THREE.Vector3(CENTRE.x, 14, CENTRE.z + 22),
      camLook: new THREE.Vector3(CENTRE.x, 4, CENTRE.z - 60),
    };
  }

  // ───────────────────────────── « سباق الأعداد » — the endless game ─────────────────────────────
  /**
   * THE RAIL OF LIGHT — the gate run of the unit's first lesson, design for design (owner, 2026-11-20: « use 100% the same
   * design of the game of the lesson 1 »; `divisorIsles/Game.js › buildRail`): two glowing rails, a floor of light with its
   * sleepers and its two lane lines, arches of light with a veil, the robot on its board, a trail of sparks. Here the rail
   * has no end: the robot stays at RUN.x, the sleepers and the gates come to him. Two sets of arches take turns, so the
   * next gate is already ahead when one is passed.
   */
  buildTrack() {
    const g = new THREE.Group();
    g.position.set(RUN.x, RUN.y, RUN.z);
    g.visible = false;
    const LEN = 150;
    const mid = LEN / 2 - 16;
    for (const v of [-3.8, 3.8]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(LEN, 0.12, 0.16), glow(0x35d8f0, 0.8));
      rail.position.set(mid, 0, v);
      g.add(rail);
    }
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(LEN, 0.05, 7.5),
      new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.1, depthWrite: false }),
    );
    floor.position.set(mid, -0.05, 0);
    g.add(floor);
    this.sleepers = new THREE.Group();
    const sleeper = new THREE.MeshBasicMaterial({ color: 0xd8f6ff, transparent: true, opacity: 0.5 });
    for (let k = 0; k < Math.floor(LEN / 4); k += 1) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 7.6), sleeper);
      s.position.set(k * 4 - 14, -0.02, 0);
      this.sleepers.add(s);
    }
    g.add(this.sleepers);
    for (const v of [-1.25, 1.25]) {
      const ln = new THREE.Mesh(
        new THREE.BoxGeometry(LEN, 0.02, 0.05),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25 }),
      );
      ln.position.set(mid, 0, v);
      g.add(ln);
    }
    this.gateSets = [0, 1].map(() => {
      const set = new THREE.Group();
      set.visible = false;
      set.userData.arches = RUN.lanes.map((v) => {
        const a = new THREE.Group();
        a.position.set(0, 0, v);
        const mat = glow(0x6f9dff, 0.6);
        for (const sz of [-1.05, 1.05]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.0, 0.14), mat);
          post.position.set(0, 1.5, sz);
          a.add(post);
        }
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 2.24), mat);
        bar.position.y = 3.0;
        a.add(bar);
        const veil = new THREE.Mesh(
          new THREE.PlaneGeometry(2.0, 2.9),
          new THREE.MeshBasicMaterial({
            color: 0x8fb8ff,
            transparent: true,
            opacity: 0.16,
            side: THREE.DoubleSide,
            depthWrite: false,
          }),
        );
        veil.rotation.y = Math.PI / 2;
        veil.position.y = 1.5;
        a.add(veil);
        set.add(a);
        return { mat, veil };
      });
      g.add(set);
      return set;
    });
    this.board = makeHoverboard();
    this.board.visible = false;
    this.scene.add(this.board);
    this.scene.add(g);
    this.track = g;
    this.gateEls = [null, null, null];
    this.onHidden = () => document.visibilityState === 'hidden' && this.pauseRun(true);
    document.addEventListener('visibilitychange', this.onHidden);
  }
  dispose() {
    document.removeEventListener('visibilitychange', this.onHidden);
    this.declutter?.dispose();
    this.nile?.env?.dispose();
    this.nile?.pmrem?.dispose();
    super.dispose();
  }
  dressGates(set, good = null, picked = null) {
    set.userData.arches.forEach((ar, lane) => {
      const c = good == null ? 0x6f9dff : lane === good ? 0x2fe37a : 0xff6b81;
      ar.mat.color.set(c);
      ar.mat.emissive.set(c);
      ar.veil.material.color.set(good == null ? 0x8fb8ff : c);
      ar.veil.material.opacity = good == null ? 0.16 : lane === good ? 0.35 : lane === picked ? 0.3 : 0.12;
    });
  }
  /** The door of the home: the game's card first (its rule, his best), then « أبدأ ». */
  openRun() {
    this.audio.unlock();
    this.track.visible = true;
    this.board.visible = true;
    this.hero.pos.set(RUN.x, RUN.y, laneZ(1));
    this.hero.yaw = Math.PI / 2;
    this.gateSets.forEach((set) => (set.visible = false));
    this.runner = null;
    this.set({ phase: 'run', overlay: null, run: { stage: 'ready', best: this.best } });
  }
  startRun() {
    this.audio.startMusic();
    this.audio.fast = true;
    this.input.clear();
    this.gateSets.forEach((set) => (set.visible = false));
    this.runner = {
      lane: 1,
      v: 0,
      x: RUN.gap,
      set: 1,
      level: 1,
      score: 0,
      streak: 0,
      hearts: RUN.hearts,
      coins: 0,
      pause: 0,
      round: null,
      n: 0,
    };
    this.nextRound(RUN.gap + 10);
  }
  publishRun(extra = {}) {
    const r = this.runner;
    const L = this.lesson.endless.levels[Math.min(r.level, this.lesson.endless.levels.length) - 1];
    this.set({
      run: {
        stage: 'go',
        ask: r.round.ask,
        tex: r.round.tex ?? null,
        options: r.round.options,
        lane: r.lane,
        hearts: r.hearts,
        score: r.score,
        streak: r.streak,
        coins: r.coins,
        level: r.level,
        levelName: L.name,
        from: L.from,
        best: this.best,
        n: r.n,
        ...extra,
      },
    });
  }
  /** The next gate, `RUN.gap` ahead, on the other set of arches: the one just passed keeps going behind him. */
  nextRound(at = RUN.gap) {
    const r = this.runner;
    r.round = this.lesson.endless.round(r.level, Math.random);
    r.set = 1 - r.set;
    r.x = at;
    r.n += 1;
    const set = this.gateSets[r.set];
    set.visible = true;
    set.position.x = at;
    this.dressGates(set);
    this.publishRun();
  }
  /** « إيقاف مؤقّت »: the run freezes where it is — the gate, the speed, the hearts — until he comes back to it. */
  pauseRun(on = true) {
    const r = this.runner;
    if (!r || r.pause > 0 || Boolean(r.held) === on) return;
    r.held = on;
    this.audio.fast = !on;
    this.input.clear();
    this.publishRun(on ? { stage: 'paused' } : {});
  }
  /** His lane, from the keys or from the two buttons of the screen: -1 is left, +1 is right. */
  runLane(d) {
    const r = this.runner;
    if (!r || r.pause > 0 || this.state.run?.stage !== 'go') return;
    const lane = Math.max(0, Math.min(2, r.lane + d));
    if (lane === r.lane) return;
    r.lane = lane;
    this.audio.play('lane');
    this.publishRun();
  }
  stepRun(dt) {
    const r = this.runner;
    const h = this.hero;
    h.yaw = Math.PI / 2;
    h.pos.x = RUN.x;
    h.pos.y = RUN.y;
    if (r) {
      r.v += (RUN.lanes[r.lane] - r.v) * Math.min(1, dt * 14);
      h.pos.z = RUN.z + r.v;
    }
    this.board.position.set(h.pos.x, RUN.y + 0.05, h.pos.z);
    this.board.rotation.y = Math.PI / 2;
    this.board.rotation.z = r ? (RUN.lanes[r.lane] - r.v) * -0.25 : 0;
    if (!r) return;
    // Space pauses and resumes; a run left alone (the page hidden) pauses by itself
    if (this.input.take('jump')) this.pauseRun(!r.held);
    if (r.held) {
      this.input.take('left');
      this.input.take('right');
      this.placeGates();
      return;
    }
    if (this.input.take('left')) this.runLane(-1);
    if (this.input.take('right')) this.runLane(1);
    if (r.pause > 0) {
      // a wrong gate: the run stops while its fact is read, then it goes on — or ends with the last heart
      r.pause -= dt;
      if (r.pause <= 0) {
        if (r.hearts <= 0) this.endRun();
        else this.nextRound();
      }
      this.placeGates();
      return;
    }
    const v = speedOf(r.level, r.score);
    const step = v * dt;
    r.x -= step;
    this.sleepers.position.x = (this.sleepers.position.x - step) % 4;
    this.gateSets.forEach((set, k) => {
      if (k === r.set) set.position.x = r.x;
      else {
        set.position.x -= step;
        if (set.position.x < -12) set.visible = false;
      }
    });
    // the trail warms up with the streak, as on lesson 1's rail
    if (Math.random() < dt * 40)
      this.particles.burst(
        h.pos.clone().setY(RUN.y),
        r.streak >= 5 ? 0xffc12e : r.streak >= 3 ? 0xff9de0 : 0x7dfcff,
        r.streak >= 3 ? 2 : 1,
        1,
        0.2,
        0.5,
      );
    if (r.x <= 0) this.judgeGate();
    this.placeGates();
  }
  judgeGate() {
    const r = this.runner;
    const ok = r.lane === r.round.right;
    this.dressGates(this.gateSets[r.set], r.round.right, r.lane);
    if (ok) {
      r.score += 1;
      r.streak += 1;
      r.coins += r.level;
      this.audio.play('gate');
      if (r.streak >= 3) this.audio.play('star', Math.min(r.streak - 2, 4));
      this.particles.burst(this.hero.pos.clone().setY(1.5), 0x8dffb0, 36, 6, 2, 0.9);
      this.robot.cheer();
      const up = r.score % this.lesson.endless.gates === 0 && r.level < this.lesson.endless.levels.length;
      if (up) {
        r.level += 1;
        this.audio.play('success');
      }
      this.nextRound();
      this.publishRun({ ok: r.n - 1, up });
      return;
    }
    r.hearts -= 1;
    r.streak = 0;
    r.pause = RUN.pause;
    this.shake = 0.5;
    this.audio.play('hit');
    this.particles.burst(this.hero.pos.clone().setY(1.2), 0xff6b81, 30, 5, 2, 0.8);
    this.publishRun({ stage: 'hit', why: r.round.why[r.lane], picked: r.lane, right: r.round.right });
  }
  endRun() {
    const r = this.runner;
    const record = r.score > this.best;
    this.best = Math.max(this.best, r.score);
    this.save();
    this.audio.fast = false;
    this.gateSets.forEach((set) => (set.visible = false));
    this.set({ run: { stage: 'over', score: r.score, level: r.level, coins: r.coins, best: this.best, record } });
    this.runner = null;
  }
  leaveRun() {
    this.runner = null;
    this.audio.fast = false;
    this.track.visible = false;
    this.board.visible = false;
    this.hero.pos.copy(this.spot.robotSpot);
    this.hero.yaw = 1.9;
    this.set({ run: null, phase: 'home' });
  }
  /**
   * The numbers of the gate ahead, over its three arches where lesson 1 draws them — here as TEXT of the page placed
   * every frame (a real fraction bar, a reading size).
   */
  placeGates() {
    const r = this.runner;
    const w = this.canvas.clientWidth;
    const hgt = this.canvas.clientHeight;
    const v = this.tmpG ?? (this.tmpG = new THREE.Vector3());
    if (!r) {
      this.gateEls.forEach((el) => el && (el.style.visibility = 'hidden'));
      return;
    }
    const at = this.gateEls.map((el, lane) => {
      v.set(RUN.x + Math.max(r.x, 0.5), RUN.y + 4.3, laneZ(lane)).project(this.camera);
      return [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * hgt];
    });
    // far away the three lanes are narrow: the numbers shrink until a gap stays between them (« 32 14 7 » read « 3214 »
    // at 1366×768, unit 9) — never under the 18 px floor of a 48 px number
    const far = Math.max(0, Math.min(1, r.x / RUN.gap));
    const room = Math.min(Math.abs(at[1][0] - at[0][0]), Math.abs(at[2][0] - at[1][0]));
    const widest = Math.max(1, ...this.gateEls.map((el) => el?.offsetWidth ?? 0));
    const scale = Math.max(0.375, Math.min(1.25 - 0.6 * far, (0.8 * room) / widest));
    this.gateEls.forEach((el, lane) => {
      if (!el) return;
      el.style.visibility = 'visible';
      el.style.transform = `translate(${at[lane][0]}px, ${at[lane][1]}px) translate(-50%, -50%) scale(${scale})`;
    });
  }
  stepWorld(dt, ph) {
    if (ph === 'run') this.stepRun(dt);
    this.sceneSet?.step(dt, ph);
    if (this.nile) this.stepNile();
  }
  /** The Nile's sky stays round the camera; its light (the environment of the sky) is made once, at the first frame. */
  stepNile() {
    const n = this.nile;
    if (!n.env) {
      n.sky.setSun(NILE_SUN);
      n.pmrem = new THREE.PMREMGenerator(this.renderer);
      n.env = n.pmrem.fromScene(n.sky.envScene, 0.04);
      this.scene.environment = n.env.texture;
      this.scene.environmentIntensity = 0.2;
    }
    // the sky's sun is the set's sun when a set stands (it sweeps with the mosque's clock)
    if (this.sceneSet) n.sky.setSun(this.sceneSet.sunVec());
    else if (n.setSun) n.sky.setSun(NILE_SUN);
    n.setSun = Boolean(this.sceneSet);
    n.sky.sky.position.copy(this.camera.position);
  }
  /** The left and right keys steer the robot while he runs. */
  lanesLive(ph) {
    return ph === 'run';
  }
  robotPose(ph) {
    if (ph !== 'run' || !this.runner) return super.robotPose(ph);
    const stopped = this.runner.pause > 0 || Boolean(this.runner.held);
    return { lift: 0, speed: stopped ? 0 : speedOf(this.runner.level, this.runner.score), sad: stopped };
  }
  spawnPoint() {
    return this.spot.robotSpot.clone();
  }
  respawnPoint() {
    return this.spot.robotSpot.clone();
  }
  skyTarget() {
    return this.lesson.backdrop === 'nile' ? NILE_SKY : SKY;
  }
  sunDir() {
    if (this.sceneSet) return this.sceneSet.sunVec();
    return this.lesson.backdrop === 'nile' ? NILE_SUN : super.sunDir();
  }
  /** Around a set, the sun's shadow map covers the whole yard (what carries mathematics is drawn, never this map). */
  shadowBox() {
    if (!this.sceneSet) return super.shadowBox();
    if (this.sceneSet.shadowBox) return this.sceneSet.shadowBox();
    return (this.setBox ??= { half: 46, near: 1, far: 260, distance: 120, at: { x: SET_AT.x, z: SET_AT.z } });
  }
  /** Over the Nile the far bank and its pyramids stay in sight (the isle's default fog hides all beyond 300 m). */
  fogRange() {
    return this.lesson.backdrop === 'nile' ? [600, 5000] : super.fogRange();
  }
  followsHero(ph) {
    return Boolean(this.sceneSet) && ph === 'play';
  }
  // ── walking in a set (design UNIT9_L4 §2.3): the hands of « الأهرامات » ──
  freeLook() {
    return Boolean(this.sceneSet);
  }
  turnKeys() {
    return this.sceneSet ? SET_TURN : null;
  }
  /** While he holds the tape, the string or the ghost, ← → are its marks: he does not walk. */
  steers() {
    return !this.sceneSet?.hold;
  }
  walkable(x, z) {
    return this.sceneSet ? this.sceneSet.walkable(x, z) : true;
  }
  updateHero(dt) {
    if (this.sceneSet?.hold) this.input.take('jump');
    // a set of small things (the bakery's stall) walks Zero at its own pace: his step is scaled after the runtime's
    const pace = this.sceneSet?.pace ?? 1;
    const h = this.hero;
    const [x, z] = [h.pos.x, h.pos.z];
    super.updateHero(dt);
    if (pace !== 1) {
      h.pos.x = x + (h.pos.x - x) * pace;
      h.pos.z = z + (h.pos.z - z) * pace;
    }
  }
  fov() {
    return this.state.phase === 'run' ? 60 : 55;
  }
  heading() {
    return this.sceneSet ? (this.view ?? 1.9) : 1.9;
  }
  restore() {
    this.hero.yaw = 1.9;
    // no title screen and no road: the world opens on its home, the missions of the lesson
    this.state = { ...this.state, phase: 'home', stars: this.starsOf(), stage: this.stageOf() };
    this.qaMission();
    // ON THE BOARD OF THE CLASS (`MissionIsle › board`): the world opens on ONE mission, and leaving it leaves the world
    const open = this.lesson.board && this.lesson.missions.find((m) => m.id === this.lesson.board.mission);
    if (open) this.startMission(open);
  }
  starsOf() {
    return Object.fromEntries(Object.entries(this.done).map(([id, d]) => [id, d.stars ?? 0]));
  }
  stageOf() {
    return Object.keys(this.done).length;
  }
  busy() {
    return Boolean(this.state.mission || this.state.run);
  }
  cameraShot(ph) {
    const cine = super.cameraShot(ph);
    if (cine) return cine;
    if (ph === 'run') {
      // the camera of lesson 1's run: close behind him, leaning with his lane
      const off = (this.runner?.v ?? 0) * 0.7;
      return {
        pos: new THREE.Vector3(RUN.x - 7.5, RUN.y + 4.4, RUN.z + off),
        look: new THREE.Vector3(RUN.x + 9, RUN.y + 1.4, RUN.z + off),
        k: 8,
      };
    }
    if (this.sceneSet) return this.sceneSet.camera(ph);
    const pan = this.state.mission ? MISSION_PAN : new THREE.Vector3(0, 3.4, 4.6);
    return { pos: this.spot.camPos.clone().add(pan), look: this.spot.camLook.clone().add(pan), k: 2.4 };
  }

  /** The dev pages `/__qa/…` name a mission in `window.__qaMission`: the world opens on it (never in a real lesson). */
  qaMission() {
    if (!import.meta.env.DEV || typeof window === 'undefined' || !window.__qaMission) return;
    if (!window.location.pathname.startsWith('/__qa/')) return;
    this.startMission(window.__qaMission);
  }

  // ── the kit's doors: this world has no map, no launch kit and no title — they all lead home ──
  home() {
    this.set({ overlay: null, phase: 'home' });
  }
  openMap() {
    this.home();
  }
  closeMap() {
    this.home();
  }
  closeOverlay() {
    this.home();
  }
  roam() {
    this.home();
  }
  openBag() {}
  openSitting(level = 1) {
    this.audio.unlock();
    super.openSitting(level);
  }

  quitSitting() {
    this.home();
  }
  /**
   * « finished » = the lesson's missions done (owner, 2026-11-29: two missions per integration lesson; the bank's card,
   * a third or fifth « mission », is gone — the bank is the exam sitting « الامتحان الأبيض », a door of the home).
   */
  allDone() {
    return this.lesson.missions.every((m) => this.done[m.id]);
  }

  // ── a mission ──
  startMission(sit) {
    this.audio.unlock();
    this.audio.startMusic();
    this.closeSet?.();
    if (sit.set && SETS[sit.set.id]) this.openSet(sit);
    this.depot?.clearSim();
    if (sit.scene?.kind === 'ring') this.depot?.setPlot(sit.scene);
    else if (sit.scene?.kind === 'figure') this.depot?.clearPlot();
    else {
      this.depot?.clearPlot();
      this.depot?.setStock({ a: null, b: null }, sit.kinds);
      this.depot?.stockLabel(null, null, sit.stock);
    }
    this.input.clear();
    this.set({ phase: 'mission', overlay: null, mission: sit });
  }
  async missionRun(spec, opts = {}) {
    const sit = this.state.mission;
    // a BUILT mission: what his answer builds is the set's (his light and its ray, the gallery, the classmate's light)
    if (this.sceneSet && sit && spec) return this.sceneSet.run(spec);
    // a mission of figures (B5), or no depot to act in: the world does nothing (the runner calls it only for a scene)
    if (!sit || !spec || sit.scene?.kind === 'figure' || !this.depot) return null;
    if (spec.ring) return this.depot.runRing(spec.ring);
    if (spec.pairing) {
      this.depot.stockLabel(sit.stock.a, sit.stock.b, sit.stock);
      await this.depot.runPairing(spec.pairing, spec.colors);
    } else await this.depot.runLots(spec, sit.kinds, { cheer: Boolean(opts.cheer), stock: spec.stock ?? null });
    if (opts.ship && !this.dead && this.state.mission === sit) {
      this.robot.cheer();
      await this.wait(0.9);
      await this.depot.ship();
    }
    return null;
  }
  missionStock(a, b) {
    if (this.state.mission?.scene?.kind || !this.depot) return;
    this.depot.stockLabel(a, b, this.state.mission?.stock ?? null);
  }
  missionCheer(big = false) {
    if (this.dead || !this.state.mission) return;
    this.robot.cheer();
    const at = this.hero.pos.clone().setY(1.4);
    if (!big) {
      this.audio.play('star', 1);
      this.particles.burst(at, 0xfbbf24, 18, 3, 3, 0.9);
      return;
    }
    this.audio.play('success');
    [0, 1, 2].forEach((k) => setTimeout(() => !this.dead && this.audio.play('star', k), 250 + k * 240));
    for (let i = 0; i < 7; i += 1)
      setTimeout(
        () =>
          !this.dead &&
          this.particles.burst(
            at.clone().add(new THREE.Vector3((i - 3) * 2.2, 1, 0)),
            [0xfbbf24, 0x34d399, 0xa5f3fc][i % 3],
            26,
            4,
            5,
            1.4,
          ),
        i * 160,
      );
    this.shake = 0.1;
  }
  /** A mission reached its end: what he earned is kept (his best). All done = the lesson is finished (`save.finished`: the shell then marks every module, kit/storyEnd.js). */
  /** What his copy holds, at each step forward of a mission: kept until the mission is finished. */
  missionKeep(snapshot) {
    const sit = this.state.mission;
    if (!sit || this.lesson.board) return;
    this.partial = { ...this.partial, [sit.id]: snapshot };
    this.set({ partial: this.partial });
    this.save();
  }
  missionDone(result) {
    const sit = this.state.mission;
    if (!sit) return;
    const { [sit.id]: _finished, ...rest } = this.partial;
    this.partial = rest;
    const before = this.done[sit.id];
    this.done = {
      ...this.done,
      [sit.id]: {
        stars: Math.max(before?.stars ?? 0, result.stars),
        coins: Math.max(before?.coins ?? 0, result.coins),
        times: (before?.times ?? 0) + 1,
      },
    };
    const all = this.allDone();
    this.set({
      missions: this.done,
      stars: this.starsOf(),
      stage: this.stageOf(),
      finished: all,
      partial: this.partial,
    });
    this.save();
  }
  leaveMission() {
    this.closeSet?.();
    this.depot?.clearSim();
    this.depot?.clearPlot();
    this.set({ mission: null, phase: 'home' });
    this.lesson.board?.onLeave?.();
  }
}

// ───────────────────────────── a BUILT mission's set (`sets.js`) ─────────────────────────────
Object.assign(MissionIsleGame.prototype, {
  /** Builds the mission's set on the near bank; Zero stands in it (he walks only while the scene is open). */
  openSet(sit) {
    const Set_ = SETS[sit.set.id];
    this.sceneSet = new Set_(this, sit.set, SET_AT.clone());
    this.colliders = this.sceneSet.colliders.map((c) => ({ x: SET_AT.x + c.x, z: SET_AT.z + c.z, r: c.r }));
    this.hero.pos.set(SET_AT.x + 7, 0, SET_AT.z + 8);
  },
  closeSet() {
    if (!this.sceneSet) return;
    this.declutter?.clear();
    this.sceneSet.dispose();
    this.sceneSet = null;
    this.colliders = [];
    this.view = null;
    this.hero.pos.copy(this.spot.robotSpot);
    this.hero.yaw = 1.9;
    this.set({ sceneSet: null });
  },
  /**
   * The runner opens or closes the scene: open, Zero walks in the yard (phase 'play': the kit's « E » prompt and keys);
   * closed, the paper is on screen (phase 'mission'). `act`: which act is live; `ready`: the table lights.
   */
  sceneMode({ scene, act = null, ready = false }) {
    const s = this.sceneSet;
    if (!s) return;
    this.input.clear();
    s.setMode({ scene, act, ready });
    if (scene && this.state.phase !== 'play') this.set({ phase: 'play' });
    if (!scene && this.state.phase === 'play') this.set({ phase: 'mission', prompt: null });
  },
  sceneRestore(snap) {
    this.sceneSet?.restore(snap);
  },
  scenePutDown() {
    this.sceneSet?.putDown();
  },
  sceneRays() {
    this.sceneSet?.toggleRays();
  },
  /** « المشهد من البداية »: the mouse's orbit gives the camera back to the mission's own shot. */
  sceneViewReset() {
    this.sceneSet?.resetView();
  },
  /** A letter of the statement tapped in the legend « النقاط »: its place pulses in the yard and comes into sight. */
  sceneSpot(id) {
    return this.sceneSet?.spotPoint?.(id) ?? false;
  },
  /**
   * The letters the CURRENT step names (`missions/review.js › stepLetters`, sent by the runner at each step): the scene
   * places them before every other label and draws them at full opacity (`labelDeclutter.js`, gate B, second reading, N1).
   */
  sceneFocusOn(ids) {
    this.sceneFocus = new Set(ids ?? []);
  },

  // ── THE SET ON SCREEN, every frame: its labels placed apart, its close-up (design UNIT9_L4 « As built — the polish ») ──
  /** Before the frame: the set's labels never on each other, on Zero, on a person or on the answer box. */
  beforeDraw() {
    const s = this.sceneSet;
    if (!s?.sceneLabels) return;
    this.declutter ??= new LabelDeclutter(this);
    // the kit's « E » bubble is a page box over the scene too
    if (this.promptEl && !this.promptEl.dataset.sceneAvoid) this.promptEl.dataset.sceneAvoid = 'prompt';
    let spec = s.inset?.() ?? null;
    // a close-up of a point out of the picture says nothing: only while M is in sight
    if (spec) {
      const v = (this.tmpI ??= new THREE.Vector3()).copy(spec.at).project(this.camera);
      if (v.z >= 1 || Math.abs(v.x) > 0.92 || Math.abs(v.y) > 0.92) spec = null;
    }
    this.insetNow = spec ? { spec, rect: this.insetRect(spec) } : null;
    this.declutter.inset = this.insetNow ? this.insetNow.rect.box : null;
    this.declutter.update(s);
  },
  /** After the frame: the close-up drawn in its corner (the same 3D, a narrower lens), the leader lines and its frame. */
  afterDraw() {
    if (!this.sceneSet?.sceneLabels || !this.declutter) return;
    const at = this.insetNow;
    if (at) this.renderInset(at);
    this.declutter.draw(at ? (ctx) => this.drawInsetFrame(ctx, at) : null);
  },
  /**
   * Where the close-up stands on the screen: beside the paper, at the side of the scene's middle the solids leave free
   * (gate B of unit 9 lesson 4, B1: it lay on the cover and pushed the labels across the screen) — kept on its side while
   * that side stays free, so that it does not jump as the view turns; at the right while he walks.
   */
  insetRect(spec) {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    const iw = 210;
    const ih = 150;
    const cap = 58; // the caption under the picture
    const paper = this.state.phase !== 'play';
    const at = (x, y) => ({
      x,
      y,
      w: iw,
      h: ih,
      cap,
      box: { x0: x - 6, y0: y - 6, x1: x + iw + 6, y1: y + ih + cap + 6 },
      spec,
    });
    if (!paper) return at(w - iw - 22, 222);
    const y = Math.round(h * 0.52) - ih;
    const sides = { left: at(Math.round(w * 0.225), y), right: at(Math.round(w * 0.64) - iw, y) };
    const body = spec.body && this.declutter?.size ? this.declutter.rectOf(spec.body) : null;
    const over = (r) => {
      if (!body) return 0;
      const ox = Math.min(r.box.x1, body.x1) - Math.max(r.box.x0, body.x0);
      const oy = Math.min(r.box.y1, body.y1) - Math.max(r.box.y0, body.y0);
      return ox > 0 && oy > 0 ? ox * oy : 0;
    };
    const now = this.insetSide ?? 'left';
    const other = now === 'left' ? 'right' : 'left';
    if (over(sides[now]) > 0 && over(sides[other]) < over(sides[now]) * 0.6) this.insetSide = other;
    else this.insetSide = now;
    return sides[this.insetSide];
  },
  renderInset({ spec, rect }) {
    const r = this.renderer;
    const H = this.canvas.clientHeight;
    const cam = (this.insetCam ??= new THREE.PerspectiveCamera(8, 1, 0.002, 40));
    cam.fov = spec.fov;
    cam.aspect = rect.w / rect.h;
    cam.updateProjectionMatrix();
    cam.position.copy(spec.from);
    cam.lookAt(spec.at);
    cam.updateMatrixWorld();
    // THE CLOSE-UP SHOWS THE SOLIDS ONLY, on a plain ground: every other thing of the world is hidden for this one draw
    // (the stall, Sara, Zero, the sky: behind M they only blur it), the lights kept; no label (a label keeps its size in
    // pixels: it would cover it); its own marks only there
    const keep = spec.keep;
    const off = [];
    const hideAll = (parent, path) => {
      for (const c of parent.children) {
        if (c.isLight || !c.visible) continue;
        if (path.includes(c)) {
          if (c !== keep) hideAll(c, path);
          continue;
        }
        c.visible = false;
        off.push(c);
      }
    };
    const path = [];
    for (let a = keep; a; a = a.parent) path.push(a);
    hideAll(this.scene, path);
    for (const o of spec.hide ?? []) if (o.visible) (o.visible = false), off.push(o);
    for (const e of this.sceneSet.sceneLabels()) if (e.sprite.visible) (e.sprite.visible = false), off.push(e.sprite);
    for (const o of spec.only ?? []) o.visible = true;
    const bg = this.scene.background;
    this.scene.background = this.insetBg ??= new THREE.Color(0x9fb1c4);
    const auto = r.shadowMap.autoUpdate;
    r.shadowMap.autoUpdate = false;
    r.setScissorTest(true);
    r.setScissor(rect.x, H - rect.y - rect.h, rect.w, rect.h);
    r.setViewport(rect.x, H - rect.y - rect.h, rect.w, rect.h);
    r.render(this.scene, cam);
    r.setScissorTest(false);
    r.setViewport(0, 0, this.canvas.clientWidth, H);
    r.shadowMap.autoUpdate = auto;
    this.scene.background = bg;
    for (const o of spec.only ?? []) o.visible = false;
    for (const o of off) o.visible = true;
  },
  /** The close-up's frame, its caption (what is there, its TRUE size) and a line to the point it magnifies. */
  drawInsetFrame(x, { spec, rect }) {
    const v = (this.tmpI ??= new THREE.Vector3()).copy(spec.at).project(this.camera);
    const W = this.canvas.clientWidth;
    const H = this.canvas.clientHeight;
    const px = (v.x * 0.5 + 0.5) * W;
    const py = (-v.y * 0.5 + 0.5) * H;
    const { x: rx, y: ry, w, h, cap } = rect;
    if (v.z < 1) {
      const ex = Math.max(rx, Math.min(px, rx + w));
      const ey = Math.max(ry, Math.min(py, ry + h));
      x.strokeStyle = 'rgba(255,255,255,0.95)';
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(px, py);
      x.lineTo(ex, ey);
      x.stroke();
      x.strokeStyle = '#b45309';
      x.lineWidth = 2;
      x.stroke();
      x.beginPath();
      x.arc(px, py, 9, 0, Math.PI * 2);
      x.stroke();
    }
    x.strokeStyle = '#b45309';
    x.lineWidth = 4;
    x.beginPath();
    x.roundRect(rx - 2, ry - 2, w + 4, h + 4, 10);
    x.stroke();
    x.fillStyle = 'rgba(255,250,236,0.97)';
    x.beginPath();
    x.roundRect(rx - 2, ry + h + 4, w + 4, cap, 10);
    x.fill();
    x.lineWidth = 2;
    x.stroke();
    x.fillStyle = '#1c2437';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.direction = 'rtl';
    x.font = '700 18px "Noto Naskh Arabic", "Segoe UI", Tahoma, sans-serif';
    // a pierce writes no number (gate B, second reading, N2): its word alone, in the middle of the caption
    x.fillText(spec.word, rx + w / 2, ry + h + 4 + cap * (spec.value ? 0.3 : 0.5));
    if (!spec.value) return;
    x.direction = 'ltr';
    x.font = '700 20px "Segoe UI", Tahoma, sans-serif';
    x.fillText(spec.value, rx + w / 2, ry + h + 4 + cap * 0.72);
  },
});
