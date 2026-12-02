# Gate A — 4AM unit 9, lesson 3 `inshaat-talis` — second reading (2026-11-28)

**Verdict: « go », with twelve conditions.** No blocking defect is left. Design v2 was read as a new page and
re-computed whole. The ten blockers of the first reading are gone, and the fixes created no new blocker; they created
small errors, each one line to correct, listed as conditions C1–C12. The engine part is another matter: lesson 3's
D1–D4 as written do NOT serve lesson 2. The two pages disagree on thirteen points, and « The shared contract » below
is the one statement to hand a coder.

Read: `UNIT9_L3_INSHAAT_TALIS_DESIGN.md` v2 (whole, 1047 lines); `UNIT9_L2_AKSIYA_TALIS_DESIGN.md` §2, §4, §9.1;
`kit/forge.js`, `kit/RuleForge.jsx` (the tiles, the rule ribbon), `kit/ruleForge.css`, `kit/authoring/test/suites.js`
(the limits on slots); `nilePyramids/NilePyramids.jsx › StoryCard`, `Game.js › checkMission`, `checkBox`, `finale`,
`forgeLog`; the bank again, sheet by sheet, for every new group. Nothing was built or run in a browser. This file is
the only file written.

---

## 1. What was re-computed

| Place | Re-computed | Result |
|---|---|---|
| Stage 1 | 7 × 6 = 42 (5 short), 7 × 7 = 49 (2 over); 47/7 has no finite decimal | agrees |
| 🪢 R1 | 47/7 × 7; $P_6$ joined: 47/6 × 6 and a point at 329/6; set-square on (AB), opening 5: 4 … 24, then 23; steps 5 × 6 then 7: 235/37 × 6, then 329/37 | agrees |
| 🪢 R1's prediction, three choices | every construction falls in exactly one; a perpendicular never lands on knot 6 or 7 (0,8 × an opening) | holds — the page's gloss « perpendiculars → before knot 6 » is false for openings 8 and 9 (6,4 and 7,2), but the truth is computed, so nothing breaks |
| 🪢 R3, attacks, last step | 6, 6, 6, 8; 29/6; 3,2 × 5 then 13; 8,5; 42,5 | agrees |
| 🪢 tiles, 16 rules | on R1, R2, R3 and on every wrong try | one holds |
| ⚖️ R0–R4 | 25/21 < 5/4 < 13/10; 230/9, 184/9; same side: 230; apprentice 10/12, 230/11, 276/11; N: 103,5, 57,5, inside 207/7; J: 92/7 before A, 414/7, inside 92/11 | agrees |
| ⚖️ prediction, four choices | opposite → between; same side, more at A → beyond B; fewer → before A; equal → parallel | one true for every construction |
| ⚖️ tiles, 16 rules | each run on R1 right, R2, R3 right, R4 right, and on the wrong tries (same side, exchanged, opposite for an outside record) | **exactly one holds**; every wrong rule meets a computed round: c1-s2, c1-s4, c2-*, c4-*, c3-s2, c3-s4 on R1; c1-s3 on R3; c3-s1, c3-s3 on R2 |
| ⚖️ attacks, last step | 18, 21; 195/14; 48,75, 87,75; 27, 21, 61,7; 84, 36 | agrees — see C1 |
| 📏 R0–R4 | 8,25; 44/3; 2,75; 10,2; 8,8; 20/11; √41 between 6 and 7; (6/7)√41 ≈ 5,49 | agrees |
| 📏 tiles, 2 × 4 | every cell on R1 and R3 | one holds; two cells carry another segment's length — C2 |
| 📏 attacks, last step | 7,7 and 110/7; 16,5 and 24/11; 13,75 and 80/11; 58, 100 | agrees |
| Mission | 765 = 9 × 85; 3√85 ≈ 27,66; 7/9; (7/3)√85; TA = 21, TC = 6; UA = 63, UC = 36; exchanged 6 and 21 | agrees |
| River, 14 examples; board; class test | every right value and every named slip | agrees |
| The bank, sheet level (my own script: statement, answers, feedback, hints, solutions of one sheet together) | every group of §6 | two hits: l4-008 (2/9 with 9/2) and l5-010 (48 with 36). Both incidental — §3 |

