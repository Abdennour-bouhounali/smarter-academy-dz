/**
 * THE SAND of the experiment `construct` (`InquiryConstruct.jsx`) — the exact figure of his construction AND its
 * tools, drawn here in one SVG (viewBox 600 × 430, drawn 600 px wide in the forge's frame: a 13-unit label is ≥ 13 px
 * on screen): the knot rings, the compass and its opening, the rope, the set-square and the lines it lets down; the
 * two parallels and their marks; the two rays, the ropes laid on them and the ruler. No graduated ruler and no grid:
 * the sand is the palette's ground with a faint ripple. Every point is computed exactly (`construct*.js`); floats are
 * for drawing only. A number is written by `SvgNum` (a fraction over a real bar, a root with its sign — never « p/q »,
 * defects D41); a point beyond the frame is an edge arrow with its distance. `dir="ltr"`: A stands on the left.
 */
import { useEffect, useState } from 'react';
import { approx, write } from '../kit/exact';
import { lenApprox, lenRead } from './surd';
import { COS, SIN, divideMeasure, knotsOf, marksOf, rayOf } from './constructDivide';
import { ratioMeasure, COUNT_MAX } from './constructRatio';
import { fourthMeasure, guessMax, ropeC } from './constructFourth';
import { CONSTRUCT_TEXT } from './constructText';

const W = 600;
const H = 430;
const PAD = 44;
const LETTER = 21;
const NUM = 15;
const [CS, SN] = [approx(COS), approx(SIN)];
const RAY_V = [3 / 5, 4 / 5];

/** A uniform map from world units (y up) to the sand, holding every listed point inside the padding. */
function frameOf(pts, { padX = PAD, padTop = PAD, padBottom = PAD } = {}) {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.min((W - 2 * padX) / Math.max(x1 - x0, 1e-6), (H - padTop - padBottom) / Math.max(y1 - y0, 1e-6));
  const ox = (W - (x1 - x0) * k) / 2 - x0 * k;
  const oy = padTop + (H - padTop - padBottom - (y1 - y0) * k) / 2 + y1 * k;
  const at = ([x, y]) => [ox + x * k, oy - y * k];
  return { k, at, inside: ([x, y]) => x >= 6 && x <= W - 6 && y >= 6 && y <= H - 6 };
}

const f1 = (v) => v.toFixed(1);
const pts = (list) => list.map((p) => p.map(f1).join(',')).join(' ');
const unit = (d) => {
  const l = Math.hypot(d[0], d[1]) || 1;
  return [d[0] / l, d[1] / l];
};

/** The walks run the forge fast (`window.__forgeFast`, as kit/RuleForge.jsx): the slide then takes a few frames. */
const FAST = () => import.meta.env.DEV && typeof window !== 'undefined' && window.__forgeFast;
const SLIDE_MS = 560;

/**
 * THE SLIDE (gate B1): once he has laid the set-square, the world slides it along the ruler through each mark, one
 * by one. Returns how many marks it has passed (0 … n) for the construction `key`; it starts again when the key
 * changes, and jumps to the end when motion is reduced. Before mounting (a render on the server) it is 0: every line
 * is in the markup, waiting.
 */
function useSlide(key, n, on) {
  const [t, setT] = useState({ key: null, i: 0 });
  useEffect(() => {
    if (!on) return undefined;
    const still = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (still || n === 0) {
      setT({ key, i: n });
      return undefined;
    }
    let i = 0;
    setT({ key, i: 0 });
    const id = setInterval(
      () => {
        i += 1;
        setT({ key, i });
        if (i >= n) clearInterval(id);
      },
      FAST() ? 30 : SLIDE_MS,
    );
    return () => clearInterval(id);
  }, [key, n, on]);
  return t.key === key ? t.i : 0;
}

/** A ruler laid along the line from p toward q (no graduation: the world measures nothing), on the side `side` (±1). */
function Ruler({ p, q, side = 1, width = 13 }) {
  const u = unit([q[0] - p[0], q[1] - p[1]]);
  const n = [-u[1] * side * width, u[0] * side * width];
  return (
    <polygon
      points={pts([p, q, [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]])}
      className="np-cx__ruler"
      data-cx-tool="ruler"
    />
  );
}

/**
 * A number of the world on the sand: « 47 », « 6,5 », a fraction over a real bar, a root « 6√41 » over its
 * denominator. `v` is the exact text (`kit/exact.js › write`, `surd.js › lenWrite`).
 */
function SvgNum({ x, y, v, className = 'np-cx__num', size = NUM, prefix = '', anchor = 'middle' }) {
  const { q, r } = lenRead(String(v));
  const neg = q.n < 0n;
  const n = neg ? -q.n : q.n;
  // a decimal is written as it is (« 6,5 »); a fraction, or a root over a denominator, over a real bar
  const decimal = r === 1n && !write(q).includes('/');
  const top = r === 1n ? `${neg ? '−' : ''}${n}` : `${neg ? '−' : ''}${n === 1n ? '' : n}√${r}`;
  if (decimal || q.d === 1n) {
    const plain = decimal ? write(q).replace('-', '−') : top;
    // a name before the number (« a = 15 », « c = √41 »), read left to right (defects D61)
    return (
      <text
        x={f1(x)}
        y={f1(y + size * 0.35)}
        textAnchor={anchor}
        direction="ltr"
        className={className}
        fontSize={size}
        data-cx-num={v}
      >
        {prefix && <tspan className="np-cx__num-name">{prefix}</tspan>}
        {plain}
      </text>
    );
  }
  const w = Math.max(String(top).length, String(q.d).length) * size * 0.62 + 4;
  return (
    <g className={className} data-cx-num={v} data-frac>
      {prefix && (
        <text x={f1(x - w / 2 - 3)} y={f1(y + size * 0.35)} textAnchor="end" direction="ltr" fontSize={size}>
          {prefix}
        </text>
      )}
      <text x={f1(x)} y={f1(y - 3)} textAnchor="middle" direction="ltr" fontSize={size}>
        {top}
      </text>
      <line x1={f1(x - w / 2)} x2={f1(x + w / 2)} y1={f1(y + 1)} y2={f1(y + 1)} className="np-cx__bar" />
      <text x={f1(x)} y={f1(y + size + 1)} textAnchor="middle" fontSize={size}>
        {String(q.d)}
      </text>
    </g>
  );
}

