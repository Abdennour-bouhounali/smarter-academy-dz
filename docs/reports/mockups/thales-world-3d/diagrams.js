/**
 * The small flat diagrams of `../thales-world.html` (SVG). Every length is drawn to scale from the numbers written on it:
 * one function per diagram, the coordinates computed here, never placed by hand.
 */
const BLUE = '#3B5BDB';
const SOFT = '#748FFC';
const AMBER = '#F59E0B';
const GREEN = '#12A36B';
const VIOLET = '#7C3AED';
const INK = '#0F2147';
const WATER = '#bfeae6';

const f = (n) => (Math.round(n * 100) / 100).toString();
const line = (p, q, c = BLUE, w = 3, extra = '') =>
  `<line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const dot = (p, c = BLUE, r = 5) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${r}" fill="${c}"/>`;
const txt = (p, s, { c = INK, size = 17, anchor = 'middle', w = 800 } = {}) =>
  `<text x="${f(p[0])}" y="${f(p[1])}" fill="${c}" font-size="${size}" font-weight="${w}" text-anchor="${anchor}" dominant-baseline="middle" style="direction:${/[\u0600-\u06FF]/.test(s) ? 'rtl' : 'ltr'};unicode-bidi:isolate">${s}</text>`;
const svg = (w, h, body, bg = '#f4f8ff') =>
  `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" style="background:${bg}">${body}</svg>`;
const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
/** offset of a point perpendicular to p→q, by d pixels (to put a length beside its segment) */
const beside = (p, q, d) => {
  const m = mid(p, q);
  const dx = q[0] - p[0];
  const dy = q[1] - p[1];
  const L = Math.hypot(dx, dy);
  return [m[0] - (dy / L) * d, m[1] + (dx / L) * d];
};

/** A — the butterfly: rails crossing at the post O. OA = 6, OB = 9, AB = 8; OC = 12, OD = 18, CD = 16. */
export function butterfly() {
  // AB horizontal (the bank's direction): A = (ax, y), B = (ax + 8, y), |OA| = 6, |OB| = 9
  const bxax = 45 / 8; // bx + ax = (81 − 36) / 8
  const ax = (bxax - 8) / 2;
  const bx = ax + 8;
  const y = Math.sqrt(36 - ax * ax);
  const s = 21;
  const ox = 330;
  const oy = 190;
  const P = (x, yy) => [ox + x * s, oy - yy * s]; // y up
  const O = P(0, 0);
  const A = P(ax, y);
  const B = P(bx, y);
  const C = P(-2 * ax, -2 * y);
  const D = P(-2 * bx, -2 * y);
  let b = '';
  // the two banks of this side and of the other side (water between them and the post)
  b += `<rect x="0" y="${f(A[1] - 46)}" width="640" height="${f(C[1] - A[1] + 92)}" fill="${WATER}"/>`;
  b += line([0, A[1] - 8], [640, A[1] - 8], '#c9a56a', 6) + line([0, C[1] + 8], [640, C[1] + 8], '#c9a56a', 6);
  b += line(lerp(C, A, -0.12), lerp(C, A, 1.25), BLUE, 5);
  b += line(lerp(D, B, -0.08), lerp(D, B, 1.18), BLUE, 5);
  b += line(A, B, SOFT, 9) + line(C, D, SOFT, 9);
  b += dot(O, '#2b44b0', 8);
  b += txt([O[0] + 24, O[1] + 2], 'O');
  b += txt([A[0] - 18, A[1] - 20], 'A') + txt([B[0] + 18, B[1] - 20], 'B');
  b += txt([C[0] + 20, C[1] + 22], 'C') + txt([D[0] - 20, D[1] + 22], 'D');
  b += txt(beside(O, A, 16), '6', { c: BLUE }) + txt(beside(B, O, 16), '9', { c: BLUE });
  b += txt([mid(A, B)[0], A[1] - 22], '8 م', { c: '#3150c0' });
  b += txt(beside(C, O, 18), '12', { c: BLUE }) + txt(beside(O, D, 18), '18', { c: BLUE });
  b += txt([mid(C, D)[0], C[1] + 24], '16 م', { c: '#3150c0' });
  return svg(640, 490, b);
}