**The kit takes both frames.** `forge.js` maps over `forge.slots` and each slot's `options` (`emptyRule`, `complete`,
`ruleKey`, `optionOf`); nothing assumes four. The authoring suite asks at most four options a slot. A 2 × 4 frame
passes. A rule read as a recipe (📏) is expressible with the `tests` hook, as lesson 1's forge 1 does.

**The tiles fit, by arithmetic.** At 1366 × 768 with the log column (19 rem) the build pane is about 1003 px wide; the
two tile columns (`1.5fr 1fr`) are about 535 px and 346 px inside their padding. At 16,8 px bold that is about 61 and
40 characters a line.

| Frame | Narrow column | Panel (note + tiles + button) | With the rule ribbon on three lines |
|---|---|---|---|
| ⚖️ | s1 and s2 take two lines each: 255 px | 368 px | 528 px |
| 🪢 | b1, b2, b4 take two lines each: 270 px | 383 px | 543 px |
| 📏 | all on one line | under 300 px | under 460 px |

About 675 px are free under the head. The margin is about 130 px; the glyph width is an estimate, not a measure.

---

## 2. The first reading's blockers

| # | Gone? | How it was checked |
|---|---|---|
| B1 | Yes | ⚖️ builds the bank's two parallel graduated lines; §1.1 counts 13 sheets; F and E are the bank's letters |
| B2 | Yes | $OC = a$, $OD = b$ on $[Ox)$, $OE = c$ on $[Oy)$; the inverted product is $\frac{a \times c}{b}$, the bank's |
| B3 | Yes | every prediction is asked once the construction is fixed and has one true choice — but see C3, C4 |
| B4 | Yes | the verdict reads HIS ratio on (AC): 21 to 6 is the record's, 6 to 21 is not |
| B5 | Yes | no ratio of the lesson stands in a sheet with its $\frac{p}{p+q}$ or $\frac{p}{\lvert p-q \rvert}$ |
| B6 | Yes | the only 3D guess is stage 1, a fact he sees (5 m short, 2 m over) |
| B7 | Yes for this page — the word and the key differ from lesson 2's (M6) |
| B8 | Yes | no instrument; the teaser asks the need |
| B9 | Yes | the nineteen sentences, the facts and the buttons were read — one lead says too much (C5) |
| B10 | Yes | the ray is bare; the old line 1 is gone; the hypotenuse has its own letter (C9) |

---

## 3. Judgements asked

**l4-008's 2/9 and 4,5 — incidental, kept.** In l4-008, 2/9 is $\frac{AM_1}{AB}$ of Younes's unequal steps and 4,5 is
the equal share of 18. In R4, 2/9 is $\frac{JA}{JB}$ of a point outside, and its answers are 2/7, 92/7 and 414/7; none
is in the sheet. Condition C6 keeps it so: the exchanged ratio is written $\frac{9}{2}$, never 4,5.

**l5-010's 48 and 36 — incidental.** There they are a canal and a plan length; here [EF] = 48 and the slip $LF = 36$.

**Three keys, three rules?** Yes.

- 🪢: one ray and a fan. He decides the steps, the mark joined, the direction of the lines.
- ⚖️: two parallel lines. He decides the two counts and the two sides. It is no longer 🪢 with $n = p + q$.
- 📏: two rays. He decides the join and which segment is x. It is the thinnest: the world lays the three ropes, so
  step 1 of the rule (which rope on which ray) is in the lead and in the tile frame. I accept it, because a free
  placement gives the right length two ways (first reading, N7). The owner should know the forged part is two choices.

One clause of ⚖️ is never written by him: « the outside point stands on the side of the smaller term » (JIHA, 16
signatures). He meets it in R3 and R4's predictions and in the last step's line 5; no tile carries it. Note N1.

---

## 4. Conditions of the « go »

**For the design page (each one line)**

- **C1 — ⚖️ last step, a letter clash.** The segment is $[EF]$, and the joining line of the construction is $(EF)$ too:
  line 2's fact reads « $(EF)$ يقطع المستقيم خارج $[EF]$ ». Rename the segment (for example $[RT]$).