/** A point's letter, italic, with its subscript (P₇ as « P » and « 7 »); drawn left to right. */
function Letter({ x, y, name, k, className = '' }) {
  return (
    <text x={f1(x)} y={f1(y)} textAnchor="middle" className={`np-cx__letter ${className}`} fontSize={LETTER}>
      {name}
      {k != null && (
        <tspan fontSize={14} dy={5}>
          {k}
        </tspan>
      )}
    </text>
  );
}

/** An arrow at the edge of the sand for a point beyond it, with its distance written. */
function EdgeArrow({ at, dir, v }) {
  const [x, y] = at;
  const s = dir > 0 ? 1 : -1;
  return (
    <g className="np-cx__edge" data-cx-edge={v}>
      <polygon
        points={pts([
          [x, y - 9],
          [x + s * 14, y],
          [x, y + 9],
        ])}
      />
      <SvgNum x={x - s * 26} y={y - 24} v={v} />
    </g>
  );
}

/** The sand's ground: the palette's ground, a faint ripple, a rounded frame. */
function Ground({ id, children, label, mode }) {
  return (
    <svg className="np-cx__svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} dir="ltr" data-cx-sand={mode}>
      <defs>
        <pattern id={`${id}-ripple`} width="64" height="22" patternUnits="userSpaceOnUse">
          <path d="M0 14 Q16 8 32 14 T64 14" className="np-cx__ripple" />
        </pattern>
        <clipPath id={`${id}-box`}>
          <rect width={W} height={H} rx="16" />
        </clipPath>
        <marker id={`${id}-tip`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <path d="M0 0L10 5L0 10z" className="np-cx__tip" />
        </marker>
      </defs>
      <g clipPath={`url(#${id}-box)`}>
        <rect width={W} height={H} className="np-cx__ground" />
        <rect width={W} height={H} fill={`url(#${id}-ripple)`} />
        {children}
      </g>
    </svg>
  );
}

/**
 * A set-square: the right angle at `at`, the EDGE the world draws along running along `u` (a unit direction) for
 * `size`, the other side of the right angle along `n` (a unit normal) for `leg` (`size × 0.55` by default). The edge is
 * drawn bold. `to` moves it (a CSS translation, so the slide is seen); `ghost` draws it as a preview.
 */
function SetSquare({ at, u, n, size = 88, leg = size * 0.55, to = null, ghost = false, hook = {} }) {
  const o = at;
  const a = [o[0] + u[0] * size, o[1] + u[1] * size];
  const b = [o[0] + n[0] * leg, o[1] + n[1] * leg];
  const move = to ? { transform: `translate(${f1(to[0] - at[0])}px, ${f1(to[1] - at[1])}px)` } : undefined;
  return (
    <g className={`np-cx__square ${ghost ? 'is-ghost' : ''}`} data-cx-tool="square" style={move} {...hook}>
      <polygon points={pts([o, a, b])} />
      <line x1={f1(o[0])} y1={f1(o[1])} x2={f1(a[0])} y2={f1(a[1])} className="np-cx__square-edge" />
      <polyline
        points={pts([
          [o[0] + u[0] * 12, o[1] + u[1] * 12],
          [o[0] + u[0] * 12 + n[0] * 12, o[1] + u[1] * 12 + n[1] * 12],
          [o[0] + n[0] * 12, o[1] + n[1] * 12],
        ])}
        className="np-cx__square-mark"
      />
    </g>
  );
}

/** The normal to `u` on the side of point `away` opposite… or toward it (`toward`): a unit vector. */
function sideOf(u, from, away, toward = false) {
  const n = [-u[1], u[0]];
  const d = (away[0] - from[0]) * n[0] + (away[1] - from[1]) * n[1];
  const s = d > 0 === toward ? 1 : -1;
  return [n[0] * s, n[1] * s];
}

/** The point where the segment from p to q leaves the sand, if it does (for an edge arrow). */
function clipTo(p, q) {
  let t = 1;
  for (const [i, lo, hi] of [
    [0, 8, W - 8],
    [1, 8, H - 8],
  ]) {
    const d = q[i] - p[i];
    if (q[i] > hi && d) t = Math.min(t, (hi - p[i]) / d);
    if (q[i] < lo && d) t = Math.min(t, (lo - p[i]) / d);
  }
  return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
}

// ─────────────────────────────────────────── divide ───────────────────────────────────────────

/** Ticks of equal parts: parts of one length share a count of ticks (1 for the first length met, 2 for the next…). */
function tickGroups(parts) {
  const seen = [];
  return parts.map((p) => {
    let g = seen.indexOf(p);
    if (g < 0) g = seen.push(p) - 1;
    return g + 1;
  });
}

export function DivideSand({ round, s, kept = null, onMark = null, preview = null }) {
  const { A, B, len } = round.seg;
  const L = approx(len);
  const sign = rayOf(round) === 'down' ? -1 : 1;
  const u = [CS, sign * SN];
  const marks = marksOf(s.steps);
  const last = marks.at(-1) ?? 0;
  const laying = s.stage === 'steps' || s.stage === 'reopen';
  const tipLen = Math.max(last + (laying ? s.opening : 0) + 3, L * 0.75);
  const lines = s.join != null && s.square != null && (s.stage === 'predict' || s.stage === 'shown');
  const m = lines ? divideMeasure(len, s.steps, s.join, s.square) : null;
  const ghosts = kept ? divideMeasure(len, kept.steps, kept.join, kept.square).inside.map(approx) : [];
  const box = [
    [0, 0],
    [L, 0],
    [tipLen * u[0], tipLen * u[1]],
    [0, sign * 2],
  ];
  if (m && s.stage === 'shown')
    for (const { x } of m.meets) if (x != null && approx(x) <= 2.5 * L) box.push([approx(x), 0]);
  const F = frameOf(box, { padTop: sign > 0 ? 40 : 70, padBottom: sign > 0 ? 70 : 40 });
  const a = F.at([0, 0]);
  const b = F.at([L, 0]);
  const P = marks.map((d) => F.at([d * u[0], d * u[1]]));
  const tip = F.at([tipLen * u[0], tipLen * u[1]]);
  const gap = marks.length > 1 ? Math.min(...marks.map((d, i) => d - (marks[i - 1] ?? 0))) * F.k : 99;
  const named = (k) => gap >= 26 || k === 1 || k === marks.length || k === s.join;
  const [lo, hi] = knotsOf(round);
  // the knots of the prediction, until the world answers: then the parts' ticks alone stand on [AB] (gate N5)
  const knotTicks = !round.given && round.keep == null && s.stage !== 'shown';
  const below = sign > 0 ? 1 : -1; // the side of (AB) away from the ray
  const id = `np-cx-d${round.id ?? ''}`;

  // ── the set-square, slid along a ruler laid on the ray (gate B1; gate B 2: it always RESTS against that ruler) ──
  //   join: its right angle at P_j, its edge on (P_jB), its other side along the ray (the ruler);
  //   perp: its right angle on (AB), one side on (AB), the other — the edge it draws with — perpendicular to (AB), its
  //         long side on the ruler (a 3-4-5 set-square, as the rope of the ray): laid from A, the triangle A F T.
  const edgeOn = lines ? s.square : preview && s.join != null ? preview : null;
  const shown = s.stage === 'shown';
  const rayS = unit([F.at(u)[0] - a[0], F.at(u)[1] - a[1]]);
  const PERP_T = 118; // px from A to the set-square's top corner along the ruler
  const top0 = [a[0] + rayS[0] * PERP_T, a[1] + rayS[1] * PERP_T];
  const foot0 = [top0[0], a[1]];
  const startAt = edgeOn === 'join' ? P[s.join - 1] : foot0;
  const edgeU = edgeOn === 'join' ? unit([b[0] - startAt[0], b[1] - startAt[1]]) : unit([0, top0[1] - foot0[1]]);
  // join: its body away from A, so the lines it draws stay in sight; perp: its other side on (AB), toward A
  const bodyN = edgeOn === 'join' ? sideOf(edgeU, startAt, a) : [-1, 0];
  // the order it passes the marks: from where it was laid, the nearest first
  const order = !edgeOn
    ? []
    : edgeOn === 'join'
      ? [
          ...Array.from({ length: s.join - 1 }, (_, i) => s.join - 1 - i),
          ...Array.from({ length: marks.length - s.join }, (_, i) => s.join + 1 + i),
        ]
      : Array.from({ length: marks.length }, (_, i) => i + 1).filter((k) => k !== s.join);
  const slideKey = `${round.id ?? ''}:${s.i}:${s.steps.join('.')}:${s.join}:${s.square}`;
  const passed = useSlide(slideKey, order.length, lines && s.stage === 'predict');
  const reached = shown ? order.length : lines ? passed : 0;
  const mark = reached > 0 ? P[order[reached - 1] - 1] : null;
  // where its right angle stands: at the mark (join), or slid along the ruler until its edge passes through the mark
  const where = !mark
    ? startAt
    : edgeOn === 'join'
      ? mark
      : [foot0[0] + mark[0] - top0[0], foot0[1] + mark[1] - top0[1]];
  const drawn = new Set(order.slice(0, reached));
  const rulerFrom = F.at([-3 * u[0], -3 * u[1]]);
  const rulerTo = F.at([(last + 3) * u[0], (last + 3) * u[1]]);
  // the ruler under the ray, on the side away from the set-square's body (perp: the body lies between the ray and (AB))
  const bodySide = edgeOn === 'join' ? bodyN : [0, below];
  const rulerSide = (() => {
    const r = unit([rulerTo[0] - rulerFrom[0], rulerTo[1] - rulerFrom[1]]);
    // perp: the ruler on the far side of the ray from (AB), its edge on the ray, the set-square's long side against it
    if (edgeOn === 'perp') return -r[1] * bodySide[0] + r[0] * bodySide[1] > 0 ? -1 : 1;
    return -r[0] * bodySide[1] + r[1] * bodySide[0] > 0 ? -1 : 1;
  })();
  // does it rest against the ruler? perp: its long side IS on it; join: its other side within 15° of the ray (gate B 2)
  const rests =
    edgeOn === 'perp' ||
    (edgeOn === 'join' && Math.abs(bodyN[0] * rayS[1] - bodyN[1] * rayS[0]) < Math.sin(Math.PI / 12));

  return (
    <Ground id={id} label={CONSTRUCT_TEXT.sheet.divide(A, B)} mode="divide">
      {edgeOn && marks.length > 0 && <Ruler p={rulerFrom} q={rulerTo} side={rulerSide} />}
      {/* the ray, given; the marks ride on it */}
      <line
        x1={f1(a[0])}
        y1={f1(a[1])}
        x2={f1(tip[0])}
        y2={f1(tip[1])}
        className="np-cx__ray"
        markerEnd={`url(#${id}-tip)`}
      />
      {/* the segment [AB], brand blue */}
      <line x1={f1(a[0])} y1={f1(a[1])} x2={f1(b[0])} y2={f1(b[1])} className="np-cx__seg" />
      {knotTicks &&
        [lo, hi].map((t, i) => {
          const p = F.at([t, 0]);
          // the two knots stand one knot apart (about 13 px): « 6 » and « 7 » side by side read « 67 » (the owner's
          // screen, 2026-11-29). Each is read alone: the first right under its tick, the second one row further, on
          // a leader, each turned away from the other
          const drop = i === 0 ? 26 : 50;
          const side = i === 0 ? -1 : 1;
          return (
            <g key={t} className="np-cx__knot" data-cx-knot={t}>
              <line x1={f1(p[0])} x2={f1(p[0])} y1={f1(p[1] - 7)} y2={f1(p[1] + 7)} />
              {i > 0 && (
                <line
                  x1={f1(p[0])}
                  x2={f1(p[0] + 6)}
                  y1={f1(p[1] + below * 9)}
                  y2={f1(p[1] + below * (drop - 12))}
                  className="np-cx__leader"
                />
              )}
              <text
                x={f1(p[0] + side * 4)}
                y={f1(p[1] + below * drop + 5)}
                textAnchor={side < 0 ? 'end' : 'start'}
                fontSize={NUM}
                direction="ltr"
              >
                {t}
              </text>
            </g>
          );
        })}
      {ghosts.map((x, i) => {
        const p = F.at([x, 0]);
        return <circle key={i} cx={f1(p[0])} cy={f1(p[1])} r="7" className="np-cx__ghost" data-cx-ghost />;
      })}
      {/* the rope from the joined mark to B */}
      {s.join != null && P[s.join - 1] && (
        <line
          x1={f1(P[s.join - 1][0])}
          y1={f1(P[s.join - 1][1])}
          x2={f1(b[0])}
          y2={f1(b[1])}
          className="np-cx__rope"
          data-cx-rope={s.join}
        />
      )}
      {/* the lines drawn along the edge from every other mark, one by one as the set-square passes; stopped short of
          (AB) until the world answers */}
      {m &&
        m.meets.map(({ k, x }) => {
          if (k === s.join) return null;
          const from = P[k - 1];
          const to = F.at([approx(x), 0]);
          const end = shown ? clipTo(from, to) : [from[0] + (to[0] - from[0]) * 0.8, from[1] + (to[1] - from[1]) * 0.8];
          return (
            <line
              key={k}
              x1={f1(from[0])}
              y1={f1(from[1])}
              x2={f1(end[0])}
              y2={f1(end[1])}
              className={`np-cx__drawn ${drawn.has(k) ? '' : 'is-waiting'}`}
              data-cx-line={k}
            />
          );
        })}
      {edgeOn && startAt && (
        <SetSquare
          at={startAt}
          u={edgeU}
          n={bodyN}
          {...(edgeOn === 'perp' ? { size: Math.abs(top0[1] - foot0[1]), leg: foot0[0] - a[0] } : {})}
          to={where}
          ghost={!lines}
          hook={{
            'data-cx-edge-on': edgeOn,
            'data-cx-rest': rests ? 'ruler' : 'across',
            'data-cx-preview': lines ? undefined : edgeOn,
            'data-cx-slide': lines ? reached : undefined,
            'data-cx-slid': lines && reached >= order.length ? '' : undefined,
          }}
        />
      )}
      {/* the compass: its two legs over the next step, the opening written at its hinge */}
      {laying && (
        <Compass from={P.at(-1) ?? a} u={[u[0], -u[1]]} r={s.opening * F.k} side={-sign} opening={s.opening} />
      )}
      {/* the points on (AB) once the world has let the lines down */}
      {m && shown && <DivideShown m={m} F={F} L={L} below={below} />}
      {[a, b].map((p, i) => (
        <circle key={i} cx={f1(p[0])} cy={f1(p[1])} r="5" className="np-cx__dot" />
      ))}
      <Letter x={a[0] - 16} y={a[1] + below * 26 + 7} name={A} />
      <Letter x={b[0] + 4} y={b[1] + below * 30 + 7} name={B} />
      {P.map((p, i) => {
        const k = i + 1;
        const pick = onMark && s.stage === 'join';
        return (
          <g
            key={k}
            className={`np-cx__mark ${k === s.join ? 'is-joined' : ''} ${pick ? 'is-pickable' : ''}`}
            onClick={pick ? () => onMark(k) : undefined}
            data-iq-mark-dot={pick ? k : undefined}
          >
            <circle cx={f1(p[0])} cy={f1(p[1])} r={pick ? 11 : 7} />
            {named(k) && <Letter x={p[0] - 14 * u[1] * sign} y={p[1] - sign * 18} name="P" k={k} />}
          </g>
        );
      })}
    </Ground>
  );
}

/**
 * The compass over one step: legs from `from` to the next mark, the arc it scratches, the opening at its hinge. Drawn
 * tall (its hinge well above the step) and its opening large, beside a column that is mostly empty (gate N15).
 */
function Compass({ from, u, r, side, opening }) {
  const to = [from[0] + u[0] * r, from[1] + u[1] * r];
  const n = [-u[1] * side, u[0] * side];
  const mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  // tall enough to be seen, never so tall that its opening leaves the sand
  const tall = Math.min(Math.max(r * 0.95, 58), 76);
  const h = [mid[0] + n[0] * tall, mid[1] + n[1] * tall];
  const ang = Math.atan2(u[1], u[0]);
  const arc = (t) => [from[0] + r * Math.cos(ang + t), from[1] + r * Math.sin(ang + t)];
  const [p0, p1] = [arc(-0.34), arc(0.34)];
  return (
    <g className="np-cx__compass" data-cx-tool="compass">
      <path
        d={`M${f1(p0[0])},${f1(p0[1])} A${f1(r)},${f1(r)} 0 0 1 ${f1(p1[0])},${f1(p1[1])}`}
        className="np-cx__arc"
      />
      <polyline points={pts([from, h, to])} className="np-cx__legs" />
      <circle cx={f1(h[0])} cy={f1(h[1])} r="7" className="np-cx__hinge" />
      <circle cx={f1(to[0])} cy={f1(to[1])} r="5" className="np-cx__next" />
      <text
        x={f1(Math.min(W - 18, Math.max(18, h[0] + n[0] * 24)))}
        y={f1(Math.min(H - 8, Math.max(26, h[1] + n[1] * 24 + 8)))}
        textAnchor="middle"
        fontSize={24}
        direction="ltr"
        className="np-cx__opening"
        data-cx-opening={opening}
      >
        {opening}
      </text>
    </g>
  );
}

function DivideShown({ m, F, L, below }) {
  const cuts = [0, ...m.inside.map(approx), L];
  const groups = tickGroups(m.parts);
  return (
    <g data-cx-shown="divide">
      {m.parts.map((v, i) => {
        const x0 = F.at([cuts[i], 0]);
        const x1 = F.at([cuts[i + 1], 0]);
        const mx = (x0[0] + x1[0]) / 2;
        const room = x1[0] - x0[0];
        return (
          <g key={i} data-cx-part={v}>
            {Array.from({ length: groups[i] }, (_, t) => (
              <line
                key={t}
                x1={f1(mx - (groups[i] - 1) * 3 + t * 6)}
                x2={f1(mx - (groups[i] - 1) * 3 + t * 6)}
                y1={f1(x0[1] - 7)}
                y2={f1(x0[1] + 7)}
                className="np-cx__tick"
              />
            ))}
            {room >= 30 && <SvgNum x={mx} y={x0[1] + below * 30} v={v} />}
          </g>
        );
      })}
      {m.meets.map(({ k, x }) => {
        const xv = approx(x);
        const p = F.at([xv, 0]);
        if (!F.inside(p)) return <EdgeArrow key={k} at={[W - 22, p[1]]} dir={1} v={x} />;
        if (xv >= L - 1e-9 && xv <= L + 1e-9) return null;
        return (
          <g key={k} className="np-cx__meet" data-cx-meet={k}>
            <circle cx={f1(p[0])} cy={f1(p[1])} r="6" />
            {/* M₁ under its point, below the parts' lengths, on a short leader — never on the line from P₁ (gate N5) */}
            {k === 1 && (
              <>
                <line
                  x1={f1(p[0])}
                  x2={f1(p[0])}
                  y1={f1(p[1] + below * 9)}
                  y2={f1(p[1] + below * 44)}
                  className="np-cx__leader-m"
                />
                <Letter x={p[0]} y={p[1] + below * 62 + (below > 0 ? 0 : 14)} name="M" k={1} className="is-gold" />
              </>
            )}
          </g>
        );
      })}
    </g>
  );
}

// ─────────────────────────────────────────── ratio ───────────────────────────────────────────

export function RatioSand({ round, s }) {
  const { A, B, len } = round.seg;
  const L = approx(len);
  const unit = round.opening ?? 3;
  const reach = COUNT_MAX * Math.max(unit, s.a?.unit ?? 0, s.b?.unit ?? 0);
  const id = `np-cx-r${round.id ?? ''}`;
  if (s.stage === 'guess' || s.row?.guess) return <GuessSand round={round} s={s} id={id} />;
  const m = s.stage === 'shown' ? ratioMeasure(len, s.a, s.b) : null;
  const box = [
    [0, 0],
    [L, 0],
    [reach * RAY_V[0], reach * RAY_V[1]],
    [-reach * RAY_V[0], -reach * RAY_V[1]],
    [L + reach * RAY_V[0], reach * RAY_V[1]],
    [L - reach * RAY_V[0], -reach * RAY_V[1]],
  ];
  if (m?.x != null && approx(m.x) <= 2.5 * L && approx(m.x) >= -1.5 * L) box.push([approx(m.x), 0]);
  const F = frameOf(box, { padTop: 36, padBottom: 36 });
  const a = F.at([0, 0]);
  const b = F.at([L, 0]);
  const along = (at, t) => F.at([at + t * RAY_V[0], t * RAY_V[1]]);
  const far = 1.6 * W;
  const lineThrough = (at, key) => {
    const p = along(at, far / F.k);
    const q = along(at, -far / F.k);
    const r0 = along(at, reach);
    const r1 = along(at, -reach);
    const on = s.stage === 'marks' && s.line === key;
    return (
      <g key={key} className={`np-cx__par ${on ? 'is-on' : ''}`} data-cx-par={key}>
        <line x1={f1(q[0])} y1={f1(q[1])} x2={f1(p[0])} y2={f1(p[1])} className="np-cx__par-far" />
        <line x1={f1(r1[0])} y1={f1(r1[1])} x2={f1(r0[0])} y2={f1(r0[1])} className="np-cx__par-near" />
      </g>
    );
  };
  // the apprentice's two openings differ: each run says « marks × opening » at its end (gate N2)
  const twoOpenings = s.a.unit !== s.b.unit;
  const marksOn = (at, l, name) => {
    const sg = l.side === 'down' ? -1 : 1;
    const out = [];
    // rings that never touch: a radius under half the step on the sand (an opening of 2 knots is about 13 px)
    const step = l.unit * F.k;
    const r = Math.max(2.6, Math.min(4.2, step / 2 - 2.6));
    for (let i = 1; i <= l.count; i += 1) {
      const p = along(at, sg * i * l.unit);
      out.push(
        <circle key={i} cx={f1(p[0])} cy={f1(p[1])} r={f1(i === l.count ? r + 1.4 : r)} className="np-cx__ring" />,
      );
    }
    const e = along(at, sg * l.count * l.unit);
    out.push(<Letter key="n" x={e[0] + 16} y={e[1] + 6} name={name} className="is-mark" />);
    // the count of the run, written at its end, on the side away from its letter (gate N2)
    out.push(
      <text
        key="c"
        x={f1(e[0] - 12)}
        y={f1(e[1] + 6)}
        textAnchor="end"
        direction="ltr"
        fontSize={NUM}
        className="np-cx__run"
        data-cx-run={`${name}:${l.count}${twoOpenings ? `x${l.unit}` : ''}`}
      >
        {twoOpenings ? CONSTRUCT_TEXT.ratio.run(l.count, l.unit) : l.count}
      </text>,
    );
    return out;
  };
  const E = along(L, (s.b.side === 'down' ? -1 : 1) * s.b.count * s.b.unit);
  const Fp = along(0, (s.a.side === 'down' ? -1 : 1) * s.a.count * s.a.unit);
  let meet = null;
  if (m) {
    const d = [E[0] - Fp[0], E[1] - Fp[1]];
    const l = Math.hypot(...d) || 1;
    const ext = [
      [Fp[0] - (d[0] / l) * 2 * W, Fp[1] - (d[1] / l) * 2 * W],
      [E[0] + (d[0] / l) * 2 * W, E[1] + (d[1] / l) * 2 * W],
    ];
    meet = (
      <g data-cx-shown="ratio">
        <line
          x1={f1(ext[0][0])}
          y1={f1(ext[0][1])}
          x2={f1(ext[1][0])}
          y2={f1(ext[1][1])}
          className="np-cx__rope"
          data-cx-ef
        />
        {m.x != null &&
          (() => {
            const p = F.at([approx(m.x), 0]);
            if (!F.inside(p)) return <EdgeArrow at={[p[0] > W ? W - 22 : 22, p[1]]} dir={p[0] > W ? 1 : -1} v={m.MA} />;
            return (
              <g className="np-cx__meet" data-cx-meet={round.name}>
                <circle cx={f1(p[0])} cy={f1(p[1])} r="7" />
                <Letter x={p[0]} y={p[1] + 30} name={round.name} className="is-gold" />
              </g>
            );
          })()}
      </g>
    );
  }
  return (
    <Ground id={id} label={CONSTRUCT_TEXT.sheet.ratio(A, B)} mode="ratio">
      <line x1={-10} x2={W + 10} y1={f1(a[1])} y2={f1(a[1])} className="np-cx__axis" />
      {lineThrough(0, 'A')}
      {lineThrough(L, 'B')}
      <line x1={f1(a[0])} y1={f1(a[1])} x2={f1(b[0])} y2={f1(b[1])} className="np-cx__seg" />
      {marksOn(0, s.a, 'F')}
      {marksOn(L, s.b, 'E')}
      {meet}
      {[a, b].map((p, i) => (
        <circle key={i} cx={f1(p[0])} cy={f1(p[1])} r="5" className="np-cx__dot" />
      ))}
      <Letter x={a[0] - 18} y={a[1] + 28} name={A} />
      <Letter x={b[0] + 18} y={b[1] + 28} name={B} />
    </Ground>
  );
}

/** Round 0: [AB] with its knots, the stone at his knot. */
function GuessSand({ round, s, id }) {
  const { A, B, len } = round.seg;
  const L = approx(len);
  const F = frameOf(
    [
      [0, -L * 0.18],
      [L, L * 0.18],
    ],
    { padX: 40 },
  );
  const a = F.at([0, 0]);
  const b = F.at([L, 0]);
  const knot = s.row?.knot ?? s.knot;
  const st = F.at([knot, 0]);
  const ticks = [];
  for (let t = 1; t < L; t += 1) {
    const p = F.at([t, 0]);
    const big = t % 5 === 0;
    ticks.push(
      <g key={t} className={`np-cx__knot ${big ? 'is-big' : ''}`}>
        <line x1={f1(p[0])} x2={f1(p[0])} y1={f1(p[1] - (big ? 9 : 5))} y2={f1(p[1] + (big ? 9 : 5))} />
        {/* one number under the stone: a knot's own label near it gives way (« 25 » was written twice, gate N15) */}
        {big && Math.abs(t - knot) > 2 && (
          <text x={f1(p[0])} y={f1(p[1] + 32)} textAnchor="middle" fontSize={NUM}>
            {t}
          </text>
        )}
      </g>,
    );
  }
  return (
    <Ground id={id} label={CONSTRUCT_TEXT.sheet.ratio(A, B)} mode="ratio">
      <line x1={f1(a[0])} y1={f1(a[1])} x2={f1(b[0])} y2={f1(b[1])} className="np-cx__seg" />
      {ticks}
      <g className="np-cx__stone" data-cx-stone={knot}>
        <polygon
          points={pts([
            [st[0], st[1] - 30],
            [st[0] + 11, st[1] - 14],
            [st[0], st[1] - 2],
            [st[0] - 11, st[1] - 14],
          ])}
        />
        <Letter x={st[0]} y={st[1] - 40} name={round.name} className="is-gold" />
        <text x={f1(st[0])} y={f1(st[1] + 52)} textAnchor="middle" fontSize={NUM + 2} className="np-cx__stone-n">
          {knot}
        </text>
      </g>
      {[a, b].map((p, i) => (
        <circle key={i} cx={f1(p[0])} cy={f1(p[1])} r="5" className="np-cx__dot" />
      ))}
      <Letter x={a[0]} y={a[1] - 18} name={A} />
      <Letter x={b[0]} y={b[1] - 18} name={B} />
    </Ground>
  );
}

// ─────────────────────────────────────────── fourth ───────────────────────────────────────────

/**
 * A dimension line beside a segment of a ray (from p to q, offset by n), its value written in its middle — with the
 * rope's NAME before it (« a = 15 », gate B2), read left to right; on the left of a ray it ends before the line.
 */
function Dim({ p, q, n, v, name = '', tone = '' }) {
  const [p1, q1] = [
    [p[0] + n[0], p[1] + n[1]],
    [q[0] + n[0], q[1] + n[1]],
  ];
  const mid = [(p1[0] + q1[0]) / 2, (p1[1] + q1[1]) / 2];
  const left = n[0] < 0;
  const lab = left ? [mid[0] - 8, mid[1]] : [mid[0] + Math.sign(n[0]) * 22, mid[1] + Math.sign(n[1]) * 16];
  return (
    <g className={`np-cx__dim ${tone}`} data-cx-dim={v} data-cx-rope-name={name || undefined}>
      <line x1={f1(p1[0])} y1={f1(p1[1])} x2={f1(q1[0])} y2={f1(q1[1])} />
      {[p1, q1].map((e, i) => (
        <line
          key={i}
          x1={f1(e[0] - (n[1] ? 0 : 5))}
          x2={f1(e[0] + (n[1] ? 0 : 5))}
          y1={f1(e[1] - (n[1] ? 5 : 0))}
          y2={f1(e[1] + (n[1] ? 5 : 0))}
        />
      ))}
      <SvgNum x={lab[0]} y={lab[1]} v={v} prefix={name ? `${name} = ` : ''} anchor={left ? 'end' : 'middle'} />
    </g>
  );
}

export function FourthSand({ round, s, onRead = null, preview = null }) {
  const id = `np-cx-f${round.id ?? ''}`;
  const ro = round.ropes;
  const join = s.join;
  const past = ['read', 'shown'].includes(s.stage);
  // the slide of the set-square along the ruler, from the joined point to the other one (gate B1, the same care)
  const passed = useSlide(`${round.id ?? ''}:${s.i}:${join}`, 1, !round.guess && s.stage === 'read');
  if (round.guess) return <GardenSand round={round} s={s} id={id} />;
  const c = ropeC(ro);
  const [av, bv, cv] = [approx(ro.a), approx(ro.b), lenApprox(c)];
  const ofC = lenApprox(fourthMeasure(ro, 'C').OF);
  const ofD = lenApprox(fourthMeasure(ro, 'D').OF);
  const top = Math.max(cv, ofC, ofD, ...(ro.legs ?? []).map(Number)) * 1.12;
  const right = Math.max(av, bv, ...(ro.legs ?? []).map(Number)) * 1.15;
  const F = frameOf(
    [
      [0, 0],
      [right, 0],
      [0, top],
    ],
    { padX: 70, padTop: 34, padBottom: 86 },
  );
  const O = F.at([0, 0]);
  const X = F.at([right, 0]);
  const Y = F.at([0, top]);
  const C = F.at([av, 0]);
  const D = F.at([bv, 0]);
  const laid = s.stage !== 'hyp';
  const E = F.at([0, cv]);
  const m = join ? fourthMeasure(ro, join) : null;
  const Fp = m ? F.at([0, lenApprox(m.OF)]) : null;
  const J = join === 'C' ? C : D;
  const K = join === 'C' ? D : C;
  const segAt = { OF: [O, Fp], EF: [E, Fp], DF: [D, Fp], OD: [O, D] };
  const picked = s.stage === 'shown' ? (s.row?.read ?? s.read) : null;
  const legs = ro.legs;
  // the set-square: its edge on (EJ), its body away from O; the ruler under [Ox)
  const tool = join && ['parallel', 'read', 'shown'].includes(s.stage);
  const edgeU = join ? unit([E[0] - J[0], E[1] - J[1]]) : [0, -1];
  const bodyN = join ? sideOf(edgeU, J, O) : [1, 0];
  // its right angle a little up the line from [Ox): the body stays above the axis, clear of the letters C and D
  const up = (p) => [p[0] + edgeU[0] * 44, p[1] + edgeU[1] * 44];
  const reached = s.stage === 'shown' ? 1 : s.stage === 'read' ? passed : 0;
  const rulerFrom = [O[0] - 10, O[1]];
  const rulerTo = [X[0] - 14, X[1]];
  return (
    <Ground id={id} label={CONSTRUCT_TEXT.sheet.fourth} mode="fourth">
      {tool && <Ruler p={rulerFrom} q={rulerTo} side={1} width={11} />}
      {/* the two rays from O, square (the set-square) */}
      <line
        x1={f1(O[0])}
        y1={f1(O[1])}
        x2={f1(X[0])}
        y2={f1(X[1])}
        className="np-cx__ray"
        markerEnd={`url(#${id}-tip)`}
      />
      <line
        x1={f1(O[0])}
        y1={f1(O[1])}
        x2={f1(Y[0])}
        y2={f1(Y[1])}
        className="np-cx__ray"
        markerEnd={`url(#${id}-tip)`}
      />
      <polyline
        points={pts([
          [O[0] + 16, O[1]],
          [O[0] + 16, O[1] - 16],
          [O[0], O[1] - 16],
        ])}
        className="np-cx__right"
      />
      <Letter x={X[0] - 4} y={X[1] + 30} name="x" />
      <Letter x={Y[0] - 22} y={Y[1] + 10} name="y" />
      {legs && (
        <g className={`np-cx__legs-tri ${laid ? 'is-past' : ''}`} data-cx-hyp>
          {(() => {
            const L1 = F.at([Number(legs[0]), 0]);
            const L2 = F.at([0, Number(legs[1])]);
            return (
              <>
                <polygon points={pts([O, L1, L2])} />
                <Letter x={(L1[0] + L2[0]) / 2 + 16} y={(L1[1] + L2[1]) / 2 - 8} name="h" className="is-gold" />
                {/* the legs keep their numbers while the triangle shows: « √41 » is their hypotenuse (gate N6) */}
                <SvgNum x={(O[0] + L1[0]) / 2 + 8} y={O[1] - 14} v={String(legs[0])} />
                <SvgNum x={O[0] + 20} y={(O[1] + L2[1]) / 2} v={String(legs[1])} anchor="start" />
                {laid && (
                  <path
                    d={`M${f1(F.at([cv, 0])[0])},${f1(O[1])} A${f1(cv * F.k)},${f1(cv * F.k)} 0 0 0 ${f1(O[0])},${f1(E[1])}`}
                    className="np-cx__arc"
                  />
                )}
              </>
            );
          })()}
        </g>
      )}
      {laid && (
        <>
          <Dim p={O} q={C} n={[0, 24]} v={String(ro.a)} name="a" />
          <Dim p={O} q={D} n={[0, 54]} v={String(ro.b)} name="b" />
          <Dim p={O} q={E} n={[-34, 0]} v={c} name="c" />
        </>
      )}
      {/* hovering « صِل E بـ … » shows the rope there before he joins */}
      {s.stage === 'join' && (preview === 'C' || preview === 'D') && (
        <line
          x1={f1(E[0])}
          y1={f1(E[1])}
          x2={f1((preview === 'C' ? C : D)[0])}
          y2={f1((preview === 'C' ? C : D)[1])}
          className="np-cx__rope is-ghost"
          data-cx-preview={preview}
        />
      )}
      {join && (
        <line x1={f1(E[0])} y1={f1(E[1])} x2={f1(J[0])} y2={f1(J[1])} className="np-cx__rope" data-cx-rope={join} />
      )}
      {past && Fp && (
        <line
          x1={f1(K[0])}
          y1={f1(K[1])}
          x2={f1(Fp[0])}
          y2={f1(Fp[1])}
          className={`np-cx__drawn ${reached ? '' : 'is-waiting'}`}
          data-cx-parallel
        />
      )}
      {/* hovering « مرّر الكوس » shows where the slide ends */}
      {tool && s.stage === 'parallel' && preview === 'pass' && (
        <SetSquare at={up(K)} u={edgeU} n={bodyN} size={92} ghost hook={{ 'data-cx-preview': 'pass' }} />
      )}
      {tool && (
        <SetSquare
          at={up(J)}
          size={92}
          u={edgeU}
          n={bodyN}
          to={up(reached ? K : J)}
          hook={{
            'data-cx-edge-on': `E${join}`,
            'data-cx-slide': past ? reached : undefined,
            'data-cx-slid': past && reached >= 1 ? '' : undefined,
          }}
        />
      )}
      {s.stage === 'read' &&
        Fp &&
        Object.entries(segAt).map(([k, [p, q]]) => (
          <line
            key={k}
            x1={f1(p[0])}
            y1={f1(p[1])}
            x2={f1(q[0])}
            y2={f1(q[1])}
            className="np-cx__pick"
            onClick={onRead ? () => onRead(k) : undefined}
            data-iq-read-seg={k}
          />
        ))}
      {picked && Fp && (
        <line
          x1={f1(segAt[picked][0][0])}
          y1={f1(segAt[picked][0][1])}
          x2={f1(segAt[picked][1][0])}
          y2={f1(segAt[picked][1][1])}
          className="np-cx__x"
          data-cx-x={picked}
        />
      )}
      {[O, C, D, ...(laid ? [E] : [])].map((p, i) => (
        <circle key={i} cx={f1(p[0])} cy={f1(p[1])} r="5" className="np-cx__dot" />
      ))}
      {past && Fp && <circle cx={f1(Fp[0])} cy={f1(Fp[1])} r="6.5" className="np-cx__meet-dot" />}
      <Letter x={O[0] - 16} y={O[1] + 22} name="O" />
      <Letter x={C[0]} y={C[1] - 12} name="C" />
      <Letter x={D[0]} y={D[1] - 12} name="D" />
      {/* E left of [Oy): on its right the arc and the rope cross it (gate N6) */}
      {laid && <Letter x={E[0] - 16} y={E[1] + 6} name="E" />}
      {past && Fp && <Letter x={Fp[0] + 18} y={Fp[1] + 6} name="F" className="is-gold" />}
    </Ground>
  );
}

/** Round 0 of `fourth`: the garden and its plan, side by side; the plan's other side stops at his knot. */
function GardenSand({ round, s, id }) {
  const g = round.guess;
  const [g1, g2, p1] = [approx(g.garden[0]), approx(g.garden[1]), approx(g.plan)];
  const knot = s.row?.knot ?? s.knot;
  const maxK = guessMax(g);
  const gap = Math.max(g1, p1) * 0.55;
  const F = frameOf(
    [
      [0, 0],
      [g1 + gap + p1, Math.max(g2, maxK)],
    ],
    { padX: 70, padTop: 56, padBottom: 50 },
  );
  const rect = (x0, w, h) => [F.at([x0, 0]), F.at([x0 + w, 0]), F.at([x0 + w, h]), F.at([x0, h])];
  const G = rect(0, g1, g2);
  const P = rect(g1 + gap, p1, knot);
  const T = CONSTRUCT_TEXT.fourth;
  return (
    <Ground id={id} label={CONSTRUCT_TEXT.sheet.guess} mode="fourth">
      <polygon points={pts(G)} className="np-cx__garden" />
      <polygon points={pts(P)} className="np-cx__plan" data-cx-plan={knot} />
      <text
        x={f1((G[0][0] + G[1][0]) / 2)}
        y={f1(G[3][1] - 16)}
        textAnchor="middle"
        className="np-cx__word"
        direction="rtl"
      >
        {T.garden}
      </text>
      <text
        x={f1((P[0][0] + P[1][0]) / 2)}
        y={f1(P[3][1] - 16)}
        textAnchor="middle"
        className="np-cx__word"
        direction="rtl"
      >
        {T.plan}
      </text>
      <SvgNum x={(G[0][0] + G[1][0]) / 2} y={G[0][1] + 22} v={String(g.garden[0])} />
      <SvgNum x={G[1][0] + 22} y={(G[1][1] + G[2][1]) / 2} v={String(g.garden[1])} />
      <SvgNum x={(P[0][0] + P[1][0]) / 2} y={P[0][1] + 22} v={String(g.plan)} />
      {/* the knot written INSIDE the plan: beside it, « العقدة 10 » left the sand (the walk, 2026-11-29) */}
      <text
        x={f1((P[0][0] + P[1][0]) / 2)}
        y={f1((P[1][1] + P[2][1]) / 2 + 5)}
        textAnchor="middle"
        className="np-cx__word is-knot"
        direction="rtl"
        fontSize={NUM}
      >
        {T.knot(knot)}
      </text>
    </Ground>
  );
}
