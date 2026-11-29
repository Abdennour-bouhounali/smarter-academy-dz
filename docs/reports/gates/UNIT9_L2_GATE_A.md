# Gate A — 4AM unit 9, lesson 2 `aksiya-talis` — first reading (2026-11-28)

**Verdict: « back to design ».** Five blocking defects, eighteen notes. The arithmetic of the page is right; what
sends it back is one refutation that does not refute, a rule printed on the experiment before its seal, a second key
that is the first one read backwards, a mission that does not need that second key, and a `plant` step whose answer to
the owner's refusal is not written.

Design read: `docs/reports/UNIT9_L2_AKSIYA_TALIS_DESIGN.md` (whole). Read against: `review.md` §A, `SKILL.md` §0ter,
`play.md`, `defects.md` (D16, D50), root `CLAUDE.md`; `lesson:brief`, the catalogue, the bank's tags, the old
`lesson.config.js` (its `skills` and ids only); `nilePyramids/Game.js` (`layout`, `stageData`, `openOrder`, `sendOrder`,
`checkMission`, `toNoon`, `finale`, `forgeLog`), `orders.js`, `logic.js` (head), `gestures.js`, `NilePyramids.jsx`
(`OrderCard`, `StoryCard`), `kit/forge.js`, `kit/RuleForge.jsx`, `kit/ruleForge.css`; `PYRAMIDS_WORLD_PLAN.md` §2.1, §4;
`GAME_WORLD.md` §2sexies (the architecture of 2026-11-27) and « The river asks speed calculations only »;
`core/arithmetic/thales.js › converse`; lesson 3's « Engine deltas »; the French gate's first reading.

Nothing was built, run in a browser or committed. This file is the only file written.

---

## 1. What was re-computed (independently, exact fractions)

Script: the session scratchpad `gateA/g.py`, `gateA/h.py` (signed abscissas on two lines through the vertex, gaps as
distances to the reference line, meeting points solved exactly). **Every number of the design's §5 output agrees.**

| Place | Re-computed | Result |
|---|---|---|
| Field 55 / 88 / cos 44/125 | BC = 85,8; h = 52,8; canal 1 (30, 48): gaps 24 / 24; inverse 18,75: 24 / 41,55; difference 63: 24 / 15 (55 − 30 = 88 − 63 = 25); piece 105,6 > 88; 48 behind A: 24 / 81,6; canal 2 (15, 24 beyond A): 67,2 / 67,2, PQ = 23,4; 24 on [AC]: 67,2 / 38,4 | agrees |
| H 45 / 42 / 39 | R3a 8/15, gaps 59,45 both, CD = 20,8; R3b 59,45 / 18,09; R4 D1 = 77 (11/6), D2 = 22 (11/21), CD = 71,5 both, gaps 32,3 / 18,5 on opposite sides | agrees |
| 🔁 attacks 30 / 28 / 26 | att1 0,65 even; att2 0,9 uneven (49,1 / 2,6) | agrees |
| Yard 22 / 33 | X1 I = −90u + 168v, 134,8; X2 −338u + 540v, 432,2 (0,591 / 0,606); X3 90u − 102v, 86,5; X4 parallel; att1 differences −8 / −8, 270,0; att2 8 / 8, 99,4 | agrees |
| 🔁 tiles, 9 rules | each run on R1–R4 with the design's `says` | one holds — but see B1 |
| 🧭 tiles, 8 rules | each run on X1–X4 | one holds |
| Last steps | 18/34 = 27/51 = 9/17; 23/41 ≈ 0,5610, 18/32 = 0,5625; 736 ≠ 738 | agrees |
| Tablet 🧭 | 30 × 33 = 990, 22 × 42 = 924 | agrees |
| Mission 40 / 44 / 50 | (CD) parallel; (CE) meets at −2u + 52,5v, 51,3; (CF) 4576u − 5670v, 4 685,5; 2160 ≠ 2200; OF − OB = OC − OA = 4 | agrees |
| River, 8 examples | every right value and every named slip | agrees |
| Board, class test | 6/13; 1,75 / 1,7; 560 / 544; 4/7; 8/19; 5/16; 1,8; 390 / 396; AN = 12; 133 / 132 | agrees |
| `--check` (re-run by me) | mission group, 🧭 last step, field group with 85,8 | CLEAR |

