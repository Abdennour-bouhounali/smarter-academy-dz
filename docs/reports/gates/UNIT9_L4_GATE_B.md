# Unit 9 lesson 4 — GATE B on `wadiya-idmajiya-talis` « أدمج تعلّماتي » (2026-11-29)

Independent reading of the FINISHED lesson: the two built missions « ظلّ المئذنة » and « الكعكة تحت الغطاء », on the
screenshots of the latest walks at 1366×768 (scratchpad `m3/h-min`, `h-min-home`, `h-cake`, `h-cake-home`, with
`before-min`, `before-cake`, `h-home` for comparison), against the owner's absolute rule (`CLAUDE.md`), the design v9.1
and its « As built » sections, and the data files of the two missions. Nothing was run but small read-only commands
(pixel counts and enlarged crops of the screenshots).

## Verdict: **back to fixes**

Three blocking defects, all small to correct, none in the mathematics. The owner's rule itself is respected in its
structure: the statement is whole, the numbers are in the world, the world never holds the paper, the view turns while
the answer box is open, the highlight, the review and the legend exist, the half-way resume keeps everything.

## 1. The owner's rule, item by item

| Item | Mission 1 — the minaret | Mission 2 — the cake |
|---|---|---|
| Every thing the statement names is built | yes: the minaret, its door and plaque, the street, the school wall, Amina and her stick, the shadows, the sun's clock (`h-min/02`, `11`, `15`) | yes: the cover, the tray, the mould, Sara, the planned outline, the glass (`h-cake/02`, `14`, `18`, `20`) |
| The statement's numbers as labels, « ؟ » on the unknown | 3 m, 16,5 m, 2,5 m, 1,6 m, 1,2 m (2 m at 17:00, `h-min/15`), 0,2 m, 116 درجة; « ؟ » on the minaret, then « 26,5 m » (`h-min/30`) | 38 cm, 20 cm, 30 cm; « ؟ » on [IO], then « 9,5 cm » (`h-cake/33`); the one added number is Sara's count of layers |
| The paper complete as an exam sheet | yes (`h-min/02`): every number, the two questions | yes (`h-cake/02`): every number, the three questions |
| The world free: no step, no prompt, nothing waits | yes. The HUD sentence is a description (« ساحة التمرين: الساعة والشريط ومثلّث العصا والخيط بين يديك »); the « اضغط E » chips name what the key does where Zero stands | yes (« محلّ الحلويات: طبقات سارة، الغطاء، زجاج القطع والشريط بين يديك ») |
| Turning the view while the answer box is open | yes (`h-min/21`–`24`, the boxes KL / LE open, « المشهد من البداية » offered) | yes (`h-cake/28`, `29`, the box h open) |
| First-time highlight « إلى الساحة » then « إلى الورقة » | yes (`h-min/03`, `04`) | yes (`h-cake/03`, `04`) — wording, note 3 |
| Earlier steps reviewable | yes, readable (`h-min/25`: « الخطوة 3 — كما كتبتُها », « عُد إلى الخطوة 5 ») | NOT SEEN: the card is caught half transparent (`h-cake/30`, `h-cake-home/31`) — note 4 |
| The legend of the named points | yes (`h-min/26`: K, S, E, W, L, a ring on the point) | yes (`h-cake/31`: S, O, A, I, M, N, a ring on M) |
| Two missions | yes (`h-min-home/home-half-way`) | |

## 2. The mathematics on screen — re-computed, all TRUE

- Minaret: 26,5 − 18 × 4/3 = 2,5 (E); the wide band 24,2 − 16,5 × 4/3 = 2,2; KW = 16,5 + 1,5 = 18; KL = 2,5; LE = 18;
  LS = 18 × 1,6 ÷ 1,2 = 24; KS = 26,5; at 17:00 the slope is 1,6 ÷ 2 = 0,8 and the shadow 33,125 m (on the roofs,
  `h-min/15`); 116 × 0,2 = 23,2 < 26,5; the classmate 18 × 1,6 ÷ 2 = 14,4 and 2,5 + 14,4 = 16,9 < 23,2 (`h-min/32`).
