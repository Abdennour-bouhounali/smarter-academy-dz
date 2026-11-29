# Unit 9 lesson 4 — the engine's notes for the content agent (`wadiya-idmajiya-talis`)

Written by the engine agent (E + 3D of the design's « Build plan ») on 2026-11-28, WHILE building. Read before finishing
the missions' data. Where the design (`UNIT9_L4_WADIYA_IDMAJIYA_TALIS_DESIGN.md` §2.3) left a shape open, this is the
shape the engine reads. Nothing here contradicts the design's tables; the points marked **(fixed here)** are choices the
design did not spell out.

## 1. A decimal box (B1)

`{ box: 'KL', dec: true, label: 'KL', w: 4 }` in a `shape`. He types digits and ONE comma (a point is turned into a
comma), at most 7 characters. **(fixed here)** `check(v, ctx, choice)` receives `v.KL` as the **canonical exact string**
`kit/exact.js › write(read(typed))`: « 2,50 » arrives as `'2,5'`, « 024 » as `'24'`, « 26,5 » as `'26,5'`. Compare with
`exact.equal(v.KL, '2,5')` (or `===` against a canonical string). A box that is not a number (« 2, », « , ») keeps the
check button disabled. A plain `{ box }` still gives a Number, as before.

## 2. A fraction in a shape (B2)

`{ frac: { n, d } }` as ONE part of a `shape`. `n` and `d` are each **either a box object** `{ box, dec?, label, w }`
**or a STRING of LaTeX printed as it is** (`'LS'`, `'1{,}6'`) **(fixed here: printed = a string, never `{ tex }`)**.
Drawn with a real bar (`data-ms-frac`). Its boxes are found by `forgeBlocks › boxesOf` (D43), checked like any box.

## 3. The figure panel (B3)

- `sit.figure`: the figure when the mission opens — a GeoFigure spec, or a function `(ctx) => spec`.
- `step.figure`: a spec or `(ctx) => spec`. **(fixed here)** For every kind but `review`, it is drawn when the step
  OPENS (it replaces the figure). For a `review` step it is drawn when he FINDS the faulty line (with `why`), never before.
- A `check(...)` or a `try(...)` result may carry `figure` (a spec; `null` clears the panel). It is drawn whatever `ok`
  is (« the world builds what he typed »), before the fact.
- A figure may be an ARRAY of specs **(fixed here)**: the first is the main drawing, the others are insets drawn smaller
  beside it (mission 1's stick « in an inset of its own scale »).
- Two keys of a spec are read by the runner and removed before GeoFigure sees them: `schematic: true` prints
  « الشكل تخطيطيّ » under the drawing; `id` (optional) is written in `data-ms-figure`.
- A result that builds a figure and NO `scene` never calls the world (`world.run` only when a `scene` exists — gate note
  12). `scene: { kind: 'figure' }` on the mission: no crates, no plot (B5).
- The panel sits at the top of the middle column, at most 360 × 240 px, shrinking first (never under 180 px high).
  **Warning — label size**: GeoFigure writes its letters at 14 units in a ≈ 368-unit viewBox. A PORTRAIT or square figure
  limited to 240 px of height draws its letters at about 9 px (mission 1: 18 × 26,5 m; mission 3: 40 × 38 cm) — under the
  walks' 12 px floor. Landscape figures (missions 2 and 4) reach ≈ 13 px at 360 px wide. The cap is ONE token
  (`--ms-figure-max` in `missions/mission.css`) for the main session to decide after looking.
- Snapshot: the figure on screen is kept in the half-way save and drawn again on « أكمل من حيث توقّفت ».

## 4. Choices (B4)

`choices: [{ id, text?, tex?, figure? }]`. `text` goes through MathText when it holds `$…$`; `tex` is drawn as a formula
(left to right); `figure` (a GeoFigure spec) is drawn in a light panel of 180 × 120 px inside the button. **In a 180 px
panel a letter is ≈ 7 px: hide every point name (`hidden: [...]`) and every length label of a figure choice** (defect
B35: a thumbnail draws the shape only). A `work` step whose row has no box gives `shape: []` (or omits `shape`).

## 5. Sentences with mathematics (B10)

Every sentence of a mission is drawn through MathText **when it holds a `$`** (a string without `$` is drawn exactly as
before — the model lesson's strings): `ask`, `sheet`, `fact` (also a fact function's result), `holds`, `why`, `fix`, the
paper's runs `paper[].t`, `data[].text` and `data[].say`, `goals[].text`, `plan[].text` and `needs`, `marker[]`, the
model's lines `{ t }`, the review's lines `{ t }`, a shape's `{ t }` parts, the lines written in « ورقتي » `{ text }`,
choice texts. LaTeX in a JS string takes TWO backslashes.

## 6. The end of a mission (B7)

`bem: false` on the mission: the finale says « حللتَ وضعية إدماجية: {session}، بورقتك وقلمك. » Without it (the model
lesson's BEM sessions): « حللتَ وضعية إدماجية من {session}، بورقتك وقلمك. » as before.

## 7. The world (B6, B11)

- The home lays its cards in as many columns as there are cards (five here: four missions + the bank sheet), each at
  most 14,5rem wide; three or fewer keep the old 22rem columns.
- `backdrop: 'nile'` in the lesson's `world/index.js`: the isle's depot is not built; a static Nile (the river, its two
  banks, palms, three stepped pyramids on the far bank, the physical sky) stands behind the missions. Missions with
  `scene: { kind: 'figure' }` never touch the 3D.

## 8. Hooks a walk can drive

`data-ms-figure` (the panel; value: the spec's `id`, else the step id that drew it, else `mission`), `data-ms-built`
(on the panel: how many figures his answers built so far — a typed value that the world drew raises it),
`data-ms-schematic`, `data-ms-inset`, `data-ms-frac`, `data-ms-in="<box>"` with `data-ms-dec` on a decimal box,
`data-ms-name="<choice id>"` with `data-ms-choice-fig` on a figure choice, `data-ms-finale-line` (the finale's sentence),
`data-mi-cards="<n>"` on the home grid, `data-mi-backdrop="nile"` on the home when the backdrop is the Nile.
