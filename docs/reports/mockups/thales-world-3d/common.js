/**
 * The 3D views of the mock-up page `../thales-world.html` — what the three propositions share.
 * Same approach as `../roots-world-3d/`: the REAL engine of the game worlds (the robot « زيرو », the sky, the clouds,
 * the materials of `apps/web/src/lessons/common/gameworld/engine/`), so the sketch has the look of the game.
 * Difference: the page holds fifteen views, so ONE WebGL renderer draws them all, each into its own 2D canvas,
 * and only when a view changes (the mouse turns it). No animation: each view is a fixed moment.
 * Units: 1 = 1 metre. y is up.
 */
import * as THREE from 'three';
import { makeRobot } from '../../../../apps/web/src/lessons/common/gameworld/engine/robot';
import {
  makeSky,
  makeCloud,
  seeded,
  std,
  glow,
} from '../../../../apps/web/src/lessons/common/gameworld/engine/builders';
import { box, bar, makeTree } from '../roots-world-3d/common';

export { THREE, std, glow, seeded, box, bar, makeTree };

export const BLUE = 0x3b5bdb;
export const BLUE_SOFT = 0x748ffc;
export const AMBER = 0xf59e0b;
export const GREEN = 0x12a36b;
export const VIOLET = 0x7c3aed;
export const NAVY = '#0f2147';

/** A label that faces the camera and is never hidden (point letters, numbers, « 6 م »). */
export function label(text, h = 0.9, bg = '#3B5BDB', fg = '#ffffff') {
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  const font = '800 76px Cairo, "Noto Kufi Arabic", system-ui, sans-serif';
  g.font = font;
  c.width = Math.ceil(Math.max(g.measureText(text).width + 64, 128));
  c.height = 128;
  g.font = font;
  g.direction = /[؀-ۿ]/.test(text) ? 'rtl' : 'ltr';
  g.fillStyle = bg;
  g.beginPath();
  g.roundRect(0, 0, c.width, c.height, 52);
  g.fill();
  g.fillStyle = fg;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, c.width / 2, 70);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  s.scale.set((h * c.width) / c.height, h, 1);
  s.renderOrder = 30;
  return s;
}

export const at = (o, x, y, z) => {
  o.position.set(x, y, z);
  return o;
};

/** A dashed straight line made of short bars (sight lines, ghost places). */
export function dashed(a, b, r, mat, dash = 0.6, gap = 0.4) {
  const g = new THREE.Group();
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const L = A.distanceTo(B);
  const u = B.clone().sub(A).normalize();
  for (let s = 0; s < L; s += dash + gap) {
    const p = A.clone().addScaledVector(u, s);
    const q = A.clone().addScaledVector(u, Math.min(L, s + dash));
    g.add(bar(p.toArray(), q.toArray(), r, mat));
  }
  return g;
}

/** A date palm: a leaning ringed trunk and drooping fronds. */
export function palm(rand, h = 6) {
  const g = new THREE.Group();
  const trunkMat = std(0x8a5a2b);
  const n = Math.round(h / 0.6);
  const lean = (rand() - 0.5) * 0.12;
  for (let i = 0; i < n; i++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.62, 7), trunkMat);
    seg.position.set(lean * i * 0.6, 0.3 + i * 0.6, 0);
    seg.castShadow = true;
    g.add(seg);
  }
  const top = new THREE.Vector3(lean * n * 0.6, h, 0);
  const leaf = [0x2e9e5b, 0x3aa865, 0x23824a];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + rand() * 0.3;
    const f = new THREE.Group();
    const fr = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.05, 0.5), std(leaf[i % 3]));
    fr.position.x = 1.2;
    fr.castShadow = true;
    f.add(fr);
    f.position.copy(top);
    f.rotation.set(0, a, -0.35 - rand() * 0.25);
    g.add(f);
  }
  return g;
}

/** A robot « زيرو » in a fixed pose. `face` = the direction (x, z) it looks at. */
export function robot(x, y, z, face = [0, 1], { cheer = false } = {}) {
  const r = makeRobot();
  if (cheer) r.cheer();
  r.update(0.016, {});
  if (cheer) r.update(0.03, {});
  r.group.position.set(x, y, z);
  r.group.rotation.y = Math.atan2(face[0], face[1]);
  return r.group;
}

