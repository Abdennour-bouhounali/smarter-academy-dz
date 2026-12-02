/**
 * The pyramids world on screen — what this world gives the kit's shell (`kit/LessonWorld.jsx` lists every field): its HUD (the
 * instruction that stays, the rope's knots, the fact of what the world built), the field register, the card of
 * the ONE order (one typed box with its printed unit, `WORLD_TEXT.unit`), and the kit's rail between two docks. It
 * names no lesson.
 *
 * Hooks for the walks: `data-np-stage`, `data-np-rope=<knots>`, `data-np-drop`, `data-np-sight` (the sight line of
 * stage 3), `data-np-register` (rows: `data-np-row=<id>`), `data-np-order=<canal|course|mark|ferry|capstone>` (+
 * `data-np-predict` on the canal's card), `data-np-order-in` (or `data-np-order-n` / `data-np-order-d` for the
 * capstone's k), `data-np-order-send`, `data-np-order-later`, `data-np-refused=<why>`, `data-np-fact=<fact>`,
 * `data-np-quarry`, `data-np-top=<on|off>` (the top view's toggle; `data-np-top-back` while it is on), `data-np-mission` / `data-np-box` (the cards: `data-np-card-check`, `data-np-card-later`,
 * `data-np-card-fact`), `data-np-look`, `data-np-look-back`; the forge's are the kit's (`data-rf-*`, `data-iq-*`), the
 * rail's too (`data-gr-*`).
 * A stage on a story's ground (the shared contract): `data-np-step=<id>` (the step he is at), `data-np-rope` SIGNED on a
 * slide with `back`, `data-np-plant` (the button « plant here »; `data-np-drop` puts the rope down), on the fact of
 * a judged try `data-np-judge=<carry|lots>`, `data-np-carry=<under|on|over>` (`data-np-lots` for lots),
 * `data-np-planted=<name>`, `data-np-between=<m>`; `data-np-carry-shot` while the close shot holds; on the register a lit
 * row `data-np-lit`; on a mission card whose verdict is a figure `data-np-verdict` and `data-np-card-continue`.
 */
import { useMemo, useState } from 'react';
import GeoFigure from '../../components/GeoFigure';
import RuleForge, { UseLines } from '../kit/RuleForge';
import { boxesOf } from '../kit/authoring/forgeBlocks';
import { FORGE_PARTS } from './forgeParts';
import GateRunHud from '../kit/GateRunHud';
import LessonWorld from '../kit/LessonWorld';
import MathText from '../../components/MathText';
import { Card, M } from '../kit/parts';
import { sheetFigure } from '../kit/sheetFigure';
import { Instruction, Recall } from '../kit/Instruction';
import { NilePyramidsGame, devHandles } from './Game';
import { stageRoute } from './logic';
import { WORLD_TEXT, withStory } from './strings';
import './nilePyramids.css';

/** A number in LaTeX: « 77{,}5 », a fraction over a real bar (defects D41). */
const texOf = (n) => {
  const [a, b] = String(n).split('/');
  const one = (x) => x.replace(',', '{,}');
  return b == null ? one(a) : `\\dfrac{${one(a)}}{${one(b)}}`;
};

/** The rope in his hand: its knots, written beside it, and the way to let it go whenever he wants (defects D26). */
export function RopeChip({ rope, game }) {
  const T = game.T.hud;
  // a planting slide: two acts while he holds the rope — plant at this knot (Enter, Space), or put the rope down (E)
  const P = game.T.prompt;
  return (
    <div className="np-rope" data-np-rope={rope.knots} data-di-clear>
      {rope.ghost ? (
        <span className="np-rope__cell">
          <small>{game.T.stage.hud.triangle}</small>
        </span>
      ) : (
        <span className="np-rope__cell">
          <small>{T.rope}</small>
          <b dir="ltr">{Math.abs(rope.knots)}</b>
          <small>{game.T.unit}</small>
        </span>
      )}
      {rope.plant && (
        <button
          type="button"
          className="np-rope__plant"
          onClick={() => game.plant()}
          disabled={!rope.knots}
          data-np-plant
        >
          <kbd>Enter</kbd>
          {P.plant}
        </button>
      )}
      <button type="button" className="np-rope__drop" onClick={() => game.drop()} data-np-drop>
        <kbd>E</kbd>
        {rope.plant ? P.drop : T.drop}
      </button>
    </div>
  );
}

