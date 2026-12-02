# GATE A — `wadiya-idmajiya-talis` (4AM unit 9, lesson 4) — the DESIGN, before any code (2026-11-28)

Judged: `docs/reports/UNIT9_L4_WADIYA_IDMAJIYA_TALIS_DESIGN.md` (589 lines, read whole).
Against: `review.md` §A, `SKILL.md` §0ter, `play.md`, `defects.md` (A5, A7, D14, D15, D43), the root `CLAUDE.md`;
`npm run -s lesson:brief -- wadiya-idmajiya-talis` (run); the bank (sheets l2-001, l3-002, l4-003 opened, the shadow sheets
listed); the model as built (`missions/MissionRunner.jsx` whole, `missions/parts.jsx`, `mission.css` layout,
`missionIsle/Game.js › startMission / missionRun`, `MissionIsle.jsx › Recap / Home`, `missionIsle.css`, the model's
`world/index.js`, `lesson.pack.js`, `missions/bem2022.js`, the `plan` of `bem2020.js`); `components/GeoFigure.jsx` (head),
`kit/exact.js › tryRead`, `forgeBlocks › boxesOf`. Nothing was built, walked or played: this is a reading.

**Verdict: « back to design ».** The lesson's shape is sound (option B is the right stage; four situations of four natures;
each has a real choice and a real judgement; the mathematics is right except one number). Six defects must be corrected on
the page before a brief is written; each is small. 27 notes follow.

---

## 1. What was re-computed (by hand and by `python3`, independently of the design's script)

