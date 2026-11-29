# Unit 9 — GATE B, second reading (lessons 2 `aksiya-talis` and 3 `inshaat-talis`) — 2026-11-29

An independent reading of the two lessons after `UNIT9_GATE_B_FIXES.md`, on the screenshots of the walks at 1366×768
(`…/scratchpad/x6/`). Nothing was run: no walk, no server, no build, no test. Read-only on the code; this file is the only
thing written. Code read where a picture needed it: the worktree of the fixes
(`.claude/worktrees/agent-aedf3526d378ab8ab`, `inshaat-talis/world/forges.js`, `aksiya-talis/world/tablets.js`).

**Verdicts: lesson 2 — back to fixes (two short ones). Lesson 3 — back to fixes (the tile b2 and its act; one figure).**

Pictures opened with the eyes (45), nine regions enlarged ×3 to ×8 before judging a size, a sign or an overlap:

- lesson 2 story (`l2-story/story/`, 13:31): 20, 25, 26, 29, 31, 32, 33, 36, 45, 50, 51, 57, 60, 63; hub 12; trainer
  (`l2-trainer3/`, 14:02, the last run): 09, 28, 31; revision `aksiya-talis-page`.
- lesson 3 story (`l3-story2/story/`, 13:50, the last run — `l3-story/` is the run before the recall-card fix): 07–15,
  18, 22, 23, 30, 31, 36, 39, 44, 49, 54, 56, 60, 61, 62, 69, 74, 80, 82; revision `inshaat-talis-page`,
  `inshaat-talis-ecrans`.

---

## 0. One thing about the whole run, before anything else

**In every x6 picture KaTeX's own fonts are missing** (the mathematics is drawn in a Times-like fallback), and with them
the stroke of « ≠ » (KaTeX draws `\neq` as « = » plus a glyph of its font). Three screens of lesson 2 therefore state a
FALSE equality:

- `l2-story/story/51-forge2-use-right.png` (the tablet of 🧭) and `l2-hub/hub/12-hub-rule-muqarana-madbuta.png`:
  « 13 × 24 = 312 = 304 = 16 × 19 »;
- `l2-trainer3/trainer/31-madbuta-q5-fix.png`: « التصحيح 16 × 19 = 304 = 308 = 28 × 11: إذن (EF) لا يوازي (GH) ».

The same tablet in the first reading's run (`x5/l2-fstory/story/49-tablet-2.png`, enlarged) shows « 312 ≠ 304 » in
KaTeX's font. The source still says `\neq` (`tablets.js` line 39) and the fixes did not touch a font
(`git diff 184d1b99..HEAD -- '*.css'`: nothing on `.katex` fonts). So this is most probably the worktree's server (:5196)
not serving the KaTeX fonts, not the lesson. **But I cannot prove it from pictures**: on the screens I was given, the
lesson's key sentence is false. One screenshot of tablet 🧭 on the merged branch settles it; until then it stands in
lesson 2's list. (A `≠` typed as the Unicode sign, as the forge's fact « 738 ≠ 736 » of `50` is, survives any font.)

It also means every size and every wrap judged below was judged on a fallback font, a little narrower than KaTeX's.

---

## 1. The blocking defects of the first reading, one by one

### Lesson 2

| # | Verdict | What I see |
|---|---|---|
| B1 — 🔁 last step scattered, a formula on five rows | **fixed** | `25-forge1-use-wrong.png`: four lines one under the other, right-aligned, in reading order; line 1 on one row with its two options beside it; « إذن (EF) ∥ (GH) لأنّ » on one row, the three reasons on two rows after it (allowed). Figure digits ≈ 13 px. `26-forge1-use-right.png` is the tablet, not the last step: the right last step itself is not in the run |
| B2 — 🧭 verdict line in the wrong order; lengths across (MN) | **fixed** | `50-forge2-use-wrong.png`: « إذن (MN) [لا يوازي / يوازي] (BC) ، لأنّ [three reasons] » reads in order; « AB = 41 » under [AB], « AC = 32 » left of N, neither crossed by a line. The fact is a fact (« 738 ≠ 736: النسبتان غير متساويتين، ولو بقليل ») |
| B3 — navy boat cards | **fixed** | `29-leg-1-ready.png`, `32-leg-1-over.png`: papyrus sheets, sandstone frame, dark ink |
| B4 — trainer figures mislead on lengths | **fixed** | `09-aksiya-q3-burhan-exam.png` (« KE = 39 » named, outside, beyond G), `28-madbuta-q3-nisbatan-exam.png` (« SN = 49 », « SM = 35 »), `31-madbuta-q5-fix.png` (« KF = 28 », « KE = 16 »). No length reads as another segment's. The labels are pale blue on white at about 12 px: readable, not comfortable |
| B5 — « من المرسى السابق »: eight lines; the « E » marker on the card | **half fixed** | The text is fixed: `33-workshop-arrive.png` two facts, four rows; `57-plateau-arrive.png` two facts. **The marker is NOT fixed**: on `57` the « E » bubble still stands on the card and hides its title and « OC = 38 » (one reads « مسار المتدرّب ▢ ، OD = 45 »); on `36-workshop-plantD2-1-on.png` it stands on the register « مخطّط البنّائين », over the title and « OA ». The fix report says the bubble « never stands on that card nor on the register »: in lesson 3 that is true (`56-plateau-arrive.png`, the bubble is under the card), in lesson 2 it is not |

