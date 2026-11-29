# 4AM unit 9, lesson 4 — `wadiya-idmajiya-talis` « أدمج تعلّماتي » — DESIGN v3 (2026-11-28, nothing is built)

**Status: a design page, v3 — gate A's « go » with conditions (`docs/reports/gates/UNIT9_L4_GATE_A_2.md`), its conditions
(notes 1–11) folded in where they belong, its notes for the briefs (12–19) in « For the build briefs », and a « Build plan »
at the end.** v2 answered the first reading (`UNIT9_L4_GATE_A.md`, its table is kept at the end). No code was written, no
commit, no server, no walk, no test suite. Branch `feat/thales-pyramids`.

The lesson: « أدمج تعلّماتي — ترييض وضعيات هندسية مركبة بتوظيف خاصية طالس », the INTEGRATION lesson, lesson 4 of 4 of the
unit `khassiyat-talis`. It forges no key (`CLAUDE.md` « The LAST lesson of each unit »): it makes the student CHOOSE among
the keys he owns inside compound situations, write the mathematics of a real situation, and JUDGE the result.

**Decisions taken by the main session (2026-11-28):** (1) stage B, `mission-isle`, with a static Nile backdrop — yes;
(2) four missions of our own plus one bank sheet in exam form — yes (departs from `CLAUDE.md`'s « three missions »: recorded
in §1.4); (3) the cylinder in a cone in the class test — only if small: ONE line added to the existing `thales` check (§6).

**What was read**: `CLAUDE.md`; the skill `.claude/skills/lesson-v2/` (`SKILL.md` §0–§6, `briefs.md` §0, §P, §X, `review.md`,
`play.md`, `defects.md` §A and D14, D15, D17, D20, D43); `npm run lesson:brief -- wadiya-idmajiya-talis`; the 50 sheets of the
bank (scratchpad `l4/bank.txt`); THE MODEL `wadiya-idmajiya-aadad` (its pack, config, routes, `world/`, `missions/`,
`board/script.js`, its class test); `gameworld/missionIsle/`; `gameworld/missions/` (`MissionRunner.jsx` whole, twice;
`parts.jsx`; `words.js`; `mission.css`); `INTEGRATION_LESSON_PLAN.md`; `GAME_WORLD.md` §2ter-2, §2ter-4; `LESSON_V2.md`;
`REVISION_PAGE.md` §2; `PYRAMIDS_WORLD_PLAN.md` §0–§4 and lesson 1 as built; `components/GeoFigure.jsx`,
`components/MathText.jsx`; `nilePyramids/scenery.js` (its exports); `kit/exact.js`, `forgeBlocks.js`; `scripts/lesson-bank-numbers.mjs`;
`apps/web/scripts/lesson-v2-status.mjs`; `features/classSession/defaultTests.test.js` (`thalesOf`); `pages/unit/unitMissions.js`;
the e2e mission walks' heads; and — for v3 — the number tables of `UNIT9_L2_AKSIYA_TALIS_DESIGN.md` and
`UNIT9_L3_INSHAAT_TALIS_DESIGN.md` (searched line by line by a script, not read whole).
**NOT read**, by the owner's rule: the lesson's old version, `docs/sources/**`, the textbook.

---

## 1. What binds — and what he holds, what is new (`SKILL.md` §0ter)

### 1.1 The الكفاءات and the bank (`lesson:brief`)

| id | الكفاءة | Bank: primary questions | How the bank asks it |
|---|---|---|---|
| `4am_wadiya-idmajiya-talis_P1` | تجنيد خاصية طالس وعكسيتها لحل وضعيات واقعية مركبة: ارتفاع مئذنة بطريقة الظل، عرض نهر | 116 (L5: 53) | a length in a real situation (shadow, sighting, width, tent, slide, projector), the converse with its order |
| `…_P2` | ربط المجسّمات (المخروط والأسطوانة) بمقطعها المحوري، وصياغة معادلة لحساب بُعد ثم حجم | 34 | the cylinder inside the cone: r from h, h from r, h = r / 2r / 3r, then V = kπ |
| `…_P3` | اختيار استراتيجية الحل وتنفيذها والتحقّق من ملاءمة النتيجة للواقع | 14 (choice 10) | « هل يمكن أن تكون نتيجته صحيحة؟ », « هل تتّسع العلبة…؟ », « هل يكفي لوح…؟ » |

Answer shapes: rational 138, choice 21, selfCheck 5. **27 sheets carry a figure.** The bank's level 5 holds the BEM's own
Thalès integration situations (« على منوال BEM » 2010–2025): they stay in the sitting, and one of them is mission 5.

### 1.2 What he HOLDS when the lesson opens (never forged again)

| Key | Lesson | What it lets him do |
|---|---|---|
| 🔑 وضعية طالس | 1 | the configuration in any position; the condition (a parallel); the pairing (a length from the vertex over the WHOLE side) |
| 📐 حساب طول مجهول | 1 | one length from three, the side rebuilt from its pieces or a piece taken off |
| 🦋 وضعية الفراشة | 1 | the same chain across the vertex |
| 🔍 معامل التناسبية k | 1 | one number for every side; k < 1 a reduction; back is 1/k |
| الخاصية العكسية لخاصية طالس | 2 (name as in its design) | two equal ratios AND the same order ⇒ parallel; unequal ratios ⇒ not parallel |
| constructions | 3 | a segment cut into n equal parts, a ratio point, the fourth proportional drawn |

From earlier years: Pythagoras; two lines perpendicular to one line are parallel; the altitude of an isosceles triangle falls
on the midpoint of its base; the volumes πr²h and ⅓πr²h; an equation of the first degree; the cross product.

**What lesson 1 already made him do, not done again as it was**: the Great Pyramid's height by a stick's shadow with the half
base added — the shadow starting under the apex is HIS tool here, and the stick's triangle SLID onto the shadow's tip (lesson
1's gesture) is said by mission 1's model copy; Ibn al-Haytham's box; the Nile's width by a butterfly with two perpendiculars.
Mission 1's twist is VERTICAL (the shadow climbs a wall); mission 2's vertex is on HIS side and its parallels are the banks,
with the unknown inside a side — an equation.

### 1.3 What is NEW for him in this lesson

No rule. Five gestures of mind no lesson of the unit asked:

1. **The figure is not given**: he reads a situation in words and CHOOSES the triangle that models it, on its own figure.
2. **The configuration hides inside a solid**: he chooses the axial section, then an equality of it — two routes are right.
3. **The unknown is part of a side**: 6 / (6 + x) — an EQUATION to write and solve.
4. **Which tool, and what first?**: for each question of one object he picks the theorem and what to compute first.
5. **Is it real?**: he judges a result — his own and a classmate's — against a fact of the situation (a balcony the minaret
   must top, a slanted pipe never shorter than the canal is wide, a cake never bigger than its cover, a height never above
   the leg that holds it), never against the answer.

### 1.4 Why these missions — four of our own (main session's decision) + one sheet of the bank

| # | Mission | Nature of the situation | P | The CHOICE | The JUDGEMENT |
|---|---|---|---|---|---|
| 1 | « ظلّ المئذنة » | a height by shadows whose END is not on the ground (it climbs a wall) | P1, P3 | which stick reading (the same hour); in which triangle the height is computed | a classmate's 16,9 m is lower than the muezzin's balcony (116 × 0,2 = 23,2 m) |
| 2 | « أنبوب فوق القناة » | a crossing from a stake on HIS side: the parallels are the banks; the unknown is a piece of a side → an equation | P1, P2*, P3 | the order of the work; why the two lines are parallel; which equation | a classmate's width of 11,2 m against a slanted pipe of 8 m; 2,25 pieces of 4 m to buy |
| 3 | « الكعكة تحت الغطاء » | a cylinder in a cone → its axial section → an equation in h → a volume | P2, P3 | the axial section among three drawings; two right equalities of four | a classmate's cake larger than its cover (8550π > 15200/3 π) |
| 4 | « طاولة الكيّ » | one object, four questions, four tools | P1, P3 | THE TOOL and what to compute first, question by question; HIS two yes/no conclusions | a height above the whole leg; the moved hole that tilts the board |
| 5 | a sheet of the bank's level 5 | a BEM situation, in exam form, alone | P1–P3 | — | — (the sitting's) |

\* P2's « صياغة معادلة » is met first in mission 2; mission 3 is P2 whole.

**The bank sheets each mission prepares**: mission 1 → l1-007, l2-001, l2-005, l2-008; mission 2 → l2-004, l3-002, l4-003 (a
width with the unknown in a side — v2 changed the structure, the letters and the judgement so it is not l4-003 again);
mission 3 → l1-006, l1-008, l2-002/3/7, l3-001…l4-008; mission 4 → l1-010, l2-009, l4-007, l5-010, l5-002.

Played in the head with only earlier years' tools (`review.md` §A.7): none is won. Each distractor is the error the unit
fights (the piece, the ratio upside down, the wrong hour, the parallel assumed, the whole side taken for the piece).

---

## 2. The stage

### 2.1 What a mission is — and what the runner really does

A mission is ONE file of the lesson: `{ id, title, session, intro, minutes, scene, paper[], data[], goals[], plan?, steps[],
model[], marker[] }`. A paper run with `mark` is a datum he taps, with `goal` a question, never both. Step kinds: `data`,
`goal`, `tries`, `connect`, `plan`, `review`, `work`. Every wrong answer gets a FACT (D15). The mission ends on its model copy
and the marker's list; it is kept half-way, never evidence.

| Point | What the runner does today | This design |
|---|---|---|
| `late` data | reach « المعطيات » ONLY through a `tries` step (`r.owe`); a late run is not tappable; the header says « كلّ عدد » when one datum is late, « كلّ عدد وكلّ شرط » when none is | missions 1, 2, 4: no late datum; mission 3: one late datum through a real `tries` step, numbers only at step 1 |
| plain text | ask, sheet, fact, holds, why, fix, paper runs, data, goals, plan items, marker, model lines, choice texts are plain text | delta B10: MathText in all of them |
| `plan` | items `sit.plan`, order `step.order`, `item.needs`; prints `sit.goals[0].text`; fixed question | mission 2's plan: three things question (ا) = `goals[0]` looks for |
| choices | ONE row per `work` step, after its boxes; checked together with them; a review's `fix` is a tick | one row per step everywhere; every `fix` a sentence to write |
| review, resume | the world acts by `step.scene → world.run`; resume rebuilds from the next gesture | inside B3: `suspect` draws `step.figure`; the snapshot keeps the last figure |

Also used: `shape` may be a function of `ctx`; `check(v, ctx, choice)` gets the choice id; `vals[step.id]` keeps the boxes, not
the choice; `Box` cuts at 6 characters; a paper over 420 characters gets `ms-root--long` (28,5rem · 1fr · 16,5rem): the middle
column is ≈ 600 px at 1366×768, and all four cards are long.

### 2.2 Option A — the docks of « الأهرامات » (not taken)

