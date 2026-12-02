/**
 * THE MINARET'S LAW — mission 1 « ظلّ المئذنة », BUILT (design v5.1 §3.1, §5.0 P1′). Pure: the yard, the minaret, the sun
 * at each hour, every shadow where the mathematics puts it for the SHAPE drawn (ground, the school's wall, the houses'
 * fronts and roofs), the lines a tape can be laid along and the marks that tie it, what a tie writes, the refusals, where
 * his ray lands for any height, where the ghost of the stick's triangle stops. The set (`gameworld/missionIsle/sets/
 * minaret.js`) DRAWS from it; the mission's data (`minaretShadow.js`) judges with it; nothing else decides.
 *
 * The set's frame, in metres: K (the centre of the minaret's base) is the origin; +x runs from the minaret's face across
 * the street to the school's wall; y is up; +z is the south. Every length that decides is EXACT (`numbers.js › M1S`);
 * floats are for drawing (the outlines) and are asserted against the exact numbers in the test.
 */
import { M1S, approx, compare, minus, over, read, tex, times, write } from './numbers';

const f = (x) => approx(x);
const HALF = f(M1S.half);
const KW = f(M1S.KW);

/** Where everything stands (metres, the set's frame). The shapes are the design's, never retouched for the eye. */
export const YARD = Object.freeze({
  shaft: { half: HALF, top: f(M1S.shaft) },
  spire: { r: 1, base: f(M1S.shaft), top: f(M1S.top) },
  gallery: f(M1S.balcony), // the muezzin's floor, behind the solid parapet (gate 4, condition 8)
  wall: { x: KW, h: f(M1S.wallH), z0: -18, z1: 18, t: 0.4 },
  houses: { front: -4, h: 7, back: -34, z0: -13, z1: 2.4 },
  // a low garden wall closes the yard on the south (1,2 m: it hides nothing from the camera, its shadow stays at its foot)
  south: { x0: -4, x1: 17.5, z: 13.6, h: 1.2 },
  mosque: { front: -4, h: 7, back: -18, z0: 2.6, z1: 15 },
  ground: { x0: -3.4, x1: KW - 0.5, z0: -11, z1: 12.5 },
  stick: { x: 8, z: 6 },
  table: { x: 5, z: 10.5 },
  amina: { x: 5.9, z: 11.4 },
  clock: { x: -4, y: 3.4, z: 8.5 },
  door: { x: 0, z: HALF }, // the door is on the north face, its stair in front of it
  stair: { rise: f(M1S.riser), depth: 0.4 },
  plaque: { x: -0.95, y: 1.6, z: HALF },
});

// ───────────────────────────── the sun ─────────────────────────────
/** The two hours of the clock: the tangent of the sun's elevation (exact) and the azimuth TOWARDS the sun. */
export const HOURS = Object.freeze({
  10: { tan: M1S.slope10, az: -Math.PI / 2 }, // from the east of the street: the shadows run +x, square to the wall
  17: { tan: M1S.slope17, az: Math.PI / 2 }, // from the west: the shadows run −x, over the houses' roofs
});
const DEG = Math.PI / 180;
/**
 * The sun between the two hours, `t` from 0 (10:00) to 1 (17:00): it passes the south, highest near noon. For DRAWING
 * the sweep only; at t = 0 and t = 1 it is exactly the hour's.
 */
export function sunAt(t) {
  const e0 = Math.atan(f(M1S.slope10));
  const e1 = Math.atan(f(M1S.slope17));
  const elev = e0 + (e1 - e0) * t + 22 * DEG * Math.sin(Math.PI * t);
  const az = -Math.PI / 2 + Math.PI * t;
  return { tan: Math.tan(elev), az };
}
/** The unit vector towards a sun { tan, az }. */
export function toSun({ tan, az }) {
  const t = typeof tan === 'number' ? tan : f(tan);
  const k = 1 / Math.sqrt(1 + t * t);
  return { x: Math.sin(az) * k, y: t * k, z: Math.cos(az) * k };
}
export const sunOf = (hour) => HOURS[hour];

