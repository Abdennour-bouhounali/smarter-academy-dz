# Gate A — 4AM unit 9, lesson 2 `aksiya-talis` — second reading, design v2 (2026-11-28)

**Verdict: « go », with seven conditions** (§4). No blocking defect is left. Two of the conditions change what a
student sees in the mission and in round X5; they are local (a line's wording, one round's numbers) and I give a
checked correction for each, so a third reading is not needed if they are carried as written.

Read as a new design: `docs/reports/UNIT9_L2_AKSIYA_TALIS_DESIGN.md` v2, whole (785 lines). Read against the same
sources as the first reading (`docs/reports/gates/UNIT9_L2_GATE_A.md`), plus `Game.js › drop`, the `E` key handler,
`buildPlateau` (`morning`, `box`) and `kit/ruleForge.css › .rf-tiles`. Nothing was built or rendered. This file is the
only file written.

---

## 1. What was re-computed (my own script, exact fractions: scratchpad `gateA/g2.py`)

Every number of v2's §5 output agrees with mine. One FACT is mislabelled (D1 below).

| Place | Re-computed | Result |
|---|---|---|
| Field, canal 1 (rope 24 from M) | knot 48: 24; 47: 24,6 (short 0,6); 19: 41,4 (short 17,4); 63: 15 (over 9); 48 behind A: 81,6 (short 57,6) | agrees |
| Field, canal 2 (reference canal 1, rope 43,2 from P) | 24 behind A: 43,2; 24 towards C: 14,4 (over 28,8); 25 behind: 43,8 (short 0,6); 9 behind: 34,2 (over 9); PQ = 23,4 | agrees |
| H 45 / 42 / 39 | R3: 21/45 = 19,6/42 = 7/15, CD = 18,2, gaps 56,86; R3b 56,86 / 20,68 (over 36,2); R4: 40,5, 37,8, CD = 35,1 = 0,9 × 39, D₂ = 10,8 (9/35), gaps 3,88 / 28,80 | agrees — **but R4-D₂ is « short », not « over » (D1)** |
| 🔁 attacks 40 / 36 | att1 0,65, gaps 11,80; att2 0,85 each side, 62,36 / 5,06 (over) | agrees |
| 🔁 frame, 9 rules on R1–R4 | E1·S2: R3b; E1·S3: R2, R3a; E2·S1, E2·S2: R4-D₂; E2·S3: R4-D₂, R2; E3·any: R1 | one holds. R4-D₂: O, C, A and O, D₂, B — the literal order and the side agree. **B1 is gone** |
| Yard 22 / 33 | apprentice 36, 42: 18/11, 14/11, gaps 13,95 / 5,98 (over 7,97), I = −27u + 73,5v, 61,2; D′ = 54: 18/11, gaps equal | agrees |
| 🧭 rounds | X2 0,5909 / 0,6061 → 0,6 / 0,6 and 0,59 / 0,61, 429 ≠ 440, 432,2; X4 7/11 both, 462 = 462; X5 0,6875 / 0,6857 → 0,7 / 0,7 and 0,69 / 0,69, 385 ≠ 384, I = 1936u − 4200v, 3 410,4 | agrees |
| 🧭 frame, 4 methods on X1–X5 | M2: refuted on X2, X5; M3: on X5 only; M4: on D′ (1944 ≠ 726, parallel) and X4 (294 ≠ 726, parallel); M1 agrees everywhere; att1 594 ≠ 682 (meet, 372,1), att2 990 = 990 | one holds |
| 🧭 last step | 23/41 ≈ 0,5610, 18/32 = 0,5625: 0,6 / 0,6 and 0,56 / 0,56; 736 ≠ 738 | agrees |
| Mission 65 / 91, C at 35 beyond O | 35/65 = 49/91 = 7/13; rope 98,99; D: on; E (B's side): 29,70, over 69,3, meets (AB) at 79,9; F: 93,34, over 5,66; 2665 ≠ 3185; 0,45 → 0,5 and 0,54 → 0,5 | agrees |
| River, board | 30/66 = 5/11 (6, 19); 14/25 = 28/50 (39, 2); 20/52 = 25/65 = 5/13; 27/16 = 1,6875, 41/24 = 1,7083, 648 ≠ 656 | agrees |
| `--check`, re-run by me | mission; X5; yard group | CLEAR |

## 2. The first reading's blockers

| # | Now |
|---|---|
| B1 — R4 and « the same order » | gone: R4 inside the angle; both readings agree on every round and attack |
| B2 — the right quotients printed before the seal | gone: lengths only on `plant`; the `KIND_TEXT` lines hold no rule word |
| B3 — 🧭 was 🔁 read backwards | gone: see §3 |
| B4 — the mission did not need 🧭; (CF) not visible | half: the verdict is now seen (5,66 m on a close shot, D and F 8 m apart, three roads). **The card still tells him (CF) is not the road: condition C1** |
| B5 — `plant` | answered: a slide, nothing typed; what is on screen; a help ladder; the same rope carried. Two points left: C4 and N1 |

## 3. Is 🧭 a real second rule?

**Yes.** 🔁 says WHEN two lines are parallel; 🧭 says HOW to know whether two ratios are equal, and what a difference
proves. Its tiles are four methods of comparison run on the same placements; three are wrong, each is met and refuted
by a computed round, and none was refuted in forge 🔁. It is a procedure, so by `review.md` §A.0 it may keep an
experiment and have no need of its own in the world — and it has none: stage 2 is 🔁 USED (he plants D′ at 54 with
his sealed key). The design says so honestly (§2.2). I accept it.

Two limits, both conditions: its only refutation of « two decimals » cannot be seen as drawn (C2), and the design's
own warm-up treats this method as something he already holds (C5).

---

## 4. Conditions of the « go » — the design page and the build briefs carry them

### C1 — Mission, line 5 names the road to refuse before he chooses (was B4)

- **Place**: §4, line 5 « ولا يوازيه $(CF)$ ، لأنّ […] », with the card as built (`StoryCard`: every line shown at
  once, one « تحقّق »).
- **What is wrong**: he reads « and (CF) is not parallel to it » on the card while he chooses among (CD), (CE), (CF)
  on line 4. F stops competing; the choice is again (CD) against (CE), which 🔁 alone decides. A fix created this:
  N15 (all lines at once) met B4 (the reason for F).
- **Correction**: line 5 names no road. For example: « الوتدان الآخران لا يصلحان: [$E$ · $F$] لأنّ النقط ليست
  بالترتيب نفسه، و [$E$ · $F$] لأنّ [$41 \times 65 \neq 91 \times 35$ · النسبتين المدوّرتين إلى $0{,}1$ غير
  متساويتين] ». The brief of the written world checks that no printed word of the card settles line 4.

### C2 — Round X5: the meeting 3,4 km away cannot be seen at the scale drawn

- **Place**: §3.2, X5 (OA = 16, OB = 35, OC = 11, OD = 24), the only round that refutes M3.
- **What is wrong**: when the figure is shrunk until 3 410 m fits the sheet, the two lines start 4,9 m apart — about
  1 pixel in 900 — and stay one line to the eye. The verdict is then the written number « 3 410 م »: true, not seen.
  (X2 is fine: 18 px apart at the start, closing over 432 m.) This is geometry, not a choice of numbers near these:
  two ratios near 0,7 that agree to 0,01 always meet more than a hundred times the figure's size away.
- **Correction**: small ratios. The lines then start far apart and still meet within a few hundred metres. Checked
  example: OA = 46, OB = 41, OC = OD = 3 — 3/46 ≈ 0,065 and 3/41 ≈ 0,073, « 0,07 » both and « 0,1 » both; 123 ≠ 138;
  they meet 314 m from O; about 100 px apart at the start on a 900 px sheet; M4 agrees (9 ≠ 1886, they meet), M2 and
  M3 are refuted; `--check 46,41,3,123,138`: CLEAR (run). The designer may take other numbers; the rule is: **every
  « they meet » of `extend` is drawn with the two lines at least ~15 px apart at the figure**. The last step's fact
  and the card `taqrib` (« 0,69 و 0,69 … 3,4 كم ») follow the new round.

### C3 — Round R3: the prediction is asked before the question is fixed

- **Place**: §3.1 « he says before it is drawn … — then he plants it by its side button »; `ask` « قبل أن يُغرس D ».
- **What is wrong**: whether (CD) is parallel depends on the side he has not chosen yet. The prediction has no answer
  when it is asked. (Created by the answer to N8.)
- **Correction**: he presses the side first (the button stays lit, nothing is drawn), THEN predicts, then the world
  plants and draws. R4: the rope swings and marks its two landings, he predicts for each before its line is drawn.

### C4 — A planting slide needs its own act, apart from putting the rope down

- **Place**: §2.1 step 2 « he releases the rope on a knot; the masons plant N there »; `objective.plant` « واتركه
  عند العقدة ».
- **What is wrong**: in `Game.js` a slide settles on a knot each time the arrow keys are let go (a tap is one knot),
  and `E` while holding is `drop()`: put the rope down. If letting go plants, every tap plants. If `E` plants, he can
  no longer put the rope down without being judged and losing the star (`play.md` §1: « whatever he takes, he can
  put down at any moment »).
- **Correction**: two acts on screen while he holds the rope — « اغرس الوتد هنا » (judged) and « ضع الحبل » (nothing
  happens) — and the instruction names the first.

### C5 — The warm-up tells, or holds, key 🧭's method

- **Place**: §7.3 (a NEW launch family « كسران متساويان؟ »: « yes / no by the cross product », mistake `rounded`),
  §1.2 (« equal fractions and the cross product » listed as HELD), against §1.3 point 2 and key 🧭.
- **What is wrong**: either he holds the exact comparison of two fractions — then 🧭 forges it again (`SKILL.md`
  §0ter) — or it is new — then the warm-up says it before its seal (`review.md` §A.4 names the launch kit).
- **Correction**: say in §1.2 what is held (two fractions that reduce to the same one: 12/21 and 20/35) and in §1.3
  what is new (ratios of lengths that do not reduce, where decimals tempt, and what a difference proves). The
  warm-up keeps `complete` and `equal` on fractions that reduce; it drops the mistake `rounded` and any memo line
  that names the cross product as the way to decide.

### C6 — R4-D₂ is « short », not « over »

- **Place**: §3.1 round table (« D₂: over (3,9 against 28,8) »), frame table (« the rope passes by 24,9 m »), §8
  step 2.
- **What is wrong**: the rope laid from C is 3,88 m; at D₂ the line is 28,80 m away. By the design's own words
  (stage 1, knot 19) the rope STOPS BEFORE the line by 24,9 m.
- **Correction**: « short » in the three places; the kind's test pins the fact of every round from the computation.

### C7 — The engine: build order and true size (§5)

The shared contract is built FIRST, alone, by the main session, with lesson 1's story walk re-run unchanged before
either lesson's content is written. It is sized as a whole — about 870 lines by the design's own table, and my
reading of `Game.js` says more (§5) — not as « 250 lines for lesson 2 ». If lesson 3's page changes its D1–D4, the
eight needs of §9.1 are the contract lesson 2 holds it to.

---

## 5. §9.1 judged on its own, against `Game.js` as it is

| Need | Real? | Minimal? | Buildable today? | Size |
|---|---|---|---|---|
| 1 — a stage from the story's ground (points, given, steps, table, the field's polygon) | yes: the yard and the plateau's roads exist nowhere; the face is isosceles | yes | yes: `layout()` fills `this.pts[stage]`, `stageData()` returns step lists, `point(stage, k)` reads them. But the field's numbers are read directly from `FIELD` in `buildField`, `forgeLog`, the register, the given labels and the top view; the plateau's props of lesson 1 (the stick, the morning shadows, the ghost triangle, the mission at the shadow's tip `A`) are built unconditionally and must be hidden on a story ground | ~180 + 40 is low: nearer 300 |
| 2 — a measuring slide | exists | — | yes | 0 |
| 3 — a planting slide, either way, signed | yes (the side is half of the answer; a button would be the v1 order again) | yes | yes: `gestures.js › slide` clamps `pos` to 0…`max`; a second bound and a sign are a small change. The planting act is not designed (C4) | ~50 is fair, plus C4's two buttons |
| 4 — the carried rope, three facts, a close shot | yes: it is the one verdict of the lesson | yes — one mechanism for the field, the yard and the mission | yes: `makeKnottedRope`, `tween`, and `this.cine = { pos, look }` (used by `fly`) give the close shot; `holds()` gains « on » | ~120 is fair |
| 5 — the mission builds its verdict, a wrong choice too | yes (D16) | yes | yes: `checkMission` already runs an act before `after()`; the rope here is 99 m and carried about 35 m — check the walk's time-outs | inside need 4 |
| 6 — no flight, no noon, the finale after the mission | yes: `finale()` is reached only from `checkBox` today | yes | yes, a few lines | ~15 |
| 7 — `story.evidence`, `story.onMiss` | yes: `forgeLog` is written on lesson 1's cases, stage by stage | yes | yes | ~40 is fair |
| 8 — done only on « on », misses kept | exists for orders (`holds`, `this.log`) | — | yes | 0 |
| E6b — the mirror draws a stake case | yes | yes | yes (`forgeParts.jsx`) | ~80 + 60 is fair |

