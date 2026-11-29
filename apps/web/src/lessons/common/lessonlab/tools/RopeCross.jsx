/**
 * « الحبلان المتقاطعان » — the triangle of « الحبل والمثلّث » with its two knotted ropes running on BEYOND the vertex A
 * (unit 9 lesson 2, design UNIT9_L2 §7.4): AB = a and AC = b whole metres, a knot every metre on each line, from
 * half its rope behind A to its end. His hand ties M on the line (AB) and N on the line (AC), on any knot, on either
 * side of A (a handle on each line, arrows, « − / + »). The world answers with the lesson's ONE law (`logic.js ›
 * ropeCrossOf` → `nilePyramids/stake.js › stakeLaw` → `core/arithmetic/thales.js`): the rope laid square from M to (BC)
 * and carried to N reaches the line exactly (green, a gold ring), stops before it (an amber gap) or passes it (a violet
 * overrun) — and, when (MN) is not parallel to (BC), the two lines prolonged and where they meet, or how far.
 * Facts only (LESSON_LAB.md §2: the lab opens from the lesson's home before its keys): no ratio is written, no order is
 * named, no product, no word of the lesson's tablets; nothing moves on its own; it reports only after the hand moved.
 * Every colour is a token of the palette `--w-*` (LESSON_LAB.md « Its colours »): the lab is light.
 * `start` ({ m, n, moved, found }) is the state on opening — the render test draws it with it.
 */
import { useEffect, useRef, useState } from 'react';
import { toNumber, parseNumber } from '@smarter-academy/core/arithmetic/linear.js';
import { clipLine } from '../../gameworld/nilePyramids/stake';
import { VW, VH, useDrag, useChime, svgPoint, Tool, M } from '../kit';
import { ropeCrossOf, CROSS_COS } from '../logic';

/** The unit vectors of the two lines in the drawing (y down): (AB) to the right, (AC) up at the angle of cosine 4/5. */
const COS = toNumber(parseNumber(CROSS_COS));
const U = [1, 0];
const V = [COS, -Math.sqrt(1 - COS * COS)];
const PAD_X = 46;
const PAD_Y = 40;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
/** How far behind A a line's knots run: half its rope (the stakes behind the vertex of the lesson are within it). */
export const behindOf = (len) => Math.max(1, Math.floor(len / 2));
/** A knot of a line: between −behindOf(len) and len − 1, never 0 (A itself); a value that falls on 0 keeps its side. */
export const knotOf = (v, len, side = 1) => {
  const k = clamp(Math.round(v), -behindOf(len), len - 1);
  return k === 0 ? (side < 0 ? -1 : 1) : k;
};

