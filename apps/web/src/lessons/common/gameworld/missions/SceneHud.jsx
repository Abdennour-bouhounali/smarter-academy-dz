/**
 * A BUILT MISSION'S SCENE on screen (design UNIT9_L4 §2.3, §5.0 K1′): while the paper is folded and Zero walks in the
 * set, the runner shows only this — the instruction (big, foldable: the kit's `Instruction`), the step and the clock, the
 * folded « ورقتي » tab on the left with what HE measured, the hour and the sun's place on its arc, the tape's reading
 * with « اترك », the rays, and what the world has just answered on the RIGHT edge (world.css « WHERE THE MESSAGES
 * STAND »). The kit's « E » prompt stands at the bottom centre (`LessonWorld`). Everything is read from the set's state
 * (`set`, published by the world); it computes nothing. Light: the palette of a sheet (`mission.css › .ms-scene`).
 * `tour === 'paper'` (`tour.js`, the first visit only): « إلى الورقة » carries the gold ring and its bubble.
 */
import { useLayoutEffect, useRef, useState } from 'react';
import { Clock, Coins, FileText, Move3d, NotebookPen, PenLine, RotateCcw, Sun, X } from 'lucide-react';
import { Instruction } from '../kit/Instruction';
import { Tx } from './parts';
import { TOUR_SAYS } from './tour';

const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** The sun on its arc of the day, from the east (10:00) to the west (17:00): where it stands now, drawn. */
function SunArc({ t, hour }) {
  const a = Math.PI * (0.18 + 0.64 * t);
  const x = 60 - Math.cos(a) * 46;
  const y = 52 - Math.sin(a) * 40;
  return (
    <span className="ms-scene__sun" data-ms-hour={hour ?? 'moving'}>
      <svg viewBox="0 0 120 60" width="96" height="48" aria-hidden="true">
        <path
          d="M10 54 A50 44 0 0 1 110 54"
          fill="none"
          stroke="rgb(var(--w-soft) / 0.6)"
          strokeWidth="2.5"
          strokeDasharray="4 5"
        />
        <line x1="4" y1="55" x2="116" y2="55" stroke="rgb(var(--w-soft))" strokeWidth="2.5" />
        <circle cx={x} cy={y} r="8" fill="#fbbf24" stroke="#d97706" strokeWidth="2" />
      </svg>
      <b dir="ltr">
        <Sun size={18} aria-hidden="true" /> {hour ? `${hour}:00` : '…'}
      </b>
    </span>
  );
}

export default function SceneHud({
  set,
  ask,
  stage,
  stages,
  left,
  coins,
  measured,
  paper = null,
  session = '',
  onClose,
  onPutDown,
  onRays,
  onPaper = null,
  tour = null,
}) {
  const [book, setBook] = useState(false);
  const [sheet, setSheet] = useState(false);
  if (!set) return null;
  return (
    <div className="ms-scene" data-ms-scene="on" data-ms-tied={set.tape ? 'no' : 'yes'}>
      <header className="ms-scene__head" data-scene-avoid="head">
        <b className="ms-count" data-ms-progress={`${stage}/${stages}`}>
          الخطوة {stage} من {stages}
        </b>
        <span className={`ms-clock ${left === 0 ? 'is-over' : ''}`} dir="ltr" data-ms-clock={left}>
          <Clock size={20} aria-hidden="true" />
          {clock(left)}
        </span>
        <span className="ms-coins" data-ms-coins={coins}>
          <Coins size={20} aria-hidden="true" />
          {coins}
        </span>
        {onPaper && (
          <span className="ms-beacon-at">
            <button
              type="button"
              className={`ms-btn ms-btn--go ${tour === 'paper' ? 'ms-beacon' : ''}`}
              data-ms-to-paper
              data-ms-beacon={tour === 'paper' ? 'on' : undefined}
              onClick={onPaper}
            >
              <PenLine size={18} aria-hidden="true" /> إلى الورقة
            </button>
            {tour === 'paper' && <TourBubble text={TOUR_SAYS.paper} at="paper" />}
          </span>
        )}
        <button type="button" className="ms-x" aria-label="خروج" data-ms-close onClick={onClose}>
          <X size={20} aria-hidden="true" />
        </button>
      </header>
      <div className="ms-scene__ask" data-ms-ask data-scene-avoid="ask">
        <Instruction key={ask} text={ask} />
      </div>
      {set.sun !== false && <SunArc t={set.sunT ?? 0} hour={set.hour} />}
      <aside
        className={`ms-scene__book ${book ? 'is-open' : ''}`}
        data-ms-book-tab={book ? 'open' : 'folded'}
        data-scene-avoid="book"
      >
        <button type="button" className="ms-scene__tab" data-ms-book-open onClick={() => setBook((b) => !b)}>
          <NotebookPen size={20} aria-hidden="true" /> ورقتي: المعطيات ({measured.length})
        </button>
        {book && (
          <ul>
            {measured.length === 0 && <li className="is-empty">لم تقس شيئًا بعد.</li>}
            {measured.map((d) => (
              <li key={d.id} data-ms-datum={d.id}>
                <Tx s={d.text} />
              </li>
            ))}
          </ul>
        )}
        {!book && (
          <span className="ms-scene__hooks" hidden>
            {measured.map((d) => (
              <i key={d.id} data-ms-datum={d.id} />
            ))}
          </span>
        )}
      </aside>
      {/* THE STATEMENT, whole, readable at any moment in the scene (owner, 2026-11-29) */}
      {paper && sheet && (
        <aside className="ms-scene__paper" data-ms-scene-paper data-scene-avoid="paper">
          <h3>{session}</h3>
          <p>
            {paper.map((p, i) => (
              <span key={i}>
                <Tx s={p.t} />
                {p.br && <br />}
              </span>
            ))}
          </p>
        </aside>
      )}
      <div className="ms-scene__tools" data-scene-avoid="tools">
        {paper && (
          <button
            type="button"
            className={`ms-btn ${sheet ? 'is-on' : ''}`}
            data-ms-scene-paper-open={sheet ? 'open' : 'folded'}
            aria-pressed={sheet}
            onClick={() => setSheet((x) => !x)}
          >
            <FileText size={18} aria-hidden="true" /> التمرين
          </button>
        )}
        {set.tape && (
          <span className="ms-scene__read" data-ms-tape={set.tape.id} data-ms-tape-read={set.tape.read}>
            الشريط يقرأ{' '}
            <b dir="ltr">
              {set.tape.read} {set.tape.unit ?? 'm'}
            </b>
          </span>
        )}
        {set.hold && (
          <button type="button" className="ms-btn" data-ms-put-down onClick={onPutDown}>
            {set.holdSay ??
              (set.hold === 'tape' ? 'اترك الشريط' : set.hold === 'string' ? 'اترك الخيط' : 'اترك المثلّث')}
          </button>
        )}
        {set.rays !== undefined && (
          <button
            type="button"
            className={`ms-btn ${set.rays ? 'is-on' : ''}`}
            data-ms-rays={set.rays ? 'on' : 'off'}
            aria-pressed={Boolean(set.rays)}
            onClick={onRays}
          >
            <Sun size={18} aria-hidden="true" /> الأشعّة
          </button>
        )}
      </div>
      {set.fact && !sheet && (
        <p
          key={set.fact.id}
          className={`ms-scene__fact is-${set.fact.tone}`}
          data-ms-fact
          data-ms-world-fact
          data-scene-avoid="fact"
        >
          <Tx s={set.fact.text} />
        </p>
      )}
      <span hidden data-ms-ghost={set.ghost ?? 'none'} data-ms-string={set.string} data-ms-table={set.table} />
    </div>
  );
}

