# Unit 9, lesson 2 `aksiya-talis` — GATE B (the finished lesson, read on its screenshots) — 2026-11-29

Reader: independent, read-only on the code. Nothing was run (no walk, no server, no build, no test). Pictures opened with
the eyes at 1366×768; five regions cropped and enlarged ×3 (`PIL`) where the full size could not be judged.

**Verdict: BACK TO FIXES.** Five blocking defects, eighteen notes.

## What was looked at

| Walk | Folder (date of the files) | Pictures opened |
|---|---|---|
| story (the most recent complete one) | `x5/l2-fstory/story/` (08:00) | 01–18, 19–35, 37–41, 43, 45, 47–49, 52–54, 56–60 |
| hub | `x5/l2-fhub/hub/` (08:01) | 01, 08, 10, 12, 14, 15, 16, 17 |
| trainer | `x5/l2-trainer/trainer/` (07:31) | 01, 03, 05, 08, 11, 12, 20, 27, 30 |
| board | `x2/b3/board/` (03:00) | 03, 07, 13 |
| launch | `x2/k1/launch/` (03:09) | 01 |
| sitting | `x2/s1/sitting/` (03:09–03:11) | 07, 44 |

`x5/l2s`, `x5/l2s2` (07:23, 07:29) are older story runs with the same sixty names: not opened. Code read: `world/forges.js`
(whole), the strings of `nilePyramids/strings.ar.js`, `stakeText.ar.js`, `world/run.js` (the fact of a buoy), the head of
`InquiryStake.jsx`.

## BLOCKING

### B1 — 🔁's last step is not a proof one can read: its lines are scattered, and a formula is broken on three rows

`l2-fstory/story/24-forge1-use-wrong.png`

- The four lines are not one under the other: line 1 top right, line 2 (« KG/KE ») top LEFT, line 3 (« KH/KF ») bottom right,
  line 4 bottom middle. The statement says « اكتب البرهان سطرًا سطرًا » and no order can be read.