// ───────────────────────────── the shapes that throw a shadow ─────────────────────────────
const box = (x0, x1, y0, y1, z0, z1) => {
  const v = [];
  for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) v.push({ x, y, z });
  return v;
};
/** The minaret's two convex parts: the shaft (a box, gallery and parapet inside its square) and the spire (a cone). */
export function bodies() {
  const { half, top } = YARD.shaft;
  const sp = YARD.spire;
  const cone = [{ x: 0, y: sp.top, z: 0 }];
  for (let k = 0; k < 48; k += 1) {
    const a = (k / 48) * Math.PI * 2;
    cone.push({ x: Math.cos(a) * sp.r, y: sp.base, z: Math.sin(a) * sp.r });
  }
  return { shaft: box(-half, half, 0, top, -half, half), spire: cone };
}
/** The school's 4 m wall (its shadow at 17:00 lies on the street) and the houses' block. */
const wallBody = () => {
  const w = YARD.wall;
  return box(w.x, w.x + w.t, 0, w.h, w.z0, w.z1);
};
const housesBody = () => {
  const h = YARD.houses;
  return box(h.back, h.front, 0, h.h, h.z0, h.z1);
};

// 2D helpers (pure floats)
function hull(pts) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [];
  for (const q of p) {
    while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 1e-12) lo.pop();
    lo.push(q);
  }
  const up = [];
  for (const q of [...p].reverse()) {
    while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 1e-12) up.pop();
    up.push(q);
  }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
/** Sutherland–Hodgman: keep the part of a polygon where `coord` (0 or 1) is ≤ (`sign` 1) or ≥ (`sign` −1) `c`. */
function clip(poly, coord, c, sign) {
  const inside = (p) => sign * (p[coord] - c) <= 1e-9;
  const out = [];
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const ia = inside(a);
    const ib = inside(b);
    if (ia) out.push(a);
    if (ia !== ib) {
      const t = (c - a[coord]) / (b[coord] - a[coord]);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}
const area = (poly) =>
  Math.abs(
    poly.reduce((s, p, i) => s + p[0] * poly[(i + 1) % poly.length][1] - poly[(i + 1) % poly.length][0] * p[1], 0),
  ) / 2;
/** Is the point inside the convex polygon (counter-clockwise or not)? */
export function inside(poly, x, y) {
  if (poly.length < 3) return false;
  let sign = 0;
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
    if (Math.abs(c) < 1e-12) continue;
    if (sign === 0) sign = Math.sign(c);
    else if (Math.sign(c) !== sign) return false;
  }
  return true;
}

/**
 * The shadow of a convex body for a sun `u` (unit, towards the sun) on each receiver, clipped where that receiver takes
 * the rays. Ground polygons are in (x, z); a wall or a house front in (z, y) at its x; a roof in (x, z) at its height.
 */
function shadowOf(verts, u) {
  const out = { ground: [], wall: [], front: [], roof: [] };
  if (u.y <= 0) return out;
  const onY = (c) => verts.map((p) => [p.x - ((p.y - c) / u.y) * u.x, p.z - ((p.y - c) / u.y) * u.z]);
  const onX = (c) =>
    verts
      .filter(() => Math.abs(u.x) > 1e-9)
      .map((p) => {
        const t = (p.x - c) / u.x;
        return [p.z - t * u.z, p.y - t * u.y];
      });
  const keep = (poly, list) => poly.length >= 3 && area(poly) > 1e-6 && list.push(poly);
  const W = YARD.wall;
  const H = YARD.houses;
  let g = hull(onY(0));
  // towards the wall (the ray goes +x: u.x < 0): the ground stops at the wall, the rest climbs it
  if (u.x < 0) {
    g = clip(g, 0, W.x, 1);
    let w = hull(onX(W.x));
    w = clip(clip(w, 1, 0, -1), 1, W.h, 1);
    w = clip(clip(w, 0, W.z0, -1), 0, W.z1, 1);
    keep(w, out.wall);
  }
  // towards the houses (−x): the ground stops at their front; above it, the front; above the front, the roofs
  if (u.x > 0) {
    g = clip(g, 0, H.front, -1);
    let fr = hull(onX(H.front));
    fr = clip(clip(fr, 1, 0, -1), 1, H.h, 1);
    fr = clip(clip(fr, 0, H.z0, -1), 0, H.z1, 1);
    keep(fr, out.front);
    let r = hull(onY(H.h));
    r = clip(clip(r, 0, H.front, 1), 0, H.back, -1);
    r = clip(clip(r, 1, H.z0, -1), 1, H.z1, 1);
    keep(r, out.roof);
  }
  keep(g, out.ground);
  return out;
}