| Mission | Re-computed | Result |
|---|---|---|
| 1 | 1,6/1,2 = 4/3; QT = 19,5 × 4/3 = 26; PT = 28,5; 116 × 0,2 = 23,2; inverted 19,5 × 1,2/1,6 = 14,625 → 17,125, its ray lands 17,125 × 0,75 = 12,84 m from P; 15:00 stick 19,5 × 1,6/2 = 15,6 → 18,1; (19,5 + 2,5) × 4/3 = 29,33…; T at 26 → ray lands at 19,5 (the wall's foot); the 15:00 ray from T(28,5) is 12,9 m high at the wall | all as the design says |
| 2 | x/(x+7) = 3/4 → x = 21; 2,7 × 7 = 18,9; 0,9x = 18,9; x/7 = 3/4 → 5,25; inverted → x = −28; 18,9 ÷ 3,6 = 5,25; 18,9 × 0,9 = 17,01; 0,9 × 17,01 = 15,309; 21/28 = 3/4 (84 = 84); 21 + 2 = 23; a 22 m beam bears 0,5 m a side; figure: O(0,28), A(8,1 ; 7), C(10,8 ; 0) are aligned | all right |
| 3 | (30 − h)/30 = 15/20 → 30 − h = 22,5 → h = 7,5; V = 225 × 7,5 π = 1687,5π = 5301,44 → 5301; with 3,14: 5298,75; cover 4000π; 112,5 · 6750 · 562,5 · 12000; 6750π = 21205,75 → 21206; swapped → h = −10; at height 22,5 the cover's radius is 5 | all right |
| 4 | 65² − 25² = 3600, OI = 60; k = 3/5; CD = 50, AB = 30, OJ = 36, 96; leg 104; A(−15, 96), B(15, 96); 65² + 25² = **4850**, √4850 = 69,64; × 0,6 = 41,79; 111,4; 43 × 65 = 2795, 61 × 39 = 2379; C₂(−11, 0) gives OC₂ = 61 (11-60-61), B₂ = (7,75 ; 102,30) | right, **except the fact of step 11 line ② (defect 1)** |
| class test (§6) | s1 31,5 · s2 6 · s3 42,25 · s4 35 · s6 14 · s8 9 · e1 30 · e2 8,4 · e3 44 · e4 3 · e5 4,5 · e6 2,89 | all right |

`node scripts/lesson-bank-numbers.mjs wadiya-idmajiya-talis --check …` was run on every group of §4.3 **plus** the
distractors the design left out (14,625 · 12,84 · 29,33 · 9,7 · 17,01 · 84 · 12000 · 5299 · 5300 · 5298,75 · 41,8 · 4850 ·
3600) and on the class-test groups: all CLEAR. 120 and 100 collide with the bank, as the design says (it does not write them).
The design's claim about the lesson's numbers holds for this lesson's bank and the other stories.

---

## 2. BLOCKING

**1. BLOCKING — §3.4, step 11, line ② `holds`: « √5850 ≈ 69,6 ».** 65² + 25² = 4225 + 625 = **4850**, and √5850 = 76,5. The
fact is false (ledger A7), and it contradicts step 9 of the same mission, which writes 4850.
*Correction*: « √4850 ≈ 69,6 »; the test computes it, never writes it.

**2. BLOCKING — §3.4, the card: the point J is never defined, and nothing says how the board's height is read.** J exists
only in the figure's list of points. Step 8 asks « ارتفاع اللوح = OI + OJ » and step 10 asks OJ: neither can be answered
from the exam text, and an exam text that uses an undefined point is not an exam text. The equality OJ/OI = OA/OD also
needs I, O, J aligned, which is true only because (AB) ∥ (CD) and (OI) ⟂ (CD).
*Correction*: one clause in the card — « المستقيم (OI) يقطع (AB) في J » — and one line in the model copy: (AB) ∥ (CD) and
(OI) ⟂ (CD), so (OJ) ⟂ (AB): the height is IJ.

**3. BLOCKING — §2.1/§2.3: five things the design assumes of the runner are false, and none is in the delta table.**
Read in `MissionRunner.jsx`:
   - **(a) `late` data reach « المعطيات » only through a `tries` step** (`attempt` reads `r.owe`; the « أضف إلى معطياتك »
     sheet is rendered only when `step.kind === 'tries'`). Mission 1 has two late data (`vertical`, `hour`) and no `tries`
     step: they would never be added, and their runs (« شاقولية », « مستوية », « عند الساعة العاشرة ») are not tappable at
     step 1 either. The table's row 1 (« and the three شاقولي / مستوية ») contradicts the data list (« 7 data », which is
     the seven numbers). *Correction*: either no `late` in mission 1 (he underlines the conditions at step 1; the header
     then says « كلّ عدد وكلّ شرط ») — the smallest — or a new delta « a `work` check may return `owe` » (~15 lines).
   - **(b) Every sentence of the runner is PLAIN TEXT**: `ASK` (the `<h2>`), `sheet`, `fact`, `holds`, `why`, `fix`,
     `paper[].t`, `data[].text`, `goals[].text`, `plan[].text`, `marker[]`, `model[].t`. Only a `shape` part, a `Copy`
     line, a review line and a model line take `tex`. The design writes mathematics in all of them: the four cards
     (`$[PT]$`, `$(OD)$`, `$BA = 2{,}7\,\mathrm{m}$`, `$1\,\mathrm{cm}^3$`), asks (« في نصف المقطع $SOA$ ، $(IM) \parallel
     (OA)$ »), sheets (« تحقّق: $\dfrac{21}{28}$ … », « $OI^2 = OD^2 - ID^2$ »), facts (« $\dfrac{3}{5} = \dfrac{3}{5}$ »,
     « $OJ$ مقابل $OA = 39$ »), a fix (« صحّح: $\dfrac{1{,}6}{1{,}2}$ »). *Correction*: a delta B10 « mixed text »: those
     strings pass through the kit's `MathText` (the `M` of `kit/parts.jsx` already wraps it), with the walk's bidi check on
     every fact that holds a length (« 28,5 m » inside an Arabic sentence turns over without `ltr()`); or rewrite every
     such string without a fraction and with `ltr()`. Say which.
   - **(c) The `plan` step**: its items are `sit.plan` (top level), not `step.items`; its block prints `sit.goals[0].text`
     above the chips; its question is fixed: « ما الذي تبحث عنه أوّلًا / بعد ذلك؟ ». Mission 2's items are orders (« أثبت
     أنّ… », « أكتب المساواة », « أحلّ المعادلة ») and its fourth item belongs to question (ب), under the text of (ا).
     *Correction*: items as what he looks for (« توازي الحبلين » · « المساواة » · « عرض الوادي x » · « طول الجسر »); the
     plan of (ا) holds three items, the beam is question (ب)'s own step — or a 3-line delta (the step names its goal).
   - **(d) A `work` step has ONE row of choices, disabled until its boxes are full, and the boxes are checked with the
     choice.** Rows that hold « boxes, then a choice » are fine (M1 step 8, M2 step 9). Row 13 of mission 4 (« tool (هـ) +
     work » then « choice ») is three steps, not one; a `review` step's `fix` is a « كتبتُ على ورقتي » tick, never a typed
     correction (the design's wording is compatible, say so).
   - **(e) B3 does not cover the `review` step**: there the world acts through `step.scene → world.run`, which B5 turns
     off. « The figure draws both rays » (M1 step 9) needs `step.figure` read by `suspect` too. And the figure a check
     built must be rebuilt from `vals` after « أكمل من حيث توقّفت » (the snapshot keeps no figure).
   *Sizes*: with (b), (e) and the resume, B3 + B10 are nearer 150 lines than 70; B9 (one walk for four missions with
   figure choices, decimals, fractions, a plan, a review) is nearer 80 lines PER mission than 80 in all.

**4. BLOCKING — §3.1 step 4 and B4: the three candidate triangles cannot be told apart in a thumbnail drawn to scale.**
The candidates differ by 2,5 m on a minaret of 28,5 m: in a button of 150 × 100 that is **about 8 px** (Q against P, E
against W), and `GeoFigure` writes its labels at 13 units for a 360-wide drawing — about 5 px at that size (`review.md`
§B.8). The step that carries the mission's whole modelling choice would be answered by guessing. The same holds, smaller,
for the « world shows » of mission 2 step 9: a beam bearing 0,5 m instead of 1 m on a 28 m drawing is 4 px against 8.
*Correction*: no thumbnail for this step — the three triangles are shown ONE BY ONE, tinted, on the big figure (three
buttons « المثلّث 1 / 2 / 3 » that light it), or the three drawings are schematic close-ups of the wall's foot (marked
« الشكل تخطيطيّ »); the beam gets a close-up of one bank. Keep B4's thumbnails for mission 3 step 3 (a triangle with a
rectangle against two circles reads at any size).

