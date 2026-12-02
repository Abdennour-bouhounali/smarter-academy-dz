# Unit 9 « خاصية طالس » — the final cleanup and polish pass (2026-11-29)

Alone in the tree, dev server :5198, 1366×768, one walk at a time. Nothing committed (last checkpoint `6af81200`).
Screens: `/tmp/claude-1000/-home-abdennour-Projects-smarter-academy/8bec837f-11b4-4da7-8d9e-65101e29bd52/scratchpad/x5/`.

## Part A — the repository checks

| Check | Final line |
|---|---|
| `lessonPack.test.js` | 4 passed (the comments in `kit/authoring/test/suites.js` and `lessonlab/LessonLab.jsx` no longer name a lesson) |
| `check:unused` | ✅ Nothing new is unused: 6515 files read, 2 kept on purpose, 549 still in the baseline (KEPT unchanged) |
| `check:unreached` | ✅ No dead file: 4992 files reached from main.jsx, 6 kept on purpose |
| `check:lessons` | validators: **Strict validation passed** (the 156-min error gone, 5 warnings, none of unit 9); the chain then stops at `check:textbook`: 3 ✗ of **`hisab-judhur`** (unit 2, untouched here — pre-existing). `activation-drift`, `learning-net`, `year-calendar`, `compass-index` run by hand: ✅. `check:entry-budget` NOT run (a build) |
| `lint` | exit 0, no message |
| `check:format` | All matched files use Prettier code style! |

