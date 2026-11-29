/**
 * How the forge's mirror draws a case of the experiment `construct` (`{ kind: 'construct', mode, …row, held }`, a row
 * of `construct.js` with the forge's fields): the construction through the shared `components/GeoFigure.jsx`
 * (`construct.js › constructFigure` — never a second renderer), and at `done` the world's measure under it, in the
 * mode's own words (parts, a point and its ratio, a built length) — never a gauge, never a plank.
 *   ConstructMirror({ c, stage, tight })   the case in the mirror
 *   ConstructLine({ c, children })         one line of evidence: a thumbnail without letters, its head, the act
 *                                          that tells it apart (`c.act`, optional), its tag
 * `forgeParts.jsx` dispatches to them when `c.kind === 'construct'` (the main session's registration).
 */
import GeoFigure from '../../components/GeoFigure';
import MathText from '../../components/MathText';
import { lenTex } from './surd';
import { texNum } from './inquiryParts';
import { constructFigure } from './construct';
import { sheetFigure } from '../kit/sheetFigure';
import { CONSTRUCT_TEXT } from './constructText';

const N = (v) => lenTex(String(v));
const frac = (a, b) => `\\dfrac{${a}}{${b}}`;

/** The world's measure of a case, in one or two sentences (MathText strings). */
function caseFacts(c, T = CONSTRUCT_TEXT) {
  if (c.mode === 'divide') {
    const { A, B } = c.seg;
    // the edge on (AB): its lines never cut [AB]
    if (c.apart?.length) return [T.fact.apart(A, B)];
    return [T.fact.parts(c.count, A, B), c.equal ? T.fact.equal : T.fact.unequal];
  }
  if (c.mode === 'ratio') {
    const { A, B } = c.seg;
    const nm = c.name;
    if (c.guess) return [`$${frac(`${nm}${A}`, `${nm}${B}`)} = ${frac(c.MA, c.MB)}$`, T.ratio.record({ ...c, A, B })];
    if (c.ratio == null) return [T.fact.where.parallel(A, B)];
    // the world's ratio, the record's, the verdict: one line each (one line held both and read backwards)
    return [
      `$${frac(`${nm}${A}`, `${nm}${B}`)} = ${texNum(c.ratio)}$`,
      T.ratio.record({ ...c, A, B }),
      c.held ? T.fact.record : T.fact.off,
    ];
  }
  if (c.guess) return [T.fourth.differ(c.garden[0], c.plan, c.garden[1], c.knot)];
  return [`$x = ${c.read} = ${N(c.x)}$`, c.held ? T.fact.shape : T.fact.noShape];
}

/** A stable id of a case (the walks' `data-rf-case`). */
export const constructCaseId = (c) =>
  [
    'construct',
    c.mode,
    c.id ?? c.round,
    c.mode === 'divide' ? `${c.steps.join('.')}-${c.join}-${c.square}` : '',
    c.mode === 'ratio' && !c.guess ? `${c.a.count}${c.a.side}-${c.b.count}${c.b.side}` : '',
    c.mode === 'fourth' && !c.guess ? `${c.join}-${c.read}` : '',
    c.guess ? `k${c.knot}` : '',
    c.mirror ? 'mirror' : '',
  ]
    .filter(Boolean)
    .join(':');

export function ConstructMirror({ c, stage, tight = false }) {
  const done = stage === 'done';
  // asked, not answered: the lines stop short of (AB) until he has said what his rule says (gate N14)
  const fig = constructFigure(c, { open: !done });
  // the figure is never narrower than its 12 px label floor (forge.css › --np-fig-k): a landscape `ratio` case read
  // its lengths at 11,4 px in the mirror's 19,5rem (the walk, 2026-11-29)
  const k = sheetFigure(fig)?.k ?? 0;
  return (
    <div
      className={`np-mirror np-cxm ${tight ? 'is-tight' : ''}`}
      data-rf-stage={stage}
      data-rf-case={constructCaseId(c)}
      data-rf-kind={done ? (c.held ? 'held' : 'off') : undefined}
    >
      <div className="np-mirror__fig" style={{ '--np-fig-k': k }}>
        <GeoFigure {...fig} maxWidth={tight ? '100%' : 320} />
      </div>
      {done && (
        <div className="np-cxm__facts" data-rf-construct={c.mode}>
          {caseFacts(c).map((t, k) => (
            <p key={k}>
              <MathText>{t}</MathText>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

export function ConstructLine({ c, children }) {
  return (
    <div className="np-line np-cxl" data-np-line={c.held ? 'held' : 'off'} data-rf-construct={c.mode}>
      <div className="np-line__thumb">
        <GeoFigure {...constructFigure(c, { small: true })} />
      </div>
      <div className="np-line__text">
        <div className="np-line__head">
          {c.mirror && (
            <i className="rf-inmirror" title={CONSTRUCT_TEXT.fact.mirrored}>
              🪞
            </i>
          )}
          {c.head && (
            <span>
              <MathText>{c.head}</MathText>
            </span>
          )}
        </div>
        {/* the act that tells two cases apart (gate N3): « $E$ بـ $C$ ، $x = OF$ » */}
        {c.act && (
          <div className="np-line__act">
            <MathText>{c.act}</MathText>
          </div>
        )}
        <div className="np-line__foot">
          <small className="np-line__tag">
            <MathText>{c.tag ?? caseFacts(c)[0]}</MathText>
          </small>
          {children}
        </div>
      </div>
    </div>
  );
}
