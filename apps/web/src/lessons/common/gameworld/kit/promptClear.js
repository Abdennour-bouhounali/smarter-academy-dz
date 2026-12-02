/**
 * WHERE THE « E » BUBBLE STANDS when a card is in its way (gate B of unit 9, second reading: the bubble stood on the card
 * « من المرسى السابق » and on the register). The bubble is drawn with its bottom centre at (x, y), `w` × `h`; `boxes` are
 * what it must never cover (the instruction, the recall card, a world's register, what the world has just answered), in
 * the same canvas pixels. When they compete for the same place, THE BUBBLE MOVES: below, beside or above the box in its
 * way, to the nearest place that covers none of them and stays inside the canvas (`width` × `height`, an 8 px margin).
 * If no such place exists, it keeps the one that covers the least.
 */
const GAP = 8;

const overlap = (a, b) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
  Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

export function clearOfBoxes({ x, y, w, h, boxes, width, height }) {
  const half = w / 2;
  const rect = (p) => ({ left: p.x - half, right: p.x + half, top: p.y - h, bottom: p.y });
  const inside = (p) => p.x - half >= GAP && p.x + half <= width - GAP && p.y - h >= GAP && p.y <= height - GAP;
  const hits = (p) => boxes.filter((b) => overlap(rect(p), b) > 0);
  const start = { x, y };
  if (!hits(start).length) return start;
  const dist = (p) => Math.hypot(p.x - x, p.y - y);
  let best = null;
  let fallback = { p: start, cost: Infinity };
  let front = [start];
  const seen = new Set();
  for (let depth = 0; depth < 3 && front.length; depth += 1) {
    const next = [];
    for (const p of front)
      for (const b of hits(p))
        for (const q of [
          { x: p.x, y: b.bottom + GAP + h },
          { x: b.left - GAP - half, y: p.y },
          { x: b.right + GAP + half, y: p.y },
          { x: p.x, y: b.top - GAP },
        ]) {
          const key = `${Math.round(q.x)},${Math.round(q.y)}`;
          if (seen.has(key) || !inside(q)) continue;
          seen.add(key);
          const on = hits(q);
          if (!on.length) {
            if (!best || dist(q) < dist(best)) best = q;
          } else {
            const cost = on.reduce((s, bx) => s + overlap(rect(q), bx), 0);
            if (cost < fallback.cost) fallback = { p: q, cost };
            next.push(q);
          }
        }
    if (best) return best;
    front = next;
  }
  return fallback.p;
}