| # | Delta | Size | Where / risk |
|---|---|---|---|
| A1 | a « mission dock » step kind (the five stages are lesson 1's data) | ~120 | `nilePyramids/Game.js`, edited by lessons 2 and 3 now |
| A2 | `NilePyramids.jsx` mounts `MissionRunner` | ~60 | world screen |
| A3 | the home moved from `missionIsle` into the kit | ~200 moved + 80 | kit + two worlds |
| A4 | the save of missions | ~60 | `Game.js` |
| A5 | a 3D scene per mission | 0, or 4 × 300–600 | 3D = the main session |
| A6 | France copies the folder | per change | two platforms |
| A7 | all of B's runner deltas anyway | as B | — |

### 2.3 Option B — `mission-isle`, as `wadiya-idmajiya-aadad` — the deltas

| # | Delta | Size (source + tests) | Files |
|---|---|---|---|
| B1 | **a decimal box** `{ box, dec: true }`: digits and ONE comma, up to 7 characters; the value reaches `check` as an exact string (`kit/exact.js › tryRead`); a plain box still gives a Number | 40 + 40 | `missions/parts.jsx`, `MissionRunner.jsx` |
| B2 | **a fraction in a shape** `{ frac: { n, d } }`, boxes or printed text, a real bar; its boxes read by `forgeBlocks › boxesOf` (D43) | 40 + 30 | same |
| B3 | **the figure panel**: `sit.figure`, `step.figure(ctx)`, the `figure` a `check`, a `try` or `suspect` returns; `GeoFigure` at the top of `ms-stage`, ≤ 360 × 240, shrinks first (never under 180 px); « الشكل تخطيطيّ » for `schematic`; kept in the snapshot; `data-ms-figure`, `data-ms-built`. **The three paths `submit`, `attempt`, `suspect` call `world.run` only when a `scene` exists** (today `attempt` always calls it and `missionRun` reads `spec.ring`: a figure-only try would throw — gate 2, note 12) | 120 + 40 css + 60 render test | `MissionRunner.jsx`, `mission.css` |
| B4 | **choices with mathematics or a drawing**: `{ id, text?, tex?, figure? }`; a figure panel 180 × 120 (mission 3 step 4 only) | 30 | `MissionRunner.jsx` |
| B5 | `scene: { kind: 'figure' }`: no crates, no plot, `missionRun` never called | 12 | `missionIsle/Game.js` |
| B6 | the home's grid takes the number of cards (five of 14,5rem) | 6 | `missionIsle.css`, `MissionIsle.jsx` |
| B7 | the finale's sentence « حللتَ وضعية إدماجية: {session} » when `sit.bem === false` | 3 | `MissionRunner.jsx` |
| B8 | `GeoFigure` draws ellipses (`{ center, rx, ry, dashed?, back? }`) | 20 + 20 | `components/GeoFigure.jsx`, `geoFigure.js` |
| B9 | the walks: `e2e/mission.mjs` takes a lesson and a mission id; one player per mission | lib 60 + 4 × 80 | `e2e/` |
| B10 | **MathText in the runner's sentences** | 30 + 30 | `MissionRunner.jsx` |
| B11 | **the Nile backdrop** `lesson.backdrop: 'nile'`: a static scene from `scenery.js`'s exports (`makePhysicalSky`, `makeGround`, `makePalm`, `makeStepPyramid`) and a river ribbon. **Re-sized (gate 2, note 13)**: « no depot » touches the 18 uses of `this.depot` in `missionIsle/Game.js` (the robot's place, the camera, `clearSim`, `clearPlot`, the stock labels): the depot becomes an optional member behind one guard (`this.depot?.`), the robot and camera take the backdrop's spot | **140** | `missionIsle/Game.js` (3D: the main session) |

**Total: ≈ 470 lines of source (140 of them 3D), ≈ 220 of tests, ≈ 380 of walks.** All of B1–B4, B6–B8, B10, B11 is
« changed kit »: unit 1's two missions and its home are walked again after them.

### 2.4 Decision — **B, with the Nile backdrop**

A's docks are lesson 1's grounds; A edits a world three lessons edit at once and France shares; B's deltas serve every later
geometry integration lesson. The Nile behind the isle keeps « the unit's own world »; the figure panel carries « the world
shows ».

---

## 3. The missions, as data

Conventions:
- Mathematics in a sentence is `$…$`, read by MathText (B10). Units: `m`, `cm`, `cm³`.
- **Every number is computed in §4 and re-computed by the mission's test** (A7); each box that can be wrong has its FACT;
  the test plays each distractor.
- **No fact writes a value the same or a later step asks; no sheet tells a hidden step; no ask names what he must choose;
  no right option is recognisable by its form** (clause, length, an extra condition) — each mission's test asserts the
  first rule on every fact and sheet.
- « ✍️ » is the `sheet`; `[dec]` a decimal box, `[ ]` a whole box; « World » the figure built from what he typed.
- The world WITHDRAWS from mission to mission: mission 1 gives the shape of every line; mission 2 the equation's frame;
  mission 3 asks the equation to be chosen; mission 4 the tool and what first, result boxes only; mission 5 the bare sheet.
- `bem: false` on each (B7). Stars, coins, clock, « اضغط هنا », pen, half-way save: the runner's.

### 3.1 Mission 1 — « ظلّ المئذنة » (P1, P3) — 20 minutes

`id: 'minaret-shadow'`, `title: 'المهمّة 1'`, `session: 'ظلّ المئذنة'`, `scene: { kind: 'figure' }`,
`intro: 'وضعية إدماجية من الحيّ. حلّها كما في الامتحان: بورقة وقلم. الشكل يرسم ما تكتبه.'`

**The card** — marked runs in [brackets], questions in ⟨angle brackets⟩:

> في يوم مشمس من شهر جوان، أرادت أمينة تقدير ارتفاع مئذنة مسجد الحيّ $[KS]$، وهي [شاقولية]: $K$ قدمها، والقمّة $S$ فوق
> $K$ مباشرة. غرست في ساحة [مستوية] عصا شاقولية طولها [$1{,}6\,\mathrm{m}$]، وقاست ظلّها مرّتين: [$1{,}2\,\mathrm{m}$]
> عند الساعة العاشرة صباحًا، و [$2\,\mathrm{m}$] عند الساعة الخامسة مساءً.
> [عند الساعة العاشرة]، يمتدّ ظلّ المئذنة على أرض الشارع المستوية [$16{,}5\,\mathrm{m}$] من $K$ حتّى جدار المدرسة المقابل،
> ثمّ يصعد على الجدار [الشاقولي] إلى ارتفاع [$2{,}5\,\mathrm{m}$].
> سلّم المئذنة [116] درجة، ارتفاع كلّ درجة [$0{,}2\,\mathrm{m}$]، ويصل إلى شرفة المؤذّن تحت القمّة.
> ⟨(ا) احسب ارتفاع المئذنة $KS$.⟩ ⟨(ب) هل نتيجتك ملائمة؟ علّل باستعمال سلّم المئذنة.⟩

The hours are Algeria's: solar noon in Algiers is near 12:48 by the clock in June; 10:00 is 2 h 48 before it (tan = 4/3, 53°),
17:00 is 4 h 12 after it (tan = 0,8, 39°): the 17:00 shadow is the longer one. **v3: the street is 18 m** (was 19,5: « 19,5 ;
26 » is an attack of lesson 2's design, and « 21 ; 28 » at 3/4 a buoy of lesson 3's — §4.3).

`data` (ten, none late): `stick` · `ten` « ظلّ العصا $1{,}2\,\mathrm{m}$ عند الساعة العاشرة » · `five` « ظلّ العصا
$2\,\mathrm{m}$ عند الساعة الخامسة » · `hour` · `ground` « ظلّ المئذنة على الأرض $18\,\mathrm{m}$ » · `wall` · `steps` · `step`
· `vertical` (two runs) · `flat`. `goals`: `height` (ا), `fit` (ب).

**The figure** (TO SCALE, metres, side view, ≤ 360 × 240, ≈ 8,8 px a metre): K(0, 0), S(0, 24,5) carrying « ? » until step 7,
the wall's foot W(16,5, 0), the wall drawn to V(16,5, 4) (drawing, not a datum), E(16,5, 2,5). L(0, 2,5) appears at step 4 as a
point only — **its height is not printed beside it** (gate 2, note 19): 2,5 is his to write at step 5. L stands 22 px above K
and E 22 px above W. The stick in an inset of its own scale; the 17:00 ray drawn dashed only at step 3.

