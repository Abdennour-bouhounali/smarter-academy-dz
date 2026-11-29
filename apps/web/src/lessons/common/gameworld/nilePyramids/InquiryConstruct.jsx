/**
 * The screen of `construct` (logic: `construct.js` and its three modes) — a PURE view (`ConstructView`) and its
 * player (`Construct`), which reads the keys of the stage it is in. One line of lead; then THE SAND (right, the first
 * child in a right-to-left row: `ConstructSand.jsx`, the exact figure and its tools) and THE COLUMN (left): the stage
 * strip, the instruction, the controls with their keys, the facts card (it replaces the controls once the world has
 * answered), « التالي » or « ابدأ من جديد ». Nothing scrolls; every sentence is `constructText.js`'s, the lesson's
 * `spec.text` over it. A miss is a fact, never « wrong ».
 *
 * Hooks: `data-iq="construct"`, `data-iq-mode`, `data-iq-stage`, `data-iq-round`, `data-iq-steps` (« 5,5,5 »);
 *   divide  `data-iq-opening`, `data-iq-open=<-1|1>`, `data-iq-step`, `data-iq-undo`, `data-iq-join` (to the marks),
 *           `data-iq-mark=<k>` (and `data-iq-mark-dot` on the sand), `data-iq-square=<join|perp>` (`data-iq-laid` on the one the sand shows laid);
 *   ratio   `data-iq-guess=<knot>`, `data-iq-knot=<-1|1>`, `data-iq-plant`, `data-iq-line=<A|B>` with
 *           `data-iq-marks=<count:side>`, `data-iq-marks-step=<A|B>:<-1|1>`, `data-iq-side=<A|B>:<up|down>`,
 *           `data-iq-join`;
 *   fourth  `data-iq-hyp`, `data-iq-join-to=<C|D>`, `data-iq-parallel`, `data-iq-read=<OF|EF|DF|OD>` (and
 *           `data-iq-read-seg` on the sand), `data-iq-draw`;
 *   all     `data-iq-predict=<choice>`, and on the facts card `data-iq-fact=<hit|miss>`, `data-iq-held=<yes|no>`,
 *           `data-iq-parts`, `data-iq-equal`, `data-iq-count`, `data-iq-meet`, `data-iq-ratio`, `data-iq-record`,
 *           `data-iq-x`, `data-iq-shape`, `data-iq-mirror`; `data-iq-next`, `data-iq-again`, `data-iq-mirror-go`.
 * `window.__inquiry` exposes the state (what he did and what the world showed — never a record's answer).
 */
import { useEffect, useReducer, useState } from 'react';
import MathText from '../../components/MathText';
import { approx, read } from '../kit/exact';
import { lenOver, lenTex } from './surd';
import { initConstruct, constructReducer, constructResult, canNext, canRetry, MISSES_MAX } from './construct';
import { choicesOf as divideChoices, knotsOf, SQUARES } from './constructDivide';
import { choicesOf as ratioChoices } from './constructRatio';
import { choicesOf as fourthChoices, fourthMeasure, knotBelow, isWhole, ropeC } from './constructFourth';
import { DivideSand, RatioSand, FourthSand } from './ConstructSand';
import { expose, texNum } from './inquiryParts';
import { CONSTRUCT_TEXT } from './constructText';
import './construct.css';

/** The kind's words, the lesson's `spec.text` over them (one level deep). */
function constructText(spec) {
  const out = { ...CONSTRUCT_TEXT };
  for (const [k, v] of Object.entries(spec.text ?? {}))
    out[k] = v && typeof v === 'object' && !Array.isArray(v) && typeof out[k] === 'object' ? { ...out[k], ...v } : v;
  return out;
}

const N = (v) => lenTex(String(v));
const frac = (a, b) => `\\dfrac{${a}}{${b}}`;