- Line 4 « إذن (EF) ∥ (GH) لأنّ » stands as a column of five rows: « إذن » / « (EF) » / « ∥ » / « (GH) » / « لأنّ ». A formula
  broken across lines (owner's rule).
- Line 1 « النقط E ، K ، G في استقامية، والنقط F ، K ، H في استقامية، » is squeezed into four rows of about 200 px.
- The figure's letters and lengths are about 10–11 px (digits 8 px high on the picture): under the 12 px floor.

Smallest correction: the four lines in ONE column at the full width of the sheet (the figure smaller, or above the lines),
each `rtl` line unbreakable outside its choice box, the options of a choice box side by side or in a list UNDER the line —
what `UNIT9_FINAL_PASS.md` §6 did for lesson 3's line 2. Line 1 can lose half its words: « الترتيب على المستقيمين: [choice] ».

### B2 — 🧭's last step: the verdict line reads in the wrong order

`l2-fstory/story/48-forge2-use-wrong.png`

Line 3 is drawn on two rows: « إذن [لا يوازي] (BC) ، » then « (MN) [يوازي] لأنّ ». Read from the right: « إذن … (BC)، (MN) …
لأنّ » — (MN) comes after (BC), and the two options of the choice are split between the two rows as if each belonged to a
different line. On the same picture the figure writes « AC = 32 » and « AB = 41 » ACROSS the red line (MN) (the line
strikes the « 4 » of 41 and passes between « = » and « 32 »), at about 11 px.

Smallest correction: same as B1 (one row: « إذن (MN) [choice] (BC)، لأنّ », the reasons under it); the two whole lengths
written outside the triangle, clear of every line.

### B3 — Navy sheets inside the lesson: the boat's two cards

`l2-fstory/story/27-leg-1-ready.png`, `30-leg-1-over.png`, `53-leg-2-over.png` (and `51-leg-2-ready.png`, same screen, not
opened)

« الفلوكة إلى المرسى التالي » and « وصلتَ إلى المرسى » are night-blue cards with a yellow frame on a darkened world. The owner's
remark (« the blue colour does not fit the world's UI ») was applied to the mission card, the end card and the practice
result (`UNIT9_FINAL_PASS.md` §6) — these two cards of the river were missed. (`UNIT9_FINAL_PASS.md` also says « the kit's
`Card` of the mission is still the navy glass »: on `56`/`58` the mission card IS light; that line of the report is stale.)

Smallest correction: the same `np-sheet` tone on the leg's intro and result cards.

### B4 — The trainer's figures mislead on the lengths, and they are the only place the lengths are written

`l2-trainer/trainer/08-aksiya-q3-burhan-exam.png`, `30-madbuta-q5-fix.png` (also `27-madbuta-q3-nisbatan-exam.png`)

Enlarged ×3: on (IJ), « 24 » stands beside [IW] and « 56 » beside [WJ]; on (IL), « 12 » beside [IU] and « 28 » ON the red
segment [WU]. The answers the walk typed prove 56 = IJ and 28 = IL (in `30`: « 12/29 » and « 17/43 », where « 29 » stands
beside [GE] and « 43 » beside [HF]). A student reads WJ = 56, UL = 28 or WU = 28. Since the walk's fix 9 (`UNIT9_L2_WALKS.md`)
« the proofs' prompts no longer repeat the lengths the figure writes », the figure is his only source: he types 24/80 and is
told it is not so. The numbers are about 11 px.

Smallest correction: the whole lengths written with their name, as the forge's figure does (« IJ = 56 », « IL = 28 »), on
the outer side of the line and clear of the red segment — or the four lengths back in the statement. Labels ≥ 12 px.

### B5 — The card « من المرسى السابق »: eight lines of 14 px

`l2-fstory/story/31-workshop-arrive.png` (8 lines), `54-plateau-arrive.png` (7 lines; the « E » marker stands ON the card,
hiding its title and « OC = 38 »), `34-workshop-plantD2-1-on.png` (the fact card: 5 lines)

« A card is four lines at most », and what he reads is at least 18 px. The card repeats, word for word, the two facts of
the stage before.

Smallest correction: one line a canal — « القناة الأولى: AM = 35 ، AN = 56 — متوازيتان » / « القناة الثانية: AP = 15 ، AQ = 24
وراء A — متوازيتان » (the tablet is sealed: the word is his), at 18 px; in the yard the fact « الحبل المنقول يبلغ المسار القديم
تمامًا. » alone (4 lines).

## NOTES (18)

1. **Both forges: the right tile is the FIRST of its column.** `19-forge1-tiles.png` (« OC/OA = OD/OB », « O، A، C و O، B، D
   بالترتيب نفسه »), `43-forge2-tiles.png` (« الجداءين OC × OB و OD × OA »). The screen shows the code's order. A student who
   takes the top of each column seals without thinking. Correction: shuffle per student, or put the right tile second/third.
2. **The river says 🧭's method one leg before its forge.** `29-leg-1-fact.png`: « 13 × 24 = 312 و 39 × 11 = 429، الجداءان
   مختلفان. » — four buoys of leg 1 judge two fractions by their cross products, which is exactly the right tile of the
   next forge. The design (§7.3, C5) took the cross product out of the launch's memo for this reason. For the owner to
   decide; smallest correction: on leg 1 the fact reduces (« 24/39 = 8/13 ، و 11/13 ≠ 8/13 »), the products come on leg 2.
3. **The end card and the title speak for another lesson.** `60-end.png`: « هذه نسخة أولى من العالم: مراحله تُبنى تباعًا. » on a
   finished lesson, and « إلى الإختبار الأولي » (« الاختبار », no hamza). `01-title.png`: « خمسة مراسٍ … تقيسه … تحسبه، فيبني
   العالم عددك » is lesson 1's story (this lesson has three stages and proves a parallel); the dock sign « حقل النيل » shows
   through the title (known, `UNIT9_FINAL_PASS.md` §11). World strings (`nilePyramids/strings.ar.js`): a subtitle per lesson.
4. **« سجّلته في سجلّ الحقل » in the yard.** `32-workshop-measureOD-judged.png`, `33-workshop-plantD2-hold.png`: the panel is
   « مخطّط البنّائين ». The string `tied` names the field's log for every stage.
5. **A whole length written beside a part.** `09-forge1-plant-open.png`: « 55 » (AB) beside [MB], « 88 » (AC) beside [NC].
   `35-forge2-extend-open.png` and `33`: « 38 » (OC) beside A, « 45 » (OD) ON [AB] near B — it reads AB = 45. Same cause as B4
   (the label at the middle of the whole segment); here the data card beside it saves him.
6. **Round R4 loses its first landing.** `17-forge1-plant-swing-2.png`: when D₂ lands, « OD₁ = 37,8 » leaves the data card
   and the figure. The round's point is two landings of ONE rope: both lengths should stay (reduce, never delete).
7. **« خارج الورقة » while I is drawn on the sheet.** `38-forge2-extend-3-meet-140.png`, `41-forge2-extend-5-meet-314.png`:
   the point I stands circled inside the frame. Either « بعيدًا: على بعد 140 م من O » or mark the sheet's edge.
8. **The world's verdict shows the rope's end and nothing it is judged against.** `04-field-plantN-1-under.png` (« يقف قبل
   الضفّة »: no bank in view), `07-field-plantQ-1-over.png` (« يتجاوز القناة الأولى »: no canal), `32`, `57`, and the finale
   `59-plateau-mission-2-built.png` (three thin lines on sand, no letter, no robot). The still may be one instant of a
   move; if it is where the camera rests, the fact cannot be read on the picture.
9. **The « E » marker and the log hide each other; the robot's line goes stale.** `08-field-plantQ-2-on.png`, `32`, `34`:
   the marker of the builders' board stands on the log's title. `08`: « AP = 15 م. سجّلته… » still shown while the task is the
   board; `52-leg-2-buoy.png`, `53`: the dock's sentence still shown on the river, over the boat's stern.
10. **The experiment's heading is hard Arabic.** `09`: « الوتدان B و C والقطعة [BC] مغروسة. الوتد الثاني يُغرس على بعد مكتوب من A. »
    — a segment is not « مغروسة », and « الوتد الثاني » has no first. Proposed: « مستقيمان يتقاطعان في A. الحبل [BC] مشدود، والوتد
    M مغروس. نغرس وتدًا على المستقيم الآخر، على البعد المكتوب. »
11. **Crowded lengths in the experiment.** `14-forge1-plant-4-near.png` (« 21 », « 19,6 », « 42 » within 60 px of O, two on a
    dotted rope); `15-forge1-plant-swing.png` (« 45 » and « 40,5 » side by side read « 45 / 40,5 »); `40-forge2-extend-predict.png`
    (C, O, D on one another).
12. **The log.** `19`, `43`: a row ends with a lone « و » (« OC = 21 وراء O و »); the panel shows five of his eight rows
    and nothing says the others exist.
13. **Trainer, wording.** `12-aksiya-q6-tartib-exam.png`: a lone « النقط » above the two options. `08`: « I, L, U و I, J, W »
    with Latin commas. `20-tartib-q5-fix.png`: four positions in eight running lines of 13 px (one position a line).
    `01-know-full.png`: the card's formula « OC/OA = OD/OB ⇒ (AB) ∥ (CD) » drops the order — the condition the lesson fights
    for — and « ⇒ » is not a 4AM sign; a link crosses the node « إثبات عدم التوازي ».
14. **Sizes under the owner's 18 px.** Tiles ≈ 15 px (`19`, `43`), tablets' body ≈ 15 px (`25`, `49`), the trainer's sheet
    ≈ 14 px and its correction ≈ 13 px (`11`, `30`), the log's « ✓ قاعدتك » ≈ 12 px (`21`). Kit-wide, not this lesson's alone.
15. `49-tablet-2.png`: a line starts with « — » (« — لا بقيمتين مدوّرتين. »).
16. **Hub.** `01-hub-new-student.png`: a new student sees both keys' names and « 35/55 = 56/88 = 7/11 » with « القاعدة »
    (the first name is in the lesson's title; whether « القاعدة » opens the rule for him was not shot). `08`, `14`: a grey
    band behind the subtitle lines, like a selection.
17. **Board.** `03-ask-tent.png`: « 60 » (SA) beside [MA], « 84 » (SB) beside [NB] (note 5 again). `13-ask-rounded.png`: «
    قرّب / المقرّبتان » where the lesson says « مدوّرة ».
18. `03-field-plantN-hold.png`, `01`: the yard's stakes A, B, O, C are in view with the field's A, B, C — two « A » on one
    screen while the banner says « خذ الحبل عند A ».

## The forges' tiles, read in the code (`world/forges.js`)

- **🔁 (3 × 3).** « ما يتساوى »: `from` OC/OA = OD/OB ✓ · `third` OC/OA = CD/AB (the third ratio — held by students who
  copy Thalès's three ratios) · `diff` OC − OA = OD − OB (additive reasoning — held). « أين النقط »: `order` ✓ · `any`
  « في أيّ مكان على المستقيمين » (the order forgotten — the commonest) · `inside` « C بين O و A ، و D بين O و B » (the rule
  kept to the nested figure — held). Each wrong tile is a real belief. One rule holds (`from` + `order`); the eight others
  are each refuted on his sheet: `third` by D₂ of R4 (seen: `21-forge1-refuted.png`, a fact and the two quotients his rule
  forms, no « خطأ »), `any` by R3 near, `inside` by R3 far and by « AQ وراء A », `diff` by the canals. The claim « exactly
  one holds » is `forges.test.js`'s — read, not run.
- **🧭 (one slot of four).** `cross` ✓ · `tenth` · `hundredth` (both held — the decimal on the calculator) · `diagonal`
  OC × OD و OA × OB (held — the wrong pairing). Refuted by X2 (`45-forge2-refuted.png`: « ≈ 0,8 … ≈ 0,8 », then « التقيا على
  بعد 140 م »), X5, X4.
- **Form.** The right tiles do not stand out by length or by wording: two ratio tiles and two product tiles look alike.
  They stand out by PLACE (note 1).

## What is right (seen)

No « خطأ » as a verdict anywhere; every wrong answer gets a fact (`04`, `07`, `14`, `17`, `21`, `24`, `29`, `45`, `48`, `57`).
The mirror, both experiments, both tablets, the mission card, the end card and the practice result are light, in the
world's colours. A buoy asks one bare calculation, no letter, no figure (`28`, `52`, hub `15`). The planting slide shows the
rope's length and its two buttons (`03`, `06`, `33`); nothing is placed by an unseen alignment or typed blind. R4 asks its
prediction before the fact (`15`), X5 too (`40`). Bidi checked enlarged on the log (« OD' = 57 » in order). The mission needs
the lesson (E has the equal ratio and the wrong order; F the rounded trap).

## What I could NOT see

- The prediction question of round R3 (« قبل أن يُغرس D في الجهة التي اخترتها… ») — the walk shoots the side's choice (`12`)
  then the fact (`13`); the string exists in `stakeText.ar.js`.
- Anything that moves: the rope being carried, the camera at a verdict (note 8), the lines being prolonged, the finale.
- The help « ساعدني يا زيرو » of either forge (its pairs), a BROKEN attack, a right last step, the hint states.
- The log's rows above the five shown; « قواعدي »; the hub's guide and its lab door; the revision page.
- The trainer's « ورقة الحفظ » and « اختبر ذاكرتي », the memo card (`04`), the « khulasa » card.
- Board: both copybook pages (`15`, `16` not opened), the « pipes » and « bar » stations. Launch: the sort, the workshop, the
  capsule (only the bag opened). Sitting: two pictures of 60+; the board, launch and sitting pictures are of 03:00–03:11,
  older than the last fixes (the walks' report says nothing they draw changed since).
- Sizes are estimated on the pictures, not measured in the page.
