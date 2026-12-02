# GATE A, second reading — `wadiya-idmajiya-talis` (4AM unit 9, lesson 4) — the design v2 (2026-11-28)

Judged: `docs/reports/UNIT9_L4_WADIYA_IDMAJIYA_TALIS_DESIGN.md` v2 (655 lines), read as a new design: §1.3–§4 and §7–§8
whole, with its table « Gate A, first reading, answered ». §5–§6 (the model's parts, the satellites) were not read again.
Against the same references as the first reading (`UNIT9_L4_GATE_A.md`), `MissionRunner.jsx` again for the `tries` path,
`missionIsle/Game.js` (its 18 uses of the depot), `nilePyramids/scenery.js` (its exports), and — new — the designs of
lessons 2 and 3, which now exist (`UNIT9_L2_AKSIYA_TALIS_DESIGN.md`, `UNIT9_L3_INSHAAT_TALIS_DESIGN.md`; grepped for
names and numbers, not read whole). Nothing is built: this is a reading.

**Verdict: « go ».** No blocking defect. The six blocking defects of the first reading are gone, and the reshaped missions
match what the runner does. The fixes created eleven smaller defects of the kinds this reading was asked to look for; each
has a one-line correction, given below with its numbers already computed and run through the bank script. **Notes 1 to 11
are conditions of the « go »: the design page takes them in, and the build briefs carry them.** Notes 12 to 19 are for the
briefs only.

Why none is blocking: none changes a mission's structure, a step kind or an engine delta; each is a sentence, a condition
or a number whose replacement is written here; and the design's own new rule (« a test refuses a fact that writes a later
step's value ») catches three of them at the first run.

---

## 1. Re-computed in v2

| Mission | Re-computed | Result |
|---|---|---|
| 1 | unchanged numbers under new letters (K, S, L, E, W); 19,5 × 1,6 = 31,2; the June sun at Algiers (noon ≈ 12:48): 10:00 ≈ 52°, 17:00 ≈ 35° — the 17:00 shadow is the longer one | right |
| 2 (new) | cos = SH/SE = 0,75; HE = √15,75 = 3,969; SM = 6 × 10,5/4,5 = 14; EM = 8; F = 9,369; M = (9,260 ; 6), N = (21,860 ; 6), MN = 12,6; 6/(6+x) = 5,4/12,6 = 3/7 → 32,4 + 5,4x = 75,6 → x = 8; `6/x` → 14; inverted → −24/7; 6 not distributed → 12,89; 5,4 + 6 = 11,4; SK = 10,5, HK = 6; 8 + 1 = 9 = 3 × 3 | right |
| 3 (new numbers) | (26 − h)/26 = 15/20 → h = 6,5; second route 5/20 = h/26 → 6,5; V = 1462,5π = 4594,58 → 4595; π = 3,14 → 4592,25; cover 10400/3 π = 10890,85; 900 × 6,5 = 5850π = 18378,3; 97,5 · 487,5; diameter in the equality → h = −13; the cover's radius at h = 6 is 15,38 (a gap), at h = 7 it is 14,62 (pierces) | right |
| 4 | as the first reading; √4850 = 69,64; 69,6 × 0,6 = 41,76 | right |

Bank script, run on v2's groups and on the distractors: all CLEAR (`6,5.4,12.6,8,14,4.5,10.5,9,3,0.5` ·
`32.4,75.6,43.2,12.89,11.4` · `26,20,30,15,6.5,19.5,1462.5,4595,4594,4592,4592.25` · `10400,3,10891,97.5,5850,18378,487.5`).

## 2. The six blocking defects of the first reading