**The forge kit takes the frames**: `forge.js` and `RuleForge.jsx` map over `forge.slots` and each slot's `options`
with no fixed count; `ruleForge.css` lays out two slots by default and has rules for three and four. A 3 × 3 and a
4 × 2 frame need no kit change. A fraction with both parts typed (`{ frac: { n, d } }` of two boxes) and a line with
two choices exist. `ATTACKS_MAX = 2` as the design says.

---

## 2. The learning points — what is true (the task's point 2)

- **The catalogue holds TWO** (`lessons_4am_2026_2027.json`, entry `aksiya-talis`, `pointsToLearn`): P1 « prove two
  lines parallel **or not parallel** by the converse », P2 « the alignment and the same order ».
- **The bank holds two ids**: `4am_aksiya-talis_P1` (234 tags) and `_P2` (19 tags: 14 primary, 3 secondary, in my
  count of question lines 17). Every P2 question is an ORDER question or a parallel question on an order trap
  (l1-001 q3, l1-005 q1, l2-006 q3, l2-010 q3, l3-010 q3–q4, l4-003 q4, l4-004 q2, l4-010 q3–q5, l5-006 q3, q4, q6).
- **The brief is wrong, and its source is found**: `scripts/lesson-brief.mjs` lines 125–132 import the OLD lesson's
  `lesson.config.js` and print `LESSON_CONFIG.skills` — three sentences — numbered P1…P3 by their index. The old
  config's own ids are only P1 and P2. So the brief prints the bank's 14 order questions under the old sentence n° 2
  (« not parallel »), and « P3 — no exercise tests it » is an artefact. The designer's reading is right.
- `learning_points.lock.json` does not exist in this repository (searched the whole tree); nothing to compare.
- **What the lesson must do**: declare exactly two learning points, ids `4am_aksiya-talis_P1` and `_P2`, with the
  catalogue's wording; 🔁 proves P1 and P2, 🧭 proves P1; the trainer kinds `tartib`, `mawdi`, `arba` and the class
  test's e4, t1 carry P2; run `npm run validate:lessons -- --strict` right after the written world (D50). The sitting
  CAN prove both points. Fix the brief to read the catalogue's `pointsToLearn` (it fails the same way for lesson 3).

---

## 3. Blocking defects

### B1 — 🔁, round R4 and tile S1: the third-ratio rule is not refuted for a student who reads « the same order » as the bank writes it

- **Place**: §3.1, round R4, tile S1 « النقط بالترتيب نفسه على المستقيمين », table row « E2 · S1 — R4-D₂ ».
- **What is wrong**: in R4, C is beyond A (O, A, C) and D₂ is BETWEEN O and B (O, D₂, B). Read as the bank asks it
  (« هل النقط A ، B′ ، B مرتبة بنفس ترتيب النقط A ، C′ ، C ؟ »), the two orders are NOT the same. So his rule
  E2 · S1 says « not even », the world shows « not even », and the rule AGREES. The design counts it as refuted only
  because `thales.js › converse` computes `sameOrder` as « same SIDE of the vertex » (`sign(kb) === sign(kc)`). The
  mirror would tell him « your rule says even » about a case where his own sentence says the opposite. No other round
  refutes E2 · S1: the wrong rule survives on his reading, or is refuted by a meaning he did not write.
  This is also the French gate's note come back (« the tile: both on the side of A and B, or both on the other side
  of O »).