/** « ≈ 1{,}19 » or « = 1{,}25 »: a ratio to two decimals, exact when it has no more (for the guess's comparison). */
export function nearTex(v) {
  const { n, d } = read(v);
  const c = (n * 200n + d) / (2n * d);
  const exact = (n * 100n) % d === 0n;
  const s = String(c).padStart(3, '0');
  const t = `${s.slice(0, -2)}{,}${s.slice(-2)}`.replace(/\{,\}00$/, '').replace(/(\{,\}\d)0$/, '$1');
  return `${exact ? '=' : '\\approx'} ${t}`;
}

/** The chips of the stage strip of a round. */
export function stagesOf(spec, i) {
  const r = spec.rounds[i];
  if (spec.mode === 'divide')
    return r.given ? ['predict'] : r.keep != null ? ['reopen', 'predict'] : ['steps', 'join', 'square', 'predict'];
  if (spec.mode === 'ratio') return r.guess ? ['guess'] : r.given ? ['predict'] : ['marks', 'predict', 'shown'];
  if (r.guess) return ['guess'];
  if (r.given) return ['predict'];
  return [...(r.ropes.legs ? ['hyp'] : []), 'join', 'predict', 'parallel', 'read'];
}

function Strip({ spec, s, T }) {
  const list = stagesOf(spec, s.i);
  const at = s.stage === 'shown' && !list.includes('shown') ? list.length : list.indexOf(s.stage);
  return (
    <ol className="np-cx__strip" data-iq-strip={list.join(',')}>
      {list.map((k, j) => (
        <li key={k} className={j < at ? 'is-done' : j === at ? 'is-on' : ''}>
          {(spec.mode === 'fourth' && T.stages[`fourth_${k}`]) || T.stages[k]}
        </li>
      ))}
    </ol>
  );
}

const Say = ({ children }) => (
  <p className="np-cx__say">
    <MathText>{children}</MathText>
  </p>
);

/** Hover and focus of a choice that places a tool: the sand shows the tool there before he picks (gate B1). */
const previewOf = (act, v) => ({
  onMouseEnter: () => act.preview?.(v),
  onFocus: () => act.preview?.(v),
  onMouseLeave: () => act.preview?.(null),
  onBlur: () => act.preview?.(null),
});

function Choices({ list, label, act }) {
  return (
    <div className="np-cx__choices">
      {list.map((v) => (
        <button
          key={v}
          type="button"
          className="rf-btn np-cx__choice"
          onClick={() => act.predict(v)}
          data-iq-predict={v}
        >
          <MathText>{label(v)}</MathText>
        </button>
      ))}
    </div>
  );
}

/** ← value → with its keys (the compass opening, a count of marks, a knot). */
function Dial({ label, value, onStep, hook, valueHook }) {
  return (
    <div className="np-cx__dial" dir="ltr">
      <button type="button" className="np-cx__arrow" onClick={() => onStep(-1)} {...{ [hook]: '-1' }}>
        <kbd>←</kbd>
      </button>
      <span className="np-cx__value" {...{ [valueHook]: value }}>
        <small dir="rtl">{label}</small>
        <b>{value}</b>
      </span>
      <button type="button" className="np-cx__arrow" onClick={() => onStep(1)} {...{ [hook]: '1' }}>
        <kbd>→</kbd>
      </button>
    </div>
  );
}

/** The end of a round: « التالي » when it may close (and, after a first guess, « جرّب عقدة أخرى »); else
 *  « ابدأ من جديد » (or, after the third miss, the mirror). */
function RoundEnd({ spec, s, T, act }) {
  if (canNext(spec, s))
    return (
      <div className="np-cx__end">
        <button type="button" className="rf-btn rf-btn--main" onClick={act.next} data-iq-next>
          {T.fact.next}
        </button>
        {canRetry(spec, s) && (
          <button type="button" className="rf-btn" onClick={act.retry} data-iq-retry>
            {T.fact.retry}
          </button>
        )}
      </div>
    );
  if (s.misses >= MISSES_MAX)
    return (
      <button type="button" className="rf-btn rf-btn--main" onClick={act.again} data-iq-mirror-go>
        {T.fact.mirrorGo}
      </button>
    );
  return (
    <button type="button" className="rf-btn rf-btn--main" onClick={act.again} data-iq-again>
      {T.fact.again}
    </button>
  );
}

