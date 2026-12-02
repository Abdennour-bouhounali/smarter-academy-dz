# 4AM unit 9, lesson 2 — `aksiya-talis` « الخاصية العكسية لخاصية طالس وإثبات التوازي » — DESIGN v3 (2026-11-28, nothing is built)

**Status: a design page, v3.** Gate A's first reading (`docs/reports/gates/UNIT9_L2_GATE_A.md`, « back to design »,
B1–B5, N1–N18) is answered in v2; its second reading (`docs/reports/gates/UNIT9_L2_GATE_A_2.md`) gave « go » with seven
conditions and ten notes, folded in here (« Gate A, second reading, answered », at the end). §9.1 is the complete
contract of lesson 2's 3D needs; §10 is the build plan. No code was written, no commit, no server, no walk, no
test suite. Branch `feat/thales-pyramids`. The lesson is played on the unit's world « الأهرامات » (`nile-pyramids`),
after lesson 1 `talis-hisab-atwal` (v2, built), and shares its 3D deltas with lesson 3 `inshaat-talis`
(`UNIT9_L3_INSHAAT_TALIS_DESIGN.md` § 10.1, D1–D4).

**What was read**: root `CLAUDE.md`; the skill `.claude/skills/lesson-v2/` (`SKILL.md`, `review.md` §A and §B, `play.md`,
`defects.md`); `npm run -s lesson:brief -- aksiya-talis`; the lesson's catalogue entry
(`packages/core/curriculum/dz/lessons_4am_2026_2027.json`, `.generated/curriculum-export.json`); the 50 sheets of the
bank (every statement, question, expected answer, misconception value — digest in the scratchpad `l2/digest.txt`);
`PYRAMIDS_WORLD_PLAN.md` §0–§4; lesson 1 as built (`world/story.js`, `forges.js` §1–§2, `inquiries.js`, `run.js`,
`practice.js`, `trainer.js` head, `knowledge.js` card list, `tablets.js`, `journey.js`, `math.js`, `board/script.js`
head, `revision.js` head, `lesson.pack.js`); the world `gameworld/nilePyramids/` (`Game.js` header, `layout`,
`stageData`, order handling, `checkMission`, `toNoon`; `logic.js` head; `orders.js`; `strings.ar.js`); `GAME_WORLD.md`
§2ter-4 and §2sexies; `kit/claims.js`; `launchkit/families.js` (`3am.m2.r03`); the lab registry and `RopeTriangle.jsx`
head; `manipulations/logic/parallelLevel.js` head; `core/arithmetic/thales.js › converse`; the French design
`UNIT_3E_THALES_DESIGN.md` « Lesson 3 »; gate A's report (whole); lesson 3's « Engine deltas ».
**NOT read**, by the owner's rule: the lesson's old version, `docs/sources/**`, the textbook.

**Every number on this page** was computed exactly (scratchpad `l2/final2.py` → `l2/final2.out`; Fractions; signed
abscissas on two lines through the vertex; a « gap » is the distance from a stake to the reference line) and checked by
`node scripts/lesson-bank-numbers.mjs aksiya-talis --check …` (§5). Scratch folder:
`/tmp/claude-1000/-home-abdennour-Projects-smarter-academy/8bec837f-11b4-4da7-8d9e-65101e29bd52/scratchpad/l2/`.

---

## 1. What binds; what he holds, what is new; the keys

### 1.1 What binds — two الكفاءات (confirmed by gate A)

The lesson declares **exactly the catalogue's two learning points**, ids and wording unchanged:

- `4am_aksiya-talis_P1` « تطبيق الخاصية العكسية لخاصية طالس للبرهنة على توازي مستقيمين أو إثبات عدم توازيهما »;
- `4am_aksiya-talis_P2` « التأكيد والتحقق من شرط استقامية النقط وترتيبها بنفس الترتيب على المستقيمين المتقاطعين ».

`lesson:brief` prints three because `scripts/lesson-brief.mjs` (lines 125–132) prints the OLD `lesson.config.js ›
skills` numbered by index (gate A §2; ledger D50). The bank tags P1 (234) and P2 (19 tags, 14 primary: every one an
ORDER question or a parallel question on an order trap). So the sitting proves both points. The « same order » is taught
inside 🔁 (P1 + P2) and carried by the trainer kinds `tartib`, `mawdi`, `arba` and the class test's t1, e4.
`npm run validate:lessons -- --strict` runs right after the written world.

**What the bank asks** (50 sheets, 215 questions; 152 rational answers, 46 choices, 16 written proofs):

1. Two ratios from the vertex, reduced (48 of 50 sheets), then « متوازيان؟ علّل » or « اكتب البرهان ».
2. Nested and butterfly in equal shares; 8 sheets ask the SAME ORDER, with the trap « equal ratios, one point on the other
   side » (l1-001, l2-010, l3-010, l4-003 q4, l4-004 q2, l4-010, l5-006).
3. **Not parallel** (14 sheets): unequal ratios compared EXACTLY — two sheets attack rounding (l3-004 « ≈ 1,7 »; l3-007
   « 7/9 ≈ 0,8 and 10/13 ≈ 0,8 »), several compare by the cross product.
4. Where to put a point so that the lines ARE parallel: a length AND a side (l4-004 q1, l5-002 q4, l5-004 q4, l5-006 q5,
   l5-008 q4, l4-010 q5).
5. Its errors: the inverted ratio, the piece for the side, the order forgotten (TALIS-TARTIB-MANSI), Pythagoras first.

### 1.2 §0ter — what he HOLDS (never forged again)

From lesson 1 (🔑 📐 🦋 🔍 sealed): the Thalès situation in any position, nested and butterfly; its three equal ratios
« a length from the vertex over the whole side »; a length by the cross product, pieces included; k; the ratio gauge;
the half-turn. He met, on lesson 1's old canal, « not parallel → the ratios differ », seen once, never used as a proof.
From earlier years: **two fractions that reduce to the same one are equal** ($\frac{12}{21}$ and $\frac{20}{35}$, both
$\frac{4}{7}$ — 3AM `3am.m1.r08`), the fourth proportional, the order of points on a line, and « two lines at one distance
from each other everywhere are parallel » (1AM). He does NOT hold a way to decide two ratios of LENGTHS that do not reduce
to one fraction at a glance (C5): that is 🧭.

### 1.3 What is NEW for him (each key answers one)

1. **The property reversed needs TWO conditions** — two equal ratios FROM THE VERTEX, on the two lines, **and** the points
   in the same order; and **which two ratios count** (the third, $\frac{CD}{AB}$, proves nothing).
2. **How to compare two ratios OF LENGTHS that do not reduce to one fraction at a glance — where decimals tempt — so that
   the conclusion is certain** — exactly (the cross products, or the two fractions
   reduced), never two rounded decimals — **and what an exact difference proves**: the lines are not parallel, they meet
   (if they were parallel, Thalès would make the ratios equal).

### 1.4 The keys — two RULES, and why this cut

| Key | id | Rule | Nature | Experiment (kind, mode) | الكفاءات |
|---|---|---|---|---|---|
| 🔁 | `al-aksiya` | $O, A, C$ and $O, B, D$ aligned **in the same order**, and $\frac{OC}{OA} = \frac{OD}{OB}$ ⟺ $(AB) \parallel (CD)$ (on two secant lines) | a condition with two parts (a classification of placements) | `stake` / `plant` | P1, P2 |
| 🧭 | `muqarana-madbuta` | the two ratios are compared by the **cross products** $OC \times OB$ and $OD \times OA$ (or the fractions reduced); different products ⟹ the lines meet, not parallel | a **procedure** (a method of decision), with its consequence | `stake` / `extend` | P1 |

**What 🧭 states that 🔁's sealed sentence does not** (gate B3): 🔁 says « parallel exactly when the ratios ARE equal ». It
does not say HOW one knows two ratios are equal or not. The bank's students decide with rounded decimals (l3-004,
l3-007), with the numerators alone, or with the wrong diagonal of the cross product; every one of these methods gives a
certain-looking and false verdict on a case the world can show (§3.2). 🧭 is that method — the one comparison under which
« different » is a proof — and the proof by contradiction it licenses. It is not 🔁 read backwards: its tiles are four
METHODS run on the same placements, and three of them are rules students really hold, each refuted by its own computed
round. (Tried first, as gate B3 suggested: a frame [how we compare] × [what we compare]. The « what » column — the two
ratios from O against one ratio and the third — repeats 🔁's E2 and is already refuted when 🧭 opens: it was dropped.
A one-key cut was considered and refused: it would leave the rounding error, half the « not parallel » sheets, with no
tile and no refutation.)

The weights follow the bank: 🔁 carries ~85 % of the questions (two ratios, the order, the conclusion) and gets the world
stage that NEEDS it, the richer experiment and the last step in the exam's shape; 🧭 carries the 14 « not parallel »
sheets. One kind, two modes, no mode used twice (`review.md` §A.2), neither a mode of lesson 1's `plan`, `halfturn`,
`scale`.

**ONE law** for the world, the kind and the lab: `core/arithmetic/thales.js › converse` (signed abscissas →
`ratiosEqual`, `sameOrder`, `parallel`) plus an exact `meet` (E8). The world's verdict on « parallel » is always **the
same knotted rope carried from one end to the other**: laid square to the reference line at the first stake, carried to
the second and laid square again, it reaches the line exactly, stops short of it (amber), or passes it (violet) — the
gap measured at two places. « Where do they meet » exists only on the 2D sheet (mode `extend`), where a meeting 314 m or
432 m away (as built: X2 140 m) is drawn with the two lines visibly apart (C2). No spirit level, nothing true by decree.

---

## 2. The story — the stages in order, and what he holds at each forge

`story.stages = ['field', 'workshop', 'plateau']`; two felucca legs. Docks 3 and 4 are off the route (scenery only: no
river step is replayed). Every stage is played from the story's data by the SHARED contract D1 (§9.1); every judged
gesture is a SLIDE (D2); every verdict is drawn by the shared build primitive (D3/D4). Nothing is typed in the world.

| # | Dock / stage | What he does | Key | He HOLDS when the forge opens |
|---|---|---|---|---|
| 1 | « حقل النيل » — a new field after a new flood | 2 measuring slides + 2 PLANTING slides (judged) | 🔁 | the record $AB = 55$, $AC = 88$; canal 1: $AM = 30$, every knot where he planted $N$ and what the carried rope did, the last one « exactly »; canal 2: $AP = 15$ behind $A$, every knot and side where he planted $Q$, the last one « exactly » |
| ⛵ | leg 1 → 2 | four buoys (§6.1) | 🔁 | — |
| 2 | « ورشة البنّائين » — the masons' YARD | 2 measuring slides (the apprentice's track judged), 1 planting slide | 🧭 | the old track $OA = 22$, $OB = 33$; the apprentice's $OC = 36$, $OD = 42$ and its rope (passes the old track by about 8 m); his own stake $D'$ at 54 and its rope (exactly) |
| ⛵ | leg 2 → 5 | four buoys | 🧭 | — |
| 3 | « ظلّ الهرم الأكبر » — the stone road | the mission card, the road built (D4) | both | everything |

Rules on every stage: the whole instruction stays (`story.objective`); the card « من المرسى السابق » (`story.recall`); the
next place is lit; he cannot board before the stage is done; Zero is the only character.

### 2.1 Stage 1 « حقل النيل » — the new canals

**The situation.** After each flood the rope-stretchers re-stake the fields. The new field $ABC$: $B$ and $C$ on the bank,
$A$ inland; the record « سجلّ الحقل » gives $AB = 55$ and $AC = 88$ ($\cos A = \frac{44}{125}$, drawing only; the river side
is 85,8, written in the forge's mirror only, §5). The farmers want two canals **at one distance from the river side**
(« على بُعد واحد من الضفّة ») so that the strip of land beside the river is as wide at one end as at the other; the second
canal waters the back plots behind the corner and must run **at one distance from the first canal**.

Steps (`story.ground.field`, D1; `slide.compare`, D2):

1. **slide (measure)** $A \to M$ on $[AB]$, the farmers' stake: the rope reads $AM = 35$ (as built; v3: 30).
2. **slide (plant)** from $A$ along the line $(AC)$ — **towards $C$ or behind $A$: the side is the way he walks**
   (`both: true`, §9.1 need 3). While he holds the rope two buttons stand on screen (C4): **« اغرس الوتد هنا »** (key
   Enter — the judged act) and **« ضع الحبل »** (key E — nothing is judged, the rope goes back, `play.md` §1). Letting go
   of the arrows only settles the rope on a knot. On « اغرس الوتد هنا » the masons plant $N$ on that knot, dig $(MN)$, lay the rope square from $M$ to
   the bank $(BC)$ and carry it to $N$ (close shot on its end, §2.4). Computed:
   - **56 towards $C$**: the rope reaches the bank exactly (19,2 m at $M$, 19,2 m at $N$) — the step is done; a star at the
     first try ($\frac{35}{55} = \frac{56}{88} = \frac{7}{11}$);
   - 57: passes by 0,6 m (a thin violet overrun, seen on the close shot); 22 (the inverted ratio, 21,875 on the
     nearest knot): short by 20,4 m; 68 (the difference, 88 − 20): passes by 7,2 m; 56 behind $A$: short by 67,2 m;
     beyond $C$ the rope stops at the water (its `max` is $AC$).
3. **slide (measure)** $A \to P$ on the line $(AB)$ BEHIND $A$, into the back plots: $AP = 15$.
4. **slide (plant)** from $A$ along $(AC)$, either way, for $Q$; the reference is now **canal 1** $(MN)$. **The trap of the
   stage**: the length is easy (half of $AN$, or $\frac{15}{55} = \frac{AQ}{88}$), the side is not.
   - **24 behind $A$**: exactly (48 and 48);
   - 24 towards $C$: the rope passes canal 1 by 28,8 m — equal ratios, wrong side: the canal cuts across the field (the
     first fact is the world's alone; the sentence naming the side waits for the help ladder's 2nd step — N1);
   - 25 behind $A$: short by 0,6 m; 9 behind $A$: passes by 9 m.
5. **forge 🔁** at the field's table, which stands on the bank beside $B$ (`ground.field.table`; not inside the triangle
   $APQ$ — N16).