### Lesson 3

| # | Verdict | What I see |
|---|---|---|
| B1 — the set-square | **fixed as an act; its second choice is now hollow** — §2 below |
| B2 — 📏 « أيّ قطعة هي x؟ » undefined | **fixed** | `60-forge3-fourth-join.png`, `61`, `62`: the record card on every stage (« المطلوب: x حيث a/b = c/x », « a = 15 ، b = 13 ، c = 12 »), the three bars labelled « a = 15 », « b = 13 », « c = 12 ». `61`: « حافّة الكوس على (ED) والمسطرة على [Ox): مرّره حتّى النقطة الأخرى. » with the ruler drawn under the set-square — this is the picture 🪢 should also give (§2) |
| B3 — the right tile first everywhere | **fixed** | `18-forge1-tiles.png` (right: third, fourth), `44-forge2-tiles.png` (fourth, fourth), `69-forge3-tiles.png` (first, third); lesson 2 `20` (first, second), `45` (fourth). No place rule works. Left over: a1 is still the only tile of 🪢 on two rows (`18`) |
| B4 — navy boat cards | **fixed** | `30-leg-1-over.png` (same sheet as lesson 2) |
| B5 — the verdict's figure | **half fixed** | `82-plateau-mission-2-verdict.png` (the right answer): clean — no length on (AC), E…H gone, two sentences under the figure. `80-plateau-mission-1-verdict.png` (a WRONG answer, the one he must read to correct himself): the letter « C » is struck through by the mark's tick and the dashed line and cannot be read (enlarged: a « C » under two strokes). The two sentences stand at about 16 px |

---

## 2. Lesson 3's set-square (the owner's question « on AP₇ or on P₇B? »)

Screens: `l3-story2/story/08-forge1-divide-square-base.png`, `09-…-square-join.png`, `10-…-slid.png`, `11-…-predict.png`,
`12-…-unequal.png`, `13-…-equal.png`, `14-…-reopen.png`, `15-…-keep.png`.

**What a student who never made this construction now gets — yes, he understands his hands:**

- The question is an act of the hand: « ضع حافّة الكوس على: » and two lines by their names, « (P₇B) » and « (AB) ». The
  half-line [AP₇) is no longer a candidate: a ruler is drawn lying on it. The owner's doubt has an answer on the screen.
- Pointing at a choice lays the set-square on that line, its edge thick (`08`: on (AB) at A; `09`: on (P₇B) at P₇).
- One sentence says what the world then does, and no rule: « يمرّره البنّاؤون على مسطرة ممدودة على نصف المستقيم، ويرسمون
  بحافّته مستقيمًا من كلّ علامة أخرى. »
- After the choice the set-square travels up the ruler and a line grows from each mark in the edge's direction (`10`,
  `11`); they stop short until he predicts. The world's answer is a fact: « المستقيمات من العلامات الأخرى لا تقطع [AB] »
  (`12`), or seven parts of 47/7 (`13`).
- Nothing tells which choice divides the segment. The rule is not said.

**What is still not right on these screens** (none sends the lesson back alone):

1. **The set-square does not rest on the ruler.** `08`, `10`, `11`: for (AB) the triangle lies ACROSS the ruler, its
   right angle on the far side; no side is against it. « Slides on a ruler » is written and not drawn. `61` (📏) and `13`
   (🪢, the (P₇B) choice) do it properly. The (AB) preview needs the same: a side on the ruler, the drawing edge thick.
2. `10`: mid-slide, the thick edge passes 18 px under P₁ while the dashed line starts at P₁ — the line is not drawn « by
   its edge » at that instant (at rest, `11`, it is). The set-square covers the labels « P₁ » (`10`) and « P₆ » (`11`).
