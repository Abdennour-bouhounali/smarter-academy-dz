# Unit 9, lesson 3 `inshaat-talis` — GATE B (2026-11-29)

An independent reading of the finished lesson, from its screenshots at 1366×768 and its code. Nothing was run: no walk,
no server, no test. Read-only on the code; this file is the only thing written.

**Verdict: back to fixes.** Five blocking defects, 25 notes.

Screens: `/tmp/claude-1000/-home-abdennour-Projects-smarter-academy/8bec837f-11b4-4da7-8d9e-65101e29bd52/scratchpad/x5/`.
Story = `l3-story6/story/` (08:30–08:32, 68 shots, 1099 ok / 0 FAIL — the only run after the 🪢 text change). Hub =
`l3-fhub/hub/` (08:01). Trainer, board, launch, sitting = their one run (07:50–07:56, before the 🪢 text change).

Opened with the eyes (57 pictures): story 01–13, 14–19, 20–33, 35, 37, 39–41, 44–55, 57, 59–65, 67, 68; hub 01, 06, 08,
12, 18, 19; trainer 01, 03, 05, 08, 10, 23, 26, 39, 41; board 03, 11, 17; sitting 04, 07; launch 02. Six regions were
cropped and enlarged before judging a size or a reading order (tiles of 🪢, frame of 📏, tablet ⚖️, the mirror of ⚖️'s
attack, the mission card's figure, the verdict figure, the trainer's two-lines figure).

A correction to my own first reading, kept here because it is the checklist's point 5: at screenshot size the tablet's
small fractions, the mirror's lengths and the mission card's figure all looked under 12 px. Enlarged, their capitals
measure 9–10 px high, which is a font of about 13–14 px. They pass. No size defect is claimed below.

---

## A. Blocking

### B1 — 🪢 the step « الكوس »: the student cannot know what either button will do

No screenshot exists of this step (the walk shoots the open, the prediction and the result). Read in the code:
`constructText.ar.js › divide.square`, `divide.btn.onJoin / onBase`, `InquiryConstruct.jsx › DivideColumn` (stage
`square`), `ConstructSand.jsx` line 303.

What he sees: the sentence « ضع الكوس على أحد المستقيمين: يرسم البنّاؤون به من العلامات الأخرى. » and two buttons,
« الكوس على $(P_7B)$ » and « الكوس على $(AB)$ ».

What is wrong:

1. The sentence has no object. The builders draw *what* from the other marks? Nothing says a line, nor in which direction.
2. The same words give two different acts. « الكوس على $(P_7B)$ » makes the world draw PARALLELS to $(P_7B)$
   (`09-forge1-divide-equal.png`). « الكوس على $(AB)$ » makes it draw PERPENDICULARS to $(AB)$
   (`07-forge1-divide-predict.png`, `08-forge1-divide-unequal.png`). Nothing on the button tells the two apart.
3. The kind contradicts itself. In the mode `fourth`, « الكوس على المستقيم الموصول: مرّره … » gives a parallel to the line
   it lies on. By that reading « الكوس على $(AB)$ » should give parallels to $(AB)$.
4. The sand shows nothing while he chooses: the set-square is drawn only from the stage `predict` on. No ruler is drawn
   at any stage, so « sliding » is never seen.
5. The two pictures do not agree. On `07` the lines follow the set-square's free leg; on `09` they follow the leg that
   lies on the line.

This is the owner's question of this morning (« on AP₇ or on P₇B? ») with the candidates changed and the act still
unexplained.

Smallest correction: name the act on each button, in the words the tiles already use (`forges.js` b1, b2), and say the
object in the sentence. For example « بالكوس يرسم البنّاؤون مستقيمًا من كلّ علامة أخرى: » then « موازيًا لـ $(P_7B)$ » and
« عموديًّا على $(AB)$ ». Draw the set-square, with a ruler under it for the parallels, on the sand while the button is
focused. Naming two acts is not telling the rule: which one gives equal parts is still his to find.

