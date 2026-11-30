# Unit 9 lesson 4 — the walks of `wadiya-idmajiya-talis` « أدمج تعلّماتي » (2026-11-29)

> **The cut to two missions (owner, 2026-11-29)**: the canal (« أنبوب فوق القناة ») and the ironing board (« طاولة الكيّ »)
> are DELETED with their walks (`lib/missions/canalPipe.mjs`, `ironingBoard.mjs`), and the bank's card (« mission 5 ») with
> its walk in `lib/missions/home.mjs`. The rows below that name them are the history of the four-mission build; the walks
> of the two built missions are at the end of this page (« The two built missions »).

One agent, alone in the tree, dev server :5198, `E2E_BASE=http://localhost:5198 E2E_SIZE=1366x768`, one walk at a time.
Screenshots: the session scratchpad `x4/` (the last full batch in `x4/final/`). Nothing committed.

## Final lines

| Walk | Command (`node apps/web/e2e/…`) | Result |
|---|---|---|
| mission 1 | `mission.mjs wadiya-idmajiya-talis minaret-shadow <out>` | 69 ok, 0 FAIL |
| mission 1, half-way leave + resume | `VIA_HOME=1 …minaret-shadow` | 72 ok, 0 FAIL |
| mission 2 | `…canal-pipe` | 78 ok, 0 FAIL |
| mission 2, `VIA_HOME=1` | | 81 ok, 0 FAIL |
| mission 3 | `…cake-cover` | 87 ok, 0 FAIL |
| mission 3, `VIA_HOME=1` | | 90 ok, 0 FAIL |
| mission 4 | `…ironing-board` | 95 ok, 0 FAIL (`VIA_HOME=1`: 98 ok, 0 FAIL); in the batch both were killed by my 400 s cap at the last step, re-run alone with 900 s |
| the home, mission 5 ANSWERED and handed in | `missionHome.mjs wadiya-idmajiya-talis <out>` | 29 ok, 0 FAIL |
| the endless game « سباق الأطوال » | `missionRun.mjs wadiya-idmajiya-talis <out>` | NO DEFECT (twice stalled at its first wait after level 2 under load: the wait now 45 s and prints the state — a timing of the walk, no assertion changed) |
| the board (four mission stations) | `missionBoard.mjs wadiya-idmajiya-talis <out>` | NO DEFECT, stations minaret-shadow · canal-pipe · cake-cover · ironing-board |
| the lesson's address, old module addresses, teacher's page | `missionLesson.mjs wadiya-idmajiya-talis <out>` | NO DEFECT (5 cards ×3) |
| the exam sitting: every sheet of the bank | `missionSitting.mjs wadiya-idmajiya-talis <out>` | 1993 ok, 0 FAIL, 50 of 50 sheets, 119 s (parts `five`/`copies` not run: they walk the islands' « تقدّمي » and promotions) |
| model lesson, missions 1 and 2, straight and `VIA_HOME=1` | `mission.mjs wadiya-idmajiya-aadad 1|2 <out>` | NO DEFECT ×4 |
| model lesson: home, endless, board, address | `missionHome.mjs <out>`, `missionRun.mjs <out>`, `missionBoard.mjs <out>`, `missionLesson.mjs <out>` | NO DEFECT ×4 |

## Defects found — code or walk — and the fix

1. **CODE — the figure panel drew nothing** (missions 1–4): its SVG was `height: 100%` in a flex box of no width → a 0 px
   figure. The « panel shows X, not this step's figure » FAILs were partly this, partly 2. Fix: the panel takes the room the
   step leaves (`.ms-figure-room`, measured), the drawing is laid out for it at one to one (`missions/shape.js › PANEL,
   fitFigure`; GeoFigure's new optional `size`) — letters stay 12–14 px; `parts.jsx`, `mission.css`, `GeoFigure.jsx`.
2. **WALK — figure hook read after a right answer**: the mission had moved on and the next step drew its own figure.
   `lib/missions/play.mjs › work` accepts this step's figure or the figure of the step now on screen (a wrong answer must
   still show its own).
3. **CODE — labels on each other** once the room is small: minaret V/E/« 2,5 m » (V hidden, E above), canal
   « H / 6 m / E » and « 11,2 m / K » (labelSide, H west, `canal({ bare })` in the classmate's copy), cake « 5 cm » on M
   (inside), board « 60 cm / J / 50 cm » (J north, O east, AB's label under it, OA's outside, `board({ bare })` in the copy);
   `missions/figures.js`, `canalPipe.js`, `ironingBoard.js`. New walk check: two labels intersecting on screen fail.
4. **CODE — mission 2 stopped at « goal »**: three « 👆 اضغط هنا » signs, each on the question above, caught the click.
   One sign on the first question still to tap; sign text white (was dark ink on red); `mission.css`.
5. **CODE — a sheet button cut by the window** in the classmate's-copy screens (the text measure missed it): fixed by the
   panel taking only the room left (1). New walk check: every button and input inside the window.
6. **CODE — « ورقتي » cut and overflowing**: « HK = SK − SH = 11,2 − 4,8 = » cut at the sheet's edge; mission 4's products
   line cut at both ends; 22 lines ran to 905 px. Split into lines (`canalPipe.js`, `ironingBoard.js`, their tests updated
   to the new truth); the notebook shows its last lines with « الأسطر السابقة (n) ↑ » (`MissionRunner.jsx › Copy`). New walk
   check: every line's content inside its sheet.
7. **CODE — figure choices drew past their 180 × 120 panel**: SVG sized in `mission.css`. New walk check.
8. **CODE — the endless game asked « قيمة x » of an equation** (levels 3–4): now one bare calculation each,
   `\dfrac{a × c}{a + p}` and `\dfrac{a × q}{p} − a`, their wrong gates' lines rewritten without x (`world/endless.js`); test
   « no letter, no « = » to solve » (`endless.test.js`); walk check « the sign holds no letter » (`missionRun.mjs`).
9. **CODE — the endless sign** (two lines with a fraction) reached the far gates: its call stands beside the order
   (`missionIsle.css`); far gate numbers glued (« 32 14 7 ») now shrink with the lanes, floor 18 px (`missionIsle/Game.js ›
   placeGates`); navy halo → light halo; the run's bar navy → light (`missionIsle.css`).
10. **CODE — home cards**: « ورقة · / قلم » and « 20 / دقيقة » broke inside; the chip's parts wrap whole (`MissionIsle.jsx`,
    `missionIsle.css`).
11. **WALK — `missionHome` counted nothing; mission 5 never answered**: every check of `lib/missions/{play,home}.mjs` is
    counted (final line `N ok, F FAIL`); mission 5 is answered from the bank's key on disk, handed in, full points and every
    step right on the copy, the practice session and answers sent, the card done.
12. **WALK — hard-coded :5173** in `mission.mjs`, `missionHome.mjs`, `missionBoard.mjs`: all from `E2E_BASE`.
    `missionBoard.mjs`, `missionLesson.mjs`, `missionRun.mjs` take a lesson id (unit 1 unchanged without one);
    `missionBoard` walks EVERY station; new `missionSitting.mjs` (the shared sitting walk with `world: 'mission-isle'`
    navigation in `lib/sittingWalk.mjs`).

## Text shortened

- mission 1 step 3 fact: « عند الساعة الخامسة تأتي الأشعّة بميل آخر: شعاعها من $S$ لا يمرّ بـ $E$. » → « في الخامسة تميل
  الأشعّة ميلًا آخر: شعاع $S$ لا يمرّ بالنقطة $E$. » (« بـ » was left alone at a line's end).

## Screens looked at (with the eyes)

Every mission's opening figure, the 17:00 ray, SKW tinted, the flipped ratio built, the forgotten wall, each classmate's
copy (missions 1–4, the tallest screens), canal pipe passing M, cake choices and tries 5/12, the section with its label,
mission 4's tool row (four tools on two rows, reads as a choice, not a quiz of names), the tilted board, the model copy of
mission 4 (bidi of two chained formulas checked on a zoomed crop: right), the finale line, the home of five cards, the
recap, mission 5 read / answered / promotion, two sitting sheets with figures (l4-009, l5-001 leaf 3), the endless game
far/near/level 2/wrong-gate fact, the board station and the mission opened on it. Not looked at: the model lesson's
screens of this batch (walks only), the endless levels 3–8 on screen (unit-tested), every sitting sheet but two.

## Still open / unsure

- Classmate's-copy figures are small (≈170 px high): readable, letters 12+ px, no overlap — tight.
- The cake's copy figure: « 9,5 cm » crosses the dashed axis (legible, not an overlap of labels).
- The kit's HUD chips (top-left) stay dark — the kit's, not this world's.
- Bank (as is, for the owner): `l5-001` writes « 5,4 × 10^6 DA » INSIDE a formula — drawn « DA », the « دج » rule does not
  reach formulas (`kit/bankSitting.js`); `l5-001` is a sheet about a plot, a rotation and scientific notation in the bank of
  a Thalès lesson.
- Scale-check: the recap panel is two-thirds empty (by design of the model).

## The two built missions (2026-11-29, after the cut; dev server :5193 of the worktree, 1366×768, one walk at a time)

| Walk | Command (`node apps/web/e2e/…`) | Result |
|---|---|---|
| mission 2, paper only (the world never touched) | `WORLD=0 mission.mjs wadiya-idmajiya-talis cake-cover <out>` | 109 ok, 0 FAIL (re-run after the last fix) |
| mission 2, the sandbox (layers 9 and 10, the glass through the axis and flat, the cover lifted, the three tapes, orbit while typing) + half-way leave and resume | `VIA_HOME=1 mission.mjs wadiya-idmajiya-talis cake-cover <out>` | 162 ok, 0 FAIL |
| mission 1, paper only | `WORLD=0 …minaret-shadow` | 79 ok, 0 FAIL |
| mission 1, `VIA_HOME=1` | | 116 ok, 0 FAIL |
| the home (two cards, recap, exam door, endless door) | `missionHome.mjs wadiya-idmajiya-talis <out>` | 16 ok, 0 FAIL |
| the board (two stations) · the endless game · the lesson's addresses (two cards) | `missionBoard.mjs` · `missionRun.mjs` · `missionLesson.mjs` + the lesson id | NO DEFECT ×3 |
| the exam sitting, every sheet | `missionSitting.mjs wadiya-idmajiya-talis <out>` | 1993 ok, 0 FAIL, 119 s (parts `five`/`copies` not run) |
| unit 1: missions 1, 2; its home (two cards); its address; its board | `mission.mjs wadiya-idmajiya-aadad 1|2`, `missionHome.mjs`, `missionLesson.mjs`, `missionBoard.mjs` | NO DEFECT ×5 |

Found on the way: a hot reload of a TEST file (Tailwind scans it) reloads the walked page — the first paper-only run stopped
at « cut »; the walk's orbit check read the yaw of an earlier orbit (fixed in the walk: the yaw after the drag starts).

## The polish of the two missions (2026-11-29, branch `polish/talis-missions`; worktree server :5192, 1366×768, one walk at a time)

Labels laid apart every frame, Zero smaller, the magnifier at M, the girl from behind (design page « As built — the
polish »). New checks in the walks: five orbit angles beside the paper and in the scene (and the answer box open, mission
1) with no label on another, on Zero, on a person or on a page box (`e2e/lib/missions/clash.mjs`); the close-up writes
« ≈ 0,26 cm » at 9 layers (« فراغ ») and at 10 (« خارج »).

| Walk | Result |
|---|---|
| `VIA_HOME=1 mission.mjs wadiya-idmajiya-talis cake-cover` | 181 ok, 0 FAIL |
| `mission.mjs wadiya-idmajiya-talis cake-cover` | 177 ok, 0 FAIL |
| `VIA_HOME=1 mission.mjs wadiya-idmajiya-talis minaret-shadow` | 132 ok, 0 FAIL |
| `mission.mjs wadiya-idmajiya-talis minaret-shadow` | 128 ok, 0 FAIL |
| `missionHome.mjs wadiya-idmajiya-talis` | 16 ok, 0 FAIL |
| unit 1: `mission.mjs wadiya-idmajiya-aadad 1` | NO DEFECT |

Left: a leader line's dot can fall on another label's edge in the far views (the label stays readable); the tape's
reading over a stick in the close framing is pushed above the instruction and faded when nothing is free (the HUD's chip
« الشريط يقرأ … » carries it); Zero still stands large in the close framing of the tape on Amina's stick.

## Gate B's fixes (2026-11-30, branch `fix/unit9-l4-gate-b`; worktree server :5191, 1366×768, one walk at a time)

New checks: `__set.clashes()` also reports a leader through a label or a page box and a label beyond its reach (60 px a
letter, 110 px a number), read by `clash.mjs` at every orbit angle; every shot measures the contrast of the paper's marked
lines (≥ 4,5:1, `play.mjs › shot`); mission 1 checks that KW = 16,5 + 0 is REFUSED with « مركز القاعدة »; mission 2 that
the close-up writes « ≈ 0,26 cm » at 9 layers and « 0,5 cm » (« تخترق … بعمق ») at 10 (withdrawn by the second reading, N2: no
number at 10, below), and waits 500 ms before the review
card. Screens: scratchpad `m4/<walk>/`.

| Walk | Result |
|---|---|
| `mission.mjs wadiya-idmajiya-talis minaret-shadow` | 134 ok, 0 FAIL |
| `VIA_HOME=1 … minaret-shadow` | 138 ok, 0 FAIL |
| `WORLD=0 … minaret-shadow` (paper only, 25 screens kept) | 85 ok, 0 FAIL |
| `mission.mjs wadiya-idmajiya-talis cake-cover` | 177 ok, 0 FAIL |
| `VIA_HOME=1 … cake-cover` | 181 ok, 0 FAIL |
| `WORLD=0 … cake-cover` (paper only, screens kept) | 109 ok, 0 FAIL |
| `missionHome.mjs wadiya-idmajiya-talis` | 16 ok, 0 FAIL |
| unit 1: `mission.mjs wadiya-idmajiya-aadad 1` | NO DEFECT |

Looked at: `min/02`, `20` (KW 16,5 + 0: a fact, no badge; the questions pale blue), `27` (the ray under E); `cake/02`,
`14`, `15` (0,26 then 0,5), `18`, `26`, `28`, `30` (the review card whole), `32` (28,5: no close-up); `cake-home/home-half-way`
(« أكمل المهمّة »); `min-paper/19` (the model). Left: a letter with no room by its point now FADES (K in the minaret's
opening view, A/M/N behind Sara or the section) — the legend « النقاط » shows each; the close-up's own line to M can pass
just under a number; the orbit hint overlaps the top edge of the model card (as before).

## Gate B's second reading (2026-11-30, branch `fix/unit9-l4-n1-n2`; worktree server :5190, 1366×768, one walk at a time)

Fixed: **N1** the step's letters (`review.js › stepLetters`) placed first and at full opacity, letters before numbers, a
letter never faded to make room (over a person at 0,6 when nothing else is free; faded only under a page box or in a
pile with no room); **N2** the pierce's close-up writes no number; the orbit hint over the paper placed under the header
and every page box (`SceneHud.jsx › placeOrbitHint`; the model card and the classmate's copy are `data-scene-avoid`);
step 6's question shorter; **note 6** the orbit held in front of the mosque's façade. New checks in `play.mjs › shot`:
every point letter of the question is in `__set.focus()` and on the default view on the screen at 0,6 or more (a focus
letter only under a page box is excused); the orbit hint on no page box. `cakeCover.mjs`: no digit in the close-up at 10
layers. `clash()` lets a letter that stands over a person at 0,6 (`over`) pass — never over a label or a page box.
Screens: scratchpad `m5/<walk>/`.

A first batch (before the `over` rule) failed: `cake` « labels where they must not be » — letters that stayed on their
points piled on Sara and on each other (`stall-open`, `labels-beside-paper` angles 2–4); `min-paper` before the `under`
flag and the hint's « hidden » place: « W / E / S at 0,22 » (points under the statement or the classmate's card) and
« lowest 812 » (the hidden hint pushed below the window).

| Walk | Result |
|---|---|
| `mission.mjs wadiya-idmajiya-talis minaret-shadow` | 134 ok, 0 FAIL |
| `VIA_HOME=1 … minaret-shadow` | 138 ok, 0 FAIL |
| `WORLD=0 … minaret-shadow` (paper only) | 85 ok, 0 FAIL |
| `mission.mjs wadiya-idmajiya-talis cake-cover` | 177 ok, 0 FAIL |
| `VIA_HOME=1 … cake-cover` | 181 ok, 0 FAIL |
| `WORLD=0 … cake-cover` (paper only) | 109 ok, 0 FAIL |
| `missionHome.mjs wadiya-idmajiya-talis` | 16 ok, 0 FAIL |
| unit 1: `mission.mjs wadiya-idmajiya-aadad 1` | NO DEFECT |

Looked at: `min-paper/08` (K full at « كم من K إلى الجدار؟ »), `11` (step 6: two header lines, nothing over them), `19`
(the model card whole, the hint under it); `min/08` (the orbit stops in front of the mosque: the yard in view), `20`;
`cake-paper/11` and `cake/27` (M and N full at the equality); `cake/14` (« ≈ 0,26 cm »), `15` (« تخترق الكعكة الغطاء »,
no number, no bar); `cake/13` (the far stall view: the letters apart, faint over Sara). Left: at the equality the number
« 20 cm » now fades (0,22) on the default view — the letters take the room round O, N, A (the statement writes it, the
tape and other angles show it); in the far stall view the letters over Sara read at 0,6.