3. **The preview exists only under the pointer.** The step as it opens, before any hover, was not shot: if it shows no
   set-square at all, the first look at this step is two formulas. Lay it on the first choice from the start.
4. `08`: the previewed set-square is 90 px wide in a 640 px drawing; the two knot ticks « 6 », « 7 » sit under it.

## 3. The tile b2 « موازيات لـ (AB) » — the judgement asked

**It is no longer a mistake a student makes, and the experiment no longer refutes a belief.**

- Nobody who must cut [AB] believes in lines parallel to [AB]: they cannot meet it. Once the set-square is previewed on
  (AB) (`08`), the choice refutes itself before it is made; `12` only confirms what the picture said. The step « الكوس »
  has become one real choice and one decoy, so the right construction is found by elimination, not by thought.
- The mistake that IS made — the marks « dropped » straight onto (AB), perpendiculars — has left the lesson: no choice
  draws it, no tile writes it. The first reading counted it among the sound tiles (« perpendiculars to (AB) (b2) »), and
  its numbers were the good ones: 4, 4, 4, 4, 4, 4 and 23, a division that LOOKS regular and is not.
- « Met and refuted »: b2's construction is met only if he picks (AB); if he picks (P₇B) first, b2 falls only because it
  « says no » of a construction that held (`forges.js` header: « R1 refutes every rule with … b2 »). He never sees it.
- Review §A.3 asks for « the wrong rules students really hold ». b2 as written fails it. In `18` it is also the odd one
  out: the only tile whose lines are « parallel to the segment itself ».

**The honest frame** (keeps the one rule « the world draws along the edge he laid », which was the point of the fix):

- The act names how the tool is laid, three choices, each previewed with a side against a ruler:
  1. « حافّة الكوس على (P₇B) » — the ruler on [AP₇); slid: parallels to (P₇B). Seven equal parts.
  2. « زاوية الكوس القائمة على (AB) » — one side of the right angle lies on (AB), the other side draws, the set-square
     slides along (AB) until that side passes through each mark: perpendiculars to (AB). 4, 4, 4, 4, 4, 4 and 23.
  3. « حافّة الكوس على (AB) » — parallels to (AB): they never cut it. May stay as a choice WITHOUT a tile (a fact of the
     world, not a rule anyone writes), or go.
- b2 returns to « نصل آخر علامة بـ B، ونرسم من غيرها عموديات على (AB) » (`test`: `c.square === 'perp'`).
- So that it is MET whatever he picked: the mirror's second attack, or the apprentice's sand, builds the perpendiculars
  (today the attack is « the set-square on (EF) », `forges.js` header — it should be that perpendicular construction).

This is the owner's to decide (the fix report itself says « a weaker distractor — the owner may want another »); my
reading is that lesson 3 should not go out with b2 as it stands.

---

## 4. New defects the fixes may have created

| Where | What | Weight |
|---|---|---|
| §0 | « ≠ » drawn « = » on three screens of lesson 2 (fonts of the run) | to prove harmless before « go » |
| `l3 …/80-plateau-mission-1-verdict.png`, `82` | The verdict card is now full to the edge: on `82` the box « بعد C » touches the top of the button « واصل » (no text is covered); on `80` the fact « السطر الثاني: بهذه العلامات تنقلب SB/SC. » sits 4 px above the buttons. One more line and it overlaps | note |
| `l3 …/69-forge3-tiles.png` | Third log card: a row that starts with a comma (« ، b = 6 ، a = 7 » then « c = √41 » alone) | note |
| `l3 …/18-forge1-tiles.png` | The two cards « حدّ الحقل » differ only by « لا تقطع [AB] » / « متساوية »: the act that tells them apart (edge on (AB) / on (P₇B)) is not on the card | note |
| `l2 …/33-workshop-arrive.png` | The recall card is four rows, each fact wrapped after its numbers (« — توازي الضفّة. » alone on a row), at about 15 px, not 18 | note |
| `l3 …/36-forge2-ratio-marks.png` | A line that starts with two arrows: « ← → عدد العلامات، و« فوق / تحت » جهتها. » | note |