**Not listed and needed**: the save and restore of what he planted and dug at a stage (need 5 says it for the mission
only); the removal of a missed canal before the next try; the top view's labels on a story ground; the objective and
the prompt of the two new step kinds. **Space**: the yard (54 m at most from the well) fits the 83 m between the
field (to z = −91,8) and the pyramid's base (from z = −175,5); canal 2's stakes stand at x ≈ 81, on land; the
plateau's figure spans about 150 m on open ground. Reasoned from `layout()`, not measured.

**Verdict on §9.1**: every need is real and minimal; all are buildable in `Game.js` as it stands; the sizes are low by
about a third for need 1, fair elsewhere. « 250 lines of its own » is honest only as an addition to a contract that
does not exist yet: hence C7.

---

## 6. Notes

- **N1 — the `side` fact gives the next answer at the first miss** (§2.4, §2.5 `fact.side`): « الوتد P وراء A،
  والوتد Q نحو الضفّة » tells him to walk the other way, when his length was right. The world's own fact (« the rope
  passes canal 1 ») is enough at the first miss; keep the `side` sentence for the help ladder's second step.
- **N2 — the mission's rounding trap is thin**: 0,45 and 0,54 are « 0,5 » both only for a student who rounds to one
  decimal; and 41/91 against 49/91 differ at a glance. The 5,66 m that makes the verdict visible costs this. Accepted:
  the sharp rounding traps are X2, the last step and the board. Do not describe F to the owner as a strong trap.