/** the bridge triangle in plan: A at the bottom, far bank at the top (AB = 20, AC = 24, BC = 16) */
function bridgePlan(ox, oy, s) {
  const xB = -2.5;
  const H = Math.sqrt(400 - 6.25);
  const P = (x, z) => [ox + x * s, oy - z * s];
  return { A: P(0, 0), B: P(xB, H), C: P(xB + 16, H), P, H };
}

/** A, lesson 2 — certify a beam: AM/AB = AN/AC = 3/5 (level) against AM/AB = 3/5, AN/AC = 7/12 (skew). */
export function converse() {
  let b = '';
  const panel = (ox, an, ok) => {
    const s = 13.2;
    const { A, B, C } = bridgePlan(ox, 300, s);
    const M = lerp(A, B, 12 / 20);
    const N = lerp(A, C, an / 24);
    let p = `<rect x="${ox - 70}" y="${B[1] - 26}" width="300" height="${A[1] - B[1] + 8}" fill="${WATER}"/>`;
    p += line([ox - 70, B[1] - 8], [ox + 230, B[1] - 8], '#c9a56a', 8);
    p += line(A, B, BLUE, 5) + line(A, C, BLUE, 5);
    // the level through M (parallel to the bank), dashed amber, to compare
    if (!ok) p += line(M, [M[0] + (C[0] - B[0]) * 0.6, M[1]], AMBER, 2, 'stroke-dasharray="6 5"');
    p += line(M, N, ok ? GREEN : VIOLET, 8);
    // the loaded cart on the beam
    const t = ok ? 0.5 : 0.86;
    const K = lerp(M, N, t);
    const ang = (Math.atan2(N[1] - M[1], N[0] - M[0]) * 180) / Math.PI;
    p += `<g transform="translate(${f(K[0])} ${f(K[1])}) rotate(${f(ang)})"><rect x="-17" y="-20" width="34" height="16" rx="3" fill="#f3f6fb" stroke="${INK}" stroke-width="2"/><circle cx="-9" cy="-3" r="4" fill="${INK}"/><circle cx="9" cy="-3" r="4" fill="${INK}"/></g>`;
    if (!ok) p += line([K[0] - 40, K[1] - 34], [K[0] - 8, K[1] - 34], VIOLET, 3, 'marker-end="url(#arrV)"');
    p += txt([A[0], A[1] + 18], 'A') + txt([B[0] - 14, B[1] - 22], 'B') + txt([C[0] + 14, C[1] - 22], 'C');
    p += txt([M[0] - 18, M[1]], 'M') + txt([N[0] + 18, N[1]], 'N');
    p += txt([ox + 80, 330], ok ? 'AM = 12 · AN = 14,4' : 'AM = 12 · AN = 14', { size: 16 });
    return p;
  };
  b += `<defs><marker id="arrV" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="${VIOLET}"/></marker></defs>`;
  b += panel(100, 14.4, true) + panel(420, 14, false);
  return svg(640, 350, b);
}

/** A, lesson 3 (and C) — the knotted rope: 5 equal knots from A; the last joined to B; parallels through the others. */
export function knots({ field = false } = {}) {
  const s = 26;
  const A = [60, 250];
  const Bp = [A[0] + 20 * s, A[1]];
  const ang = (-34 * Math.PI) / 180;
  const step = 3 * s;
  const K = [1, 2, 3, 4, 5].map((i) => [A[0] + Math.cos(ang) * step * i, A[1] + Math.sin(ang) * step * i]);
  let b = '';
  if (field) {
    const tones = ['#d8f0c0', '#c4e6a4', '#d8f0c0', '#c4e6a4', '#d8f0c0'];
    for (let i = 0; i < 5; i++)
      b += `<rect x="${f(A[0] + i * 4 * s)}" y="${A[1]}" width="${f(4 * s)}" height="70" fill="${tones[i]}" stroke="#9cc27a"/>`;
  }
  b += line(A, Bp, BLUE, 6);
  b += line(A, K[4], '#b8864b', 3);
  K.forEach((k, i) => {
    const foot = [A[0] + (20 * s * (i + 1)) / 5, A[1]];
    b += line(k, foot, i === 4 ? AMBER : SOFT, i === 4 ? 3.5 : 2.5, i === 4 ? '' : 'stroke-dasharray="7 5"');
    b += `<circle cx="${f(k[0])}" cy="${f(k[1])}" r="7" fill="#b8864b"/>`;
    if (i < 4) b += dot(foot, GREEN, 6);
  });
  b += txt([A[0] - 18, A[1] + 4], 'A') + txt([Bp[0] + 18, Bp[1] + 4], 'B');
  for (let i = 0; i < 5; i++) b += txt([A[0] + (i + 0.5) * 4 * s, A[1] + 22], '4', { c: GREEN, size: 16 });
  b += txt([K[4][0] + 14, K[4][1] - 12], '5', { size: 15 });
  b += txt([Bp[0] - 30, A[1] - 24], 'AB = 20', { size: 15 });
  return svg(640, field ? 330 : 300, b);
}