- Cake: SI = 38 × 15/20 = 28,5; h = 9,5 (second route 5/20 = h/38); V = 225 × 9,5 π = 2137,5 π ≈ 6715,15 → 6715;
  the cover 400 × 38 ÷ 3 π = 15200/3 π ≈ 15917; at 9 layers the cover's radius is 15,263 (room 0,263), at 10 layers
  14,737 (0,263 outside) — the two close-ups « ≈ 0,26 cm » are true; at 28,5 the edge is 10 cm outside (`h-cake/32`);
  142,5 π in the mould stands at 0,63 cm (`h-cake/34`), 8550 π overflows (`h-cake/35`), 2137,5 π reaches the line
  (`h-cake/36`); the classmate 8550 π ≈ 26861 > 15917 (`h-cake/37`, `38`).
- The axial section (`h-cake/18`) is the isosceles triangle with the rectangle on its base, right angles at O, I, N,
  (IM) ∥ (OA) ticked; the horizontal cut gives two circles (`h-cake/20`).
- No clash of numbers on one screen. No fact writes the next box (the ray's facts, « هذا SI », « 30 cm قطر القالب »
  name the thing, not the value) — but see note 1.

## 3. Blocking defects

### B1 — leader lines strike the statement's numbers, and letters sit far from their points (both missions)