| # | stage | kind | Asked | Shape | Right | Each wrong value → the FACT (World) |
|---|---|---|---|---|---|---|
| 1 | 1 | data | (the runner's: « كلّ عدد وكلّ شرط ») | taps | 10 | — |
| 2 | 2 | goal | the two questions | taps | (ا), (ب) | — |
| 3 | 3 | work + choices | « أيّ ظلّ للعصا تستعمل مع ظلّ المئذنة؟ » ✍️ « اكتب الظلّ الذي اخترته ولماذا » | choice of three sentences of one form | « $1{,}2\,\mathrm{m}$: قيس في ساعة ظلّ المئذنة » | « $2\,\mathrm{m}$: الظلّ الأطول يُقاس بدقّة أكبر » → World: the 17:00 ray through S — « عند الساعة الخامسة تأتي الأشعّة بميل آخر: شعاعها من $S$ لا يمرّ بـ $E$. » · « أيّهما: نسبة العصا إلى ظلّها لا تتغيّر » → World: both stick triangles — « الظلّ يتغيّر مع الساعة. » |
| 4 | 4 | work + choices (MathText, ONE figure) | « في أيّ مثلّث تحسب ارتفاع المئذنة؟ » | **three bare names** (gate 2, note 5) | « المثلّث $SLE$ » | « المثلّث $SKW$ » → World: SKW tinted — « في هذا المثلّث ينتهي الظلّ عند قدم الجدار، وظلّ المئذنة يصعد على الجدار. » · « المثلّث $SKE$ » → World: SKE tinted — « الضلع $[KE]$ مائل: ليس ظلًّا على أرض أفقية مثل ظلّ العصا. » Right: SLE tinted, (LE) ∥ (KW) marked |
| 5 | 4 | work | ✍️ « $KLEW$ مستطيل: اكتب $KL$ و $LE$ » | `KL = [dec]` · `LE = [dec]` | 2,5 · 16,5 | KL wrong → « $KL$ على المئذنة، مقابل ما صعده الظلّ على الجدار. » · LE wrong → « $LE$ يقابل $[KW]$ في المستطيل. » |
| 6 | 5 | work | ✍️ « اكتب المساواة في المثلّثين، ثمّ احسب $LS$ » | `\dfrac{LS}{[dec]} = \dfrac{[dec]}{[dec]}` · `LS = [dec]` | 16,5 · 1,6 / 1,2 · 22 | first box 19 → « $19$ ليس طولًا أفقيًّا: جزء منه على الجدار. » · 1,2 over 1,6 → « في المثلّثين، الارتفاع فوق الظلّ في الطرفين. » (gate 2, note 4) · 2 for 1,2 → « ظلّ $2\,\mathrm{m}$ من الساعة الخامسة. » · the ratio right, LS wrong → « راجع الجداء المتصالب على ورقتك. » World each time: S at 2,5 + LS, its 10:00 ray — where it meets the wall or the street |
| 7 | 5 | work | ✍️ « $KS = KL + LS$ » | `KS = [dec] + [dec] = [dec]` | 2,5 + 22 = 24,5 | 22 (the wall forgotten) → World: S at 22, the ray reaches the wall's FOOT — « بهذا الارتفاع ينتهي الظلّ عند قدم الجدار، لا على ارتفاع منه. » · a wrong sum → « اجمع من جديد: $KL + LS$ . » (gate 2, note 4) |
| 8 | 6 | work + choices | ✍️ « احسب ارتفاع الشرفة، وقارنه بارتفاع المئذنة » | `116 \times 0{,}2 = [dec]` then choice | 23,2 · « ملائمة: المئذنة أعلى من الشرفة » | a wrong product → « فاصلة واحدة: $0{,}2$ عُشران. » · « غير ملائمة » → « القمّة فوق الشرفة: قارن العددين. » · « لا يمكن الحكم » → « السلّم يعطي ارتفاعًا تحت القمّة: قارن به. » |
| 9 | 7 | review | « ورقة زميل: اقرأها كلّها، ثمّ اضغط على السطر الذي فيه الخطأ » — ① `\dfrac{LS}{16{,}5} = \dfrac{1{,}6}{2}` ② `LS = 13{,}2` ③ `KS = 2{,}5 + 13{,}2 = 15{,}7\ \mathrm{m}` | tap | ① | ③ → `holds` « الجمع صحيح — لكنّ $15{,}7\,\mathrm{m}$ أخفض من الشرفة: الخطأ قبله. » · ② → `holds` « الحساب صحيح. » · ① `why` « ظلّ العصا $2\,\mathrm{m}$ من الساعة الخامسة، وظلّ المئذنة من العاشرة: الشعاعان ليسا متوازيين. » World (`step.figure`): the two rays. `fix` « اكتب على ورقة زميلك السطر الصحيح » |
| 10 | 8 | work | ✍️ « حرّر جوابك: جملة لكلّ سؤال » | `[dec]` … `[dec]` in « ارتفاع المئذنة □ m، وهو أعلى من الشرفة □ m: النتيجة ملائمة. » | 24,5 · 23,2 | a number not his → « أكمل بأعداد ورقتك. » |

`model`: « أنقل مثلّث العصا حتّى ينتهي ظلّها في $E$: الشعاعان من الساعة نفسها متوازيان، والعصا المنقولة توازي $[KS]$ » ·
`KLEW` a rectangle · `\dfrac{LS}{LE} = \dfrac{1{,}6}{1{,}2}` · `LS = 24` · `KS = 26{,}5\ \mathrm{m}` · `23{,}2 < 26{,}5`: ملائمة.
`marker`: « كتبتُ لماذا أستعمل ظلّ الساعة العاشرة » · « رسمتُ المثلّث فوق ظلّ الجدار » · « كتبتُ المساواة قبل الحساب » ·
« جمعتُ ارتفاع الجدار » · « قارنتُ بالشرفة وكتبتُ جملة الملاءمة ».
Keys: 🔑, 📐, the rectangle. P1, P3.

### 3.2 Mission 2 — « أنبوب فوق القناة » (P1, P2's equation, P3) — 25 minutes

`id: 'canal-pipe'`, `session: 'أنبوب فوق القناة'`, `scene: { kind: 'figure' }`,
`intro: 'وضعية بثلاثة أسئلة. رتّب خطواتك قبل أيّ حساب.'`

**The card** (« الضفّة القريبة / البعيدة » all through — gate 2, note 19):

> في مزرعة، يريد فلّاح مدّ أنبوب ماء فوق قناة سقي مستقيمة [ضفّتاها متوازيتان]، من النقطة $E$ على حافّة الضفّة القريبة منه
> إلى فتحة الحوض $M$ على حافّة الضفّة البعيدة. على حافّة الضفّة البعيدة أيضًا عمود كهرباء $N$، والمسافة بينهما في مخطّط
> المزرعة [$MN = 12{,}6\,\mathrm{m}$].
> غرس الفلّاح وتدًا $S$ بعيدًا عن القناة بحيث [النقط $S$ و $E$ و $M$ على استقامة واحدة]، ووتدًا $F$ على حافّة الضفّة القريبة
> بحيث [النقط $S$ و $F$ و $N$ على استقامة واحدة]، ثمّ قاس [$SE = 6\,\mathrm{m}$] و [$EF = 5{,}4\,\mathrm{m}$]. المستقيم المارّ بـ
> $S$ [العمودي على الضفّتين] يقطع حافّة الضفّة القريبة في $H$ وحافّة الضفّة البعيدة في $K$، و [$SH = 4{,}8\,\mathrm{m}$].
> يدخل الأنبوب [$0{,}5\,\mathrm{m}$ في كلّ ضفّة]، ويُباع [قطعًا طول كلّ منها $4\,\mathrm{m}$].
> ⟨(ا) احسب طول الأنبوب فوق الماء $EM$.⟩ ⟨(ب) احسب عرض القناة $HK$.⟩ ⟨(ج) كم قطعة يشتري الفلّاح؟⟩

**v3 (gate 2, notes 6–7)**: SH = 4,8 (so the answer HK = 6,4 is no number of the card; with SH = 4,5 it was 6 = SE); pieces of
4 m (9 ÷ 4 = 2,25: he buys 3 — a judgement; with 3 m it divided exactly).

`data` (ten, none late): `banks`, `MN`, `SEM`, `SFN`, `SE`, `EF`, `perp`, `SH`, `into`, `piece`. `goals`: `pipe` (ا), `width`
(ب), `buy` (ج). `plan` (for (ا) = `goals[0]`): `par` « توازي $(EF)$ و $(MN)$ » · `eq` « المساواة التي تحمل $EM$ » · `x` « الطول
$EM$ » — `needs`: `eq` first → « المساواة تحتاج مستقيمين متوازيين أوّلًا. » · `x` first → « لا مساواة بعد. »

**The figure** (TO SCALE, metres, top view, ≤ 360 × 240, ≈ 15 px a metre): the near edge y = 0, the far edge y = 6,4; S(0, −4,8),
H(0, 0), K(0, 6,4); E(3,6, 0), F(9, 0), M(8,4, 6,4), N(21, 6,4) (cos = 0,8: exact points now); right angles at H and K; EM and HK
carry « ? ».

| # | stage | kind | Asked | Shape | Right | Each wrong value → FACT (World) |
|---|---|---|---|---|---|---|
| 1 | 1 | data | (« كلّ عدد وكلّ شرط ») | taps | 10 | — |
| 2 | 2 | goal | (ا), (ب), (ج) | taps | — | — |
| 3 | 3 | plan | (the runner's question, under (ا)) | order | par, eq, x | the `needs` |
| 4 | 4 | work + choices | ✍️ « اكتب لماذا $(EF)$ و $(MN)$ متوازيان » | three sentences of one form | « لأنّ $E$ و $F$ على حافّة ضفّة، و $M$ و $N$ على حافّة الأخرى، والضفّتان متوازيتان » | « لأنّ النقط $S$ و $E$ و $M$ على استقامة واحدة » → « الاستقامة تعطي رأس الوضعية $S$، لا التوازي. » · « لأنّ الشكل يُظهر ذلك » → « الشكل لا يُثبت: ما الذي في النصّ يقول ذلك؟ » |
| 5 | 5 | work + choices (MathText; the WORLD lays each) | « ضع $x = EM$ . أيّ مساواة تعطيك $x$ ؟ » | three equalities | `\dfrac{6}{6 + x} = \dfrac{5{,}4}{12{,}6}` | `\dfrac{6}{x} = \dfrac{5{,}4}{12{,}6}` → World: a pipe of what it gives, laid from E, passing M — « بهذه المساواة يتجاوز الأنبوب فتحة الحوض. » · `\dfrac{6}{6 + x} = \dfrac{12{,}6}{5{,}4}` → « هذه المساواة تعطي $x$ سالبًا: لا طول سالب. » |
| 6 | 5 | work | ✍️ « الجداء المتصالب، ثمّ وزّع » | `5{,}4\,(6 + x) = 6 \times 12{,}6` printed, then `[dec] + 5{,}4\,x = [dec]` | 32,4 · 75,6 | 6 in the first box → « $5{,}4 \times (6 + x)$ : الجداء يوزَّع على الحدّين. » · 11,4 → « $5{,}4$ و $6$ يُضربان. » · second wrong → « $6 \times 12{,}6$ . » |
| 7 | 6 | work | ✍️ « احسب $x$ » | `x = [dec]` | 8 | any x ≠ 8 → World: a pipe of x laid from E — « بهذا الطول يقف الأنبوب قبل فتحة الحوض » / « … يتجاوز فتحة الحوض » (the world's sentence alone: gate 2, notes 4, 18). Right: it reaches M |
| 8 | 6 | work | ✍️ « تحقّق: احسب $SM$ ، ثمّ $5{,}4 \times SM$ ، وقارن بسطرك » | `SM = [dec]` · `5{,}4 \times SM = [dec]` (gate 2, note 9: 75,6 not asked again) | 14 · 75,6 | SM = 8 → « $SM$ من $S$ إلى $M$ . » · a wrong product → « الجداء المتصالب في سطرك يعطيه. » |
| 9 | 7 | review — **before his own width** (gate 2, note 8) | « زميلك أجاب عن (ب). اقرأ ورقته، ثمّ اضغط على السطر الذي فيه الخطأ » — ① `\dfrac{SH}{SK} = \dfrac{EF}{MN}` ② `SK = 11{,}2` ③ `HK = 11{,}2\ \mathrm{m}` ④ « عرض القناة $11{,}2\,\mathrm{m}$ والأنبوب فوق الماء $8\,\mathrm{m}$ » | tap | ③ | ④ → `holds` « أنبوب مائل فوق القناة لا يكون أقصر من عرضها: الخطأ قبله. » · ① ② → `holds` « الحساب صحيح. » · ③ `why` « $SK$ من الوتد؛ العرض جزء منه. » World: the width drawn from H, beyond the far bank |
| 10 | 8 | work | ✍️ « احسب عرض القناة » (gate 2, note 17) | `HK = [dec]` | 6,4 | 11,2 → « هذا $SK$ ، من الوتد. » · other → World: the width drawn from H: short of / beyond the far edge |
| 11 | 9 | work + choices | ✍️ « طول الأنبوب كلّه، ثمّ عدد القطع » | `[dec] + 0{,}5 + 0{,}5 = [dec]` then choice | 8, 9 · « 3 قطع » | « قطعتان » → « $2 \times 4 = 8 < 9$ : ينقص متر. » · « $2{,}25$ قطعة » → « لا تُباع ربع قطعة. » · first box 14 → « $EM$ من (ا). » |
| 12 | 10 | work | « حرّر جوابك » | sentence boxes | « طول الأنبوب فوق الماء $8\,\mathrm{m}$ ، وعرض القناة $6{,}4\,\mathrm{m}$ ، ويشتري الفلّاح 3 قطع. » | — |

`model`: the banks parallel ⇒ (EF) ∥ (MN); `\dfrac{SE}{SM} = \dfrac{EF}{MN}` · `\dfrac{6}{6+x} = \dfrac{5{,}4}{12{,}6}` · `32{,}4 +
5{,}4x = 75{,}6` · `x = 8` · `\dfrac{SH}{SK} = \dfrac{3}{7}` · `SK = 11{,}2`, `HK = 6{,}4` · `9 \div 4 = 2{,}25`: 3 قطع.
`marker`: « كتبتُ لماذا المستقيمان متوازيان » · « سمّيتُ المجهول وكتبتُ $SM = 6 + x$ » · « وزّعتُ الجداء » · « تحقّقتُ من الحلّ » ·
« قارنتُ الأنبوب بعرض القناة » · « عددتُ القطع بالأنبوب كلّه ».
Keys: 🔑 (banks as the parallel), 📐, the equation, k = 3/7 twice. P1, P2, P3.

### 3.3 Mission 3 — « الكعكة تحت الغطاء » (P2, P3) — 25 minutes

`id: 'cake-cover'`, `session: 'الكعكة تحت الغطاء'`, `scene: { kind: 'figure' }`,
`intro: 'مجسّمان، أحدهما داخل الآخر. ابحث عن المستوي الذي يُظهر وضعية طالس.'`

**The card** (no « تلمس »; the mould by its DIAMETER):

> في واجهة محلّ حلويات، تُعرض كعكة تحت غطاء شفّاف على شكل مخروط دوران، ارتفاعه [$38\,\mathrm{cm}$] ونصف قطر قاعدته
> [$20\,\mathrm{cm}$]. الكعكة أسطوانة دوران، قاعدتها على قاعدة الغطاء، تُخبز في قالب قطره [$30\,\mathrm{cm}$].
> ⟨(ا) ما أكبر ارتفاع $h$ يمكن أن تكون عليه الكعكة تحت الغطاء؟⟩ ⟨(ب) احسب حجم الكعكة، ثمّ أعط قيمته المقرّبة إلى
> $1\,\mathrm{cm}^3$.⟩ ⟨(ج) قارن حجم الكعكة بحجم الغطاء: هل نتيجتك ملائمة؟⟩

**v3 — the cover is 38 cm high.** v2's 26 (with SI = 19,5) was mission 1's pair (gate 2, note 3). The gate proposed 34
(h = 8,5): **34 with 8,5 is the last step of lesson 3's design** (« 51, 6, 34, 8,5 ») — so 38: h = 9,5, SI = 28,5, both
CLEAR (§4.3).

`data`: `H`, `R`, `D` (numbers only) · `touch` (**late**) « أكبر كعكة تلمس دائرتها العليا الغطاء ».

**The figures** (cm, TO SCALE): the solid in perspective (B8) — base ellipse (0, 0), rx 20, ry 5, back half dashed; the cake
rx 15, ry 3,75, top at the step's height; apex S(0, 38). The AXIAL SECTION (from step 4): S(0, 38), O(0, 0), A(20, 0), A′(−20, 0);
the cake N(15, 0), M(15, h), N′, M′; I(0, h); right angles at O, I, N. 40 × 38 cm in 360 × 240: 6,3 px a centimetre.

| # | stage | kind | Asked | Shape | Right | Each wrong value → FACT (World) |
|---|---|---|---|---|---|---|
| 1 | 1 | data | the three numbers (« كلّ عدد ») | taps | 3 | — |
| 2 | 2 | goal | (ا), (ب), (ج) | taps | — | — |
| 3 | 3 | work | ✍️ « اكتب نصف قطر الكعكة » | `r = [ ]` | 15 | 30 → « $30$ قطر القالب، ونصف القطر نصفه. » |
| 4 | 4 | work + choices (B4, three panels 180 × 120) | « قُصّ الغطاء والكعكة بمستوٍ يمرّ بالمحور: ماذا ترى؟ » | figure choice | an isosceles triangle with a rectangle standing on its base | two circles → « هذا منظر من الأعلى: لا يُظهر الارتفاعين. » · a rectangle with a separate small triangle on it → « الغطاء قطعة واحدة: مثلّث كامل، والكعكة داخله. » |
| 5 | 5 | tries (integers) | « جرّب ارتفاعًا للكعكة: الشكل يضعها تحت الغطاء » — label « ارتفاع الكعكة: », button « ضع الكعكة », `max: 38`, `go` « أبحث عن الأكبر » | his h | any | h ≤ 9 → ok: World: a GAP — « الكعكة تحت الغطاء، وبين حافّتها العليا والغطاء فراغ. » line « $h = 9$ : فراغ » · h ≥ 10 → not ok: World: the edge pierces — « الكعكة تخترق الغطاء. » line « $h = 10$ : تخترق ». **`owe: 'touch'` only on the try that completes « one gap AND one pierce »** (`ctx.vals.tries` holds one of each — gate 2, note 2); `ready`: `touch` added. 9,5 is not a whole number: no try lands on it |
| 6 | 6 | work + choices (MathText) | « أيّ مساواة تعطيك أكبر ارتفاع $h$ ؟ » | **four bare equalities** (gate 2, note 5) | **two right**: `\dfrac{SI}{SO} = \dfrac{IM}{OA}` and `\dfrac{AN}{AO} = \dfrac{NM}{OS}` | `\dfrac{h}{SO} = \dfrac{IM}{OA}` → World: the cake drawn piercing — « $h$ هو $IO$ ، لا $SI$ . بهذه المساواة تخترق الكعكة الغطاء. » · `\dfrac{SI}{IO} = \dfrac{IM}{OA}` → « $IO$ قطعة، والضلع من الرأس هو $SO$ . » **A right choice**: its triangle tinted and its parallel marked; the cake drawn at its touching height, **no number on I, M or h** (gate 2, note 14) |
| 7 | 7 | work | ✍️ « حلّ المساواة التي اخترتها » (SI = 38 − h, or AN = 20 − 15, is his to write) | `h = [dec]` | 9,5 | 28,5 → World: pierces — « هذا $SI$ ، جزء المحور فوق الكعكة. » · a negative value → « لا ارتفاع سالب. » · other → World: gap / pierces. Right: the cake touches |
| 8 | 8 | work | ✍️ « اكتب حجم الكعكة بدلالة $\pi$ » (gate 2, note 16: no formula printed) | `V = \pi \times [ ]^2 \times [dec] = [dec]\,\pi` | 15 · 9,5 · 2137,5 | 142,5 → « $15^2 = 225$ . » · 8550 → « $30$ قطر القالب: نصف قطر الكعكة $15$ . » · 712,5 → « الكعكة أسطوانة: لا ثلث في حجمها. » |
| 9 | 8 | work | « القيمة المقرّبة إلى $1\,\mathrm{cm}^3$ » | `V \approx [ ]\ \mathrm{cm}^3` | 6715 | 6712 (π = 3,14) → « بـ $3{,}14$ تبتعد عن $\pi$ : استعمل $\pi$ في الحاسبة. » (6715,15 rounds and truncates alike: no truncation distractor) |
| 10 | 9 | work | ✍️ « اكتب حجم الغطاء بدلالة $\pi$ » | `V' = \dfrac{[ ]}{[ ]}\,\pi` (B2; any equal fraction) | 15200/3 | 15200/1 → « الغطاء مخروط. » |
| 11 | 10 | review | « زميلك وجد $V \approx 26861\,\mathrm{cm}^3$ ، والغطاء $\approx 15917\,\mathrm{cm}^3$ . ابحث عن السطر الخطأ » — ① `\dfrac{38-h}{38} = \dfrac{15}{20}` ② `h = 9{,}5` ③ `V = \pi \times 30^2 \times 9{,}5` ④ `V = 8550\pi \approx 26861\ \mathrm{cm}^3` | tap | ③ | ④ → `holds` « الحساب صحيح — لكنّ الكعكة لا تكون أكبر من غطائها: الخطأ قبله. » · ① ② → `holds` « صحيح. » · ③ `why` « $30$ قطر القالب. » `fix` (a tick) |
| 12 | 11 | work | « حرّر جوابك » | « أكبر ارتفاع □ cm، وحجم الكعكة □π ≈ □ cm³، أصغر من حجم الغطاء: النتيجة ملائمة. » | 9,5 · 2137,5 · 6715 | — |

The small cone over the cake is the cover × 3/4 (SI = 38 × 3/4 = 28,5): in the model copy (🔍), never asked.
`model`: the axial section · the tallest cake touches · both routes `\dfrac{38-h}{38} = \dfrac{15}{20}` and `\dfrac{5}{20} =
\dfrac{h}{38}` · `h = 9{,}5` · `V = 2137{,}5\pi \approx 6715\ \mathrm{cm}^3` · `V' = \dfrac{15200}{3}\pi` · `2137{,}5 < 5066{,}6\ldots`.
`marker`: « رسمتُ المقطع المحوري » · « كتبتُ لماذا أكبر كعكة تلمس الغطاء » · « كتبتُ المساواة وحللتُها » · « استعملتُ نصف القطر
لا القطر » · « كتبتُ الحجم بدلالة $\pi$ ثمّ قيمته المقرّبة » · « قارنتُ بحجم الغطاء ».
No `connect` step. Keys: 🔑 in the section (two routes), 🔍, the volumes, the equation. P2, P3.

### 3.4 Mission 4 — « طاولة الكيّ » (P1, P3) — 30 minutes

`id: 'ironing-board'`, `session: 'طاولة الكيّ'`, `scene: { kind: 'figure' }`,
`intro: 'شيء واحد وأربعة أسئلة. لكلّ سؤال أداته: اخترها قبل أن تحسب.'`

**The card**:

> تكوي ريم الثياب على طاولة كيّ. في الشكل (منظر جانبيّ)، [ساقا الطاولة $[AD]$ و $[BC]$ متقاطعتان في $O$]، حيث $A$ و $B$
> تحت لوح الطاولة، و $C$ و $D$ على [الأرض المستوية]. [$OA = OB = 50\,\mathrm{cm}$] و [$OC = OD = 70\,\mathrm{cm}$].
> $I$ [قدم العمود النازل من $O$ على الأرض]، و [$ID = 25\,\mathrm{cm}$]، والمستقيم $(OI)$ يقطع $(AB)$ في $J$.
> يناسب ريم لوحٌ ارتفاعه عن الأرض بين [$94\,\mathrm{cm}$] و [$98\,\mathrm{cm}$].
> ⟨(ا) هل اللوح $(AB)$ أفقيّ، أي موازٍ للأرض $(CD)$؟ علّل.⟩ ⟨(ب) احسب المسافة $AB$.⟩ ⟨(ج) احسب ارتفاع اللوح عن الأرض،
> وهل تناسب الطاولة ريم؟⟩ غيّرت ريم ثقب الساق $[BC]$ فصار [$OB = 52\,\mathrm{cm}$] و [$OC = 68\,\mathrm{cm}$]. ⟨(د) هل يبقى
> اللوح أفقيًّا؟⟩

`data` (nine, none late): `X`, `floor`, `OA`, `OC`, `perp`, `ID`, `range`, `OB2` « بعد تغيير الثقب: $OB = 52\,\mathrm{cm}$ »,
`OC2` « بعد تغيير الثقب: $OC = 68\,\mathrm{cm}$ » (gate 2, note 15). `goals`: (ا), (ب), (ج), (د).

**The figure** (cm, TO SCALE, ≤ 360 × 240): the floor (−57, 0)–(57, 0); I(0, 0), O(0, 56), D(42, 0), C(−42, 0), A(−30, 96), B(30, 96),
J(0, 96); the board along y = 96 from −70 to 70 (drawing); the right angle at I; OI, OJ, AB unlabelled until found. After (د):
C₂(−38,57, 0), B₂(29,50 ; 98,82), the board from A to B₂, tilted.

**The tool** (one row of four choices, no box): « خاصية طالس » · « الخاصية العكسية لخاصية طالس » · « خاصية فيثاغورس » ·
« معامل التناسبية $k$ ».

| Question | Right | Wrong tool → FACT |
|---|---|---|
| (ا) | the converse | Thalès → « خاصية طالس تبدأ من مستقيمين متوازيين: هذا ما يسأل عنه (ا). » · Pythagoras → « فيثاغورس في مثلّث قائم يعطي طولًا، لا توازيًا. » · k → « $k$ يوجد بعد أن يثبت التوازي. » |
| (ب) | Thalès or k (both) | the converse → « التوازي ثبت في (ا): الآن طول. » · Pythagoras → « لا زاوية قائمة في المثلّث $OAB$ . » |
| (د) | the converse | Thalès → « هل ما زال المستقيمان متوازيين؟ هذا هو السؤال. » · Pythagoras, k → as for (ا) |

| # | stage | kind | Asked | Shape | Right | Each wrong value → FACT (World) |
|---|---|---|---|---|---|---|
| 1 | 1 | data | (« كلّ عدد وكلّ شرط ») | taps | 9 | — |
| 2 | 2 | goal | four questions | taps | — | — |
| 3 | 3 | work + choices | « (ا): بأيّ أداة؟ » | tool | the converse | table above |
| 4 | 3 | work + choices — **boxes then HIS conclusion** (gate 2, note 1) | ✍️ « احسب النسبتين، ثمّ استنتج » | `\dfrac{OA}{OD} = \dfrac{[ ]}{[ ]}` · `\dfrac{OB}{OC} = \dfrac{[ ]}{[ ]}` (B2) then the row « $(AB)$ يوازي $(CD)$ » · « لا يوازيه » · « لا يمكن الحكم » | 50/70 · 50/70 · « يوازي » | 50/120 → « $[AD]$ الساق كلّها؛ النسبة من $O$ . » · one ratio upside down → « اكتب النسبتين من $O$ ، بالترتيب نفسه. » · « لا يوازيه » → « النسبتان متساويتان. » · « لا يمكن الحكم » → « $O$ بين $A$ و $D$ وبين $B$ و $C$ : الترتيب نفسه. » Right: the board drawn level. (The order is given by the card — « متقاطعتان في $O$ »; v2's step « أين تقع O؟ » is gone: its right option was the longest — note 5) |
| 5 | 4 | work + choices | « (ب): بأيّ أداة؟ » | tool | Thalès, or k | table above |
| 6 | 4 | work | ✍️ « احسب $CD$ ثمّ $AB$ » | `CD = [ ]` · `AB = [dec]` (gate 2, note 10) | 84 · 60 | CD = 42 → « $ID = 42$ ؛ و $IC$ ؟ في المثلّث $OCD$ ، $OC = OD$ . » · AB 117,6 (the ratio upside down) → « $AB$ أقصر من $CD$ ، كما $OA$ أقصر من $OD$ . » · AB = 84 → World: the X redrawn with AB = CD |
| 7 | 5 | work + choices | « (ج): ما الذي تحسبه أوّلًا، وبأيّ أداة؟ » | three of one form | « $OI$ بخاصية فيثاغورس » | « $OJ$ بخاصية طالس » → « $OJ$ يقابل $OI$ في المثلّثين: ابدأ بـ $OI$ . » · « الارتفاع كلّه بخاصية طالس » → « لا مثلّث فيه الارتفاع كلّه ضلعًا: ابدأ بالمثلّث القائم. » |
| 8 | 5 | work | ✍️ « احسب $OI$ » | `OI = [dec]` (note 10) | 56 | 81,6 → « $81{,}6$ أطول من $OD$ : في مثلّث قائم الوتر أطول ضلع. » · 112 or 28 → « في المثلّث القائم تُطرح المربّعات، لا الأطوال. » |
| 9 | 5 | work | ✍️ « احسب $OJ$ ، ثمّ ارتفاع اللوح » | `OJ = [dec]` · `IJ = [dec]` | 40 · 96 | OJ = 56 → World: the board drawn at its height — « $OJ$ يقابل $OA$ ، لا $OD$ . » · OJ = 78,4 → World — « $\dfrac{OJ}{OI} = \dfrac{OA}{OD}$ ، لا مقلوبها. » · IJ wrong → « $J$ فوق $O$ ، و $O$ فوق $I$ . » (112 and 134,4 never written) |
| 10 | 6 | review | « ورقة زميل » — ① `OI^2 = 70^2 + 42^2` ② `OI \approx 81{,}6` ③ `OJ \approx 58{,}3` ④ `IJ \approx 139{,}9\ \mathrm{cm}` | tap | ① | ④ → `holds` « $81{,}6 + 58{,}3 = 139{,}9$ — لكنّ اللوح أعلى من الساق كلّها: مستحيل. » · ② → `holds` « $\sqrt{6664} \approx 81{,}6$ صحيح — وهو أطول من الوتر. » · ③ → `holds` « $81{,}6 \times \dfrac{5}{7} \approx 58{,}3$ . » · ① `why` « في المثلّث القائم في $I$ ، $OD$ هو الوتر. » |
| 11 | 7 | work + choices | « (د): بأيّ أداة؟ » | tool | the converse | table above |
| 12 | 7 | work + choices — **boxes then HIS conclusion** (note 1) | ✍️ « قارن $\dfrac{OA}{OD}$ و $\dfrac{OB}{OC}$ بالجداء المتصالب، ثمّ استنتج » | `52 \times 70 = [ ]` · `68 \times 50 = [ ]` then the row « يبقى أفقيًّا » · « لا يبقى أفقيًّا » · « لا يمكن الحكم » | 3640 · 3400 · « لا يبقى أفقيًّا » | a wrong product → its digits' fact · « يبقى أفقيًّا » → « $3640 \ne 3400$ . » · « لا يمكن الحكم » → « الجداءان مختلفان: النسبتان مختلفتان. » **After his choice, whatever it is**, the world draws the board from A to B₂, tilted |
| 13 | 8 | work + choices | « حرّر جوابك » | boxes `AB = [dec]`, `IJ = [dec]`, `[ ] \le IJ \le [ ]` then the row of the two verdicts: « (ا) أفقيّ، (د) ليس أفقيًّا » · « (ا) أفقيّ، (د) أفقيّ » · « (ا) ليس أفقيًّا، (د) ليس أفقيًّا » | 60 · 96 · 94, 98 · the first | each wrong verdict → the sentence of the step that decided it |

`model`: 5/7 and 5/7, O between: (AB) ∥ (CD) · CD = 84 (I the midpoint: OC = OD) · `AB = 60` · (AB) ∥ (CD), (OI) ⟂ (CD) ⇒ (OJ)
⟂ (AB): the height is IJ · `OI^2 = 70^2 - 42^2 = 3136`, `OI = 56` · `OJ = 40` · `IJ = 96` · `52 \times 70 = 3640 \ne 3400`.
`marker`: « كتبتُ الأداة قبل كلّ حساب » · « في (ا) كتبتُ النسبتين والترتيب » · « في (ج) سمّيتُ المثلّث القائم ووتره » ·
« تحقّقتُ أنّ الارتفاع أصغر من الساق » · « في (د) استعملتُ الجداء المتصالب ».
Keys: the converse (both ways), 🦋 or 🔍, Pythagoras, the isosceles altitude. P1, P3.

### 3.5 Mission 5 — a sheet of the bank's level 5, in exam form

`bank: { id: 'bank-sheet', level: 5, title: 'المهمّة 5', sub: 'وضعية إدماجية من تمارين الوحدة، في ورقة امتحان: وحدك.' }` — the
model's field; its first try is evidence, re-judged by the server. The only mission that is evidence.

---

## 4. The numbers — computed exactly

### 4.1 The scripts' output (scratchpad `l4/l4nums_v3.py` for missions 1–3 of v3, `l4/l4nums.py` for mission 4)

```
== M1 v3: d = 18
 LS = 24  KS = 26,5  balcony 23,2  ray at wall 2,5  product 18x1,6 = 28,8
  wall forgotten: 24 above the balcony
  17:00 stick: 16,9 below the balcony         17:00, wall forgotten: 14,4 below the balcony
  upside down: 16 below the balcony (its ray lands 12 m from K, on the street)
  (d+w) on ground: 27,3333… above the balcony  d+w as height: 20,5 below the balcony
== M2 v3: SH = 4,8, pieces of 4 m
 k 3/7  SM 14  x 8  SK 11,2  HK 6,4  cos 0,8 0,8 0,8  HE^2 12,96 -> 3,6
 equation: 32,4 + 5,4x = 75,6 -> x = 8 ; errors 6/x -> 14 ; inverted -> -24/7 ; 6 not distributed -> 12,89 ; 5,4+6 = 11,4
 pipe 9  /4 = 2,25  pieces 3  2x4 = 8  classmate width SK 11,2 > pipe 8
 figure: S (0,-4,8) H (0,0) K (0,6,4) E (3,6, 0) F (9, 0) M (8,4, 6,4) N (21, 6,4)
== M3 v3: H = 38, R = 20, D = 30
 h 9,5  SI 28,5  2nd route 9,5  V 2137,5 pi ~ 6715.154  3,14: 6711,75  cover 15200/3 pi ~ 15917.4
  diameter 8550 pi ~ 26860.62  r not sq 142,5  third 712,5  dia in eq h = -19  h/H=r/R: 28,5
  tries: h=9 radius 15,2632… (gap)  h=10 radius 14,7368… (pierces)
== M4 (unchanged)
 OI^2 = 4225 - 625 = 3600, OI = 60 ; 65^2 + 25^2 = 4850, sqrt 69.64 ; k 3/5 ; AB 30 ; OJ 36 ; IJ 96 ; leg 104
 43/61 = 0,7049 vs 0,6 ; 2795, 2379 ; errors OJ=OI -> 120, k inverted -> 100 (160), 69,6 x 0,6 = 41,8 -> 111,4
```

### 4.2 Every number on every screen

| Mission | Given | Computed (right) | Distractors (computed) |
|---|---|---|---|
| 1 | 1,6 · 1,2 · 2 · 16,5 · 2,5 · 116 · 0,2 | 4/3 · LS 22 · KS 24,5 · 23,2 | 12,375 → 14,875 · 13,2 → 15,7 · 22 · 25,33… · 19 |
| 2 | 6 · 5,4 · 12,6 · 4,8 · 0,5 · 4 | 3/7 · 32,4 · 75,6 · x 8 · SM 14 · SK 11,2 · HK 6,4 · 9 · 2,25 → 3 | 14 · −24/7 · 12,89 · 11,4 · 11,2 (width) · 2 pieces · 2,25 pieces |
| 3 | 38 · 20 · 30 | r 15 · SI 28,5 · h 9,5 · 225 · 2137,5π ≈ 6715 · 15200/3 π ≈ 15917 · k 3/4 | 30 · 28,5 · −19 · 142,5π · 8550π ≈ 26861 · 712,5π · 6711,75 · tries 1…38 |
| 4 | 50 · 70 · 42 · 94 · 98 · 52 · 68 | 5/7 · 84 · 60 · 56 · 40 · 96 · 3640 · 3400 | 50/120 · 42 · 117,6 · 6664 → 81,6 · 58,3 · 139,9 · 112 · 28 · 56 → 112 · 78,4 → 134,4 |

**On one screen**: mission 1's plausible wrong heights (24, 27,33) are refuted by the DRAWING, those under the balcony (16,
16,9, 20,5) by the stairs. Mission 2's width HK = 6,4 is no number of the card; the piece error 14 is a pipe the drawing shows
passing M by 6 m (≈ 90 px). Mission 3: no integer try lands on 9,5; step 6's fact writes no number. Mission 4: 139,9 exceeds
the leg 120; 96 sits in Rim's range. **Four missions, four triangles**: 4/3 (16,5, 22), 3/7, 3/4 (38 → 28,5), 5/7 — no mission
shares a pair of lengths with another.

### 4.3 Checks

**Against the bank and the other STORIES** — `node scripts/lesson-bank-numbers.mjs wadiya-idmajiya-talis --check …`:

```
1,6 ; 1,2 ; 2 ; 18 ; 2,5 ; 24 ; 26,5 ; 116 ; 0,2 ; 23,2 ; 28,8  CLEAR
16,9 ; 14,4 ; 16 ; 13,5 ; 20,5 ; 27,33  CLEAR
6 ; 5,4 ; 12,6 ; 8 ; 14 ; 4,8 ; 11,2 ; 6,4 ; 9 ; 4 ; 2,25 ; 3,6  CLEAR
32,4 ; 75,6 ; 43,2 ; 11,4  CLEAR
38 ; 20 ; 30 ; 15 ; 9,5 ; 28,5 ; 2137,5 ; 6715 ; 15200 ; 15917 ; 8550 ; 26861 ; 142,5 ; 712,5 ; 6711,75 ; 19  COLLIDES
  142,5 is in the bank: level-4/ex-4am-wadiya-idmajiya-talis-l4-010.json
25 ; 50 ; 60 ; 65 ; 39 ; 36 ; 96 ; 30 ; 104 ; 43 ; 61 ; 94 ; 98 ; 2795 ; 2379 ; 69,6 ; 111,4  CLEAR
60 ; 90 ; 40 ; 65 ; 25  CLEAR
```

142,5 (l4-010's answer) is what a student TYPES when he forgets the square; the lesson never writes it (its fact writes
« $15^2 = 225$ »). Accepted, and the mission's test asserts no string of the mission holds 142,5.

**Against lesson 1** (scratchpad `l4/l1check.py`, every group of `PYRAMIDS_WORLD_PLAN.md` §3.8): M1, M2: clear. M3: « 38 ; 19 »
(lesson 1's attack 38, 32, 19, 16) — 19 is only the value of a wrong equality (h = −19), never written. M4: « 40 ; 50 »,
« 40 ; 90 », « 50 ; 90 » — 40 and 90 are what a student types when he subtracts or adds the lengths, never written. M1's 16
(the inverted ratio's height) meets lesson 1's 18 with 14, 16 — typed, never written. None of this lesson's ratios is a k of
lesson 1.

**Against lessons 2 and 3 — first pass** (gate 2, note 11; scratchpad `l4/sib.py`: every line of each design that holds two
numbers of one mission group, one of them ≥ 13):

| Clash found | On this side | Result |
|---|---|---|
| L2 « $AB = 26$ … $OC = 19{,}5$ » (an attack, its table line 441) — v2's mission 1 (19,5, 26) and mission 3 (26, 19,5) | mission 1 → 18, 24, 26,5; mission 3 → 38 | gone |
| L3 buoy « $\dfrac{3}{4} \times 28 = \square$ → 21 » (line 728) — mission 1 at 21 (tried) gave 21, 28 at 4/3 | 18 chosen | gone |
| L3 last step « 51, 6, 34, 8,5 » — the gate's proposed cover 34 (h 8,5) | 38 chosen | gone |
| L2 « $\dfrac{30}{22} = \dfrac{15}{11}$ », its canal AM = 30 with 15 in « 15/55 » — mission 3's D = 30 and r = 15 | not changed: a simplified fraction and an attack's piece, not a pair of one figure; R, r, D carry the 3/4 that makes h non-integer | **remains** |
| L2 class e3 « $AB = 36$ … $AC = 30$ » and L3's rule table « 30/13, 36/13 » — mission 4's AB = 30 and OJ = 36 (two steps, one « ورقتي ») | not changed | **remains** |
| L2 buoy « 14/25 », « 13/22 = □/66 → 39 » — mission 4's 25 and 39 | wrong-gate examples of a generator, not a figure | **remains** (re-check against L2's final `run.js` numbers) |
| L2 debug lines « OC −14 OD −25 … diffs 8 » and L3 « R1–R4 … 4, 5, 9 » (small numbers, 14 from « 14/3 ») — mission 2's 8, 9, 14, 4, 6 | single digits and a fraction's term | accepted |

**For the last numbers check** (when lessons 2 and 3 freeze their numbers): mission 3's (15 ; 30) against L2's canal; mission
4's (30 ; 36) and (25 ; 39) against L2's class test and buoys; the repo script on L2's and L3's `story.js` once written (it reads
stories, not designs) — re-run every group of §4.3 then.

---

## 5. Around the missions — following the model

| Part | The model `wadiya-idmajiya-aadad` | This lesson |
|---|---|---|
| knowledge sheet, map, exam coach | none | none |
| the keys recalled | « ملخّص الوحدة » from the unit's worlds | the same, `recap: [talis-hisab-atwal, aksiya-talis, inshaat-talis]`; until lessons 2 and 3 have a pack, `Recap` shows lesson 1 alone (`loadPackPart → null`) |
| practice ladder | `{ nodes: [{ id: SUMMARY }], nodeOpen: () => true }` | the same |
| trainer | none | none |
| exam sitting | `createBankSittings` | `createBankSittings({ lesson: 'wadiya-idmajiya-talis' })`; 27 figure sheets drawn by K-a |
| evidence | missions never; the bank mission and the sitting | the same |
| the endless game | « سباق الأعداد » | **« سباق الأطوال »** (`world/endless.js`): bare calculations only (owner, 2026-11-27), from the missions' computations with new numbers: 1 `\dfrac{3}{4} = \dfrac{\square}{20}` · 2 `\dfrac{a \times b}{c}` with a decimal · 3 a side from its pieces, then the cross product · 4 `\dfrac{a}{a + x} = \dfrac{p}{q}` → x · 5 `\sqrt{c^2 - a^2}` on triples · 6 `r^2 \times h` · 7 `\dfrac{1}{3} \times r^2 \times h` · 8 all, faster. Each wrong gate a real mistake, its fact one line of numbers; the test recomputes every gate and refuses the bank's pairs and lesson 1's groups |
| the journey | `createJourney({ keys: [], ladder, levels, stages: 3, cards: 0 })` | `stages: 5` |
| the backdrop | the depot | `backdrop: 'nile'` (B11) |

`world/text.js`: `island`, `title: 'أدمج تعلّماتي'`, `subtitle: 'أربع وضعيات من الحياة ووضعية من الامتحان: بورقتك وقلمك.'`, `exam`,
`examSay`. The config: `kind: 'synthesis'`, `knowledgeMap: false`, `priorKnowledge` the three lessons; modules and resources as
DATA. Times: 20 + 25 + 25 + 30 minutes, plus the bank sheet; the clock reaching 0 stops nothing in missions 1–4.

---

## 6. The satellites

| Satellite | The model | This lesson |
|---|---|---|
| the board | two `mission` stations, ONE mission per hour; a memo | four `mission` stations (1–4), `text`, `needs`, `question`, `cue` ≤ 70 characters, no Latin; recommended: mission 1 then mission 3; the memo covers the four with their distractors |
| the class test | 8 / 8 / 3 | planned below |
| warm-up families | 0 core tools | none |
| « مختبري » | none | none |
| the revision page | none (`REVISION_PAGE.md` §2) | none |

**The cylinder in a cone needs no new type** (decision 3): its half axial section IS a nested `thales` configuration —
vertex S, `s = [SI, SM, IM]`, `b = [SO, SA, OA]`, `p = [IO, MA]`, IO = h. « h from r » is `thales` with `b: [H, null, R]`, `s:
[null, null, r]`, ask `p1` — today's code. « r from h » needs ONE line in `thalesOf`: `s[i] = b[i] − p[i]` for a nested length
from the vertex (mirror of the line that rebuilds `b[i] = s[i] + p[i]`).

| id | kind | check | Question | Answer |
|---|---|---|---|---|
| s1 | number | `thales` `s: [14, null, null]`, `p: [6, null]`, `b: [null, null, 45]`, ask s3 | | 31,5 |
| s2 | number | `fourth` `a 1,4 b 2,1 c 9 at num` | a stick and a tree | 6 |
| s3 | number | `pythagoras` `a 3,3 b 5,6` | | 42,25 |
| s4 | number | `thales` butterfly `s: [16, null, 20]`, `b: [28, null, null]`, ask b3 | | 35 |
| s5 | choice | `thalesRatios` | | — |
| s6 | truefalse | `thales` `s: [12, null, null]`, `b: [30, 35, null]`, ask s2, claim 21 | the piece's trap | False (14) |
| s7 | choice | `scale` `from [14] to [21]` ask kind | | تكبير |
| s8 | number | `thales` cone `b: [24, null, 8]`, `s: [null, null, 5]`, ask p1 | | 9 |
| e1 | number | `thales` `s: [15, null, null]`, `p: [6, null]`, `b: [null, null, 42]`, ask s3 | | 30 |
| e2 | number | `fourth` `1,5 / 2,5 = x / 14` | | 8,4 |
| e3 | number | `thales` butterfly `s: [9, null, 12]`, `b: [33, null, null]`, ask b3 | | 44 |
| e4 | number | `thales` cone `b: [21, null, 9]`, `p: [14, null]`, ask s3 (the new line) | | 3 |
| e5 | truefalse | `thales` cone `b: [16, null, 6]`, `p: [4, null]`, ask s3, claim 8 | | False (4,5) |
| e6 | number | `pythagoras` `a 0,8 b 1,5` | | 2,89 |
| e7 | truefalse | `scale` `k 4/9` ask back, claim 9/4 | | True |
| e8 | choice | `thalesRatios` butterfly | | — |
| p1–p3 | | `thales` with pieces · `fourth` · `thales` cone ask p1 | | |

Numbers checked per question (repo script CLEAR; lesson 1's pairs clear). **Not yet checked against lessons 2 and 3's class
tests** (they are designs): in the last numbers check. The converse has no check type; if lesson 2 adds one, one start and one
end question use it, else it stays in the memo.

---

## 7. The walk's outline (`e2e/mission.mjs` generalised, B9; `VIA_HOME=1`)

Through the UI at 1366×768, with wrong answers on the way; fails on text under 18 px, text beyond the screen, a missing fact,
a success after a wrong answer, a page error, a typed value with no `data-ms-built`, a fact that writes a later step's value.

| Mission | Choices (wrong first) | Typed (wrong first → fact → right) | Judgement |
|---|---|---|---|
| 1 | stick « 2 m » → the 17:00 ray → « 1,2 m » · SKW → tinted → SLE | KL, LE · ratio 1,2 over 1,6 → fact → 1,6 / 1,2 · LS 24 · KS 24 → « عند قدم الجدار » → 26,5 · 23,2 | « ملائمة » · the classmate: ③ (holds) → ① |
| 2 | plan `eq` first → needs · « استقامة » → the banks · `6/x` → the pipe passes M → `6/(6+x)` | 6 → fact → 32,4, 75,6 · x 14 → the pipe passes M → 8 · SM 14, 75,6 | the classmate: ④ (holds) → ③ · HK 11,2 → fact → 6,4 · « قطعتان » → fact → 3 |
| 3 | r 30 → fact → 15 · two circles → fact → triangle · tries 5 (gap), 9 (gap), 12 (pierces — `touch` added now) · `h/SO` → pierces → `SI/SO` | h 28,5 → fact → 9,5 · V 8550 → fact → 2137,5 · 6715 · 15200/3 | the classmate: ④ (holds) → ③ |
| 4 | tool (ا) Pythagoras → fact → the converse · « لا يمكن الحكم » → fact → « يوازي » · (ب) k · (ج) « OJ » → fact → « OI » · (د) the converse · « يبقى أفقيًّا » → fact, the board tilts | 39/104 → fact → 39/65 · CD 25 → 50 · AB 30 · OI 69,6 → fact → 60 · OJ 60 → board drawn → 36 · 96 · 2795, 2379 | the classmate: ④ → ① · the verdict row |
| 5 | the kit's sitting walk, one level-5 sheet | | |

Screens for the eyes (≈ ten): each mission's first figure; mission 1's SKW tinted and its ray at 24; mission 2's pipe passing
M; mission 3's three panels, a gap try and a pierce try; mission 4's tilted board; the tallest review screen (mission 2 step 9);
the home with five cards on the Nile; unit 1's mission 2 after the changed kit.

---

## 8. Checked against `review.md` §A — and what remains

### 8.1 Point by point

| Point | Verdict |
|---|---|
| The student's path, not the book's list | ✅ natures (§1.4); P1 in missions 1, 2, 4; P3 in all four |
| What earlier lessons made him do | ✅ §1.2 |
| What is NEW | ✅ §1.3 |
| 0–6 (each KEY) | ➖ no key — precedent `wadiya-idmajiya-aadad`. Their spirit kept: every choice holds the real wrong option and the world carries it out; no fact gives a later answer, no sheet a hidden step, no ask the thing to choose, no right option found by its form (tested) |
| 7 The missions need the lesson | ✅ §1.4 |
| 8 Weights | ✅ P1 three missions; P2 mission 3 and mission 2's equation; P3 two classmates' copies judged by a fact, HIS conclusions in mission 4, a written judgement in each |
| 9 Numbers free | ✅ §4.3, with what remains for the last check |
| `play.md` §3, §4 | ✅ every box labelled; the figure hides what is asked; never « wrong »; mission 3's tries run from a height to its fit |
| Respect, images, Arabic | ✅ a minaret as a building; no person drawn; every figure `GeoFigure`, to scale; the gate's wording applied |

### 8.2 What could not be checked

- Lessons 2 and 3's final numbers (their designs are being rewritten): the « remains » rows of §4.3.
- In pixels: the tallest screen in the ≈ 600 px column; 18 px text in a 180 × 120 panel; MathText's bidi in a fact mixing Arabic
  and a length; the Nile backdrop on a weak machine.
- Whether mission 4's tool step reads as a game or a quiz: the owner plays it.

### 8.3 Open question for the owner (one)

1. **The recap's tablets** (a rule he holds reopens its tablet from « ملخّص الوحدة », ≈ 30 lines): not in the model, not needed by
   a mission. *Recommendation: later, for every unit's recap at once.*

---

## For the build briefs (gate 2, notes 12–19, and what the design relies on)

1. **B3, the three paths** (note 12): `submit`, `attempt` and `suspect` call `world.run` ONLY when the step's result has a
   `scene`; today `attempt` always calls it and `missionRun` reads `spec.ring` at once — a try that returns a `figure` and no
   `scene` throws. A try ALWAYS returns `lines` (may be empty): mission 3's try writes « $h = 9$ : فراغ » or « $h = 10$ :
   تخترق » on « ورقتي ».
2. **B11, the backdrop** (note 13): « no depot » touches the 18 uses of `this.depot` in `missionIsle/Game.js` (the robot's spot,
   the camera, `clearSim`, `clearPlot` on leaving, the stock labels): sized 140, coded by the main session (3D).
   `nilePyramids/scenery.js` is READ only (its exports `makePhysicalSky`, `makeGround`, `makePalm`, `makeStepPyramid`); while
   lessons 2 and 3 are built, that file belongs to their world agent — B11 imports, never edits it. Unit 1's missions are walked
   after B11.
3. **Mission 3 step 6** (note 14): a right choice shows the section with the cake at its touching height and NO number on I, M
   or h — not his last try.
4. **Mission 4 data** (note 15): `OB2` and `OC2` texts start with « بعد تغيير الثقب: ».
5. **Mission 3 steps 8 and 10** (note 16): no formula printed in a sheet; « اكتب حجم … بدلالة $\pi$ ».
6. **Mission 2 step 10** (note 17): the sheet « احسب عرض القناة »; the box keeps its label `HK =`.
7. **Mission 2 step 7** (note 18): no fact sends him back to a line; any x gets the world's sentence (short of M, or past it).
8. **Mission 2's card** (note 19): « الضفّة القريبة » / « الضفّة البعيدة » all through; **mission 1 step 5**: L appears at step 4
   with no 2,5 beside it.
9. **The tests every mission file carries**: every number recomputed from the data; one fact per box that can be wrong, the
   distractor played; no fact or sheet of a step holds a value that step or a later step asks; no right choice differs from a
   wrong one by a clause or by length (a test compares the options' word counts: within 30 %); the bank check
   (`kit/authoring/test/bank.js › collisions`) and lesson 1's groups; no string holds 142,5, 100, 120 or 160.
10. **B1**: a test holds a 7-character decimal (« 2137,55 »); « 2137,5 » and « 6711,75 » are 6 and 7.
11. **Changed kit**: unit 1's `missions/bem2022.test.js`, `bem2020.test.js`, `world/index.test.js` stay green; its walks
    `e2e/mission.mjs 1` and `2`, `missionHome.mjs`, `missionBoard.mjs` are re-run after B1–B11.

---

## Build plan

Following `SKILL.md` §2 (the pipeline), `briefs.md` (§0 blocks in every brief; §B, §P, §X; this lesson has no §F forge and no
§S revision page), and the file set of the model.

### The model's files, and this lesson's twin

Folder of the model: `lessons/moyen/4am/ansab_al_aadad_wal_hisab/aadad-tabiiya-natiqa/wadiya-idmajiya-aadad/`.
This lesson's folder `<L>` = `lessons/moyen/4am/handasa/khassiyat-talis/wadiya-idmajiya-talis/`.

| Model file | Twin in `<L>` | Agent |
|---|---|---|
| `lesson.pack.js` | `lesson.pack.js` (`world: mission-isle`, `board`, no knowledge, no coach, no revision) | P |
| `lesson.config.js` | `lesson.config.js` rewritten (`kind: 'synthesis'`, modules and resources as DATA, traced) | P |
| `routes.jsx` | `routes.jsx` with `retiredModules: true` | P |
| `index.jsx` | `index.jsx` | P |
| `world/index.js` (+ `index.test.js`) | `world/index.js` (+ test): `keys: []`, four missions, `bank`, `recap`, `endless`, `sittings`, `journey`, `backdrop: 'nile'`, `text` | C |
| `world/text.js` | `world/text.js` | C |
| `world/sitting.js` | `world/sitting.js` (`createBankSittings({ lesson: 'wadiya-idmajiya-talis' })`) | C |
| `world/endless.js` (+ test) | `world/endless.js` « سباق الأطوال » (+ test) | C |
| `missions/bem2022.js`, `bem2020.js` (+ tests) | `missions/minaretShadow.js`, `canalPipe.js`, `cakeCover.js`, `ironingBoard.js` (+ a test each) and `missions/figures.js` (+ test): the GeoFigure specs and the « world builds » functions of the four | C |
| `board/script.js`, `board/memo.js`, `board.test.js`, `memo.test.js` | the same four files | S |
| `content/class-tests/4am/wadiya-idmajiya-aadad.json` | `content/class-tests/4am/wadiya-idmajiya-talis.json` | S |
| (none: no launch family, no lab instrument, no revision page) | none | — |

### The agents, their files, their order

| Agent | Owns (writes ONLY these) | Needs | Checks it runs |
|---|---|---|---|
| **E — the runner** (opus) | `gameworld/missions/MissionRunner.jsx`, `parts.jsx`, `mission.css`, NEW `missions/MissionRunner.render.test.jsx`, `missions/parts.test.js`; `gameworld/missionIsle/MissionIsle.jsx`, `missionIsle.css` (B6); `components/GeoFigure.jsx`, `components/geoFigure.js` + its test (B8). Deltas B1–B4, B6–B8, B10 and the guard of « For the build briefs » 1 | nothing (the data contract is §2.3 and §3) | `npx vitest run` on its files and on the MODEL's `missions/*.test.js`, `world/index.test.js` (they share the runner); `eslint`, `prettier --check` on its files |
| **3D — the isle** (main session) | `gameworld/missionIsle/Game.js` (B5, B11) | nothing; reads `nilePyramids/scenery.js` | the model's tests; a look at `/__qa/missions` |
| **C — the content** (opus) | `<L>/world/*` (index, text, sitting, endless + tests), `<L>/missions/*` (four missions, `figures.js` + tests) | E's contract (field names, `dec`, `frac`, `figure`, `tex`, `bem`) — fixed by this page, so C writes in PARALLEL with E; its tests are pure (checks, figures as data, numbers) and do not render | `npx vitest run <L>/world <L>/missions`; the bank script on every group it writes; `eslint`, `prettier --check` |
| **S — the satellites** (opus) | `<L>/board/{script.js, memo.js, board.test.js, memo.test.js}`; `content/class-tests/4am/wadiya-idmajiya-talis.json`; the ONE line of `features/classSession/defaultTests.test.js › thalesOf` (its last edit, anchored) | C's mission exports (`<L>/missions/*.js` ids, titles, minutes): after C | its board and memo tests; `defaultTests.test.js`; the class-session tests |
| **P — the pack, the old version** (opus, `briefs.md` §P) | `<L>/lesson.pack.js`, `lesson.config.js`, `routes.jsx`, `index.jsx`; the deletion of the old version (`<L>/modules/`, `<L>/content/`, its root knowledge files, its mission-player keys) after the TRACE (`OLD_VERSION_TRACE_2026-11-18.md`, this lesson's section); `package.json` (`format:v2` and `check:format`: `<L>/world`, `<L>/missions`, `<L>/board`, `<L>/lesson.pack.js`); `apps/web/src/lessons/lessonIndex.generated.json` by `npm run generate:lesson-index` | C's `world/index.js` and S's `board/` exist (the pack names them): after C and S | the pack, registry and class-session tests; `npm run -s status:lesson-v2 -- --lesson wadiya-idmajiya-talis` (✅ expected: M1–M3 for a `mission-isle` pack); `check:unreached`, `check:unused` once each |
| **W — the walks** (opus, `briefs.md` §X, ALONE in the tree) | `apps/web/e2e/mission.mjs` (takes `<lesson> <mission>`), `e2e/missionHome.mjs`, `missionLesson.mjs`, `missionBoard.mjs` (their hard-coded unit-1 ids become arguments), NEW `e2e/lib/missions/{minaretShadow,canalPipe,cakeCover,ironingBoard}.mjs` (one player each) | everything above merged | first the MODEL's walks (changed kit): `mission.mjs wadiya-idmajiya-aadad 1` and `2`, `missionHome`, `missionBoard`; then this lesson's four missions, its home, its board, its sitting (`E2E_PARTS` one level-5 sheet); one walk at a time, 1366×768 |

**Waves.**
1. **E ∥ 3D ∥ C** — no file in common (E: `missions/` engine, `missionIsle/MissionIsle.jsx`, `GeoFigure`; 3D: `missionIsle/Game.js`;
   C: `<L>/world`, `<L>/missions`).
2. **S, then P** (P can trace and delete the old version while S writes; its pack, its `package.json` lines and the generated
   index come LAST, after S's board exists).
3. **W alone** on a frozen copy (`SKILL.md` §4), then the main session's review (§B of `review.md`, ≈ ten screens), fix
   batches (`briefs.md` §R), repo checks one at a time, docs, the commit `feat(lessons): wadiya-idmajiya-talis — v2`, the
   write-back into the skill (§5).

### Shared files — who owns each

| Shared file | Touched by | Owner, and the rule |
|---|---|---|
| `apps/web/src/lessons/lessonIndex.generated.json` | P (this lesson), and lessons 2 and 3's pack agents | generated, never edited; P runs `generate:lesson-index` LAST, and the main session re-runs it once after the three lessons are merged |
| `package.json` (`format:v2`, `check:format`) | P, and lessons 2 and 3's pack agents | each adds its folders by ONE anchored edit, its last edit; the main session resolves a conflict at merge |
| `features/classSession/defaultTests.test.js` | S (one line of `thalesOf`), maybe lesson 2's agent (a converse type) | anchored edits, each its last; S's line is independent of any new type |
| `gameworld/missions/*`, `missionIsle/MissionIsle.jsx`, `missionIsle.css` | E only | the model shares them: E runs the model's tests |
| `gameworld/missionIsle/Game.js` | the main session only (3D) | — |
| `components/GeoFigure.jsx`, `geoFigure.js` | E only (B8) | lessons 2 and 3 READ it; an ellipse is additive |
| `nilePyramids/scenery.js` | lessons 2 and 3's world agent | READ only here (B11 imports it) |
| `pages/unit/unitMissions.js` | nobody: it already holds `'wadiya-idmajiya-talis': '🧩'` | — |
| `<unit>/_unit/` (`moduleContext.js`, `missionStrings.test.js`, `prepDiagnostic.*`, `lessonRoutes.jsx`) | P's trace | deleted only when NO lesson of the unit reads them — lessons 2 and 3 may: P reports, the main session decides at merge |
| `lessonOrder.generated.json` (`generate:lab-order`) | nobody: the lesson's place in the order does not change | — |
| `worlds.js` | nobody: `mission-isle` is registered | — |
| `docs/` (`GAME_WORLD.md`, `INTEGRATION_LESSON_PLAN.md`, the master plan, the skill) | the main session | after the walks |

The catalogue status is already « available » (status line « published »): nothing to change.

---

## Gate A, second reading, answered (`UNIT9_L4_GATE_A_2.md`)

| # | Condition / note | What changed, and where |
|---|---|---|
| 1 | M4 never lets him conclude | step 4 and step 12 end on HIS row of conclusions; the world tilts the board after his choice; the final row holds the two verdicts — §3.4 |
| 2 | `touch` told after the first try | `owe: 'touch'` only on the try that completes one gap AND one pierce — §3.3 step 5 |
| 3 | M3 on M1's pair; lesson 2's « 26, 19,5 » | the cover is 38 (not the gate's 34: lesson 3 holds « 34, 8,5 »): h 9,5, V 2137,5π; M1's street 18 — §3.1, §3.3, §4 |
| 4 | four facts write an answer | M2 step 7 the world's sentence; M1 step 7 « اجمع من جديد »; M1 step 6 « الارتفاع فوق الظلّ في الطرفين » and « راجع الجداء المتصالب »; M3 step 9 truncation dropped — §3 |
| 5 | right options found by form | M1 three bare names; M3 four bare equalities (two right); M4's « أين تقع O؟ » removed; a test compares option lengths — §3, briefs 9 |
| 6 | 6 twice on M2's screen | SH = 4,8, HK = 6,4; figure exact (cos 0,8) — §3.2, §4 |
| 7 | the pieces divide exactly | pieces of 4 m: 2,25 → 3; facts for 2 and 2,25 — §3.2 step 11 |
| 8 | the copy after his own answer | the review stands before his HK — §3.2 steps 9–10 |
| 9 | 75,6 asked again | step 8 asks SM and 5,4 × SM — §3.2 |
| 10 | whole boxes for 69,6 and 83,3 | `OI`, `AB`, `OJ`, `IJ` are decimal boxes — §3.4 |
| 11 | lessons 2 and 3 now exist | first pass §4.3: three clashes removed on this side, three remain for the last check |
| 12–19 | for the briefs | « For the build briefs » 1–8; B3 and B11 re-sized in §2.3 (total ≈ 470 + 220 + 380) |

## Gate A, first reading, answered (`UNIT9_L4_GATE_A.md`, kept from v2)

| # | Gate's point | What changed, and where |
|---|---|---|
| 1 | √5850 | « √4850 ≈ 69,6 », computed by the test — §3.4 step 10 |
| 2 | J undefined | the card defines J; the model copy proves the height is IJ — §3.4 |
| 3 | five false assumptions about the runner | §2.1 table; B3, B10 sized; walks 4 × 80 + 60 — §2.3 |
| 4 | thumbnails 4–8 px apart | M1 a choice in words beside one figure; B4 only for M3's panels that differ in outline — §3 |
| 5 | M3's fact gave 22,5 | no number in that fact; a test refuses a fact holding a later value — §3.3 step 6 |
| 6 | 30 = height and « diameter » | the mould by its diameter, the cover 38 — §3.3 |
| 7 | M2 = l4-003 | new structure, letters, judgement; prepared sheets named — §1.4, §3.2; M1 `[KS]` |
| 8 | the stick apart | the model copy slides the stick's triangle onto E — §3.1 |
| 9 | the sun | 17:00 in June — §3.1 |
| 10 | the top straight above the foot | « القمّة $S$ فوق $K$ مباشرة » — §3.1 |
| 11 | three missions on 3/4 | 4/3, 3/7, 3/4, 3/5 — §4.2 |
| 12 | 35 vs 27 figure sheets | 27 — §1.1 |
| 13 | four missions, 100 minutes | the main session's decision; times — §1.4, §5 |
| 14 | the `connect` always passed | removed — §3.3 |
| 15 | « تلمس » on the card | from the tries — §3.3 step 5 |
| 16 | decorative two-option judgements | written in « حرّر جوابك » (M3); M4's verdicts are his conclusions (gate 2, note 1) — §3.3, §3.4 |
| 17 | the tool row | Thalès · converse · Pythagoras · k; four questions — §3.4 |
| 18 | the right option by its length | M4: the conclusion row; no order step — §3.4 |
| 19 | distractors nobody holds | real ones — §3.1 step 3, §3.2 step 4 |
| 20 | sheets told the hidden step | M4 « احسب CD ثمّ AB », « احسب OI »; « what first » a choice — §3.4 |
| 21 | the triangle given; the second route | no triangle in the ask; both routes accepted — §3.3 step 6 |
| 22 | the sheet wrote 21/28 | v3's step 8 — §3.2 |
| 23 | no fact per ratio box | one per box — §3.1 step 6 |
| 24 | Arabic | rewritten — §3 |
| 25 | (د) without HEIGHT; numbers in questions | « ارتفاعه عن الأرض »; numbers in marked runs — §3.4 |
| 26 | stakes not introduced | each introduced — §3.2 |
| 27 | the converse's name | « الخاصية العكسية لخاصية طالس » (as in lesson 2's design) — §3.4 |
| 28 | the long layout | ≈ 600 px; the figure shrinks first — §2.1, B3 |
| 29 | B7, B5 | B7 by `sit.bem === false`; the Nile backdrop B11 — §2.3 |
| 30 | the recap | tablets withdrawn (open question); lesson 1 alone until 2 and 3 have packs — §5, §8.3 |
| 31 | 5,25 twice | gone with v2's mission 2 — §3.2 |
| 32 | `Box` at 6 characters | B1 up to 7 — §2.3, briefs 10 |
| 33 | changed kit re-walked | the model's walks first — briefs 11, Build plan W |

## Documentation Sync

A design page; nothing is built, so no contract changes yet. When built: `GAME_WORLD.md` §2ter-2 (B1–B11);
`INTEGRATION_LESSON_PLAN.md` (a geometry unit's missions, the tool step, the figure that builds his number);
`components/GeoFigure.jsx`'s header (B8); the `thales` comment of `defaultTests.test.js`; `LESSON_V2_MASTER_PLAN.md` §4ter-0;
the skill's `trusted.md` and `defects.md` (read the runner's real contract before a design; a fact never holds a later
answer; options never differ by their form; thumbnails measured in pixels).


**As built (2026-11-28, the content agent; decided by the main session).** Checked PAIR by pair — §4.3 checked each mission's numbers as one group, and `lesson-bank-numbers.mjs` tests a group of more than two numbers only for its numbers ≥ 100, never its pairs — two triangles of this page stood on a line of the bank: mission 1's « 18 ; 24 » (l2-005, « h = 24 × 1,5 / 2 = 18 m ») and mission 4's « 30 ; 50 » (l5-001, « 50 − 20 = 30 »). Changed: **mission 1's street is 16,5 m** (LS 22, KS 24,5; the 17:00 copy 13,2 → 15,7; the wall forgotten, 22, now under the balcony too); **mission 4's legs are 50 / 70 with ID = 42** (OI 56, k = 5/7, CD 84, AB 60, OJ 40, IJ 96 still in Rim's range, the leg 120; the copy √6664 ≈ 81,6, 58,3, 139,9; the moved hole OB = 52, OC = 68: 3640 ≠ 3400). Every new pair and both missions' groups print CLEAR against the bank and the stories (lesson 1's included). Kept as reported collisions: pairs on a unit-1 story only (M3's « 15 ; 30 », `ikhtizal-kasr`; M4's new « 40 ; 56 », `qasim-mushtarak-akbar`) and the small « 6 ; 8 », « 6 ; 14 ». The lines of §3.1, §3.4 and §4.2 above are updated; §4.1 and §4.3 keep the design's runs. Each mission's test now checks every pair it uses.