/** What the world built from his number: a FACT, in the colour of that fact (amber a gap, violet an overhang). */
const TONE = {
  as: 'ok',
  fits: 'ok',
  ties: 'ok',
  sits: 'ok',
  apex: 'ok',
  meet: 'ok',
  longer: 'gap',
  gap: 'gap',
  short: 'gap',
  small: 'gap',
  below: 'gap',
  shorter: 'over',
  overhang: 'over',
  slack: 'over',
  big: 'over',
  above: 'over',
  // a judged try of a story's ground, and a rope stretched between two knots
  on: 'ok',
  under: 'gap',
  over: 'over',
  between: 'ok',
};
/** The sentence of a fact: the world's words for it (a `mark` speaks of the row at HIS mark). */
function factText(verdict, game) {
  if (verdict.kind === 'judge' || verdict.kind === 'between') return groundFactText(verdict, game);
  const S = game.T.stage.fact;
  if (verdict.kind === 'meet') return S.meet;
  if (verdict.kind === 'mark')
    return verdict.fact === 'fits' ? S.markFits : verdict.fact === 'gap' ? S.markGap : S.markOver;
  if (verdict.kind === 'capstone') return S[verdict.fact];
  return game.T.fact[verdict.fact];
}

/**
 * The words of a judged try: the story's for that step (`story.text.fact[stepId]`, an object of facts or a function of
 * the fact), else the story's for every step (`story.text.fact.on · under · over`), else the world's for the judge.
 */
function groundFactText(verdict, game) {
  const F = game.T.fact;
  const G = game.T.ground.fact;
  if (verdict.kind === 'between') {
    const own = F[verdict.step];
    return typeof own === 'function' ? own(verdict.m) : (own ?? G.between(verdict.m));
  }
  const own = F[verdict.step];
  const mine = typeof own === 'function' ? own(verdict.fact) : own?.[verdict.fact];
  return mine ?? (typeof F[verdict.fact] === 'string' ? F[verdict.fact] : null) ?? G[verdict.judge]?.[verdict.fact];
}

/** The fact of a judged try or of a rope between two knots: what the world did, on the right edge (`world.Fact`). */
export function GroundFact({ verdict, game }) {
  const hooks =
    verdict.kind === 'between'
      ? { 'data-np-between': verdict.m }
      : {
          'data-np-judge': verdict.judge,
          [`data-np-${verdict.judge}`]: verdict.fact,
          ...(verdict.planted ? { 'data-np-planted': verdict.planted } : {}),
        };
  return (
    <div className={`di-verdict np-fact np-fact--${TONE[verdict.fact]}`} data-np-fact={verdict.fact} {...hooks}>
      <p className="np-fact__what">
        <MathText>{factText(verdict, game)}</MathText>
      </p>
    </div>
  );
}
const isGround = (v) => v?.kind === 'judge' || v?.kind === 'between';

export function Fact({ verdict, game }) {
  const T = game.T;
  return (
    <div className={`di-verdict np-fact np-fact--${TONE[verdict.fact]}`} data-np-fact={verdict.fact} data-di-clear>
      <p className="np-fact__line">
        {verdict.kind === 'meet' ? null : verdict.kind === 'canal' ? (
          <>
            <span>
              {T.hud.typed} <M>{`${verdict.seg} = ${texOf(verdict.typed)}`}</M>
            </span>
            <span>
              {T.hud.reads} <M>{`${verdict.seg} = ${texOf(verdict.reading)}`}</M>
            </span>
          </>
        ) : (
          <span>
            {T.hud.typed} <M>{`${verdict.seg} = ${texOf(verdict.typed)}`}</M>
          </span>
        )}
      </p>
      <p className="np-fact__what">
        <MathText>{factText(verdict, game)}</MathText>
      </p>
      {verdict.quarry && (
        <p className="np-fact__quarry" data-np-quarry={verdict.quarry}>
          {T.stage.fact.quarry(verdict.quarry)}
        </p>
      )}
    </div>
  );
}

