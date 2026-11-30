/**
 * AN INTEGRATION MISSION PLAYED FROM DATA (`docs/reports/INTEGRATION_LESSON_PLAN.md` §6, §8, §9) — THE engine of every
 * mission: the situation is a file of the lesson (its exam text, its scene, its steps, the guidance of
 * each wrong answer); this file names no lesson and no scene.
 *
 * The contract of every mission (INTEGRATION_LESSON_PLAN.md §8, §9): the paper first, the world checks. A mission card, the message
 * that the clock starts (5 s, nothing closes it), READ THE WHOLE TEXT, then the steps:
 *   { kind: 'data' }   he taps in the text every datum and every condition carried by words (`paper[].mark`); each
 *                      becomes a line of « المعطيات » (the robot does the first one)
 *   { kind: 'goal' }   he taps the question(s) (`paper[].goal`)
 *   { kind: 'tries' }  FREE TRIES: he types a number, the world carries it out (`try(n, ctx) → { ok, scene, lines,
 *                      fact, owe }`); a condition the world has just shown (`owe`, a datum marked `late`) is added to
 *                      « المعطيات » on his sheet; `ready(ctx)` opens the way on
 *   { kind: 'connect' } « أربط »: he ties to a question (`goal`) the data it needs (`must`); one left out is answered
 *                      by what cannot be done without it (`without`); `ans(ctx)` adds the answer of the question before
 *   { kind: 'plan' }   the question hides steps: he orders them (`items`, `order`); a step taken too early is answered
 *                      by what it needs (`item.needs`)
 *   { kind: 'review' } A CLASSMATE'S COPY: its lines (`lines`), one of them wrong (`wrong`); he taps the faulty one —
 *                      a sound line he suspects is answered by why it holds (`line.holds`), the faulty one by its fact
 *                      (`why`) while the world carries out what that copy wrote (`scene`); then he corrects it (`fix`)
 *   { kind: 'work' }   one operation: what to write on the sheet (`sheet`), then its boxes (`shape`), then `check`:
 *                      `check(values, ctx) → { ok, fact, line, scene }`. The WORLD carries out `scene` whatever he
 *                      typed (a misreading is built, never « wrong »); `fact` may be a function of what the world
 *                      built. A wrong answer ALWAYS gets a guidance (`fact`), never the next question.
 * then the model copy and the marker's list. `stage` groups steps under one number of « الخطوة n من N ».
 *
 * Opt-in by data (unit 9's integration lesson « أدمج تعلّماتي »; a mission without these fields plays exactly as before):
 *   a decimal box `{ box, dec: true }` (its value reaches `check` as the exact string « 2,5 ») and a fraction
 *   `{ frac: { n, d } }` over a real bar (`shape.js`); THE FIGURE PANEL — `sit.figure`, `step.figure` (drawn when the
 *   step opens; a `review` step's once its fault is found) and the `figure` a `check` or a `try` returns, drawn whatever
 *   he typed (`parts.jsx › FigurePanel`); choices `{ id, text?, tex?, figure? }`; every sentence holding `$…$` drawn by
 *   MathText (`parts.jsx › Tx`); `bem: false` for the finale's sentence. The world is called only for a `scene`
 *   (`shape.js › playScene`): a figure alone never reaches the 3D.
 * A BUILT mission (`sit.set`, unit 9 — the owner's rules of 2026-11-29: « every exercise is BUILT », « the student sees
 * the exercise exactly like the exam … and support that with the world », « the world never blocks the student or guides
 * him … he could absolutely not use the world »): the PAPER is the exam (every step above, in order, never waiting for
 * the world); the WORLD is a free sandbox of the same situation beside it — the live 3D scene in the middle of the screen,
 * turned with the mouse at any moment (the set's orbit), opened whole with « إلى الساحة » (`world.scene({ scene: true,
 * act: 'free' })`: Zero walks; back with « إلى الورقة » or E at Amina's table). A check's `scene` is SHOWN by the world
 * without holding the paper (`world.run`, not awaited); the verdict is the check's. `skip(ctx)` passes a step over; a
 * `check` may return `back: stepId` after its fact. The half-way save keeps the set's state (`world.restoreSet`).
 * THE WAY INTO THE YARD, once (`tour.js`, owner 2026-11-29): a mission with a world opens with a ring and a bubble on
 * « إلى الساحة », then on « إلى الورقة » once the yard is open, then never again (`tour: 'done'` in the half-way save).
 * It blocks nothing: an answer on the paper, or a few seconds of typing, and the ring fades for good.
 * LOOKING BACK AND AROUND at any moment (`review.js`, `Look.jsx`, owner 2026-11-29): the chips beside « الخطوة n من N »
 * open a passed step READ-ONLY (its question, what he wrote, what was said: `past`) over the middle of the paper, and
 * « عُد » gives the current step back as he left it (its boxes, and the focus of the one he was typing in); a mission
 * with named points (`sit.points`: { id, text, from? }) has the legend « النقاط » at the head of the paper — pointing at
 * a letter calls `world.spot(id)` (the set pulses it and turns the view to it).
 * A mission left half-way is KEPT: `world.keep(snapshot)` at each step forward, `resume` given back next time.
 * Each right answer is celebrated, the end of the mission more; what must be tapped carries « اضغط هنا ».
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Clock, Coins, PenLine, Play, Star, Trophy, X } from 'lucide-react';
import { M } from '../kit/parts';
import Ink from './Ink';
import { Box, Choice, Connect, FigurePanel, Sheet, ShapeLine, Tx } from './parts';
import { finaleLine, playScene, shapeFull, shapeValues, whole } from './shape';
import SceneHud, { OrbitHint, TourBubble } from './SceneHud';
import { LegendToggle, PastCard, PointLegend, StepChips } from './Look';
import { passedStages, passedSteps, pointsMet, stepLetters } from './review';
import { TOUR_FADE_MS, TOUR_SAYS, TOUR_TYPING_MS, tourKept, tourNext, tourStart } from './tour';
import './mission.css';

const BRAVO = ['أحسنت!', 'ممتاز!', 'رائع!', 'صحيح!', 'هكذا!'];
const WARN = 5;
const READ = 10;
const num = whole;
const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const val = (x, ctx) => (typeof x === 'function' ? x(ctx) : x);

/** The exam paper: its text whole; what he taps in it — its data and conditions, then its question. */
function Paper({ sit, mode, data, goals, next, late, onMark, onGoal, legend = null }) {
  return (
    <aside className="ms-paper" data-ms-paper data-scene-avoid="paper">
      <h3>
        {sit.session}
        {legend}
      </h3>
      <p>
        {sit.paper.map((p, i) => {
          let el;
          if (p.mark && mode === 'data' && !data.includes(p.mark) && !late.includes(p.mark))
            el = (
              <button
                key={i}
                type="button"
                className={`ms-num is-ask ${p.mark === next ? 'ms-target' : ''}`}
                data-ms-tap={p.mark}
                onClick={() => onMark(p.mark)}
              >
                <Tx s={p.t} />
              </button>
            );
          else if (p.goal && mode === 'goal' && !goals.includes(p.goal))
            el = (
              <button
                key={i}
                type="button"
                className="ms-num is-goal ms-target"
                data-ms-goal={p.goal}
                onClick={() => onGoal(p.goal)}
              >
                <Tx s={p.t} />
              </button>
            );
          else if (p.mark || p.goal) {
            const on = p.mark ? data.includes(p.mark) : goals.includes(p.goal);
            el = (
              <mark key={i} className={`ms-phrase ${on ? (p.mark ? 'is-on' : 'is-goal') : ''}`}>
                <Tx s={p.t} />
              </mark>
            );
          } else
            el = (
              <span key={i}>
                <Tx s={p.t} />
              </span>
            );
          return p.br ? [el, <br key={`b${i}`} />] : el;
        })}
      </p>
    </aside>
  );
}

