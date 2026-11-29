/**
 * THE SCENE'S LABELS NEVER ON EACH OTHER (pure; the drawing is `labelDeclutter.js`). A built mission writes the
 * statement's letters and numbers on the things they name (owner, 2026-11-29); turned with the mouse, two of them could
 * fall on each other, on Zero, on a person or on the answer box. `layoutLabels` places them again on the screen, every
 * frame, from their boxes:
 *   items      [{ key, x, y, w, h, prio, own }] — the box's centre and size in pixels of the scene; `prio` (higher first)
 *              decides who stays at its anchor; `own` names an obstacle the label may touch (a person's name on her)
 *   obstacles  [{ id, x0, y0, x1, y1 }] — boxes no label may cover (Zero, a person, the answer box)
 *   view       { w, h } — the scene's size: a moved label stays inside it
 * → Map key → { dx, dy, fade } — the shift of its box (a leader line is drawn from the anchor when it is not 0) and
 *   whether no free place was found within reach (it then fades: never drawn over another).
 * Greedy and deterministic: the most important first, each at the nearest free place on rings round its anchor, the
 * directions tried up and down before the sides.
 */
const PAD = 3;
const DIRS = [
  [0, -1],
  [0, 1],
  [1, -1],
  [-1, -1],
  [1, 1],
  [-1, 1],
  [1, 0],
  [-1, 0],
  [0.5, -1],
  [-0.5, -1],
  [0.5, 1],
  [-0.5, 1],
];

const hit = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
const boxOf = (it, dx, dy) => ({
  x0: it.x + dx - it.w / 2 - PAD,
  x1: it.x + dx + it.w / 2 + PAD,
  y0: it.y + dy - it.h / 2 - PAD,
  y1: it.y + dy + it.h / 2 + PAD,
});

/** The rings of candidate shifts round an anchor, nearest first, up to `reach` pixels. */
function candidates(reach, step = 10) {
  const out = [[0, 0]];
  for (let r = step; r <= reach; r += step)
    for (const [ux, uy] of DIRS) {
      const n = Math.hypot(ux, uy);
      out.push([Math.round((ux / n) * r), Math.round((uy / n) * r)]);
    }
  return out;
}
const RINGS = candidates(150);
// the statement's own letters and numbers (priority 4 and more) look farther before they fade
const FAR_RINGS = candidates(240);

export function layoutLabels(items, obstacles = [], view = null) {
  const order = items.map((it, i) => ({ it, i })).sort((a, b) => b.it.prio - a.it.prio || a.i - b.i);
  const placed = [];
  const out = new Map();
  for (const { it } of order) {
    const blocks = obstacles.filter((o) => o.id !== it.own);
    let found = null;
    for (const [dx, dy] of it.prio >= 4 ? FAR_RINGS : RINGS) {
      const b = boxOf(it, dx, dy);
      if (view && (b.x0 < 0 || b.y0 < 0 || b.x1 > view.w || b.y1 > view.h) && (dx || dy)) continue;
      if (placed.some((p) => hit(p, b)) || blocks.some((o) => hit(o, b))) continue;
      found = [dx, dy, b];
      break;
    }
    if (!found) {
      out.set(it.key, { dx: 0, dy: 0, fade: true });
      continue;
    }
    placed.push(found[2]);
    out.set(it.key, { dx: found[0], dy: found[1], fade: false });
  }
  return out;
}
