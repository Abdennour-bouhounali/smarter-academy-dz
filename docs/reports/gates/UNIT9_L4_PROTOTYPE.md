# Unit 9, lesson 4 — the PROTOTYPE of mission 1 « ظلّ المئذنة », BUILT (2026-11-29)

Design: `docs/reports/UNIT9_L4_WADIYA_IDMAJIYA_TALIS_DESIGN.md` §3.1 (v5.1) **with the owner's corrections of the same
day** — v6: « the student sees the exercise exactly like the exam, with all the numbers, and support that with the world »,
« numbers he is seeing in the exercise will appear also in the world »; v7: « at any moment … turn around the world of the
exercise … just with the mouse » and « the world never blocks the student or guides him with questions … he could
absolutely not use the world and pass all the questions ». Not committed. Missions 2–4, the home, the endless game, the
board and the class test are unchanged.

## What the owner plays

The lesson's world (`…/wadiya-idmajiya-talis?world=1`, or its home → the world) → « المهمّة 1 » → « ورقتي وقلمي أمامي —
أبدأ ». It is two things side by side:
- **The exam, on the paper**: the whole statement (every number); underline the data; tap (ا) (ب); then the hour, KW, KL
  and LE, the equality, KS, the gallery, the classmate's copy, the answer — in order, as on a BEM sheet. Nothing waits
  for the world: a student who never touches it finishes the mission.
- **The world, beside it**: the mosque's yard is live in the middle of the screen. **Drag with the mouse** to turn around
  it, the wheel to come closer — also while typing an answer (the box keeps the focus); « المشهد من البداية » brings the
  shot back. Every number and letter of the statement stands on its thing (3 m, 16,5 m, 2,5 m, 1,6 m, 1,2 m / 2 m, 0,2 m,
  « 116 درجة », K, S, W, E, « ؟ » on the minaret). **« إلى الساحة »** opens it whole: Zero walks (← → turn, ↑ ↓ walk); E at
  the mosque's clock turns the sun to 17:00 and back (every shadow moves; the minaret's leaves the wall for the roofs);
  the tape checks a length (« كما في نصّ التمرين »); the stick's triangle (taken beside Amina) slides along the street (it
  stops at the wall's foot) or along the level string (Zero rises on his board to E, runs the string to the face) until its
  tip lies ON E and the triangle SLE is drawn. **« إلى الورقة »** goes back.
- When he types KS, the world SHOWS it: a light rises in the minaret to his number (written where « ؟ » was) and its 10:00
  ray lands on the wall, the camera closes on E; the paper's check gives the verdict (24,5 → « تحت E … K مركز القاعدة »,
  back to KW).

## Built (lines, without tests)

| File | Lines | What |
|---|---|---|
| `kit/slide.js`, `kit/sun.js` | 69 + 27 | moved from `nilePyramids/`, re-exported there (a `step` per mark) |
| `engine/kidFigure3d.js` | 174 | the 3D child (Amina) in KidFigure's palette |
| `missionIsle/sets.js`, `setParts.js`, `sets/minaret.js` | 12 + 271 + 1 270 | the registry, shared parts, the yard |
| `missionIsle/Game.js`, `MissionIsle.jsx` | + 92, + 36 (diff) | the set host: walking, sun, camera, `sceneMode`, `window.__set` |
| `missions/MissionRunner.jsx`, `SceneHud.jsx`, `mission.css` | + 186 (diff), 156, + 228 | `scene` step, `needs`, `skip`, `back`, the watch after a build, the light skin |
| `<L>/missions/minaretShadow.law.js`, `numbers.js › M1S`, `minaretShadow.js` | 579, + 50, 368 | the law (and the statement's labels), the numbers, the mission |
| tests | `kit/slide.test.js` 4, `kidFigure3d.test.js` 4, `minaretShadow.law.test.js` 17, `minaretShadow.test.js` 12, a SceneHud render test; expectations updated in `world/index.test.js`, `board/board.test.js`, `kit/worldLight.test.js` | |
| walk | `e2e/lib/missions/minaretShadow.mjs` 231, `play.mjs` (`back`, `paperBack`) | |

## Runs (dev server :5198, 1366×768)
- Lessons 1–3 + `nilePyramids` + `kit` BEFORE the move: 88 files, 1004 tests; AFTER: 89 / 1008 (the kit's new test).
- All touched areas at the end (the lesson, unit 1's lesson, `missions`, `missionIsle`, `nilePyramids`, `kit`, `engine`, the
  three Thalès lessons): **111 files, 1197 tests, green**. ESLint and Prettier clean on every touched file.
- Mission 1, final build: **paper only** (`WORLD=0`, the world never touched) **67 ok, 0 FAIL**; **the world played freely
  then the exam** (`VIA_HOME=1`, left at « kl » and taken back) **100 ok, 0 FAIL** — it checks every number and letter of the
  statement among the scene's labels, the view turning while the answer box is open and focused, the hint, the reset.
- Regression, re-run after the last runner change: missions 2, 3, 4 — 78, 87, 95 ok, 0 FAIL; the lesson's home 29 ok, 0 FAIL;
  unit 1's missions 1, 2 and its home NO DEFECT, 0 page errors; lesson 1 `talis-hisab-atwal story` 1448 ok, 0 FAIL.

## Differences from the design, and why
See the design page « As built ». Above all: **the owner's v6 correction** removed the free measuring step and the
« missing thing » sends; the statement is whole; the world carries the same numbers; the tape checks, never gives.
The bank card is kept (the home was to stay as it is); the top view and the French copy of the move are not built; the
board's memo still has v3's mission-1 numbers.

## The judge's eyes (screens looked at, the two final runs at 1366×768)
- **Strong**: the triangle on E (S–L through the minaret, the string, the dashed ray S→E, ∥ marks, the ghost at E); the wall
  at 10:00 (the 3 m band to 2,2 m and the spire's spike to E, with « 2,5 m » on its dimension line); the landing close-up
  beside the paper (the green dot on E); the statement's numbers in light labels on their things; the high shot of the
  sweep from 10:00 to 17:00.
- **Correct but plain**: the yard (a flat white mosque, houses as boxes); the far shot puts the minaret's top under the
  instruction; the 17:00 shadow on the roofs is subtle.
- **Weak**: from some angles of the orbit the labels crowd (« 16,5 m » half under « 116 درجة », « 1,2 m » under « أمينة »);
  Amina is small and reads as a purple head on a teal cone from behind (her hijab reads from the front); the gallery's
  light at 23,2 m is reached by the camera slowly (the screenshot caught it on the way); the hoverboard rise reads as Zero
  floating by the wall — whether it reads as « he rises to tie the string » is for the owner.

## Not verified
Played only by the walks (Zero PLACED at lit points by the dev handle; keys and mouse pressed as a student): a free walk
with the keys round the whole yard was tried in parts only; the orbit with a real mouse wheel only in the walk; a weak
machine; a touch screen (no orbit by finger); the 30 minutes.