/** The facts card: at most four lines; the first says his prediction against what the world did. */
function Facts({ row, lines, hooks }) {
  return (
    <div
      className="np-cx__facts"
      data-iq-held={row.held ? 'yes' : 'no'}
      data-iq-mirror={row.mirror ? '' : undefined}
      {...hooks}
    >
      {lines.filter(Boolean).map((l, k) => (
        <p key={k} className={`np-cx__fact ${l.tone ?? ''}`} {...(l.hook ?? {})}>
          <MathText>{l.text}</MathText>
        </p>
      ))}
    </div>
  );
}
const hitLine = (row, T) =>
  row.mirror
    ? { text: T.fact.mirrored, tone: 'is-mirror' }
    : row.right == null
      ? null
      : {
          text: row.right ? T.fact.hit : T.fact.miss,
          tone: row.right ? 'is-hit' : 'is-miss',
          hook: { 'data-iq-fact': row.right ? 'hit' : 'miss' },
        };

// ─────────────────────────────────────────── divide ───────────────────────────────────────────

function DivideColumn({ spec, s, T, act, laid }) {
  const r = spec.rounds[s.i];
  const { A, B } = r.seg;
  const D = T.divide;
  const [lo, hi] = knotsOf(r);
  const label = (v) =>
    ({
      before: D.choice.before(lo),
      between: D.choice.between(lo, hi),
      after: D.choice.after(hi),
      stay: D.choice.stay,
      move: D.choice.move,
      yes: D.choice.yes,
      no: D.choice.no,
    })[v];
  if (s.stage === 'steps' || s.stage === 'reopen') {
    const again = s.stage === 'reopen';
    return (
      <>
        <Say>{again ? D.reopen(r.n) : D.steps}</Say>
        <Dial label={D.opening} value={s.opening} onStep={act.open} hook="data-iq-open" valueHook="data-iq-opening" />
        <div className="np-cx__tools">
          <button type="button" className="rf-btn rf-btn--main" onClick={act.step} data-iq-step>
            {D.btn.step} <kbd>Space</kbd>
          </button>
          {!again && (
            <button type="button" className="rf-btn" onClick={act.undo} disabled={!s.steps.length} data-iq-undo>
              {D.btn.undo}
            </button>
          )}
          {!again && (
            <button type="button" className="rf-btn" onClick={act.toJoin} disabled={s.steps.length < 2} data-iq-join>
              {D.btn.join}
            </button>
          )}
        </div>
        {s.refused && <p className="np-cx__note is-refused">{D.refuseOpening}</p>}
        {s.full && <p className="np-cx__note is-refused">{D.full}</p>}
      </>
    );
  }
  if (s.stage === 'join')
    return (
      <>
        <Say>{D.join(B)}</Say>
        <div className="np-cx__marks" dir="ltr">
          {s.steps.map((_, i) => (
            <button
              key={i}
              type="button"
              className="np-cx__markbtn"
              onClick={() => act.join(i + 1)}
              data-iq-mark={i + 1}
            >
              <MathText>{`$P_{${i + 1}}$`}</MathText>
            </button>
          ))}
        </div>
        <button type="button" className="rf-btn" onClick={act.undo} data-iq-undo>
          {D.btn.undo}
        </button>
      </>
    );
  if (s.stage === 'square')
    return (
      <>
        <Say>{D.square}</Say>
        {/* two ways to lay it, by the round's own letters; the sand shows the one hovered or focused laid there — and,
            with no pointer on them, the last one looked at (the first at the start): never an empty sand (gate B 2) */}
        <div className="np-cx__choices np-cx__edges">
          {SQUARES.map((on) => [on, on === 'join' ? D.btn.onJoin(s.join, B) : D.btn.onPerp(A, B)]).map(([on, text]) => (
            <button
              key={on}
              type="button"
              className={`rf-btn np-cx__choice np-cx__edge-btn ${laid === on ? 'is-laid' : ''}`}
              onClick={() => act.square(on)}
              data-iq-square={on}
              data-iq-laid={laid === on ? '' : undefined}
              {...previewOf(act, on)}
            >
              <MathText>{text}</MathText>
            </button>
          ))}
        </div>
        <p className="np-cx__note">{D.slide}</p>
        <button type="button" className="rf-btn" onClick={act.undo} data-iq-undo>
          {D.btn.undo}
        </button>
      </>
    );
  if (s.stage === 'predict')
    return (
      <>
        {/* the apprentice's round: its question is the lead (gate N1) */}
        {!r.given && <Say>{r.keep != null ? D.predictMove(A, B) : D.predict(A, B)}</Say>}
        <Choices list={divideChoices(r)} label={label} act={act} />
      </>
    );
  const row = s.row;
  return (
    <Facts
      row={row}
      hooks={{
        'data-iq-parts': row.parts.join(';'),
        'data-iq-equal': row.equal ? 'yes' : 'no',
        'data-iq-count': row.count,
      }}
      lines={[
        hitLine(row, T),
        { text: T.fact.parts(row.count, A, B) },
        {
          text: `${row.equal ? T.fact.equal : T.fact.unequal}${row.beyond.length ? ` ${T.fact.beyond(B)}` : ''}`,
          tone: row.equal ? 'is-ok' : 'is-off',
        },
        row.stay != null && { text: row.stay ? T.fact.stay : T.fact.moved },
      ]}
    />
  );
}