- `h-min/02-read.png`, `04-tour-to-paper.png`, `25-review-step-3.png` (the mission's OPENING view): the leader of « K »
  runs down through « 116 درجة » — the last digit is crossed out. `h-min/20-kw-16-5.png`, `27-ray-below-E.png`: a leader
  through « 16,5 m » (through the 6, then the 5), a leader's dot on the comma of « 0,2 m », a leader on « 1,6 m ».
- `h-cake/02-read.png`, `03`, `09`, `12` (the OPENING view): the leader of « N » crosses « 20 cm ». `h-cake/25-radius-30.png`,
  `26`, `27`, `30`: « 20 cm » crossed by N's leader, « 30 cm » cut by A's leader (reads « 30 cr »), « 38 cm » pushed under
  the close-up with its leader across the close-up. `h-cake/28`, `29` (the answer box open): « 38 cm » crossed by the
  leaders of I and M.
- Letters land far from their points: `h-cake/26-cut-top.png` stacks S, M, A, I along the axis (A is a point of the rim);
  `h-cake/02` puts M just under S on the axis; `h-cake/18-labels-stall-angle-2.png` (the Thalès figure itself) has I, O and
  « ؟ » under the tray, outside the triangle.
- Why blocking: the rule says the letters and numbers « stay readable from every angle »; here a number of the statement
  is struck through on the first screen of each mission, and a letter read at its place names the wrong point.
- Smallest correction: in `missionIsle/labelLayout.js` a leader is an obstacle for the other labels (or a label never
  moves along a line that crosses another label); cap the move of a LETTER (about 60 px) and fade it rather than send it
  240 px away; move the close-up out of the solids (it takes 235 × 235 px on the cover — the free corner under the
  notebook's fold or beside Sara's board), which frees the room the labels lack. Add to `clash.mjs`: no leader segment
  intersects a label box.

### B2 — the questions of the statement are dark on dark once « المطلوب » is found (both missions)

- Every screen after step 2: `h-min/08` … `39`, `h-cake/09` … `47`. The questions (ا), (ب), (ج) stand in slate boxes
  rgb(92,104,128) with ink rgb(28,36,55): contrast 2,76 to 1 (measured on `h-cake/29-orbit-closer.png`). These are the
  lines he re-reads most; they are also the one dark, navy-like block on a light screen.
- Cause: `missions/mission.css` › `.ms-phrase.is-goal` and `.ms-num.is-goal` use `rgb(var(--w-soft))` as a BACKGROUND;
  `--w-soft` is a soft text colour (`kit/styles/sheets.css`: 85 103 122 …).
- Smallest correction: a pale fill for the goal mark (as the green of the data: a light blue such as `#dbeafe`, the ink
  unchanged), and a walk check of the contrast of `.is-goal`.

### B3 — « صحيح! +10 » on a wrong KW (mission 1)

- `h-min/20-kw-16-5.png`: he wrote KW = 16,5 + 0 = 16,5; the screen answers with the yellow badge « صحيح! +10 », pays the
  coins and writes « KW = 16,5 + 0 = 16,5 m » on his sheet. Four steps later the ray lands under E and sends him back
  (`h-min/27-ray-below-E.png`, well done: « شعاعك ينتهي على الجدار تحت E. K مركز القاعدة، لا واجهتها »).
- Why blocking: gate A (fourth reading, condition 7) asked that his sum be accepted UNJUDGED and answered by the ray.
  « صحيح! » is a judgement, and a false one: the student is told a wrong length is right.
- Smallest correction: a check may return `ok: true` with a flag (`open: true`): the runner then shows no word of
  `BRAVO` and pays nothing — a neutral « كُتب على ورقتك » — and the step's coins are paid when the ray lands on E.

## 4. Notes (17)

1. **The close-up gives two equal numbers** (`h-cake/14-layers-9-gap.png` « فراغ ≈ 0,26 cm », `15-layers-10-pierce.png`
   « خارج الغطاء بـ ≈ 0,26 cm »): the same room inside at 9 and outside at 10 lets a quick student write 9,5 as the middle,
   without the equality. Added at the polish, after gate A. The owner's call: keep the picture and drop the number
   (« فراغ صغير » / « خارجه قليلًا »), or keep it as what the sandbox is for.
2. **Arabic**: « اربّع نصف القطر » (`h-cake/34-poured-short.png`; `cakeCover.js` line 201 and its test) is not a form of
   the verb: « ربِّع نصف القطر ».
3. **The first-time bubbles command**: « ادخل الساحة: حرّك الشمس بساعة المسجد وشاهد الظلال، ودُر حول المشهد بالفأرة »
   (`h-min/03`), « ادخل المحلّ: اطلب من سارة طبقات، وقُصّ المجسّمين بالزجاج، ودُر … » (`h-cake/03`). The world « never asks
   or guides »: say what is there, as the HUD does (« الساحة مفتوحة متى شئت: ساعة المسجد، الظلال، والمشهد يدور بالفأرة »).
4. **The cake's review card is not seen** (`h-cake/30-review-step-3.png`, `h-cake-home/31`): shot in mid-fade, the
   close-up, « 10 طبقات » and « سارة » read through it. The minaret's walk waits 500 ms before this shot, the cake's does
   not (`e2e/lib/missions/cakeCover.mjs` line 269). Add the wait, shoot again, and check the close-up does not lie on the
   card.
5. **No paper-only walk after the polish**: `UNIT9_L4_WALKS.md` lists `WORLD=0` runs (79 ok, 109 ok) before the polish
   only; `h-min` and `h-cake` are sandbox walks. Re-run both `WORLD=0` walks on the merged code.
6. **Behind the mosque the yard disappears** (`h-min/08-orbit-beside-paper.png`, `21-orbit-while-typing.png`): a grey
   wall and the dome, the labels floating faded over nothing. Better than before (`before-min/20`: labels on each other),
   still not a view. Limit the yaw on that side, or fade the mosque when it stands between the lens and the yard.
7. **The close-up's caption is about 14 px** (under the 18 px of what he reads); at 28,5 it shows a red line on a grey
   field and « 10,00 cm » (`h-cake/32`) — write « 10 cm », and hide the close-up when the edge is out of its frame.
8. **The panel « المهمّة » covers the apex S** in the stall from some angles (`h-cake/18`), and « 10:00 » / « 38 cm » sit
   under it in `h-min/13`, `h-cake/23`: fold it once read.
9. **The model copies never name the property**: neither says « حسب خاصية طالس »; the cake's says « في المثلّث SIM أو في
   المثلّث ANM » where the configuration is in SOA (and AOS) (`h-cake/43`); « KW = 16,5 + 1,5 = 18 » has no unit
   (`h-min/35`).
10. His sheet keeps « 23,2 < 26,5 » without « 116 × 0,2 = 23,2 » (`h-min/30`, `32`).
11. The home card of a mission left half-way says « توقّفتَ في منتصفها » over a button « أبدأ المهمّة »
    (`h-min-home/home-half-way.png`): « أكمل المهمّة ».
12. The chip says « الخطوة 7 من 11 » while the question is the rounding (`h-cake/36`): two steps under one number.
13. The clock's label reads « 10:57 » while the fact speaks of the fifth hour (`h-min/19-hour-17.png`): the fact comes
    before the sweep ends.
14. The axial cut seen from Zero's side (`h-cake/16-cut-axis.png`): Sara fills the left third, the section is edge-on,
    its letters faded; the turned view (`17`, `18`) is the good one — open the cut on it.
15. « 15200/3 π cm³ » on the cover is a typed fraction (`h-cake/40`), the only formula of the screens not typeset.
16. The yellow badge covers the classmate's lines or a person for a moment (`h-min/30`, `h-cake/09`).
17. The kit's chips top-left stay dark slate on the light screens (every shot) — known, the kit's.

## 5. What a student sees — the rest

Readable sizes (the walks' minimum 18 px; the labels 18 px and more; the close-up's caption excepted). Light colours but
B2 and note 17. No « خطأ » anywhere; a wrong answer gets a fact and, where built, its consequence. The Arabic is correct
and natural but note 2. No label on Zero, on a person or on the answer box in any angle shot (the walks' `clashes()`
agrees); the defect is the leaders (B1). The girl now reads as a girl; Zero no longer hides the scene. The consequences
are the best screens of the lesson: the ray under E then on E (`h-min/27`, `29`), the lit gallery (`h-min/30`), the
baked cake piercing then touching (`h-cake/32`, `33`), the three pours (`h-cake/34`–`36`), the classmate's cake wider
than the cover (`h-cake/40`).

## 6. The flow

- Plays first, leaves half-way, resumes: yes. « أكمل من حيث توقّفت (الخطوة 5 من 10) » / « (الخطوة 4 من 11) », « أبدأ من
  جديد », « ليس الآن » (`h-min-home/21-resume-card.png`, `h-cake-home/26`); after the resume his sheet holds its lines and
  the sandbox its state (`h-min-home/22`, `h-cake-home/27`: « 10 طبقات » still there).
- Never touches the world: every `check` of `minaretShadow.js` and `cakeCover.js` reads his boxes only, no step waits
  for a gesture — by the data, yes; by a walk after the polish, not shown (note 5).

## 7. What I could NOT see

- The paper-only walks (`WORLD=0`): no screenshots, no run after the polish.
- The cake's review card fully drawn (note 4).
- Anything that moves: the drag of the orbit, the sun's sweep, the pour, the sound, the frame rate on a weak machine.
  The stills and the walks' assertions stand for them.
- Angles other than those shot; the phone sizes; the endless game, the exam sitting and the board (not in this gate).
- Not every still: of `h-min-home` and `h-cake-home` I looked at the resume screens and the half-way homes; in `h-cake`
  I did not open `05`, `07`, `19`, `39`, `42`, `44`–`46`; the « before » folders, two shots.

## To pass

B1, B2, B3 corrected; notes 2, 4 and 5 done with them (one word, one wait, two walks); the owner's word on note 1; the
four walks and the two `WORLD=0` walks re-run at 1366×768 and their screens looked at again.

---

# Second reading (2026-11-30) — after the fixes of `fix/unit9-l4-gate-b` (commit a7a63e4f)

Read: the design page's « As built — gate B's fixes », `UNIT9_L4_WALKS.md` « Gate B's fixes », the diff of
`minaretShadow.js` and the two test files, and the new screens `m4/` (`min`, `min-paper`, `cake`, `cake-paper`, the
resume walks by their logs). Looked at 30 screens, the others by the walks' lines. I ran no test and no walk.

## Verdict: **back to fixes** — two small things, both born of the fixes

## The three blocking defects

| | Verdict | Seen on |
|---|---|---|
| **B1** leaders through the numbers | **fixed** | `min/02-read.png` (« 116 درجة » clean), `min/20`, `min/27`, `cake/02-read.png` (« 20 cm » clean), `cake/26`, `cake/28`, the five angles `min/08`–`24`, `cake/10`–`29`: no leader crosses a number, no letter stands far from its point. The close-up is smaller and beside the cover. A dot still sits on the text of « 20 cm » and « 0,2 m » (a dot, not a line). |
| **B2** the questions dark on dark | **fixed** | every screen after step 2: pale blue under dark ink (`min/20`, `cake/26`). |
| **B3** « صحيح! » on a wrong KW | **fixed** | `min/20-kw-16-5.png`, `min-paper/08`: 16,5 + 0 gets « K مركز القاعدة، لا واجهتها. », no badge, no coin, nothing written. In the code: the terms must be 16,5 and 1,5 in either order; 16,5 + 3 → « الضلع كلّه من واجهة إلى واجهة. »; any other pair → « من K إلى الواجهة، ثمّ من الواجهة إلى الجدار. » (no fact writes 1,5 or 18 — the test asserts it); the height accepts only 2,5 and 24, the right total from other terms builds nothing. « 18 + 0 » gets the fact of the face — a little beside the point, harmless. |

**The audit's tables** (`minaretShadow.test.js`, `cakeCover.test.js`, « every step's check »): each work step lists its
right forms and the distractors of the design; the second defect found (the height taking any pair that sums to 26,5)
is real and corrected. Sound. One thing they cannot see: a check that is right and a WORLD that gives its answer (N2).