- **C2 — 📏 tiles, the option « $DF$ ».** With $D$ joined, the parallel passes through $C$: the page's 16,7 and 5,3 are
  $CF$. $DF$ itself is 15,85 (R1) and 11,15 (R3). Either write those, or label the option « القطعة الموازية ». The
  rule stays refuted both ways.
- **C3 — 🪢 R2.** The world keeps his join ($P_7$) and set-square, but he « lays new steps »: six steps leave no
  $P_7$, and unequal steps move the points for another reason than the opening. He chooses ONE opening; the world
  lays seven steps of it.
- **C4 — ⚖️ R2 (`ratio.given`).** « أين يقع حجره من السجلّ؟ » has no choices written. They are: « على مكان السجلّ » ·
  « أقرب إلى $A$ » · « أقرب إلى $B$ »; the truth is nearer A (230/11 against 230/9).
- **C5 — `ratio.lead` says « بفتحة المدوّر نفسها ».** That is the word that separates tile c1 from c3, before the
  seal. Write « علامات بالمدوّر »; the apprentice of R2 then shows what two openings do.
- **C6 —** R4's exchanged ratio is written $\frac{9}{2}$, never 4,5.
- **C7 — the mission card.** The page says « its lines, one at a time »; the card as built (`StoryCard`) shows all
  lines and one « تحقّق », and lesson 2 relies on that. Choose: all at once (it suits a verdict built « whatever he
  wrote »), or the contract's `mission.step` (below).
- **C8 — the seal level `guided` after a 🪞 construction.** `discoveryLevel` reads the forge's own count of nudges;
  an experiment cannot raise it. Either drop the sentence or list a kit change (about 10 lines). The page says « no
  kit change ».
- **C9 — 📏 last step.** The card holds the point $E$ and the length $e$. Name the hypotenuse $h$.
- **C10 — stage 1.** Give the lot slide a `max` (8): at knot 10 the seven lots would run 23 m past B.

**For the briefs**

- **C11 —** the engine is coded from « The shared contract » below, not from §10.1 of this page nor §9.1 of lesson 2.
- **C12 —** the sheet-level bank check goes into `kit/authoring/test/bank.js` before the written world, and
  `run.test.js` uses it.

---

## 5. Notes

- **N1 —** JIHA is experienced, not forged (§3).
- **N2 —** stages 2 and 3 are thin in 3D before their forge: one slide at the river, none at the plateau. The page
  asks the owner (open question 1). The plateau is played after 📏 (three slides, the mission).
- **N3 —** 📏 R0 writes 8 twice with two meanings: the garden's side ($\frac{8}{6}$) and his knot ($\frac{11}{8}$).
- **N4 —** 5/6 stands in three places: ⚖️ R2's ratio, 📏's last step, a river example. No sheet holds two of them.
- **N5 —** the mission's facts name $(EF)$, which the card has not drawn before the verdict.
- **N6 —** the verdict figure is true to scale on a field of 6 by 27 with U 36 beyond C: about ten times longer than
  high. The channel from S is 1,3 units long. Its legibility is a pixel question.
- **N7 —** ⚖️'s last step has six lines, the mission six: longer than any last step lesson 1 proved.
- **N8 —** in both two-slot frames the long labels sit in the narrow column (`1fr`). They fit; the slots exchanged
  would fit better.
- **N9 —** the plateau's recall still shows a plain space before « ، ».
- **N10 —** 🪢 line 1's fact (« عدد قطع نصف المستقيم هو عدد قطع $[GH]$ ») gives the answer in all but the digit. It
  comes after the seal; lesson 1's facts are no stricter.

---

## 6. Do lesson 3's D1–D4 serve both lessons? No — thirteen mismatches