/**
 * EVERY SHADOW of the yard for a sun { tan, az } (an hour of `HOURS`, or `sunAt(t)` during the sweep): the minaret's
 * shaft and spire — each its own convex polygon, never their hull (the spike on the wall is narrower than the band) —,
 * the school's wall, the houses and the stick. `{ minaret: { ground, wall, front, roof }, wall: {…}, houses: {…},
 * stick: [[x, z], [x, z]] }`.
 */
export function shadows(sun) {
  const u = toSun(sun);
  const b = bodies();
  const merge = (...all) => ({
    ground: all.flatMap((s) => s.ground),
    wall: all.flatMap((s) => s.wall),
    front: all.flatMap((s) => s.front),
    roof: all.flatMap((s) => s.roof),
  });
  const sk = YARD.stick;
  const len = f(M1S.stick) / (typeof sun.tan === 'number' ? sun.tan : f(sun.tan));
  return {
    minaret: merge(shadowOf(b.shaft, u), shadowOf(b.spire, u)),
    wall: shadowOf(wallBody(), u),
    houses: shadowOf(housesBody(), u),
    stick: [
      [sk.x, sk.z],
      [sk.x - Math.sin(sun.az) * len, sk.z - Math.cos(sun.az) * len],
    ],
  };
}

/** The highest point of the minaret's shadow on the wall at 10:00, and the top of its band — floats, for the test. */
export function wallTops(hour = 10) {
  const s = shadows(HOURS[hour]).minaret.wall;
  if (!s.length) return null;
  const tops = s.map((p) => Math.max(...p.map((q) => q[1])));
  return { E: Math.max(...tops), band: Math.min(...tops) };
}

// ───────────────────────────── what is exact on the wall ─────────────────────────────
/** E at 10:00: the ray through S meets the wall (the shadow's top). At 17:00 the wall holds no shadow: no E. */
export const markE = (hour) => (hour === 10 ? M1S.E : null);

// ───────────────────────────── the tape: its lines and their marks ─────────────────────────────
const TENTH = read('0,1');
/** A length as marks of 0,1 m (exact). */
export const marksOf = (len) => Number(write(over(len, TENTH)));
const m = (x) => `$${tex(x)}\\,\\mathrm{m}$`;

/** The text a tie writes into « المعطيات » — `{ id, text, length, unit, hour? }` (design §3.1 « the data »). */
export function datumOf(id, length) {
  const L = read(length);
  const T = {
    stick: `العصا: ${m(L)}`,
    'stickShadow@10': `ظلّ العصا عند الساعة العاشرة: ${m(L)}`,
    'stickShadow@17': `ظلّ العصا عند الساعة الخامسة: ${m(L)}`,
    side: `ضلع قاعدة المئذنة: ${m(L)}`,
    faceWall: `من واجهة المئذنة إلى الجدار: ${m(L)}`,
    'wallShadow@10': `الظلّ على الجدار عند الساعة العاشرة: ${m(L)}`,
    'wallBand@10': `حدّ الظلّ العريض على الجدار: ${m(L)}`,
    stair: `درجة السلّم: ${m(L)}`,
    'free:wall': `ارتفاع جدار المدرسة: ${m(L)}`,
  };
  const hour = /@(\d+)/.exec(id)?.[1];
  return { id, text: T[id] ?? `${m(L)}`, length: write(L), unit: 'm', ...(hour ? { hour: Number(hour) } : {}) };
}
export const PLAQUE = {
  id: 'plaque',
  text: `السلّم: ${write(M1S.stairs)} درجة`,
  length: write(M1S.stairs),
  unit: 'درجة',
};

