/**
 * The screen of `stake` (logic: `stake.js`) — a PURE view (`StakeView`), its player (`Stake`), and the SHEET
 * (`StakeSheet`, shared with the forge's mirror `StakeMirror.jsx`): squared paper, the two lines through O dashed, the
 * reference segment [AB], the stakes with their letters and their lengths from O, the rope laid square at C and carried
 * to D (gold ring: on · amber gap: short · violet overrun: past), the rope turned round C with its two rings, and — in
 * `extend` — the two lines prolonged across the sheet, the sheet shrunk until their meeting point is on it.
 *
 * Gestures: clicks only (the side, the prediction, « التالي »). The words: `stakeText.js` (the country's), under the
 * lesson's `spec.text`. Hooks: `data-iq="stake"`, `data-iq-mode`, `data-iq-stage=<side|predict|drawn|shown>`,
 * `data-iq-stake-round` (plant) · `data-iq-extend-round` (extend), `data-iq-landing=<1|2>`, `data-iq-try`,
 * `data-iq-side=<near|far>` (the side lit), `data-iq-stake-side=<near|far>` (its two buttons), `data-iq-predict=<yes|no
 * |meet|parallel>`, `data-iq-rope=<on|short|over>`, `data-iq-rope-hits` (the two landings marked), `data-iq-meet=<yes
 * |none>`, `data-iq-meet-at=<metres>`, `data-iq-fact=<hit|miss>`, `data-iq-next`; `window.__inquiry` (the state and the
 * QUESTION of the step — never its answer before it is drawn).
 */
import { useEffect, useReducer } from 'react';
import MathText from '../../components/MathText';
import { M } from '../kit/parts';
import { withStory, DIR } from './strings';
import { STAKE_TEXT } from './stakeText';
import {
  initStake,
  stakeReducer,
  stakeResult,
  stakeFigure,
  stepFig,
  hasD,
  dTex,
  numText,
  exactAB,
  SIDES,
} from './stake';
import { expose } from './inquiryParts';
import './stake.css';

const f1 = (x) => x.toFixed(1);
const pts = (...p) => p.map((q) => q.map(f1).join(',')).join(' ');
const ln = (seg) => (seg ? { x1: f1(seg[0][0]), y1: f1(seg[0][1]), x2: f1(seg[1][0]), y2: f1(seg[1][1]) } : null);
const texLen = (t) => String(t).replace(',', '{,}');

/** The words of the mode, the lesson's over them. */
export const stakeText = (spec) => withStory(STAKE_TEXT[spec.mode], spec.text ?? {});

/**
 * THE SHEET — draws a geometry of `stakeFigure` (pixels). `id` keeps the SVG ids apart when two sheets share a page.
 * `thumb` draws the shape only (a line of evidence: no letter, no length — defects B35).
 */