## What the fixes broke — the two things to correct

**N1 — the letter the question is about is now invisible (BLOCKING: the rule « every letter … readable »).** A letter
with no room within 60 px fades to 0,22.
- `min/20-kw-16-5.png`, `min-paper/08-kw-16-5.png`, `min/02-read.png`: the question is « كم من K إلى الجدار؟ » and K is a
  ghost on the door, under « 116 درجة » and « 0,2 m » — on the default view, the one a paper-only student never leaves.
  K's place is the whole point of the step.
- `cake-paper/02-read.png`, `cake-paper/11-equality-h.png`, `cake/27-equality-h.png`: M (and N) are ghosts on Sara and on
  the tray while he chooses between SI/SO = IM/OA and AN/AO = NM/OS. M is the point of the mission.
- The legend can light them, yes — but he must know to open it; before the fix they were readable (with a long leader).
- Smallest correction: in `labelLayout.js` a statement's LETTER outranks a number for the place near a shared point (the
  number moves, it has 110 px); a letter that still finds no place keeps the old longer reach rather than 0,22; and
  `FADE` for a letter is never under the 0,6 of `HIDDEN`. Check in the walks: at the default shot of each step, every
  letter the step's question names has opacity ≥ 0,6.

**N2 — « تخترق الكعكة الغطاء بعمق 0,5 cm » at 10 layers gives h (BLOCKING: a label gives the next answer).**
`cake/15-layers-10-pierce.png`: 10 layers, out by 0,5 cm of height → 10 − 0,5 = 9,5, the box of step 6, without the
equality. It is true (the wall leaves the cover from 9,5 to 10) and it is worse than the two « 0,26 » of note 1: a
subtraction instead of a guess. The design's own line: « never exactly touching … nothing of the planned cake is
measurable ». « ≈ 0,26 cm » at 9 layers alone gives nothing: keep it. Smallest correction: at the pierce, the picture and
the words without the number (« تخترق الكعكة الغطاء »); the walk's check changed with it.

