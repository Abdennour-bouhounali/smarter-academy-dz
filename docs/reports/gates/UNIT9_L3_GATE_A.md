# Gate A — 4AM unit 9, lesson 3 `inshaat-talis` — first reading (2026-11-28)

**Verdict: « back to design ».** Ten blocking defects, twenty-two notes. The arithmetic of the page is right almost
everywhere. What sends it back is what the page does with the bank: two of the three keys build a construction that is
not the one the bank's model answers build, and the page tells the owner the opposite. The rest is smaller: predictions
that have no true answer when his construction is wrong, a mission verdict that calls a wrong answer right, two 3D steps
whose fact cannot be seen, and two ratios that are bank sheets.

Design read: `docs/reports/UNIT9_L3_INSHAAT_TALIS_DESIGN.md` (whole, 965 lines). Read against: `review.md` §A,
`SKILL.md` §0–§6, `play.md`, `defects.md` (D50, B17), root `CLAUDE.md`; `npm run -s lesson:brief -- inshaat-talis`,
`scripts/lesson-brief.mjs`, the catalogue entry, `scripts/lib/lessonAst.mjs › buildLessonIndex`, `coursesData.js`, the
old `lesson.config.js` (its `skills` and ids only), the 50 sheets of the bank (statements, expected answers, model
answers, signatures); `nilePyramids/Game.js` (`layout`, `stageData`, `buildWorld`, `buildField`, `buildRiver`,
`buildPlateau`, `buildTables`, `buildGivenLabels`, `registerOf`, `take`, `tie`, `checkMission`), `orders.js`,
`gestures.js`, `logic.js` (head), `Inquiry.jsx`, `forgeParts.jsx`, `components/GeoFigure.jsx` (head); lesson 1's
`forges.js` (forge 1), `tablets.js`, `limits.test.js`; `PYRAMIDS_WORLD_PLAN.md` §1, §2.1–§2.2, §4; `GAME_WORLD.md`
§2sexies and §2ter-4; `LESSON_LAB.md` (the rule on an instrument before its keys); lesson 2's gate report §5.

Nothing was built, run in a browser or committed. This file is the only file written.

---

## 1. The learning points: two, not four

**The catalogue and the bank are right; the brief is wrong.**

| Source | What it holds |
|---|---|
| `packages/core/curriculum/dz/lessons_4am_2026_2027.json` › `pointsToLearn` | TWO strings. `coursesData.js` turns them into `4am_inshaat-talis_P1` and `_P2`; `buildLessonIndex` (the validator) reads those |
| the bank, `questions[].learningPoints` | 180 questions: P1 primary 128, P2 primary 52. No P3, no P4 |
| the old `lesson.config.js` | uses only the ids P1 and P2 — but its `skills` array holds FOUR strings |
| `learning_points.lock.json` | no such file is tracked in this repository (`git ls-files`); nothing reads one |
| `npm run lesson:brief` | prints four lines |

**Where the four come from (the source `defects.md` D50 says was « not found yet »):** `scripts/lesson-brief.mjs`
lines 122–133 import the OLD lesson's `lesson.config.js` and print `LESSON_CONFIG.skills[i]` under the id
`${grade}_${code}_P${i + 1}`. The four strings are the old lesson's teaching list, not learning points. So:

- the brief's « P3 / P4: no exercise tests it » is an artefact;
- the brief's bank counts are printed beside the wrong wording: « P2 — تبرير التقسيم … 52 primary » is false. The 52
  questions are the catalogue's P2 (the fourth proportional and the roots: l1-007, l1-008, l1-010, l2-005 … l2-008,
  l3-006, l4-005, l4-007, l4-009, l5-003, l5-004, l5-006, l5-009 — I re-derived this list from the bank; it is the
  design's).

**What the lesson must do** — the design already does it (§1.1, §4.5, the coach `{ P1, P2 }`): every key and every
claim maps to the catalogue's P1 or P2, and nothing names P3 or P4. Two things to add:

1. Run `npm run validate:lessons -- --strict` right after the written world, as D50 asks.
2. Outside this lesson: correct `lesson-brief.mjs` to print the catalogue's `pointsToLearn`, and write the source into
   D50. Until then every brief of a lesson whose old folder still exists may print extra points.

---

## 2. What was re-computed