export function StakeSheet({ g, label, id = 'np-sk', thumb = false }) {
  const { W, H } = g;
  const dots = Object.values(g.at);
  return (
    <svg
      className={`np-sk ${thumb ? 'is-thumb' : ''}`}
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      role="img"
      aria-label={label}
      data-np-sheet={g.zoomed ? 'shrunk' : 'figure'}
    >
      <defs>
        <pattern id={`${id}-grid`} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" className="np-sk__grid" />
        </pattern>
        <clipPath id={`${id}-box`}>
          <rect width={W} height={H} rx="12" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-box)`}>
        <rect width={W} height={H} className="np-sk__paper" />
        {!thumb && <rect width={W} height={H} fill={`url(#${id}-grid)`} />}
        {g.lines.u && <line {...ln(g.lines.u)} className="np-sk__road" />}
        {g.lines.v && <line {...ln(g.lines.v)} className="np-sk__road" />}
        {g.prolong?.AB && <line {...ln(g.prolong.AB)} className="np-sk__long np-sk__long--ref" />}
        {g.prolong?.CD && <line {...ln(g.prolong.CD)} className="np-sk__long np-sk__long--new" data-np-prolong />}
        <line {...ln([g.at.A, g.at.B])} className="np-sk__ref" />
        {g.at.D && <line {...ln([g.at.C, g.at.D])} className="np-sk__new" />}
        {g.landings && (
          <g className="np-sk__swing" data-np-swing>
            {g.landings.at.map((p, i) => (
              <line key={`r${i}`} {...ln([g.landings.C, p])} className="np-sk__radius" />
            ))}
            <path
              className="np-sk__arc"
              d={`M${pts(g.landings.at[0])} A${f1(g.landings.r)},${f1(g.landings.r)} 0 0 ${
                cross(g.landings.C, g.landings.at[0], g.landings.at[1]) > 0 ? 1 : 0
              } ${pts(g.landings.at[1])}`}
            />
            {g.landings.at.map((p, i) => (
              <circle key={`l${i}`} cx={f1(p[0])} cy={f1(p[1])} r="9" className="np-sk__landing" />
            ))}
          </g>
        )}
        {g.rope && <Rope r={g.rope} />}
        {g.meet && (
          <g className="np-sk__meet" data-np-meet>
            <circle cx={f1(g.meet.at[0])} cy={f1(g.meet.at[1])} r="10" className="np-sk__meet-ring" />
            <circle cx={f1(g.meet.at[0])} cy={f1(g.meet.at[1])} r="4" className="np-sk__dot" />
          </g>
        )}
        {dots.map((p, i) => (
          <circle key={i} cx={f1(p[0])} cy={f1(p[1])} r={thumb ? 2.5 : 5} className="np-sk__dot" />
        ))}
        {!thumb &&
          g.labels.map((l) => (
            <text
              key={l.name}
              x={f1(l.at[0])}
              y={f1(l.at[1])}
              textAnchor="middle"
              direction="ltr"
              className="np-sk__letter"
            >
              {l.name}
            </text>
          ))}
        {!thumb &&
          g.lengths.map((l, i) => (
            <text key={i} x={f1(l.at[0])} y={f1(l.at[1])} textAnchor="middle" direction="ltr" className="np-sk__len">
              {l.text}
            </text>
          ))}
      </g>
    </svg>
  );
}

const cross = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);

/** The rope laid square from C to the line, carried to D; its far end on the line, before it, or past it. */
function Rope({ r }) {
  return (
    <g className={`np-sk__rope is-${r.fact}`} data-np-rope={r.fact}>
      <line {...ln([r.from, r.foot])} className="np-sk__cord" />
      <line {...ln([r.at, r.end])} className="np-sk__cord" />
      {r.gap && <line {...ln(r.gap)} className="np-sk__gap" />}
      {r.past && <line {...ln(r.past)} className="np-sk__past" />}
      {r.fact === 'on' && <circle cx={f1(r.end[0])} cy={f1(r.end[1])} r="9" className="np-sk__on" />}
      <circle cx={f1(r.end[0])} cy={f1(r.end[1])} r="3.5" className="np-sk__end" />
    </g>
  );
}

/** The geometry of the step on screen. */
export function geometryOf(spec, s) {
  const r = spec.rounds[s.i];
  const fig = stepFig(spec, s);
  const drawn = s.stage === 'drawn' || s.stage === 'shown';
  if (spec.mode === 'extend')
    return stakeFigure(fig, { use: 'extend', rope: drawn, prolong: drawn, meet: drawn, zoom: drawn });
  return stakeFigure(fig, {
    use: 'plant',
    D: drawn && hasD(fig),
    rope: drawn,
    landings: r.swing ?? null,
  });
}

