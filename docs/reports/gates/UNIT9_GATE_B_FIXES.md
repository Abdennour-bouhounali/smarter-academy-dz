# Unit 9 — the fixes of GATE B (lessons 2 `aksiya-talis` and 3 `inshaat-talis`) — 2026-11-29

Worktree `.claude/worktrees/agent-aedf3526d378ab8ab`, branch `worktree-agent-aedf3526d378ab8ab`, from `184d1b99`
(`feat/thales-pyramids`). Walked at 1366×768 on its own server (:5196). Screenshots:
`/tmp/claude-1000/-home-abdennour-Projects-smarter-academy/8bec837f-11b4-4da7-8d9e-65101e29bd52/scratchpad/x6/<part>/`.

## Lesson 2 — blocking

| # | Fix | Files | Seen fixed |
|---|---|---|---|
| B1 | A proof's lines one under the other in reading order, right-aligned; the printed words of a line never wrap; only the line's LAST choice (the reasons) may lay its options on two rows. Line 1 shortened (« النقط E ، K ، G و F ، K ، H في استقامية، [الترتيب] »). The last step's figure drawn at 14 px labels (was 12) | `kit/ruleForge.css`, `aksiya-talis/world/forges.js`, `nilePyramids/figure.js` | `l2-story/story/25-forge1-use-wrong.png`, `26-forge1-use-right.png` |
| B2 | 🧭's verdict line on ONE row « إذن (MN) [لا يوازي · يوازي] (BC) ، لأنّ [the reasons] »; a whole side « AB = 41 » written OUTSIDE its line beyond its pieces' lengths (`labelGap`, new in GeoFigure) — never across (MN) | `kit/ruleForge.css`, `components/geoFigure.js`, `components/GeoFigure.jsx`, `nilePyramids/figure.js` | `l2-story/story/50-forge2-use-wrong.png`, `51-forge2-use-right.png` |
| B3 | The boat's « ready », « over » and pause cards are Nile sheets (papyrus, sandstone frame, dark ink) — the kit passes the world's skin to them | `kit/GateRunHud.jsx`, `nilePyramids/nilePyramids.css` | `l2-story/story/29-leg-1-ready.png`, `32-leg-1-over.png` |
| B4 | The trainer's figures: a whole length that holds the other stake is written with its NAME, one label further out (« IJ = 56 », « IL = 28 »); a unit test says so for every figure family | `aksiya-talis/world/trainer.js`, `trainer.test.js` | `l2-trainer/trainer/` (burhan / madbuta questions) |
| B5 | « من المرسى السابق »: one short line a canal (« القناة الأولى: AM = 35 ، AN = 56 — توازي الضفّة. »), the plateau's two lines the same way; the « E » bubble never stands on that card nor on the register (kit) | `aksiya-talis/world/story.js`, `kit/WorldRuntime.js` | `l2-story/story/33-workshop-arrive.png`, `57-plateau-arrive.png` |

## Lesson 3 — blocking

| # | Fix | Files | Seen fixed |
|---|---|---|---|
| B1 (the owner's question) | « ضع حافّة الكوس على: » then « (P₇B) » / « (AB) » (the round's letters); hovering or focusing a choice lays the set-square with its edge on that line (`data-cx-preview`); once chosen it SLIDES along a ruler on [AP₇] through each mark, drawing the lines (`data-cx-slide`, `data-cx-slid`). ONE edge rule for both: the edge on (AB) draws parallels to (AB), which never cut [AB] (the tile b2 now says so) | agent: `nilePyramids/ConstructSand.jsx`, `InquiryConstruct.jsx`, `constructDivide.js`, `constructText.ar.js`, `inshaat-talis/world/forges.js` | `l3-story/story/08-forge1-divide-square-base.png`, `09-…-square-join.png`, `10-…-slid.png`, `14-…-reopen.png` |
| B2 | 📏 `fourth`: a record card on every stage (« المطلوب: x حيث a/b = c/x » and « a = 15 ، b = 13 ، c = 12 »), the ropes labelled « a = 15 »… on the sand | agent: `InquiryConstruct.jsx`, `ConstructSand.jsx`, `constructText.ar.js` | `l3-story/story/60-…-join.png` → `62-forge3-fourth-read.png` |
| B3 | The tiles in a stable order of their own in EVERY forge (`kit/forge.js › tileOrder`: a seed from the forge's key and the column's id; the right tile never first in all columns); walks find tiles by id. Test over every v2 lesson's forges | `kit/forge.js`, `kit/RuleForge.jsx`, `kit/tileOrder.test.js` | `l2-story/story/20-forge1-tiles.png`, `l3-story/story/18-forge1-tiles.png` |
| B4 | The boat's cards: as lesson 2 B3 | (same) | `l3-story/story/27-leg-1-ready.png`, `30-leg-1-over.png` |
| B5 | The verdict's figure: no length on (AC) any more, the marks' ends E, F, G, H unnamed; under it one sentence a point: « من S قناة توازي (AB) إلى T: AT = 21 ، TC = 6. » (`mission.verdictReads`) | `inshaat-talis/world/story.js`, `story.test.js`, `nilePyramids/Game.js`, `NilePyramids.jsx`, `nilePyramids.css` | `l3-story/story/80-…-1-verdict.png`, `82-plateau-mission-2-verdict.png` |