/** The world's sentences of the tape (the refusals, a tape put down before its mark). */
export const SAY = {
  climb: 'الشريط لا يصعد المئذنة: هذا ما تبحث عنه.',
  inside: '$K$ داخل المئذنة: الشريط لا يدخل.',
  roofs: 'الظلّ على السطوح: لا يُقاس.',
  loose: (len) => `الشريط يقرأ ${m(len)}، ولم يُربط عند طرف: لا يُكتب.`,
  short: 'الشريط يقف قبل الجدار: لا يُكتب.',
  noAmina: 'العصا مع أمينة: ادعُها إلى مكان في الشمس.',
};

/**
 * THE LIT POINTS where Zero stands, and the lines a tape can take there, at `hour`, with what stands in the yard
 * (`amina`: she holds her stick at its spot). Each line: { id, label (what the prompt says), from {x,y,z}, dir, face
 * (the horizontal direction he must FACE to take it), max (marks), marks: [{ at, datum }], kind 'ground'|'up', short? },
 * or { refuse: SAY key }. A point: { id, stand {x, z}, r, lines | read | call | table | clock }.
 */
export function litPoints(hour, { amina = false, string = false } = {}) {
  const H = HALF;
  const sk = YARD.stick;
  const sdir = hour === 10 ? 1 : -1;
  const pts = [];
  if (!amina) pts.push({ id: 'spot', stand: { x: sk.x, z: sk.z + 1.1 }, r: 1.6, call: true });
  else
    pts.push({
      id: 'stick',
      stand: { x: sk.x, z: sk.z + 1.1 },
      r: 1.6,
      lines: [
        {
          id: 'stick',
          label: 'على العصا',
          from: { x: sk.x, y: 0, z: sk.z },
          dir: { x: 0, y: 1, z: 0 },
          face: { x: 0, z: -1 },
          max: 30,
          marks: [{ at: marksOf(M1S.stick), datum: 'stick' }],
          kind: 'up',
        },
        {
          id: `stickShadow@${hour}`,
          label: 'على ظلّ العصا',
          from: { x: sk.x, y: 0, z: sk.z },
          dir: { x: sdir, y: 0, z: 0 },
          face: { x: sdir, z: 0 },
          max: 40,
          marks: [{ at: marksOf(hour === 10 ? M1S.ten : M1S.five), datum: `stickShadow@${hour}` }],
          kind: 'ground',
          side: { x: 0, z: 0.7 },
        },
      ],
    });
  pts.push({
    id: 'corner',
    stand: { x: H + 0.75, z: -H - 0.75 },
    r: 1.25,
    lines: [
      {
        id: 'side',
        label: 'على قاعدة المئذنة',
        from: { x: H, y: 0, z: -H },
        dir: { x: 0, y: 0, z: 1 },
        face: { x: 0, z: 1 },
        max: 30,
        marks: [{ at: marksOf(M1S.side), datum: 'side' }],
        kind: 'ground',
        side: { x: 0.75, z: 0 },
      },
      { id: 'climb', label: 'إلى أعلى المئذنة', face: { x: -1, z: 0 }, refuse: 'climb' },
    ],
  });
  pts.push({
    id: 'face',
    stand: { x: H + 1.15, z: 0 },
    r: 1.0,
    lines: [
      {
        id: 'faceWall',
        label: 'على الشارع',
        from: { x: H, y: 0, z: 0 },
        dir: { x: 1, y: 0, z: 0 },
        face: { x: 1, z: 0 },
        max: marksOf(M1S.face),
        marks: [{ at: marksOf(M1S.face), datum: 'faceWall' }],
        kind: 'ground',
        side: { x: 0, z: -0.75 },
        short: 'short',
      },
      { id: 'inside', label: 'إلى $K$', face: { x: -1, z: 0 }, refuse: 'inside' },
    ],
  });
  const wallMarks =
    hour === 10
      ? [
          { at: marksOf(M1S.band), datum: 'wallBand@10' },
          { at: marksOf(M1S.E), datum: 'wallShadow@10' },
          { at: marksOf(M1S.wallH), datum: 'free:wall' },
        ]
      : [{ at: marksOf(M1S.wallH), datum: 'free:wall' }];
  pts.push({
    id: 'wallFoot',
    stand: { x: KW - 0.95, z: -0.6 },
    r: 1.2,
    lines: [
      {
        id: 'wallUp',
        label: 'على الجدار',
        from: { x: KW, y: 0, z: 0 },
        dir: { x: 0, y: 1, z: 0 },
        face: { x: 1, z: 0 },
        max: marksOf(M1S.wallH),
        marks: wallMarks,
        kind: 'up',
      },
      {
        id: 'faceWall',
        label: 'على الشارع',
        from: { x: KW, y: 0, z: 0 },
        dir: { x: -1, y: 0, z: 0 },
        face: { x: -1, z: 0 },
        max: marksOf(M1S.face),
        marks: [{ at: marksOf(M1S.face), datum: 'faceWall' }],
        kind: 'ground',
        side: { x: 0, z: -0.75 },
      },
    ],
  });
  pts.push({
    id: 'stair',
    stand: { x: 0.55, z: H + YARD.stair.depth + 0.85 },
    r: 0.8,
    lines: [
      {
        id: 'stair',
        label: 'على الدرجة',
        from: { x: 0, y: 0, z: H + YARD.stair.depth },
        dir: { x: 0, y: 1, z: 0 },
        face: { x: 0, z: -1 },
        max: 6,
        marks: [{ at: marksOf(M1S.riser), datum: 'stair' }],
        kind: 'up',
      },
    ],
  });
  pts.push({ id: 'plaque', stand: { x: YARD.plaque.x - 0.6, z: H + 1.25 }, r: 0.75, read: PLAQUE });
  if (hour === 17)
    pts.push({
      id: 'roofs',
      stand: { x: -2.9, z: -2.7 },
      r: 1.1,
      lines: [{ id: 'roofs', label: 'على ظلّ المئذنة', face: { x: -1, z: 0 }, refuse: 'roofs' }],
    });
  // the stick's ghost triangle, taken beside Amina (a free tool of the world: nothing asks for it)
  if (amina) pts.push({ id: 'ghostTake', stand: { x: sk.x - 1.45, z: sk.z + 0.95 }, r: 0.8, takeGhost: true });
  if (string) pts.push({ id: 'stringEnd', stand: { x: H + 1.15, z: 1.15 }, r: 0.8, ghost: 'string' });
  pts.push({ id: 'clock', stand: { x: YARD.clock.x + 1.3, z: YARD.clock.z }, r: 1.3, clock: true });
  pts.push({ id: 'table', stand: { x: YARD.table.x + 1.25, z: YARD.table.z - 0.9 }, r: 1.3, table: true });
  return pts;
}