function Hud({ s, game }) {
  return (
    <div
      className="np-hud"
      data-np-stage={s.at}
      data-np-step={game.stepNow?.()?.id ?? undefined}
      data-np-look={s.look ?? undefined}
      {...(s.sight ? { 'data-np-sight': '' } : {})}
      {...(s.shot ? { 'data-np-carry-shot': s.shot } : {})}
    >
      {s.objective && !s.look && (
        <Instruction key={s.objective} text={s.objective} compact={Boolean(s.rope || s.verdict || s.top)} />
      )}
      {s.rope && <RopeChip rope={s.rope} game={game} />}
      {!s.rope && !s.top && s.verdict && !isGround(s.verdict) && <Fact verdict={s.verdict} game={game} />}
      {s.look && (
        <button
          type="button"
          className="di-btn di-btn--primary np-back"
          onClick={() => game.endLook()}
          data-np-look-back
        >
          {game.T.hud.back}
        </button>
      )}
    </div>
  );
}

/**
 * The top view: the camera over the whole stage, looking down; pressed again, back behind Zero (`Game.toggleTop`).
 * Shown in play (never on the river run nor inside a forge or a card — the shell's `Under` slot).
 */
export function TopButton({ on, game }) {
  const T = game.T.hud;
  return (
    <button
      type="button"
      className={`di-btn np-top ${on ? 'is-on' : ''}`}
      aria-pressed={on}
      onClick={() => game.toggleTop()}
      data-np-top={on ? 'on' : 'off'}
      {...(on ? { 'data-np-top-back': '' } : {})}
    >
      {on ? T.topBack : T.top}
    </button>
  );
}

/** The field register: the record he was given, then what HE measured and typed. */
export function Register({ reg }) {
  return (
    <aside className="np-register" data-np-register={reg.rows.length}>
      <h3>{reg.title}</h3>
      <ul>
        {reg.rows.map((r) => (
          <li
            key={r.id}
            className={`is-${r.kind}${r.lit ? ' is-lit' : ''}`}
            data-np-row={r.id}
            {...(r.lit ? { 'data-np-lit': '' } : {})}
          >
            <M>{r.tex}</M>
            {!r.noUnit && <small>{WORLD_TEXT.unit}</small>}
            {r.by && <small className="np-register__by">{r.by}</small>}
          </li>
        ))}
      </ul>
    </aside>
  );
}

/** What a box keeps: digits and ONE comma (a point typed is read as the comma). */
const decimal = (v) => {
  const [a, ...rest] = v
    .replace('.', ',')
    .replace(/[^0-9,]/g, '')
    .split(',');
  return rest.length ? `${a},${rest.join('')}` : a;
};

/**
 * THE ONE ORDER's card: one number with its printed unit — or, for the capstone (« every length × [ ] »), one number
 * written as a fraction over a real bar.
 */