**5. BLOCKING — §3.3 step 5, the fact of the distractor `h/SO = IM/OA`: it gives the next answer.** « من الرأس S إلى I
يوجد 22,5 cm » — 22,5 is exactly what step 6 asks in `30 − h = [ ]`, and then h = 30 − 22,5 is one subtraction. A fact
never gives the answer (`play.md` §3; ledger D15).
*Correction*: « h هو IO، لا SI. بهذه المساواة تخترق الكعكة الغطاء. » — the world draws the cake, with no number on it.

**6. BLOCKING — §3.3: 30 is on the card as the cover's HEIGHT, and the mission reads it twice as « قطر القالب ».**
Step 8's fact (« 30 قطر القالب: نصف قطره 15 ») and the classmate's `why` at step 11 (« 30 قطر القالب ») explain a 30 that
the card never calls a diameter; the only 30 he has underlined is the height. A student who taps line ③ reads a reason
that is not the one on his screen (numbers clash on one screen: H = 2r).
*Correction*: the smallest — the two facts say what is true whatever he thought: « 30 ليس نصف قطر الكعكة: نصف قطرها 15 ».
Or change the cover's height so that H ≠ 2r (new numbers go through the bank script again, and h must not equal r).

---

## 3. NOTES

### The situations and the bank

7. NOTE — §3.2 and §8.3 Q2. **Mission 2 is the bank's sheet l4-003 with other numbers**: the same wadi, the same tree O on
   the other bank, the same team of pupils, the same letters O, B, D / O, A, C, the same lengths AB, CD, BD, the same
   equation OB/(OB + BD) = AB/CD, and the same judgement (« هل يكفي لوح خشبي طوله 5 m لعبوره؟ »). l3-002 is the same on a
   river. Mission 1 names its minaret `[PT]` like l2-001. §8.3 says our own missions avoid repeating the sitting; this one
   repeats it. What mission 2 really adds is the two perpendicular ropes (the parallel to PROVE) and the bearing of 1 m.
   *Correction*: other letters and another crossing (a canal, a gully, a ravine with a rock), and one sentence in §1.4
   naming the sheets the mission prepares. The owner decides whether a mission may sit that close to a sheet that is evidence.