## The rest of what was asked

- **The bubbles**: now « هنا ساحة المسألة: يمكنك أن … » (`min-paper/03`, `cake-paper/03`) — an invitation. Good.
- **The cake's review card**: whole and readable (`cake/30-review-step-3.png`).
- **The paper-only screens**: seen. Both missions finish without the world; the consequences show beside the paper
  (`min-paper/11`, `13`, `14`; `cake-paper/14`, `15`, `18`); the models now name « خاصية طالس » and SOA / AOS.
  Two notes from them: the orbit hint « اسحب بالفأرة لتدور حول المشهد » never leaves for a student who never turns the
  view, and lies on the first line of the model card (`cake-paper/25-model.png`, `min-paper/19`); the two-line question
  of step 6 has its second line cut by « المشهد من البداية » (`min/27-ray-below-E.png`, `min-paper/11`).
- **Notes not followed** — one a student feels: **6**, the first turn of the view in mission 1 still lands behind the
  mosque, a grey wall with floating labels (`min/08`, `min/21`). 14 (the cut opens edge-on) he feels a little. 8, 12, 13,
  15, 16, 17: no.

## To pass

N1 and N2; the two paper-only notes with them if cheap (hide the hint when a card stands under it or after 20 s; one
line for step 6's question). Then the six walks again and `min/20`, `cake-paper/11`, `cake/15` looked at.

## Not seen at this reading

The tests were not run by me; the resume walks' screens were not re-opened (their logs: 138 ok, 181 ok); motion, sound,
frame rate; angles other than those shot.