| # | Was | In v2 |
|---|---|---|
| 1 | √5850 | gone: « √4850 ≈ 69,6 », and line ③ now has its own `holds` |
| 2 | J undefined | gone: the card defines J; the model copy proves the height is IJ |
| 3 | five false assumptions about the runner | gone: no `late` datum outside a `tries` step; B10 for the sentences; the plan is `sit.plan` under `goals[0]`; one row of choices per step; review figures and the resume inside B3. One call is still unguarded (note 12) |
| 4 | thumbnails 8 px apart | gone: mission 1 step 4 is a choice in words beside the one big figure (L and E 21 px from K and W); the beam is gone; mission 3's three panels differ in outline |
| 5 | a fact gave 22,5 | gone in mission 3. The same kind of defect stands in four other facts (note 4) |
| 6 | 30 as height and as « diameter » | gone: the mould is given by its diameter, the cover is 26 high |

---

## 3. NOTES that condition the « go » — into the design page, then into the briefs

**1. NOTE — §3.4 steps 5, 13 and 14: mission 4's two yes/no questions are never answered by HIM.** For (ا) he picks the tool,
types two ratios and says where O is; then « the world draws the board level ». For (د) he types two products and the world
tilts the board, with the fact « النسبتان مختلفتان ». Both conclusions are then PRINTED in the final sentence. v1 let him
conclude; the fixes of notes 16 and 18 removed it. A mission whose card asks « هل اللوح أفقيّ؟ » twice must let him say so.
*Correction*: step 5 becomes « boxes then one row » or gets a step after it — « إذن: » « $(AB)$ يوازي $(CD)$ » · « لا
يوازيه » · « لا يمكن الحكم »; step 13 ends on a row « يبقى أفقيًّا » · « لا يبقى أفقيًّا » · « لا يمكن الحكم » (boxes then
choices: the runner's shape), and the world tilts the board AFTER his choice, whatever it is; step 14's sentence leaves
« أفقيّ / ليس أفقيًّا » to him.

**2. NOTE — §3.3 step 5: the late datum is told after his FIRST try.** `owe: 'touch'` comes back with any try that leaves a
gap, and its sheet reads « أضف إلى معطياتك: أكبر كعكة تلمس دائرتها العليا الغطاء ». A student who tries h = 2 is told the
conclusion before he has seen a cake pierce the cover. Note 15 of the first reading asked for the reverse.
*Correction*: the try returns `owe: 'touch'` only when `ctx.vals.<id>` already holds one gap and one pierce (the try that
completes the pair); `ready` stays « `touch` added ».

**3. NOTE — §3.3 and §4.2: mission 3 now runs on mission 1's pair.** H = 26 and SI = 19,5 (ratio 3/4) are mission 1's
LS = 26 and LE = 19,5 (ratio 4/3) — the same triangle, and lesson 2's design holds « 26 … 19,5 » on one line too (its
attack: AB = 26, OC = 19,5). « Four missions, four ratios » (§4.2) counts 4/3 and 3/4 as two.
*Correction* (computed, bank script CLEAR on `34,20,30,15,8.5,25.5,1912.5,6008,13600,7650,24033,637.5,127.5`): the cover
is **34 cm** high. h = 8,5; SI = 25,5; second route 5/20 = h/34; V = 1912,5π ≈ 6008 cm³ (π = 3,14 gives 6005,25); cover
13600/3 π ≈ 14242; the diameter error 7650π ≈ 24033, larger than the cover; r not squared 127,5; the third 637,5; the
diameter in the equality gives h = −17; tries: h = 8 leaves a gap (the cover's radius there is 15,29), h = 9 pierces
(14,71). « 1912,5 » is six characters. The truncation distractor disappears (6008,3 rounds down): drop it.

**4. NOTE — four facts write an answer** (the design's own rule, §3 conventions; `play.md` §3):
   - §3.2 step 7, x = 14: « $14$ هو $SM$ كلّه، و $SE = 6$ منه » — step 8 asks `SM = [ ]`, whose answer is 14, and 14 − 6 is
     the step's own answer. *Correction*: the world's sentence alone — « بهذا الطول يتجاوز الأنبوب فتحة الحوض ».
   - §3.1 step 7, a wrong sum: « $2{,}5 + 26 = 28{,}5$ » is the answer. *Correction*: « اجمع من جديد: $KL + LS$ ».
   - §3.1 step 6, the ratio upside down: « … مثل $\dfrac{1{,}6}{1{,}2}$ » writes the two boxes. *Correction*: « في
     المثلّثين، الارتفاع فوق الظلّ في الطرفين ».
   - §3.3 step 9: « $4594{,}58\ldots$ تُدوَّر إلى الوحدة الأقرب » (it falls away with note 3).

**5. NOTE — three right options are found by their FORM** (first reading, note 18, again):
   - §3.1 step 4: only the right option carries a clause (« حيث $(LE) \parallel (KW)$ »). *Correction*: three bare names.
   - §3.3 step 6: three options, two of them right, and only the right ones carry « with $SI = 26 - h$ » / « with
     $AN = 20 - 15$ » — which also tells the hidden step. *Correction*: four bare equalities — the two right ones,
     `\dfrac{h}{SO} = \dfrac{IM}{OA}` and v1's `\dfrac{SI}{IO} = \dfrac{IM}{OA}` (« $IO$ قطعة، والضلع من الرأس هو $SO$ »);
     SI = H − h is his to write at step 7.
   - §3.4 step 5: the right place of O is the longest option; with note 1's conclusion row this step can go, the order
     being said by the card (« متقاطعتان في $O$ ») and written in his sentence.

**6. NOTE — §3.2: 6 stands twice on the screen**, as the datum SE = 6 m and as the answer HK = 6 m of question (ب); a
student who copies a number of the card into `HK = [ ]` is right. *Correction* (bank script CLEAR on
`6,5.4,12.6,8,14,4.8,11.2,6.4,9,4`): **SH = 4,8 m**. Then SK = 11,2 and HK = 6,4; the classmate's width 11,2 is still
longer than the slanted pipe of 8; nothing else moves (x = 8, SM = 14). The figure: H–E = 3,6.

**7. NOTE — §3.2 step 11: the pieces divide exactly (9 = 3 × 3)**, so « how many pieces » is a division with nothing to
judge, and §1.4 names it a judgement. *Correction*: pieces of **4 m** — 9 ÷ 4 = 2,25, he buys 3; « قطعتان » (rounding
down, the real mistake) gets « $2 \times 4 = 8 < 9$ : ينقص متر »; « 2,25 قطعة » gets « لا تُباع ربع قطعة ».

**8. NOTE — §3.2 steps 9 and 10: the classmate's copy comes after his own answer.** He has just typed HK = 6 (6,4), so line
③ is found by comparing with his sheet, not by the fact the mission is built on (a slanted pipe cannot be shorter than the
canal is wide). *Correction*: the review stands BEFORE step 9 (the copy answers (ب) first; « هذا ما كتبتَه » becomes « الحساب
صحيح »), then he computes SK and HK himself. The same order would sharpen missions 1, 3 and 4; it is asked here only.

**9. NOTE — §3.2 step 8 asks `6 \times 12{,}6 = [ ]` again**: 75,6 is the second box of step 6 and is on « ورقتي ».
*Correction*: two boxes — `SM = [ ]` and `5{,}4 \times SM = [ ]` — and the fact compares with his own line.

**10. NOTE — §3.4 steps 7 and 9: a whole box cannot take the distractors the table lists.** `Box` strips everything but
digits: « 69,6 » becomes 696 and « 83,3 » becomes 833, and their facts never fire. *Correction*: `OI` and `AB` are `dec`
boxes (B1).

**11. NOTE — §8.2 and §4.3 say lessons 2 and 3 have no design: they have one now.** Checked here: the converse is named
« الخاصية العكسية لخاصية طالس » in lesson 2, as v2 writes it. Not checked: the numbers — lesson 2 uses 39 (AB = 39 with
45 and 42, cos O = 3/5; `□/39 = 5/13`), 26 with 19,5, and 65; lesson 3 uses 6,5 and 65. *Correction*: run this lesson's
groups against both designs' number tables before the briefs, and say the result in §4.3.

## 4. NOTES for the briefs only

12. NOTE — B3/B5 and the `tries` step. `attempt` calls `world.run(r.scene, r.sceneOpts)` whatever the step returns, and
    `missionRun` reads `spec.ring` at once: a try that returns a `figure` and no `scene` throws. It also maps `r.lines`.
    The brief says: the three paths (`submit`, `attempt`, `suspect`) call `world.run` only when a scene exists; a try
    returns `lines` (may be empty) — and what a try writes on « ورقتي » (suggested: « h = 6: فراغ », « h = 7: تخترق »).
13. NOTE — B11. « The depot is not built » touches 18 uses of `this.depot` in `missionIsle/Game.js` (the robot's spot, the
    camera, `clearSim`, `clearPlot` on leaving): 70 lines is short; and `nilePyramids/scenery.js` is the file §2.2 calls
    unvalidated and under edit. Its exports exist today (`makePhysicalSky`, `makeGround`, `makePalm`, `makeStepPyramid`).
    The brief names who owns that file while lessons 2 and 3 are built, and unit 1's missions are walked after B11 too.
14. NOTE — §3.3 step 6: say what the section shows when he chooses the equality — the cake at its touching height, with
    no number on I, M or h (not his last try).
15. NOTE — §3.4 data: « $OA = OB = 39$ » and « $OB = 43$ » would both stand in « المعطيات ». The texts of `OB2` and `OC2`
    start with « بعد تغيير الثقب: ».
16. NOTE — §3.3 step 10 and step 8: the sheet writes the formula with its ⅓ (and π r² h), so the « third forgotten »
    distractor is answered before it is made. Sheet: « اكتب حجم الغطاء بدلالة $\pi$ ».
17. NOTE — §3.2 step 9's sheet (« احسب $SK$ ثمّ $HK$ ») gives the step question (ب) hides. Sheet: « احسب عرض القناة »,
    the two boxes keep their labels.
18. NOTE — §3.2 step 7: the listed 12,88… cannot be reached once step 6 is right; its fact (« عُد إلى سطرك ») is the only
    one left that sends him back. Any x gets the world's sentence (the pipe stops short of M, or passes it).
19. NOTE — the card of mission 2: « هذه الضفّة » comes before anything says whose bank it is. « الضفّة القريبة » and
    « الضفّة البعيدة » all through. Mission 1 step 5 must not print 2,5 beside L when L appears at step 4.

---

## 5. Checked and found right in v2

- Mission 2 is a new situation, not l4-003: the vertex on his side, the banks as the parallels, the unknown a piece of
  [SM], the width a second use of the same configuration; S, E, M / S, F, N are given aligned by the card — he places
  nothing by sight, types nothing blind. Its figure is to scale and its points are consistent (S, F, N aligned).
- Mission 3's `tries` step is what the runner's `tries` does (whole numbers, `max`, `ready`, `owe`, the late datum with no
  run in the paper), and no whole try lands on the answer.
- Every step can be answered from its own screen; every row is one step of one runner kind.
- The delta table is now complete and its sizes are believable, except B11 (note 13).
- The Arabic of the three rewritten cards is correct and addressed to one student; the sun is Algeria's.

## 6. What could not be checked

- Lessons 2 and 3's numbers against this lesson's (note 11): only grepped.
- Lesson 1's groups: the design's scratchpad script was not available to this gate.
- Anything in pixels (nothing is built): the tallest review screen, 18 px text in a 180 × 120 panel, MathText's bidi in
  a fact that mixes Arabic and a length.
- §5 and §6 of v2 (recap, endless game, board, class test) were not read again; the class test's numbers were
  re-computed at the first reading only.
- Independence from the textbook (sources not read, by rule).