/** The given lengths, in LaTeX (plant: lengths only; extend: and the two quotients from O). */
function register(spec, s, fig, drawn) {
  const n = fig.names;
  const r = spec.rounds[s.i];
  const seg = (a, b) => `${a}${b}`;
  const rows = [`${seg(n.O, n.A)} = ${texLen(numText(fig.OA))}`, `${seg(n.O, n.B)} = ${texLen(numText(fig.OB))}`];
  const ab = exactAB(fig);
  if (ab) rows.push(`${seg(n.A, n.B)} = ${texLen(ab)}`);
  rows.push(`${seg(n.O, n.C)} = ${texLen(numText(fig.OC))}`);
  const dn = dTex(n, fig.landing);
  if (r.swing) {
    rows.push(`${n.C}${n.D} = ${texLen(numText(r.swing))}`);
    // the landings of ONE rope stay, each with its length (gate B: on the second, « OD₁ = 37,8 » left the card)
    for (let j = 0; j < (s.j ?? 0); j += 1) {
      const earlier = stepFig(spec, { ...s, j });
      rows.push(`${n.O}${dTex(n, earlier.landing)} = ${texLen(numText(earlier.OD))}`);
    }
    if (drawn) rows.push(`${n.O}${dn} = ${texLen(numText(fig.OD))}`);
  } else if (fig.OD != null) rows.push(`${n.O}${dn} = ${texLen(numText(fig.OD))}`);
  if (spec.mode === 'extend') {
    rows.push(
      `\\dfrac{${seg(n.O, n.C)}}{${seg(n.O, n.A)}} = \\dfrac{${texLen(numText(fig.OC))}}{${texLen(numText(fig.OA))}}`,
    );
    rows.push(
      `\\dfrac{${seg(n.O, dn)}}{${seg(n.O, n.B)}} = \\dfrac{${texLen(numText(fig.OD))}}{${texLen(numText(fig.OB))}}`,
    );
  }
  return rows;
}

function Register({ rows }) {
  return (
    <ul className="np-stake-reg" dir="ltr" data-iq-register>
      {rows.map((t) => (
        <li key={t}>
          <M>{t}</M>
        </li>
      ))}
    </ul>
  );
}

/** The fact of a drawn step: what the rope did, or where the lines met. */
function factOf(T, spec, row, n) {
  const ref = `(${n.A}${n.B})`;
  if (spec.mode === 'plant') return T[row.fact](ref);
  if (!row.meets) return T.none(ref);
  return row.onSheet ? T.near : T.far(row.OI, n.O);
}