export function OrderCard({ o, game }) {
  const T = game.T.order;
  const C = T[o.kind] ?? game.T.stage.order[o.kind];
  const frac = o.kind === 'capstone';
  const [text, setText] = useState('');
  const [d, setD] = useState('');
  const value = frac ? (d ? `${text}/${d}` : text) : text;
  const send = () => game.sendOrder(value);
  const seg = C.seg ?? o.seg;
  return (
    <Card>
      <div data-np-order={o.kind} {...(o.kind === 'canal' ? { 'data-np-predict': '' } : {})}>
        <p className="di-card__eyebrow">{C.title}</p>
        <h2 className="np-order__ask">
          <MathText>{o.kind === 'mark' ? C.ask(o.row) : C.ask(o.seg)}</MathText>
        </h2>
        <div className="np-order__line" dir="ltr">
          {frac ? (
            <>
              <M>{'k ='}</M>
              <span className="np-order__frac">
                <input
                  className="di-num"
                  inputMode="numeric"
                  autoFocus
                  value={text}
                  onChange={(e) => setText(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
                  aria-label="k"
                  data-np-order-n
                />
                <i aria-hidden="true" />
                <input
                  className="di-num"
                  inputMode="numeric"
                  value={d}
                  onChange={(e) => setD(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
                  onKeyDown={(e) => e.key === 'Enter' && text && send()}
                  aria-label="k"
                  data-np-order-d
                />
              </span>
            </>
          ) : (
            <>
              <M>{`${seg} =`}</M>
              <input
                className="di-num np-order__in"
                dir="ltr"
                inputMode="decimal"
                autoFocus
                value={text}
                style={{ width: '7ch' }}
                onChange={(e) => setText(decimal(e.target.value))}
                onKeyDown={(e) => e.key === 'Enter' && text && send()}
                data-np-order-in
              />
              <span className="np-order__unit">{game.T.unit}</span>
            </>
          )}
        </div>
        {o.refused && (
          <p className="np-order__refused" data-np-refused={o.refused}>
            {T.refused[o.refused]}
          </p>
        )}
        <div className="np-order__go">
          <button type="button" className="di-btn di-btn--primary" disabled={!text} onClick={send} data-np-order-send>
            {C.send}
          </button>
          <button type="button" className="di-btn" onClick={() => game.closeOrder()} data-np-order-later>
            {T.later}
          </button>
        </div>
      </div>
    </Card>
  );
}

/**
 * THE MISSION CARD (`story.mission`) and THE BOX AT NOON (`story.box`): its lead beside a schematic figure (GeoFigure,
 * not to scale — and it says so, gate F4), then the written problem in the kit's `UseLines`, one line under the other
 * across the card. « check » makes the world act; a line that does not hold yet is answered with a FACT.
 */
export function StoryCard({ kind, game }) {
  const m = kind === 'mission' ? game.story.mission : game.story.box;
  const C = game.T.stage.card;
  const lines = useMemo(() => m.lines(), [m]);
  const [vals, setVals] = useState({});
  const [fact, setFact] = useState(null);
  // `mission.step`: the lines one at a time (the kit's `UseLines step`); a written line opens again on a click
  const [open, setOpen] = useState(null);
  // `mission.verdict`: the world's answer is HIS construction drawn true to scale, in the card, the fact under it
  const [verdict, setVerdict] = useState(null);
  const names = lines.flatMap((l) => boxesOf(l.tokens).map((t) => t.slot ?? t.choice));
  const filled = names.every((n) => (vals[n] ?? '') !== '');
  const check = () => {
    if (kind === 'mission') {
      const r = game.checkMission(vals);
      if (r?.figure) setVerdict(r);
    } else setFact(game.checkBox(vals));
  };
  return (
    // a SHEET of the Nile (papyrus, sandstone, dark ink — nilePyramids.css « THE WORLD'S DIALOGS »), never navy glass
    <Card wide tone="np-sheet">
      <div className="np-card" {...{ [`data-np-${kind}`]: '' }} data-np-row={m.row ?? undefined}>
        <p className="di-card__eyebrow">{m.title}</p>
        <div className="np-card__cols">
          {verdict ? (
            // HIS construction true to scale takes the card's whole width (the lead gives it its place: his lines stay
            // under it): beside the lead, a figure reaching far past C drew its letters at 8,5 px (the walk, 2026-11-29)
            <div
              className="np-card__fig np-card__fig--true np-card__fig--wide"
              style={{ '--np-fig-k': sheetFigure(verdict.figure)?.k ?? 0 }}
              data-np-verdict={verdict.ok ? 'ok' : 'miss'}
            >
              <GeoFigure {...verdict.figure} caption={C.trueScale} maxWidth="100%" />
              {/* what the rope reads on the figure, one sentence a point (`mission.verdictReads`) */}
              {(verdict.reads ?? []).map((t) => (
                <p key={t} className="np-card__read" data-np-verdict-read>
                  <MathText>{t}</MathText>
                </p>
              ))}
            </div>
          ) : (
            m.figure && (
              // never narrower than its 12 px floor when the card shrinks to fit (`sheetFigure` k × --di-min-font)
              <div className="np-card__fig" style={{ '--np-fig-k': sheetFigure(m.figure)?.k ?? 0 }}>
                <GeoFigure {...m.figure} caption={C.notToScale} maxWidth="100%" />
              </div>
            )
          )}
          <div className="np-card__text" hidden={Boolean(verdict)}>
            {(m.lead ?? []).map((l) => (
              <p key={l} className="np-card__lead">
                <MathText>{l}</MathText>
              </p>
            ))}
          </div>
        </div>
        {/* the lines across the whole card, under the figure and the lead, read from top to bottom: beside the figure
            a line wider than the lead's column overflowed the card (the walk, 2026-11-24). `mission.row` = n: its first n
            lines (short ones: a ratio each) stand side by side on one row, read from right to left — five lines one
            under the other zoomed the plateau's card of lesson 2 under 12 px (the walk, 2026-11-29) */}
        <div className="np-card__lines">
          <UseLines
            lines={lines}
            vals={vals}
            column
            step={Boolean(m.step)}
            open={open}
            onOpen={setOpen}
            onType={(name, value) => {
              if (verdict) return;
              setVals({ ...vals, [name]: value });
              setFact(null);
            }}
          />
        </div>
        {(fact || verdict?.fact) && (
          <p className="np-card__fact" data-np-card-fact>
            <MathText>{fact ?? verdict.fact}</MathText>
          </p>
        )}
        <div className="np-order__go">
          {verdict ? (
            <button
              type="button"
              className="di-btn di-btn--primary"
              onClick={() => game.closeVerdict()}
              data-np-card-continue
            >
              {C.continue}
            </button>
          ) : (
            <button
              type="button"
              className="di-btn di-btn--primary"
              disabled={!filled}
              onClick={check}
              data-np-card-check
            >
              {C.check}
            </button>
          )}
          <button type="button" className="di-btn" onClick={() => game.closeCard()} data-np-card-later>
            {C.later}
          </button>
        </div>
      </div>
    </Card>
  );
}

const WORLD = {
  id: 'nile-pyramids',
  Game: NilePyramidsGame,
  devHandles,
  playing: (s) =>
    s.phase === 'play' || s.phase === 'dialog' || s.phase === 'build' || s.phase === 'look' || s.phase === 'fly',
  busy: (s) => s.phase === 'build' || s.phase === 'sail' || s.phase === 'fly' || s.phase === 'climb',
  /** Zero's bubble is not drawn while the top view is open: it printed over the plateau's lengths (the walk, 2026-11-24). */
  quiet: (s) => Boolean(s.top),
  held: (s) => (s.rope ? WORLD_TEXT.held(Math.abs(s.rope.knots)) : null),
  Hud,
  /** The fact of a judged try of a story's ground stands where the kit puts what the world answered (the right edge). */
  Fact: ({ s, game }) =>
    !s.rope && !s.top && isGround(s.verdict) ? <GroundFact verdict={s.verdict} game={game} /> : null,
  Under: ({ s, game }) =>
    !s.overlay && (s.phase === 'play' || s.phase === 'build') ? (
      <>
        {s.register && <Register reg={s.register} />}
        {!s.run && <TopButton on={Boolean(s.top)} game={game} />}
        <Recall lines={s.recall} title={WORLD_TEXT.recall.title} />
      </>
    ) : null,
  /** The course of gates draws over everything while it is run (`kit/GateRunHud.jsx`). */
  Over: ({ s, game }) =>
    s.run && game.runContent ? <GateRunHud run={s.run} game={game} content={game.runContent} /> : null,
  overlay(o, s, game) {
    if (o.type === 'order') return <OrderCard key={o.id} o={o} game={game} />;
    if (o.type === 'mission' || o.type === 'box') return <StoryCard key={o.type} kind={o.type} game={game} />;
    if (o.type === 'forge')
      return (
        <RuleForge
          key={o.key}
          forge={game.lesson.forges[o.key]}
          parts={FORGE_PARTS}
          game={game}
          log={o.log}
          onSeal={(record) => game.sealRule(o.key, record)}
        />
      );
    return null;
  },
};

/** What the shell needs to know of the STORY being played: its docks (the five, or `story.stages`), three stars each, its title and its end. */
function worldOf(lesson) {
  const T = withStory(WORLD_TEXT, lesson.story?.text ?? {});
  const docks = stageRoute(lesson.story?.stages).length;
  return {
    ...WORLD,
    stages: docks,
    maxStars: docks * 3,
    text: { title: T.title, subtitle: T.subtitle, turn: T.turn.body, end: T.end },
  };
}

export default function NilePyramids({ lesson, ...props }) {
  const world = useMemo(() => worldOf(lesson), [lesson]);
  return <LessonWorld world={world} lesson={lesson} {...props} />;
}
