/**
 * THE SCENE'S LABELS, PLACED EVERY FRAME (design UNIT9_L4 « As built — the polish »): a built mission's set names its
 * labels (`set.sceneLabels()` → [{ sprite, prio, own }]) and its people (`set.people()` → [{ id, obj }]); before each
 * frame is drawn this measures every shown label on the screen and places it again by `labelLayout.js`:
 *   - two labels never on each other: the less important one moves to the nearest free place round its anchor, a thin
 *     leader line from the anchor to it (drawn on a 2D layer over the scene), or fades when no place is free;
 *   - a label never on Zero, on a person (but her own name) or on what the page marks `data-scene-avoid` (the answer
 *     box, the instruction, the close-up);
 *   - a label whose point is hidden behind a solid of the set (`userData.solid`) fades (never shows through as if in front).
 *     A set may mark a label `through` (a dimension on an axis INSIDE a solid, « ؟ » on [IO]): it is never faded so;
 *   - A LETTER IS NEVER LOST (gate B, second reading, N1: K at « كم من K إلى الجدار؟ » faded to 0,22): a letter is placed
 *     before the numbers; with no free place it stands over a person or Zero at 0,6, and fades only when its point lies
 *     under a page box or when letters pile with no room at all (a far view); the letters the CURRENT step names
 *     (`game.sceneFocus`, set by the runner from the mission's data: `missions/review.js › stepLetters`) are placed first
 *     of all, at full opacity.
 * A sprite is moved on the screen by its `center` (`sizeAttenuation: false`: its size is in pixels of the lens), never in
 * the world: its anchor stays the true point. The 2D layer also carries the set's close-up frame (`drawInset`).
 * `boxes` keeps what was laid out (the walks' eyes: `window.__set.boxes()`).
 */
import * as THREE from 'three';
import { REACH, crosses, layoutLabels, leaderOf } from './labelLayout';

const FADE = 0.22; // a NUMBER with no free place: faint, never on another label
const HIDDEN = 0.6; // its point behind a solid: still read, plainly not in front; also the floor of a letter

export class LabelDeclutter {
  constructor(game) {
    this.game = game;
    this.v = new THREE.Vector3();
    this.ws = new THREE.Vector3();
    this.box = new THREE.Box3();
    this.ray = new THREE.Raycaster();
    this.occluded = new Map();
    this.frame = 0;
    this.boxes = [];
    this.obstacles = [];
    const c = game.canvas;
    this.layer = c.ownerDocument.createElement('canvas');
    this.layer.setAttribute('aria-hidden', 'true');
    this.layer.dataset.sceneLayer = 'labels';
    Object.assign(this.layer.style, {
      position: 'absolute',
      left: '0',
      top: '0',
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
    });
    c.insertAdjacentElement('afterend', this.layer);
    this.ctx = this.layer.getContext('2d');
  }

