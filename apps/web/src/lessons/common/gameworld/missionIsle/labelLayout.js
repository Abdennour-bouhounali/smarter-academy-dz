/**
 * THE SCENE'S LABELS NEVER ON EACH OTHER (pure; the drawing is `labelDeclutter.js`). A built mission writes the
 * statement's letters and numbers on the things they name (owner, 2026-11-29); turned with the mouse, two of them could
 * fall on each other, on Zero, on a person or on the answer box. `layoutLabels` places them again on the screen, every
 * frame, from their boxes:
 *   items      [{ key, x, y, w, h, prio, own, letter }] — the box's centre and size in pixels of the scene; `prio`
 *              (higher first) decides who stays at its anchor; `own` names an obstacle the label may touch (a person's
 *              name on her); `letter`: a point's letter, which stays NEAR its point (`REACH.letter`)
 *   obstacles  [{ id, x0, y0, x1, y1, page }] — boxes no label may enter (Zero, a person, the page's boxes); a `page`
 *              box (what the page marks `data-scene-avoid`: the paper, the answer box, the instruction, the header, the
 *              bubble — and the close-up) no LEADER may enter either
 *   view       { w, h } — the scene's size: a moved label stays inside it
 * → Map key → { dx, dy, fade } — the shift of its box (a leader line is drawn from the anchor when it is not 0) and
 *   whether no free place was found within reach (it then fades: never drawn over another, never sent across the screen).
 * Greedy and deterministic: the most important first, each at the nearest free place on rings round its anchor, the
 * directions tried up and down before the sides. A moved label's LEADER (from its anchor to the nearest point of its
 * box) is a thing of the screen too (gate B of unit 9 lesson 4, B1: leaders struck « 116 درجة », « 20 cm »…): it never
 * crosses another label or an obstacle, and no label placed after it lies on it.
 */
const PAD = 3;
/** How far a label may move from its point (px): a letter stays by its point; a number a little farther (gate B, B1). */
export const REACH = Object.freeze({ letter: 60, number: 110 });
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

/** The leader of a label moved by (dx, dy): from its anchor to the nearest point of its box. */
export function leaderOf(it, dx, dy) {
  const cx = it.x + dx;
  const cy = it.y + dy;
  return {
    x0: it.x,
    y0: it.y,
    x1: Math.max(cx - it.w / 2, Math.min(it.x, cx + it.w / 2)),
    y1: Math.max(cy - it.h / 2, Math.min(it.y, cy + it.h / 2)),
  };
}

/** Does the segment s cross the box b (Liang–Barsky)? An end on its edge does not count. */
export function crosses(s, b) {
  const dx = s.x1 - s.x0;
  const dy = s.y1 - s.y0;
  let t0 = 0;
  let t1 = 1;
  for (const [p, q] of [
    [-dx, s.x0 - b.x0],
    [dx, b.x1 - s.x0],
    [-dy, s.y0 - b.y0],
    [dy, b.y1 - s.y0],
  ]) {
    if (p === 0) {
      if (q <= 0) return false;
    } else {
      const r = q / p;
      if (p < 0) t0 = Math.max(t0, r);
      else t1 = Math.min(t1, r);
      if (t0 >= t1) return false;
    }
  }
  return t1 - t0 > 1e-6;
}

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
const RINGS = { letter: candidates(REACH.letter), number: candidates(REACH.number) };

export function layoutLabels(items, obstacles = [], view = null) {
  const order = items.map((it, i) => ({ it, i })).sort((a, b) => b.it.prio - a.it.prio || a.i - b.i);
  const placed = [];
  const leaders = [];
  const out = new Map();
  // a label first tries to leave the OTHER labels' points uncovered: a label lying on another's point would leave that
  // one no leader that does not strike it (it would fade) — only when nothing is free does it cover one
  const anchors = items.map((it) => ({ it, x: it.x, y: it.y }));
  for (const { it } of order) {
    const blocks = obstacles.filter((o) => o.id !== it.own);
    const others = anchors.filter((a) => a.it !== it && !out.has(a.it.key));
    let found = null;
    for (const spare of [true, false]) {
      for (const [dx, dy] of it.letter ? RINGS.letter : RINGS.number) {
        const b = boxOf(it, dx, dy);
        if (view && (b.x0 < 0 || b.y0 < 0 || b.x1 > view.w || b.y1 > view.h) && (dx || dy)) continue;
        if (placed.some((p) => hit(p, b)) || blocks.some((o) => hit(o, b))) continue;
        if (spare && others.some((a) => a.x > b.x0 && a.x < b.x1 && a.y > b.y0 && a.y < b.y1)) continue;
        // no label lies on a leader drawn before it
        if (leaders.some((s) => crosses(s, b))) continue;
        // its own leader enters no other label and no page box (an anchor under one has no leader: the label fades)
        const s = dx || dy ? leaderOf(it, dx, dy) : null;
        if (s && (placed.some((p) => crosses(s, p)) || blocks.some((o) => o.page && crosses(s, o)))) continue;
        found = [dx, dy, b, s];
        break;
      }
      if (found) break;
    }
    if (!found) {
      out.set(it.key, { dx: 0, dy: 0, fade: true });
      continue;
    }
    placed.push(found[2]);
    if (found[3]) leaders.push(found[3]);
    out.set(it.key, { dx: found[0], dy: found[1], fade: false });
  }
  return out;
}