/** B — the dark room: a palm 6 m high at 12 m from the hole; the back wall 2 m behind; the image is 1 m, upside down. */
export function darkRoom() {
  const s = 32;
  const gx = 40;
  const gy = 250;
  const P = (x, y) => [gx + (x + 12) * s, gy - y * s];
  const hole = 1.5;
  const H = P(0, hole);
  const top = P(-12, 6);
  const foot = P(-12, 0);
  const imTop = P(2, hole - (6 - hole) / 6);
  const imFoot = P(2, hole + hole / 6);
  let b = `<rect x="${P(0, 0)[0]}" y="${P(0, 4)[1]}" width="${2 * s}" height="${4 * s}" fill="#1b2a52"/>`;
  b += line(P(-13, 0), P(2.6, 0), '#c9a56a', 5);
  b += line(P(0, 0), P(0, hole - 0.12), BLUE, 6) + line(P(0, hole + 0.12), P(0, 4), BLUE, 6);
  b += line(P(2, 0), P(2, 4), BLUE, 6) + line(P(0, 4), P(2, 4), BLUE, 6);
  b += line(top, imTop, AMBER, 2.5) + line(foot, imFoot, AMBER, 2.5);
  b += line(foot, top, '#8a5a2b', 7);
  [-50, -20, 15, 45].forEach((a) => {
    const r = (a * Math.PI) / 180;
    b += line(top, [top[0] + Math.cos(r) * 46, top[1] + Math.sin(r) * 22 - (Math.abs(a) < 30 ? 10 : -6)], '#2e9e5b', 6);
  });
  b += line(imFoot, imTop, GREEN, 7);
  b += txt([foot[0] - 22, (foot[1] + top[1]) / 2], '6 م');
  b += txt([(foot[0] + H[0]) / 2, gy + 24], '12 م');
  b += txt([(H[0] + imFoot[0]) / 2, gy + 24], '2 م');
  b += txt([imFoot[0] + 30, (imFoot[1] + imTop[1]) / 2], '1 م', { c: GREEN });
  return svg(560, 290, b);
}

/** B (lesson 4) and C — the sun: a staff 2 m with a shadow of 3 m; the minaret's shadow is 36 m ⇒ 24 m. */
export function minaret() {
  const s = 11;
  const gx = 110;
  const gy = 310;
  const P = (x, y) => [gx + x * s, gy - y * s];
  const tip = P(36, 0);
  const top = P(0, 24);
  let b = `<circle cx="40" cy="40" r="20" fill="#fde68a" stroke="${AMBER}" stroke-width="3"/>`;
  b += line(P(-2, 0), P(40, 0), '#c9a56a', 5);
  // the minaret: a tower 24 m with a small gallery
  b += `<rect x="${P(-1.6, 0)[0]}" y="${top[1]}" width="${3.2 * s}" height="${24 * s}" fill="#e9dcc4" stroke="${BLUE}" stroke-width="3"/>`;
  b += line(top, tip, AMBER, 2.5, 'stroke-dasharray="8 5"');
  b += line(P(0, 0), tip, '#5b6475', 7);
  b += line(P(33, 0), P(33, 2), BLUE, 6);
  b += line(P(33, 2), tip, AMBER, 2.5);
  b += line(P(33, 0), tip, '#5b6475', 7);
  b += txt([P(33, 1)[0] - 20, P(33, 1)[1]], '2');
  b += txt([P(34.5, 0)[0], gy + 22], '3');
  b += txt([P(18, 0)[0], gy + 22], '36 م');
  b += txt([P(-1.6, 12)[0] - 20, P(0, 12)[1]], '؟', { c: AMBER, size: 24 });
  return svg(600, 350, b);
}