## The main session's other decisions

- **Buoys of lesson 2**: a fact writes the two fractions he compared, each reduced (« مع 17 في الخانة: 28/44 = 7/11 و 17/11. »), never « الجداءان مختلفان »; a test forbids « الجداء » and « × » in those facts (`aksiya-talis/world/run.js`, `run.test.js`; `l2-story/story/31-leg-1-fact.png`).
- **Title and end, per lesson**: lesson 2 and 3 carry their own `subtitle` and `end.text`; the world's end no longer says « هذه نسخة أولى من العالم »; « الإختبار » → « الاختبار » (`kit/text.js`). `l2-story/story/01-title.png`, `63-end.png`, `l3-story/story/01-title.png`, `83-end.png`.
- **Rounds where he only predicts** (`given` / `keep`): the lead says what is built and asks (`l3-story/story/15-…-keep.png`, `16-…-given.png`, `39-forge2-ratio-given.png`).
- **⚖️**: the marks' count at the end of each run, the apprentice's openings « 5 × 2 », « 4 × 3 », rings apart; log cards carry « بين A و B » / « بعد B »; a log taller than its panel now says how many older lines left it (« ↑ 3 », kit). `l3-story/story/38-…`, `39-…`, `44-forge2-tiles.png`.
- **The revision page**: fits 1366×768 (its root column no wider than the window; the head wraps), light by default, dark kept as his choice (`features/revision/`, `REVISION_PAGE.md` §4). Measured: page width 1573–1670 → 1366 on the four lessons. `x6/revision/*.png`.
- **Walk shots added**: 🪢 join, square (preview on each choice), slid, reopen; ⚖️ guess-2, marks, predict; 📏 hyp-taken, join, pass, read; lesson 2: the stake's prediction (`forge1-plant-3-predict`), every forge's right last step (`forgeN-use-right`, the shared library).

## Notes followed