  /** A rectangle of the screen (the scene's pixels) round an object of the world, or null when it is behind the lens. */
  rectOf(obj, local = null) {
    const b = local ? this.box.copy(local).applyMatrix4(obj.matrixWorld) : this.box.setFromObject(obj);
    if (b.isEmpty()) return null;
    const { w, h } = this.size;
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const x of [b.min.x, b.max.x])
      for (const y of [b.min.y, b.max.y])
        for (const z of [b.min.z, b.max.z]) {
          this.v.set(x, y, z).project(this.game.camera);
          if (this.v.z >= 1) return null;
          const px = (this.v.x * 0.5 + 0.5) * w;
          const py = (-this.v.y * 0.5 + 0.5) * h;
          x0 = Math.min(x0, px);
          x1 = Math.max(x1, px);
          y0 = Math.min(y0, py);
          y1 = Math.max(y1, py);
        }
    return { x0, y0, x1, y1 };
  }

  /** Is the point behind a solid of the set (a mesh that is not see-through) as the lens looks at it? */
  hidden(sprite, solids) {
    const cam = this.game.camera.position;
    const p = sprite.getWorldPosition(this.v);
    const d = p.distanceTo(cam);
    this.ray.set(cam, p.clone().sub(cam).normalize());
    this.ray.near = 0;
    // a label stands a little beside its point, sometimes just under a surface (O under the tray's top): only what is
    // clearly in front of it hides it
    this.ray.far = d * 0.93;
    this.ray.camera = this.game.camera;
    const hits = this.ray.intersectObject(solids, true);
    // only what the set marks SOLID hides a label (`userData.solid`: a building, a wall, the counter, the cake, a
    // person) — never a thin line, a mark, a drawn shadow, a palm's fronds or a see-through cover
    return hits.some((h) => {
      const o = h.object;
      if (!o.isMesh || o.isSprite) return false;
      const m = Array.isArray(o.material) ? o.material[0] : o.material;
      if (!m || (m.transparent && m.opacity < 0.9) || m.depthTest === false) return false;
      let solid = false;
      for (let a = o; a; a = a.parent) {
        if (!a.visible) return false;
        if (a.userData.solid) solid = true;
      }
      return solid;
    });
  }

  /** Before the frame is drawn: every shown label placed again. */
  update(set) {
    const g = this.game;
    const c = g.canvas;
    const w = c.clientWidth;
    const h = c.clientHeight;
    this.size = { w, h };
    if (this.layer.width !== w || this.layer.height !== h) {
      this.layer.width = w;
      this.layer.height = h;
    }
    g.camera.updateMatrixWorld();
    const P = g.camera.projectionMatrix.elements;
    const entries = (set?.sceneLabels?.() ?? []).filter((e) => {
      for (let a = e.sprite; a; a = a.parent) if (!a.visible) return false;
      return true;
    });
    this.frame += 1;
    const check = this.frame % 4 === 0;
    const items = [];
    const focus = g.sceneFocus instanceof Set ? g.sceneFocus : new Set();
    for (const [k, e] of entries.entries()) {
      const s = e.sprite;
      s.getWorldPosition(this.v).project(g.camera);
      if (this.v.z >= 1 || Math.abs(this.v.x) > 1.3 || Math.abs(this.v.y) > 1.3) continue;
      s.getWorldScale(this.ws);
      const bw = (this.ws.x * P[0] * w) / 2;
      const bh = (this.ws.y * P[5] * h) / 2;
      const x = (this.v.x * 0.5 + 0.5) * w;
      const y = (-this.v.y * 0.5 + 0.5) * h;
      if (check) this.occluded.set(s, !e.through && this.hidden(s, set.group));
      // a point's letter (« K », « ؟ ») stays by its point; a number may move a little farther (`labelLayout › REACH`)
      const letter = [...String(s.userData.text ?? '')].length <= 2;
      // the letters the current step names come first, at full opacity (`labelLayout › rank`)
      const named = letter && focus.has(String(s.userData.text ?? '').trim());
      items.push({ key: k, x, y, w: bw, h: bh, prio: e.prio ?? 1, own: e.own ?? null, letter, focus: named, e });
    }
    // what no label may cover: Zero, the people, the page's own boxes over the scene
    const obstacles = [];
    const robot = this.rectOf(g.robot.group);
    if (robot) obstacles.push({ id: 'zero', ...robot });
    for (const p of set?.people?.() ?? []) {
      const r = this.rectOf(p.obj, p.box ?? null);
      if (r) obstacles.push({ id: p.id, ...r });
    }
    const base = c.getBoundingClientRect();
    for (const el of c.ownerDocument.querySelectorAll('[data-scene-avoid]')) {
      if (el.style.visibility === 'hidden') continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const id = el.dataset.sceneAvoid || 'page';
      // the header is a band across the whole top: no label above it, among the kit's chips
      const band = id === 'head';
      obstacles.push({
        id,
        page: true,
        x0: band ? 0 : r.left - base.left,
        y0: band ? 0 : r.top - base.top,
        x1: band ? w : r.right - base.left,
        y1: r.bottom - base.top,
      });
    }
    if (this.inset) obstacles.push({ id: 'inset', page: true, ...this.inset });
    this.obstacles = obstacles;
    const at = layoutLabels(items, obstacles, { w, h });
    this.boxes = [];
    this.leaders = [];
    for (const it of items) {
      const s = it.e.sprite;
      const r = at.get(it.key);
      s.center.set(0.5 - r.dx / it.w, 0.5 + r.dy / it.h);
      // (a letter fades only when its point lies under a page box, where nothing of the scene is seen)
      const alpha = r.fade ? FADE : it.focus ? 1 : this.occluded.get(s) || r.over ? HIDDEN : 1;
      s.material.opacity = alpha;
      const cx = it.x + r.dx;
      const cy = it.y + r.dy;
      this.boxes.push({
        text: s.userData.text,
        x0: cx - it.w / 2,
        x1: cx + it.w / 2,
        y0: cy - it.h / 2,
        y1: cy + it.h / 2,
        alpha,
        own: it.own,
        letter: it.letter,
        focus: it.focus,
        // a letter faded only because its point lies under a page box (`labelLayout`): nothing of the scene is seen there
        under: r.why === 'page',
        over: Boolean(r.over),
        moved: Math.hypot(r.dx, r.dy),
      });
      if (!r.fade && (r.dx || r.dy))
        this.leaders.push({ text: s.userData.text, own: it.own, ...leaderOf(it, r.dx, r.dy), alpha });
    }
    for (const e of entries) if (!items.some((it) => it.e === e)) e.sprite.center.set(0.5, 0.5);
  }

  /** After the frame is drawn: the leader lines and the set's close-up frame, on the 2D layer. */
  draw(inset = null) {
    const x = this.ctx;
    x.clearRect(0, 0, this.layer.width, this.layer.height);
    for (const l of this.leaders ?? []) {
      // from the anchor to the nearest point of the label's box (`labelLayout › leaderOf`)
      x.globalAlpha = l.alpha;
      x.lineCap = 'round';
      x.strokeStyle = 'rgba(255,255,255,0.95)';
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(l.x0, l.y0);
      x.lineTo(l.x1, l.y1);
      x.stroke();
      x.strokeStyle = '#1c2437';
      x.lineWidth = 1.6;
      x.stroke();
      x.fillStyle = '#1c2437';
      x.beginPath();
      x.arc(l.x0, l.y0, 3, 0, Math.PI * 2);
      x.fill();
    }
    x.globalAlpha = 1;
    if (inset) inset(x);
  }

  /**
   * What still lies on something it must not (the walks' check: nothing): two shown labels, a label on an obstacle, a
   * leader through another label or an obstacle, a label farther from its point than it may go (gate B, B1).
   */
  clashes() {
    const shown = this.boxes.filter((b) => b.alpha >= 0.4);
    const on = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
    const out = [];
    for (let i = 0; i < shown.length; i += 1) {
      for (let j = i + 1; j < shown.length; j += 1)
        if (on(shown[i], shown[j])) out.push(`${shown[i].text} over ${shown[j].text}`);
      // a letter with no other place stands over a person or Zero at 0,6 (`labelLayout › over`): never over a page box
      for (const o of this.obstacles)
        if (o.id !== shown[i].own && on(shown[i], o) && !(shown[i].over && !o.page))
          out.push(`${shown[i].text} on ${o.id}`);
      const far = [...String(shown[i].text ?? '')].length <= 2 ? REACH.letter : REACH.number;
      if (shown[i].moved > far + 1) out.push(`${shown[i].text} ${Math.round(shown[i].moved)} px from its point`);
    }
    for (const l of this.leaders ?? []) {
      if (l.alpha < 0.4) continue;
      for (const b of shown)
        if (b.text !== l.text && crosses(l, b)) out.push(`the leader of ${l.text} through ${b.text}`);
      for (const o of this.obstacles) if (o.page && crosses(l, o)) out.push(`the leader of ${l.text} on ${o.id}`);
    }
    return out;
  }
  /** The leaders drawn this frame (the walks' eyes). */
  leaderLines() {
    return (this.leaders ?? []).map(({ text, x0, y0, x1, y1 }) => ({ text, x0, y0, x1, y1 }));
  }

  clear() {
    this.ctx.clearRect(0, 0, this.layer.width, this.layer.height);
    this.boxes = [];
    this.leaders = [];
    this.inset = null;
  }

  dispose() {
    this.layer.remove();
  }
}