/** Of the lines of a point, the one he FACES (`facing`: his horizontal direction { x, z }). */
export function facedLine(point, facing) {
  if (!point.lines?.length) return null;
  let best = null;
  let bd = -2;
  for (const l of point.lines) {
    const d = l.face.x * facing.x + l.face.z * facing.z;
    if (d > bd) {
      bd = d;
      best = l;
    }
  }
  return best;
}

/**
 * E (or the HUD's « اترك الشريط ») with the tape's end at `knots` marks: TIED when it is let go ON a mark (the datum is
 * written), read and NOT written anywhere else. → { tied: true, datum } | { tied: false, say }.
 */
export function tieAt(line, knots) {
  const mark = line.marks.find((k) => k.at === knots);
  if (mark) return { tied: true, datum: datumOf(mark.datum, times(knots, TENTH)) };
  const len = times(knots, TENTH);
  if (line.short && knots < line.max) return { tied: false, say: SAY.short, length: write(len) };
  return { tied: false, say: SAY.loose(len), length: write(len) };
}

// ───────────────────────────── the level string and the ghost of the stick's triangle (step 6) ─────────────────────────────
/** The level string: tied on the wall ONLY at E (marks of 0,1 m up the wall), then slid level to the face. */
export const STRING = Object.freeze({
  up: { from: { x: KW, y: 0, z: 0 }, max: marksOf(M1S.wallH), at: marksOf(M1S.E) },
  level: { max: marksOf(M1S.face) },
  say: {
    notE: 'الخيط يُربط عند العلامة المضيئة.',
    notFace: 'الخيط يُربط عند واجهة المئذنة.',
  },
});
/** The ghost's two lines: along the street (its foot on the ground) or along the string (its foot at E's height). */
export function ghostLine(on) {
  const y = on === 'string' ? f(M1S.E) : 0;
  const reach = marksOf(minus(minus(M1S.KW, M1S.half), M1S.ten)); // the tip from the face to the wall
  return {
    on,
    from: { x: HALF, y, z: 0 },
    dir: { x: 1, y: 0, z: 0 },
    max: reach,
    target: on === 'string' ? reach : null,
  };
}
/** Where the ghost's shadow tip is when its foot is `knots` marks from the face: { x, y } in the set's frame. */
export function ghostTip(on, knots) {
  const l = ghostLine(on);
  return { x: HALF + knots / 10 + f(M1S.ten), y: l.from.y };
}
/** The ghost's state for the hooks: 'on-E' when its tip lies on E, 'wall' when it stops at the wall's foot, else its line. */
export function ghostVerdict(on, knots) {
  const l = ghostLine(on);
  if (knots !== l.max) return on;
  return on === 'string' ? 'on-E' : 'wall';
}
export const GHOST_SAY = { wall: 'ظلّ العصا على الأرض، وظلّ المئذنة ينتهي على الجدار.' };

