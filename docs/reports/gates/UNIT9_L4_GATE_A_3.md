# GATE A, third reading — `wadiya-idmajiya-talis` — the design v4, under the rule « every exercise is BUILT » (2026-11-29)

Judged: `docs/reports/UNIT9_L4_WADIYA_IDMAJIYA_TALIS_DESIGN.md` v4 (557 lines, read whole). Against: the rule as written in
`CLAUDE.md`, `docs/architecture/LESSON_V2.md` and `review.md` §A (its first question for an integration lesson); the code
the design leans on — `nilePyramids/gestures.js` (whole), `nilePyramids/logic.js › shadowTip, sunVector, shadowLength`,
`nilePyramids/Game.js` (its header, the story's `ground` contract, stage 5: the stick, the drawn shadows, the flight, noon),
`nilePyramids/scenery.js` (exports), `missionIsle/Game.js` (the robot's spot, `sunDir`, the backdrop), `kit/WorldRuntime.js`
(its hooks), the built `missions/minaretShadow.js` (its sentences). Nothing of v4 is built: this is a reading.

**Verdict: « back to design » — a short return, on mission 1 only.** The direction is right and v4 answers the rule far
better than v3: every mission has a cast, hands and a path; the unknown is honestly out of reach; his answer is built and the
scene judges it. But three things the prototype stands on are not decided on the page, and each one is exactly what the owner
will judge when he plays: whether the scene's shadow is TRUE (defect 1), HOW his hand reaches a thing (defect 2), and whether
Amina — whom he named — is in the scene (defect 3). Each is one paragraph to write; none needs a new idea. Missions 2–4 carry
conditions (§4) that are settled before their briefs, after he has played mission 1.

---

## 1. Re-computed

| Mission | Re-computed from the design's givens | Result |
|---|---|---|
| 1 | stick 1,6; shadows 1,2 (tan 4/3) and 2 (tan 0,8); street 18; LS = 18 × 4/3 = 24; KS = 26,5; 116 × 0,2 = 23,2 < 26,5; wall forgotten 24 → its ray lands at 18, the wall's foot; ratio upside down 13,5 → 16 → its ray lands 12 m from K; the 17:00 stick 14,4 → 16,9 < 23,2; the 17:00 shadow of the top is 33,1 m long, to the east | right |
| 2 | SE 6, EF 5,4, MN 12,6, SH 4,8: SM 14, EM 8, SK 11,2, HK 6,4 (cos 0,8, HE 3,6); 9 m with the two slots; 9 ÷ 4 = 2,25 → 3 pieces; two pieces are 1 m short | right |
| 3 | H 38, R 20, r 15: SI 28,5, h 9,5; the cover's radius at 9 cm is 15,26 (a gap), at 10 cm 14,74 (pierces); V = 2137,5π ≈ 6715; cover 15200/3 π ≈ 15917; diameter error 8550π ≈ 26861 | right |
| 4 | as before (39, 65, 25, 60, 36, 96, 104, 2795, 2379) | right |

Bank script on the v4 groups and their distractors: CLEAR, except 142,5 (15 × 9,5, in l4-010) — typed, never written, as
the design says. Every tape reading is a whole number of its step (0,1 m; 1 cm): exact values he can use.

---

## 2. BLOCKING (mission 1, the prototype)

**1. BLOCKING — §3.1, the cast: the minaret as described casts a shadow that is not the one the mathematics uses.**
   - *The top of the shadow.* The shaft is « 3 m side, 26,5 m tall ». The edge of its top that faces the wall is 16,5 m from
     the wall, so at 10:00 its shadow reaches 26,5 − 16,5 × 4/3 = **4,5 m** up the wall — above the wall's 4 m — not 2,5 m.
     E at 2,5 m is the shadow of a POINT 18 m away: true only if the minaret ends in a point S above its centre and nothing
     of it rises above the ray through S (at 1,5 m from the axis, no higher than 24,5 m). A drawn shadow « exact » for the
     shape drawn would not end at E; a shadow drawn at E under a flat-topped shaft would be false.
   - *The foot.* « K قدمها، والقمّة S فوق K مباشرة »: under the top of a 3 m shaft is the CENTRE of its base, inside the
     building. His tape cannot start there, and the shadow he sees on the street starts at the shaft's face, 1,5 m further.
     Lesson 1 taught him exactly this (the pyramid's half base).
   *Smallest correction* (numbers CLEAR in the bank script): the shaft stops under 24,5 m (its balcony at 23,2 m is its
   head), a thin lantern ends in a POINT S at 26,5 m; the law (P1) computes the shadow's outline from the whole silhouette
   and its test asserts that the highest shadow point on the wall is E. For K, either he measures face → wall **16,5** and
   the shaft's side **3**, and writes KW = 16,5 + 1,5 — the tool lesson 1 gave him, a real decision — or a doorway lets the
   tape start at a marked K on the axis. Say which; the first is the better mission.

**2. BLOCKING — §2.3 and §3.1 « the hands »: how he reaches and chooses a thing is not designed.** §2.3 says « the robot does
not walk (the isle's rule) »; the hands say « E on a marked point: the stick's foot, its top, K, W, the shadow's tip, a
stair » and « he taps a triangle on the set ». With a robot that does not walk, nothing says how a marked point is chosen:
a click in the 3D view (a ray-cast pick: not in K1–K5), a cursor that cycles through the points, or one button per tape in
the act bar — which is a menu, and then he never « decides what to measure » (§1.3, gesture 1). And the path dictates each
measure in order (steps 3 to 6), so even the order is told. This is the heart of the prototype; it also decides K2 and K3.
   *Smallest correction*: one paragraph and its delta. Recommended: **Zero WALKS in the set** (the runtime walks everywhere
   else; the pyramids world's take-with-E, slide, let-go is the gesture the owner already validated): the things he may
   take are LIT (`play.md` §1), E takes the tape at the point where he stands, ← → stretch it, E ties it. Steps 3 to 6
   become ONE free step — « قس ما تحتاجه لحساب الارتفاع » — whose `ready` is the needed measures (as the model's `tries`),
   with the 17:00 visit his own choice. If the owner's word is « no walking on the isle », the page must say so and design
   the pick.

**3. BLOCKING — §2.3: Amina is not in the scene, and the owner named her.** His words list « الشمس، الظلّ، المئذنة، أمينة »
as the elements to build; v4 puts her in the card and the bubble and lets Zero act (« no person is drawn in 3D »). The
design decides this against his sentence without asking him. `CLAUDE.md` forbids a person drawn LOCALLY, not a person in
the scene.
   *Smallest correction*: Amina stands in the yard as the shared character — `KidFigure` on an upright panel that faces the
   camera (the kit's own figure, no local drawing), holding the stick; Zero is the student's hand beside her. The same for
   the farmer and for Rim. Or the question goes to the owner BEFORE the build, in those words. Not after he plays.

---

## 3. Conditions on mission 1 (into the page with the three above)

4. NOTE — the page is not yet enough to code mission 1. Missing: the instruction (`ask`) of every act step, in Arabic; the
   act bar's labels for taking and tying the tape; the format of a measured datum (one example is given); the hooks
   (`data-ms-*` of the act bar, the reading, the tied state, the verdict of his ray: on E · the wall's foot · the street ·
   above); what the half-way save holds. The paper steps 7 to 14 have their sentences (the built `minaretShadow.js`, read:
   none gives an answer, no right option stands out by its form).
5. NOTE — two things are still told that the scene could let him DO, with pieces that exist:
   the model copy's « أنقل مثلّث العصا حتّى ينتهي ظلّها في E » (lesson 1's slide; `scenery.js › makeGhostStick`) as an act
   before step 8 — he SEES the triangle SLE and the parallel instead of tapping one of three; and « $KLEW$ مستطيل » (step 9's
   sheet): a level string from E to the minaret gives L.
6. NOTE — the tape is refused on the 17:00 shadow (« على السطوح »), so the choice of the hour (step 7) has only one
   measurable shadow behind it. It stays a real choice between his two stick shadows; say in the page that this is intended.
7. NOTE — what the owner is told he is judging: the hands (reaching, the tape, the dial), whether measuring feels like
   solving, Amina in the yard, the built verdict (his ray on E) — not the art, not missions 2–4.
8. NOTE — the stick's lit spot must lie outside the minaret's shadow at both hours; the law checks it.

## 4. Conditions on missions 2–4 (before their briefs)

9. NOTE — §3.4, mission 4: **the board is opened at step 5**, while the paper says « قبل أن تفتحها تريد أن تعرف ». From
   then on AB, OI and the height are in front of him: he measures ID with the tape at step 8, so a tape that refuses OI or
   IJ refuses what it could plainly do — the rule « what he cannot reach is the unknown » is broken, and the plumb line is
   a decoration for a length he then computes. *Correction*: the board stays folded until his number for (ج) is typed;
   ID = 25 comes from the leaflet's 50 (the isosceles step, as v3); ONE opening then judges (ا), (ب) and (ج) together (the
   level, the tape under the board, the tape to the floor); it is folded again for (د).
10. NOTE — §3.4 (د): « opens until the feet are 50 cm apart » with the pin moved is a different triangle (61, 65, 50) from
    v3's (O fixed, C₂ at −11): the law must define the stop and compute the tilt from it. The conclusion holds either way.
11. NOTE — §3.2 step 14: three pieces of 4 m are 12 m for a pipe of 9: the set must show the cut (the last piece sawn), or
    the pipe passes the far slot by 3 m. §3.2, the set-square « laid at S against the edge »: S is 4,8 m from the edge — he
    slides the square ALONG the edge until its arm passes through S (an act with a visible target), which gives H.
12. NOTE — §3.3 step 12: « a jug with the classmate's volume overflows the cover's volume » is a second, invented object.
    The classmate's cake itself (radius 30) built on the tray is wider than the cover's base (20): the scene says it at once.
13. NOTE — every mission: the named person (the farmer, Rim) as defect 3.

## 5. The engine, and what the pyramids world already has

| v4 delta | Already in the tree | Advice |
|---|---|---|
| K4 the slide | `gestures.js`: `slide` (any direction, vertical too), `slideStep`, `slideTap`, `tied`, the held-key ramp `knotRate` | move to the kit with a step size, as v4 says — `knotsOf` rounds to whole knots today: the step touches `knotsOf`, `slideTap` and `tied`. 90 lines is honest. The French copy of the world needs the same move |
| K5 the tape, the string, the shadow, the sun | `scenery.js`: `makeKnottedRope`, `makeTape`, `makeStake`, `makeStick`, `makeRay`, `makeGroundShadow`, `makeLabel`, `makeRightAngle`, `makeGhostStick`; `logic.js`: `shadowTip` (exact), `sunVector`, `labelScale`, `frameDistance` | import them; new are only the shadow UP A WALL and the sun disc. 170 lines is honest, perhaps generous |
| the two views | `topView.js › topFrame, declutter` | import, do not « port » |
| the sun between two hours | `nilePyramids/Game.js`: `sunDir()` switching on a flag (`SUN_PLATEAU` / `SUN_NOON`), `toNoon` | the same pattern in the set; `missionIsle/Game.js` already overrides `sunDir` |
| his height built and judged | stage 5's flight: Zero rises to his h — apex · below · above (`order('flight')`) | the same verdict shape for « his ray: on E · below · above · on the street » |
| S1 the minaret set, 460 | — | short: the silhouette's shadow on the ground, up the wall and on the roofs at two hours, the houses, the plaque and stair, the marker and its ray, the classmate's minaret, the lit balcony — nearer **600–700**. With walking (defect 2) K3 grows too. The prototype is nearer **1 500–1 700** lines of source than 1 220 |

**Mission 1 in the pyramids world instead?** That world now hosts other lessons' stories on a stage's ground (`story.ground`:
points, stakes, judged slides, `game.buildOn`, `mission.build / verdict`), with Zero walking, the rope taken with E, the top
view and the stage-5 sun. A minaret on the plateau would get the hands for free. Against it: the paper, « ورقتي », the plan,
the choices and the classmate's copy are the MissionRunner's, which that world does not mount; its rope counts whole metres;
its `Game.js` is 2 705 lines shared with France; and missions 3 and 4 (a table, a floor, in centimetres) have no place on
the Nile's bank. **Advice: stay on the isle, but bring the pyramids world's HANDS there — Zero walks, takes with E, slides —
rather than a bar of buttons under a fixed camera.** A bar of buttons is the « illustration with sliders » v4 itself refuses
for 2D.

## 6. Mission 5 removed; the audit of unit 1

14. NOTE — removing the bank card is right under « all exercises of all lessons »: a sheet in exam form cannot be built, and
    the sitting keeps it. Two consequences to write: the missions are never evidence, so the lesson's `finished` (four
    missions) is reached with NO evidence at all — say what the home shows until a sitting is sat; and `CLAUDE.md` still
    says « three missions … ».
15. NOTE — the audit of `wadiya-idmajiya-aadad` is fair and matches the code (`bem2022.js`: he types, the depot builds; the
    data are underlined in the text; mission 3 is a sheet). But `LESSON_V2.md` now says « the unit-1 lesson is the model
    (its crates and lots are handled on the isle) » while the audit finds it half-built and its third mission failing the
    rule: the two sentences cannot both stand. The owner is told, and the contract's sentence is corrected.

## 7. Checked and found right

- For each mission the cast covers every THING the statement names (people apart): the sun, the rays, the shadows, the
  minaret, the wall, the stick, the stairs; the canal, its banks, M, N, S, the sight lines, the pipe, the pieces; the cover,
  the mould, the cake, the cut; the legs, the pin and its holes, the floor, the leaflet.
- No point is placed by an alignment nobody sees: the sight lines are drawn strings, E and F are stakes already standing,
  H comes from a set-square, I from a plumb line. No length is typed blind: each comes from a tied tape, an object read, or
  an equality he wrote. The refusals are honest in missions 1–3.
- The scenes' numbers are consistent: the two hours give the stick and the top the same ratio; the canal's points are
  aligned as drawn; nine rings leave a gap and ten pierce; the legs are a butterfly with k = 3/5.
- Mission 1 is the right prototype: it is the owner's own example and it exercises every shared piece (K1–K5).

## 8. What could not be checked

- Anything played or in pixels: nothing of v4 exists. The sizes in §5 are estimates against the pyramids world's code.
- v3's full tables (in git history only): the paper steps were checked on the built `minaretShadow.js` for mission 1 alone.
- Lessons 2 and 3's final numbers against this lesson's; lesson 1's groups.
- The sun's azimuths against a real June day in Algiers (only the elevations were checked, at the second reading).
- Whether `KidFigure` can stand on a panel in the 3D scene without a new delta (defect 3's correction): not tried.