### B2 — 📏 mode `fourth`: « أيّ قطعة هي $x$؟ » asks for a thing the screen never defines

Files: `50-forge3-fourth-joinD.png`, `51-forge3-fourth-shape.png`, `53-forge3-fourth-hyp.png`; the stage `read` itself
has no screenshot (read in `InquiryConstruct.jsx › FourthColumn`, `constructText.ar.js › fourth`).

- The lead is « على المخطّط: الحبلان $a$ و $b$ على $[Ox)$ والحبل $c$ على $[Oy)$. صِل نقطتين، ومرّر الكوس، ثمّ اختر $x$. »
  No sentence before the facts card says what $x$ is. The mode `ratio` has a record card (« السجلّ: … ») on every
  stage; `fourth` has none.
- The sand writes 15, 13 and 12 on its measure bars and never « $a$ », « $b$ », « $c$ » (`ConstructSand.jsx › FourthSand`,
  the three `Dim`). Which rope is $a$ is learnt only from the facts card, after the round.
- So the question « أيّ قطعة هي $x$؟ اضغط عليها. » between OF, EF, DF and OD is a guess for a student who has never
  made this construction.

Smallest correction: a record card on every stage of a `fourth` round, as in `ratio`: « المطلوب: الضلع الآخر للمخطّط،
$x$ حيث $\dfrac{a}{b} = \dfrac{c}{x}$ » (the last step of this same forge already writes it that way,
`60-forge3-use-wrong.png`), and « $a = 15$ », « $b = 13$ », « $c = 12$ » on the three bars. The forbidden words of the
design (« $\frac{b \times c}{a}$ », « نصل $C$ بـ $E$ », « الرابع المتناسب ») stay unsaid.

### B3 — the right tile is the FIRST of its column, in all six columns of the three forges

Files: `13-forge1-tiles.png`, `35-forge2-tiles.png`, `55-forge3-tiles.png`; `world/forges.js`.

- `right: { lines: 'b1', steps: 'a1' }`, `{ sides: 's1', marks: 'c1' }`, `{ join: 'C', read: 'OF' }`: each is the first
  entry of its `options`, and `kit/RuleForge.jsx` line 607 renders `s.options` in the order written. The kit has no
  shuffle for tiles. The screenshots show that order.
- By the second forge « take the top one of each column » is a rule that works, without any mathematics.
- A second tell in 🪢: a1 « n خطوات متساوية على نصف مستقيم، بأيّ فتحة » is the only tile of the eight that wraps on two
  lines.

Smallest correction: re-order the six `options` arrays so that the right tile stands in a different row in each column;
shorten a1 to one line (« n خطوات متساوية، بأيّ فتحة ») or let a2 wrap too.

What is sound in the tiles, read one by one in the code: each wrong tile is a mistake a student really makes — the
opening taken as the length of a part (a2), n − 1 steps (a3), unequal steps (a4), perpendiculars to (AB) (b2), every
mark joined to B (b3), the mark before the last (b4), the marks exchanged (c2), two openings (c3), p and p + q (c4),
the sides exchanged or always one way (s2, s3, s4), E joined to D, and x read as EF, DF or OD. I did not run
`forges.test.js`, which is said to prove that exactly one rule holds; I read no case against it.

### B4 — the boat's two cards are navy

Files: `21-leg-1-ready.png` (« الفلوكة إلى المرسى التالي »), `24-leg-1-over.png` and `45-leg-3-over.png`
(« وصلتَ إلى المرسى »); `43-leg-3-ready.png` not opened, same card.

A night-blue sheet with white text over a dimmed world, shown six times in the story (three legs, two cards each). The
owner's rule: no navy screen inside a lesson, sheets are light and in the world's colours. `UNIT9_FINAL_PASS.md` §6
lists the order card, the end card and the practice result as made light; these two were left. The practice result
(`l3-fhub/hub/19-practice-result.png`) and the end (`68-end.png`) are indeed light.

