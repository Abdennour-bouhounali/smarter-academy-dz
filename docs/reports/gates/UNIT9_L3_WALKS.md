# Unit 9, lesson 3 `inshaat-talis` — the walks (2026-11-29)

Alone in the tree, dev server :5198, `E2E_SIZE=1366x768`, one walk at a time. Out dir:
`/tmp/claude-1000/-home-abdennour-Projects-smarter-academy/8bec837f-11b4-4da7-8d9e-65101e29bd52/scratchpad/x3/`.
Command: `E2E_BASE=http://localhost:5198 E2E_SIZE=1366x768 node apps/web/e2e/lesson.mjs <id> <part> <out>`.

## Final lines

| Part | Line | Out |
|---|---|---|
| inshaat-talis story (first run) | 990 ok, 14 FAIL, stopped at BC (`s1`) | — |
| inshaat-talis story (last, after every change) | 1100 ok, 0 FAIL, 122 s | `x3/s4` |
| inshaat-talis hub (last) | 251 ok, 0 FAIL, 32 s | `x3/h3` |
| inshaat-talis trainer (last) | 930 ok, 0 FAIL, 88 s | `x3/t3` |
| inshaat-talis board | 230 ok, 0 FAIL, 16 s | `x3/b3` |
| inshaat-talis launch | 181 ok, PASSED, 28 s | `x3/k1` |
| inshaat-talis sitting (once) | 2171 ok, 0 FAIL, 183 s | `x3/q1` |
| aksiya-talis story (after) | 975 ok, 0 FAIL, 72 s | `x3/l2s` |
| talis-hisab-atwal story (after) | 1446 ok, 0 FAIL, 113 s | `x3/l1s` |