- **N3 — a frame of ONE slot**: `.rf-tiles` is a grid of two columns (1,5fr and 1fr) with rules for three and four
  slots; none for one. Four long tiles in the first column and an empty second one is likely. A rule
  `[data-rf-slots='1']` in `kit/ruleForge.css` is a kit change (small): list it, and look at the screen.
- **N4 — tile M1 is long** (« الجداءين المتصالبين OC × OB و OD × OA (أو الكسرين مختزلين) ») beside three short ones;
  its length points at it. Shorten it, or give M2–M4 their formulas too.
- **N5 — R4-D₁ lies 3,9 m from (AB)** on a figure 45 m wide: about 9 % — two lines close together, and a rope about
  30 px long. Look at this screen first (it is in §8's list); k = 0,8 would give more room.
- **N6 — Tablet 🔁, second `math` line** « 15/55 = 24/88 و Q وراء A » leaves out that P is behind A too: « و P و Q
  وراء A ».
- **N7 — the mission card** now holds a lead of two sentences with six lengths, a figure and five lines: the fullest
  card of the world. Not checked for 1366 × 768 (the design says so).
- **N8 — the plateau's rope is 99 m** and the field's second rope 43 m: say how long the carrying lasts on screen (a
  cut to the close shot, not a walk filmed whole).
- **N9 — « على بُعد واحد »** is still for the owner to read before it spreads (the design flags it).
- **N10 — `objective.plant`** is one sentence of about forty words with three actions. `play.md` §1 wants it whole,
  not long: two sentences.

## 7. The owner's standing rules

- **No point placed by an unseen alignment, no length typed blind**: respected. Nothing is typed in the world; the
  line, the vertex, the record and the reading are in sight; the side is the way he walks, so it is part of his
  answer and not a button beside it. Subject to C4.
- **A 2D experiment mathematical, professional, attractive; gestures few and unambiguous**: yes, subject to C2 and C3.
- **The river asks one bare calculation per buoy**: yes; the limits are now stated and the examples obey them.
- **The final mission needs both keys**: yes once C1 is applied; with N2's reserve.

## 8. What I could not check

- Nothing rendered: one-slot tiles, the mission card's fit, R4's closeness, the close shot of a 0,6 m miss, the length
  of any Arabic line at 1366 × 768.
- The designer's scripts (`final2.py`, `crossgroups.py`) were not read; I re-computed instead. The claim « no number
  twice in one evidence column, no pair shared by two surfaces » was not re-run. `--check` re-run on three groups and
  on my X5 example only.
- The engine sizes are read from the code, not measured by building; lesson 3's side of the contract is not final.
- The class test, the revision page and the lab were read, not re-derived beyond their arithmetic.

## Documentation Sync

This report is new. No other document was changed. The design page takes C1–C7 in a section « Gate A, second
reading, answered »; the briefs of the written world (C1, C5), of the kind `stake` (C2, C3, C6) and the main
session's 3D work (C4, C7) each carry their condition in words.