Smallest correction: give the leg's ready and over cards the tone of the others (`Card tone="np-sheet"`, in the scope
`data-gameworld='nile-pyramids'`).

### B5 — the mission's verdict figure cannot be read around C, and six of its letters are explained nowhere

Files: `65-plateau-mission-1-verdict.png` (a wrong answer), `67-plateau-mission-2-verdict.png` (the right one), both
enlarged.

- « C » is printed under a tick, a dashed line and the rope; « 63 » is glued to it and reads « C63 »; « 6 », « E » and
  « 63 » sit in one cluster; on `65`, « 21 » is struck through by a dashed line; on `67`, « F » and « G » share one dot.
- The card's text names A, B, C, S and W. The figure adds E, F, G, H, T and U, and the lengths 21, 6, 63 and 36, with
  only the caption « الشكل بمقياسه الحقيقيّ: ما بنيتَه أنت. » What the rope reads on (AC) — AT : TC = 21 : 6 and
  AU : CU = 63 : 36 — is the whole point of the verdict, and no word says that T and U are those readings.
- `UNIT9_L3_WALKS.md` noted « crowded near B (F, S, T) »; the final pass placed the names. The crowd is now at C.

Smallest correction: move « C » clear of the three lines that cross it; write AU's length away from C, or write the two
ratios instead of four lengths (« $AT : TC = 21 : 6$ », « $AU : UC = 63 : 36$ ») on one line under the figure; drop the
names E, F, G and H, which the verdict does not use (the marks' dots are enough).

---

## B. Notes (polish)

The three that matter most are N1, N2 and N3.

| # | File | What | Smallest correction |
|---|---|---|---|
| N1 | `10-forge1-divide-keep.png`, `11-forge1-divide-given.png`, `30-forge2-ratio-given.png`, `52-forge3-fourth-given.png` | On a `given` or `keep` round the lead still orders the whole construction (« اعقد خطوات بالمدوّر، ثمّ صِل … وضع الكوس », « اختر عددها وجهتها … ثمّ صِل ») while he can only predict: the one chip is « التوقّع ». He looks for controls that are not there | `leadOf` returns the round's own sentence (`predictGiven`, `ratio.given`, `fourth.given`) on those rounds |
| N2 | `29-forge2-ratio-exchanged.png` … `33-forge2-ratio-R4-outside.png` | Once the result is shown, the number of marks he chose is written nowhere: he must count rings 13 px apart. On `30`, the apprentice's two openings, the very fact of the round, are not on the sand: five rings 8 px apart, touching | Write the count at the end of each run (« 5 » by F, « 4 » by E) and, on the apprentice's round, the opening (« 5 × 2 », « 4 × 3 ») |
| N3 | `35-forge2-tiles.png`, `57-forge3-refuted.png`; `35`/`37` and `55`/`57` compared | Log cards do not carry the act that tells them apart: two cards « $N$ على $(AB)$ · $\tfrac{NA}{NB} = \tfrac95$ » (one inside, one outside); three cards « $a = 15$، $b = 13$، $c = 12$ ». And the log is taller than its panel: ⚖️ has seven cards, five show; 📏 has five, three show, with no sign that more exist | Tag: « بين $A$ و $B$ » / « بعد $B$ » for ⚖️; « $E$ ـ $D$ ، $x = OF$ » for 📏. A cue (« ↑ 2 ») or smaller cards when the log overflows |
| N4 | `l3-trainer/trainer/23-muwaziyan-q3-twoLines-exam.png` | The marks to count are tick strokes; the first is half a step from B's dot and merges with it, the last with E's. Seven or eight? Two or three? The answer is that count | Rings at the marks, as in the experiment, or the first tick a full step from the point |
| N5 | `08-forge1-divide-unequal.png`, `09`, `10` | After the result the two knot ticks stay on [AB] without their numbers, beside the equality ticks: three kinds of stroke on one line. « $M_1$ » sits on the dashed line from $P_1$ | Hide the knot ticks with their labels; put « $M_1$ » under the point |
| N6 | `53-forge3-fourth-hyp.png`, `54-forge3-fourth-end.png` | From the stage `join` on, the legs 4 and 5 of the right triangle lose their numbers: « √41 » stands unexplained. « E » is struck by the arc and the rope | Keep « 4 » and « 5 » while the triangle shows; move « E » left of the axis |
| N7 | `55-forge3-tiles.png`, `60-forge3-use-wrong.png` | 📏's frame is plain text: « على [Ox) OC = a … » renders as « OC = a [Ox) », which reads « a[Ox) ». ⚖️'s frame goes through MathText, this one does not | MathText, with a word between: « على $[Ox)$ النقطتان $C$ و $D$ حيث $OC = a$ و $OD = b$ » |
| N8 | `61-tablet-3.png` | « 5. » alone on the last line (« ضلعاه 4 و / 5. ») | A no-break space in « 4 و 5 » |
| N9 | `41-tablet-2.png`, `l3-board/board/11-name-nuqtat-nisba.png`, `35` | « لـ $\tfrac{MA}{MB} = \tfrac pq$: … » — a preposition glued to a formula; « موازيين يشملان A و B » | « لتعيين $M$ حيث … »; « موازيين يمرّان بـ $A$ و $B$ » |
| N10 | `44-leg-3-buoy.png`, `45-leg-3-over.png` | The stage's last line of the robot (« … الفلوكة تنتظرك. ») is still up during the leg: it covers the boat's stern and half a crocodile, then sits under the arrival card. Probably the walk's speed, not checked by hand | Clear the line when the leg starts |
| N11 | `46-plateau-arrive.png` | The world's « E » marker is drawn over the card « من المرسى السابق » and hides « AB = » | Keep 3D prompts out of the cards' rectangle, or the card above them |
| N12 | `25-river-arrive.png` | The card « من المرسى السابق » has six lines under its title (a card is four at most) | Two facts: « 6 م: قبل $B$ · 7 م: بعد $B$ » and the third |
| N13 | `20-top-field.png` | The seven lots are six names on the boundary, not seven strips; « L » (his stake of 7 m) and « M1 » are stacked; « 47 » covers the boundary between M3 and M4 | Tint the strips alternately; remove L once the lots are drawn; « 47 » outside the field |
| N14 | `16-forge1-agreed.png`, `17-forge1-attack.png` | The mirror's attack draws its lines down to their feet BEFORE he answers (the experiment stops them at 80 % until the result), and shows no set-square though the sentence names it | Stop the lines short until the answer |
| N15 | `06-forge1-divide-open.png`, `26`–`28`, `47`–`49` | The column under the controls is two-thirds empty while the compass and its « 3 » are tiny; « 25 » is written twice under the stone; the dial of 📏 R0 is labelled « المخطّط » for a knot | A larger compass; one « 25 »; the label « العقدة » |
| N16 | `59-forge3-attack.png` | OF and « 5,625 » are red in the mirror: a length, not an error | The world's gold, as on the sand |
| N17 | `l3-fhub/hub/06-door-lab.png` | The lab's description is cut with « … » (lesson 2's tool, shown under this lesson's door) | Two lines, or a shorter sentence |
| N18 | `l3-board/board/03-ask-fence.png` | « 23 » (AB) stands at M2 and reads as a length there | Under the segment, toward B, or in the statement |
| N19 | `l3-trainer/trainer/08-taqsim-q3-readFan-exam.png` | The answer labels write « AM2 » where the statement writes « $AM_2$ » | A subscript |
| N20 | `01-title.png` | The 3D sign « حقل النيل » shows through the title (known); the subtitle says « خمسة مراسٍ » and this lesson plays three stages — unsure whether it is the world's or the lesson's count | Hide the sign under the title; check the number |
| N21 | `68-end.png`, `l3-fhub/hub/19-practice-result.png` | « هذه نسخة أولى من العالم: مراحله تُبنى تباعًا. » is a builder's note shown to a student; a counter labelled « الأخطاء » | Remove the note; « المحاولات » |
| N22 | `62-plateau-fieldBC-between.png` | The robot says « سجّلته في سجلّ الحقل » while the card is titled « مخطّط البنّائين » | One name |
| N23 | `02-field-arrive.png`, `25`, `46` | The objective banner and the HUD chips are navy (kit, every world; the final pass left them on purpose) | The owner decides |
| N24 | `26-forge2-ratio-open.png`, `28-forge2-ratio-guess.png` | R0 gives one try, then « التالي »: he never sees the other side (« أقرب إلى $B$ ») | A second try allowed |
| N25 | `19-tablet-1.png`, `64-plateau-mission-1-card.png` | The yellow button's lower edge looks clipped by its sheet | Padding under the button |

---

## C. What holds (seen)

- The boundary stage: the facts « القطعة السابعة تنتهي قبل الوتد $B$ » and « … تتجاوز الوتد $B$ » in two colours that are
  not red, and the robot's « لا علامة على الحبل إلّا عُقَده … » (`04`, `05`).
- 🪢 R1 after the owner's remarks: « 6 » and « 7 » are apart, the second on a leader, and the question is on one line
  (`07`). The perpendiculars give 4, 4, 4, 4, 4, 4 and 23; the parallels seven times $\frac{47}{7}$ (`08`, `09`).
- No « خطأ » as a verdict anywhere seen. A miss is « توقّعك لم يصب هذه المرّة. » and a fact (`31`); a buoy missed gets a
  fact (`23`, hub `18`).
- Each buoy asks one bare calculation, no letter, no figure (`22`, `44`, hub `18`, trainer `05`).
- No formula broken across two lines on any screen opened. The facts cards are four lines at most.
- The three last steps: every box says what goes in it; each wrong answer gets a fact of its own (`18`, `40`, `60`).
- The forge sheets, the tablets, the mission card, the end, the hub, the knowledge map, the board and the sitting are
  light. The 16 rules of ⚖️ read well in two-line tiles and two-line chips (`35`, `37`).
- No rule's words were found in an experiment's sentences (`constructText.ar.js` read whole).

## D. What I could NOT see

- **The stages the walk does not shoot**, judged from the code only: 🪢 « الوصل » and « الكوس », R2's « الفتحة »; ⚖️
  « العلامات » (the two dials and « فوق / تحت ») and « التوقّع »; 📏 « الوتر » as an act, « الوصل » of R1, « الكوس »
  (the pass) and « القراءة ». B1 and B2 rest on code, not on a picture.
- The third miss (the mirror builds the record), the refusals (« هذه فتحتك في البناء الأوّل », « تسع علامات على الأكثر »),
  « ساعدني يا زيرو » and its two-case nudge, a last step being written one line at a time, the success sentence after
  the mission.
- **The revision page**: no screenshot of this lesson. `UNIT9_FINAL_PASS.md` §11 says its arcade overflows the window
  to the left at 1366 and is night-blue, and that this was not fixed. If so it breaks the same rule as B4, for this
  lesson too. I did not see it.
- The teacher's memo page; the print sheet.
- Not opened: story 34, 36, 38, 42, 43, 56, 58, 66; most of the hub, trainer, board and launch shots; 123 of the 125
  sitting shots (two opened).
- Nothing was played by a hand. `play.md` §5 (stop on a mark, put a thing down, look for the next lit place) is not
  judged here. Whether N10 happens at a student's pace is unknown.
- The trainer, board, launch and sitting ran before the last 🪢 text change.