The board, launch and sitting were not re-run after the last changes (tablet ⚖️ and 📏 wording, which the board's
green run already carried; the trainer's fan figure; Prettier). The resume inside forge 1 (D54) now passes.

## Defects, and their fixes (C = code wrong, W = walk wrong)

1. **C — facts card of `ratio` and `fourth`: one formula `\quad`-joined (« MA = … \quad MB = … \quad MA/MB = … »)**, flagged
   broken across two lines; `c/x` drawn as a fraction of a fraction. Three formulas joined by « ، »; `c/x` one number
   (`lenOver`); the record card stays above the facts; the verdict says the record's ratio (`ratio.offRatio`)
   (`InquiryConstruct.jsx`, `constructText.ar.js`).
2. **C — forge ⚖️'s attack pushed the forge off the window** (title at y −9, button cut): the mirror's figure stood 420 px
   tall. `construct.js › RAY_V` 37° (4-3-5) for the mirror's `ratio` figure; mirror facts one per line; the attack
   shortened (`\tfrac` record, the marks counted once, no « ماذا تقول قاعدتك؟ » there) (`constructParts.jsx`, `forges.js`).
   Then the mirror's lengths read 11,4 px: `ConstructMirror` sets `--np-fig-k` from `sheetFigure` like the world's `Mirror`.
3. **W — the register's `between` row** (« 27<BC<28 » is not a number): the walk now checks « 27 < BC < 28 »
   (`worlds/nilePyramids.mjs`). **C**: that row wrapped into four pieces with « م » and « الحبل يقرأ » in it: no unit, no
   « by » (`Game.js`).
4. **W — « the last step's figure is drawn »**: the kit lays the slot whenever the world has a `UseFigure`; for a
   `construct` case it draws nothing. The empty slot is now a NOTE (`lessonWalk/forge.mjs`); each last step was read
   on its screen and can be answered from it (🪢 P-names are the experiment's, ⚖️ RT/K/L in its question, 📏 the sealed
   rule's frame above it names O, C, D, E).
5. **W — launch scenario `'one'`** → `'pair'` with both tools (descriptor).
6. **C — mission card**: options « بعد $C$ » raw (ChoiceToken is plain text) → `ltr()`; lines 2 and 5 wrapped into
   columns of two words → shorter lines and sides « جهتين / جهة واحدة »; the verdict figure at 8,5 px → it takes the card's
   width in place of the lead (`np-card__fig--wide`, floored) (`story.js`, `NilePyramids.jsx`, `nilePyramids.css`).
7. **C — sand (eyes, not machine)**: divide's knot numbers collided with the parts' lengths (hidden once the world
   writes the parts); the set-square on (AB) covered them (now at 0,72, on the ray's side); the garden's « العقدة 10 »
   left the sand (written inside the plan); « √41 » drawn « 41√ » (SVG numbers `direction="ltr"`); fourth's guess chip
   said « الحجر » (`stages.fourth_guess` « العقدة ») (`ConstructSand.jsx`, `InquiryConstruct.jsx`, `constructText.ar.js`).
8. **C — 📏 log heads « · b = 6 · a = 7 » broke with a « · » leading the line** → three formulas glued by no-break
   spaces to « ، » (`forges.js`).
9. **C — hub map**: « رمال الهضبة » over ⚖️'s name → K2 at [21, 47] (`practice.js`). **Lab door opened on the platform's
   first lesson's tool** (a lesson with no tool of its own) → the nearest earlier lesson's (`lessonlab/LessonLab.jsx` —
   shared lab code, said loudly).
10. **C — knowledge map**: first card cut by the map's top → rows 9/26/43/60/77/94 (`knowledge.js`).
11. **C — trainer fan**: « 84 » (AB) on « M3 » when k/n = 1/2 → no length on [AB], the question writes it (`trainer.js`).
12. **C — board naming cards of ⚖️ and 📏 overflowed** → tablets shortened, ⚖️'s line fractions `\tfrac` (`tablets.js`).
13. **C — the 🪢 rule « …، مع على نصف مستقيم… »** rewritten (below). `limits.test.js` now checks the forges.

## Texts shortened (old → new)

- 🪢 rule: « تنقسم [AB] إلى n قطع متساوية عندما <lines>، مع <steps>. » → « … عندما <lines>، بعد أن نعقد <steps>. »
- a1 « على نصف مستقيم مساعد n خطوات متساوية، بأيّ فتحة » (47) → « n خطوات متساوية على نصف مستقيم، بأيّ فتحة » (41)
- a2 « … طول قطعة واحدة من [AB] » → « n خطوات فتحتها طول قطعة من [AB] » (31)
- b1 « نصل العلامة الأخيرة بـ B، ومن العلامات الأخرى موازيات لهذا المستقيم » (67) → « نصل آخر علامة بـ B، ونرسم من غيرها موازيات له » (45)
- b2 (70) → « نصل آخر علامة بـ B، ونرسم من غيرها عموديات على (AB) » (51); b4 → « نصل العلامة قبل الأخيرة بـ B، ونرسم موازيات له » (46)
- c1 « p علامة من A و q علامة من B، بالفتحة نفسها » → « p من A و q من B، بفتحة واحدة » (28)
- s1/s2 « … لنقطة بين A و B، وفي … لنقطة خارج [AB] » (66) → « في جهتين مختلفتين لنقطة داخل [AB]، وفي الجهة نفسها لنقطة خارجها » (63)
- ⚖️ attack 175/173 → 145 max; 📏 rule 155 → 76 (« نصل E بـ C، والموازي يمرّ بالأخرى، و x هو OF — حيث OC = a و OD = b و OE = c »);
  📏 question 148 → 137 (« ثمّ h وتر مثلّث قائم ضلعاه 6 و 15: ابنِ 4/7 h »); 🪢 rules 142, ⚖️ 145.
- Tablets ⚖️ and 📏 (board card), mission lines 2/5 (« لتعيين S دون قياس: … علامات على الموازي من B و … على الموازي من C، في » → « S دون قياس: … علامات من B و … من C، في »).

## Limits proven on screen (this lesson's `limits.test.js › limits`, not raised in the kit)

Tile ≤ 70 (two lines, `13-forge1-tiles`, `35-forge2-tiles`); chip ≤ 75 (two lines in the frame, `37-forge2-refuted`); a
last step of 5 lines written one at a time (`18`, `40`, `60-…-use-wrong`). Measured now: tiles ≤ 63, chips ≤ 72.

## Screens looked at

Story: 06–11 (divide), 13, 15, 17, 18, 26–33 (ratio), 37, 39 (before/after), 47–55, 59, 60, 64/65 (mission before/after),
99-STOPPED. Hub: 06 (lab before/after), 08, 12, 18. Trainer: 01 (map before/after), 08, 10, 23, 26, 33, 39, 41, 42, 49,
57. Board: 02, 09, 11 (before/after), 13, 17, 18. Launch: 01, 02, 04, 12. Lesson 2: mission built. Not looked at: the
title, the legs, tablets, top views, end, sitting sheets, lesson 1's screens.

## Still unsure / open

- The mission card is still the kit's navy glass (as in lesson 2); its verdict figure is crowded near B (F, S, T).
- Edges of the knowledge map are drawn across the translucent mistake/example cards (kit; lesson 2 too).
- The forge frame texts « MA/MB = p/q » are letters with a slash in plain text (the walk's p/q rule passes on letters).
- `trusted.md`'s kit row for the forge keeps tile 32 / chip 54: the larger limits are this lesson's own override.

## Unit tests

`npx vitest run` nilePyramids, kit, lessonlab, launchkit, the unit's three lessons: 113 files, 1214 tests, all pass.
ESLint clean, Prettier clean on every touched file.