Checked and sound: the last steps' lines each fit one row (`l2 25`, `50`; `l3 23`, `49`, `74` — the longest, 🪢 K's line
on `49`, ends 190 px from the edge); no reworded sentence tells a rule (« ضع حافّة الكوس على: », the `given`/`keep`
leads on `15`, `39`); the tile order (§1 B3); the boat cards; the buoys (« أكمل » and one bare calculation, `l2 31`,
`l3 54`; the fact « مع 17 في الخانة: 28/44 = 7/11 و 17/11. » names no product); the revision pages fit 1366 and are
light (`revision/aksiya-talis-page.png`, `inshaat-talis-page.png`, `inshaat-talis-ecrans.png`); the end card of lesson 2
speaks for lesson 2 (`63-end.png`). No « خطأ » seen; nothing measured under 12 px (the smallest: the mirror's « P₁ »,
« M₁ » on `l3 22`, the rings' « 5 × 2 » on `39`, the trainer's blue lengths — all at about 12 px, on a fallback font).

## 5. Notes the fixes did not follow, that a student would feel

| First reading | Screenshot | What he feels |
|---|---|---|
| L3 N10 / L2 9 — the robot's line goes stale | `l3 …/54-leg-3-buoy.png`; `l2 …/51-forge2-use-right.png` | On the river the dock's sentence (« … الفلوكة تنتظرك. ») is still up and covers the boat's stern and half a crocodile — the owner's « messages never hide the robot ». In lesson 2 the yard's fact card (five rows) is still lit beside the tablet |
| L2 8 — the verdict shows nothing it is judged against | `l2 …/60-plateau-mission-1-built.png` | A violet bar on sand, no letter, no stake, no robot: the fact is in the sentence only |
| L3 N14 — the mirror's attack | `l3 …/22-forge1-attack.png` | The sentence names « حافّة الكوس على (P₆F) » and the figure shows no set-square; whether its lines still reach their feet before he answers was not shot |
| L3 N9 | `l3 …/44-forge2-tiles.png`, `49` | « لنقطة M من (AB) حيث MA/MB = p/q، على موازيين يشملان A و B » — the frame of the rule he writes is not a sentence one says to a student |
| L2 13 | `l2-trainer3/trainer/09-aksiya-q3-burhan-exam.png` | « النقط K, E, G و K, F, H » with Latin commas, alone above two options |
| L2 14 (sizes) | `l2 …/20`, `26`, `51`; `l3 …/18`, `44` | Tiles ≈ 15 px, tablets ≈ 15 px, the recall card ≈ 15 px: under the owner's 18 px for what he reads. Kit-wide |
| L3 N23 | every dock screen (`l2 33`, `l3 31`, `56`) | The objective banner and the button of the dock are navy on a sand world |
| L2 15 | `l2 …/51` | « … أو بالكسرين مختزلين — » ends a row on a dash |

## 6. What I could NOT see

- Whether KaTeX's fonts load on the merged branch (§0) — the only way to close that point is one picture.
- The step « الكوس » before any hover; the slide as a movement (two stills only); the third choice does not exist yet.
- The right last step of any forge (the shots named `…use-right` are the tablets); « ساعدني يا زيرو »; a third miss.
- Lesson 2: 01–19, 21–24, 27, 28, 30, 34, 35, 37–44, 46–49, 52–56, 58, 59, 61, 62 of the story; the hub but one
  picture; board, launch, sitting (132 shots) — not opened. The story, hub, board and launch ran before the two last
  trainer commits (the fix report says so).
- Lesson 3: 01–06, 16, 17, 19–21, 24–29, 32–35, 37, 38, 40–43, 45–48, 50–53, 55, 57–59, 63–68, 70–73, 75–79, 81, 83 of
  the story; hub, trainer (60), board, launch, sitting (122) — not opened.
- Sizes are estimated on pictures drawn with a fallback font, not measured in the page. Nothing was played by a hand.

## 7. What is left, in one line each

**Lesson 2 — back to fixes**

1. The « E » bubble on the recall card and on the register — `l2-story/story/57-plateau-arrive.png`, `36-workshop-plantD2-1-on.png`.
2. « ≠ » shown as « = » — `l2-story/story/51-forge2-use-right.png`, `l2-hub/hub/12-hub-rule-muqarana-madbuta.png`,
   `l2-trainer3/trainer/31-madbuta-q5-fix.png`: prove it is the run's fonts (one picture on the branch), or fix.

**Lesson 3 — back to fixes**

1. Tile b2 and the act's second choice are a decoy; the perpendicular mistake is gone —
   `l3-story2/story/08-forge1-divide-square-base.png`, `12-forge1-divide-unequal.png`, `18-forge1-tiles.png` (§3).
2. « C » unreadable on the verdict of a wrong answer — `l3-story2/story/80-plateau-mission-1-verdict.png`.
3. (with 1) the (AB) set-square lies across the ruler, and no set-square before a hover — `08`, `10`.