The 28 unused exports: `nilePyramids/logic.js` `JUDGED`, `wrongSide` (export removed), `groundFit` → `nilePyramids/test/groundFit.js`;
`stake.js` `MODES`, `PREDICTS` (export removed), `APART_MIN` stays in `stake.js` (now used by `StakeMirror.jsx`);
lesson 2: `carry` deleted (the tests judge with the WORLD's `carryFact`), `gapOf` (a float helper inside `story.test.js`),
`CASES` deleted (used by nothing), `isInteger` re-export removed, `RIGHT_KNOTS` / `INQUIRIES` inside their one test,
`RIGHT_POINTS`, `PLANT_ROUNDS`, `EXTEND_ROUNDS` → `aksiya-talis/world/test/oracle.js`; lesson 3: ten unused re-exports
removed from `math.js`, `RIGHT_MISSION` → `inshaat-talis/world/test/oracle.js`. `_unit/moduleContext.js`,
`_unit/prepDiagnostic.jsx` deleted; `_unit/unitMeta.js` keeps only `PRINT_SUBJECT` (the routes); `prepDiagnostic.test.js`
kept (it tests the configs, not the deleted file — as unit 1 did).
Lesson 4's modules: 6 · 8 · 8 · 8 · 9 · 7 · 6 · 10 · 12 = 74 min (modules 0, 7, 8 = 28 against the catalogue's 31, the
model's scale); the missions' 20/25/25/30 stay mission data (comment in `lesson.config.js`). **A choice: the owner may
prefer other shares.**

## Part B

6. **Nile dialogs light** — `nilePyramids.css « THE WORLD'S DIALOGS »`, scoped `data-gameworld='nile-pyramids'`: the
   mission card and box at noon (`Card tone="np-sheet"`, 46rem, padding given back to the thick frame), and — seen on screen,
   also navy — the order card, the END card and the practice result. Warm blurred veil. Lesson 3's verdict figure: names
   placed (`story.js › missionVerdict` `labels`), tested on six answers (`figureQuality`). Lesson 2's card: « F » sat
   between its point and D → `labels`. The wider card also fixed lesson 3's line 2 broken into word columns (seen by eye
   in the walker's own screenshot). Left: the HUD chips and the objective banner stay the kit's dark (all worlds).
7. **Knowledge map** — `knowledge.css`: mistake, guide, locked and gold cards opaque (tint on the sheet's ground). Seen
   on lessons 2, 3 and `bahth-pgcd` (trainer walk `01-know-full`).
8. **Ratios** — the kit renders through MathText the forge's frame, its last-step facts (in their own inline box: MathText
   runs had stacked under `.rf-fb > span`), the tablet's own rule and a memo's trap. Lesson 2: frame/rule of 🧭
   `$\dfrac{OC}{OA}$ و $\dfrac{OD}{OB}$`, 🔁's sealed rule (`tex` on its tiles), the trap `$\dfrac{CD}{AB}$`. Lesson 3: ⚖️ frame and
   rule `$\dfrac{MA}{MB} = \dfrac{p}{q}$`, three facts `$\dfrac{KR}{KT}$`, two 📏 facts, the trap and the summary, the mission
   line `BS/BC` a printed fraction. **Kept plain: tiles and chips** (a built fraction does not hold in a two-line tile at
   12 px). Lesson 1 (not in the order) still writes « SE/SA » in its tiles and frame.
9. **Lesson 2 trainer** — `trainer.js › nameSides`: each name takes the side clear of every length, name, point and line;
   test over every figure × three shapes (it fails without the fix: 6 figures). Six draws looked at: clear. **X2** — the
   mirror keeps its scale when shrinking would put the lines under `APART_MIN` and writes « يلتقيان على بعد 140 م من O،
   خارج الورقة. » (`StakeMirror.jsx`); test on every meeting case. Looked at in a static render (the walk does not shoot
   that instant).
10. **Lesson 4 copies** — the classmate's sheet and the order under it are close-set (`mission.css`, `.ms-review`): about
    35 px more for the figure. Walks green; not measured on screen afterwards.
11. Looked at: titles, tablets, top views, buoys (bare calculations), end cards, knowledge maps, two sitting sheets each,
    revision pages (arcade and print sheet), lesson homes; lesson 4's endless levels 2→8 (a temp script, all ≥ 18 px, no
    overlap, no letter). **Not fixed**: the revision arcade (`features/revision`, outside this pass's files) overflows the
    window to the left at 1366 for lessons 2, 3, `bahth-pgcd` and `tayin-pgcd` (scrollWidth 1573–1670): its head row and a
    fourth card are cut; it is also night-blue. The title « الأهرامات » has the 3D dock sign « حقل النيل » behind it (3D).
    The teacher's memo page: `missionLesson` (memo door present, NO DEFECT); the memo page itself not opened.

Coordinator's additions (lesson 3, 🪢 R1): the knots « 6 » / « 7 » under [AB] — the second one row lower on a leader, each
turned away from the other (`ConstructSand.jsx`); the question « أين يقع $M_1$ حيث يقطع المستقيمُ المارّ بـ $P_1$ القطعةَ
$[AB]$؟ » → « أين يقطع المستقيمُ المارّ بـ $P_1$ القطعةَ $[AB]$؟ » (`constructText.ar.js`, its test). Both seen on
`l3-story6/07-forge1-divide-predict.png`: one line, « 6 » and « 7 » apart.

## Walks (final runs, after every change that touches them)

| Walk | Line |
|---|---|
| talis-hisab-atwal story / hub | 1447 ok, 0 FAIL · 275 ok, 0 FAIL |
| aksiya-talis story / hub / trainer | 976 ok, 0 FAIL · 225 ok, 0 FAIL · 598 ok, 0 FAIL |
| inshaat-talis story (last, after 🪢) / hub / trainer / board / launch / sitting | 1099 ok, 0 FAIL · 252 · 930 · 230 ok, 0 FAIL · PASSED · 2171 ok, 0 FAIL |
| wadiya-idmajiya-talis minaret / canal / cake / ironing / home | 69 · 78 · 87 · 95 · 29 ok, 0 FAIL; endless to level 8 no defect; lesson page NO DEFECT |
| bahth-pgcd hub / trainer | 268 ok, 0 FAIL · 488 ok, 0 FAIL |

Lesson 3's trainer, board, launch and sitting ran before the 🪢 text change (the story after it). Lesson 2's sitting not
re-run (its 2 known failures on `l3-009`, unchanged code).

## Unit tests

`vitest` on `common/gameworld`, unit 9, `lessonlab`, `lessonPack.test.js`, `features/revision`: 162 files, 1707 tests, all pass.
New tests: verdict and card names (`figureQuality`), trainer names clear of lengths, every meeting seen in the mirror.
Tests changed to the new screens (never weakened): `plain` → `said` only where the screen now renders MathText;
`describeLimits` counts a formula by its letters, not its LaTeX.

## Documentation

`GAME_WORLD.md` (forge formulas: what goes through MathText, tiles plain; the palette: opaque map cards, the Nile's
dialogs), `defects.md` D69–D80, `trusted.md` (four proven screens).