8. NOTE — §1.2 / §3.1. The stick stands apart from the minaret: two triangles, not one configuration. Lesson 1 made him
   SLIDE the stick's triangle onto the shadow's tip; the bank does the same with « في اللحظة نفسها ». The model copy must
   say it in one line (« أنقل مثلّث العصا حتّى ينتهي ظلّها في E »), or the equality of step 6 is a proportion of 2AM and
   not the unit's key.
9. NOTE — §3.1, the card. **The sun is not Algeria's.** Solar noon in Algiers is about 12:48 on the clock: 10:00 is 2 h 48
   before it and 15:00 only 2 h 12 after, so the 15:00 shadow is SHORTER than the 10:00 one, never 2 m against 1,2 m. A
   lesson whose third الكفاءة is « fits reality » should not carry it. *Correction*: « عند الساعة الخامسة مساءً » (the
   numbers stay).
10. NOTE — §3.1. Lesson 1 taught « the shadow starts under the apex: add the half base ». Here the 19,5 m start at « قدمها
    P » with T straight above P. One clause: « P النقطة التي تقع تحت القمّة T مباشرة ».
11. NOTE — §4.3. k = 3/4 carries missions 2 and 3, and mission 1 runs on 4/3: three missions on one ratio. Change mission
    2's (e.g. 2,4 and 4, BD 14 → x = 21 again) if a free group exists.
12. NOTE — §2.3 says « 35 of the bank's 50 sheets read a figure », §5 says 27. Counted: 27 sheets carry `statement.figure`.
13. NOTE — CLAUDE.md says the last lesson is THREE missions; this one is four plus the bank sheet, 100 minutes on the
    clocks, mission 4 alone 14 steps in 30 minutes. The design asks the owner (Q2): his word is needed before a brief.

### Choices and judgements that are decorative

14. NOTE — §3.3 step 4 (`connect`). All seven data are needed by question (ا), and `tie` only refuses a MISSING one:
    tapping every chip always passes. Seven long chips also wrap, and `Connect` draws its ties for one row. *Correction*:
    drop the step, or tie question (ب) (which needs r and the h just found, and not the cover).
