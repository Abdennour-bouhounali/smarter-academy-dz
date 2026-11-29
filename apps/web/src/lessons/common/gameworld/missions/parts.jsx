/**
 * The pieces every mission screen shares: a number box (whole, or decimal with one comma), a sentence that may hold
 * mathematics, a line of boxes with its fractions, the figure panel, a choice, and the « on your sheet » gate (plan §9:
 * the paper first).
 */
import { useEffect, useState } from 'react';
import { Check, PenLine } from 'lucide-react';
import GeoFigure from '../../components/GeoFigure';
import MathText from '../../components/MathText';
import { M } from '../kit/parts';
import { figureList, geoSpec, typed } from './shape';

/**
 * A sentence of a mission: drawn through MathText when it holds `$…$` (B10), else exactly as it always was — the
 * strings of the missions written before mathematics entered them are not touched.
 */
export const Tx = ({ s }) => (typeof s === 'string' && s.includes('$') ? <MathText>{s}</MathText> : (s ?? null));

export function Box({ value, onChange, label, name, w = 4, onEnter, dec = false }) {
  return (
    <input
      className="ms-in ms-target"
      inputMode={dec ? 'decimal' : 'numeric'}
      dir="ltr"
      style={{ width: `${w + 1.6}ch` }}
      value={value ?? ''}
      aria-label={label}
      data-ms-in={name}
      data-ms-dec={dec ? '' : undefined}
      onChange={(e) => onChange(typed(e.target.value, dec))}
      onKeyDown={(e) => e.key === 'Enter' && onEnter?.()}
    />
  );
}

/**
 * One line of a `work` step: words, formulas, boxes, and fractions over a REAL bar whose two terms are each a box or a
 * printed LaTeX string (B2). `box(part)` draws a box part (the runner gives its value and its keys).
 */
export function ShapeLine({ shape, rtl = false, box }) {
  const term = (x, k) => (typeof x === 'object' && x?.box ? box(x, k) : <M key={k}>{String(x ?? '')}</M>);
  return (
    <span className="ms-shape" dir={rtl ? 'rtl' : 'ltr'}>
      {shape.map((p, k) =>
        p.frac ? (
          <span key={k} className="ms-frac" data-ms-frac dir="ltr">
            <span className="ms-frac__n">{term(p.frac.n, 'n')}</span>
            <span className="ms-frac__d">{term(p.frac.d, 'd')}</span>
          </span>
        ) : p.box ? (
          box(p, k)
        ) : p.tex ? (
          <M key={k}>{p.tex}</M>
        ) : (
          <span key={k}>
            <Tx s={p.t} />
          </span>
        ),
      )}
    </span>
  );
}

/**
 * THE FIGURE PANEL (B3): what the world draws of the situation and of what he typed, at the top of the middle column —
 * at most 360 × 240, the first thing to shrink (never under 180 px high). A list draws its first spec as the drawing and
 * the others as insets beside it. `schematic` prints « الشكل تخطيطيّ ». Light, in the world's palette.
 */
export function FigurePanel({ figure, from, built }) {
  const [main, ...insets] = figureList(figure);
  if (!main) return null;
  return (
    <div className="ms-figure" data-ms-figure={main.id ?? from} data-ms-built={built}>
      <div className="ms-figure__draw">
        <GeoFigure {...geoSpec(main)} maxWidth={360} />
        {insets.map((f, k) => (
          <div key={k} className="ms-figure__inset" data-ms-inset={k}>
            <GeoFigure {...geoSpec(f)} maxWidth={140} />
          </div>
        ))}
      </div>
      {main.schematic && (
        <p className="ms-figure__note" data-ms-schematic>
          الشكل تخطيطيّ
        </p>
      )}
    </div>
  );
}

/** A choice of a row (B4): words (with mathematics), a formula, or a drawing in a 180 × 120 panel. */
export function Choice({ c, disabled, onPick }) {
  return (
    <button
      type="button"
      className={c.figure ? 'ms-btn ms-btn--ghost ms-btn--fig' : 'ms-btn ms-btn--ghost'}
      data-ms-name={c.id}
      data-ms-choice-fig={c.figure ? '' : undefined}
      disabled={disabled}
      onClick={onPick}
    >
      {c.figure && (
        <span className="ms-choice-fig">
          <GeoFigure {...geoSpec(c.figure)} maxWidth={180} inline />
        </span>
      )}
      {c.tex && <M>{c.tex}</M>}
      {c.text && <Tx s={c.text} />}
    </button>
  );
}

/** ✍️ what to write on the REAL sheet; its boxes open only after « كتبتُ على ورقتي » (a few seconds must pass). */
export function Sheet({ id, text, written, onWritten, children }) {
  const [wait, setWait] = useState(3);
  useEffect(() => {
    setWait(3);
    const t = setInterval(() => setWait((w) => Math.max(0, w - 1)), 1000);
    return () => clearInterval(t);
  }, [id]);
  if (written) return children;
  return (
    <div className="ms-sheet" data-ms-sheet={id}>
      <p>
        <PenLine size={22} aria-hidden="true" />
        <b>على ورقتك:</b> <Tx s={text} />
      </p>
      <button type="button" className="ms-btn ms-target" data-ms-written disabled={wait > 0} onClick={onWritten}>
        <Check size={18} aria-hidden="true" />
        {wait > 0 ? `كتبتُ على ورقتي (${wait})` : 'كتبتُ على ورقتي'}
      </button>
    </div>
  );
}

/** « أربط »: the question and the lines of his copy; a line he taps is tied to the question (the chips are laid from the right). */
export function Connect({ goal, items, picked, onPick }) {
  const n = items.length;
  return (
    <div className="ms-connect" data-ms-connect={goal.id}>
      <p className="ms-connect__goal">
        {goal.label} <Tx s={goal.text} />
      </p>
      <svg viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true">
        {items.map((it, i) =>
          picked.includes(it.id) ? <line key={it.id} x1={100 - ((i + 0.5) * 100) / n} y1="26" x2="50" y2="0" /> : null,
        )}
      </svg>
      <div className="ms-connect__items">
        {items.map((it) => (
          <button
            key={it.id}
            type="button"
            className={`ms-chip ms-target ${picked.includes(it.id) ? 'is-on' : ''}`}
            data-ms-need={it.id}
            aria-pressed={picked.includes(it.id)}
            onClick={() => onPick(it.id)}
          >
            <Tx s={it.text} />
          </button>
        ))}
      </div>
    </div>
  );
}