/**
 * THE WAY INTO THE YARD (`tour.js`): the bubble under the button the ring stands on — « إلى الساحة » over the paper,
 * « إلى الورقة » in the yard. It says what the yard is for, never an answer; it takes no click (`pointer-events: none`)
 * and stands under the header's left end, away from the robot, the statement and the answer box. `leaving`: it fades.
 */
export function TourBubble({ text, at, leaving = false }) {
  return (
    <span
      className={`ms-tour ${leaving ? 'is-leaving' : ''}`}
      data-ms-tour-bubble={at}
      data-scene-avoid="bubble"
      role="status"
    >
      {text}
    </span>
  );
}

/**
 * THE VIEW WITH THE MOUSE (owner, 2026-11-29): the first time, a hint « اسحب بالفأرة لتدور حول المشهد »; once he has turned
 * the view, « المشهد من البداية » gives the camera back to the mission's shot. In the scene and over the paper alike
 * (`paper`: placed in the middle column, above the live scene). Over the paper it NEVER COVERS A CARD (gate B, second
 * reading: it lay on the model card): it stands under the header, then under every box of the page it would meet
 * (`data-scene-avoid`: the model card, the classmate's copy, the answer box…), and hides when no room is left.
 */
function placeOrbitHint(el) {
  const root = el?.offsetParent;
  if (!root) return;
  const R = root.getBoundingClientRect();
  const me = el.getBoundingClientRect();
  const head = root.querySelector('[data-scene-avoid="head"]')?.getBoundingClientRect();
  const boxes = [...root.querySelectorAll('[data-scene-avoid]')]
    .filter((b) => b !== el && !el.contains(b) && b.dataset.sceneAvoid !== 'head')
    .map((b) => b.getBoundingClientRect())
    .filter((b) => b.width && b.height && b.left < me.right && me.left < b.right);
  const first = (head ? head.bottom : R.top + 134) + 8;
  let top = first;
  for (let moved = true, k = 0; moved && k < 20; k += 1) {
    moved = false;
    for (const b of boxes)
      if (b.top < top + me.height && top < b.bottom) {
        top = b.bottom + 8;
        moved = true;
      }
  }
  // no room left: hidden where it first stood (never pushed below the window)
  const none = top + me.height > Math.min(R.bottom, window.innerHeight) - 8;
  el.style.top = `${(none ? first : top) - R.top}px`;
  el.style.visibility = none ? 'hidden' : '';
}

export function OrbitHint({ set, onReset, paper = false }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (!paper || !ref.current) return undefined;
    const el = ref.current;
    placeOrbitHint(el);
    // the cards above it are laid out once their formulas are drawn: placed again a moment later and on a resize
    const t = setTimeout(() => placeOrbitHint(el), 120);
    const again = () => placeOrbitHint(el);
    window.addEventListener('resize', again);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', again);
    };
  });
  if (!set) return null;
  const o = set.orbit ?? {};
  return (
    <div
      ref={ref}
      className={`ms-orbit ${paper ? 'ms-orbit--paper' : ''}`}
      data-ms-orbit={o.on ? 'on' : 'off'}
      data-scene-avoid="orbit"
    >
      {!o.turned && (
        <span className="ms-orbit__hint" data-ms-orbit-hint>
          <Move3d size={18} aria-hidden="true" /> اسحب بالفأرة لتدور حول المشهد
        </span>
      )}
      {o.on && (
        <button type="button" className="ms-btn" data-ms-orbit-reset onClick={onReset}>
          <RotateCcw size={18} aria-hidden="true" /> المشهد من البداية
        </button>
      )}
    </div>
  );
}