export function StakeView({ spec, state: s, act }) {
  const T = stakeText(spec);
  const r = spec.rounds[s.i];
  const fig = stepFig(spec, s);
  const n = fig.names;
  const plant = spec.mode === 'plant';
  const drawn = s.stage === 'drawn' || s.stage === 'shown';
  const row = drawn ? s.rows.at(-1) : null;
  const g = geometryOf(spec, s);
  const dn = dTex(n, fig.landing);
  const ref = `(${n.A}${n.B})`;
  const roundHook = plant ? { 'data-iq-stake-round': s.i } : { 'data-iq-extend-round': s.i };
  const sheet = (
    <div className="np-stake__sheet" data-iq-rope-hits={r.swing ? g.landings?.at.length : undefined}>
      <StakeSheet g={g} label={STAKE_TEXT.sheet(n.O)} />
    </div>
  );
  const sides = plant && !r.swing && (r.side === 'choose' || s.side) && s.stage !== 'shown' && (
    <div className="np-iq__choices np-stake__sides">
      {SIDES.map((v) => (
        <button
          key={v}
          type="button"
          className={`rf-btn np-stake__side ${s.side === v ? 'is-on' : ''}`}
          onClick={() => act.side(v)}
          disabled={r.side !== 'choose' || s.stage === 'drawn'}
          aria-pressed={s.side === v}
          data-iq-stake-side={v}
        >
          <MathText>{v === 'near' ? T.side.near(n.B) : T.side.far(n.O)}</MathText>
        </button>
      ))}
    </div>
  );
  const ask = s.stage === 'predict' && (
    <>
      <p className="np-iq__ask">
        <MathText>{plant ? (r.side === 'choose' ? T.ask(dn, ref) : T.askAt(dn, ref)) : T.ask}</MathText>
      </p>
      <div className="np-iq__choices">
        {(plant ? ['yes', 'no'] : ['meet', 'parallel']).map((v) => (
          <button
            key={v}
            type="button"
            className="rf-btn np-stake__say"
            onClick={() => act.predict(v)}
            data-iq-predict={v}
          >
            {T[v]}
          </button>
        ))}
      </div>
    </>
  );
  const out = row && (
    <div
      className="np-iq__out"
      data-iq-rope={plant || !row.meets ? row.fact : undefined}
      data-iq-meet={plant ? undefined : row.meets ? 'yes' : 'none'}
      data-iq-meet-at={!plant && row.meets ? row.OI : undefined}
    >
      {row.shown && <p className="np-iq__chain">{T.shown}</p>}
      {plant && (
        <p className="np-iq__chain">
          <MathText>{T.rope(n.C, ref)}</MathText>
        </p>
      )}
      <p
        className={`np-iq__fact np-stake__fact is-${plant || !row.meets ? row.fact : 'meet'}`}
        data-iq-fact={row.right == null ? undefined : row.right ? 'hit' : 'miss'}
      >
        <MathText>{`${row.right == null ? '' : `${row.right ? T.hit : T.miss} `}${factOf(T, spec, row, n)}`}</MathText>
      </p>
      <button type="button" className="rf-btn rf-btn--main" onClick={act.next} data-iq-next>
        {T.next}
      </button>
    </div>
  );
  const head = (
    <>
      {r.swing && (
        <p className="np-iq__chain">
          <MathText>{T.swing(n.C, texLen(numText(r.swing)))}</MathText>
        </p>
      )}
      {s.stage === 'side' && (
        <p className="np-iq__ask">
          <MathText>{T.sideFirst(n.D)}</MathText>
        </p>
      )}
    </>
  );
  return (
    <section
      className={`np-iq np-iq--stake np-stake is-${spec.mode}`}
      data-iq="stake"
      data-iq-mode={spec.mode}
      data-iq-stage={s.stage}
      data-iq-side={s.side ?? undefined}
      data-iq-landing={r.swing ? s.j + 1 : undefined}
      data-iq-try={r.shown ? s.t : undefined}
      {...roundHook}
    >
      <p className="np-iq__lead">
        <MathText>{T.lead(r.fig.names)}</MathText>
      </p>
      {plant ? (
        <div className="np-stake__row">
          {sheet}
          <div className="np-stake__side-col">
            <Register rows={register(spec, s, fig, drawn)} />
            {head}
            {sides}
            {ask}
            {out}
          </div>
        </div>
      ) : (
        <>
          {sheet}
          <div className="np-stake__below">
            <Register rows={register(spec, s, fig, drawn)} />
            <div className="np-stake__act" dir={DIR}>
              {ask}
              {out}
            </div>
          </div>
        </>
      )}
    </section>
  );
}

export function Stake({ spec, play, onDone }) {
  const [state, dispatch] = useReducer((s, a) => stakeReducer(spec, s, a), spec, initStake);
  const r = spec.rounds[state.i];
  // the question of the round (what the sheet shows), never its answer before it is drawn (defects C1)
  expose({ kind: 'stake', mode: spec.mode, ...state, question: r });
  useEffect(() => {
    if (state.stage === 'drawn') play(state.rows.at(-1)?.right ? 'key' : 'fail');
  }, [state.stage, state.j]); // eslint-disable-line react-hooks/exhaustive-deps
  const act = {
    side(v) {
      play('pick');
      dispatch({ type: 'side', v });
    },
    predict(v) {
      play('pick');
      dispatch({ type: 'predict', v });
    },
    next() {
      const after = stakeReducer(spec, state, { type: 'next' });
      if (after.done) onDone(stakeResult(after));
      else {
        play('ui');
        dispatch({ type: 'next' });
      }
    },
  };
  return <StakeView spec={spec} state={state} act={act} />;
}