// ─────────────────────────────────────────── ratio ───────────────────────────────────────────

function RatioColumn({ spec, s, T, act }) {
  const r = spec.rounds[s.i];
  const { A, B } = r.seg;
  const R = T.ratio;
  const rec = { name: r.name, A, B, p: r.p, q: r.q };
  const card = (
    <p className="np-cx__record">
      <MathText>{`${R.record(rec)} · ${r.where === 'in' ? R.recordIn(rec) : R.recordOut(rec)}`}</MathText>
    </p>
  );
  if (s.stage === 'guess')
    return (
      <>
        <Dial label={R.knot} value={s.knot} onStep={act.knot} hook="data-iq-knot" valueHook="data-iq-guess" />
        <button type="button" className="rf-btn rf-btn--main" onClick={act.plant} data-iq-plant>
          {R.btn.plant} <kbd>Space</kbd>
        </button>
      </>
    );
  if (s.stage === 'marks')
    return (
      <>
        {card}
        <Say>{R.marks}</Say>
        {['A', 'B'].map((P) => {
          const l = P === 'A' ? s.a : s.b;
          return (
            <div
              key={P}
              className={`np-cx__line ${s.line === P ? 'is-on' : ''}`}
              onClick={() => act.focus(P)}
              data-iq-line={P}
              data-iq-marks={`${l.count}:${l.side}`}
            >
              <span className="np-cx__line-name">
                <MathText>{R.line(P === 'A' ? A : B)}</MathText>
              </span>
              <span className="np-cx__line-row">
                <span className="np-cx__dial" dir="ltr">
                  <button
                    type="button"
                    className="np-cx__arrow"
                    onClick={() => act.count(-1, P)}
                    data-iq-marks-step={`${P}:-1`}
                  >
                    <kbd>←</kbd>
                  </button>
                  <b className="np-cx__count">{l.count}</b>
                  <button
                    type="button"
                    className="np-cx__arrow"
                    onClick={() => act.count(1, P)}
                    data-iq-marks-step={`${P}:1`}
                  >
                    <kbd>→</kbd>
                  </button>
                </span>
                {['up', 'down'].map((side) => (
                  <button
                    key={side}
                    type="button"
                    className={`np-cx__side ${l.side === side ? 'is-on' : ''}`}
                    onClick={() => act.side(side, P)}
                    data-iq-side={`${P}:${side}`}
                  >
                    {R.btn[side]}
                  </button>
                ))}
              </span>
            </div>
          );
        })}
        <button type="button" className="rf-btn rf-btn--main" onClick={act.join} data-iq-join>
          {R.btn.join}
        </button>
      </>
    );
  if (s.stage === 'predict') {
    const label = (v) =>
      ({
        in: R.choice.in(A, B),
        beyondB: R.choice.beyondB(B),
        beforeA: R.choice.beforeA(A),
        parallel: R.choice.parallel,
        record: R.choice.record,
        nearA: R.choice.nearA(A),
        nearB: R.choice.nearB(B),
      })[v];
    return (
      <>
        {card}
        {/* the apprentice's round: its question is the lead (gate N1) */}
        {!r.given && <Say>{R.predict(A, B)}</Say>}
        <Choices list={ratioChoices(r)} label={label} act={act} />
      </>
    );
  }
  const row = s.row;
  const nm = r.name;
  if (row.guess)
    return (
      <Facts
        row={row}
        hooks={{ 'data-iq-ratio': row.ratio }}
        lines={[
          {
            text: `$${frac(`${nm}${A}`, `${nm}${B}`)} = ${frac(row.MA, row.MB)}${row.ratio === `${row.MA}/${row.MB}` ? '' : ` = ${texNum(row.ratio)}`} ${nearTex(row.ratio)}$`,
          },
          { text: `${R.record(rec)} $${nearTex(`${r.p}/${r.q}`)}$` },
          { text: row.near === 'A' ? R.nearA(A) : row.near === 'B' ? R.nearB(B) : T.fact.record, tone: 'is-off' },
        ]}
      />
    );
  const where =
    row.meet === 'parallel'
      ? T.fact.where.parallel(A, B)
      : `$${nm}$ ${row.meet === 'in' ? T.fact.where.in(A, B) : row.meet === 'beyondB' ? T.fact.where.beyondB(B) : T.fact.where.beforeA(A)}`;
  const sideWrong = row.meet !== 'parallel' && (row.meet === 'in') !== (r.where === 'in');
  // the verdict says the record's own ratio beside the world's (the record card stays above the facts)
  const off = row.held
    ? T.fact.record
    : sideWrong
      ? r.where === 'in'
        ? R.offIn(rec)
        : R.offOut(rec)
      : R.offRatio(rec);
  const far = row.x != null && (approx(row.x) > 2.5 * approx(r.seg.len) || approx(row.x) < -1.5 * approx(r.seg.len));
  return (
    <>
      {card}
      <Facts
        row={row}
        hooks={{
          'data-iq-meet': row.meet,
          'data-iq-ratio': row.ratio ?? '',
          'data-iq-record': row.held ? 'yes' : 'no',
        }}
        lines={[
          hitLine(row, T),
          {
            text: far
              ? R.far(A, B, row.meet === 'beyondB' ? T.fact.where.beyondB(B) : T.fact.where.beforeA(A), N(row.MA))
              : where,
          },
          // three formulas, never one: a formula never breaks across two lines (the walk, 2026-11-29)
          row.x != null && {
            text: `$${nm}${A} = ${N(row.MA)}$ ، $${nm}${B} = ${N(row.MB)}$ ، $${frac(`${nm}${A}`, `${nm}${B}`)} = ${texNum(row.ratio)}$`,
          },
          { text: off, tone: row.held ? 'is-ok' : 'is-off' },
        ]}
      />
    </>
  );
}