A planting step is done only when its fact is « exactly » (as the courses of lesson 1), so the forge always holds two
exact canals, one nested and one behind the vertex, and every miss before them.

### 2.2 Stage 2 « ورشة البنّائين » — the yard's two tracks (why not the face)

Plan §4 proposed « a level test of the workshop's courses ». The face $SBC$ is isosceles ($SB = SC$): there $BM = CN$
decides, the difference rule would hold on the stage and the stage would not need the lesson (§A.0, §A.3). The yard is
flat ground beside the same pyramid.

**The situation.** Two straight roads cross at the yard's well $O$ (« طريق المقلع » through $A$ and $C$, « طريق النهر »
through $B$ and $D$; $\cos O = \frac35$, drawing only). The sledges run on the old track $(AB)$, the record gives
$OA = 16$, $OB = 24$ (as built; v3: 22, 33). The apprentice has laid a new track $(CD)$ for a second team and says « it runs beside the old one ».
Two tracks that come together make two teams collide.

1. **slide (measure)** $O \to C$: $OC = 38$.
2. **slide (measure, judged)** $O \to D$, the apprentice's stake: $OD = 45$. When the rope ties at $D$ the masons lay the
   rope square from $C$ to the old track (21,92 m) and carry it to $D$: it **passes the old track by about 8 m** (13,95
   needed) — « المساران يقتربان من جهة طريق النهر ».
3. **slide (plant)** from $O$ along the river road for a new stake $D'$: **57** → exactly (21,92 and 21,92;
   $\frac{38}{16} = \frac{57}{24} = \frac{19}{8}$). He uses 🔁 here, sealed.
4. **forge 🧭** at the masons' table.

Why the yard carries no rounding trap in 3D (computed, `l2/`): for stakes under 70 m from the well, every pair of ratios
that round alike to 0,1 gives two gaps that differ by less than 4 m — not a fact a student can be asked to see on a 3D
ground. The rounding traps live where they can be shown truly: the sheet (X2, X5: meetings drawn 140 m (as built) and 314 m away, the lines visibly apart)
and the mission (long roads, a 5,7 m difference on the close shot).

### 2.3 Stage 3 « ظلّ الهرم الأكبر » — the mission (§4)

`story.ground.plateau` (D1): two roads crossing at a well $O$, the old road $(AB)$, the quarry gate $C$, three stakes; the
card at the well. None of lesson 1's stick-and-shadow steps; no flight, no noon, no box; the finale after the mission
(D4).

### 2.4 What is on his screen at a planting slide, the help ladder, how « exactly » is seen (gate B5)

**On screen while he slides** (all existing pieces, nothing new):

- the instruction, whole (`objective.plant`, below) — it names the canal's first end, the line, and the two ways;
- the HUD's rope length written on both sides of the rope (`play.md` §4), live as he slides — the knot under his hand;
- the register card « سجلّ الحقل »: $AB = 55$, $AC = 88$ (given), $AM = 35$ (measured) — and at step 4 also $AN = 56$ and
  $AP = 15$; it stays on screen (the recall/register column);
- the top-view button « منظر من الأعلى » (exists): the field, its stakes and the lengths he measured, from above.

He computes $AN$ from what is on the screen with lesson 1's 📐 (« if the canal runs along the side, $\frac{AN}{88} =
\frac{30}{55}$ »): a necessary condition he owns, and the world answers whether it was enough (it was not, at step 4,
for the side). The owner's refusal (« a point placed by an alignment nobody sees, a length typed blind ») does not
apply: nothing is typed, the line and the vertex are in sight, every number he needs is on the register.

**The help ladder** (`story.onMiss(game, step, n)`, a hook of the shared contract, §9.1):

1. after the 1st miss — the fact, and the register lights the rows $AM$, $AB$, $AC$;
2. after the 2nd — the recall card shows lesson 1's 📐 tablet line (« من النسب الثلاث نسبتان فيهما المجهول وثلاثة أطوال
   معلومة ») — never the number; for a stake planted on the wrong SIDE with the right length, the side sentence
   `fact.side` (« الوتد $P$ وراء $A$، والوتد $Q$ نحو الضفّة. ») is said HERE, never at the first miss (N1);
3. after the 3rd — Zero: « $AM$ جزء من $[AB]$. أيّ جزء من $[AC]$ يكون مثله؟ ».

**How « exactly » is SEEN**: the same knotted rope, never two ropes compared by eye. The masons lay it square from the
first stake to the reference line (its knots read), Zero carries it along the canal to the second stake and it is laid
square again; the camera takes a close shot on its far end (`cameraShot('end', point)`): the end lies ON the line (gold
ring, « يبلغ الضفّة تمامًا »), stops before it (an amber gap between the rope's end and the line, « يقف قبل الضفّة »), or lies
over it (a violet overrun, « يتجاوز الضفّة »). These are lesson 1's « fits · gap · overhang » look and lesson 3's
« under · on · over » (D2). No size is written in the world (gate P1); the smallest miss of the lesson (0,6 m) is half a
Zero on the close shot. **How long (N8)**: the rope is laid at the first stake (0,6 s), the camera CUTS to the second
stake as the rope arrives — no walk is filmed whole, so the field's 43 m and the plateau's 99 m rope carried 35 m take the
same time — and the close shot holds 1,5 s: under 3 s in all.

### 2.5 Stage words (`story.text`; none says a rule)

```js
SAY = {
  field: 'فيضان جديد محا حدود الحقول، فأعاد مدّادو الحبال أوتاد الحقل. الفلّاحون يريدون قناتين على بُعد واحد من الضفّة.',
  workshop: 'في ساحة الورشة طريقان يتقاطعان عند البئر. المتدرّب مدّ مسارًا جديدًا للزلّاجات بجانب المسار القديم.',
  plateau: 'البنّاؤون يحتاجون طريقًا جديدًا من بوّابة المقلع، بجانب الطريق القديم.',
  key1: 'الآن تعرف أين تغرس الوتد قبل أن تُحفر القناة.',          // after the seal
  key2: 'صرت تعرف متى يلتقي المساران، ولو بدَوا متجاورين. الفلوكة تنتظرك.',
}
objective.plant = (V, line, first) =>   // two sentences (N10); it names the judged act (C4)
  `القناة تجري من $${first}$ إلى وتد تغرسه على $${line}$، نحو الضفّة أو وراء $${V}$. خذ الحبل عند $${V}$، امشِ بالسهمين إلى العقدة التي تحسبها، ثمّ اضغط « اغرس الوتد هنا ».`
prompt = { plant: 'اغرس الوتد هنا', drop: 'ضع الحبل' }
fact = {
  on: 'الحبل المنقول يبلغ الخطّ تمامًا: القناة على بُعد واحد منه عند طرفيها.',
  short: 'الحبل المنقول يقف قبل الخطّ: القناة تبتعد عنه عند وتدك.',
  over: 'الحبل المنقول يتجاوز الخطّ: القناة تقترب منه عند وتدك.',
  side: (P, Q) => `الوتد $${P}$ وراء $A$، والوتد $${Q}$ نحو الضفّة.`,
  water: 'هنا الماء: لا يمشي فيه الحبل.',
}
```

(« على بُعد واحد » is the noun phrase for the owner to read before it spreads — `play.md` §3, D25.)

---

## 3. The keys

### 3.1 Key 🔁 `al-aksiya` — P1, P2

- **Rule**: on two lines secant at $O$, if $O, A, C$ and $O, B, D$ are in the same order and $\frac{OC}{OA} =
  \frac{OD}{OB}$, then $(AB) \parallel (CD)$ — and only then.
- **Nature**: a two-part condition on a placement. The world gives the need and two exact canals (plus his misses); the
  experiment gives the contrasts no world step can: the SAME lengths on the other side, and a stake that satisfies the
  THIRD ratio. (Why an experiment although the world gives cases, §A.0: his canals are placements he chose; they never
  show the third-ratio stake.)

**The experiment `stake` / `plant`** (beat « جرّب », in the sheet, the Nile skin, palette `--w-*`). **The sheet shows
LENGTHS only before the seal** (gate B2): the two lines, the stakes and their lengths from $O$ ($OA$, $OB$, $OC$, $OD$) and
$AB$, $CD$ where they are exact — never a quotient. The mirror forms the quotients of HIS rule when it applies it.

A round, in this order (C3): the reference stakes $A$, $B$ and the segment $[AB]$, the stake $C$; the second stake's
length is given. **(1) He chooses the SIDE** by its button (« من جهة $B$ » · « من الجهة الأخرى لـ $O$ »): the button stays
lit, nothing is drawn. **(2) He predicts**, from the lengths and his side, « will $(CD)$ be parallel to $(AB)$? » (« نعم » ·
« لا »). **(3) The world plants** $D$, draws $(CD)$ and the carried gap rope from $C$ to $D$ (the world's law: on · short ·
over; the gap drawn to scale, never written). In R4 the rope swings round $C$ and marks its two landings $D_1$, $D_2$ as
two small rings; he predicts for each BEFORE its line is drawn.

| Round | Figure | What he does | The fact (computed) |
|---|---|---|---|
| R1 | HIS canal 1 (the field) | — (as the world logged it, his misses first) | $AM = 35$, $AN = 56$: on; each miss short or over |
| R2 | HIS canal 2 | — | $AP = 15$, $AQ = 24$ behind $A$: on; towards $C$ (if he tried): over |
| R3a | **H**: $\cos O = \frac35$, $OA = 45$, $OB = 42$, $AB = 39$; $C$ beyond $O$, $OC = 21$ | $OD = 19{,}6$: predicts, plants on the side he chooses | beyond $O$: on (56,9 both) |
| R3b | same | the OTHER side, same $OD$; predicts first | on $B$'s side: over (56,9 against 20,7) |
| R4 | same H; $C$ **between $O$ and $A$**, $OC = 40{,}5$ | a rope of $CD = 35{,}1$ from $C$ swings to $(OB)$ and touches it TWICE, both between $O$ and $B$: $D_1$ ($OD_1 = 37{,}8$), $D_2$ ($OD_2 = 10{,}8$). He predicts for each | $D_1$: on; $D_2$: **short** — the rope laid from $C$ is 3,9 m, the line is 28,8 m from $D_2$: it stops 24,9 m before it (C6) — both with $CD = 35{,}1$ |

Exact values: R3 $\frac{21}{45} = \frac{19{,}6}{42} = \frac{7}{15}$, $CD = 18{,}2$; R4 $\frac{40{,}5}{45} = \frac{37{,}8}{42} =
\frac{35{,}1}{39} = 0{,}9$, $OD_2 = 2 \times 40{,}5 \times \frac35 - 37{,}8 = 10{,}8$ ($\frac{10{,}8}{42} = \frac{9}{35}$). **R4
is now inside** (gate B1): $O, C, A$ and $O, D_2, B$ are in the same order in the bank's literal sense AND on the same
side, so « the third ratio and the same order » says parallel on $D_2$ under either reading — and the world shows it is
not. Every round's « same order » has one meaning (sides and literal order agree on R1–R4 and on both attacks).
**R4's screen is the first to look at (N5)**: $D_1$ lies 3,9 m from $(AB)$ on a figure 45 m wide (a rope about 30 px).
$k = 0{,}8$ would give more room but is $\frac{4}{5}$, a ratio the bank writes six times; kept at 0,9 unless the screen shows
the rope unreadable — then $k = \frac{13}{15}$ ($OC = 39$, $OD_1 = 36{,}4$, $OD_2 = 10{,}4$, $CD = 33{,}8$, `--check` CLEAR; but
$OC$ equals $AB$, which is why it is the fallback).

**The tile frame** (« انقش قاعدتك ») — « $(CD) \parallel (AB)$ عندما [ما يتساوى] و [أين النقط] » — 3 × 3 = 9 rules, each
« exactly when both parts hold »:

- what is equal: **E1** $\frac{OC}{OA} = \frac{OD}{OB}$ ✓ · **E2** $\frac{OC}{OA} = \frac{CD}{AB}$ (the third ratio) · **E3**
  $OC - OA = OD - OB$;
- where: **S1** « $O$ ، $A$ ، $C$ و $O$ ، $B$ ، $D$ بالترتيب نفسه » ✓ · **S2** « في أيّ مكان على المستقيمين » · **S3** « $C$ بين
  $O$ و $A$ ، و $D$ بين $O$ و $B$ ».

| Rule | Refuted by (computed) |
|---|---|
| E1 · S1 ✓ | holds on R1–R4 and both attacks |
| E1 · S2 | R3b: $\frac{7}{15} = \frac{7}{15}$, « anywhere » says parallel — the rope passes by 36 m |
| E1 · S3 | R2 (canal 2 behind $A$, on) and R3a: the rule says « not parallel » |
| E2 · S1 | **R4-$D_2$**: $\frac{35{,}1}{39} = \frac{40{,}5}{45}$, same order — says parallel; the rope stops 24,9 m short (C6) |
| E2 · S2 | R4-$D_2$, the same |
| E2 · S3 | R4-$D_2$ ($C$ and $D_2$ both between) and R2 (on, behind $A$: says « not ») |
| E3 · S1 / S2 / S3 | R1: canal 1 is on, $55 - 35 = 20 \ne 88 - 56 = 32$ — says « not parallel » |

Exactly one rule holds. On rows where $CD$ is irrational (R3b, his « difference » miss) the mirror compares
$\frac{CD}{AB}$ with $\frac{OC}{OA}$ by their squares (`surd.js › lenCompare`) and writes « $\dfrac{CD}{AB} \neq \dfrac{7}{15}$ »
without the root's value (N9). The right rule's two attacks (`ATTACKS_MAX`): figure $\cos O = \frac35$, $OA = 40$,
$OB = 36$ — **att1** nested $OC = 26$, $OD = 23{,}4$ (0,65 both): on; **att2** $OC = 34$ beyond $O$, $OD = 30{,}6$ on $B$'s side
(0,85 both): over (62,4 against 5,1). The nudges (« ساعدني يا زيرو ») give two built cases side by side (R3a / R3b; R4's two
landings), never a choice of rules.

**`KIND_TEXT.stake.plant`** (facts only; forbidden words of 🔁 for `inquiries.test.js`: « العكسية », « تكفي »,
« النسبتان من »; « بالترتيب نفسه » only inside the tile):

```js
plant: {
  lead: 'مستقيمان يتقاطعان في $O$. الوتدان $A$ و $B$ والقطعة $[AB]$ مغروسة. الوتد الثاني يُغرس على بعد مكتوب من $O$.',
  sideFirst: (D) => `اختر جهة الوتد $${D}$.`,                        // (1) the side, nothing drawn (C3)
  ask: (D) => `قبل أن يُغرس $${D}$ في الجهة التي اخترتها: هل يوازي المستقيمُ الجديد $(AB)$؟`,  // (2)
  yes: 'نعم', no: 'لا',
  side: { near: (B) => `من جهة $${B}$`, far: 'من الجهة الأخرى لـ $O$' },
  rope: 'الحبل من $C$ إلى $(AB)$ يُنقل إلى الوتد الجديد.',
  swing: (C, cd) => `حبل طوله $${cd}$ يدور حول $${C}$ ويلمس المستقيم مرّتين.`,
  on: 'الحبل يبلغ $(AB)$ تمامًا عند الطرفين: المستقيمان متوازيان.',
  short: 'الحبل يقف قبل $(AB)$: المستقيمان غير متوازيين.',
  over: 'الحبل يتجاوز $(AB)$: المستقيمان غير متوازيين.',
  miss: 'توقّعك لم يصب هذه المرّة.', hit: 'كما قلتَ.', next: 'التالي',
}
```

(« equal gaps at both ends ⟹ parallel » is 1AM, not the rule: N3.) Hooks: `data-iq-stake-round`, `data-iq-stake-side`,
`data-iq-predict`, `data-iq-rope="on|short|over"`, `data-iq-rope-hits` (R4).

**The last step** (« اختم مفتاحك », one line at a time) — the bank's « اكتب البرهان » on a butterfly (`UseFigure`, lengths
written): $KE = 34$, $KG = 18$, $KF = 51$, $KH = 27$, $G$ and $H$ on the other side of $K$.

