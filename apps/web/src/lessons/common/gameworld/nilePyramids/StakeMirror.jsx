/**
 * How the forge's mirror draws a STAKE case (UNIT9_L2 design E6b) — the sheet of the experiment `stake` (`StakeSheet`),
 * never a second renderer. A case is `{ kind: 'stake', mode: 'plant' | 'extend', fig, head?, tag?, mirror? }`, its
 * `fig` a placement of `stake.js` with D (`OD`, `beyondD`).
 *   StakeMirror({ c, stage, tight })  the two lines, the stakes, their lengths; at `done` the world's verdict — the
 *                                     carried rope (on · short · over) or, in `extend`, the lines prolonged to where
 *                                     they meet (the sheet shrunk to hold it)
 *   StakeLine({ c, children })        one line of evidence: the shape only (no letter: defects B35), its head, its tag
 * `forgeParts.jsx` dispatches to these on `c.kind === 'stake'` (a line the main session adds).
 * Hooks: `data-rf-stage`, `data-rf-case`, `data-rf-kind=<on|short|over|meet>` (at `done`), `data-np-line=<…>`.
 */
import MathText from '../../components/MathText';
import { StakeSheet } from './InquiryStake';
import { stakeFigure, stakeLaw } from './stake';
import { STAKE_TEXT } from './stakeText';
import { THALES_TEXT } from './ruleForge';
import './stake.css';

export const isStakeCase = (c) => c?.kind === 'stake';

/** A case's id: its four lengths from O, signed by their sides. */
export const stakeCaseId = (c) => {
  const f = c.fig;
  const s = (len, beyond) => `${beyond ? '-' : ''}${len}`;
  return `stake:${f.OA}:${f.OB}:${s(f.OC, f.beyondC)}:${s(f.OD, f.beyondD)}`;
};

/** What the world does with the case: the rope's fact, or « meet » when (in `extend`) the prolonged lines cross. */
export const stakeVerdict = (c) => {
  const law = stakeLaw(c.fig);
  return c.mode === 'extend' && law.meets ? 'meet' : law.fact;
};

const svgId = (c, tail) => `np-sk-${stakeCaseId(c).replace(/[^a-zA-Z0-9-]/g, '_')}-${tail}`;

export function StakeMirror({ c, stage, tight = false }) {
  const done = stage === 'done';
  const extend = c.mode === 'extend';
  const g = stakeFigure(c.fig, {
    use: tight ? 'tight' : 'mirror',
    rope: done,
    prolong: done && extend,
    meet: done && extend,
    zoom: done && extend,
  });
  return (
    <div
      className={`np-mirror np-stake-mirror ${tight ? 'is-tight' : ''}`}
      data-rf-stage={stage}
      data-rf-case={stakeCaseId(c)}
      data-rf-kind={done ? stakeVerdict(c) : undefined}
    >
      <div className="np-stake-mirror__fig">
        <StakeSheet g={g} id={svgId(c, tight ? 't' : 'm')} label={STAKE_TEXT.sheet(c.fig.names.O)} />
      </div>
    </div>
  );
}

export function StakeLine({ c, children }) {
  const n = c.fig.names;
  const verdict = stakeVerdict(c);
  const g = stakeFigure(c.fig, { use: 'thumb', rope: verdict !== 'meet', letters: false, lengths: false });
  return (
    <div className="np-line np-stake-line" data-np-line={verdict}>
      <div className="np-line__thumb">
        <StakeSheet g={g} thumb id={svgId(c, 'l')} label={STAKE_TEXT.sheet(n.O)} />
      </div>
      <div className="np-line__text">
        <div className="np-line__head">
          {c.mirror && (
            <i className="rf-inmirror" title={THALES_TEXT.mirrored}>
              🪞
            </i>
          )}
          <span>{c.head ?? `${n.O}${n.A}${n.B}${n.C}${n.D}`}</span>
        </div>
        <div className="np-line__foot">
          <i className={`np-stake-line__chip is-${verdict}`} aria-hidden="true" />
          {c.tag && (
            <small className="np-line__tag">
              <MathText>{c.tag}</MathText>
            </small>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
