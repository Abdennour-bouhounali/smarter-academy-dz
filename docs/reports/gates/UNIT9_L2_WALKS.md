# Unit 9, lesson 2 `aksiya-talis` — the walks (2026-11-29)

Alone in the tree, dev server :5198, `E2E_SIZE=1366x768`, one walk at a time. Out dir:
`/tmp/claude-1000/-home-abdennour-Projects-smarter-academy/8bec837f-11b4-4da7-8d9e-65101e29bd52/scratchpad/x2/`.

## Final lines

| Part | Line | Out |
|---|---|---|
| aksiya-talis story | 977 ok, 0 FAIL, 71 s | `x2/f-story` |
| aksiya-talis hub | 225 ok, 0 FAIL, 29 s | `x2/f-hub` |
| aksiya-talis trainer | 631 ok, 0 FAIL, 59 s | `x2/t20` |
| aksiya-talis board | 197 ok, 0 FAIL, 14 s | `x2/b3` |
| aksiya-talis launch | 181 ok, PASSED, 27 s | `x2/k1` |
| aksiya-talis sitting (once) | 2326 ok, **2 FAIL**, 203 s | `x2/s1` |
| talis-hisab-atwal story (last) | 1448 ok, 0 FAIL, 112 s | `x2/f-l1story` |
| talis-hisab-atwal launch (last) | 181 ok, PASSED, 27 s | `x2/l2` |

Command: `E2E_BASE=http://localhost:5198 E2E_SIZE=1366x768 node apps/web/e2e/lesson.mjs <id> <part> <out>`.
The trainer and board were changed after the story's first green run; the story and hub were re-run last, after every
change. Trainer, board and launch of lesson 2 were not re-run after the final story/hub runs (nothing they draw changed
after their green run, apart from docs).

## Defects found, and their fixes

1. **Resume inside forge 1 stopped the story** (lesson 3 has it too). Proven by the stopped screen (`x2/a1/story/99-STOPPED.png`):
   `Game.js` did resume the forge; the kit's `RuleForge` reopened it on its EXPERIMENT from round 1 (it always does when a
   forge has an `inquiry`), so the tiles the walk expected were not there. Code wrong (leaving must keep what he did, B15):
   `kit/RuleForge.jsx` hands the experiment's result to `game.keepInquiry` and rebuilds his rows from `game.inquiryKept` on
   reopening (optional hooks; an experiment that writes the rule is replayed); `nilePyramids/Game.js` keeps it in its save
   (`inquiries`, dropped at the seal). **Kit change** — lesson 3 gets it; the other worlds keep replaying (no hooks).
2. **The plateau's mission card at 10 px** (five lines one under the other, card zoomed to 0,67) and **its typed numbers
   white on white**. Code: `mission.row` (world: `NilePyramids.jsx`, `nilePyramids.css`) lays the three ratios on one row;
   the stakes' double question split into two lines (one thing a line); input ink in `.np-card` (lessons 1 and 3 get the
   ink fix). Facts renamed « النسبة الأولى … » / « السطر الثاني … الرابع ».
3. **The right mission card left the try-before's sentence on screen** during the finale. Code: `Game.checkMission` says the
   built rope's fact (`story.text.fact.mission.on`). Walk: the finale has no instruction by design; the library now checks the
   world's success sentence there (`worlds/nilePyramids.mjs`) instead of an instruction.
4. **Forge 2's last step: 5 lines, its feedback cut off the window.** Code: three proof lines (the two ratios on one line,
   the two products on one line, the verdict) — `forges.js`; `forges.test.js` 5 → 3.
5. **Log rows broke an equality « OD = » / « 21 »** (B1). Code: no-break spaces in `stakeWords` (`forges.js`).
6. **🔁 tile `where:order` 35 characters** (limit 32). Shortened (commas glued): « O ، A ، C و O ، B ، D بالترتيب نفسه » →
   « O، A، C و O، B، D بالترتيب نفسه ». The lesson's `limits.test.js` now runs `describeLimits` on its FORGES (it passed
   `forges: {}`).