// ───────────────────────────── his height built (step 9), the gallery, the classmate ─────────────────────────────
/**
 * Where the 10:00 ray leaving a light at height `KS` on the minaret's axis lands: on the street (x < KW, y 0), at the
 * wall's foot, under E, ON E, above E, or over the wall. EXACT. → { on, x, y } (x, y exact strings).
 */
export function rayVerdict(KS) {
  const H = read(KS);
  const x = over(H, M1S.slope10);
  const c = compare(x, M1S.KW);
  if (c < 0) return { on: 'street', x: write(x), y: '0' };
  if (c === 0) return { on: 'foot', x: write(M1S.KW), y: '0' };
  const y = minus(H, times(M1S.KW, M1S.slope10));
  const onE = compare(y, M1S.E);
  const on = onE === 0 ? 'on-E' : onE < 0 ? 'below' : compare(y, M1S.wallH) > 0 ? 'over' : 'above';
  return { on, x: write(M1S.KW), y: write(y) };
}
/** Is a light at `KS` above the gallery (23,2)? */
export const aboveGallery = (KS) => compare(read(KS), M1S.balcony) > 0;

// ───────────────────────────── the world's words (prompts over a lit point, and its sentences) ─────────────────────────────
/** A number of marks of 0,1 m, written « 1,6 ». */
export const write10 = (knots) => write(times(knots, TENTH));
/** An exact number for drawing. */
export const num = (x) => f(read(x));
export const TEXT = Object.freeze({
  call: 'نادِ أمينة إلى هنا',
  called: 'زيرو: أمينة، هنا! — أمينة: أمسك عصاي شاقوليةً هنا.',
  read: 'اقرأ اللوحة',
  readSay: `اللوحة عند الباب: السلّم ${write(M1S.stairs)} درجة.`,
  clock17: 'أدر الساعة إلى 17:00',
  clock10: 'أدر الساعة إلى 10:00',
  table: 'افتح ورقتك عند طاولة أمينة',
  take: 'خذ الشريط',
  tie: 'اربط الشريط هنا',
  putDown: 'ضع الشريط',
  tied: (d) => `كُتب في المعطيات: ${d.text}`,
  read10: (d) => `الشريط يقرأ ${d.text.replace(/^.*: /, '')}.`,
  ghostTake: 'خذ مثلّث العصا',
  ghostAgain: 'خذ مثلّث العصا من جديد',
  ghostStreet: 'ضع المثلّث على الشارع',
  ghostString: 'ضع المثلّث على الخيط',
  ghostTaken: 'مثلّث العصا معك: العصا وظلّها وشعاعها. ضعه على خطّ لتزلقه بـ ← →.',
  stringTake: 'خذ الخيط الأفقي',
  stringUp: 'زيرو يصعد على لوحه: ↑ ↓ على الجدار، ثمّ E عند العلامة المضيئة.',
  stringTieE: 'اربط الخيط هنا',
  stringLevel: 'الخيط مربوط في $E$. ← → : مُدّه أفقيًّا إلى واجهة المئذنة، ثمّ E.',
  stringTieFace: 'اربط الخيط بالواجهة',
  stringTied: 'الخيط أفقيّ من $E$ إلى المئذنة. النقطة $L$ على محور المئذنة، خلف الواجهة.',
  ghostOnE: 'ظلّ العصا ينتهي في $E$: شعاعها يصل إلى القمّة $S$.',
});