/** B — the cone of light cut by two parallel screens: at 2 m a disc of radius 0,8; at 5 m, radius 2. */
export function cone() {
  const s = 70;
  const F = [50, 170];
  const P = (x, y) => [F[0] + x * s, F[1] - y * s];
  let b = `<path d="M${F[0]} ${F[1]} L${P(5.2, 2.08).join(' ')} L${P(5.2, -2.08).join(' ')} Z" fill="#fff3c4"/>`;
  b += line(F, P(5.2, 2.08), AMBER, 2.5) + line(F, P(5.2, -2.08), AMBER, 2.5);
  [
    [2, 0.8],
    [5, 2],
  ].forEach(([x, r]) => {
    b += `<ellipse cx="${P(x, 0)[0]}" cy="${F[1]}" rx="${r * s * 0.22}" ry="${r * s}" fill="none" stroke="${BLUE}" stroke-width="3"/>`;
    b += line(P(x, r), P(x, -r), BLUE, 3, 'stroke-dasharray="5 4"');
    b += line(
      [F[0], P(0, -2.35)[1] + (x === 2 ? -14 : 0)],
      [P(x, 0)[0], P(0, -2.35)[1] + (x === 2 ? -14 : 0)],
      '#94a3b8',
      1.5,
    );
    b += line(P(x, -2.15), [P(x, 0)[0], P(0, -2.35)[1] + 4], '#94a3b8', 1.5);
    b += txt([(F[0] + P(x, 0)[0]) / 2, P(0, -2.35)[1] + (x === 2 ? -26 : 14)], `${x} م`, { size: 16 });
    b += txt([P(x, r / 2)[0] + 34, P(x, r / 2)[1]], `r = ${String(r).replace('.', ',')}`, { c: BLUE, size: 15 });
  });
  b += line(F, P(5, 0), '#94a3b8', 1.5, 'stroke-dasharray="3 4"');
  b += dot(F, AMBER, 7) + txt([F[0] - 18, F[1]], 'F');
  return svg(460, 360, b);
}

/** C, lesson 2 — are the two canal banks parallel? SM = 6, SB = 15; SN = 8, SC = 20 (2/5 = 2/5). */
export function canal() {
  const s = 14;
  const S = [300, 30];
  const u1 = [Math.sin((-28 * Math.PI) / 180), Math.cos((-28 * Math.PI) / 180)];
  const u2 = [Math.sin((22 * Math.PI) / 180), Math.cos((22 * Math.PI) / 180)];
  const at = (u, d) => [S[0] + u[0] * d * s, S[1] + u[1] * d * s];
  const M = at(u1, 6);
  const B = at(u1, 15);
  const N = at(u2, 8);
  const C = at(u2, 20);
  const ext = (p, q, k) => [lerp(p, q, -k), lerp(p, q, 1 + k)];
  let b = '';
  const [b1a, b1b] = ext(M, N, 1.6);
  const [b2a, b2b] = ext(B, C, 0.75);
  b += `<path d="M${b1a.join(' ')} L${b1b.join(' ')} L${b2b.join(' ')} L${b2a.join(' ')} Z" fill="${WATER}"/>`;
  b += line(b1a, b1b, BLUE, 5) + line(b2a, b2b, BLUE, 5);
  b += line(S, B, '#b8864b', 2.5, 'stroke-dasharray="7 5"') + line(S, C, '#b8864b', 2.5, 'stroke-dasharray="7 5"');
  [S, M, N, B, C].forEach((p) => (b += dot(p, '#2b44b0', 6)));
  b += txt([S[0], S[1] - 16], 'S');
  b += txt([M[0] - 20, M[1] - 6], 'M') + txt([N[0] + 20, N[1] - 6], 'N');
  b += txt([B[0] - 20, B[1] + 14], 'B') + txt([C[0] + 20, C[1] + 14], 'C');
  b += txt(beside(S, M, 16), '6', { c: '#7a5a2b' }) + txt(beside(N, S, 16), '8', { c: '#7a5a2b' });
  b += txt(beside(M, B, 16), '9', { c: '#7a5a2b' }) + txt(beside(C, N, 16), '12', { c: '#7a5a2b' });
  return svg(640, 330, b);
}