| Place | Re-computed | Result |
|---|---|---|
| Stage 1 | 5 × 9 = 45 (short of 47), 5 × 10 = 50 (over); 47 ÷ 5 = 9,4 | agrees |
| 🪢 R1 | right: 9,4 × 5; join $P_4$: 11,75 × 4 and a point at 58,75; set-square on (AB), opening 7: 5,6 × 4 then 24,6; four steps: 11,75 × 4 | agrees |
| 🪢 R3, attacks | 26 × 3/13 = 6, 26 × 4/13 = 8; share 6,5; A1 30/7 × 7; A2 4 × 6 then 6 | agrees |
| 🪢 tiles, 16 rules, the design's reading (a rule says « equal » when the case satisfies both tiles) | on R1, R2, R3 and on every wrong try he can make (4 or 6 steps, unequal steps, the wrong join, perpendiculars, lines through some marks only) | one holds — see N3 |
| 🪢 last step | 51 ÷ 6 = 8,5; $GM_4$ = 34; 4/5 × 51 = 40,8 | agrees — see B10 |
| Stage 2 | 138/7 ≈ 19,71; 19/27 < 3/4 < 20/26; 34 and 35 both nearer B | agrees |
| ⚖️ R1–R3 | 138/7, 184/7; J = 4: 34,5 / 11,5, ratio 3; J = 7, T = 4: 4/3; N: 368/3, 230/3; J = 13: inside, 8/5; J = 5: 8/3; post: 184/3 before A, 322/3; J = +3: ratio 4; J = 11: inside, 4/7 | agrees — see N4 |
| ⚖️ tiles, 16 rules | each built on R1–R3 | one holds |
| ⚖️ attacks, last step | 27: CK = 21; CL = 10,8, LD = 37,8; 21: EK = 15, KF = 6, EL = 35, LF = 14, 52,5 | agrees — see B5 |
| 📏 R1–R4 | 3,75; 9,6; 11,25 and 20/9; √34 between 5 and 6; ⅔√34 ≈ 3,89 | agrees — see B2 |
| 📏 tiles, the table of 16 | every cell | agrees |
| 📏 attacks, last step | 16/3 and 12; 8,4 and 30/7; 36/7 and 28/9; 53, 81 | agrees — see B10 |
| Mission | 464 = 16 × 29; 4√29 ≈ 21,54; 3/8; 1,5√29; W beyond C; 7/4, 7√29; CT = 5, CU = 6; 3/5 gives 3,2 | agrees — see B4 |
| River, 14 examples | every right value and every named slip | agrees — see N15 |
| Board, class test | 5,75; 30, 12, 70, 28; 16,5; 8; 9; 5; 21; 65 | agrees — see N16 |
| `lesson-bank-numbers --check` (re-run by me) | 5/2;5/7 · 3/4;3/7 · 3/5;3/8 · 8;6;5 · 20/3 | prints CLEAR on all — and two of them are bank sheets (B5) |

---

## 3. Blocking defects

### B1 — ⚖️ builds a construction the bank never builds, and the page says the opposite

**Place:** §1.1 (last paragraph), §4.2 (the whole key), §10.4 open question 2.

**What is wrong.** The page says the bank's « other method » — two parallel lines graduated alike through A and B —
stands on three sheets (l2-004, l3-004, l3-008) and is « read, never built ». The bank says otherwise. For a point
given by $\dfrac{MA}{MB} = \dfrac{p}{q}$, the model answer of EVERY construction question is that method:

| Sheet | Model answer (the bank's words) |
|---|---|
| l2-003 q1, l3-002 q1, l3-009 q1, l5-001 q2, l5-008 q2 | « $AF = p$ و $BE = q$ في جهتين مختلفتين، و $(EF)$ يقطع $[AB]$ في $M$ » |
| l4-001 q2, l4-003 q3, l4-004 q1 | « … في نفس الجهة، و $(EF)$ يقطع $(AB)$ في $N$ » |
| l4-002 q1, l4-010 q1 | both: opposite sides give the inside point, the same side the outside one |
| l3-008 q3 | Reem's error corrected on this figure |

Thirteen sheets carry it (add l2-004, l3-004, l4-001 … l4-004). The fan with $p + q$ steps appears in the bank only
when the ratio is given TO THE WHOLE ($\dfrac{AM}{AB} = \dfrac{3}{7}$, l2-001; outside by the opposite ray, l3-001).
A fan with $\lvert p - q \rvert$ steps appears nowhere. The bank's own reasoning for the outside point is
« $AB = 5u - 3u = 2u$ », read on the two lines.

So a student who seals ⚖️ as designed opens a sitting sheet, draws a fan, and is told to compare it « step by step »
with a model that draws something else. And the owner is asked to decide open question 2 on a count of three sheets.

**Smallest correction.**

1. Correct §1.1 and open question 2 with the real count.
2. Recommended: ⚖️'s experiment builds the bank's figure. He lays $p$ units on a line through A and $q$ units on the
   parallel through B, each above or below; the world joins the two ends and shows where that line meets (AB).
   - The wrong constructions are real and each has a fact he sees: the same side when the record says « between »
     (the point falls outside), $p$ and $q$ exchanged (the ratio comes out upside down — Reem's error of l3-008).
   - The rule becomes a true classification: opposite sides → inside; the same side → outside, on the side of the
     smaller term. It is no longer 🪢 with $n = p + q$ (N2).
   - Its reason is lesson 1's butterfly and nested figure, held.
   - The gestures are fewer than 25 signed marks clicked twice.
   - $\dfrac{p}{p+q}$ and $\dfrac{p}{\lvert p-q \rvert}$ stay where the bank asks them: the last step and the river.
3. Or the owner keeps the fan, knowing the sitting's model answers differ.

### B2 — 📏 lays the three lengths another way than the bank, and than its own proportion

**Place:** §4.3 (rule, tiles, tablet, last step), §3.2–§3.3 (`fourth`).

**What is wrong.** The bank's construction is the same on six sheets (l1-007, l1-008, l2-006, l2-007, l4-009, l5-003).
l4-009, with the design's own statement « $\dfrac{a}{b} = \dfrac{c}{x}$ »: « $OC = a$ و $OD = b$ على $[Ox)$ ،
$OE = c$ على $[Oy)$ ، والموازي لـ $(CE)$ المارّ بـ $D$ ». The two terms of the FIRST ratio stand on one ray.

The design puts $a$ and $c$ on $[Ox)$ and $b$ on $[Oy)$. Then:

- Thalès read on the design's figure is $\dfrac{a}{c} = \dfrac{b}{x}$, not the $\dfrac{a}{b} = \dfrac{c}{x}$ the
  tablet writes. He must exchange the means to see his own rule on his own figure.
- The inverted product is not the bank's. The bank's NISBA-MAQLUBA is $\dfrac{a \times c}{b}$ (l4-009: 10/3); the
  design's is $\dfrac{a \times b}{c}$ (9,6).
- The tile sentence fixes « $OB = b$ على $[Oy)$ », which the bank's model contradicts.

**Smallest correction.** Take the bank's layout: $a$ and $b$ on $[Ox)$, $c$ on $[Oy)$; join the end of $a$ to the end
of $c$; the parallel through the end of $b$. Then recompute R1–R4, the table of 16, the attacks and the last step.
With 8, 6, 5 the inverted product becomes $\dfrac{8 \times 5}{6} = \dfrac{20}{3}$, an answer of l3-010, l4-002 and
l4-006 — the collision §6 says was removed. R1's three numbers must change.

### B3 — a prediction has no true answer when his construction is wrong

**Place:** §3.2 (the stages), §4.1 R1 and R2, §4.2 R1–R3, §4.3 R1 and R3.

**What is wrong.** The prediction is asked about the TARGET; the fact shown is what HIS construction gives; and the
construction is free.

| Round | The case that breaks it |
|---|---|
| 🪢 R1, « أين يقع $M_1$؟ » — 9,4 · 7 (his opening) · 9 | Asked before the set-square. With perpendiculars $M_1$ is at 5,6; with $P_4$ joined, at 11,75: no choice is true. With opening 9 two choices read « 9 ». With unequal steps « his opening » does not exist |
| 🪢 R2, « بفتحة أخرى، أين تقع الحجارة؟ » | He is free to choose perpendiculars again: the stones then fall nearer A, and the screen teaches that the opening moves them |
| ⚖️ R1, « $\dfrac{AM}{AB}$ ستكون؟ » — 3/7 · 3/4 · 4/7 | He predicts 3/4 and joins mark 4: the world measures $\dfrac{AM}{AB} = \dfrac{3}{4}$. Either the screen says « كما قلتَ » to the JUZ-KULL error, or it says « لم يصب » beside a measure equal to his prediction |
| ⚖️ R2–R3, « أين يقع $N$؟ » | He predicts « بعد $B$ » (true of the record) and builds the inside point |
| 📏 R1 and R3, « أقصر من $b$ أم أطول؟ » | He predicts « أقصر » (true of $x$) and joins the other point: 9,6 is drawn, and his right prediction is called a miss |

**Smallest correction.** One rule for the kind: a prediction is asked when the construction is complete, about what
THIS construction will give, and its choices cover every outcome. For 🪢 R1: « أين يقع $M_1$؟ قبل العقدة 9 · بين
العقدتين 9 و 10 · بعد العقدة 10 » (5,6 · 9,4 · 11,75 each fall in one), asked after the set-square. For R2 the world
keeps his R1 join and set-square: he changes the opening and the side only, so one thing varies.

### B4 — the mission's verdict calls a wrong answer right

**Place:** §5, « The world's verdict ».

**What is wrong.** The verdict is « the channels reach (AC) on two knots, so the gate and the shadoof are in their
places ». Landing on a knot proves nothing, and the commonest slip lands on one: $\dfrac{BS}{BC} = \dfrac{5}{8}$ (the
other part) gives CT = 3; $\dfrac{1}{2}$ gives CT = 4. « Between two knots, so not where the record says » is the same
false inference the other way.

**Smallest correction.** The rope reads BOTH pieces of (AC), and the record's ratio is seen on the knots — lesson 1's
Thalès as the judge:

| He wrote | The rope reads | Against the record |
|---|---|---|
| 3/8 | TA = 3, TC = 5 | 3 to 5, the record's |
| 5/8 | TA = 5, TC = 3 | upside down |
| 3/5 | TA = 4,8, TC = 3,2 | not the record's |
| W right | UA = 14, UC = 6 | 7 to 3, the record's |

(AC = 8 = 3 + 5, so the knots are the record's own terms.)

### B5 — two central ratios are sheets of the bank (A9)

**Place:** §2 stage 2, §4.2 R1, the ⚖️ tablet's first formula, the ⚖️ last step, §8 board station 3.

**What is wrong.**

- $\dfrac{MA}{MB} = \dfrac{3}{4} \Rightarrow \dfrac{AM}{AB} = \dfrac{3}{7}$ is l4-010 (q2: « $AM = \dfrac{3}{7} \times 7$ »,
  with JUZ-KULL signed).
- $\dfrac{5}{2}$ inside, giving $\dfrac{5}{7}$, is l3-009 (q3). The last step's 21, 15, 6 are that sheet's 7, 5, 2
  times three. The board's station 3 uses 5/2 again.
- The mission's 3 : 5 is the bank's commonest ratio (eleven sheets), and its split 3–5–8 is l2-002's figure.

§6 says « CLEAR, free ». The repo script prints CLEAR because it compares numbers standing on one LINE; here the
ratio is in the statement and its answer in a question of the same sheet.

**Smallest correction.** New ratios for stage 2, the last step and the board, checked sheet by sheet (the statement
and every `expectedAnswer` and `feedback` of one sheet together). The limit of the script goes into `defects.md` A9.

### B6 — two 3D steps ask for a place nobody can find, and their fact cannot be seen

**Place:** §2, stage 2 (« stone ») and stage 3a (« side »); delta D2.

**What is wrong.** The owner refused a step where he places a point by an alignment nobody sees or types a length
blind, and asked to be shown first.

- **Stage 2.** He must stop on the knot where $\dfrac{MA}{MB} = \dfrac{3}{4}$. No knot is right, he has no method
  yet, and the answer is a SENTENCE (« أقرب إلى $A$ ممّا يقول السجلّ »): nothing the world does shows that
  19/27 is under 3/4.
- **Stage 3a.** At knot 4 the world « draws the plan's third side, not parallel ». The two directions differ by
  1,7° (4/6 against 5/8). At knot 3, by 5,4°. Nobody sees 1,7° on a 3D ground.
- **Stage 1 is sound**: the fifth lot stops 2 m short of the stake or runs 3 m past it, on a 47 m line.

**Smallest correction.** Keep the knot only at stage 1. At the river he measures the bank and reads the record; at
the plateau he measures the garden. Each of the two guesses becomes the first screen of its experiment, in 2D, where
the two ratios are written side by side. This also removes two of D2's three drawings (§5).

### B7 — the gesture of D2 is not defined, and it collides with the one that exists

**Place:** §2 (« stops ON a knot »), §10.1 D2.

**What is wrong.** Today a slide ends by itself when the keys are let go on the stake's knot (`gestures.js › tied`,
`Game.js › tie`), and E drops the rope. A slide where HE chooses the knot has no end: every release rests on a knot.
The page does not say what plants the stake.

**Smallest correction.** Write it: a visible button and a key (« اغرز الوتد », Space) that plant at the knot he
stands on; E still drops. One line in §2, one in D2.

### B8 — the rule is shown before its seal, around the forge

**Place:** §8, the lab instrument `fan` and the class test's teaser t1.

**What is wrong.**

- `fan` draws the whole construction — the auxiliary ray, the equal steps, the last mark joined, the parallels —
  and lets him see that the opening changes nothing. That is 🪢's rule and R2's discovery. `LESSON_LAB.md` asks an
  instrument to be safe before its keys: « states facts only, runs no procedure on its own ». This one runs the
  procedure.
- t1, asked BEFORE the lesson: « كم موازيًا يلزم لتقسيم قطعة إلى 3؟ » says that parallels divide a segment.

**Smallest correction.** Leave `fan` out of this build (with three lessons at once it is 250 lines saved), or list
it only once 🪢 is sealed. Replace t1 by the need: « بحبل معقود كلّ متر، هل تُقسَم 47 م إلى 5 قطع متساوية تنتهي كلّها
عند عقدة؟ ».

### B9 — the sentences of the kind `construct` are not written

**Place:** §3.3–§3.5.

**What is wrong.** The page gives the buttons and the facts, but not the lead of each mode nor the instruction of
each stage (about twenty sentences), and they are where a rule is most easily told (« ارسم موازيًا… »). A gate cannot
pass sentences it has not read. What is written is clean: no button and no chip of the strip says a rule.

**Smallest correction.** Add the table of `KIND_TEXT.construct` to §3, one line per mode and stage, and have that
table read again.

### B10 — three boxes of the last steps cannot be judged, or are already on the screen

**Place:** §4.1 line 1; §4.3 lines 1 and 4.

| Line | What is wrong | Smallest correction |
|---|---|---|
| 🪢 line 1, « نعيّن [ ] قطع » | The case's figure is drawn with « six rings »: he counts them (`play.md` §4: the world never asks a number it shows) | Draw the ray bare until line 1 is written |
| 📏 line 1, « $OA = $ [ ] و $OC = $ [ ] » | 9 then 7, with « $C$ » at line 2, is the same right construction: A and C mean nothing before he fills them. No fact can refuse it. Bound to $a$ and $c$, the line is a copy of the statement | Drop the line: the three ropes are drawn laid; the step starts at the join |
| 📏 line 4, « $c^2 = 2^2 + 7^2$ » | The same card says $c = 9$ | Another letter for the hypotenuse |

---

## 4. Notes

**The keys**

- **N1 — the brief** (§1 above): report its source and correct the script.
- **N2 — three rules, or three exercises of one?** As designed: 🪢 is the mother rule; ⚖️ inside is 🪢 with
  $n = p + q$ plus one conversion; 📏 is the same triangle with lengths in place of counts. Only ⚖️ outside is new in
  kind. With B1 and B2 corrected each key has its own figure (a fan; two parallel lines; two rays) and its own
  question (how many and which mark; which sides; which two points). I accept three keys on that condition.
- **N3 — 🪢, tile a2** (« فتحتها طول قطعة واحدة ») is TRUE as a sufficient condition. It is refuted only because the
  kit reads « عندما » as « exactly when », as lesson 1's forge does. Its refutation must say why his rule says
  « unequal »: « فتحتك 7، وليست طول قطعة ». b2: « مستقيمات عمودية على $(AB)$ », not « أعمدة ».
- **N4 — ⚖️, if the fan is kept**: R2's wrong construction J = 13 and the refutation of tile o3 need mark 13; the
  frame stops at 12. Mark 0 must not be clickable (the parallel never meets (AB)). The post is named J and so is the
  joined mark.
- **N5 — ⚖️'s tile sentence prints « الموازي من العلامة $p$ »**: half the rule is given, while the experiment lets
  him choose that mark.
- **N6 — 📏's tiles**: « $b$ » and « $a + c$ » are not errors students hold; all fifteen wrong rules fall on R1, so
  R2–R4 refute nothing.
- **N7 — 📏's experiment**: the free placement gives 3,75 in two ways. R4 writes 3 twice (a leg, and $a$). Its
  coefficient ⅔ is l2-008's. The bank cuts a root with 🪢's fan (l2-008, l3-006, l4-007, l5-009), never with the
  fourth proportional: R4 could be that.
- **N8 — the mirror builds the right construction after three tries**: it shows the procedure before the seal. It is
  a fact, not the rule's words; the seal's level must then be `guided`.
- **N9 — `divide` has six stages and six gestures**; ← → set the opening at one stage and slide the set-square at
  another. Fewer: the ray given in R1; after the set-square is chosen the world draws through every other mark.

**The story and the mission**

- **N10 — the need.** 9,4 is a decimal any metre reads, and lesson 1's masons built 77,5 from a typed number. A share
  with no finite decimal (47 into 3 or 7) makes « no rope marks it » true without a special law.
- **N11 — the mission needs ⚖️, not « the three keys »**: lines 1–2 are held tools, lines 3–6 are ⚖️; no line asks a
  count of steps, a join or a fourth proportional, and NISBA-MAQLUBA (22 signatures) is absent. It passes §A.7. One
  line of construction (« لتعيين $S$ دون قياس: [ ] خطوات، والموازي من العلامة [ ] ») in place of line 4 would make
  the claim true.
- **N12 — mission details**: line 6 holds three boxes (`play.md` §3: one line, one thing). $BW = 7\sqrt{29}$ equals
  the record's 7 by chance ($\lvert 7 - 3 \rvert = 4$, the coefficient of BC). The distractor 12 is not explained.
  The lead is long for a card of four lines.
- **N13 — some facts give the answer**: « $5 + 2$ أجزاء », « $3 + 5$ أجزاء », « $P_1$ … $P_5$ », « والقطع ستّ ».
  Lesson 1's facts point at the figure without the number.
- **N14 — one dock, one number twice**: the garden's side 8 and the new field's AC = 8; the 3-4-5 rope beside a side
  of 5 and his knots 3 and 4.

**The river and the satellites**

- **N15 — river**: « $L - k$ » is named « an added slip », not a mistake of that calculation. « $a + b - c$ » is
  negative on example 2 (10 + 4 − 15) and is not the additive slip, which is $b + c - a$. The examples reuse lesson
  1's 2/7 and 28.
- **N16 — the same numbers in three places**: the class test's e2 and e3 (2/7, 7/2 → 9, 5) are the ⚖️ attacks; legs
  4 and 7 → 65 stand in the river, the board and the class test.
- **N17 — the new launch family `3am.m4.r03`** is not a prerequisite of this lesson in the learning net. Add the link
  (`generate:learning-net`) or leave the family out of this build.
- **N18 — tablets**: 🪢's and 📏's first lines are about 190 characters, longer than any line lesson 1 proved. ⚖️'s
  first line ends without a verb (« والموازي من العلامة $p$ »).

**The Arabic**

- **N19 —** « الحبل لا يعلّم إلّا العقد » reads first as « teaches ». Clearer: « لا علامة على الحبل إلّا عُقَده ».
  « و47 لا تنقسم خمس قطع على العقد » → « و $47$ لا تُقسَم إلى خمس قطع متساوية تنتهي كلّها عند عقدة ».
- **N20 —** « مدّادي الحبال » is a coined noun (« شدّادو الحبال » is the usual one); « المتعلّم » for the apprentice is
  the platform's word for the student himself (« المتدرّب »). Both are nouns the owner reads first (D25).
- **N21 —** « AM/AB ستكون؟ » → « كم ستكون $\dfrac{AM}{AB}$؟ »; « والسجلّ يضع $N$ خارجها » → « خارج $[AB]$ »;
  « كلّ خطّ منه يقع على $[AB]$ نفسها » → « خطواتك تقع على $[AB]$ نفسها »; « اعقد خطوة » for a compass step.
- **N22 —** a space stands before « ، » after a formula in several strings (the river's recall, line 1 of 📏): the
  line can break before the comma (B6). « متساوية » before the seal and « متقايسة » on the tablet is right, if the
  tablet says the two are one.

---

## 5. The engine deltas

| # | Real? | Needed? | Honestly sized? |
|---|---|---|---|
| D1 | Yes: `stageData` is code, the plateau has no table and no forge, `worldState` reads `WORLD_TEXT.docks` | Yes, and lesson 2 needs the same contract | **No — about half.** See below |
| D2 | Yes | Only `lots` and `between` (B6) | Too large once cut: about 120 lines, with ropes and stakes that exist |
| D3 | Yes | Hardly | Fair |
| D4 | Yes: `checkMission` flies Zero and calls `toNoon` | The 3D picture, no | Fair, but on a ground D1 must first give |
| D5 | Yes: `KINDS` holds `plan`, `halfturn`, `scale` | Yes — the heart of the lesson | Fair for three modes (an existing kind is about 330 lines); heavy for one agent |
| D6 | Yes: `Mirror` and `Line` call `figureSpec`, `runCase`, `Gauge` | Yes | Fair |
| D7 | Yes | Yes | Fair |

**D1 is under-sized.** « Replaces the steps and keeps the scenery » leaves on the ground everything lesson 1 built
without asking the story:

- `buildField` plants the stakes A, B, C and the four canal ends and draws the triangle with its canals;
  `buildRiver` plants A, S, E and the far post F; `buildPlateau` writes A, H, D, G, M, the stick, the shadows, the
  ghost stick. Lesson 3 would stand a second A and a second B beside them.
- `buildGivenLabels` writes 63, 72, 81 in the top view; `registerOf` writes lesson 1's records by dock index.
- `checkMission` ends in `toNoon`: the sun turns and Ibn al-Haytham's box appears.
- The world is one code for two countries: every new word needs its key in France's file too.

Count 300 to 400 lines, not 180.

**Could the lesson do without each 3D delta?**

- **D1 — no, but build it once for lessons 2 and 3** (lesson 2's gate §5 gives the one contract). A cheaper variant
  exists for this lesson alone — story steps over the dock's EXISTING stakes (the field's bank side 81 into 5 lots,
  the river's AS = 72), about 40 lines — but it brings lesson 1's numbers back and gives the plateau no ground.
- **D2 — keep one third.** `lots` at stage 1 is a fact he sees, and it can be drawn with `layRope` five times.
  `stone` and `side` go to the 2D experiments (B6): the pedagogy gains, since the two ratios are then written.
  `between` is about 20 lines.
- **D3 — yes, almost free.** Plant the four boundary stones only. N (123 m beyond B) and the upstream post (61 m
  before A) run off the dock's ground towards the next docks; the tablet and the robot's sentence are enough.
- **D4 — yes, at little cost.** The mission is a card of computations. Its verdict can be the card's own figure
  redrawn true to scale after « تحقّق »: S, W, the two channels, and the four readings of B4. The three slides
  before it (20, 8, « between 21 and 22 ») become the card's figure. If lesson 2 builds the shared `build` primitive
  anyway, D4 is a call to it — do it last.
- **Stage 3a** (a plan drawn on sand) is a 2D thing: play it whole in the `fourth` experiment.

With these cuts the 3D work of this lesson is D1 (shared) plus about 150 lines, instead of about 600.

**D5:** the page says « one drawing, never a second renderer », but `GeoFigure` draws no compass, no set-square and
no knot ring: the view needs its own layer over the spec. Split the kind in three files by mode so three agents can
write at once.

---

## 6. What I could not check

- The kit's `judge` with a rule read as a recipe (⚖️, 📏): not read line by line; lesson 1's `tests` hook is the model.
- No pixel was measured: the sand at 600 px with marks up to ±12, the tablets' height, the mission card's lead.
- The signature counts of §1.1 (17, 21, 16, 22, 8, 4): the list of P2 sheets was re-derived, the counts were not.
- The strict script `scratchpad/l3/strict.mjs` and `nums.mjs` are not in the repository: I recomputed by hand and by
  my own script, and read the bank sheet by sheet for B1, B2 and B5 only.
- Lesson 2's numbers against this page's: lesson 2's design exists now (`UNIT9_L2_AKSIYA_TALIS_DESIGN.md`); not compared.
- Nothing was played: the six stages of `divide` were judged on paper.

## Documentation Sync

This gate wrote one file, this report. No contract changed. Owed by whoever corrects the design: `defects.md` D50
(the brief's source) and A9 (the script compares lines, not sheets).