// ─────────────────────────────────────────── fourth ───────────────────────────────────────────

function FourthColumn({ spec, s, T, act }) {
  const r = spec.rounds[s.i];
  const F4 = T.fourth;
  if (s.stage === 'guess')
    return (
      <>
        <Dial label={F4.dial} value={s.knot} onStep={act.knot} hook="data-iq-knot" valueHook="data-iq-guess" />
        <button type="button" className="rf-btn rf-btn--main" onClick={act.draw} data-iq-draw>
          {F4.btn.draw} <kbd>Space</kbd>
        </button>
      </>
    );
  if (s.row?.guess) {
    const g = s.row;
    return (
      <Facts
        row={g}
        hooks={{ 'data-iq-shape': g.same ? 'yes' : 'no' }}
        lines={[
          {
            text: g.same
              ? F4.same(g.garden[0], g.plan, g.garden[1], g.knot)
              : F4.differ(g.garden[0], g.plan, g.garden[1], g.knot),
            tone: g.same ? 'is-ok' : 'is-off',
          },
          { text: g.same ? T.fact.shape : T.fact.noShape },
        ]}
      />
    );
  }
  const ro = r.ropes;
  const c = ropeC(ro);
  // the record card on every stage (gate B2): what x is, and which rope is a, b, c (c is h until the hypotenuse is taken)
  const card = (
    <div className="np-cx__record np-cx__record--two" data-iq-record-card>
      <span>
        <MathText>{F4.record}</MathText>
      </span>
      <span>
        <MathText>{F4.ropes(N(ro.a), N(ro.b), ro.legs && s.stage === 'hyp' ? 'h' : N(c))}</MathText>
      </span>
    </div>
  );
  // the hypotenuse taken by the compass: its exact length and the two knots the rope stands between
  const hypNote =
    ro.legs && s.stage !== 'hyp' && s.stage !== 'shown' ? (
      <p className="np-cx__note" data-iq-hyp-between={knotBelow(c)}>
        <MathText>{`${F4.hypIs} $OE = h = ${N(c)}$ — ${T.fact.between(knotBelow(c))}`}</MathText>
      </p>
    ) : null;
  if (s.stage === 'hyp')
    return (
      <>
        {card}
        <Say>{F4.hyp}</Say>
        <button type="button" className="rf-btn rf-btn--main" onClick={act.hyp} data-iq-hyp>
          {F4.btn.hyp}
        </button>
      </>
    );
  if (s.stage === 'join')
    return (
      <>
        {card}
        {hypNote}
        <Say>{F4.join}</Say>
        <div className="np-cx__choices">
          {['C', 'D'].map((X) => (
            <button
              key={X}
              type="button"
              className="rf-btn np-cx__choice"
              onClick={() => act.joinTo(X)}
              data-iq-join-to={X}
              {...previewOf(act, X)}
            >
              <MathText>{F4.btn.joinTo(X)}</MathText>
            </button>
          ))}
        </div>
      </>
    );
  if (s.stage === 'predict')
    return (
      <>
        {card}
        {hypNote}
        {/* the apprentice's join is the lead (gate N1); the question stays here */}
        <Say>{F4.predict}</Say>
        <Choices list={fourthChoices()} label={(v) => F4.choice[v]} act={act} />
      </>
    );
  if (s.stage === 'parallel')
    return (
      <>
        {card}
        <Say>{F4.pass(s.join)}</Say>
        <button
          type="button"
          className="rf-btn rf-btn--main"
          onClick={act.pass}
          data-iq-parallel
          {...previewOf(act, 'pass')}
        >
          {F4.btn.pass} <kbd>Space</kbd>
        </button>
      </>
    );
  // after the parallel: OF against OE, his prediction against it
  const saidOf = (longer, predicted) => {
    const hit = predicted === (longer ? 'longer' : 'shorter');
    return {
      text: `${hit ? T.fact.hit : T.fact.miss} ${longer ? F4.isLonger : F4.isShorter}`,
      tone: hit ? 'is-hit' : 'is-miss',
      hook: { 'data-iq-fact': hit ? 'hit' : 'miss' },
    };
  };
  if (s.stage === 'read') {
    const said = saidOf(fourthMeasure(ro, s.join).longer, s.predicted);
    return (
      <>
        {card}
        <p className={`np-cx__fact ${said.tone}`} {...said.hook}>
          <MathText>{said.text}</MathText>
        </p>
        <Say>{F4.read}</Say>
        <div className="np-cx__choices" dir="ltr">
          {['OF', 'EF', 'DF', 'OD'].map((k) => (
            <button
              key={k}
              type="button"
              className="rf-btn np-cx__seg-btn"
              onClick={() => act.read(k)}
              data-iq-read={k}
            >
              <MathText>{`$${k}$`}</MathText>
            </button>
          ))}
        </div>
      </>
    );
  }
  const row = s.row;
  const between = isWhole(row.x) ? null : T.fact.between(knotBelow(row.x));
  return (
    <>
      {card}
      <Facts
        row={row}
        hooks={{ 'data-iq-x': row.x, 'data-iq-shape': row.held ? 'yes' : 'no' }}
        lines={[
          row.mirror ? hitLine(row, T) : saidOf(row.truth === 'longer', row.predicted),
          { text: `$x = ${row.read} = ${N(row.x)}$${between ? ` — ${between}` : ''}` },
          {
            // two formulas, never one broken across two lines; c / x as ONE number, never a fraction of a fraction
            text: `$${frac('a', 'b')} = ${frac(N(row.a), N(row.b))}$ ، $${frac('c', 'x')} = ${lenTex(lenOver(row.c, row.x))}$`,
          },
          { text: row.held ? T.fact.shape : T.fact.noShape, tone: row.held ? 'is-ok' : 'is-off' },
        ]}
      />
    </>
  );
}