7. **🧭's frame has ONE slot.** Looked at (`43-forge2-tiles`): the frame and the single column lay out well. `PROVEN_LIMITS.slots`
   [2, 4] → [1, 4] (kit test file, walked — not raised blind); `trusted.md` updated.
8. **Hub mind map: « مراجعة » under 🧭's two-line name.** Lesson: positions moved (`practice.js`).
9. **Trainer « برهان » / « عدم التوازي » at 9–11,8 px** (figure above a line of four fractions, then a five-line proof). Lesson
   (`trainer.js`): one ratio a line (figure beside), « لأنّ » ends the verdict's line, reasons shortened and the « converse »
   foil dropped in the trainer (kept in the forge), the proofs' prompts no longer repeat the lengths the figure writes, the
   « not parallel » correction one formula, hints shortened, the « burhan » verdict hint asks for ratios (it said products).
   Also measured: the panel's `Fit` never grows back under ×1.08, so a hint state that overflows by 1 px leaves the
   correction at 11,8 px. Length labels of [VC], [VD] now stand away from the other stake (« 12 » under [UW]).
10. **Board said « قضيب »** (forbidden in the world). Lesson: « خيط » (« حبل » is the world's own word, refused by
    `board.test.js`). **Walk library gap**: `lessonWalk/board.mjs` never read the world's text rules — it does now
    (lesson 3's board is checked too).
11. **Lesson 1's launch « empty bag ».** Not empty: the message is « … (one tool), empty ». The bag held TWO tools, the
    learning net's core `3am.m2.r03` and the new support family `3am.m1.r08` (all three Thalès lessons, probe of
    `planTools`). Walk wrong (written for one tool): both descriptors now `scenario: 'pair'`. Lesson 3 and the integration
    lesson will meet the same two tools.
12. **Lab `rope-cross`: « C » sat on N's ring** (AN = AC − 1). Code: C's letter beyond C along (AC) (`RopeCross.jsx`).
13. Library: `lib/walk.mjs` keeps `99-STOPPED.png` when a walk stops.

## Still failing / unsure

- **Sitting: `l3-009` cannot be sat** — its step q1 is `answerType: "point"` (« حل الجملة x + y = 75 … »: a system of
  equations, not this lesson's content), which the sitting has no widget for; 49 of 50 sheets read. A bank defect for the
  owner (never rewritten), and a missing sitting widget (412 `point` steps across the 4AM banks).
  **Resolved 2026-11-29 (owner: « remove it »):** the sheet was replaced under the same id (10 sheets per level is a hard
  rule of the exam format) by a sheet on the converse of Thalès with rational and choice steps only — see
  `LESSON_V2_MASTER_PLAN.md` §4ter-0 step 27. The sitting walk was not re-run since.
- The kit's `Card` of the mission is still the navy glass (not touched).
- `walk.mjs` was not Prettier-clean before; not in the format lists.
- X2 (lines 21 px apart in the experiment): never drawn in the small mirror (excluded by the forge's builder); its meeting
  is seen at full size only (`38-forge2-extend-3-meet-140`).

## Screens looked at

Story: stopped screen, 07, 16, 19, 21, 24, 38, 41, 43, 45, 47, 48 (forge 2 last step, before/after), 49, 56/58 (mission
card, before/after), 57, 59. Hub: 06 (lab), 08 (map before/after), 15. Trainer: ~12 exam/fix screens and four figure
montages. Board: 03, 14. Launch (lesson 1): 01, 04. Not looked at: the title, the legs' buoys, tablet 1, the top views, the
knowledge map, the sitting's sheets, lesson 1's story screens.

## Unit tests

`npx vitest run` on kit, nilePyramids, lessonlab, launchkit and the unit's lessons: 113 files, 1211 tests, all pass after
the `suites.test.js` limit update.
