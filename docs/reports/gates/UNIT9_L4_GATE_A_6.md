# GATE A, sixth reading — `wadiya-idmajiya-talis` — design v9: may MISSION 2 « الكعكة تحت الغطاء » be built? (2026-11-29)

Judged: `docs/reports/UNIT9_L4_WADIYA_IDMAJIYA_TALIS_DESIGN.md` v9 — « v9 » (v9.1–v9.4) and « The cut to two missions — v9 »,
with v8.0 (the owner's model), which stands. Against the model as `CLAUDE.md` writes it, and the tree: `missionIsle/Game.js`
and `MissionIsle.jsx` (how they read `lesson.bank`), `apps/web/scripts/lesson-v2-status.mjs` (its check M3), the built
files of the lesson. Nothing of v9's mission 2 is built: this is a reading.

**Verdict: « go », with the conditions of §3 — the first three before the briefs leave.** No blocking defect: the mission
follows the model, the solids and the answers re-compute, and it gives P2 its mission. Three things are not yet true or not
yet listed: the cake that stands measurable in front of him while the tape refuses it (1), the glass sliding toward the
axis (2), and what removing the bank card touches in the engine (3).

---

## 1. Re-computed

| Thing | Computed | Verdict |
|---|---|---|
| the tallest cake | (38 − h)/38 = 15/20 → SI = 28,5, **h = 9,5**; second route 5/20 = h/38 → 9,5 | right |
| the layers | the cover's radius at 9 cm is 20 × 29/38 = 15,26 (a gap); at 10 cm, 14,74 (pierces) | right: no whole number of layers touches |
| the volume | 15² × 9,5 π = **2137,5π** = 6715,15 → **6715**; with 3,14: 6711,75 → 6712 | right |
| the cover | 20² × 38 ÷ 3 π = **15200/3 π** ≈ 15917,4 | right |
| the classmate | 30² × 9,5 = 8550π ≈ 26860,6 → 26861, larger than the cover; a cake of radius 30 on a base of radius 20 | right, and seen at once |
| other mistakes | 28,5 (SI) · −19 (the diameter in the equality) · 142,5 (r not squared) · 712,5 (a third) | right |
| the batter | V ÷ (225π): 9,5 for 2137,5π; 0,63 for 142,5π; 38 for 8550π (far over the mould) | true for any V |

**225 and 142,5 kept though they stand in the bank: accepted.** 225 is 15², forced by any cake of radius 15, and it is
never printed (the shape prints « [ ]² », the paper line « 15² »); 142,5 exists only if he types it, and its fact writes
no number. The rule is about what the lesson WRITES; the mission's test asserts no string holds either. Nothing to change.

## 2. Against the model

| Item | v9.1 | Verdict |
|---|---|---|
| the statement complete | 38, 20, 30 written; S, O, A, I, M, N defined; « على الغطاء » said | ✅ |
| every number a label, « ؟ » on the unknown | 38 on the axis, 20 on [OA], 30 across the mould; « ؟ » on [IO]; nothing on [SI], [IM] | ✅ |
| every thing named is built | the shop (a stall), Sara in 3D, the cover, the cake, the mould, the section (the glass) | ✅ |
| the sandbox free, never a step | five gestures, none asked, none writes; the paper-only walk finishes | ✅ |
| each gesture shows something true | the layers (a gap to 9, pierces from 10); the horizontal cut (two circles, the cover's shrinking); the cut through the axis (the triangle, the rectangle, the letters) | ✅ — except the glass on its way to the axis (condition 2) |
| the tape on given lengths only | the mould, O → A, S → O | ⚠ condition 1 |
| the consequences | the cake at his h (touch · gap · pierce), his batter in the mould, the classmate's cake | ✅ |
| no label or fact gives an answer | checked on v9.1's labels and eleven steps; the layers bracket h between 9 and 10 without giving it | ✅ |

## 3. Conditions of the « go »

**1. NOTE (before the briefs) — the cake stands finished on the tray, the cover lifts off, and the tape has no line on
it.** The statement says « تعرض سارة كعكة »: a real cake, to scale, 9,5 cm tall. With the cover lifted nothing prevents
measuring it — the refusal is the only dishonest thing in the scene (in mission 1 nobody climbs the minaret; here the
unknown is on the counter). And the layers have no starting point: a cake drawn at 9,5 is not a whole number of them.
*Correction*: the cake is not baked yet. One clause — « تريد سارة أن تخبز أكبر كعكة تُعرض تحت هذا الغطاء » — and in the
scene the cake is what Sara is BUILDING: the layers start from the empty tray, the planned cake is an outline with « ؟ »,
and the baked cake appears only as the consequence of his h. Then there is honestly nothing to measure.

**2. NOTE (before the briefs) — T2 and L2: a vertical glass that is not yet on the axis does not cut a triangle.** Off
the axis, a vertical plane cuts the cone along a HYPERBOLA and the cake along a narrower rectangle. The page computes the
face « exactly » for the plane through the axis only, yet lets him slide the glass « through the solids »; L2 says
« the section polygon for any plane ». A triangle drawn on the way would be false. *Correction*: either the vertical glass
has two places — outside, and through the axis — and the face exists only at the second; or the law gives the true curve at
every offset (a polyline of the hyperbola), which also shows WHY the plane must pass through the axis. Say which; the
first is the cheaper.

**3. NOTE (before the briefs) — removing the bank card is not only content.** `missionIsle/Game.js › allDone`, `openBank`
and the bank's result read `this.lesson.bank.id` and `.level` unguarded; `MissionIsle.jsx › Home` builds a card from
`bank.id`; `lesson-v2-status.mjs` check M3 demands `bank: {` in `world/index.js`. A lesson with no `bank` breaks the home
and its status line. None of the three files is in the deletion list or owned by an agent of v9.4 (`Game.js` is the main
session's). The owner also cut unit 1's third mission: the same change serves both lessons — list it once, with unit 1's
walks after it.

4. NOTE — step 4's three options are not of one form: the third (« منظر من الأعلى ») has no description after it and
   shares the second's fact. Write « منظر من الأعلى: دائرتان » with its own fact (« من الأعلى لا يظهر أيّ ارتفاع »).
5. NOTE — the layers need their count on screen to mean anything (« 9 طبقات »): it is the one number the world adds. Say
   so in the page, as mission 1's page says the world adds none.
6. NOTE — « ×0,05 »: a cover 38 cm high beside Sara (1,45 m) and Zero. Write the sizes the three have in the set, so that
   the review can judge the stall as a place where a girl stands behind a counter, not beside a cone taller than she is.
7. NOTE — the batter's line in the mould is drawn at HIS h, after step 6 — never before; the mould carries no mark until then.
8. NOTE — statement and step 5 use h, the label says [IO]: one line of the legend ties them (I: « … و $IO = h$ »).
9. NOTE — S2 at ≈ 520 lines is tight for the stall, Sara's layering both ways, the crack, the lifted cover and three
   consequences; with condition 2's cheaper choice T2 stays near 190. ≈ 1 650 lines of source is honest within a
   hundred or two. The frame rate with one transparent mesh and a clipped pair is measured on the walk machine only.

## 4. The deletion list

Complete for the lesson's own files (missions, figures, numbers, rules, world index and text, endless labels, board and
memo, the class test's wording, the walk players and helpers, `UNIT9_L4_WALKS.md`, the ellipse and the figure panel if
unread). Missing: condition 3's three engine files. « finished » = the two missions, with no evidence, the end card
sending to the sitting: right.

## 5. What could not be checked

- Anything played or in pixels: the transparent cone over the cake, the cut face's letters, the labels from every angle.
- Lesson 2's « 15 ; 30 » against this mission (the page leaves it for the last numbers check).
- The paper facts are v9.1's table only; the built `cakeCover.js` (v3) was not re-read, since it is rewritten.
- The cost of the cone and the clipping on a weak school machine.