// ─────────────────────────────────────────── the frame ───────────────────────────────────────────

const COLUMNS = { divide: DivideColumn, ratio: RatioColumn, fourth: FourthColumn };

/** The lead: the round's own sentence. A round where he only predicts (the apprentice's, or one that keeps his first
 *  construction) says what is ALREADY built — never the order of the whole construction (gate N1). */
export function leadOf(spec, s, T) {
  const r = spec.rounds[s.i];
  if (spec.mode === 'divide') {
    if (r.given) return T.divide.predictGiven(r.n);
    if (r.keep != null) return T.divide.keepLead(r.seg.A);
    return T.divide.lead(r.seg.A, r.seg.B);
  }
  if (spec.mode === 'ratio') {
    if (r.guess) return T.ratio.guess({ name: r.name, A: r.seg.A, B: r.seg.B, p: r.p, q: r.q });
    return r.given ? T.ratio.given(r.seg.A, r.seg.B) : T.ratio.lead(r.seg.A, r.seg.B);
  }
  if (r.guess) return T.fourth.guess([r.guess.garden[0], r.guess.garden[1], r.guess.plan]);
  return r.given ? T.fourth.given(r.given.join) : T.fourth.lead;
}

export function ConstructView({ spec, state: s, act, preview = null, still = null }) {
  const T = constructText(spec);
  const r = spec.rounds[s.i];
  const Column = COLUMNS[spec.mode];
  const kept = spec.mode === 'divide' && r.keep != null ? s.kept[r.keep] : null;
  // the set-square laid on the sand while he chooses: the hovered or focused choice, else the last one, else the first
  const laid = spec.mode === 'divide' && s.stage === 'square' ? (preview ?? still ?? SQUARES[0]) : null;
  return (
    <section
      className={`np-iq np-cx np-cx--${spec.mode}`}
      data-iq="construct"
      data-iq-mode={spec.mode}
      data-iq-stage={s.stage}
      data-iq-round={s.i}
      data-iq-steps={spec.mode === 'divide' ? s.steps.join(',') : undefined}
    >
      <p className="np-iq__lead">
        <MathText>{leadOf(spec, s, T)}</MathText>
      </p>
      <div className="np-cx__row">
        <div className="np-cx__sand">
          {spec.mode === 'divide' && <DivideSand round={r} s={s} kept={kept} onMark={act.join} preview={laid} />}
          {spec.mode === 'ratio' && <RatioSand round={r} s={s} />}
          {spec.mode === 'fourth' && <FourthSand round={r} s={s} onRead={act.read} preview={preview} />}
        </div>
        <div className="np-cx__col">
          <Strip spec={spec} s={s} T={T} />
          <Column spec={spec} s={s} T={T} act={act} laid={laid} />
          {s.stage === 'shown' && <RoundEnd spec={spec} s={s} T={T} act={act} />}
        </div>
      </div>
    </section>
  );
}