15. NOTE — §3.3, the card says « دائرتها العليا تلمس الغطاء » and then asks « أكبر ارتفاع ». That the tallest cake is the
    one that touches is the modelling he should find (step 7's world shows it: « فراغ » / « يخترق »). *Correction*: remove
    the clause from the card; it becomes the datum the world adds.
16. NOTE — §3.3 step 12 and §3.4 step 12: two options, one of them refuted on the screen before (step 11 has just said « الكعكة
    لا تكون أكبر من غطائها »; 94 ≤ 96 ≤ 98 is a reading). They are sentences to write, not judgements: fold each into the
    final « حرّر جوابك ».
17. NOTE — §3.4, the « tool » choice. « تقسيم قطعة » is never right in five questions: after the first it is noise. « k »
    is named a tool in §1.4 and is not among the choices; §1.4 says « four questions », the card and the intro say five.
    Its fact (« لا يجيب عن سؤال بعدد ») is false for (ا) and (هـ), which ask no number.
18. NOTE — §3.4 step 5: the right option is the wrong one plus four words (« والترتيب نفسه »): it is found by its length.
    Ask the order as its own tap on the figure (« أين O؟ بين A و D، وبين B و C »), then one conclusion.
19. NOTE — §3.2 step 4: « لهما الطول نفسه تقريبًا » is not a mistake a student makes (2,7 and 3,6). The real ones: « لأنّ
    النقط على استقامة واحدة », « يظهر ذلك في الشكل ». §3.1 step 3: « المتوسّط بينهما » likewise.

### Told before he finds it

20. NOTE — §3.4 step 7's sheet: « CD = 2 × ID (المثلّث OCD متساوي الساقين) » gives the hidden step and its reason; nobody
    will then type 25. Sheet: « احسب CD ثمّ AB ». Step 9's sheet and shape print « OD² − ID² »: the choice of the
    hypotenuse is made for him (mission 4 is said to « give only result boxes »). Step 8's ask gives « OI + OJ ».
21. NOTE — §3.3 step 5's ask gives the triangle and the parallel (« في نصف المقطع SOA، (IM) ∥ (OA) »), though §1.3 lists
    « the triangle that carries Thalès » as a choice, and mission 2 made him justify its parallel. The second route
    (N on [OA]: h/30 = 5/20, no equation) is right and shorter: a copy that uses it must not be told it is wrong — say so
    in the model copy, or offer it as the strategy choice P3 asks for.
22. NOTE — §3.2 step 8: the sheet writes « 21/28 » and the first box asks 28 (`play.md` §4).
23. NOTE — §3.1 step 6: what a wrong RATIO box gets (1,2 over 1,6; 2 for 1,2; 22 for 19,5) is not written; the listed
    facts are all keyed on QT. One fact per box, or the boxes of the ratio are printed and only QT is typed.

### Arabic and wording

24. NOTE — « لا مستقيمان متوازيان في المثلّث OID » (§3.4 step 8): after « لا » of negation the dual is « لا مستقيمين
    متوازيين ». « عُد إلى الخطوة 3 » (§3.1 step 6): he cannot go back — « ظلّ 2 m من الساعة الثالثة ». « 30 − h هو SI: أطول
    من نصفه » (§3.3 step 6): half of what? « نصف قطر الكعكة فوق نصف قطر الغطاء » (same step): « فوق » reads as a place —
    « h = −10: لا ارتفاع سالب ». « النسبتان مقلوبتان كلتاهما أو لا » (§3.4 step 4): « اكتب النسبتين من O، بالترتيب نفسه ».
    « أيّ مثلّث يمثّل ارتفاع المئذنة؟ »: a triangle does not stand for a height — « في أيّ مثلّث تحسب ارتفاع المئذنة؟ ».
25. NOTE — §3.4 question (د): « لوحٌ بين 94 cm و 98 cm » does not say HEIGHT (the board is also 120 long, AB is 30):
    « لوحٌ ارتفاعه عن الأرض بين … ». Its two numbers and those of (هـ) stand inside questions, so they are never
    underlined: the count « 8 data » is 6 marked runs.
26. NOTE — §3.2, the card: « ووضع أوتادًا على هذه الضفّة: النقط O و B و D … » puts the tree O among the stakes of this bank,
    and A and C are never introduced. « وضع على هذه الضفّة أربعة أوتاد B و D و A و C حيث … ».
27. NOTE — §3.4 names the converse « عكس خاصية طالس »; the lesson's title in the brief is « الخاصية العكسية لخاصية طالس ».
    Take lesson 2's words when its design exists.

### Engine and screen

28. NOTE — §2.1 measures the middle column at ≈ 680 px. All four cards are over 420 characters, so `ms-root--long` applies
    (28,5rem + 16,5rem): the column is ≈ 600 px. The tallest screen (a review of four lines + the figure 260 + a two-line
    fact + the hint) is ≈ 640 px of ≈ 680 available, before the browser's bars. Say now what leaves first (the figure
    shrinks to the step's region; the paper folds).
29. NOTE — B7: both `from` and `session` are « ظلّ المئذنة » in §3.1; the real change is the sentence (« من » → « : »).
    B5: the 3D depot stays visible behind a white sheet with nothing to do — the open question 1 (the backdrop) decides
    what he sees there; without it the island is a depot that means nothing for Thalès.
30. NOTE — §5, the recap's « a rule he holds opens its tablet » (~30 lines) is not in the model, not in the delta table and
    not needed by a mission: a separate decision. Lessons 2 and 3 have no pack yet: `Recap` drops them silently
    (`loadPackPart → null`), so the recap shows lesson 1 alone until they are built.
31. NOTE — §3.2 step 7 and step 5 both answer 5,25 for two different mistakes (x/7 = 3/4; 18,9 ÷ 3,6); mission 1 has 0,2 ·
    1,2 · 2 · 2,5 on one card. Not wrong; the facts must name the operation, as they do.
32. NOTE — `Box` cuts at 6 characters: « 1687,5 » and « 17,125 » are exactly 6. B1 must keep that in its test.
33. NOTE — B1–B4, B8 and the two unlisted deltas are « changed kit »: unit 1's two missions are walked again after them
    (the design says so for B1–B4 only).

---

## 4. Checked and found right (not defects)

- The plan follows the student's path, not the three الكفاءات in order; nothing of lesson 1 is forged again; what is new
  is named (§1.3). Weights follow the bank (P1 116, P2 34, P3 14).
- Option B: every delta B1–B9 is real and needed. `num` is `/^\d+$/` and `Box` strips all but digits (B1); no figure
  exists in the runner (B3); choices print `c.text` only (B4); `startMission` calls `setStock(…, sit.kinds)` for any scene
  but `ring`, with `kinds` undefined here (B5); the grid is `repeat(3, minmax(0, 22rem))` (B6); the finale prints « من
  {session} » (B7); `GeoFigure` has no ellipse (B8); `e2e/mission.mjs` hard-codes the two card ids (B9). `tryRead`,
  `boxesOf`, `Tablet`, `MathText` exist. `missionStock` already steps aside when `scene.kind` is set.
- No step makes him place a point by an alignment nobody sees, and no length is typed blind: every alignment is GIVEN by
  the card, every typed length comes from an equality he has written.
- Each mission has a choice and a judgement with teeth: the hour and the triangle, 18,1 m under the balcony; the equation
  and the 22 m beam that is longer than the wadi and still too short; the section and the cake larger than its cover; the
  tool, the height above the whole leg, the moved hole.
- Respect: a minaret as a building, no person drawn, no money.

## 5. What could not be checked

- Lessons 2 and 3: their words, their numbers, the converse's check type (their designs do not exist yet).
- Lesson 1's groups (`world/math.js`): the repo script does not read them and the design's scratchpad script
  (`l4/l1check.py`) was not available to this gate; not re-run.
- Anything in pixels: nothing is built. Defect 4 and note 28 are arithmetic on the CSS, not measures.
- Independence from the textbook (the ironing board and the cake under a cone are classic situations): `docs/sources/**`
  is not read, by rule.
- The endless game's eight levels, the board's four stations and the memo: outlined only in the design, nothing to compute.
- The parameter shapes of the class-test check types (`thales`, `fourth`, `scale`, `thalesRatios` exist in
  `defaultTests.test.js`; their arguments were not compared with the table of §6).