// ───────────── THE STATEMENT'S NUMBERS IN THE WORLD (owner, 2026-11-29: « the numbers he is seeing in the exercise will
// appear also in the world ») — each number of the paper stands on the thing it measures, in the paper's notation ─────────────
/** A length as the paper writes it: « 1,6 m ». */
export const lengthText = (x) => `${write(x)} m`;
/** The minaret's unknown until his answer is built. */
export const UNKNOWN = '؟';
/**
 * The labels of the statement at `hour` (`amina`: her stick stands at its spot): { id, text, at { x, y, z } } in the set's
 * frame — never on Zero's or Amina's place. The street's and the wall's numbers sit beside the dimension lines the set
 * draws (`DIMS`), clear of the shadow band (|z| ≤ 1,5).
 */
export function statementLabels(hour, { amina = false } = {}) {
  const sk = YARD.stick;
  const L = [
    { id: 'side', text: lengthText(M1S.side), at: { x: HALF + 0.35, y: 0.55, z: -HALF - 0.55 } },
    { id: 'face', text: lengthText(M1S.face), at: { x: (HALF + KW) / 2, y: 0.45, z: -2.45 } },
    { id: 'riser', text: lengthText(M1S.riser), at: { x: 0.95, y: 0.5, z: HALF + YARD.stair.depth + 0.15 } },
    {
      id: 'stairs',
      text: `${write(M1S.stairs)} درجة`,
      at: { x: YARD.plaque.x, y: YARD.plaque.y + 0.75, z: HALF + 0.25 },
    },
  ];
  if (hour === 10) L.push({ id: 'wall', text: lengthText(M1S.E), at: { x: KW - 0.35, y: f(M1S.E) / 2, z: -2.35 } });
  if (amina) {
    const shadow = hour === 10 ? M1S.ten : M1S.five;
    const dir = hour === 10 ? 1 : -1;
    // beside the stick on the side away from Zero's spot (he stands south of it), and past the shadow's tip
    L.push({ id: 'stick', text: lengthText(M1S.stick), at: { x: sk.x + 0.75, y: 1.5, z: sk.z - 0.35 } });
    L.push({
      id: hour === 10 ? 'ten' : 'five',
      text: lengthText(shadow),
      at: { x: sk.x + dir * (f(shadow) + 0.75), y: 0.3, z: sk.z - 0.35 },
    });
  }
  return L;
}
/** The dimension lines the labels stand by: the street (face → wall) and the wall (W → E, 10:00 only). */
export const DIMS = Object.freeze({
  street: { a: { x: HALF, y: 0.05, z: -2.1 }, b: { x: KW, y: 0.05, z: -2.1 } },
  wall: { a: { x: KW - 0.03, y: 0, z: -1.85 }, b: { x: KW - 0.03, y: f(M1S.E), z: -1.85 } },
});
/** The tape CHECKS a number of the statement (it never gives one): what the world says when it is tied on its mark. */
export const checked = (datum) => `الشريط يقرأ ${datum.text.replace(/^.*: /, '')}: كما في نصّ التمرين.`;
/** The measures that stand in the statement (a tape tied on one of them CHECKS it); any other tape simply reads. */
export const IN_STATEMENT = Object.freeze([
  'stick',
  'stickShadow@10',
  'stickShadow@17',
  'side',
  'faceWall',
  'wallShadow@10',
  'stair',
]);