1. « النقط $E$ ، $K$ ، $G$ في استقامية، والنقط $F$ ، $K$ ، $H$ في استقامية، [بالترتيب نفسه · ليست بالترتيب نفسه] » (read on
   the figure).
2. « $\dfrac{KG}{KE} =$ [ ]/[ ] » (any equal fraction: $\frac{18}{34}$, $\frac{9}{17}$).
3. « $\dfrac{KH}{KF} =$ [ ]/[ ] » ($\frac{27}{51} = \frac{9}{17}$).
4. « إذن $(EF) \parallel (GH)$ لأنّ [النسبتين متساويتان والنقط بالترتيب نفسه · النسب الثلاث متساوية في وضعية الفراشة ·
   $\dfrac{KG}{KE} = \dfrac{GH}{EF}$] » (option 2 is lesson 1's DIRECT property — circular; option 3 the third ratio).

Facts: 1 « على الشكل: $G$ من الجهة الأخرى لـ $K$ بالنسبة إلى $E$. وأين $H$ بالنسبة إلى $F$؟ »; 2–3 « النسبة طول من $K$
على طول من $K$ على المستقيم نفسه: $KG$ فوق $KE$ »; 4 option 2 « هذا يُقال عندما نعرف أنّهما متوازيان — وهذا ما نريد أن
نثبته. »; option 3 « حبل بالطول نفسه لمس المستقيم مرّتين، ولم يوازِ إلّا مرّة. ».

**The tablet** (the name first here; N1, N2 answered):

```js
{ icon: '🔁', title: 'الخاصية العكسية لخاصية طالس',
  lines: [
    'إذا كانت النقط $O$ ، $A$ ، $C$ والنقط $O$ ، $B$ ، $D$ في استقامية وبالترتيب نفسه، وكانت $\\dfrac{OC}{OA} = \\dfrac{OD}{OB}$ ، فإنّ $(AB) \\parallel (CD)$: هذه الخاصية العكسية لخاصية طالس.',
    'نقارن النسبتين من نقطة التقاطع فقط؛ النسبة الثالثة لا تُثبت التوازي. والترتيب يُقرأ على الشكل.',
  ],
  math: ['\\dfrac{35}{55} = \\dfrac{56}{88} = \\dfrac{7}{11}', '\\dfrac{15}{55} = \\dfrac{24}{88} \\text{ و } P \\text{ و } Q \\text{ وراء } A'],  // N6
  notes: [] }
```

### 3.2 Key 🧭 `muqarana-madbuta` — P1 (« not parallel »)

- **Rule**: to decide, compare $\frac{OC}{OA}$ and $\frac{OD}{OB}$ by the cross products $OC \times OB$ and $OD \times OA$ (or
  the two fractions reduced). Equal products and the same order: parallel (🔁). Different products: the lines are not
  parallel — they meet (if they were, Thalès would make the ratios equal).
- **Nature**: a procedure, a method of decision. Its experiment shows what each METHOD's verdict does on lines the world
  prolongs.

**The experiment `stake` / `extend`** (🔁 sealed: the two quotients may stand on the sheet, as fractions of the given
lengths). Each round: two lines, the stakes and their lengths, the quotients $\frac{OC}{OA}$, $\frac{OD}{OB}$; he predicts
« يلتقيان » · « متوازيان »; the world prolongs both lines across the sheet and, when they meet off it, shrinks the
figure and draws the meeting point with its distance (« يلتقيان على بعد 140 م من $O$ »); when parallel, the carried rope
(🔁's law).

| Round | Stakes | Exact | The fact |
|---|---|---|---|
| X1 | HIS yard: apprentice $OC = 38$, $OD = 45$; his $D'$ at 57 | $\frac{19}{8}$, $\frac{15}{8}$; $\frac{19}{8}$, $\frac{19}{8}$ | meet, $OI \approx 99$; parallel |
| X2 | yard figure: $OC = 13$, $OD = 19$ | $\frac{13}{16} \approx 0{,}813$, $\frac{19}{24} \approx 0{,}792$ — « 0,8 » both | meet, **$OI \approx 140$** |
| X4 | yard figure: $C$, $D$ beyond $O$, $OC = 14$, $OD = 21$ | $\frac{7}{8}$ both | parallel |
| X5 | figure $OA = 46$, $OB = 41$ (the gate's checked example): $OC = OD = 3$ | $\frac{3}{46} \approx 0{,}065$, $\frac{3}{41} \approx 0{,}073$ — « 0,07 » both, « 0,1 » both | meet, **$OI \approx 314$** |

Exact meeting points: X1 $I = -27\vec u + 73{,}5\vec v$; X2 $-338\vec u + 540\vec v$; X5 $-349{,}6\,\vec u + 352{,}6\,\vec v$.
**Every « they meet » is SEEN (C2)**: the rule of the kind is that, at the scale drawn, the two lines stand at least
~15 px apart at the figure. X5 in v2 (3 410 m, lines 4,9 m apart) broke it; with small ratios the lines $(AB)$ and $(CD)$
start about 36 m apart (gaps 36,0 and 35,7) and close over 314 m — about 100 px at the start on a 900 px sheet. X2 starts
about 3 m apart on a 24 m figure and meets 140 m away (as built). The kind's test pins this distance for every `extend` round. Hooks:
`data-iq-extend-round`, `data-iq-predict`, `data-iq-meet="yes|none"`, `data-iq-meet-at`.

**The tile frame** — « أقارن $\dfrac{OC}{OA}$ و $\dfrac{OD}{OB}$ بـ [طريقة]: إذا تساوتا بها توازى المستقيمان، وإذا اختلفتا
التقيا » — one slot of four METHODS (the kit maps any number of slots and options — gate A §1; a ONE-slot frame needs one
CSS rule `[data-rf-slots='1']` in `kit/ruleForge.css`, a small kit change listed in §10 — N3). The four tiles are of one
length, each with its formula, so none stands out (N4):

- **M1** « $OC \times OB$ و $OD \times OA$ » ✓ (the tile's chip reads « الجداءان المتصالبان »; the tablet adds « or the fractions reduced »);
- **M2** « القيمتان مدوّرتين إلى $0{,}1$ » (the bank's l3-004, l3-007);
- **M3** « القيمتان مدوّرتين إلى $0{,}01$ » (« more decimals, so it is safe »);
- **M4** « $OC \times OD$ و $OA \times OB$ » (the wrong diagonal — lesson 1's run names that slip).

| Rule | Its verdict on the round that refutes it | The world |
|---|---|---|
| M1 ✓ | X1 $912 \ne 720$, $912 = 912$; X2 $312 \ne 304$; X4 $336 = 336$; X5 $123 \ne 138$ | agrees on every round and both attacks |
| M2 | X2: 0,8 = 0,8 → « parallel » | they meet 140 m away |
| M2 | X5: 0,1 = 0,1 → « parallel » | they meet 314 m away |
| M3 | X5: 0,07 = 0,07 → « parallel » (X2 0,81 ≠ 0,79 agrees) | they meet 314 m away |
| M4 | X4: $14 \times 21 = 294 \ne 16 \times 24 = 384$ → « meet » | parallel |
| M4 | X1 his $D'$: $38 \times 57 = 2166 \ne 384$ → « meet » | parallel |

Three live wrong rules, each refuted by a computed round (M2 twice, M4 twice). Attacks on the right rule: **att1** a
butterfly $OC = 11$, $OD = 12$ beyond $O$ ($264 \ne 192$; meet, $OI \approx 89$); **att2** nested $OC = 26$, $OD = 39$
($624 = 624$; parallel).

**`KIND_TEXT.stake.extend`** (forbidden words of 🧭: « مضبوطة », « عدم التوازي », « بالخلف », « المدوّرة تخدع »):

```js
extend: {
  lead: 'مستقيمان يتقاطعان في $O$، وعلى كلّ منهما وتدان. يمدّ العالم المستقيمين $(AB)$ و $(CD)$ على الورقة كلّها.',
  ask: 'إذا مُدّ المستقيمان، هل يلتقيان؟', meet: 'يلتقيان', parallel: 'متوازيان',
  far: (d) => `يلتقيان على بعد ${d} م من $O$، خارج الورقة.`,
  near: 'يلتقيان على الورقة.',
  none: 'لا يلتقيان: الحبل يبلغ $(AB)$ تمامًا عند الطرفين.',
  miss: 'توقّعك لم يصب هذه المرّة.', hit: 'كما قلتَ.', next: 'التالي',
}
```

**The last step** — the bank's « هل $(MN)$ و $(BC)$ متوازيان؟ علّل » on a nested figure, **with both rounding traps**:
$AM = 23$, $AB = 41$, $AN = 18$, $AC = 32$ ($\approx 0{,}5610$ and $0{,}5625$: « 0,6 » and « 0,56 » both).

1. « $\dfrac{AM}{AB} =$ [ ]/[ ] » ($\frac{23}{41}$).
2. « $\dfrac{AN}{AC} =$ [ ]/[ ] » ($\frac{18}{32} = \frac{9}{16}$).
3. « $23 \times 32 =$ [ ] » (736).
4. « $41 \times 18 =$ [ ] » (738).
5. « إذن $(MN)$ [لا يوازي · يوازي] $(BC)$ ، لأنّ [الجداءين المتصالبين غير متساويين · النسبتين مدوّرتين إلى $0{,}01$ متساويتان ·
   حسب الخاصية العكسية لخاصية طالس] ».

Facts: line 5 « يوازي » → « $736 \neq 738$: النسبتان غير متساويتين، ولو بقليل. »; reason 2 → « النسبتان المدوّرتان
متساويتان، والمضبوطتان ليستا متساويتين: في التجربة التقى مستقيمان نسبتاهما 0,07 و 0,07 على بعد 314 م. » (N5; C2); reason 3
→ « الخاصية العكسية تُثبت التوازي عندما تتساوى النسبتان؛ هنا لا تتساويان. » (N6: the converse as the WRONG reason for « not
parallel »). Five lines, one thing each (N6); the « differences » option is gone.

**The tablet**:

```js
{ icon: '🧭', title: 'المقارنة المضبوطة وإثبات عدم التوازي',
  lines: [
    'لنحكم، نقارن $\\dfrac{OC}{OA}$ و $\\dfrac{OD}{OB}$ مقارنة مضبوطة: بالجداءين المتصالبين $OC \\times OB$ و $OD \\times OA$، أو بالكسرين مختزلين — لا بقيمتين مدوّرتين.',
    'إذا اختلفت النسبتان فالمستقيمان $(AB)$ و $(CD)$ غير متوازيين: لو توازيا لتساوت النسبتان حسب خاصية طالس.',
  ],
  math: ['\\dfrac{13}{16} \\approx 0{,}8 \\approx \\dfrac{19}{24}', '13 \\times 24 = 312 \\neq 304 = 16 \\times 19'],
  notes: [] }
```

### 3.3 The written proofs, both directions

« parallel » in full in 🔁's last step (order + two ratios + the reason); « not parallel » in 🧭's (two ratios, the cross
products, the reason, the converse refused as a reason); both together in the mission. P2 (the order) is a line of 🔁's last
step and a line of the mission, read on the figure each time.

---

## 4. The final mission « طريق الحجارة » — it needs BOTH keys (gate B4)

**The world.** On the plateau two straight roads cross at a well $O$ before the Great Pyramid; the old paved road $(AB)$.
From the quarry gate $C$ — on the OTHER side of $O$ from $A$ — the builders need a new road **parallel** to $(AB)$, and have
planted three stakes on the second road: $D$ and $F$ on the other side of $O$ from $B$ (8 m apart), $E$ on $B$'s side.

**The card** (`story.mission`; the existing `StoryCard` shows its lines at once with one « تحقّق », checked in order, the
first that does not hold gets its fact — N15; a schematic figure « الشكل تخطيطيّ » on which the order is read):

> طريقان مستقيمان يتقاطعان عند البئر $O$. الطريق القديم $(AB)$. البنّاؤون يريدون من بوّابة المقلع $C$ طريقًا يوازي $(AB)$،
> وغرسوا ثلاثة أوتاد $D$ و $E$ و $F$. $OA = 65$ م، $OC = 35$ م، $OB = 91$ م، $OD = 49$ م، $OE = 49$ م، $OF = 41$ م.

1. « $\dfrac{OC}{OA} =$ [ ]/[ ] » ($\frac{35}{65} = \frac{7}{13}$).
2. « $\dfrac{OD}{OB} = \dfrac{OE}{OB} =$ [ ]/[ ] » ($\frac{49}{91} = \frac{7}{13}$; $OD$ and $OE$ are two lengths of the lead,
   both 49).
3. « $\dfrac{OF}{OB} =$ [ ]/[ ] » ($\frac{41}{91}$).
4. « الطريق الذي يوازي $(AB)$ هو [$(CD)$ · $(CE)$ · $(CF)$] » (ONE choice among three roads).
5. « الوتدان الآخران لا يصلحان: [$D$ · $E$ · $F$] ليس بالترتيب نفسه، و [$D$ · $E$ · $F$] جداءاه المتصالبان غير
   متساويين » — **no road and no stake's number is printed on the card** (C1): both slots offer the three stakes, no
   token carries $41$ or $49$, so nothing written settles line 4. The brief of the written world checks it: no word of the
   lead or of lines 1–5 names the road to take or to refuse.

**Every stake competes**: $E$ has the right ratio on the WRONG side (🔁's order); $F$ has a ratio that rounds like the right
one — $\frac{41}{91} \approx 0{,}45 \to 0{,}5$ and $\frac{7}{13} \approx 0{,}54 \to 0{,}5$ — so a student who compares rounded
decimals takes $(CF)$ (🧭's method); only $(CD)$ satisfies both. Played with 🔁 alone (« parallel exactly when the ratios
are equal », compared as most students compare): $(CF)$ looks as good as $(CD)$, and line 5 asks the exact comparison
($2665 \ne 3185$) and its reason. **The rounding trap of F is thin (N2)**: 0,45 and 0,54 are « 0,5 » both only for a
student who rounds to one decimal, and $\frac{41}{91}$ against $\frac{49}{91}$ differ at a glance — the price of a verdict
that can be seen (5,66 m). It is not described to the owner as a strong trap: the sharp rounding traps are X2, X5, 🧭's
last step and the board's station 5. Facts: line 4 « $(CE)$ » → « على الشكل: $C$ من الجهة الأخرى لـ $A$، و $E$ من جهة $B$. »;
« $(CF)$ » → « $\dfrac{41}{91}$ و $\dfrac{7}{13} = \dfrac{49}{91}$: مدوّرتين إلى 0,1 تبدوان واحدة. » ; line 5, first slot
not $E$ → « على الشكل: أيّ وتد من جهة $B$؟ »; second slot not $F$ → « $\dfrac{OD}{OB}$ و $\dfrac{OE}{OB}$ تساويان
$\dfrac{OC}{OA}$؛ وأيّ وتد نسبته غير ذلك؟ ». The facts are shown only after « تحقّق », never on the open card.

**The world's verdict — built, at the scale drawn** (D4 `mission.build`): the road he chose in line 4 is staked and the
rope is laid square from $C$ to $(AB)$ (99 m) and carried to the road's stake, close shot on its end:

- $(CD)$: the rope lies exactly on $(AB)$ — the masons pave it;
- $(CF)$: it passes $(AB)$ by **5,7 m** (93,3 needed) — about five Zeros on the close shot, violet;
- $(CE)$: it passes by 69,3 m — the road visibly runs across the old one (it meets it 80 m from the well).

A wrong road is built and judged before the card's fact (the world carries out the misreading, D16). On « ok » the road
$(CD)$ is paved and the finale plays (D4: the finale after the mission when there is no box). No meeting 600 m away is
ever drawn in 3D.

---

## 5. The numbers — every screen, exact, checked

`l2/final2.py`, its output verbatim:

```
== STAGE 1 field AB 55 AC 88 BC 85,8
 canal1 N at 48 toward C: first end 30, stake 48 | gap at first end 24.00 -> at stake 24.00 | carried rope even, off by 0.00 m
 canal1 N at 47 toward C: first end 30, stake 47 | gap at first end 24.00 -> at stake 24.60 | carried rope short (rope from first end stops before the line), off by 0.60 m
 canal1 N at 19 toward C: first end 30, stake 19 | gap at first end 24.00 -> at stake 41.40 | carried rope short (rope from first end stops before the line), off by 17.40 m
 canal1 N at 63 toward C: first end 30, stake 63 | gap at first end 24.00 -> at stake 15.00 | carried rope slack (rope from first end passes the line), off by 9.00 m
 canal1 N at 48 behind A: first end 30, stake -48 | gap at first end 24.00 -> at stake 81.60 | carried rope short (rope from first end stops before the line), off by 57.60 m
 canal2 Q at -24 (ref canal 1): first end -15, stake -24 | gap at first end 43.20 -> at stake 43.20 | carried rope even, off by 0.00 m
 canal2 Q at 24 (ref canal 1): first end -15, stake 24 | gap at first end 43.20 -> at stake 14.40 | carried rope slack (rope from first end passes the line), off by 28.80 m
 canal2 Q at -9 (ref canal 1): first end -15, stake -9 | gap at first end 43.20 -> at stake 34.20 | carried rope slack (rope from first end passes the line), off by 9.00 m
 canal2 Q at -25 (ref canal 1): first end -15, stake -25 | gap at first end 43.20 -> at stake 43.80 | carried rope short (rope from first end stops before the line), off by 0.60 m
 canal2 ratios AP/AB 3/11 AQ/AC 3/11 | AP/AM 0,5 AQ/AN 0,5 | PQ 23,4 PQ/BC 3/11
== PLANT H OA 45 OB 42 AB 39
 R3a: OC -21 OD -19,6 | 7/15 7/15 | gaps 56.86 56.86 EVEN same side of (AB) | CD 18,2
 R3b: OC -21 OD 19,6 | 7/15 7/15 | gaps 56.86 20.68 uneven same side of (AB) | CD irr (CD^2=1319,08)
 R4 D1: OC 40,5 OD 37,8 | 0,9 0,9 | gaps 3.88 3.88 EVEN same side of (AB) | CD 35,1
 R4 D2: OC 40,5 OD 10,8 | 0,9 9/35 | gaps 3.88 28.80 uneven same side of (AB) | CD 35,1
  R4: CD = 39k = 35,1  D2 = 10,8  OD2/OB = 9/35
 K1 att1 nested: OA 40 OB 36 OC 26 OD 23,4 | 0,65 0,65 | gaps 11.80 11.80 EVEN
 K1 att2 one each side: OA 40 OB 36 OC -34 OD 30,6 | 0,85 0,85 | gaps 62.36 5.06 uneven
== YARD OA 22 OB 33
 stage2 apprentice: OC 36 OD 42 | 18/11=1.6364 14/11=1.2727 | meet I=-27u+73,5v OI≈61.2 | gaps 13.95 5.98 | rounded 0,1: 1,6 1,3; 0,01: 1,64 1,27; cross 1188 vs 924; wrong diag 1512 vs 726
 stage2 replanted: OC 36 OD 54 | 18/11 18/11 | PARALLEL | gaps 13.95 13.95 | rounded 0,1: 1,6 1,6; 0,01: 1,64 1,64; cross 1188 vs 1188; wrong diag 1944 vs 726
 X2 rounded 0,1: OC 13 OD 20 | 13/22=0.5909 20/33=0.6061 | meet I=-338u+540v OI≈432.2 | gaps 8.97 8.64 | rounded 0,1: 0,6 0,6; 0,01: 0,59 0,61; cross 429 vs 440; wrong diag 260 vs 726
 X4 butterfly: OC -14 OD -21 | 7/11 7/11 | PARALLEL | gaps 35.88 35.88 | rounded 0,1: 0,6 0,6; 0,01: 0,64 0,64; cross 462 vs 462; wrong diag 294 vs 726
 X5 (OA 46 OB 41) 2 decimals: OC 3 OD 3 | 3/46=0.0652 3/41=0.0732 | meet I=-349,6u+352,6v OI≈314.0 | gaps 36.01 35.71 | rounded 0,1: 0,1 0,1; 0,01: 0,07 0,07; cross 123 vs 138; wrong diag 9 vs 1886
   (v3 line, C2: the script's X5 call re-run with the gate's example; v2's 16/35/11/24 met 3 410 m away, 4,9 m apart)
 attK2-1 butterfly: OC -18 OD -31 | 9/11=0.8182 31/33=0.9394 | meet I=-288u+465v OI≈372.1 | gaps 39.86 42.52 | rounded 0,1: 0,8 0,9; 0,01: 0,82 0,94; cross 594 vs 682; wrong diag 558 vs 726
 attK2-2 equal: OC 30 OD 45 | 15/11 15/11 | PARALLEL | gaps 7.97 7.97 | rounded 0,1: 1,4 1,4; 0,01: 1,36 1,36; cross 990 vs 990; wrong diag 1350 vs 726
== MISSION OA 65, OC 35 other side, OB 91
 (CD) OD 49 | 7/13=0.5385 rounded0,1 0,5 vs 0,5 | gap at C 98.99 at D 98.99 same side | carried rope off by 0.00
 (CE) OE 49 | 7/13=0.5385 rounded0,1 0,5 vs 0,5 | gap at C 98.99 at E 29.70 same side | carried rope off by 69.30 | meets (AB) OI≈79.9
 (CF) OF 41 | 41/91=0.4505 rounded0,1 0,5 vs 0,5 | gap at C 98.99 at F 93.34 same side | carried rope off by 5.66 | meets (AB) OI≈592.5
 cross F: 41x65 = 2665  91x35 = 3185 | 35/65 = 7/13  49/91 = 7/13  41/91 = 41/91
== K2 last step 23/41 vs 18/32: rounded 0,1 0,6 0,6  0,01 0,56 0,56  cross 23x32 736 41x18 738
== board station 5: 27/16 = 1.6875 41/24 = 1.7083333333333333 rounded 1,7 1,7 cross 27x24 648 16x41 656
== tablet K2: 36/22 = 18/11 42/33 = 14/11 36x33 = 1188 22x42 = 924
```

(Rounding is half up, exact: `half_up` in the script. 🔁's last step, $\frac{18}{34} = \frac{27}{51} = \frac{9}{17}$, is
unchanged from v1.)

**The table of every screen** (« shown » = written there):

| Screen | Shown | `--check` (2026-11-28) |
|---|---|---|
| field record, slides, his knots | 55, 88, 35, 15, his knots (56, 57, 22, 68, 24, 25, 9 …) | pair by pair: no bank line (as built) |
| 🔁 forge log, R1–R2 | 35, 55, 56, 88, 15, 24; 85,8 and 23,4 only in the third-ratio refutations (N9) | (same group) |
| `plant` R3–R4 | 45, 42, 39, 21, 19,6, 18,2, 40,5, 37,8, 10,8, 35,1 | CLEAR `45,42,39,21,19.6,18.2,40.5,37.8,10.8,35.1` |
| 🔁 attacks | 40, 36, 26, 23,4, 34, 30,6 | CLEAR |
| 🔁 last step | 34, 18, 51, 27 | CLEAR (v1) |
| yard, X1 | 16, 24, 38, 45, 57; 912, 720, 2166, 1710, 384 (the mirror's products) | pair by pair: no bank line (as built) |
| X2, X4 | 13, 19, 312, 304, 247 · 14, 21, 294, 336 | pair by pair: no bank line (as built) |
| X5 (v3) | 46, 41, 3, 123, 138, 9, 1886 | CLEAR `46,41,3,123,138,9,1886` (re-run 2026-11-28; v2's 16/35/11/24 was CLEAR but its meeting could not be seen — C2) |
| 🧭 attacks | 11, 12, 264, 192 · 26, 39, 624 | pair by pair: no bank line (as built; v3's 30 ; 45 was on l3-009) |
| 🧭 last step | 23, 41, 18, 32, 736, 738 | CLEAR (v1) |
| 🧭 tablet | 13, 16, 19, 24, 312, 304 | (the X2 group) |
| mission | 65, 35, 91, 49, 41, 2665, 3185 | CLEAR |
| board | 20, 52, 25, 65 · 16, 27, 24, 41, 648, 656 | CLEAR |

**One evidence column, one number once** (N10, `l2/crossgroups.py` re-run): in 🔁's column (field, H, attacks) no number
stands twice; in 🧭's (yard, X2, X4, X5, attacks) none either (X5's 24 is not the yard's: the yard has no 24). Across
surfaces, no pair (one of them ≥ 10) is shared by two surfaces of the lesson after the replacements listed in « Gate A,
answered ». The v1 pair « 22 ; 42 » is gone (H has no 22 any more).

**The lesson's k** (ratios that are equal): $\frac{6}{11}$, $\frac{3}{11}$, $\frac{7}{15}$, 0,9, 0,65, 0,85, $\frac{18}{11}$,
$\frac{7}{11}$, $\frac{15}{11}$, $\frac{9}{17}$, $\frac{7}{13}$, the board's $\frac{5}{13}$, the class test's $\frac{4}{7}$,
$\frac{4}{11}$, $\frac{8}{19}$, $\frac{5}{16}$, $\frac{9}{5}$, $\frac{4}{13}$. None is a k of lesson 1; 0,9 is written by the
bank as a LENGTH (l5-010), not as a ratio. **On one screen no quotient equals a length shown there** (checked per row).

---

## 6. Around the story

### 6.1 The river — speed calculations only (`world/run.js`)

One bare calculation per buoy, no letter, no figure, the order alone (« أكمل » · « احسب »), the box $\square$; three buoys, the
wrong ones the real slips; numbers generated, k never one the bank writes, no pair of a bank line. **The real limits
(N11)**: in `stake`, `reduce`, `expand` every number shown is ≤ 72; in `product` the two factors are ≤ 41 and the answer
has at most three digits.

| Leg | Kind | Example 1 → right · wrong | Example 2 → right · wrong |
|---|---|---|---|
| 1 → 2 (🔁) | `stake` | $\dfrac{\square}{44} = \dfrac{3}{11}$ → **12** · 36 (the gap added) · 4 (44 ÷ 11 only) | $\dfrac{\square}{39} = \dfrac{5}{13}$ → **15** · 31 · 3 |
| 1 → 2 (🔁) | `reduce` | $\dfrac{24}{39} = \dfrac{\square}{13}$ → **8** · 3 (the factor) · 11 (24 − 13) | $\dfrac{30}{66} = \dfrac{\square}{11}$ → **5** · 6 · 19 |
| 2 → 5 (🧭) | `product` | $17 \times 33$ → **561** · 50 (added) · 531 (a slip of the tens) | $22 \times 20$ → **440** · 42 · 44 (the zero dropped) |
| 2 → 5 (🧭) | `expand` | $\dfrac{13}{22} = \dfrac{\square}{66}$ → **39** · 57 (13 + 44) · 3 (66 ÷ 22) | $\dfrac{14}{25} = \dfrac{\square}{50}$ → **28** · 39 (14 + 25) · 2 |

**The practice ladder**: nodes 🔁, 🧭, « تحدّي الامتحان »; 🔁 L1 = leg 1, L2 bigger and `stake` with a decimal answer; 🧭 L1 =
leg 2, L2 bigger; SUMMARY L1 the four kinds, L2 faster. `PRACTICE_MAP` edges named by places (« الحقل », « الساحة »,
« الهضبة »).

### 6.2 The knowledge cards

`aksiya` « الخاصية العكسية » · `tartib` « بالترتيب نفسه » (three placements) · `min-ar-ras` « النسبتان من نقطة التقاطع » ·
`thalitha` « النسبة الثالثة لا تُثبت » (the rope's two landings) · `madbuta` « المقارنة المضبوطة » (cross products) · `taqrib`
« القيم المدوّرة تخدع » (0,07 and 0,07, 314 m) · `adam` « إثبات عدم التوازي » · `mawdi` « أين نغرس الوتد؟ » (a length AND a
side) · `khulasa`. Mistake cards: `thalitha`, `taqrib`. `coach: { P1: 'al-aksiya', P2: 'al-aksiya' }`.

### 6.3 The trainer's question kinds

Game: `tap` (a buoy), `tf` (« $0{,}56 \approx 0{,}56$ إذن متوازيان »). Exam formats on the platform's own figures: `nisbatan`,
`tartib` (P2), `burhan` (🔁's proof), `adam` (🧭's proof: fractions, the two products, the reason), `mawdi` (P2: a decimal box
and a side choice — l4-004 q1), `arba` (P2: l4-003 q4, « of the four placements, how many give a parallel? » → 2). Evidence:
`fraction` (exists) and the new claim `converse` (E7).

---

## 7. Satellites

### 7.1 The board (`board/script.js`; own figures, one number a line, no key name before its naming)

| # | Station | Kind | Numbers |
|---|---|---|---|
| 1 | a market tent's frame: apex $S$, poles $[SA]$, $[SB]$, a cross bar $[MN]$ — parallel to the ground? | `ask` | $SM = 20$, $SA = 52$, $SN = 25$, $SB = 65$ ($\frac{5}{13}$) → « نعم » |
| 2 | the same bar, $N$ beyond $S$ on the pole prolonged | `ask` | same lengths → « لا »: the order |
| 3 | naming 🔁 | `name` | the tablet |
| 4 | two irrigation pipes crossing at a valve $O$ | `ask` | $OA = 16$, $OC = 27$, $OB = 24$, $OD = 41$ → « غير متوازيين » |
| 5 | the same, a pupil writes « 1,7 و 1,7 إذن متوازيان » (N12: both round to 1,7) | `ask` | $27 \times 24 = 648 \ne 16 \times 41 = 656$ |
| 6 | naming 🧭 | `name` | the tablet |
| 7–8 | the copybook (« اكتب البرهان »: parallel; not parallel) | `trace` ×2 | the stations' numbers |

### 7.2 The class test (new: `content/class-tests/4am/aksiya-talis.json`)

Shape of `talis-hisab-atwal.json` (`start`, `end`, `pool`; every answer re-computed by `defaultTests.test.js`; a whole number
or a choice; no progress changed):

- `start`: s1 « $\frac{12}{21}$ و $\frac{20}{35}$ متساويان؟ » (yes) · s2 the direct property $AM = 4$, $AB = 11$, $AN = 8$ →
  $AC = 22$ · teaser t1 $OA = 38$, $OC = 16$ beyond $O$, $OB = 57$, $OD = 24$ on $B$'s side — « متوازيان؟ » (no: the order; P2).
- `end`: e1 nested $AM = 10$, $AB = 32$, $AN = 20$, $AC = 64$ → parallel · e2 butterfly $OA = 15$, $OC = 27$, $OB = 20$,
  $OD = 36$ other side → parallel · e3 $AM = 13$, $AB = 36$, $AN = 11$, $AC = 30$ → $390 \ne 396$, not parallel · e4 the order
  read on a figure (P2) · e5 where: $AB = 26$, $AM = 8$, $AC = 39$ → $AN = 12$, side « on $[AC]$ » (P2) · e6 rounding:
  $\frac{7}{12}$ against $\frac{11}{19}$ ($133 \ne 132$) → not parallel · t1 again.
- All groups CLEAR; no pair shared with the story, the board or the bank.

### 7.3 The warm-up (launch kit)

`3am.m2.r03` « النسب في المثلث » (exists, unchanged) and a NEW family for `3am.m1.r08` « كسران متساويان؟ », trimmed so that
it measures what he HOLDS and never 🧭's method (C5): forms `equal` (are $\frac{a}{b}$ and $\frac{c}{d}$ equal? — on
fractions that REDUCE to one fraction, e.g. $\frac{12}{21}$ and $\frac{20}{35}$; yes / no by reducing) and `complete`
($\frac{a}{b} = \frac{\square}{d}$, the fourth proportional he holds); its first question a near-certain win. Mistake
`add-not-times` only — **no `rounded` mistake, no memo line or rule that names the cross product as the way to decide**;
the family's `labTool: null`; no word of the lesson's keys; never a number where the slip and the truth agree (C17).

### 7.4 The lab (« مختبري ») — not `parallel-level`

`parallel-level` is a legacy manipulation of the old lab prototype (the old lesson's; traced and deleted with it), and its
verdict is a spirit level. Instead: tool `rope-cross` « الحبلان المتقاطعان » (`lesson: 'aksiya-talis'`), a mode of lesson 1's
« الحبل والمثلّث »: the two knotted ropes continue beyond $A$, his hand ties $C$ and $D$ on any knot either side; the carried
rope (on · short · over) and, when not parallel, where the lines meet — law `thales.converse` + `meet`. Facts only; hint
« اعقد وتدين على الحبلين، من أيّ جهة شئت: متى يوازي القطعُ الضلعَ؟ ».

### 7.5 The revision page (`revision.js`)

« أتذكّر » (lesson 1, the direction « parallel ⇒ ratios ») → « الخاصية العكسية » (nested, butterfly) → « بالترتيب نفسه » (three
figures; one each side is not parallel) → « أيّ النسبتين؟ » (the rope's two landings) → « المقارنة المضبوطة » (cross products;
rounding fails) → « إثبات عدم التوازي » → « أين نغرس الوتد؟ » → three exercises. Numbers new, `--check`ed by its agent.

---

## 8. The walk's outline (story walk, 1366×768)

1. Field: slide $AM$ (35). Planting slide towards $C$: plant at 22 → « under » (the wrong first try), register rows lit;
   then 56 → « exactly ». Slide $AP$ (15) behind $A$. Planting slide towards $C$ at 24 → « over » and the side fact; then
   behind $A$ at 24 → « exactly ». Each verdict's close shot.
2. Forge 🔁: « جرّب » — R1, R2 shown; R3a predicted « نعم » → on; R3b predicted « نعم » → miss, over; R4 $D_1$ « نعم » → on,
   $D_2$ « نعم » → miss, short (C6). Each R3 round: side first, then the prediction, then the drawing (C3). « انقش »: E2 · S1 → refuted on R4-$D_2$; E1 · S2 → refuted on R3b; E1 · S1 → att1, att2
   survived. « اختم »: line 1 wrong → fact; lines 2–3 typed $\frac{34}{18}$ → fact, then right; line 4 option 2 → fact; right.
   Tablet 🔁.
3. Leg 1 (a wrong buoy taken, a crocodile lane).
4. Yard: slides $OC$ (38), $OD$ (45) → the carried rope « over »; planting slide at 57 → « exactly ».
5. Forge 🧭: X1, X2 (predicted « متوازيان » → miss, 140 m), X4, X5 (predicted « متوازيان » → miss, 314 m). Tiles: M2 →
   refuted on X2; M4 → refuted on X4; M1 → att1, att2 survived. Last step: line 5 « يوازي » → fact; reason 2 → fact; right.
6. Leg 2.
7. Mission: line 4 « $(CF)$ » → the world stakes $(CF)$, the rope passes by 5,7 m, fact; line 4 « $(CD)$ »; line 5 first
   slot « $F$ » → fact; right → paved road, the finale. The walk asserts that no printed word of the open card names a
   road (C1).
8. At every planting slide the walk presses « ضع الحبل » once mid-way (nothing judged, the star kept) before planting
   (C4).

Screens the eyes must open (about ten): the planting slide with the register in view; the close shot of « exactly » and of
the 0,6 m miss; the side fact; R3b; R4's swinging rope; the yard's « over »; X5's meeting drawn 314 m away (the two lines apart on screen); each
last step's longest line; the mission card; the 5,7 m close shot.

---

## 9. Engine deltas, the §A check, open questions

### 9.1 Lesson 2's 3D needs — the complete contract (C7)

**Order of work (C7, the main session's decision)**: the shared 3D contract of lessons 2 and 3 is built FIRST, alone, by
the main session, and lesson 1's story walk (`apps/web/e2e/lessons/talis-hisab-atwal.walk.mjs`) is re-run UNCHANGED before
either lesson's content is written. A story without `ground` plays exactly as today. This section is what lesson 2 holds
the contract to, whatever lesson 3's § 10.1 finally says: each need gives the DATA the story writes (field names, shapes,
an example in this lesson's numbers), what the WORLD does with it, and the HOOKS a walk reads. Coordinates are metres on
the dock's flat ground, `[u, v]` from the dock's anchor, written as exact decimal strings (`kit/exact.js`); the world
draws in floats and judges in exact numbers.

**N1 — a stage played from the story's ground** (`story.ground[stageId]`; ~300 lines with N1b–N1e — gate §5)

```js
story.ground.field = {
  points: { A: ['0', '0'], B: ['55', '0'], C: ['30,976', '82,368'],          // AC = 88: C = 88 × (44/125, 117/125)
            M: ['30', '0'], P: ['-15', '0'] },                                 // P behind A (walkable ground there)
  polygon: ['A', 'B', 'C'],          // drawn as the field (silt and crops, lesson 1's makeField) — optional
  bank: ['B', 'C'],                  // the river side: the reference line of canal 1
  given: { AB: '55', AC: '88' },     // the register « سجلّ الحقل » and the top view's labels
  table: ['50', '-6'],               // the forge's table on land beside B, outside the field and the triangle APQ
  steps: [ /* N2, N3 below, then */ { id: 'forge:al-aksiya', kind: 'forge', key: 'al-aksiya' } ],
}
```

- The world: `layout()` takes `this.pts[stage]` from `points` (stakes drawn at each named point), `stageData()` takes
  `steps`, `point(stage, k)` reads them; the register shows `given`, then each measured or planted length; the top view
  writes `given` on its segments and what he measured (never a length a step asks); `forge` stands at `table`.
- **N1b** — everything lesson 1 builds at that dock from its own data is NOT built on a story ground: at the field
  `FIELD`'s record, canals and labels (`buildField`, `forgeLog`, the register, the top view read `FIELD` directly today);
  **at the plateau the stick, the morning shadows, the ghost triangle, the box and the noon sky are hidden**, the mission
  stands at the step's point.
- **N1c — save and restore of a stage**: `done[stepId] = { knots, side, fact }` for every judged slide, the log of every
  try; on load every stake planted, canal dug, road paved and rope laid is rebuilt from `done` and the log (gate §5).
- **N1d** — a missed canal (fact not « on ») is removed before the next try; the log keeps it.
- **N1e** — each new step kind has its `objective` (from `story.text.objective[stepId]`, the whole instruction) and its
  prompts (`take`, `plant`, `drop`).
- Hooks: `data-np-stage`, `data-np-step=<id>`, `data-np-register` rows, `window.__np.ground(stageId)` (the points — a
  question, never an answer).

**N2 — a measuring slide** (exists; one field added)

```js
{ id: 'AM', kind: 'slide', from: 'A', toward: 'M', stake: 'M', seg: 'AM', target: '30', max: '55' }
{ id: 'AP', kind: 'slide', from: 'A', toward: 'P', stake: 'P', seg: 'AP', target: '15', max: '30' }   // past the vertex
{ id: 'OD', kind: 'slide', from: 'O', toward: 'D', stake: 'D', seg: 'OD', target: '42', max: '60',
  compare: { kind: 'carry', first: 'C', ref: ['A', 'B'], required: false } }                           // the yard: judged, not required
```

`toward` may name a point on the other side of `from`'s line (P behind A). A measuring slide with `compare` ties at its
stake and then runs N4 once; `required: false` means the step is done on the tie, whatever the fact.

**N3 — a planting slide** (~50 + the two buttons ~40)

```js
{ id: 'N', kind: 'slide', plant: 'N', from: 'A', along: ['A', 'C'], both: true, max: '88', maxBack: '60',
  compare: { kind: 'carry', first: 'M', ref: ['B', 'C'] }, canal: ['M', 'N'] }
{ id: 'Q', kind: 'slide', plant: 'Q', from: 'A', along: ['A', 'C'], both: true, max: '88', maxBack: '60',
  compare: { kind: 'carry', first: 'P', ref: ['M', 'N'] }, canal: ['P', 'Q'] }
```

- The world: E at `from` takes the rope; ← → move the knot along `along`, **either way** when `both` (`gestures.js ›
  slide` gets a negative bound `-maxBack`); the knot is SIGNED (+ towards `along[1]`, − behind `from`). Letting go of the
  arrows only settles the knot. **Two acts while he holds it (C4)**: « اغرس الوتد هنا » (button and Enter) plants `plant`
  at the signed knot — `A + knots × unit(AC)`, exact because every line a planting slide runs along has a rational
  length (the story guarantees it; a test of the lesson checks it) — digs `canal` and runs N4; « ضع الحبل » (button and
  E) puts the rope down, nothing judged, nothing lost.
- The step is done only when the fact is « on » (N8). Each try is logged `{ step, knots, side, fact }`.
- Hooks: `data-np-rope=<signed knots>`, `data-np-plant` (the button), `data-np-drop` (exists), `data-np-planted=<name>`.

**N4 — the carried rope, the one verdict** (~120)

`compare: { kind: 'carry', first, ref: [X, Y] }`. The masons lay the knotted rope square from `first` to the line
(X Y), its knots read; the camera cuts to the second stake as the rope arrives there and lays it square again; a close
shot on its far end (`this.cine`, as `fly` uses it; ~1,5 s; under 3 s in all).

- The judgement, exact, without a root: with $c_1 = \mathrm{cross}(Y - X, \mathit{first} - X)$ and $c_2 = \mathrm{cross}(Y - X,
  \mathit{second} - X)$ — same sign and $|c_2| = |c_1|$ → `on`; same sign and $|c_2| > |c_1|$ → `short`; $|c_2| < |c_1|$ or
  opposite signs → `over`. Examples (this lesson, §5): canal 1 at 48 → on; at 19 → short (41,4 needed, 24 laid); at 63 →
  over; canal 2 at 24 towards C → over; the yard's 42 → over; the mission's (CF) → over by 5,66.
- Drawn: `on` a gold ring where the end meets the line; `short` an amber gap between the end and the line; `over` a
  violet overrun. Words from `story.text.fact` (`on · short · over`); no size written in the world.
- `holds()` accepts `on`.
- Hooks: `data-np-carry="on|short|over"`, `data-np-carry-shot` while the close shot holds.

**N5 — the mission builds its verdict** (inside N4's size)

```js
story.mission.build = (vals) => ({
  segments: [{ from: 'C', to: vals.road, kind: 'road' }],                      // the road he chose on line 4
  ropes: [{ kind: 'carry', first: 'C', second: vals.road, ref: ['A', 'B'] }],
})
```

The world builds it on « تحقّق » BEFORE the card's fact — a wrong choice is built and judged too (D16) — then shows
`check(vals)`'s first fact, or on 'ok' paves the road. Saved and restored (N1c). Hook: `data-np-built=<road>`.

**N6 — no flight, no noon, the finale after the mission** (~15): no `height` → no flight (exists); no `box` → no noon;
`finale()` after the mission's 'ok' when the story has no box (today it is reached from `checkBox` only).

**N7 — two story hooks** (~40)

- `story.evidence(game, stageId) → rows` — read by `forgeLog` BEFORE its own Thalès cases: the field's placements with
  their facts (`{ id: 'canal:N', V: 'A', len: { VM: '30', VB: '55', VN: '48', VC: '88' }, side: 1, fact: 'on', typed: … }`),
  the yard's stakes.
- `story.onMiss(game, stepId, n)` — the help ladder of §2.4: a sentence, a lit register row, a recall card's line.

**N8 — done only on « on », every miss kept** (exists for orders: `holds`, `this.log`).

**E6b — the mirror draws a stake case** (`forgeParts.jsx › Mirror` / `Line` on `c.kind === 'stake'`; ~80 + 60): two
secant lines, the stakes and their lengths, the carried rope (on · short · over) or the meeting arrow. Written by the
`stake` agent in its own file `StakeMirror.jsx`; the dispatch line in `forgeParts.jsx` is the main session's (§10).

**Sizes, honestly**: lesson 2's needs N1–N8 are about **690 lines of 3D** (N1 ~300, N3 ~90, N4 ~120, N6 ~15, N7 ~40,
N1c–N1e ~125) — the gate's reading of `Game.js`. With lesson 3's own pieces (its compared slides, its stones and lots,
`slide.between`) the shared contract is about 870–1 000 lines, built once.

**What lesson 2 asks beyond lesson 3's D1–D4 as they read today**: D1 + `polygon`, `bank`, `table`, points past the
vertex, N1b–N1e; D2 + `both`/`maxBack`, `plant`, the two buttons (C4), `compare.kind: 'carry'`, `required: false`; D3/D4 +
the `carry` rope, `canal`/`road` segments, the build before the fact, the finale without a box; and N7.

Then the other deltas:

| # | Delta | Files | Size (tests apart) | Owner |
|---|---|---|---|---|
| S | the shared contract N1–N8 (with lesson 3's) | `Game.js`, `gestures.js`, `orders.js`, `logic.js`, `scenery.js`, `NilePyramids.jsx`, `nilePyramids.css`, `strings.ar.js` (world keys) | ~690 for lesson 2's part | main (3D), FIRST, alone |
| K | one CSS rule `[data-rf-slots='1']` (🧭's one-slot frame — N3) | `kit/ruleForge.css` | ~6 | main session |
| E6 | **the 2D kind `stake`** (`plant`, `extend`), owner's « go » | `nilePyramids/stake.js`, `InquiryStake.jsx`, `stake.css`, `StakeMirror.jsx`, tests | ~600 + 80 + 460 tests | agent (a) |
| E7 | claim kind `converse` | `kit/claims.js`, `ClaimVerifier.php`, fixture | ~40 | agent (b) |
| E8 | `thales.js › meet` | `packages/core/arithmetic/thales.js` | ~25 + tests | agent (b) |
| E9 | lab `rope-cross`; walk players | lab, e2e | ~120 + ~150 | agents (e), (g) |

### 9.2 Checked against `review.md` §A

- **Path, not list**: two keys for what is NEW (two conditions; an exact method of comparison), not one per listed point.
- **What lesson 1 made him do** is used: the ratios, the cross product, the butterfly ($AN$ in stage 1 is 📐 used).
- **A.0**: both stages need their key (one distance for two canals; the apprentice's track, then his own). Each forge keeps
  an experiment because no world step can show the other-side contrast, the third-ratio landing, or a 314 m meeting.
- **A.1 natures**: 🔁 a two-part condition; 🧭 a procedure (a method of decision).
- **A.2**: `stake/plant`, `stake/extend`; neither of lesson 1.
- **A.3**: every wrong rule (8 + 3) has its computed case; 🧭's three are rules students hold (rounding twice, the wrong
  diagonal).
- **A.4**: the `plant` sheet shows lengths only; no stage word, fact, `KIND_TEXT` line or tile says a key's rule or name; the
  frames say « ∥ » (1AM) and « يلتقيان », which are observations; names only on the tablets.
- **A.5**: §2's table. **A.6**: stakes, canals, tracks, ropes on every surface. **A.7**: §4 — $E$ needs 🔁, $F$ needs 🧭.
  **A.8**: 🔁 the richest. **A.9**: §5, all CLEAR.
- The French gate's four blocking points and its notes: answered (gate A §6's table, now all « answered »).

### 9.3 What I could not check

- Nothing was run against the world: the field of 55 / 88 at dock 1, the 99 m rope of the mission and its close shot, the
  yard's 54 m inside the 80 m between the pyramid and the field — reasoned, not measured.
- Lesson 3's D1–D4 were read in its design, not in code (none exists); the additions are written against that page.
- Whether the mission card (lead, figure, five lines) fits 1366×768 without scrolling; the longest Arabic lines against
  `trusted.md`'s limits.
- The class test's and the revision's own pair checks against the board were made by my scratch script only.
- The table point `['50', '-6']` (on land, beside B) and the ground of the yard and the plateau are reasoned from
  `layout()`, not measured; the one-slot frame (N3), R4's closeness (N5) and the mission card's fit (N7) need the eyes.
- The build plan's shared-file lines assume lesson 3's agents keep their own anchors (`KIND_TEXT.construct` before `plan`,
  their own family key and lab entry); lesson 3's page is still being revised.

### 9.4 Open questions for the owner

1. **The new kind `stake` and the shared 3D work.** One new 2D kind (two modes, ~600 lines) and the shared 3D contract,
   of which lesson 2's part is ~690 lines (§9.1; the whole with lesson 3's ~870–1 000), built first and alone.
   *Recommendation: go; the contract is built once for lessons 2 and 3, lesson 1's walk proving it changes nothing.*
2. **🧭 as « exact comparison ».** The second key is a method (cross products, never rounded decimals) and its consequence,
   not a second reading of the converse. *Recommendation: keep two keys; the alternative (one key, « not parallel » only in
   last steps and the mission) leaves the bank's rounding sheets without a forged rule.*
3. **The workshop's « level test » becomes the yard's tracks**, because the face is isosceles. *Recommendation: accept.*

---

## 10. Build plan (`SKILL.md` §2, `briefs.md`; lesson 1's file set as the model)

### 10.1 Lesson 1's files and this lesson's twin of each

Folder of this lesson: `apps/web/src/lessons/moyen/4am/handasa/khassiyat-talis/aksiya-talis/` (`<L>` below). Lesson 1's
folder is `…/talis-hisab-atwal/`. Every file below is NEW in `<L>`; the old version's files are deleted by agent (f).

| Lesson 1 (`talis-hisab-atwal/`) | Its twin in `<L>` | Agent |
|---|---|---|
| `lesson.pack.js`, `routes.jsx`, `index.jsx`, `lesson.config.js` | the same four (the config declares P1, P2 with the catalogue's wording) | (f) |
| `world/index.js` | the same (assembles story, forges, practice, trainer, journey, knowledge, tablets, sitting) | (f) |
| `world/math.js` | keys `al-aksiya`, `muqarana-madbuta`; `NUMBERS` of §5; the ground points of §9.1 N1; `FIGURES` for the trainer | (c) |
| `world/story.js` (+ `story.test.js`) | stages field, workshop, plateau from `story.ground`; `SAY`; recall; `onMiss`; `evidence`; the mission with `build` (§4) | (c) |
| `world/text.js` (+ `text.test.js`) | the story's words (`objective`, `prompt`, `fact` of §2.5) | (c) |
| `world/knowledge.js` (+ `knowledge.test.js`) | the cards of §6.2 | (c) |
| `world/tablets.js` | the two tablets of §3 | (c) |
| `world/run.js` (+ `run.test.js`) | the legs' kinds `stake`, `reduce`, `product`, `expand` (§6.1) | (c) |
| `world/practice.js` (+ `practice.test.js`) | nodes 🔁, 🧭, SUMMARY; `PRACTICE_MAP` | (c) |
| `world/trainer.js` (+ `trainer.test.js`) | the kinds of §6.3 | (c) |
| `world/journey.js` (+ `journey.test.js`) | `KEYS = ['al-aksiya', 'muqarana-madbuta']`, `STAGES = 3` | (c) |
| `world/evidence.js` (+ `evidence.test.js`) | claims `fraction` and `converse` | (c), after (b) |
| `world/sitting.js` (+ `sitting.test.js`) | `createBankSittings({ lesson: 'aksiya-talis' })` | (c) |
| `world/limits.test.js` | the longest line, list and number against `trusted.md` (the mission card, 🔁's last-step line 1) | (c) |
| `world/forges.js` (+ `forges.test.js`) | the two forges (§3.1, §3.2): frames, attacks, nudges, last steps | (d) |
| `world/inquiries.js` (+ `inquiries.test.js`) | the `stake` specs (`plant` R1–R4, `extend` X1–X5) and their forbidden words | (d) |
| `board/script.js`, `board/memo.js`, `board/board.test.js` | the stations of §7.1 | (e) |
| `revision.js` | §7.5 | (e) |
| `content/class-tests/4am/talis-hisab-atwal.json` | `content/class-tests/4am/aksiya-talis.json` (§7.2) | (e) |
| `e2e/lessons/talis-hisab-atwal.walk.mjs` | `apps/web/e2e/lessons/aksiya-talis.walk.mjs` | (g) |

### 10.2 The agents, their files, their order, their checks

Every brief is built from `briefs.md` (its §0 header, limits and report; the section named in each row) and carries
`defects.md`; each agent runs only `npx vitest run <its files> --maxWorkers=2`, `npx eslint` and `npx prettier --check` on
its files; no walk, no build, no whole suite, no commit.

| Wave | Agent | Brief | Owns (writes ONLY these) | Needs first | Checks |
|---|---|---|---|---|---|
| 0 | **main session** | — | the shared 3D contract (§9.1 N1–N8) in `nilePyramids/Game.js`, `gestures.js`, `orders.js`, `logic.js`, `scenery.js`, `NilePyramids.jsx`, `nilePyramids.css`, and the world keys of `strings.ar.js` (`WORLD_TEXT.prompt.plant`, `.drop`, the `carry` facts); `kit/ruleForge.css` rule `[data-rf-slots='1']` | nothing | `nilePyramids.render.test.jsx`, `logic.test.js`, `orders.test.js`, `practice.test.js`; **lesson 1's story walk re-run unchanged** (alone in the tree) |
| 1 | **(b)** core and claim | §K (small) | `packages/core/arithmetic/thales.js` — ONE new export `meet` appended at the end of the file; its own test `packages/core/arithmetic/thales.meet.test.js`; `kit/claims.js` — ONE new entry `converse` in `KINDS`; `apps/api/app/Domain/GameWorld/ClaimVerifier.php` — the same kind; `apps/api/tests/Fixtures/game-claims.json` — its rows | nothing | `npx vitest run packages/core/arithmetic/thales.meet.test.js`, `kit/claims.test.js`; `php8.4 artisan test --filter ClaimVerifier --configuration phpunit.local.xml` |
| 1 | **(a)** the kind `stake` | §K | `nilePyramids/stake.js` (pure reducer, the exact geometry, `stakeFigure`), `InquiryStake.jsx`, `stake.css` (palette `--w-*`), `StakeMirror.jsx` (E6b), `stake.test.js`, `stake.render.test.jsx`, `test/stakeSpecs.js`; **registers nothing** | (b)'s `meet` signature (`meet(A, B, C, D) → point \| null`, exact) — may code against it in parallel | its four test files; the C2 rule (lines ≥ ~15 px apart on every « meet ») and C3's order (side → predict → draw) and C6's facts pinned in `stake.test.js` |
| 1 | **(c)** the written world, no forges | §W | `<L>/world/`: `math.js`, `story.js`, `text.js`, `knowledge.js`, `tablets.js`, `run.js`, `practice.js`, `trainer.js`, `journey.js`, `evidence.js`, `sitting.js` and their tests, `limits.test.js` | wave 0 (the `story.ground` shape); (b)'s claim kind for `evidence.js` | its tests; `node scripts/lesson-bank-numbers.mjs aksiya-talis --check` on every group it writes; `npm run validate:lessons -- --strict` once its files exist (D50); C1: a test that no printed word of the mission card names a road |
| 2 | **(d)** forges and experiments | §F | `<L>/world/forges.js`, `forges.test.js`, `inquiries.js`, `inquiries.test.js` | (a) (the spec shape), (c) (`math.js`, `story.js`) | its tests: one rule holds in each frame, every wrong rule refuted by its computed case, both attacks, every last-step box refuses a wrong value |
| 2 | **(e)** satellites | §B, §S | `<L>/board/script.js`, `memo.js`, `board.test.js`; `<L>/revision.js`; `content/class-tests/4am/aksiya-talis.json`; in `launchkit/families.js` ONE new key `'3am.m1.r08'` (C5's trimmed family); `lessonlab/tools/RopeCross.jsx` and `lessonlab/ropeCross.render.test.jsx`; in `lessonlab/registry.js` ONE new entry `rope-cross` | (c) (`tablets.js`, `knowledge.js`) | its tests; `defaultTests.test.js` for the class test; `launchkit.test.js`, `lab.test.js` |
| 2 | **main session** | — | the two registrations: `nilePyramids/Inquiry.jsx` (`KINDS` and the import of `InquiryStake`), `forgeParts.jsx` (the `c.kind === 'stake'` dispatch to `StakeMirror`) — together with lesson 3's `construct` lines, in ONE edit each | (a), and lesson 3's kind agent | `kinds.render.test.jsx`, `nilePyramids.render.test.jsx` |
| 3 | **(f)** pack, old version, generators | §P | `<L>/lesson.pack.js`, `lesson.config.js`, `routes.jsx`, `index.jsx`, `world/index.js`; the old version deleted (`<L>/modules/`, `<L>/content/`, `knowledge.jsx`, `knowledgeGraph.js`, `moduleContext.js`; the old `lesson.config.js`, `routes.jsx`, `index.jsx` rewritten — `OLD_VERSION_TRACE_2026-11-18.md`), `manipulations/geometry/ParallelLevel.jsx`, `logic/parallelLevel.js` and their tests, their lines in `manipulationRegistry.js` and `levels.js`, after `grep` shows no other user — `thalesCp.jsx` only if it has none); the catalogue's status line of `aksiya-talis`; `package.json` — the three paths of `<L>` (`world`, `board`, `lesson.pack.js`) appended to `format:v2` and `check:format`; the generated `lessonIndex.generated.json`, `lessonOrder.generated.json` (by `generate:lesson-index`, `generate:lab-order` only) | (c), (d), (e) and the registrations | `npm run generate:lesson-index`, `generate:lab-order`; `check:unused`, `check:unreached` (main session, one at a time); `npm run status:lesson-v2 -- --lesson aksiya-talis` |
| 4 | **(g)** the walks, ALONE in the tree | §X | `apps/web/e2e/lessons/aksiya-talis.walk.mjs`; the players it needs in `e2e/lib/lessonWalk/worlds/nilePyramids.mjs` (the planting slide, its two buttons, `data-np-carry`) and `nilePyramidsExperiments.mjs › stake` — written in the SAME agent as lesson 3's walk additions, or after them, never at the same time | everything above | the walks at 1366×768; the screens of §8 opened by the main session |

Then, as `SKILL.md` §2 steps 6–10: the main session's review on a frozen copy, fix batches (§R), the repository checks one
at a time, `feat(lessons): aksiya-talis — v2`, and the write-back into the skill.

### 10.3 Shared files — who owns which lines (lesson 3 is built at the same time on the same world)

| Shared file | Lesson 2's lines — and nothing else | Owner of the edit |
|---|---|---|
| `nilePyramids/Inquiry.jsx` | `import InquiryStake from './InquiryStake';` and `stake: InquiryStake` in `KINDS` (lesson 3 adds `construct` on the same line) | main session, one edit for both kinds, after (a) and lesson 3's kind agent |
| `nilePyramids/forgeParts.jsx` | the import of `StakeMirror` and one branch `c.kind === 'stake'` in `Mirror` and `Line` | main session, one edit with lesson 3's `construct` branch |
| `nilePyramids/strings.ar.js` | `KIND_TEXT.stake` (the `plant` and `extend` blocks of §3), inserted directly AFTER the closing of `KIND_TEXT.scale` — lesson 3 inserts `KIND_TEXT.construct` directly BEFORE `KIND_TEXT.plan`, so the two anchors never meet; the world keys of wave 0 are the main session's | agent (a) for `KIND_TEXT.stake`; main session for wave 0's keys |
| `nilePyramids/test/specs.js`, `kinds.test.js`, `kinds.render.test.jsx` | NONE: (a) writes `test/stakeSpecs.js`, `stake.test.js`, `stake.render.test.jsx` of its own | — |
| `kit/ruleForge.css` | the rule `[data-rf-slots='1']` | main session (wave 0) |
| `kit/claims.js`, `ClaimVerifier.php`, `tests/Fixtures/game-claims.json` | the `converse` kind and its rows | agent (b); lesson 3's claim kinds, if any, by its own agent after (b) |
| `packages/core/arithmetic/thales.js` | `meet`, appended at the end | agent (b) |
| `launchkit/families.js`, `launchkit.test.js` | the key `'3am.m1.r08'` and its test block | agent (e); lesson 3's family key by its own agent, distinct key |
| `lessonlab/registry.js` | the entry `rope-cross` | agent (e); lesson 3's tool by its own agent |
| `lessonIndex.generated.json`, `lessonOrder.generated.json` | regenerated, never hand-edited | agent (f) for lesson 2, lesson 3's (f) after it — one generator run at a time |
| `package.json` (`format:v2`, `check:format`) | the three paths of `<L>` | agent (f); lesson 3's (f) appends its own after it |
| `e2e/lib/lessonWalk/worlds/nilePyramids.mjs`, `nilePyramidsExperiments.mjs`, `worlds/index.mjs` | the planting-slide and `stake` players | ONE walk agent at a time (lesson 2's or lesson 3's, never both together) |
| `GAME_WORLD.md` §2ter-4 | the `stake` kind's spec block and hooks (agent a); the contract N1–N8 (main session) | anchored replacements only |
| `scripts/lesson-brief.mjs` | the fix to read the catalogue's `pointsToLearn` (D50; lessons 2 AND 3 need it) | main session, once |

---

## Gate A, first reading, answered (2026-11-28)

| # | What changed | Where |
|---|---|---|
| B1 | R4 moved INSIDE the angle ($k = 0{,}9$, $OC = 40{,}5$, $D_1 = 37{,}8$, $D_2 = 10{,}8$, $CD = 35{,}1$): both landings between $O$ and $B$, so « third ratio + same order » says parallel on $D_2$ under the literal and the « side » reading; S1 and S3 worded by literal order; every round's two readings agree | §3.1 R4, tiles, table |
| B2 | The `plant` sheet shows LENGTHS only before the seal; the mirror forms the quotients of his rule; `extend` keeps its quotients (🔁 sealed) | §3.1, §3.2 |
| B3 | 🧭 recut as `muqarana-madbuta`, the EXACT COMPARISON: one slot of four methods (cross products ✓, rounded to 0,1, rounded to 0,01, the wrong diagonal); three live wrong rules, refuted by X2 / X5 (rounding) and X4 / $D'$ (diagonal); R3, R4, Q2 of v1 dropped; §1.4 says what 🧭 states that 🔁 does not, and why one key was refused | §1.3, §1.4, §3.2 |
| B4 | New mission (65, 35, 91, 49, 49, 41): the quotients on their own lines — $\frac{OD}{OB} = \frac{OE}{OB}$ on line 2 (two lengths of the lead, both 49: the gate's « shared ratio » is now what the lead itself gives, and $F$ competes on line 3 with a ratio that rounds alike), $\frac{OF}{OB}$ alone on line 3 — ONE choice among three roads, then the reason (CF) is refused; $E$ is 🔁's trap (wrong side), $F$ is 🧭's (rounds like the right ratio); stakes 8 m apart; the verdict BUILT with the carried rope (on; 5,7 m over; 69 m over), no meeting drawn in 3D | §4 |
| B5 | `plant` is a SLIDE (the side by the way he walks, nothing typed); what is on screen, the help ladder (`story.onMiss`), and the carried rope with its close shot written | §2.1, §2.4 |
| N1 | Tablet 🔁 line 2 rewritten (« نقارن النسبتين من نقطة التقاطع فقط؛ النسبة الثالثة لا تُثبت التوازي ») | §3.1 |
| N2 | The second `math` line carries the order (« و $Q$ وراء $A$ ») | §3.1 |
| N3 | 3D: « على بُعد واحد » (flagged for the owner); the sheet's facts say « متوازيان » (1AM) and the frame « ∥ » | §2.1, §2.5, §3.1 |
| N4 | 🧭's frame is new: one slot of methods, all feminine dual where needed (« قيمتيهما مدوّرتين », « الجداءين ») | §3.2 |
| N5 | « النسبتان المدوّرتان متساويتان، والمضبوطتان ليستا متساويتين » | §3.2 |
| N6 | 🧭's last step: the converse added as the WRONG reason; the « differences » option removed; the two products on two lines | §3.2 |
| N7 | `KIND_TEXT.stake` written for both modes, with the forbidden words | §3.1, §3.2 |
| N8 | The prediction is asked before the stake is drawn, from the lengths | §3.1 |
| N9 | 85,8 listed and checked; irrational third ratios compared by squares, no root shown | §3.1, §5 |
| N10 | Repeats removed: R3 now $OC = 21$; attacks on 40 / 36; X5 on its own figure; the mission's numbers new; « 22 ; 42 » gone | §5 |
| N11 | The river's real limits stated; examples 35/77 and 14/25 = □/75 replaced | §6.1 |
| N12 | Board station 5: $\frac{27}{16} \approx 1{,}69$ and $\frac{41}{24} \approx 1{,}71$ both « 1,7 » | §7.1 |
| N13 | The finale after the mission without a box is in the shared build contract | §9.1 S3 |
| N14 | Added: `story.evidence` (forgeLog hook) and E6b, the mirror's drawing of a stake case | §9.1 |
| N15 | The existing `StoryCard` (all lines at once, one « تحقّق ») is used; line 4 holds one choice; no new delta | §4 |
| N16 | Canal 2's reference is canal 1 (ropes of 43 m, not 67 m across the field); the table on the bank beside $B$ | §2.1 |
| N17 | No 3D meeting at all (E3 cut); the mission's ropes are 99 m on the plateau's open ground | §2.2, §4 |
| N18 | Sizes re-stated on the shared contracts; lesson 2's own 3D ~250 lines | §9.1 |
| Learning points | Two declared (P1, P2, the catalogue's wording); the brief's source named | §1.1 |

## Gate A, second reading, answered (2026-11-28 — « go » with seven conditions)

| # | What changed | Where |
|---|---|---|
| C1 | Mission line 5 names no road and prints no stake's number: « الوتدان الآخران لا يصلحان: [D · E · F] ليس بالترتيب نفسه، و [D · E · F] جداءاه المتصالبان غير متساويين »; the written world's test and the walk check that no printed word of the open card settles line 4 | §4, §8 step 7, §10.2 (c) |
| C2 | X5 is the gate's example $OA = 46$, $OB = 41$, $OC = OD = 3$ ($\frac{3}{46} \approx 0{,}065$, $\frac{3}{41} \approx 0{,}073$: « 0,07 » and « 0,1 » both; $123 \ne 138$; $9 \ne 1886$; meet 314 m away, lines ~36 m apart); the kind's rule « lines ≥ ~15 px apart on every meeting » pinned in `stake.test.js`; the last step's fact and the card `taqrib` follow; `--check` CLEAR | §3.2, §5, §6.2, §8, §10.2 (a) |
| C3 | R3: the side first (lit, nothing drawn), then the prediction, then the drawing; R4: the two landings marked, a prediction for each before its line; `KIND_TEXT.stake.plant.sideFirst` | §3.1, §8 |
| C4 | Two acts while he holds the rope: « اغرس الوتد هنا » (Enter, judged) and « ضع الحبل » (E, nothing judged); letting go of the arrows only settles the knot; the instruction names the first | §2.1, §2.5, §9.1 N3, §8 step 8 |
| C5 | §1.2: he holds « two fractions that reduce to one » ($\frac{12}{21}$, $\frac{20}{35}$); §1.3: new is ratios of lengths that do not reduce at a glance and what a difference proves; the warm-up family keeps `equal` (on reducing fractions) and `complete`, drops the mistake `rounded` and any memo line that names the cross product | §1.2, §1.3, §7.3 |
| C6 | R4-$D_2$ is « short » (24,9 m before the line) in the round table, the frame table and the walk | §3.1, §8 |
| C7 | §9.1 is the complete contract N1–N8 (data, world, hooks, an example in this lesson's numbers), resized: N1 ~300, the plateau's lesson-1 props hidden (N1b), save and restore (N1c), a missed canal removed (N1d), objectives and prompts (N1e); lesson 2's part ~690 lines, the shared whole ~870–1 000; built FIRST, alone, by the main session, lesson 1's walk re-run | §9.1, §10.2 wave 0 |
| N1 | The side sentence moved from the first miss to the help ladder's 2nd step | §2.1, §2.4 |
| N2 | F's rounding trap stated as thin; not described to the owner as strong | §4 |
| N3 | One CSS rule `[data-rf-slots='1']` listed as a small kit change (main session, wave 0) | §3.2, §9.1, §10.3 |
| N4 | The four method tiles of one length, each with its formula | §3.2 |
| N5 | R4's screen first in the eyes' list; $k = 0{,}8$ refused ($\frac{4}{5}$ is a bank ratio), fallback $k = \frac{13}{15}$ ($39$, $36{,}4$, $10{,}4$, $33{,}8$; `--check` CLEAR) if the rope is unreadable | §3.1 |
| N6 | Tablet 🔁's second `math` line: « و $P$ و $Q$ وراء $A$ » | §3.1 |
| N7 | The mission card's fit at 1366×768 stays unchecked; `limits.test.js` of (c) measures its lead and five lines | §9.3, §10.1 |
| N8 | The carrying is a cut to the second stake and a 1,5 s close shot, under 3 s, whatever the rope's length | §2.4, §9.1 N4 |
| N9 | « على بُعد واحد » stays flagged for the owner | §2.5 |
| N10 | `objective.plant` is two sentences | §2.5 |

## As built (2026-11-28, the written world — agent (c))

The written world is `apps/web/src/lessons/moyen/4am/handasa/khassiyat-talis/aksiya-talis/world/` (all but the forges),
on the shared 3D contract as built (`GAME_WORLD.md` §2ter-4). `math.js` computes every number from the givens;
`story.test.js` recomputes this page's table and plays the field and the yard on the world's step machine.

**The pair-level check this page lacked.** Its `--check` passed groups of more than two numbers, for which
`scripts/lesson-bank-numbers.mjs` checks only the numbers ≥ 100 (a pair is checked when a group holds two). Checked pair
by pair, four pairs of v3 stood on a line of the bank: 30 ; 24 (field AM, AQ — l1-004, l5-004), 22 ; 33 (the yard's
OA, OB — l4-001), 36 ; 54 (yard OC, OD′ — l3-009), 13 ; 20 (X2 — l4-006). Replaced (orchestrator's decision), each round
keeping its role; the numbers above are updated, the script output of §5 is v3's and is superseded by these:

- field: $AM = 35$ → $AN = 56$ ($\frac{7}{11}$); misses 57 (over 0,6), 22 (the inverted ratio, under 20,4), 68 (the
  difference, over 7,2), 56 behind $A$ (under 67,2); canal 2 unchanged in numbers ($AP = 15$, $AQ = 24$ behind), gaps 48;
- yard: $OA = 16$, $OB = 24$, apprentice $OC = 38$, $OD = 45$ (21,92 laid, 13,95 needed: over by about 8 m; meet ≈ 99 m),
  $D'$ at 57 ($\frac{19}{8}$); X2 $13$, $19$ (« 0,8 » both, 0,81 / 0,79; $312 \ne 304$; meet ≈ 140 m, the lines ~3 m
  apart on a 24 m figure); X4 $-14$, $-21$ ($336$; wrong diagonal $294 \ne 384$); 🧭 attacks $-11$, $-12$ ($264 \ne 192$,
  ≈ 89 m) and $26$, $39$ ($624$).
Pairs that meet only another lesson's STORY line stay (listed in `story.test.js`). The mission's numbers are unchanged.

Other deviations, one line each:
- 🔁 → P2 and 🧭 → P1 in the evidence (the kit maps one point to a key; both points are proved).
- Mission line 5 reads « الوتدان الآخران: [·] ليس بالترتيب نفسه، و [·] جداءاه المتصالبان مختلفان. » (one line of the card).
- The river's `product` slip is « tens × tens + units × units » (17 × 33 → 321), not 531.
- The field stands with its bank (BC) along u, B 11 m upstream of the anchor (`groundFit`); the tables at named points.
- The carry's facts are `under · on · over`; the yard's judged $OD$ is a measuring slide, done on its tie.
- The trainer's figures are the lesson's own two-line drawing (`trainer.js › stakeFigure`; `figureSpec` has no stake
  across the vertex); its figure numbers re-chosen pair by pair against the bank.
- `story.onMiss` acts on the game (`lightRows`, `say`, the recall line through `game.set`): the built contract has no hook
  for a recall line.

## Documentation Sync

This page is updated (v3). No other document was changed: nothing is built. When validated, `PYRAMIDS_WORLD_PLAN.md` §4
gets a line pointing here (the yard replacing the level test), and lesson 3's §10.1 gets the table « What lesson 2 needs of
the shared contract » so that D1–D4 are built once for both.