/** The keys of each stage: ← → the value in hand, Space the stage's one act, Tab the other line. */
const KEYS = {
  steps: { arrows: 'open', space: 'step' },
  reopen: { arrows: 'open', space: 'step' },
  guess: { arrows: 'knot' },
  marks: { arrows: 'count', tab: true },
  parallel: { space: 'pass' },
};

export function Construct({ spec, play, onDone }) {
  const [state, dispatch] = useReducer((s, a) => constructReducer(spec, s, a), spec, initConstruct);
  // the tool shown where a hovered or focused choice would lay it (cleared with every stage)
  const [hover, setHover] = useState({ at: null, v: null });
  // …and the last choice looked at, which stays laid when the pointer or the focus leaves (gate B 2: a still preview)
  const [last, setLast] = useState({ at: null, v: null });
  const at = `${state.i}:${state.stage}`;
  const preview = hover.at === at ? hover.v : null;
  const still = last.at === at ? last.v : null;
  expose({ kind: 'construct', ...state, preview });
  const send = (a, sound = 'pick') => {
    play(sound);
    dispatch(a);
  };
  const act = {
    open: (d) => send({ type: 'open', d }, 'lane'),
    step: () => send({ type: 'step' }, 'lane'),
    undo: () => send({ type: 'undo' }, 'ui'),
    toJoin: () => send({ type: 'toJoin' }),
    join: (k) => send(spec.mode === 'ratio' ? { type: 'join' } : { type: 'join', k }),
    square: (on) => send({ type: 'square', on }),
    predict: (v) => send({ type: 'predict', v }),
    knot: (d) => send({ type: 'knot', d }, 'lane'),
    plant: () => send({ type: 'plant' }),
    draw: () => send({ type: 'draw' }),
    focus: (line) => dispatch({ type: 'focus', line }),
    count: (d, line) => send({ type: 'count', d, line }, 'lane'),
    side: (side, line) => send({ type: 'side', side, line }),
    hyp: () => send({ type: 'hyp' }),
    joinTo: (to) => send({ type: 'joinTo', to }),
    pass: () => send({ type: 'pass' }, 'lane'),
    read: (seg) => send({ type: 'read', seg }),
    again: () => send({ type: 'again' }, 'ui'),
    retry: () => send({ type: 'retry' }, 'ui'),
    preview: (v) => {
      setHover({ at, v });
      if (v != null) setLast({ at, v });
    },
    next() {
      const after = constructReducer(spec, state, { type: 'next' });
      if (after.done) onDone(constructResult(after));
      else send({ type: 'next' }, 'ui');
    },
  };
  // the keys of the stage he is in
  useEffect(() => {
    const keys = KEYS[state.stage];
    if (!keys) return undefined;
    const onKey = (e) => {
      if (keys.arrows && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) {
        e.preventDefault();
        play('lane');
        dispatch({ type: keys.arrows, d: e.code === 'ArrowRight' ? 1 : -1 });
      } else if (keys.space && e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        play('lane');
        dispatch({ type: keys.space });
      } else if (keys.tab && e.code === 'Tab') {
        e.preventDefault();
        dispatch({ type: 'tab' });
      } else if (state.stage === 'guess' && e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        play('pick');
        dispatch({ type: spec.mode === 'ratio' ? 'plant' : 'draw' });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state.stage]); // eslint-disable-line react-hooks/exhaustive-deps
  // the world's answer is heard: a record met, or a fact that is not it
  useEffect(() => {
    if (state.stage === 'shown' && state.row) play(state.row.held ? 'key' : 'fail');
  }, [state.stage, state.row]); // eslint-disable-line react-hooks/exhaustive-deps
  return <ConstructView spec={spec} state={state} act={act} preview={preview} still={still} />;
}