/** The foot of p on the line through x and y. */
const foot = (p, x, y) => {
  const d = [y[0] - x[0], y[1] - x[1]];
  const t = ((p[0] - x[0]) * d[0] + (p[1] - x[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]);
  return [x[0] + t * d[0], x[1] + t * d[1]];
};
/** A point of the signed abscissas x on (AB), y on (AC), in metres (y down). */
const metres = (x, y) => [x * U[0] + y * V[0], x * U[1] + y * V[1]];

/**
 * The FIXED frame of a triangle (a, b) — it does not move while the hand ties the knots: it holds the two knotted lines,
 * and every rope the hand can make (the feet on (BC) and the carried ends of the extreme knots). A, the scale, the map.
 */
export function crossFrame(a, b) {
  const [B, C] = [metres(a, 0), metres(0, b)];
  const ms = [-behindOf(a), a - 1];
  const ns = [-behindOf(b), b - 1];
  const pts = [metres(0, 0), B, C, ...ms.map((m) => metres(m, 0)), ...ns.map((n) => metres(0, n))];
  for (const m of ms)
    for (const n of ns) {
      const M0 = metres(m, 0);
      const N0 = metres(0, n);
      const f = foot(M0, B, C);
      pts.push(f, [N0[0] + f[0] - M0[0], N0[1] + f[1] - M0[1]], foot(N0, B, C));
    }
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.min((VW - 2 * PAD_X) / Math.max(x1 - x0, 1), (VH - 2 * PAD_Y) / Math.max(y1 - y0, 1));
  const o = [(VW - (x1 - x0) * k) / 2 - x0 * k, (VH - (y1 - y0) * k) / 2 - y0 * k];
  const at = (x, y) => {
    const p = metres(x, y);
    return [o[0] + p[0] * k, o[1] + p[1] * k];
  };
  return { k, A: at(0, 0), at };
}

/** Everything the drawing shows, computed from (a, b, m, n): points, the carried rope, the lines, the meeting point. */
export function crossDrawing(a, b, m, n) {
  const F = crossFrame(a, b);
  const law = ropeCrossOf(a, b, m, n);
  const P = { A: F.A, B: F.at(a, 0), C: F.at(0, b), M: F.at(m, 0), N: F.at(0, n) };
  const f1 = foot(P.M, P.B, P.C);
  const r = [f1[0] - P.M[0], f1[1] - P.M[1]];
  const end = [P.N[0] + r[0], P.N[1] + r[1]];
  const f2 = foot(P.N, P.B, P.C);
  const I = law.at ? F.at(toNumber(parseNumber(law.at.x)), toNumber(parseNumber(law.at.y))) : null;
  const inside = I ? I[0] > 8 && I[0] < VW - 8 && I[1] > 8 && I[1] < VH - 8 : false;
  return {
    F,
    law,
    P,
    rope: { from: P.M, foot: f1, at: P.N, end, line: f2 },
    BC: clipLine(P.B, P.C, VW, VH),
    MN: clipLine(P.M, P.N, VW, VH),
    meet: I ? { at: I, inside, OI: law.OI } : null,
  };
}

const ink = (t, a = 1) => `rgb(var(--w-${t}) / ${a})`;
const FACT = {
  on: { tone: 'good', chip: 'll-chip--good' },
  short: { tone: 'plain', chip: 'll-chip--warm' },
  over: { tone: 'plain', chip: 'll-chip--jam' },
};

export default function RopeCross({ a, b, play, report, start = null }) {
  const key = `${a}:${b}`;
  const svg = useRef(null);
  const first = { m: Math.max(1, Math.floor(a / 2)), n: Math.max(1, b - 1) };
  const [st, setSt] = useState({ key, m: start?.m ?? first.m, n: start?.n ?? first.n, found: start?.found ?? [] });
  const [moved, setMoved] = useState(Boolean(start?.moved));
  // a new triangle starts a new sheet: the knots come back on its ropes, the cuts found belong to the one they were made on
  const cur = st.key === key ? st : { key, m: first.m, n: first.n, found: [] };
  const m = knotOf(cur.m, a, Math.sign(cur.m));
  const n = knotOf(cur.n, b, Math.sign(cur.n));
  const D = crossDrawing(a, b, m, n);
  const { law, P, rope, F } = D;

  useEffect(() => {
    if (moved) report({ key, m, n, moved, found: cur.found });
  }, [moved, key, m, n, cur.found.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps
  useChime(play, law.fact === 'on' ? 'fit' : 'short', moved, [m, n, key], { delay: 120 });

  const tie = (which, v, side) => {
    const next =
      which === 'm' ? { m: knotOf(v, a, side ?? Math.sign(m)), n } : { m, n: knotOf(v, b, side ?? Math.sign(n)) };
    setMoved(true);
    if (next[which] !== (which === 'm' ? m : n)) play('tick', Math.abs(next[which]));
    const hit = ropeCrossOf(a, b, next.m, next.n).parallel;
    const mark = `${next.m}:${next.n}`;
    const found = hit && !cur.found.includes(mark) ? [...cur.found, mark].slice(-12) : cur.found;
    setSt({ key, ...next, found });
  };
  /** One knot further along its line, skipping A: −1 → 1 and 1 → −1. */
  const step = (which, by) => {
    const v = which === 'm' ? m : n;
    const len = which === 'm' ? a : b;
    const w = v + by === 0 ? v + 2 * by : v + by;
    if (w < -behindOf(len) || w > len - 1) return;
    tie(which, w, Math.sign(w));
  };
  // the pointer projected on the line held: its signed abscissa, in metres
  const along = (p, dir) => ((p.x - F.A[0]) * dir[0] + (p.y - F.A[1]) * dir[1]) / F.k;
  const dragM = useDrag(svg, {
    onStart: (p) => tie('m', along(p, U), Math.sign(along(p, U)) || 1),
    onMove: (p) => tie('m', along(p, U), Math.sign(along(p, U)) || 1),
    point: svgPoint,
  });
  const dragN = useDrag(svg, {
    onStart: (p) => tie('n', along(p, V), Math.sign(along(p, V)) || 1),
    onMove: (p) => tie('n', along(p, V), Math.sign(along(p, V)) || 1),
    point: svgPoint,
  });
  const keys = (which) => (e) => {
    const by =
      e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
    if (!by) return;
    e.preventDefault();
    step(which, by);
  };

  /** A knotted line through A: its knots from −len to len, the handle of the knot held, its hit area. */
  const line = (which, len, v, drag) => {
    const back = behindOf(len);
    const from = F.at(...(which === 'm' ? [-back, 0] : [0, -back]));
    const to = F.at(...(which === 'm' ? [len, 0] : [0, len]));
    const knot = which === 'm' ? P.M : P.N;
    const name = which === 'm' ? 'M' : 'N';
    return (
      <g data-ll-cross-line={which}>
        <line
          x1={from[0]}
          y1={from[1]}
          x2={to[0]}
          y2={to[1]}
          stroke={ink('ink', 0.45)}
          strokeWidth="4"
          strokeLinecap="round"
        />
        {Array.from({ length: back + len + 1 }, (_, i) => {
          const x = i - back;
          const p = F.at(...(which === 'm' ? [x, 0] : [0, x]));
          return (
            <circle
              key={i}
              cx={p[0]}
              cy={p[1]}
              r={x === 0 ? 0 : len > 14 ? 2.6 : 3.6}
              fill={ink('gold-ink', 0.8)}
              data-ll-cross-knot={which}
            />
          );
        })}
        <g
          className="ll-handle"
          {...drag}
          tabIndex={0}
          role="slider"
          aria-label={which === 'm' ? 'العقدة M' : 'العقدة N'}
          aria-valuenow={v}
          aria-valuemin={-back}
          aria-valuemax={len - 1}
          onKeyDown={keys(which)}
          data-ll-cross-handle={which}
        >
          <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke="transparent" strokeWidth="34" />
          {!moved && which === 'm' && (
            <circle className="ll-pulse" cx={knot[0]} cy={knot[1]} r="20" fill={ink('gold')} />
          )}
          <circle cx={knot[0]} cy={knot[1]} r="11" fill={ink('gold')} stroke={ink('gold-ink')} strokeWidth="3" />
        </g>
        <text
          x={knot[0] + (which === 'm' ? 0 : 16)}
          y={knot[1] + (which === 'm' ? 30 : 6)}
          textAnchor={which === 'm' ? 'middle' : 'start'}
          fontSize="20"
          fontWeight="900"
          style={{ fill: ink('gold-ink') }}
        >
          {name}
        </text>
      </g>
    );
  };

  const fact = law.fact;
  const toC = [P.C[0] - P.A[0], P.C[1] - P.A[1]];
  const lenC = Math.hypot(...toC) || 1;
  const beyondC = [(toC[0] / lenC) * 24, (toC[1] / lenC) * 24 + 8];
  const ropeTone = fact === 'on' ? 'green-ink' : 'cyan-ink';
  return (
    <Tool
      id="rope-cross"
      tone={moved ? FACT[fact].tone : 'plain'}
      actions={
        <>
          <button type="button" className="ll-btn ll-btn--ghost" onClick={() => step('m', -1)} data-ll-cross-m-minus>
            M −
          </button>
          <button type="button" className="ll-btn ll-btn--ghost" onClick={() => step('m', 1)} data-ll-cross-m-plus>
            M +
          </button>
          <button type="button" className="ll-btn ll-btn--ghost" onClick={() => step('n', -1)} data-ll-cross-n-minus>
            N −
          </button>
          <button type="button" className="ll-btn ll-btn--ghost" onClick={() => step('n', 1)} data-ll-cross-n-plus>
            N +
          </button>
        </>
      }
      reading={
        <>
          <M>{`\\small AM = ${Math.abs(m)} \\;\\; AN = ${Math.abs(n)}`}</M>
          <span className={`ll-chip ${FACT[fact].chip}`} data-ll-cross-verdict={fact}>
            <M>{fact === 'on' ? '(MN) \\parallel (BC)' : '(MN) \\nparallel (BC)'}</M>
          </span>
        </>
      }
    >
      <svg
        ref={svg}
        viewBox={`0 0 ${VW} ${VH}`}
        data-ll-cross={key}
        data-m={m}
        data-n={n}
        data-fact={fact}
        data-parallel={law.parallel ? 'yes' : 'no'}
      >
        {/* the side (BC), prolonged across the sheet: the reference line */}
        {D.BC && (
          <line
            x1={D.BC[0][0]}
            y1={D.BC[0][1]}
            x2={D.BC[1][0]}
            y2={D.BC[1][1]}
            stroke={ink('ink', 0.7)}
            strokeWidth="3"
            data-ll-cross-bc
          />
        )}
        {/* the cut (MN): its segment, and the whole line when it is not parallel (where it goes) */}
        {D.MN && !law.parallel && (
          <line
            x1={D.MN[0][0]}
            y1={D.MN[0][1]}
            x2={D.MN[1][0]}
            y2={D.MN[1][1]}
            stroke={ink('cyan-ink', 0.45)}
            strokeWidth="2"
            strokeDasharray="8 6"
            data-ll-cross-prolong
          />
        )}
        {line('m', a, m, dragM)}
        {line('n', b, n, dragN)}
        <line
          x1={P.M[0]}
          y1={P.M[1]}
          x2={P.N[0]}
          y2={P.N[1]}
          stroke={ink(law.parallel ? 'green-ink' : 'cyan-ink')}
          strokeWidth="5"
          strokeLinecap="round"
          data-ll-cross-cut
        />
        {/* the knotted rope laid square from M to (BC), then carried to N and laid square again */}
        <line
          x1={rope.from[0]}
          y1={rope.from[1]}
          x2={rope.foot[0]}
          y2={rope.foot[1]}
          stroke={ink('gold-ink', 0.8)}
          strokeWidth="3"
          strokeDasharray="3 4"
          data-ll-cross-rope="first"
        />
        <line
          x1={rope.at[0]}
          y1={rope.at[1]}
          x2={(fact === 'over' ? rope.line : rope.end)[0]}
          y2={(fact === 'over' ? rope.line : rope.end)[1]}
          stroke={ink(ropeTone)}
          strokeWidth="4"
          strokeLinecap="round"
          data-ll-cross-rope="carried"
        />
        {fact === 'short' && (
          <line
            x1={rope.end[0]}
            y1={rope.end[1]}
            x2={rope.line[0]}
            y2={rope.line[1]}
            stroke={ink('gold-ink')}
            strokeWidth="4"
            strokeDasharray="5 4"
            data-ll-cross-gap
          />
        )}
        {fact === 'over' && (
          <line
            x1={rope.line[0]}
            y1={rope.line[1]}
            x2={rope.end[0]}
            y2={rope.end[1]}
            stroke={ink('violet-ink')}
            strokeWidth="5"
            strokeLinecap="round"
            data-ll-cross-over
          />
        )}
        {fact === 'on' && (
          <circle
            cx={rope.end[0]}
            cy={rope.end[1]}
            r="8"
            fill="none"
            stroke={ink('gold-ink')}
            strokeWidth="3"
            data-ll-cross-ring
          />
        )}
        {/* A, B, C — C's letter stands BEYOND C along (AC), where no knot goes (N stops one knot short of C): beside C
            it sat on N's ring when AN was AC − 1 (the hub walk, 2026-11-29) */}
        <circle cx={P.A[0]} cy={P.A[1]} r="6" fill={ink('ink')} />
        {[
          ['A', P.A, [-18, 24]],
          ['B', P.B, [0, 30]],
          ['C', P.C, beyondC],
        ].map(([t, p, d]) => (
          <text
            key={t}
            x={p[0] + d[0]}
            y={p[1] + d[1]}
            textAnchor="middle"
            fontSize="22"
            fontWeight="900"
            style={{ fill: ink('ink') }}
          >
            {t}
          </text>
        ))}
        {/* where (MN) and (BC) meet: the point on the sheet, or its distance from A written in a corner */}
        {D.meet && D.meet.inside && (
          <circle
            cx={D.meet.at[0]}
            cy={D.meet.at[1]}
            r="7"
            fill={ink('violet')}
            stroke={ink('violet-ink')}
            strokeWidth="2"
            data-ll-cross-meet="on"
          />
        )}
        {D.meet && (
          <text
            x={VW - 16}
            y={30}
            direction="rtl"
            textAnchor="start"
            fontSize="18"
            fontWeight="800"
            style={{ fill: ink('violet-ink') }}
            data-ll-cross-meet-at={D.meet.OI}
          >
            {`المستقيمان يلتقيان على بعد ${D.meet.OI} م من الرأس`}
          </text>
        )}
        <title>{`AM = ${Math.abs(m)} · AN = ${Math.abs(n)}`}</title>
      </svg>
    </Tool>
  );
}