/** A scene with the game's sky, clouds and lights. */
export function makeScene({ night = false, sun = [14, 26, 18], shadowBox = 30 } = {}) {
  const scene = new THREE.Scene();
  const sky = makeSky();
  if (night) {
    sky.material.uniforms.top.value.set(0x0b1533);
    sky.material.uniforms.bottom.value.set(0x24345f);
    sky.material.uniforms.night.value = 1;
  }
  scene.add(sky);
  scene.fog = new THREE.Fog(night ? 0x1b2a52 : 0xcdeeff, 70, 260);
  scene.add(new THREE.HemisphereLight(night ? 0x8fa8ff : 0xffffff, night ? 0x2a3560 : 0xb9a377, night ? 0.5 : 1.15));
  const light = new THREE.DirectionalLight(night ? 0x9fb4ff : 0xfff1d6, night ? 0.25 : 2.1);
  light.position.set(...sun);
  if (!night) {
    light.castShadow = true;
    light.shadow.mapSize.set(2048, 2048);
    Object.assign(light.shadow.camera, {
      left: -shadowBox,
      right: shadowBox,
      top: shadowBox,
      bottom: -shadowBox,
      near: 1,
      far: 120,
    });
    light.shadow.bias = -0.0005;
  }
  scene.add(light);
  scene.add(light.target);
  const rand = seeded(7);
  for (let i = 0; i < 18; i++) {
    const c = makeCloud(rand, 1.5 + rand() * 2.5);
    const a = rand() * Math.PI * 2;
    const r = 60 + rand() * 80;
    c.position.set(Math.cos(a) * r, (night ? -14 : 8) + rand() * 14, Math.sin(a) * r);
    if (night) c.userData.mat.opacity = 0.35;
    scene.add(c);
  }
  return { scene, light };
}

// ---------------------------------------------------------------- the one renderer, the many views
let renderer = null;
const views = [];
let pending = new Set();

function draw(v) {
  const w = v.canvas.clientWidth;
  const h = v.canvas.clientHeight;
  if (!w || !h) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = Math.round(w * dpr);
  const H = Math.round(h * dpr);
  if (v.canvas.width !== W || v.canvas.height !== H) {
    v.canvas.width = W;
    v.canvas.height = H;
  }
  renderer.setSize(W, H, false);
  v.camera.aspect = W / H;
  v.camera.updateProjectionMatrix();
  const { az, el, dist, target: t } = v.view;
  v.camera.position.set(
    t.x + dist * Math.cos(el) * Math.sin(az),
    t.y + dist * Math.sin(el),
    t.z + dist * Math.cos(el) * Math.cos(az),
  );
  v.camera.lookAt(t);
  renderer.render(v.scene, v.camera);
  v.ctx.drawImage(renderer.domElement, 0, 0, W, H);
}

function schedule(v) {
  pending.add(v);
  if (pending.size === 1)
    requestAnimationFrame(() => {
      const list = [...pending];
      pending = new Set();
      list.forEach(draw);
    });
}

/**
 * Mount a view on `<canvas data-view="id">`. `make()` returns { scene, view: { target, dist, az, el, fov } }.
 * The mouse turns the view (drag), the wheel brings it nearer.
 */
export function mount(canvas, make) {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ antialias: true, canvas: document.createElement('canvas') });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
  }
  const { scene, view } = make();
  const v = {
    canvas,
    ctx: canvas.getContext('2d'),
    scene,
    camera: new THREE.PerspectiveCamera(view.fov ?? 40, 2, 0.1, 1500),
    view: { ...view, target: new THREE.Vector3(...view.target) },
  };
  const home = { ...v.view, target: v.view.target.clone() };
  views.push(v);
  let drag = null;
  canvas.style.cursor = 'grab';
  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    v.view.az -= (e.clientX - drag.x) * 0.008;
    v.view.el = Math.min(1.5, Math.max(0.03, v.view.el + (e.clientY - drag.y) * 0.006));
    drag = { x: e.clientX, y: e.clientY };
    schedule(v);
  });
  canvas.addEventListener('pointerup', () => {
    drag = null;
    canvas.style.cursor = 'grab';
  });
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      v.view.dist = Math.min(120, Math.max(4, v.view.dist * (e.deltaY > 0 ? 1.1 : 0.9)));
      schedule(v);
    },
    { passive: false },
  );
  canvas.addEventListener('dblclick', () => {
    Object.assign(v.view, { ...home, target: home.target.clone() });
    schedule(v);
  });
  schedule(v);
  return v;
}

export function redrawAll() {
  views.forEach(schedule);
}
