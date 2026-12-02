/**
 * LOOKING BACK AND AROUND, AT ANY MOMENT (owner, 2026-11-29; the rules are `review.js`): the chips of the steps already
 * passed (beside « الخطوة n من N »), the card of one of them READ-ONLY — its question, what he wrote, what was said — and
 * the legend « النقاط » of the mission's named points (a letter pulses in the world when he points at it). Nothing here
 * changes his answer: the current step stays as he left it, its half-typed boxes and their focus included.
 */
import { ArrowLeft, MapPin } from 'lucide-react';
import { M } from '../kit/parts';
import { Tx } from './parts';
import { stepLines, stepQuestion } from './review';

/** The chips of the passed stages; the one open is pressed. The current stage's own chip opens its earlier part. */
export function StepChips({ stages, current, peek, onPeek }) {
  if (!stages.length) return null;
  return (
    <span className="ms-chips" data-ms-steps={stages.join(',')}>
      {stages.map((k) => (
        <button
          key={k}
          type="button"
          className={`ms-chips__one ${k === current ? 'is-now' : ''} ${peek === k ? 'is-on' : ''}`}
          data-ms-peek={k}
          aria-pressed={peek === k}
          aria-label={`راجع الخطوة ${k}`}
          title={`راجع الخطوة ${k}`}
          onMouseDown={(e) => e.preventDefault()} // the box he is typing in keeps the focus
          onClick={() => onPeek(peek === k ? null : k)}
        >
          {k}
        </button>
      ))}
    </span>
  );
}

const Line = ({ l }) => (
  <li className={`is-${l.tone ?? 'key'}`} dir={l.tex ? 'ltr' : 'rtl'}>
    {l.tex ? <M>{l.tex}</M> : <Tx s={l.text} />}
  </li>
);

/** What one passed step holds, read-only. */
function PastStep({ step, sit, ctx, lines, data, goals, plan, said }) {
  let wrote;
  if (step.kind === 'data')
    wrote = sit.data.filter((d) => data.includes(d.id)).map((d) => ({ id: d.id, text: d.text, tone: 'calm' }));
  else if (step.kind === 'goal')
    wrote = sit.goals
      .filter((g) => goals.includes(g.id))
      .map((g) => ({ id: g.id, text: `${g.label} ${g.text}`, tone: 'calm' }));
  else if (step.kind === 'plan')
    wrote = plan.map((id, k) => ({ id, text: `${k + 1}. ${sit.plan.find((x) => x.id === id).text}`, tone: 'calm' }));
  else wrote = stepLines(step, lines);
  return (
    <section className="ms-past__step" data-ms-past-step={step.id}>
      <p className="ms-past__ask">
        <Tx s={stepQuestion(step, ctx)} />
      </p>
      {wrote.length > 0 && (
        <ul className={`ms-past__lines ${step.kind === 'data' ? 'is-many' : ''}`}>
          {wrote.map((l) => (
            <Line key={l.id} l={l} />
          ))}
        </ul>
      )}
      {said && (
        <p className="ms-past__said" data-ms-past-said>
          <Tx s={said} />
        </p>
      )}
    </section>
  );
}

/** The card of a passed stage, over the middle of the paper; « عُد » gives the current step back as he left it. */
export function PastCard({ stage, current, steps, onBack, ...rest }) {
  return (
    <div className="ms-past" data-ms-past={stage} role="region" aria-label={`الخطوة ${stage} كما كتبتَها`}>
      <header className="ms-past__head">
        <b>الخطوة {stage} — كما كتبتَها</b>
        <button
          type="button"
          className="ms-btn ms-btn--go"
          data-ms-peek-back
          onMouseDown={(e) => e.preventDefault()}
          onClick={onBack}
        >
          {current ? `عُد إلى الخطوة ${current}` : 'عُد'}
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
      </header>
      {steps.map((s) => (
        <PastStep key={s.id} step={s} said={rest.past[s.id]} {...rest} />
      ))}
    </div>
  );
}

/** « النقاط »: each named point he has met, one line; pointing at a letter shows it in the world. */
export function PointLegend({ points, lit, onSpot }) {
  return (
    <ul className="ms-legend" data-ms-legend={points.map((p) => p.id).join(',')}>
      {points.map((p) => (
        <li key={p.id}>
          <button
            type="button"
            className={`ms-legend__pt ${lit === p.id ? 'is-lit' : ''}`}
            data-ms-point={p.id}
            onMouseDown={(e) => e.preventDefault()}
            onMouseEnter={() => lit !== p.id && onSpot(p.id)}
            onClick={() => onSpot(p.id)}
          >
            <b dir="ltr">
              <M>{p.id}</M>
            </b>
            <span>
              <Tx s={p.text} />
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** The button that opens the legend, at the head of the paper. */
export function LegendToggle({ open, onToggle }) {
  return (
    <button
      type="button"
      className={`ms-tool ms-legend-open ${open ? 'is-on' : ''}`}
      data-ms-legend-open={open ? 'open' : 'folded'}
      aria-pressed={open}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onToggle}
    >
      <MapPin size={18} aria-hidden="true" /> النقاط
    </button>
  );
}