- **Smallest correction** (either):
  1. Put R4 inside the triangle: k < 1, so the rope's second landing is in the same literal order. On H (45, 42, 39):
     OC = 15, CD = 13, D₁ at 14 (1/3, even), D₂ at 2 × 15 × 3/5 − 14 = 4 (4/42 = 2/21, uneven); C between O and A,
     D₂ between O and B. `--check 45,42,39,15,13,14,4`: CLEAR (run). (15 is also AP: pick another k if the pair
     matters — 36, 31,2, 33,6, 9,6 also works.)
  2. Or word S1 by sides (« C و D كلاهما من جهة A و B، أو كلاهما من الجهة الأخرى لـ O ») and keep « بالترتيب نفسه »
     for the tablet.
  With (1), E1 · S3 keeps R2 and R3a as its refuting cases.

### B2 — 🔁's experiment prints the right tile on every round, before the seal

- **Place**: §3.1 « The experiment `stake` / `plant` »: the world « writes the two quotients unevaluated
  « OC/OA ، OD/OB » with their lengths ».
- **What is wrong**: slot 1 of the frame asks WHAT is compared — the two ratios from the vertex, the third ratio, or
  the differences. The sheet answers it four times before he writes anything: it shows exactly tile E1's two
  quotients and no other. Withholding « = » does not help; the choice of quantities is the half of the rule the
  third-ratio round exists for (`review.md` §A.4; the task's « labels of the kind `stake` included »).
- **Smallest correction**: on 🔁's sheet the figure carries LENGTHS only (OA, OB, AB, OC, OD, and CD where it is
  exact). The mirror forms the quotients of HIS rule when it applies it. In `extend` the two quotients may stay: 🔁
  is sealed by then.

### B3 — The two keys are one rule read in both directions; 🧭's frame has one live wrong rule