/**
 * « ورقتي »: the typed twin of his sheet. The section he is working on is open; the others fold to their title. A solution
 * longer than the sheet shows its LAST lines (measured: `skip` grows while the sheet overflows); the lines before stay one
 * tap away (« الأسطر السابقة ») — reduced, never deleted, never cut by the sheet's edge (mission 4's 22 lines ran 150 px
 * under the window, 2026-11-29).
 */
function Copy({ sit, data, goals, plan, lines, open, onOpen, measured = [] }) {
  const book = useRef(null);
  const [skip, setSkip] = useState(0);
  const [early, setEarly] = useState(false);
  useLayoutEffect(() => {
    const el = book.current;
    if (!el || open !== 'work' || early) return;
    if (el.scrollHeight > el.clientHeight + 1 && skip < lines.length - 1) setSkip((k) => k + 1);
  });
  const shown = early ? lines.slice(0, skip) : lines.slice(skip);
  const head = (id, title, n) => (
    <h4>
      <button
        type="button"
        className="ms-fold ms-fold--title"
        data-ms-open={id}
        aria-expanded={open === id}
        onClick={() => onOpen(id)}
      >
        {title}
        {n > 0 && open !== id ? ` (${n})` : ''}
      </button>
    </h4>
  );
  return (
    <aside className="ms-book" data-ms-book={lines.length} ref={book} data-scene-avoid="book">
      <h3>
        <PenLine size={18} aria-hidden="true" /> ورقتي
      </h3>
      {head('data', 'المعطيات', data.length + measured.length)}
      {open === 'data' && (
        <ul data-ms-data={[...data, ...measured.map((d) => d.id)].join(',')}>
          {sit.data
            .filter((d) => data.includes(d.id))
            .map((d) => (
              <li key={d.id}>
                <Tx s={d.text} />
              </li>
            ))}
          {measured.map((d) => (
            <li key={d.id} data-ms-datum={d.id}>
              <Tx s={d.text} />
            </li>
          ))}
        </ul>
      )}
      {head('goal', 'المطلوب', goals.length + plan.length)}
      {open === 'goal' && (
        <ul data-ms-goals={goals.join(',')} data-ms-plan={plan.join(',')}>
          {sit.goals
            .filter((g) => goals.includes(g.id))
            .map((g) => (
              <li key={g.id}>
                {g.label} <Tx s={g.text} />
              </li>
            ))}
          {plan.map((id, i) => (
            <li key={id} className="is-key">
              {i + 1}. <Tx s={sit.plan.find((x) => x.id === id).text} />
            </li>
          ))}
        </ul>
      )}
      {head('work', 'الحلّ', lines.length)}
      {open === 'work' && skip > 0 && (
        <button
          type="button"
          className="ms-fold"
          data-ms-earlier={early ? 'open' : skip}
          onClick={() => setEarly((e) => !e)}
        >
          {early ? 'الأسطر الأخيرة ↓' : `الأسطر السابقة (${skip}) ↑`}
        </button>
      )}
      {open === 'work' && (
        <ol>
          {shown.map((l) => (
            <li key={l.id} className={`is-${l.tone ?? 'key'}`} data-ms-line={l.id} dir={l.tex ? 'ltr' : 'rtl'}>
              {l.tex ? <M>{l.tex}</M> : <Tx s={l.text} />}
            </li>
          ))}
        </ol>
      )}
    </aside>
  );
}