L2: 4 (« سجّلته في » + the panel's own title), 6 (R4 keeps OD₁ beside OD₂), 7 (« يلتقيان بعيدًا: على بعد 140 م من O »), 12 (half: the count of older lines), 9 (the E bubble). L3: N1, N2, N3, N5, N6, N7, N11, N12 (same card fix), N15, N21, N22, N24 (agent; see its list).

## Notes NOT followed, and why

- L2 1/L3 B3's « per student » shuffle: the order is per forge (deterministic), as the main session decided.
- L2 8 (the camera's verdict view), 10 (heading wording), 11 (crowded experiment lengths), 13–17 (trainer wording, kit-wide sizes, hub band), 18 (two « A »): not in this batch's decisions; each touches the 3D camera, the kit's type scale or other lessons. L3 N4, N8–N10, N13, N14 (GeoFigure has no set-square), N16–N20, N23 (the owner decides), N25.
- A BROKEN attack in lesson 2 cannot be shot: every false rule of its two forges is refuted on his own lines first (the gate's own reading of the tiles), so the mirror never attacks a false rule there.
- Lesson 1's buoys still say « الجداءان متساويان / مختلفان » (`talis-hisab-atwal/world/run.js`): not named by the gate; for the owner.

## Walks (1366×768, one at a time, server :5196 of this worktree)

```
walk lesson-aksiya-talis-story    @ 1366x768: 1009 ok, 0 FAIL, 73 s
walk lesson-aksiya-talis-hub      @ 1366x768:  226 ok, 0 FAIL, 30 s
walk lesson-aksiya-talis-trainer  @ 1366x768:  609 ok, 0 FAIL, 57 s   (after the last trainer fix)
walk lesson-aksiya-talis-board    @ 1366x768:  197 ok, 0 FAIL, 14 s
     aksiya-talis launch                       181 ok, 0 FAIL, PASSED
walk lesson-aksiya-talis-sitting  @ 1366x768: 2290 ok, 2 FAIL, 198 s  (the two known: bank sheet l3-009 — the owner decides; replaced 2026-11-29, LESSON_V2_MASTER_PLAN.md step 27)
walk lesson-inshaat-talis-story   @ 1366x768: 1306 ok, 0 FAIL, 130 s  (after the recall card fix)
walk lesson-inshaat-talis-hub     @ 1366x768:  250 ok, 0 FAIL, 32 s
walk lesson-inshaat-talis-trainer @ 1366x768:  930 ok, 0 FAIL, 88 s
walk lesson-inshaat-talis-board   @ 1366x768:  230 ok, 0 FAIL, 16 s
     inshaat-talis launch                      181 ok, 0 FAIL, PASSED
walk lesson-inshaat-talis-sitting @ 1366x768: 2142 ok, 0 FAIL, 176 s
walk lesson-talis-hisab-atwal-story @ 1366x768: 1487 ok, 0 FAIL, 112 s
walk lesson-bahth-pgcd-story      @ 1366x768: 1062 ok, 0 FAIL, 130 s
walk lesson-bahth-pgcd-hub        @ 1366x768:  267 ok, 0 FAIL, 40 s
```

The lesson-2 story, board, launch, hub, and lessons 1 / bahth ran BEFORE the last two trainer commits (they touch only
`aksiya-talis/world/trainer.js`, walked again after). Unit tests: `npx vitest run src/lessons src/features/revision` —
986 files, 15 451 tests passed.

## Still weak

- The verdict card of lesson 3 is fitted down: its two read lines stand near 16 px.
- ⚖️'s ring labels (« 5 × 2 ») read about 13 px.
- ~~The edge on (AB) no longer stands for the « perpendicular » mistake~~ — fixed in the second batch below.

## Second batch — the fixes `UNIT9_GATE_B_2.md` asked (2026-11-29)

Worktree `.claude/worktrees/agent-abfec5b0ddf232e96`, branch `worktree-agent-abfec5b0ddf232e96`, from `b1756ef7`. Its own
server on :5194 (the real config merged with `server.fs.strict: false`, `hmr: false`, `watch: null`; restarted after
every edit). Screenshots: `/tmp/claude-1000/-home-abdennour-Projects-smarter-academy/8bec837f-11b4-4da7-8d9e-65101e29bd52/scratchpad/x7/`.

| # | Fix | Files | Seen |
|---|---|---|---|
| L2-1 | The « E » bubble and a card: on a fresh server BOTH of the gate's screens were already clean (`l2-before/story/57`, `36`): the x6 pictures most likely came from a server holding old modules. The push itself was fragile (down only, one pass, no bound): it is now `clearOfBoxes` — when the bubble and the instruction, the recall card, a register or a verdict compete for a place, the bubble moves under, beside or above the box, to the nearest place covering none of them, inside the window | `kit/promptClear.js` (+ test), `kit/WorldRuntime.js › placePrompt`, `kit/styles/world.css` (comment), `GAME_WORLD.md` | `l2s/story/57-plateau-arrive.png` (under the card), `36-workshop-plantD2-1-on.png` (beside the register) |
| L2-2 | « ≠ »: with KaTeX's fonts served, the tablet reads « 13 × 24 = 312 ≠ 304 = 16 × 19 ». The lesson was right; the x6 server was not serving the fonts | — | `l2-before/story/51-forge2-use-right.png` |
| L3-3 | The set-square act is « ضع الكوس: » with TWO choices: « حافّة الكوس على $(P_7B)$ » (`join`) and « زاوية الكوس القائمة على $(AB)$ » (`perp`): the perpendiculars to (AB) through the marks, which meet it at s·4/5. R1 with 7 steps of 5 → 4, 4, 4, 4, 4, 4 and 23 (unequal). « حافّة الكوس على (AB) » was REMOVED: its lines never cut [AB], it refuted itself before it was made, and nobody holds it. Tile b2 is back to « نصل آخر علامة بـ B، ونرسم من غيرها عموديات على (AB) » (`square === 'perp'`); it is met in the experiment if he picks it, and ALWAYS by the mirror's second attack: [EF] = 29, six steps of 4, the perpendiculars → 3,2 five times and 13. The prediction loses « لا يقطعها » (every line now meets (AB)). Each case card carries its act (« حافّة الكوس على (P₇B) » / « زاوية الكوس القائمة على (AB) ») so two « حدّ الحقل » are told apart. `forges.test.js` (exactly one rule holds over every fan, both set-squares; every other refuted by a computed case) re-run and passing | `nilePyramids/constructDivide.js`, `ConstructSand.jsx`, `InquiryConstruct.jsx`, `construct.js`, `constructParts.jsx`, `constructText.ar.js`, `construct.css`; `inshaat-talis/world/forges.js`; tests `construct*.test.*`, `constructText.ar.test.js`, `forges.test.js`, `inquiries.test.js`; the walk `e2e/lib/lessonWalk/worlds/nilePyramidsConstruct.mjs` | `l3s/story/09-forge1-divide-square-perp.png`, `13-forge1-divide-unequal.png`, `19-forge1-tiles.png`, `23-forge1-attack.png` |
| L3-3 bis | The preview without a hover: the step opens with the FIRST choice laid on the sand; hover or focus lays the other; when the pointer or the focus leaves, the last one looked at stays; the button whose set-square is shown is marked (violet ring, `data-iq-laid`) | `InquiryConstruct.jsx`, `construct.css` | `l3s/story/08-forge1-divide-square-still.png` |
| L3-4 | The set-square rests against the ruler on the ray: for `perp` it is a 3-4-5 set-square, its long side on the ruler (the ruler on the far side of the ray from (AB)), its right angle on (AB) at the start, its drawing side perpendicular to (AB); it slides along the ruler until that side passes through each mark. `data-cx-rest="ruler"` is checked by the unit test and the walk | `ConstructSand.jsx` | `l3s/story/09-…-square-perp.png`, `10-…-square-join.png`, `11-…-slid.png` |
| L3-5 | « C » of the verdict: placed by `geoFigure.js › clearLabelDir` (of the eight directions, the one farthest from every line and name) and 7 px further out (`labelGaps`, new GeoFigure key); `story.test.js` holds C's name ≥ 9 px from every line on eight cards, the gate's wrong answer included | `components/geoFigure.js`, `inshaat-talis/world/story.js`, `story.test.js` | `l3s/story/81-plateau-mission-1-verdict.png` (wrong), `83-plateau-mission-2-verdict.png` (right) |

**Walks** (1366×768, one at a time, :5194):

```
walk lesson-inshaat-talis-story     @ 1366x768: 1324 ok, 0 FAIL, 140 s
walk lesson-inshaat-talis-hub       @ 1366x768:  251 ok, 0 FAIL, 31 s
walk lesson-inshaat-talis-trainer   @ 1366x768:  930 ok, 0 FAIL, 88 s
walk lesson-aksiya-talis-story      @ 1366x768: 1008 ok, 0 FAIL, 73 s
walk lesson-talis-hisab-atwal-story @ 1366x768: 1492 ok, 0 FAIL, 113 s
```

Unit tests: `npx vitest run` on the kit, `nilePyramids`, `components`, lessons 1–3 — 105 files, 1 254 tests passed.
ESLint and Prettier clean on the files touched (`components/geoFigure.js` is outside the formatted areas and keeps its
style). `check:unused` lists six entries, none from this batch (they were there at `b1756ef7`).

**Not done / unsure**: the board, launch and sitting walks were not re-run (the batch does not touch them). After the
slide the `perp` set-square's right angle leaves (AB) (it slides along the ruler, as asked); the drawn lines still reach
(AB). The `join` set-square is unchanged: its other side lies within 15° of the ray for the lesson's constructions, but
for a steep join (an opening of 9) it would lie across it — `data-cx-rest` then says `across`; no walk builds that.