- **Place**: §1.4, §2.2 last paragraph, §3.2 tile frame.
- **What is wrong**: 🔁 is forged as « even EXACTLY WHEN both parts hold » (the frame's own semantics, §3.1). Its
  evidence already holds unequal ratios that are uneven (his inverse and difference misses, R4-D₂). So when 🧭
  opens, his sealed sentence already says « unequal ratios, same order ⟹ not at one width ». §2.2's « K1 does not say
  what happens then » is contradicted by §3.1. In 🧭's 4 × 2 frame: R3 (differences) was refuted in forge 🔁 (E3);
  R4 (« the lengths OC and OD ») and the whole column Q2 (« they meet when … are EQUAL ») are rules nobody holds
  (`review.md` §A.3: « the wrong rules students really hold »). One wrong rule is left: rounding. A student picks
  R1 · Q1 at once; nothing is forged.
- **What IS new in this key** and has no tile of its own: the comparison must be EXACT (the bank's l3-004, l3-007);
  the reason is a proof by contradiction.
- **Smallest correction**: say in §1.4, in one sentence, what 🧭 states that 🔁's sealed sentence does not, and cut
  the frame on that: slot « how we compare » [the exact values or the cross products ✓ · rounded to 0,1 · « close
  enough »], slot « what » [the two ratios from O ✓ · one ratio and the third]. Drop R3, R4 and Q2. Each wrong rule
  needs its computed case (X2 serves the rounding). If no honest second frame exists, say so and propose ONE key
  with two last steps and a mission in two proofs, as France's design did — the owner then decides on « the mission
  needs both keys ».

### B4 — The mission does not need 🧭, and the world cannot show its verdict on (CF)

- **Place**: §4, lines 2–4 and « The world's verdict ».
- **What is wrong**:
  1. Line 2 writes « OD/OB = OE/OB = [ ]/[ ] »: the card tells him D and E share a ratio and F does not. Line 3
     offers two roads, (CD) and (CE). F never competes: the difference rule (4 = 4) and the rounding (1,08 ≈ 1,1)
     cannot lead him to pave (CF). Line 4 is a two-way choice under a quotient he has just typed, decided by 🔁's
     own « exactly when ». Played with 🔁 alone, the mission is won.
  2. (CF)'s verdict is a sentence, not a sight: its gaps to (AB) are 81,49 m and 80,72 m; the meeting point is
     4,7 km away, outside the world (`PLAY` is 1 210 m long). D (55) and F (54) stand ONE metre apart on the same
     ray: two stakes and two labels on top of each other, two roads that cannot be told apart.
- **Smallest correction**: three separate quotients (OD/OB, OE/OB, OF/OB); line 3 a choice among THREE roads; line 4
  the reason (CF) is refused. Numbers that keep the difference trap and can be SEEN, for example OA = 24, OC = 36,
  OB = 60, OD = OE = 90, OF = 72 (1,5 against 1,2; 36 − 24 = 72 − 60 = 12; `--check`: CLEAR, run; D and F 18 m
  apart; (CE) meets (AB) at 71,6 m; the gap rope from C is about 7 m too long at F). The verdict of the road he
  chose is the stage-1 law — the same rope carried to the other end — not a meeting 400 m away. The rounding trap
  stays in 🧭's last step, where it is.

### B5 — The order `plant`: the design does not answer the owner's refusal, and « even » cannot be seen as written

- **Place**: §2.1 steps 2 and 4; E2.
- **My decision on « blind »**: what he types CAN be computed from his screen. He holds lesson 1's direct property:
  if the canal runs along (BC), then AN/88 = 30/55, so AN = 48 — a necessary condition he computes, and the world
  answers whether it was enough. The line (AC) and the vertex A are in sight. It is not the refused step. **But
  three things the design must write, and does not**:
  1. **What is on screen while he types**: the record (55, 88) and the rope's reading (30, then 15) inside or beside
     the order card. `OrderCard` today shows one question and one box.
  2. **The help.** A student who does not think of the proportion has no way forward: the facts carry no size, the
     step ends only on « even ». That is trial and error with a typed number — the thing refused. Write the help
     ladder of this order (for example: the recall card shows lesson 1's 📐 tablet after a second miss; never the
     number).
  3. **How « even » is SEEN.** « The two ropes read the same (24 and 24; no size is written in the world) »
     contradicts itself. Two ropes 47 m apart in perspective cannot be judged equal by eye, and a near miss (47:
     24 against 24,5) cannot be judged unequal. Write the mechanism: the SAME knotted rope is carried from the
     canal's first end to its second and reaches the bank exactly, stops short, or lies slack (lesson 1's « fits ·
     gap · overhang » look, amber and violet), with a close shot on its end — or the existing top view (`toggleTop`).
- **Also**: `plant` (a number AND a side, two facts) and `meet` (no number) break the world's written law « ONE
  order: every order is one number, one of three facts » (`PYRAMIDS_WORLD_PLAN.md` §2.1, `orders.js` header). That is
  the owner's « go », or see §5: by the same law (« what the rope reaches, he measures ») N is on the ground and
  within the rope's reach, so the step can be a SLIDE.

---

## 4. Notes

**The keys and their words**

- **N1 — Tablet 🔁, line 2** « النسبتان من نقطة التقاطع وحدهما تكفيان » reads « the two ratios alone are enough »
  and denies the order. Write: « نقارن النسبتين من نقطة التقاطع فقط؛ النسبة الثالثة لا تُثبت التوازي ».
- **N2 — Tablet 🔁, second `math` line** « 15/55 = 24/88 ⇒ (PQ) ∥ (BC) » states the misconception on the very canal
  where 24 on [AC] failed with the same equality. Drop the arrow or write the order beside it.
- **N3 — « one width » and « ∥ »**: the tiles say « تجري (CD) على عرض واحد من (AB) », the last step proves
  « (EF) ∥ (GH) »; nothing joins the two. On the 2D sheet the lines are mathematical lines: the fact can say
  « الحبلان متساويان: (CD) و (AB) متوازيان » (known since 1AM, it is not the rule) and the frame can say « ∥ », as
  France's did. « على عرض واحد من » is also odd Arabic for a line (« على بُعد واحد من » is the usual phrase): a noun
  for the owner to read before it spreads (`play.md` §3, D25).
- **N4 — Arabic agreement in 🧭's tiles**: slot 2 « غير متساويين · متساويين » is masculine dual; with
  « النسبتان » it must be « متساويتين ». Give every tile of slot 1 one gender, or let `ruleText` and the chip agree.
- **N5 — Arabic**: the fact « متقاربتان ليست متساويتين » → « النسبتان المتقاربتان ليستا متساويتين ».
- **N6 — 🧭's last step**: the French gate's note is half answered. Add the converse as the WRONG reason for « not
  parallel » (« حسب الخاصية العكسية لخاصية طالس »): its name is on tablet 🔁 by then. The option « الفرقان
  مختلفان » has no fact written (it is true here, 18 against 14, and the wrong reason: X4 has unequal differences and
  parallel lines). Line 3 asks two products in one line (`play.md` §3: one line, one thing).
- **N7 — `KIND_TEXT.stake`** (the experiment's title, lead, buttons, facts) is not written in the design, so §A.4
  could not be checked on it. Write it with the forbidden words of §9.2.
- **N8 — R3's prediction** is made after both stakes are on the sheet: with C beyond O and D on B's side the answer
  is read by eye. Acceptable (the lesson is the contrast with R3a), but say the prediction is asked before D is
  drawn, on the two lengths.

**Numbers**

- **N9 — 85,8 is shown and not listed**: refuting E2 · S3 on R2 needs PQ/BC = 23,4/85,8 in the mirror. §2.1 says BC
  is « never asked », the table of screens omits it. (I ran the field group with 85,8: CLEAR.) The third-ratio tiles
  on rows where CD is irrational (the difference miss, R3b) need a `tests` hook or a stated display.
- **N10 — one evidence column, one number twice**: 24 is AQ (R2) and OC (R3); 30 is AM, the yard's OC, the attack
  figure's OA and att2's OC; 22 is OD₂ and the yard's OA; the mission's 55 and 44 are the field's 55 and half its 88.
  Only « 22 ; 42 » is disclosed.
- **N11 — the river**: « ≤ 72 shown » against 77, 75, 561, 531, 440 in its own examples. State the real limit.
- **N12 — the board, station 5**: 1,75 and 1,7 round to 1,8 and 1,7 — not equal: the pupil's rounding traps nobody.
  Take two ratios that round alike.

**The engine — real, needed, honestly sized?** (the advice is §5)

- **N13 — E5 is incomplete**: `finale()` is called only from `checkBox`. Without a box, a mission that ends « ok »
  goes to `toNoon` and the story never ends. E5 must end the story after the mission. Lesson 3 needs the same.
- **N14 — two deltas are not listed**: (a) `forgeLog(stageId)` is hard-coded on lesson 1's Thalès cases for each
  stage: the field's placements with their gaps and the yard's stakes need a story hook; (b) the mirror must DRAW a
  stake case (two secant lines, stakes, gap ropes or the meeting) for the evidence lines, refutations and attacks —
  lesson 3 lists the same piece for its kind (D6, ~80 + 60); lesson 2 lists none.
- **N15 — the mission card**: `StoryCard` shows all lines at once, has one « تحقّق », and `checkMission` closes the
  card before the world acts. §4 and §8 assume « one line at a time » and a world verdict on line 3 alone. Say which;
  the first is another delta. Line 3 holds two coupled choices (the road and its letter): one is enough.
- **N16 — stage 1's ground**: the masons' table stands at (A + 5, A + 7), inside the small triangle A P Q of canal 2
  (A ≈ (66,8 ; −21,4), P ≈ (81,2 ; −25,6), Q ≈ (81,2 ; −2,2), table (71,8 ; −14,4)). Canal 2's two gap ropes are
  67 m long and cross the whole field and canal 1. A canal « at one width from the bank », 67 m from it and outside
  the field, is a thin story: measure it against canal 1, or say why the farmers want it there.
- **N17 — E3 has no ground**: the yard's ropes meet at −90u + 168v, 135 m from the well, 168 m along one road. Dock 2
  holds the pyramid's base (99 m, x 20–120, z −175 to −275) and 80 m between it and the field. The mission's 51 m and
  4,7 km have the same problem. §9.3 admits it was not measured.
- **N18 — sizes**: E2 at ~200 leaves out the card's side token, the restore from the save, the removal of a missed
  canal and the walk player: nearer 300. E4 at ~120 is the same change lesson 3 sizes at ~180 + 100. E1–E5 are nearer
  800 lines than 590 as written — and about 450 with §5's advice.

---

## 5. The 3D deltas — what is shared with lesson 3, what lesson 2 can do without

### (a) The same change in both lessons — build ONCE, before either lesson, by the main session

| Lesson 2 | Lesson 3 | The one contract |
|---|---|---|
| E4 (a stage's steps and ground figure from the story) and E1 (the field from the story) | D1 (a stage played from the story's ground) | `story.ground[stageId] = { points: { name: [u, v] }, given: { seg: len }, steps: [...], table?: [u, v] }` — lesson 3's shape. Metres on the dock's flat ground, exact strings. Lesson 2's « vertex, lines, signed abscissas » is computed into points in the lesson's own `math.js`. The steps list takes `slide` (from and toward named points, a point may lie beyond a vertex), `order`, `forge` (at ANY dock: lesson 3 seals at the plateau, which `stageData` cannot do today) and `mission` at a point. The field is the same contract on stage `field` plus one flag to draw its green polygon: E1 disappears as a delta. |
| E5 (a mission without height) + E3's reuse (`mission.verdict(vals) → tracks`) | D4 (`mission.build(vals) → { marks, ropes }`) | `mission.build(vals) → { marks: [{ name, at }], segments: [{ from, to, kind: 'canal' \| 'road' \| 'rope' }], ropes: [{ from, to, reads?, carry? }] }`, drawn by ONE world primitive, saved and restored. No flight without `height`; no noon without `box`; **the finale after the mission when there is no box** (N13). |
| E2's drawing (plant a stake, dig a canal, lay ropes) | D3 (`game.plant(stageId, [{ name, at }])`) | the same primitive as above: `game.build(stageId, { marks, segments, ropes })`. D3 is its call from `afterKey`; E2 and D4 are its calls from a step and from the mission. |
| E2's judgement, if `plant` becomes a slide (below) | D2 (`slide.compare` → `orders.js › order(kind, knots, truth)`) | `slide.compare = { order: kind, truth }`: when he plants the rope's end, the world judges his knot (signed by the way he slid) and builds what it means. Lesson 3's facts are `under · on · over`, lesson 2's `even · short · slack`. |
| N14 (a) the forge's evidence | (lesson 3 needs it too: its stages are not Thalès cases of lesson 1) | `story.evidence?.(game, stageId) → rows`, read by `forgeLog` before its own cases. |

Not shared: lesson 3's `slide.between` and its drawings (lots, stone, plan side); lesson 2's gap rope; the 2D kinds
(`stake`, `construct`), each with its own mirror drawing.

### (b) Lesson 2's own 3D deltas — could it do without?

- **E1 — the field's own numbers. Yes, at no cost once (a) exists**: it is the ground contract on stage `field`.
  Without (a) it could reuse lesson 1's field (63, 72): cheap, but the numbers are lesson 1's — not advised.
- **E2 — the order `plant`. The typed order, yes; the verdict, no.** Stage 1 must give its fact: the French gate
  refused a dock played as scenery. But the step can be played with the gesture that exists: he takes the rope at A
  and SLIDES it along (AC) — towards C or behind A, so the side is the way he walks, not a button — and plants the
  stake on the knot he computed (48; 24). This is the world's own law (« what the rope reaches, he measures »), it is
  lesson 3's D2, and it needs no new card, no side token, no change to « one order, one number ». What it costs: the
  inverse error 18,75 falls on knot 19 (still uneven) and 105,6 is stopped by the rope's `max` at C. What stays to
  build is the canal's segment and the carried gap rope (about 100 lines on the shared primitive).
- **E3 — the order `meet` and the prolonged ropes. Yes: cut it.** The designer's own first cut, and I advise it
  against his recommendation. Concretely: stage 2 is the two slides (OC = 30, OD = 42), then the SAME verdict as
  stage 1 — the gap rope carried from C's end to D's end is 2 m too long (7,97 against 5,98): « المساران يقتربان من
  جهة طريق النهر ». The question « do they meet, and where? » is then asked ONCE, as round X1 of the `extend`
  experiment, on the sheet, where 135 m and 432 m can be shown by drawing the lines out and shrinking the figure —
  true geometry, in sight, which 3D cannot frame at dock 2 (N17). The design's law holds as it wrote it: « the gap
  measured at two places », one mechanism for the field, the yard and the mission. `thales.js › meet` (E8) stays for
  the sheet and the lab. Saved: ~150 lines, the camera work, and a second new order.
- **E4 — the yard from the story. No**: the face is isosceles (the designer's argument in §2.2 is right). It is (a).
- **E5 — the mission without height. No**: tiny, and it is (a).

With this, lesson 2 adds to the shared work only the gap rope and its three facts.

---

## 6. The French gate's first reading — did anything come back?

| French point | Here |
|---|---|
| BLOCKING 1 — the mission needs the lesson (a post on the wrong side) | answered for 🔁 (E, line 3); NOT for 🧭 (B4) |
| BLOCKING 2 — what he holds at each forge; dock 1's own canals as rounds | answered (§2 table; R1, R2; X1) |
| BLOCKING 3 — numbers clash once a quotient is on screen | answered on the mission (1,1 and 1,08 against 40–55); N10 lists repeats elsewhere |
| BLOCKING 4 — computed values shown were not checked | answered, except 85,8 (N9) |
| note — « not parallel » written in a last step, the converse as the wrong token | half: the token is missing (N6) |
| note — the third-ratio error needs a case | a case exists, but it does not refute on the bank's reading (B1) |
| note — the tile « both on the side of A and B, or both beyond O » | came back (B1) |
| note — no replay of the river steps | answered (docks 3 and 4 off the route) |
| note — the mission's world verdict named | named; not visible for (CF) (B4) |
| note — no spirit level; the gap at two places | answered in principle; how it is seen is not written (B5.3) |
| note — ONE law for the kind and the lab | answered (`converse` + `meet`) |

## 7. The owner's standing rules for this unit

- **No point placed by an unseen alignment, no length typed blind**: `plant` is not that step, on three conditions
  the design must write (B5).
- **A 2D experiment mathematical, professional, attractive; gestures few and unambiguous**: `plant` asks one side
  button and one prediction a round, four predictions in all; the swinging rope of R4 is a real compass arc. Good,
  once B1 and B2 are answered. `extend` asks one three-way prediction a round. Good.
- **The river asks one bare calculation per buoy**: yes — no letter, no figure, slips that are real (N11 apart).
- **The final mission needs both keys**: no (B4, and B3 before it).

## 8. What I could not check

- Nothing was rendered: the width of any Arabic line at 1366 × 768, whether tablet 🔁 fits four lines, whether the
  mission card with four lines, a lead and a figure fits without scrolling.
- The designer's scratch script and `crossgroups.py` were not read; I re-computed with my own script instead. I re-ran
  `--check` on three groups only (mission, 🧭 last step, field).
- The 3D sizes in §5 are read from the code, not measured by building.
- Lesson 1's forges and experiments were read at their heads only (the frame of forge 1, `forgeLog`); I did not
  compare lesson 2's numbers against every number of lesson 1.
- The bank's 50 sheets were read through their tags and the 17 P2 question lines, not sheet by sheet.
- Lesson 3's design was read for its « Engine deltas » and its route only.

## Documentation Sync

This report is new. No other document was changed: a gate reads, it does not edit. When the design answers it, the
answer goes in the design page (« Gate A, answered »), as the unit's other pages do.