export default function MissionRunner({ situation: sit, world, onClose, resume = null, set = null }) {
  const steps = sit.steps;
  const STAGES = Math.max(...steps.map((s) => s.stage)) + 1; // the last one is the model copy
  const [phase, setPhase] = useState('card'); // 'card' | 'play' | 'model' | 'marker'
  const [warn, setWarn] = useState(null);
  const [left, setLeft] = useState(sit.minutes * 60);
  const [read, setRead] = useState(false);
  const [reading, setReading] = useState(READ);
  const [i, setI] = useState(0);
  const [data, setData] = useState([]);
  const [goals, setGoals] = useState([]);
  const [plan, setPlan] = useState([]);
  const [vals, setVals] = useState({});
  const [fails, setFails] = useState({});
  const [lines, setLines] = useState([]);
  const [written, setWritten] = useState({});
  const [v, setV] = useState({});
  const [fact, setFact] = useState(null);
  const [busy, setBusy] = useState(false);
  const [coins, setCoins] = useState(0);
  const [slips, setSlips] = useState(0);
  const [win, setWin] = useState(null);
  const [finale, setFinale] = useState(false);
  const [ticks, setTicks] = useState([]);
  const [pen, setPen] = useState(false);
  const [idle, setIdle] = useState(false);
  const [open, setOpen] = useState('data');
  const [found, setFound] = useState(null);
  const [picked, setPicked] = useState([]); // « أربط »: the data tied to the question
  const [owed, setOwed] = useState(null);
  const [past, setPast] = useState({}); // what was said at each passed step (its card, read-only)
  const [peek, setPeek] = useState(null); // the passed stage open read-only, or null
  const [legend, setLegend] = useState(false);
  const [lit, setLit] = useState(null);
  const lastBox = useRef(null); // the box he typed in last: it takes the focus back when the card closes // a condition the world has just shown: to add to « المعطيات » // the faulty line he found in a classmate's copy (a `review` step)
  // THE FIGURE (B3): what the world draws of the situation — the mission's, a step's, or what his answer built
  const [fig, setFig] = useState(() =>
    sit.figure ? { spec: val(sit.figure, { vals: {}, fails: 0, data: [], plan: [] }), from: 'mission' } : null,
  );
  const [built, setBuilt] = useState(0); // how many figures his answers built (`data-ms-built`)
  // the way into the yard, shown once per mission (`tour.js`): 'scene' → 'paper' → 'done' (or 'fade' → 'done')
  const [tour, setTour] = useState(() => tourStart(sit, resume));
  const acts = useRef(0);
  /** He did something on the paper (`own: false` — the robot's first gesture, which is not his). */
  const act = (own = true) => {
    acts.current += 1;
    setIdle(false);
    if (own && phase === 'play' && read) setTour((t) => tourNext(t, 'answer'));
  };
  const step = phase === 'play' ? steps[i] : null;
  const late = sit.data.filter((d) => d.late).map((d) => d.id);
  const first = sit.data.filter((d) => !d.late);
  // what HE measured in a built mission's set (the set's state): his lines of « المعطيات »
  const measured = set?.data ?? [];
  const ctx = {
    vals,
    fails: fails[step?.id] ?? 0,
    data: [...data, ...measured.map((d) => d.id)],
    plan,
    measured: Object.fromEntries(measured.map((d) => [d.id, d.length])),
    set,
  };
  const playing = phase === 'play' && read;
  // THE SCENE (a built mission): open on a `scene` step, or when a paper step sent him back to measure (`away`)
  const [away, setAway] = useState(false);

  const sceneOn = Boolean(sit.set) && playing && away;
  const sceneAct = sceneOn ? 'free' : null;
  const sceneReady = sceneOn;
  // the letters this step names come first in the scene, at full opacity (gate B, second reading, N1)
  const named = step ? stepLetters(sit, step, ctx).join(',') : '';
  useEffect(() => {
    world.focus?.(named ? named.split(',') : []);
    return () => world.focus?.([]);
  }, [named, world]);
  // the yard opened moves the ring to « إلى الورقة »; back on the paper, the guidance is over
  useEffect(() => {
    setTour((t) => tourNext(t, sceneOn ? 'open' : 'close'));
  }, [sceneOn]);
  // a few seconds of typing while the ring still waits on « إلى الساحة »: it leaves by itself
  const typing = Object.values(v).some((x) => x != null && String(x).trim() !== '');
  useEffect(() => {
    if (tour !== 'scene' || !typing) return undefined;
    const t = setTimeout(() => setTour((x) => tourNext(x, 'typed')), TOUR_TYPING_MS);
    return () => clearTimeout(t);
  }, [tour, typing]);
  useEffect(() => {
    if (tour !== 'fade') return undefined;
    const t = setTimeout(() => setTour((x) => tourNext(x, 'faded')), TOUR_FADE_MS);
    return () => clearTimeout(t);
  }, [tour]);
  const shape = step?.kind === 'work' ? (val(step.shape, ctx) ?? []) : null;
  const full = shape ? shapeFull(shape, v) : false;
  /** A figure to draw (`undefined`: nothing changes, `null`: the panel is cleared); `made` = his answer built it. */
  const draw = (spec, from, made = false) => {
    if (spec === undefined) return;
    setFig(spec == null ? null : { spec, from });
    if (made) setBuilt((b) => b + 1);
  };

  useEffect(() => {
    if (!win) return undefined;
    const t = setTimeout(() => setWin(null), 1500);
    return () => clearTimeout(t);
  }, [win]);
  useEffect(() => {
    if (warn == null) return undefined;
    if (warn <= 0) {
      setWarn(null);
      setPhase('play');
      return undefined;
    }
    const t = setTimeout(() => setWarn((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [warn]);
  useEffect(() => {
    if (phase !== 'play') return undefined;
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [phase]);
  useEffect(() => {
    if (phase !== 'play' || read || reading <= 0) return undefined;
    const t = setTimeout(() => setReading((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, read, reading]);
  useEffect(() => {
    if (!playing) return undefined;
    const seen = acts.current;
    const t = setTimeout(() => acts.current === seen && setIdle(true), 8000);
    return () => clearTimeout(t);
  }, [playing, i, data.length, goals.length, plan.length, written, fact]);
  // the robot does the FIRST gesture itself: it underlines the first datum and writes it in « المعطيات »
  useEffect(() => {
    if (!playing || step?.kind !== 'data' || data.length) return undefined;
    const t = setTimeout(() => mark(first[0].id, true), 1600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, step?.kind]);
  // what the world shows of the data he has named (a quay that counts a stock only once he said what its number counts)
  useEffect(() => {
    const shown = sit.quay?.(data);
    if (shown) world.stock?.(...shown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.length]);
  // « ورقتي » opens on the section he is working on
  // a step that brings its own figure draws it when it opens (a classmate's copy draws its figure only once its fault is found)
  useEffect(() => {
    if (step && step.kind !== 'review') draw(val(step.figure, ctx), step.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);
  useEffect(() => {
    if (step)
      setOpen(
        step.kind === 'data' || step.kind === 'connect'
          ? 'data'
          : ['work', 'review', 'tries'].includes(step.kind)
            ? 'work'
            : 'goal',
      );
  }, [step]);

  // the scene opens and closes with the step; the table lights when the scene's step is ready
  useEffect(() => {
    if (sit.set) world.scene?.({ scene: sceneOn, act: sceneAct, ready: sceneReady });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneOn, sceneAct, sceneReady]);
  useEffect(() => () => sit.set && world.scene?.({ scene: false }), []); // eslint-disable-line react-hooks/exhaustive-deps
  // E at Amina's table: the paper opens on the next step (a `scene` step), or again on the step he left (`away`)
  const tables = useRef(set?.table ?? 0);
  useEffect(() => {
    const n = set?.table ?? 0;
    if (n === tables.current) return;
    tables.current = n;
    if (!sceneOn || !sceneReady) return;
    setAway(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [set?.table]);
  const stars = slips <= 2 ? 3 : slips <= 5 ? 2 : 1;
  // A MISSION LEFT HALF-WAY IS KEPT (his world save, private): at each step forward what his copy holds is handed to the
  // world; the card offers « أكمل من حيث توقّفت » next time. The clock goes on from where it was.
  const over = tourKept(tour);
  // a set that publishes its own snapshot (`set.snap`, the cake's stall) keeps it; the minaret's yard is read field by field
  const setSnap = set?.snap
    ? set.snap
    : set
      ? {
          hour: set.hour ?? 10,
          amina: set.amina,
          data: set.data,
          string: set.string === 'tied',
          ghost: set.ghost === 'on-E' ? 'on-E' : null,
          turns: set.turns ?? 0,
        }
      : null;
  const snapshot = {
    i,
    data,
    goals,
    plan,
    vals,
    lines,
    written,
    coins,
    slips,
    left,
    found,
    owed,
    fig,
    built,
    set: setSnap,
    tour: over,
    past,
  };
  const keep = useRef(snapshot);
  keep.current = snapshot;
  useEffect(() => {
    if (phase === 'play' && read && (i > 0 || data.length > 0)) world.keep?.(keep.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    phase,
    read,
    i,
    data.length,
    goals.length,
    plan.length,
    lines.length,
    measured.length,
    set?.string,
    set?.ghost,
    set?.snapKey,
    over,
  ]);
  const takeBack = () => {
    const s = resume;
    setI(Math.min(s.i ?? 0, steps.length - 1));
    setData(s.data ?? []);
    setGoals(s.goals ?? []);
    setPlan(s.plan ?? []);
    setVals(s.vals ?? {});
    setLines(s.lines ?? []);
    setWritten(s.written ?? {});
    setCoins(s.coins ?? 0);
    setSlips(s.slips ?? 0);
    setLeft(s.left ?? sit.minutes * 60);
    setFound(s.found ?? null);
    setOwed(s.owed ?? null);
    if (s.fig !== undefined) setFig(s.fig);
    setBuilt(s.built ?? 0);
    setPast(s.past ?? {});
    if (s.set) world.restoreSet?.(s.set);
    setTour(tourStart(sit, s));
    setRead(true);
    setPhase('play');
  };
  const bravo = (pay) => {
    setCoins((c) => c + pay);
    setWin({ id: Date.now(), pay, word: BRAVO[Math.floor(Math.random() * BRAVO.length)] });
    world.cheer?.(false);
  };
  const advance = (pay = 10) => {
    act();
    setV({});
    setPeek(null);
    lastBox.current = null;
    setPicked([]);
    // a step that has nothing to ask now is passed over (`skip`: the hour, when he measured one stick shadow only)
    let j = i + 1;
    while (j < steps.length && steps[j].skip?.(ctx)) j += 1;
    if (j >= steps.length) {
      setCoins((c) => c + pay);
      world.done?.({ stars, coins: coins + pay });
      setPhase('model');
      setFinale(true);
      world.cheer?.(true);
    } else {
      setI(j);
      bravo(pay);
    }
  };
  const slipped = (id, text) => {
    act();
    setSlips((x) => x + 1);
    setFails((f) => ({ ...f, [id]: (f[id] ?? 0) + 1 }));
    setFact(text);
  };
  const wrote = (id) => {
    act();
    setWritten((w) => ({ ...w, [id]: true }));
  };

  const mark = (id, demo = false) => {
    act(!demo);
    setData((d) => (d.includes(id) ? d : [...d, id]));
    const d = sit.data.find((x) => x.id === id);
    setFact(demo ? `الروبوت سطّر « ${d.text} » وكتبه في المعطيات. دورك: سطّر كلّ ما يلزمك من النصّ.` : d.say);
  };
  const goal = (id) => {
    act();
    setGoals((g) => [...g, id]);
    setFact(null);
  };
  const pick = (id) => {
    const want = step.order[plan.length];
    if (id !== want) return slipped(step.id, sit.plan.find((x) => x.id === id).needs);
    act();
    setFact(null);
    setPlan((p) => [...p, id]);
    return undefined;
  };
  // A CLASSMATE'S COPY (`review`): he taps the line that is wrong. A sound line he suspects is answered by why it holds;
  // the faulty one by its fact, and the world carries out what THAT copy wrote.
  const suspect = async (id) => {
    if (found || busy) return;
    const line = step.lines.find((l) => l.id === id);
    if (id !== step.wrong) return slipped(step.id, line.holds);
    act();
    setFound(id);
    if (step.scene && sit.set)
      playScene(world, step); // shown beside the paper, never holding it
    else if (step.scene) {
      setBusy(true);
      await playScene(world, step);
      setBusy(false);
    }
    if (step.figure !== undefined) draw(val(step.figure, ctx), step.id, true);
    setFact(step.why);
    setPast((x) => ({ ...x, [step.id]: step.why }));
    return undefined;
  };
  // FREE TRIES: the world carries out his number whatever it is (a free try is never a slip); the lines of a try that
  // left something are replaced by the next one, those of a try that worked stay
  const attempt = async () => {
    const n = num(v.n);
    const r = step.try(n, ctx);
    act();
    setFact(null);
    if (r.scene) {
      setBusy(true);
      await playScene(world, r);
      setBusy(false);
    }
    draw(r.figure, step.id, r.figure !== undefined);
    const id = r.ok ? `ok-${n}` : 'try';
    setLines((ls) => [
      ...ls.filter((l) => !l.id.startsWith('try-') && !l.id.startsWith(`${id}-`)),
      ...(r.lines ?? []).map((l, k) => ({ id: `${id}-${k}`, ...l })),
    ]);
    const was = vals[step.id] ?? { worked: [], fails: [] };
    setVals((s) => ({
      ...s,
      [step.id]: r.ok
        ? { ...was, worked: [...was.worked.filter((x) => x !== n), n].slice(-2), miss: null }
        : { ...was, fails: [...was.fails.filter((x) => x !== n), n], miss: n },
    }));
    if (r.owe && !data.includes(r.owe)) setOwed(r.owe);
    setFact(r.fact);
    if (r.ok && r.fact) setPast((x) => ({ ...x, [step.id]: r.fact }));
  };
  const tie = () => {
    const miss = step.must.find((id) => !picked.includes(id));
    if (miss) return slipped(step.id, step.without[miss]);
    setFact(null);
    return advance(step.pay ?? 10);
  };
  const submit = async (choice = null) => {
    const values = shapeValues(shape ?? [], v);
    const r = step.check(values, ctx, choice);
    act();
    setFact(null);
    let made = null;
    if (r.scene && sit.set) {
      // the world SHOWS what his answer builds, beside the paper; it never holds the paper (the verdict is this check's)
      playScene(world, r);
    } else if (r.scene) {
      setBusy(true);
      made = await playScene(world, r);
      setBusy(false);
    }
    draw(r.figure, step.id, r.figure !== undefined);
    const said = typeof r.fact === 'function' ? r.fact(made) : r.fact;
    if (!r.ok && r.back) {
      // his answer was built, and the world showed it does not fit: back to the step that made the slip
      slipped(step.id, said);
      const k = steps.findIndex((x) => x.id === r.back);
      if (k >= 0 && k < i) {
        const gone = new Set(steps.slice(k).map((x) => x.id));
        setLines((ls) => ls.filter((l) => !gone.has(l.id) && !gone.has(l.id.replace(/-\d+$/, ''))));
        setVals((vs) => Object.fromEntries(Object.entries(vs).filter(([id]) => !gone.has(id))));
        setWritten((w) => Object.fromEntries(Object.entries(w).filter(([id]) => !gone.has(id))));
        setV({});
        setI(k);
      }
      return undefined;
    }
    if (!r.ok) return slipped(step.id, said);
    setVals((s) => ({ ...s, [step.id]: values }));
    const fresh = r.lines ?? (r.line ? [r.line] : []);
    if (fresh.length)
      setLines((ls) => [
        ...ls.filter((l) => l.id !== step.id && !l.id.startsWith(`${step.id}-`)),
        ...fresh.map((l, k) => ({ id: fresh.length > 1 ? `${step.id}-${k}` : step.id, ...l })),
      ]);
    setFact(said ?? null);
    if (said) setPast((x) => ({ ...x, [step.id]: said }));
    return advance(step.pay ?? 10);
  };

  const stage = phase === 'play' ? step.stage : STAGES;
  const stages = passedStages(steps, i, phase);
  const looking = peek != null && stages.includes(peek);
  const met = pointsMet(sit, i, phase);
  /** « عُد »: the current step again, as he left it; the box he was typing in takes the focus back. */
  const unpeek = () => {
    setPeek(null);
    const n = lastBox.current;
    if (n) requestAnimationFrame(() => document.querySelector(`.ms-root [data-ms-in="${n}"]`)?.focus());
  };
  const spot = (id) => {
    setLit(id);
    world.spot?.(id);
  };
  const nextMark = first.find((d) => !data.includes(d.id))?.id;
  const ASK = !read
    ? 'اقرأ التمرين كلّه أوّلًا، حتّى آخر سؤال.'
    : phase === 'model'
      ? 'قارن ورقتك بهذا الحلّ، وصحّحها بقلمك.'
      : phase === 'marker'
        ? 'ماذا في ورقتك؟ ضع علامة على ما كتبتَه.'
        : step.kind === 'data'
          ? data.length < first.length
            ? `ما المعطيات؟ سطّر في النصّ ${late.length ? 'كلّ عدد' : 'كلّ عدد وكلّ شرط'} (${data.length} من ${first.length}).`
            : 'هذه معطياتك. اكتبها على ورقتك.'
          : step.kind === 'goal'
            ? 'ما المطلوب؟ اضغط على السؤال في النصّ.'
            : step.kind === 'plan'
              ? plan.length < step.order.length
                ? `السؤال يخفي خطوات. ما الذي تبحث عنه ${plan.length ? 'بعد ذلك' : 'أوّلًا'}؟`
                : 'هذه خطّتك. اكتبها على ورقتك.'
              : step.kind === 'connect'
                ? step.ask
                : step.kind === 'review'
                  ? found
                    ? 'هذا هو السطر. صحّحه على ورقة زميلك.'
                    : step.ask
                  : val(step.ask, ctx);

  if (phase === 'card')
    return (
      <div className="ms-root ms-root--card" dir="rtl" data-ms-step={0} data-ms-warn={warn ?? 'off'}>
        {warn == null ? (
          <div className="ms-card" data-ms-card>
            <h2>{sit.title}</h2>
            <p className="ms-card__session">{sit.session}</p>
            <p>{sit.intro}</p>
            <p className="ms-card__need">
              <PenLine size={24} aria-hidden="true" /> ورقة · قلم
              <Clock size={24} aria-hidden="true" /> {sit.minutes} دقيقة
            </p>
            {resume && (
              <button type="button" className="ms-btn ms-btn--go ms-target" data-ms-resume onClick={takeBack}>
                أكمل من حيث توقّفت (الخطوة {steps[Math.min(resume.i ?? 0, steps.length - 1)].stage} من {STAGES})
                <ArrowLeft size={20} aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              className={`ms-btn ${resume ? 'ms-btn--ghost' : 'ms-btn--go ms-target'}`}
              data-ms-start
              onClick={() => setWarn(WARN)}
            >
              {resume ? 'أبدأ من جديد' : 'ورقتي وقلمي أمامي — أبدأ'}
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
            <button type="button" className="ms-btn ms-btn--ghost" data-ms-close onClick={onClose}>
              ليس الآن
            </button>
          </div>
        ) : (
          <div className="ms-card ms-card--warn" data-ms-clock-warn={warn} role="status">
            <Clock size={54} aria-hidden="true" />
            <h2>الساعة ستبدأ الآن</h2>
            <p>أمامك {sit.minutes} دقيقة. جهّز ورقتك وقلمك.</p>
            <b className="ms-card__count">{warn}</b>
          </div>
        )}
      </div>
    );

  if (sceneOn)
    return (
      <div
        className="ms-root ms-root--scene ms-root--light"
        dir="rtl"
        data-ms-step={stage}
        data-ms-at={step?.id ?? phase}
        data-ms-busy={busy}
        data-ms-read={read}
        data-ms-away={away ? 'yes' : 'no'}
        data-ms-tour={tour}
      >
        <SceneHud
          set={set}
          ask={sit.sandbox?.ask ?? 'ساحة التمرين بين يديك.'}
          onPaper={() => setAway(false)}
          tour={tour}
          stage={stage}
          stages={STAGES}
          left={left}
          coins={coins}
          measured={[...sit.data.filter((d) => data.includes(d.id)), ...measured]}
          paper={sit.paper}
          session={sit.session}
          onClose={onClose}
          onPutDown={() => world.putDown?.()}
          onRays={() => world.rays?.()}
        />
        <OrbitHint set={set} onReset={() => world.viewReset?.()} />
        {win && !finale && (
          <div key={win.id} className="ms-win" data-ms-win={win.pay} aria-live="polite">
            <b>{win.word}</b>
            <span dir="ltr">
              +{win.pay}
              <Coins size={26} aria-hidden="true" />
            </span>
          </div>
        )}
      </div>
    );

  const long = sit.paper.reduce((s, x) => s + x.t.length, 0) > 420;
  return (
    <div
      className={`ms-root ${long ? 'ms-root--long' : ''} ${idle ? 'is-idle' : ''} ${!read ? 'is-reading' : ''} ${sit.set ? 'ms-root--light ms-root--built' : ''} ${sit.set && busy ? 'is-watching' : ''}`}
      dir="rtl"
      data-ms-step={stage}
      data-ms-at={step?.id ?? phase}
      data-ms-busy={busy}
      data-ms-read={read}
      data-ms-ray={set?.ray ?? 'none'}
      data-ms-table={set ? 'open' : undefined}
      data-ms-tour={sit.set ? tour : undefined}
      data-ms-looking={looking ? peek : undefined}
      onFocusCapture={(e) => {
        const n = e.target.getAttribute?.('data-ms-in');
        if (n) lastBox.current = n;
      }}
    >
      <header className="ms-head" data-scene-avoid="head">
        <StepChips
          stages={stages}
          current={stage}
          peek={looking ? peek : null}
          onPeek={(k) => (k ? setPeek(k) : unpeek())}
        />
        <b className="ms-count" data-ms-progress={`${stage}/${STAGES}`}>
          الخطوة {stage} من {STAGES}
        </b>
        <h2 data-ms-ask>
          <Tx s={ASK} />
        </h2>
        <span className={`ms-clock ${left === 0 ? 'is-over' : ''}`} dir="ltr" data-ms-clock={left}>
          <Clock size={20} aria-hidden="true" />
          {clock(left)}
        </span>
        <button
          type="button"
          className={`ms-tool ${pen ? 'is-on' : ''}`}
          data-ms-pen-open
          aria-pressed={pen}
          onClick={() => setPen((x) => !x)}
        >
          <PenLine size={20} aria-hidden="true" />
          قلم
        </button>
        <span className="ms-coins" data-ms-coins={coins}>
          <Coins size={20} aria-hidden="true" />
          {coins}
        </span>
        {sit.set && playing && (
          <span className="ms-beacon-at">
            <button
              type="button"
              className={`ms-tool ${tour === 'scene' || tour === 'fade' ? 'ms-beacon' : ''} ${tour === 'fade' ? 'is-leaving' : ''}`}
              data-ms-to-scene
              data-ms-beacon={tour === 'scene' ? 'on' : undefined}
              disabled={busy}
              onClick={() => setAway(true)}
            >
              إلى الساحة
            </button>
            {(tour === 'scene' || tour === 'fade') && (
              <TourBubble text={sit.sandbox?.tour ?? TOUR_SAYS.scene} at="scene" leaving={tour === 'fade'} />
            )}
          </span>
        )}
        <button type="button" className="ms-x" aria-label="خروج" data-ms-close onClick={onClose}>
          <X size={20} aria-hidden="true" />
        </button>
      </header>

      <div className="ms-body">
        <Paper
          sit={sit}
          mode={playing ? step.kind : null}
          data={data}
          goals={goals}
          next={nextMark}
          late={late}
          onMark={(id) => mark(id)}
          onGoal={goal}
          legend={met.length ? <LegendToggle open={legend} onToggle={() => setLegend((x) => !x)} /> : null}
        />
        <div className="ms-stage">
          {looking && (
            <PastCard
              stage={peek}
              current={phase === 'play' ? stage : null}
              steps={passedSteps(steps, i, phase).filter((x) => x.stage === peek)}
              sit={sit}
              ctx={ctx}
              lines={lines}
              data={data}
              goals={goals}
              plan={plan}
              past={past}
              onBack={unpeek}
            />
          )}
          {!looking && phase === 'play' && fig && <FigurePanel figure={fig.spec} from={fig.from} built={built} />}
          {!looking && playing && step.kind === 'plan' && plan.length < step.order.length && (
            <div className="ms-connect" data-ms-plan-pick>
              <p className="ms-connect__goal">
                <Tx s={sit.goals[0].text} />
              </p>
              <div className="ms-connect__items ms-connect__items--plan">
                {sit.plan
                  .filter((x) => !plan.includes(x.id))
                  .map((x) => (
                    <button
                      key={x.id}
                      type="button"
                      className="ms-chip ms-target"
                      data-ms-need={x.id}
                      onClick={() => pick(x.id)}
                    >
                      <Tx s={x.text} />
                    </button>
                  ))}
              </div>
            </div>
          )}
          {!looking && playing && step.kind === 'connect' && (
            <Connect
              goal={sit.goals.find((g) => g.id === step.goal)}
              items={[
                ...sit.data.filter((d) => data.includes(d.id)).map((d) => ({ id: d.id, text: d.text })),
                ...(step.ans ? [{ id: 'ans', text: step.ans(ctx) }] : []),
              ]}
              picked={picked}
              onPick={(id) => {
                act();
                setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
              }}
            />
          )}
          {!looking && playing && step.kind === 'review' && (
            <div data-scene-avoid="card" className="ms-model ms-review" data-ms-review={found ?? 'open'}>
              <h3>{step.title}</h3>
              <ol>
                {step.lines.map((l) => (
                  <li key={l.id}>
                    <button
                      type="button"
                      className={`ms-review__line ${found && l.id === step.wrong ? 'is-wrong' : ''} ${!found ? 'ms-target' : ''}`}
                      disabled={Boolean(found) || busy}
                      data-ms-suspect={l.id}
                      onClick={() => suspect(l.id)}
                    >
                      {l.tex ? <M>{l.tex}</M> : <Tx s={l.t} />}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          )}
          {!looking && phase === 'model' && (
            <div data-scene-avoid="card" className="ms-model" data-ms-copy>
              <h3>{sit.session} — الحلّ</h3>
              {sit.model.map((l, k) =>
                l.tex ? (
                  <p key={k} dir="ltr">
                    <M>{l.tex}</M>
                  </p>
                ) : (
                  <p key={k}>
                    <Tx s={l.t} />
                  </p>
                ),
              )}
            </div>
          )}
          {fact && phase === 'play' && (
            <p className="ms-fact" data-ms-fact data-scene-avoid="fact">
              <Tx s={fact} />
            </p>
          )}
          <div className="ms-act" data-ms-act data-scene-avoid="answer">
            {!read && (
              <>
                {reading > 0 && <span className="ms-hint">خذ وقتك في القراءة…</span>}
                {reading <= 0 && (
                  <button
                    type="button"
                    className="ms-btn ms-btn--go ms-target"
                    data-ms-read-done
                    onClick={() => {
                      act();
                      setRead(true);
                    }}
                  >
                    <Check size={18} aria-hidden="true" />
                    قرأتُ التمرين كلّه
                  </button>
                )}
              </>
            )}
            {playing && step.kind === 'data' && data.length < first.length && (
              <span className="ms-hint">الأعداد والشروط في نصّ الامتحان، على اليمين.</span>
            )}
            {playing && step.kind === 'data' && data.length >= first.length && (
              <Sheet
                id="data"
                written={false}
                onWritten={() => advance()}
                text="اكتب « المعطيات » كما في ورقتك على الشاشة."
              />
            )}
            {playing && step.kind === 'goal' && goals.length < sit.goals.length && (
              <span className="ms-hint">السؤال في آخر النصّ، على اليمين.</span>
            )}
            {playing && step.kind === 'goal' && goals.length === sit.goals.length && (
              <Sheet id="goal" written={false} onWritten={() => advance()} text="اكتب « المطلوب » على ورقتك." />
            )}
            {playing && step.kind === 'plan' && plan.length < step.order.length && (
              <span className="ms-hint">اضغط على ما تبحث عنه {plan.length ? 'بعد ذلك' : 'أوّلًا'}.</span>
            )}
            {playing && step.kind === 'plan' && plan.length === step.order.length && (
              <Sheet
                id="plan"
                written={false}
                onWritten={() => advance()}
                text="اكتب خطّتك تحت « المطلوب »: الخطوات بترتيبها."
              />
            )}
            {playing && step.kind === 'tries' && owed && (
              <Sheet
                key={owed}
                id={`owed-${owed}`}
                written={false}
                onWritten={() => {
                  act();
                  setData((d) => [...d, owed]);
                  setOwed(null);
                }}
                text={`أضف إلى معطياتك: « ${sit.data.find((d) => d.id === owed).text} ».`}
              />
            )}
            {playing && step.kind === 'tries' && !owed && (
              <>
                <span>
                  <Tx s={step.label} />
                </span>
                <Box
                  value={v.n}
                  onChange={(x) => setV((s) => ({ ...s, n: x }))}
                  label={step.label}
                  name="n"
                  onEnter={() => num(v.n) && !busy && attempt()}
                />
                <button
                  type="button"
                  className="ms-btn"
                  data-ms-try
                  disabled={!num(v.n) || num(v.n) > step.max || busy}
                  onClick={attempt}
                >
                  <Play size={18} aria-hidden="true" />
                  {step.world}
                </button>
                {step.ready(ctx) && (
                  <button
                    type="button"
                    className="ms-btn ms-btn--go ms-target"
                    data-ms-more
                    disabled={busy}
                    onClick={() => advance()}
                  >
                    {step.go}
                    <ArrowLeft size={18} aria-hidden="true" />
                  </button>
                )}
              </>
            )}
            {playing && step.kind === 'connect' && (
              <Sheet id={step.id} written={written[step.id]} onWritten={() => wrote(step.id)} text={step.sheet}>
                <span className="ms-hint">اضغط على ما يحتاجه السؤال.</span>
                <button type="button" className="ms-btn" data-ms-tie disabled={!picked.length} onClick={tie}>
                  ربطتُ
                  <ArrowLeft size={18} aria-hidden="true" />
                </button>
              </Sheet>
            )}
            {playing && step.kind === 'review' && !found && (
              <span className="ms-hint">اضغط على السطر الذي فيه الخطأ.</span>
            )}
            {playing && step.kind === 'review' && found && (
              <Sheet
                id="review"
                written={false}
                onWritten={() => {
                  setLines((ls) => [...ls.filter((l) => l.id !== step.id), { id: step.id, ...step.line }]);
                  setFound(null);
                  advance(step.pay ?? 10);
                }}
                text={step.fix}
              />
            )}
            {playing && step.kind === 'work' && (
              <Sheet
                key={step.id}
                id={step.id}
                written={written[step.id]}
                onWritten={() => wrote(step.id)}
                text={val(step.sheet, ctx)}
              >
                <ShapeLine
                  shape={shape}
                  rtl={step.rtl}
                  box={(p, k) => (
                    <Box
                      key={k}
                      value={v[p.box]}
                      onChange={(x) => setV((s) => ({ ...s, [p.box]: x }))}
                      label={p.label ?? p.box}
                      name={p.box}
                      w={p.w ?? 3}
                      dec={Boolean(p.dec)}
                      onEnter={() => full && !busy && !step.choices && submit()}
                    />
                  )}
                />
                {step.choices ? (
                  step.choices.map((c) => (
                    <Choice key={c.id} c={c} disabled={!full || busy} onPick={() => submit(c.id)} />
                  ))
                ) : (
                  <button
                    type="button"
                    className="ms-btn"
                    data-ms-check
                    disabled={!full || busy}
                    onClick={() => submit()}
                  >
                    {step.world ? <Play size={18} aria-hidden="true" /> : <Check size={18} aria-hidden="true" />}
                    {step.world ?? 'أكتبه في ورقتي'}
                  </button>
                )}
              </Sheet>
            )}
            {phase === 'model' && !finale && (
              <button
                type="button"
                className="ms-btn ms-btn--go ms-target"
                data-ms-corrected
                onClick={() => setPhase('marker')}
              >
                <Check size={18} aria-hidden="true" />
                صحّحتُ ورقتي
              </button>
            )}
            {phase === 'marker' && (
              <div className="ms-marker" data-ms-marker={ticks.length}>
                <b>ماذا في ورقتك؟</b>
                {sit.marker.map((m, k) => (
                  <label key={k}>
                    <input
                      type="checkbox"
                      data-ms-tick={k}
                      checked={ticks.includes(k)}
                      onChange={() => setTicks((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]))}
                    />
                    <Tx s={m} />
                  </label>
                ))}
                <button type="button" className="ms-btn ms-btn--go" data-ms-done onClick={onClose}>
                  أنهيتُ
                  <ArrowLeft size={18} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
        <Copy
          sit={sit}
          data={data}
          goals={goals}
          plan={plan}
          lines={lines}
          open={open}
          onOpen={setOpen}
          measured={measured}
        />
      </div>

      {legend && met.length > 0 && <PointLegend points={met} lit={lit} onSpot={spot} />}
      {sit.set && !looking && step?.kind !== 'review' && (
        <OrbitHint set={set} onReset={() => world.viewReset?.()} paper />
      )}
      {win && !finale && (
        <div key={win.id} className="ms-win" data-ms-win={win.pay} aria-live="polite">
          <b>{win.word}</b>
          <span dir="ltr">
            +{win.pay}
            <Coins size={26} aria-hidden="true" />
          </span>
        </div>
      )}
      {finale && (
        <div className="ms-finale" data-ms-finale role="status">
          <div className="ms-confetti" aria-hidden="true">
            {Array.from({ length: 36 }, (_, k) => (
              <i
                key={k}
                style={{
                  '--x': `${(k * 37) % 100}%`,
                  '--d': `${(k % 9) * 0.12}s`,
                  '--c': ['#fbbf24', '#34d399', '#a5f3fc', '#f472b6'][k % 4],
                }}
              />
            ))}
          </div>
          <div className="ms-finale__card">
            <Trophy size={76} aria-hidden="true" />
            <h2>أنهيتَ المهمّة!</h2>
            <p className="ms-finale__stars" data-ms-stars={stars}>
              {[0, 1, 2].map((k) => (
                <Star key={k} size={46} className={k < stars ? 'is-on' : ''} aria-hidden="true" />
              ))}
            </p>
            <p data-ms-finale-line>{finaleLine(sit)}</p>
            <p className="ms-finale__coins">
              <Coins size={30} aria-hidden="true" /> {coins} قطعة
              <Clock size={30} aria-hidden="true" /> بقي {clock(left)}
            </p>
            <button
              type="button"
              className="ms-btn ms-btn--go ms-target"
              data-ms-finale-next
              onClick={() => setFinale(false)}
            >
              أقارن ورقتي بالحلّ
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
      <Ink open={pen} onClose={() => setPen(false)} />
    </div>
  );
}