| # | Subject | Lesson 3 (§10.1) | Lesson 2 (§9.1, §2) |
|---|---|---|---|
| M1 | the table | `table: 'T'`, a point's name | `table: [u, v]` |
| M2 | the field polygon | `area: ['A','B','C']` | `field: ['A','B','C']` |
| M3 | lines on the ground | `tapes: [{ from, to }]` | roads and an old track; segments of kind `canal` / `road` |
| M4 | the judged slide's field | `judge: { kind, truth, … }` | `compare`, with `both`, `plants`, `truth: { ref, from }` |
| M5 | what is judged | the knot against a number (`mark`) | a CARRIED ROPE: laid square from a first point to a reference line, carried to the planted point, a close shot on its end. Lesson 3's `mark` draws none of it |
| M6 | the plant gesture | « اغرز الوتد », Space; E drops, no button | « اغرس الوتد هنا », Enter; « ضع الحبل », E |
| M7 | the side | a fourth fact `side`, said at once | never said at the first miss: the story says it at the help ladder's second step |
| M8 | the fact names | `under · on · over` | `short · on · over` |
| M9 | when the step is done | `on` is impossible (lots); freed after two tries | done only on `on`; every miss kept |
| M10 | a measuring slide judged | « a slide with `judge` never ties by itself » | the yard's $OD$ ties at its stake AND is judged on the tie |
| M11 | what a plant leaves | ropes laid n times | a named stake that stays and becomes a point of the ground (canal 1 is the next step's reference) |
| M12 | the mission's verdict | `mission.verdict(vals)` → a 2D figure in the card, which stays open | `mission.build(vals)` → built in 3D (a road staked, the rope carried, a close shot, the road paved) |
| M13 | hooks lesson 3 does not list | — | `story.evidence(game, stageId)` (lesson 3 needs it too: its `forgeLog` is switched off) and `story.onMiss(game, stepId, n)` |

Two more, outside the engine: lesson 2 still writes « مدّادو الحبال », lesson 3 now « شدّادو الحبال »; and lesson 3
gives the coordinates (origin, axes) while lesson 2 gives none.

They agree on: stages played from `story.ground`; lesson 1's props hidden under a ground; a forge at any dock's
table; a mission on any ground; no flight without `height`; no noon without `box`; the finale after the mission when
there is no box; save and restore.

---

## The shared contract

One statement for lessons 2 and 3. Built first and alone, by the main session. A story without `ground` plays lesson
1 unchanged.

### 1. The ground of a stage

```
story.ground[stageId] = {
  points: { name: [u, v] },
  stakes: [name],
  given:  [{ seg, len }],
  lines:  [{ from, to, kind }],
  area:   [name, name, name],
  table:  name,
  steps:  [step],
}
```

| Field | Meaning |
|---|---|
| `points` | Metres, exact strings or numbers. Origin: the stage's anchor, one flat free area per dock, fixed in `Game.js`. `u` runs downstream along the bank, `v` inland. Negative values are allowed (a point behind a vertex), and all the ground a point stands on is walkable |
| `stakes` | The points that carry a stake and its letter from the start. Other points are places only |
| `given` | The lengths he is GIVEN: the register's rows (id = `seg`) and the top view's labels. Never a length the stage asks |
| `lines` | Drawn on the ground from the start. `kind`: `tape` (a boundary), `road`, `canal`. Lesson 3's `tapes`, lesson 2's roads and old track |
| `area` | A field polygon of silt and crops. Lesson 2's `field` |
| `table` | The NAME of a point: the masons' table, on any dock. Lesson 2's `[u, v]` becomes a point |
| `steps` | Played in order; a step's `id` is unique in the whole story |

**A `ground` switches off, for its stage,** every prop, stake, label, register row, top-view label and `forgeLog`
case of lesson 1 (lesson 3's table in §10.1 is the list), and their colliders. The scenery stays: ground, palms,
docks, the pyramids. Dock names are read from `story.text.docks`.

### 2. The steps

```
{ kind: 'slide', id, from, toward, seg?, target?, stake?, max, back?, judge?, plants?, between?, until? }
{ kind: 'forge', key }                       // at the ground's table
{ kind: 'mission', at }
```

| Field | Meaning |
|---|---|
| `from`, `toward` | Names of points. The rope leaves `from` along the line to `toward` |
| `max` | The farthest knot towards `toward` (the water, the end of the ground) |
| `back` | The farthest knot the OTHER way, past `from`. Absent: one way only. With it the knot is SIGNED, positive towards `toward`. This is lesson 2's `both` and lesson 3's `sides` |
| `target`, `stake` | A MEASURING slide: it ties by itself when the keys are let go on `target`; `seg` is written in the register. As today |
| no `target` | A PLANTING slide: it never ties by itself. Two buttons stand while he holds the rope: **« اغرس الوتد هنا »** (Enter and Space) plants at the knot he stands on; **« ضع الحبل »** (E) drops the rope, nothing is judged |
| `plants` | The name of the point his plant creates. It joins the ground's points, carries a stake, is saved, and later steps may name it. A new try moves it |
| `judge` | What the world does with the knot — below. Allowed on a planting slide (judged at the plant) and on a measuring slide (judged at the tie) |
| `until` | `'on'` (default: the step is done only when the fact is `on`) or `{ tries: n }` (the step ends after n judged tries whatever the facts; the story then speaks) |
| `between` | The rope is stretched to `toward`, which no knot reaches; it reads « بين العقدتين m و m+1 » and does not tie; the step is done |

**`judge`**

| `judge.kind` | Fields | What the world builds | Facts |
|---|---|---|---|
| `lots` | `n`, `truth` | his length laid n times along the line, alternating tones | n × knot against `truth` |
| `carry` | `from`, `ref: [X, Y]` | the rope laid square from `from` to the line (XY), carried to the planted (or tied) point, laid square again; a close shot on its end, under 3 s | the rope's end against the line |

- The facts have ONE vocabulary: **`under · on · over`**. The words are the story's: `story.text.fact[stepId]`, or
  `story.text.fact` for all.
- No size is written in the world.
- The engine reports the side in the log (`side: true` when the sign is not the truth's) and SAYS nothing about it.
  The sentence belongs to `story.onMiss`.
- Every judged try is logged: `{ stage, step, knot, fact, side }`. A miss stays in the log.

### 3. What the world builds

```
game.build(stageId, {
  marks:    [{ name, on: [P, Q], at } | { name, at: [u, v] }],
  segments: [{ from, to, kind: 'canal' | 'road' | 'tape' }],
  ropes:    [{ from, to, reads? } | { kind: 'carry', from, ref: [X, Y], to }],
  shot?:    name,
})
```

One primitive, saved and restored by stage. `at` on a segment is an exact fraction of it. Lesson 3's D3 is its call
with `marks` only, from `afterKey`. A judged slide and lesson 2's mission call it too.

### 4. The mission

```
story.mission = { title, lead, figure?, lines(), check(vals), step?, height?, build?, verdict? }
```

| Field | Meaning |
|---|---|
| `check(vals)` | `'ok'` or the fact of the first line that does not hold. As today |
| `step` | `true`: the lines are written one at a time. Absent: all at once, one « تحقّق », as today |
| `height(vals)` | Lesson 1 only: Zero's flight. Absent: no flight |
| `build(vals)` | Lesson 2: a `game.build` spec, carried out in the world before the card's fact, right or wrong |
| `verdict(vals)` | Lesson 3: a GeoFigure spec. The card stays open, redraws its figure true to scale with `check`'s fact under it; « واصل » closes it |
| the end | `check` 'ok' with no `story.box`: `finale()`. Noon only with `story.box` |

### 5. The story's hooks and words

| Hook | Meaning |
|---|---|
| `story.evidence(game, stageId) → rows` | The stage's evidence for its forge, read by `forgeLog` in place of lesson 1's cases |
| `story.onMiss(game, stepId, n)` | Called after the n-th missed try of a judged slide: a sentence, a register row lit, a recall line |
| `story.afterKey[key](game)` | As today |
| `story.text` | `docks`, `objective[stepId]`, `fact`, `prompt: { plant, drop }` |

Every new word of the world has its key in France's file too. One noun for the rope-stretchers in both lessons: the
owner reads it first.

### 6. Saved

`done` by step id; the log of judged tries; the planted points; what `game.build` drew, by stage. A reload restores
them all.

---

## 7. What I could not check

- No pixel: the tiles' fit is arithmetic on the CSS with an estimated glyph width; the sand, the six-line last steps
  and the verdict figure were not measured.
- The designer's scratch scripts are not in the repository; I recomputed by hand and with my own sheet-level script.
- The signature counts of §1.1.
- Lesson 2's numbers against lesson 3's.
- Whether `UseLines step` works inside `StoryCard` (C7): the prop exists in the kit, the card does not pass it.
- Nothing was played.

## Documentation Sync

This gate wrote one file, this report. No contract changed. `GAME_WORLD.md` §2ter-4 takes « The shared contract »
when the engine is built.
