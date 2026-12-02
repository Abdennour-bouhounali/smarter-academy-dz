# Unit 9, lesson 3 `inshaat-talis` — « إنشاءات هندسية وتطبيقات خاصية طالس » — DESIGN v3 (2026-11-28, nothing is built)

**Status: design v3.** Gate A's first reading (`docs/reports/gates/UNIT9_L3_GATE_A.md`, « back to design ») is answered
in « Gate A, first reading, answered ». Its second reading (`UNIT9_L3_GATE_A_2.md`) gave a « go » with twelve
conditions; they are folded in and listed in « Gate A, second reading, answered ». The engine (§10.1) is written in the
shared contract's words. The build plan is the last section. No code was written, and no server,
walk, build or test suite was run. This page is the only file the pass wrote. The branch is `feat/thales-pyramids`. The
world is « الأهرامات » (`nile-pyramids`), as for lesson 1. The model is `PYRAMIDS_WORLD_PLAN.md` §3.

**What was read** (v1 and v2):

- `CLAUDE.md`;
- the skill `lesson-v2` (`SKILL.md`, `review.md` §A, `play.md`, `defects.md`);
- `PYRAMIDS_WORLD_PLAN.md`;
- `GAME_WORLD.md` §2ter-4 and §2sexies;
- lesson 1's `world/`;
- the world's `Game.js`: `layout`, `stageData`, `buildWorld`, `buildField`, `buildRiver`, `buildPlateau`,
  `buildTables`, `buildGivenLabels`, `registerOf`, `take`, `tie`, `checkMission`, `toNoon`, `finale`;
- the world's `gestures.js`, `orders.js`, `logic.js`, `strings.ar.js`, `halfturn.js`, `InquiryHalfturn.jsx`;
- `lessonlab/registry.js`, `launchkit/families.js`;
- the catalogue entry;
- the gate's report, whole;
- lesson 2's engine table (`UNIT9_L2_AKSIYA_TALIS_DESIGN.md` §9.1);
- **the 50 sheets of the bank**, statements, answers, signatures and, for v2, **the model answers (`feedback.correct`,
  `hints`, `solution`) of every construction sheet**.

**NOT read:** the old lesson, `docs/sources/**`, the textbook.

The scratch scripts that computed and checked every number are in the session's scratchpad,
`…/scratchpad/l3/` (`v2.mjs` the numbers and rule tables, `sheetlib.mjs` + `sheetcheck.mjs` the SHEET-level
comparison, `ratios2.mjs` the ratios free of every sheet, `fourth.mjs` and `msearch.mjs` the searches). They are not in
the repository. §6 prints their results.

---

## 1. What binds; what he holds and what is new; the keys

### 1.1 What binds

**Two الكفاءات, the catalogue's** (the gate confirmed it; ledger D50):

| Id | الكفاءة | Bank (primary) |
|---|---|---|
| `4am_inshaat-talis_P1` | تقسيم قطعة مستقيم إلى عدد من القطع المتقايسة أو بنسبة معطاة باستعمال المسطرة غير المدرجة والمدور فقط | 128 |
| `4am_inshaat-talis_P2` | إنشاء قطعة مستقيم طولها معلوم كنسبة غير ناطقة أو كسرية وتبرير الإنشاء هندسياً | 52 (l1-007, l1-008, l1-010, l2-005 … l2-008, l3-006, l4-005, l4-007, l4-009, l5-003, l5-004, l5-006, l5-009) |

`npm run lesson:brief` prints four lines because `scripts/lesson-brief.mjs` (lines 122–133) prints the OLD lesson's
`lesson.config.js › skills` under the ids P1 … P4. **The lesson declares the catalogue's P1 and P2 only.** It runs
`npm run validate:lessons -- --strict` right after the written world.

**What the bank's MODEL ANSWERS build.** This is the construction the lesson must teach, read sheet by sheet:

| Construction | The bank's model | Sheets |
|---|---|---|
| **n equal parts** | a ray $[Ax)$, n equal steps by the compass, the LAST mark joined to B, parallels through the others | l1-002, l1-005, l1-006, l2-009, l3-003, l4-006, l4-008, l5-002, l5-005 (ruled lines), l5-007, l5-010; read on l1-004, l2-002, l3-007; a root cut this way: l2-008, l3-006, l4-007, l5-009 |
| **a point given by $\frac{MA}{MB} = \frac{p}{q}$** | **two parallel lines through A and B graduated with the same unit**: $AF = p$, $BE = q$; opposite sides of (AB) give the point of [AB], the same side the point outside it | **13 sheets**: l2-003, l2-004, l3-002, l3-004, l3-008 (Reem), l3-009, l4-001, l4-002, l4-003, l4-004, l4-010, l5-001, l5-008 |
| a point given TO THE WHOLE, $\frac{AM}{AB} = \frac{k}{n}$ | the fan of n steps (outside: k steps on the opposite ray) | l1-003, l2-001, l3-001, l3-010 |
| **the fourth proportional** $\frac{a}{b} = \frac{c}{x}$ | **$OC = a$ and $OD = b$ on $[Ox)$, $OE = c$ on $[Oy)$, the parallel to $(CE)$ through D** gives $OF = x = \frac{b \cdot c}{a}$; the inverted product $\frac{a \cdot c}{b}$ is the bank's NISBA-MAQLUBA (l4-009 q3) | l1-007, l1-008, l2-005, l2-006, l2-007, l4-009, l5-003, l5-004, l5-006 |

**The bank's errors** (signatures):

| Signature | Count |
|---|---|
| NISBA-MAQLUBA | 22 |
| NISBA-JUZ-KULL | 21 |
| ADAD-AL-ALAMAT | 17 |
| JIHA | 16 |
| QITAA-BADAL-DILA | 10 |
| FITHAGHURIS-JAM | 8 |
| JADHR-MANSI | 4 |

The gate re-derived the P2 list, not the counts (§10.3).

### 1.2 §0ter — what he HOLDS, what is NEW

**He holds:**

- **Lesson 1**: the nested figure and the butterfly with their three equal ratios; computing a length (the fourth
  proportional and the cross product are NAMED there); the piece against the side; k.
- **Lesson 2**: the converse.
- **3AM**: Pythagoras (`3am.m4.r03`); the nested proportionality.
- **4AM unit 2** (weeks w03–w04): roots, $\sqrt{765} = 3\sqrt{85}$.
- **The world**: the knotted rope, the 3-4-5 right angle, the stake, the record.

**NEW for him — Thalès used to MAKE:**

1. Equal steps carried onto a segment by parallels, and why: in $AP_nB$, $\frac{AM_k}{AB} = \frac{k}{n}$.
2. A point in a ratio $\frac{p}{q}$ made by two parallel graduated lines:
   - opposite sides give the point inside [AB], the same side the point outside;
   - the outside point stands on the side of the smaller term.
3. A length MADE: $\frac{b \cdot c}{a}$ by two rays and one parallel, in the bank's order. A root is first drawn as a
   hypotenuse, then cut.

### 1.3 The keys — three, each with its own figure and its own question (gate N2)

| Key | Id | Name (tablet) | الكفاءة | Nature | Figure / question | Experiment |
|---|---|---|---|---|---|---|
| 🪢 | `taqsim-qita` | « تقسيم قطعة إلى قطع متقايسة » | P1 | a condition on a construction | ONE ray and a fan: how many steps, which mark | `construct` / `divide` |
| ⚖️ | `nuqtat-nisba` | « نقطة تقسم قطعة بنسبة معلومة » | P1 | a classification | TWO parallel graduated lines: which counts where, which sides | `construct` / `ratio` |
| 📏 | `insha-tul` | « إنشاء قطعة طولها معلوم » | P2 | a procedure | TWO rays: which two points are joined, which segment is x | `construct` / `fourth` |

- The brief's « P2 = k/n » is 🪢's reason, written in 🪢's last step and on its tablet.
- §A.8: P1 (128) gets two keys and two river legs; P2 (52) gets 📏, its four rounds, a root, and the last step of l4-009's
  shape.
- **§A.0 — a situation in the world**: the knotted rope has a mark only at its knots (« لا علامة على الحبل إلّا
  عُقَده »). Stage 1 shows it in 3D by a fact he SEES (§2). Stages 2 and 3 show their guess as the FIRST SCREEN of
  their experiment, in 2D, where the two ratios are written side by side (gate B6). A construction is a procedure: every
  key keeps its experiment in « جرّب ».

---

## 2. The story

The route is `story.stages: ['field', 'river', 'plateau']`, with two felucca legs: legs[0] after 🪢 and legs[2] after
⚖️. The dock names come from `story.text.docks`: `['حقل النيل', 'ورشة البنّائين', 'عرض النيل', 'حجر القمّة', 'رمال الهضبة']`.
**Every stage plays on the story's own ground (`story.ground`, the shared contract, §10.1):** lesson 1's stakes, figures, labels and records of these
three docks are switched off.

| # | Dock | What he does (the contract's step kinds) | What he sees (never « wrong », no size written) | Forge | He holds when it opens |
|---|---|---|---|---|---|
| 1 | **حقل النيل** — the long field by the river; its boundary [AB] along the bank; **seven** families take seven equal lots | ① `slide` A → B along the boundary: the rope ties on B, **47**. ② a PLANTING `slide` « lot » (no `target`; `max: 8`, C10; `judge: { kind: 'lots', n: 7, truth: '47' }`; `until: { tries: 2 }`): from A he moves the knot (← →) and plants with **« اغرس الوتد هنا » (Enter or Space)**; **« ضع الحبل » (E)** drops the rope, nothing judged. The masons copy his lot six more times along [AB]. After the second try `story.onMiss(game, 'lot', 2)` says: « لا علامة على الحبل إلّا عُقَده، و $47$ لا تُقسَم إلى سبع قطع متساوية تنتهي كلّها عند عقدة. » The step ends; the table lights up | facts `under` · `on` · `over` (the contract's words; `story.text.fact.lot`): at 6: 7 × 6 = 42, « القطعة السابعة تنتهي قبل الوتد $B$ » (5 m short, plainly seen on a 47 m line); at 7: 49, « …تتجاوز الوتد $B$ »; at 8 (the `max`): 56, 9 m over. 47 is prime and the share 47/7 has no finite decimal, so no rope and no metre marks it (N10) | 🪢 | AB = 47, seven lots, his one or two knots and their facts |
| ⛵ | leg 0 | four buoys (§7.1) | | | |
| 2 | **عرض النيل** — two old stakes A and B on the bank; the record of « شدّادو الحبال » keeps RATIOS, not lengths (« حبالهم لم تكن حبالنا ») | ① `slide` A → B: **46**. ② At the table, the record card: M between A and B with $\frac{MA}{MB} = \frac{5}{4}$; N outside with $\frac{NA}{NB} = \frac{9}{5}$; the jetty post J outside with $\frac{JA}{JB} = \frac{2}{9}$. No 3D guess (B6) | — | ⚖️ | AB = 46 and the record's three lines |
| ⛵ | leg 2 | four buoys | | | |
| 3 | **رمال الهضبة** — at the foot of the plateau the masons keep the fields' PLANS on the sand | ① To the plan's table (the garden and its plan are the experiment's first screen, B6). ② After 📏: the new field — `slide` A → B **6**; `slide` A → C **27**, the right angle at A by the 3-4-5 rope (not in the contract: §10.1 « Needs »); `slide` B → C with `between: true`: « الحبل بين العقدتين 27 و 28 »; then the mission card at C (§5) | the rope that does not tie | 📏 | the garden 15 and 12, its plan's 13 (written on the record card; as built — was 8, 11, 6) |

**The story's grounds, in the shared contract's fields** (§10.1; the anchor and axes are the engine's: `u` downstream,
`v` inland, metres):

```js
ground: {
  field: {
    points: { A: [0, 0], B: [47, 0], F1: [47, 30], F2: [0, 30], T: [-6, 8] },
    stakes: ['A', 'B'],
    given: [],                                   // he measures AB himself
    lines: [{ from: 'A', to: 'B', kind: 'tape' }],
    area: ['A', 'B', 'F1', 'F2'],
    table: 'T',
    steps: [
      { kind: 'slide', id: 'boundary', from: 'A', toward: 'B', seg: 'AB', target: '47', stake: 'B', max: '50' },
      { kind: 'slide', id: 'lot', from: 'A', toward: 'B', max: '8',
        judge: { kind: 'lots', n: 7, truth: '47' }, until: { tries: 2 } },
      { kind: 'forge', key: 'taqsim-qita' },
    ],
  },
  river: {
    points: { A: [0, 0], B: [46, 0], T: [12, 8] },
    stakes: ['A', 'B'],
    given: [],
    lines: [{ from: 'A', to: 'B', kind: 'tape' }],
    table: 'T',
    steps: [
      { kind: 'slide', id: 'bank', from: 'A', toward: 'B', seg: 'AB', target: '46', stake: 'B', max: '50' },
      { kind: 'forge', key: 'nuqtat-nisba' },
    ],
  },
  plateau: {
    points: { T: [-8, 4], A: [0, 0], B: [6, 0], C: [0, 27] },
    stakes: ['A', 'B', 'C'],
    given: [],
    table: 'T',
    steps: [
      { kind: 'forge', key: 'insha-tul' },
      { kind: 'slide', id: 'fieldAB', from: 'A', toward: 'B', seg: 'AB', target: '6', stake: 'B', max: '10' },
      { kind: 'slide', id: 'fieldAC', from: 'A', toward: 'C', seg: 'AC', target: '27', stake: 'C', max: '30' },
      { kind: 'slide', id: 'fieldBC', from: 'B', toward: 'C', between: true, max: '30' },
      { kind: 'mission', at: 'C' },
    ],
  },
},
text: { docks: [...], fact: { lot: { under: '…', on: '…', over: '…' } }, prompt: { plant: 'اغرس الوتد هنا', drop: 'ضع الحبل' } },
onMiss(game, stepId, n) { if (stepId === 'lot' && n >= 2) game.say(FREED, 7); },
afterKey: { 'taqsim-qita': (game) => game.build('field', { marks: STONES }) },   // STONES: six { name, on: ['A','B'], at: 'k/7' }
```

The plateau's right angle at A is not in the contract (« Needs not covered », §10.1).

**afterKey:**

- 🪢 (`game.build('field', { marks })`): the six boundary stones are planted at $\frac{47k}{7}$ along [AB]. Robot: « سبع قطع متساوية، ولا حجر منها على عقدة. »
- ⚖️: robot: « حجارة السجلّ الثلاثة لها أماكنها الآن، وكلّها بين عقدتين. » (nothing planted: the gate's advice)
- 📏: robot: « طول لا تعطيه عقدة، رسمتَه. بقي الحقل الجديد. »

**SAY:**

- field: « الفيضان محا حدود القطع. سبع عائلات تأخذ سبع قطع متساوية على حدّ الحقل. »
- river: « سجلّ شدّادي الحبال يحفظ نسبًا لا أطوالًا: حبالهم لم تكن حبالنا. »
- plateau: « على رمال الهضبة يرسم البنّاؤون مخطّطات الحقول، بشكلها تمامًا وأصغر منها. »
- key1: « قسّمت دون أن تقيس. الفلوكة تنتظرك. »
- key2: « النسبة صارت نقطة. الفلوكة تنتظرك. »

**recall:**

- river: « حدّ الحقل $AB = 47$ م: سبع قطع متساوية، ولا حجر منها على عقدة. »
- plateau: « السجلّ: $\dfrac{MA}{MB} = \dfrac{5}{4}$، و $M$ بين عقدتين. » (every « ، » after a formula is joined by a no-break space, never a plain one — N9)

---

## 3. The kind `construct`

### 3.1 What it is, and its law

The kind follows the shape of `halfturn.js` / `InquiryHalfturn.jsx`, and is **split in three files so three agents can
write at once** (gate §5):

- `construct.js` holds the shared exact geometry and `constructFigure(case)`, which returns a GeoFigure spec;
- `constructDivide.js`, `constructRatio.js`, `constructFourth.js` are the three pure reducers;
- `InquiryConstruct.jsx` holds the frame; each mode has its own view, `ConstructDivide.jsx`, `ConstructRatio.jsx`,
  `ConstructFourth.jsx`, and the mirror's drawing is `constructParts.jsx` (Build plan).

It is registered in `Inquiry.jsx › KINDS` (one line), and its words are `strings.ar.js › KIND_TEXT.construct` (§3.6).

**The drawing.**

- The FIGURE (segments, points, ticks, the parallel arrows) is the GeoFigure spec. The trainer, the mirror, the
  knowledge cards, the board and the revision page draw that same spec through `GeoFigure`.
- The view draws its TOOLS over the spec in its own SVG layer: the knot rings, the compass, the set-square and its
  ruler. GeoFigure draws no tool (gate §5).

**The law.**

- There is no graduated ruler and no squared paper. The sand is `--w-ground` with a faint ripple.
- The compass lays steps of a whole number of knots (2 … 9).
- A line carries **at most 9 marks**. This also stops an equivalent pair such as 10 and 8 for 5/4 (§4.2).
- The set-square copies a direction:
  - in `divide`: the line it rests on (a parallel), or the perpendicular to (AB);
  - in `ratio`: the two lines through A and B are parallel by construction;
  - in `fourth`: it slides along the ruler and copies the joining line.
- Every point is computed exactly (`kit/exact.js`; roots `surd.js`). The rays leave A in the 3-4-5 direction, so the
  perpendicular case has $\cos\theta = \frac{4}{5}$.

**What is written.** In the experiment the world writes what it measures (exact, a fraction over a bar). A point beyond
the frame is drawn as an edge arrow with its distance written, e.g. « (EF) يقطع (AB) بعد B على بعد 230 ».

**A round ends** with « التالي » after its fact. A construction that misses the record offers « ابدأ من جديد »; every try
stays a row of evidence. After a third miss the mirror builds the record's construction, marked 🪞 (a fact built in front
of him; it does not change the seal's level: `discoveryLevel` counts the forge's own nudges, and no kit change is made —
C8).

### 3.2 Mode `divide` — stages, gestures, the prediction (N9: four gestures)

`round = { seg: { A, B, len }, n, keep?: 'R1', given?: { steps, join, square } }`. The ray is GIVEN, above (B), and R2
moves it to the other side.

| Stage | Gesture | Screen |
|---|---|---|
| `steps` | ← → set the opening (2 … 9, written « فتحة المدوّر 5 »); **Space / « اعقد بالمدوّر »** lays ONE step with the current opening; « تراجع » | knot rings $P_1, P_2, …$; the opening may change between steps |
| `join` | click a mark | the rope from it to B |
| `square` | « الكوس على $(P_jB)$ » or « الكوس على $(AB)$ » — **as built (gate B 2, 2026-11-29)**: « ضع الكوس: » then « حافّة الكوس على $(P_jB)$ » / « زاوية الكوس القائمة على $(AB)$ » (`square: 'join' \| 'perp'`); the sand shows the set-square laid before he picks (the first choice with no pointer, the hovered or focused one, the last one looked at), always against a ruler on the ray; the right angle on (AB) is a 3-4-5 set-square, its long side on the ruler, its drawing side perpendicular to (AB). (« حافّة الكوس على (AB) », parallels to (AB), was a third act for one batch: it refuted itself and was removed.) | the set-square is laid; **the world then draws its line through every other mark** and stops before cutting (AB) |
| `predict` | the choice below | — |
| `shown` | — | the points on (AB) (gold), the parts written exactly, equal ticks, the count of parts |

**The prediction** (B3) is asked after `square`: the construction is complete and the lines are drawn, but not their
points. « أين يقع $M_1$ (حيث يقطع المستقيمُ المارّ بـ $P_1$ القطعةَ $[AB]$)؟ » The choices cover every construction he
can make on [AB] = 47, whose knots 6 and 7 are ticked on it:

- **R1**:
  - « قبل العقدة 6 » — perpendiculars with an opening of 2 … 7: $M_1 = 0{,}8 \times$ the opening (opening 5: 4);
  - « من العقدة 6 إلى العقدة 7 » — right: $\frac{47}{7}$; unequal steps 5, 5, 5, 5, 5, 5, 7: $\frac{235}{37}$;
  - « بعد العقدة 7 » — $P_6$ joined: $\frac{47}{6}$; six steps: $\frac{47}{6}$; perpendiculars with an opening of 9: 7,2;
  - (opening 8 with perpendiculars gives 6,4, the middle choice.)

  The truth is computed from his own lines. A perpendicular gives $0{,}8 \times$ an opening, never exactly 6 or 7. A
  point exactly on knot 6 or 7 falls in the middle choice, which is closed.
- **R2** (`keep: 'R1'`, C3): the world keeps the join ($P_7$) and the set-square of his R1 construction — his right one,
  or the 🪞 one. He picks ONE other opening with ← → (his R1 opening is locked) and the world lays the seven steps of it,
  on the ray below; only the opening changes. « هل تتحرّك النقاط على
  $[AB]$؟ » — « تبقى في أماكنها » · « تتحرّك ». The truth is computed: with the right join and set-square they stay.
- **R3** (the apprentice's sand, `given`): [CD] = 26, steps 3, 3, 3, 4, $P_4$ joined, the set-square on $(P_4D)$.
  « هل قطع المتدرّب الأربع متساوية؟ » — نعم · لا (they are 6, 6, 6, 8).

### 3.3 Mode `ratio` — the bank's two parallel lines (B1)

`round = { seg: { A, B, len }, p, q, where: 'in'|'out', name, given?: { a: [count, unit, side], b: [count, unit, side] } }`.

**What is drawn:** [AB]; through A and through B, two parallel lines (brand blue, dashed beyond the frame), drawn by
the world with the set-square — the parallel is given, it is not the question; one compass opening (3 knots), common to
both lines.

| Stage | Gesture | Screen |
|---|---|---|
| `marks` | on A's line: ← → the number of marks (1 … 9) and « فوق / تحت »; the same on B's line (Tab or a click moves from one line to the other) | the marks laid, F at the last mark of A's line, E at the last of B's |
| `predict` | the choice below | — |
| `shown` | « صِل » | (EF) drawn; its point on (AB) named with the round's letter; MA and MB written; $\frac{MA}{MB}$ beside the record's; « بين $A$ و $B$ » · « بعد $B$ » · « قبل $A$ » |

**The prediction** (B3), asked once the marks are set, before (EF) is drawn: « أين يقطع $(EF)$ المستقيمَ $(AB)$؟ » —
« بين $A$ و $B$ » · « بعد $B$ » · « قبل $A$ » · « لا يقطعه ». It is decidable for every construction:

- opposite sides → between;
- the same side with more marks at A → beyond B;
- the same side with fewer marks at A → before A;
- the same side with equal marks → (EF) is parallel to (AB).

The truth is computed from HIS marks.

**Round 0** (B6, his guess, 2D): « السجلّ يضع $M$ حيث $\dfrac{MA}{MB} = \dfrac{5}{4}$. اغرس حجرًا عند عقدة من
$[AB]$. » He picks a knot (← →, Space):

| Knot | MA/MB | Fact |
|---|---|---|
| 25 | $\frac{25}{21} \approx 1{,}19$ | « الحجر أقرب إلى $A$ ممّا يقول السجلّ » — the two values written side by side, so the comparison is seen |
| 26 | $\frac{13}{10} = 1{,}3$ | « …أقرب إلى $B$ » |

The truth is $\frac{230}{9} \approx 25{,}56$, which no knot reaches.

### 3.4 Mode `fourth` — the bank's layout (B2)

`round = { ropes: { a, b, c } | { a, b, legs: [l1, l2] }, given?: { join, read } }`. **The world lays the ropes as the
bank does**: $OC = a$ and $OD = b$ on $[Ox)$ from O, $OE = c$ on $[Oy)$, the two rays square (the set-square). With
`legs`, c is first built: the right angle, legs l1 and l2 in knots, the hypotenuse taken by the compass (« خذ الوتر
بالمدوّر »), « الحبل بين العقدتين m و m+1 », then laid on $[Oy)$ as $OE$.

| Stage | Gesture | Screen |
|---|---|---|
| `join` | « صِل $E$ بـ $C$ » or « صِل $E$ بـ $D$ » | the joining rope |
| `predict` | the choice below | — |
| `parallel` | Space / « مرّر الكوس » | the parallel through the OTHER point of $[Ox)$ meets $[Oy)$ at F |
| `read` | click a segment: $OF$ · $EF$ · $DF$ · $OD$ (four highlighted) | « $x$ هو » his choice |
| `shown` | — | his x written; $\frac{a}{b}$ and $\frac{c}{x}$ side by side; « بشكل الحديقة » or not |

**The prediction** (B3), after `join`, before the parallel: « هل يكون $OF$ أطول من $OE$ أم أقصر منه؟ » — أطول · أقصر.
It is decidable: $OF = \frac{b \cdot c}{a}$ (join C) or $\frac{a \cdot c}{b}$ (join D), and it never equals c because
a ≠ b.

**Round 0** (B6, 2D; numbers as built): « على المخطّط، ضلع الحديقة $15$ صار $13$. ارسم ضلعها الآخر $12$ على المخطّط بالحبل: عند أيّ
عقدة؟ »

| Knot | Written side by side |
|---|---|
| 10 | $\frac{15}{13}$ against $\frac{12}{10}$ |
| 11 | $\frac{15}{13}$ against $\frac{12}{11}$ |

« الشكلان مختلفان: $\dfrac{15}{13} \ne \dfrac{12}{10}$ ». The truth is 10,4.

### 3.5 The screen at 1366×768 (inside the forge's sheet; nothing scrolls)

- The experiment pane is about 1180 × 560, light (`--rf-glass` of the `nile` skin).
- The lead is one line, 18 px.
- **The sand** (right, first child in RTL): an SVG of viewBox 600 × 430, drawn 600 px wide, `dir="ltr"`, A on the left.
  Labels are 15 units (≥ 12 px on screen). The frame holds every point inside ±2,5 × AB; beyond that, an edge arrow.
- **The column** (left, 420 px):
  1. the stage strip (divide 4 chips, ratio 3, fourth 5);
  2. the instruction (one sentence, §3.6);
  3. the controls with `kbd`;
  4. the facts card (≤ 4 lines, it replaces the controls at `shown`);
  5. « التالي » / « ابدأ من جديد ».

The longest content is tested as data (`limits.test.js`):

- divide with 9 marks (R1);
- ratio with 9 marks on each line and a point at 2,5 × AB;
- fourth with the hypotenuse's two legs.

### 3.6 The sentences of `KIND_TEXT.construct` (B9) — none says a rule

| Key | Arabic |
|---|---|
| `divide.lead` | « على نصف مستقيم من $A$ اعقد خطوات بالمدوّر، ثمّ صِل علامة بالنقطة $B$، وضع الكوس. » |
| `divide.steps` | « السهمان ← → يغيّران فتحة المدوّر، والمسافة تعقد خطوة واحدة. » |
| `divide.join` | « اختر علامة وصِلها بالنقطة $B$. » |
| `divide.square` | « ضع الكوس على أحد المستقيمين: يرسم البنّاؤون به من العلامات الأخرى. » — as built (gate B 2): « ضع الكوس: », the buttons `btn.onJoin` « حافّة الكوس على $(P_jB)$ » and `btn.onPerp` « زاوية الكوس القائمة على $(AB)$ », the note `divide.slide` under them |
| `divide.predict` | « أين يقع $M_1$ حيث يقطع المستقيمُ المارّ بـ $P_1$ القطعةَ $[AB]$؟ » |
| `divide.reopen` | « اختر فتحة أخرى للمدوّر: يعقد البنّاؤون بها الخطوات السبع على نصف المستقيم الآخر. » |
| `divide.predictMove` | « بفتحة أخرى ونصف مستقيم آخر: هل تتحرّك النقاط على $[AB]$؟ » |
| `divide.predictGiven` | « هذا بناء المتدرّب. هل قطعه الأربع متساوية؟ » |
| `divide.refuseOpening` | « هذه فتحتك في البناء الأوّل: خذ فتحة أخرى. » |
| `ratio.lead` | « على الموازي من $A$ وعلى الموازي من $B$ علامات بالمدوّر. اختر عددها وجهتها على كلّ واحد، ثمّ صِل آخر علامتين. » (C5) |
| `ratio.marks` | « ← → عدد العلامات، و« فوق / تحت » جهتها. » |
| `ratio.predict` | « أين يقطع $(EF)$ المستقيمَ $(AB)$؟ » |
| `ratio.guess` | « السجلّ يضع $M$ حيث $\dfrac{MA}{MB} = \dfrac{5}{4}$. اغرس حجرًا عند عقدة من $[AB]$. » (the 2D guess uses the contract's verb « اغرس ») |
| `ratio.given` | « هذا بناء المتدرّب: فتحة على الموازي من $A$ وفتحة أخرى على الموازي من $B$. أين يقع حجره؟ » — choices (C4): « على مكان السجلّ » · « أقرب إلى $A$ » · « أقرب إلى $B$ »; the truth is « أقرب إلى $A$ » ($\frac{230}{11} < \frac{230}{9}$) |
| `fourth.lead` | « على المخطّط: الحبلان $a$ و $b$ على $[Ox)$ والحبل $c$ على $[Oy)$. صِل نقطتين، ومرّر الكوس، ثمّ اختر $x$. » |
| `fourth.join` | « صِل $E$ بإحدى نقطتي $[Ox)$. » |
| `fourth.predict` | « قبل الكوس: هل يكون $OF$ أطول من $OE$ أم أقصر منه؟ » |
| `fourth.read` | « أيّ قطعة هي $x$؟ اضغط عليها. » |
| `fourth.guess` | « ضلع الحديقة $15$ صار $13$ على المخطّط. ارسم ضلعها الآخر $12$ بالحبل: عند أيّ عقدة؟ » (as built; was 8, 6, 11) |
| `fourth.hyp` | « ارسم الزاوية القائمة بالكوس، والضلعين بالحبل، ثمّ خذ الوتر $h$ بالمدوّر. » |

**Facts:**

- `fact.parts(n)`: « $n$ قطع على $[AB]$ »;
- `fact.equal` « القطع متساوية » / `fact.unequal` « القطع غير متساوية »;
- `fact.beyond` « ونقطة بعد $B$ »;
- `fact.where` « بين $A$ و $B$ » · « بعد $B$ » · « قبل $A$ » · « $(EF)$ يوازي $(AB)$: لا يقطعه »;
- `fact.record` « على مكان السجلّ » / `fact.off` « ليس مكان السجلّ »;
- `fact.shape` « المخطّط بشكل الحديقة » / `fact.noShape` « ليس بشكل الحديقة »;
- `fact.between(m)`: « الحبل بين العقدتين $m$ و $m+1$ »;
- `hit` « كما قلتَ » / `miss` « توقّعك لم يصب هذه المرّة ».

**Buttons:**

- « اعقد بالمدوّر »
- « تراجع »
- « الكوس على … »
- « فوق »
- « تحت »
- « صِل »
- « مرّر الكوس »
- « التالي »
- « ابدأ من جديد »
- « اغرس الحجر »

**Forbidden words before each seal** (`inquiries.test.js`, `story.test.js`, the hub, the board, the lab):

- 🪢: « متقايسة », « العلامة الأخيرة », « بأيّ فتحة », « تقسيم قطعة », $\frac{k}{n}$;
- ⚖️: « جهتين مختلفتين », « الجهة نفسها », « الحدّ الأصغر », « $p + q$ »;
- 📏: « $\frac{b \times c}{a}$ », « نصل $C$ بـ $E$ », « الرابع المتناسب » in a sentence of the experiment. It is held from
  lesson 1, but it is not said here before the seal.

### 3.7 Hooks for a walk

| Hook | Values |
|---|---|
| `data-iq="construct"` | — |
| `data-iq-mode` | divide · ratio · fourth |
| `data-iq-stage` | the state's stage |
| `data-iq-round` | — |
| `data-iq-opening` | — |
| `data-iq-step` | — |
| `data-iq-undo` | — |
| `data-iq-steps` | « 5,5,5,5,5,5,5 » |
| `data-iq-mark` | k |
| `data-iq-join` | — |
| `data-iq-square` | join · base |
| `data-iq-predict` | the choice id |
| `data-iq-parts` | — |
| `data-iq-equal` | yes · no |
| `data-iq-count` | — |
| `data-iq-line` | A · B (`ratio`) |
| `data-iq-marks` | « 5:up » |
| `data-iq-meet` | in · beyondB · beforeA · parallel |
| `data-iq-ratio` | « 5/4 » |
| `data-iq-record` | yes · no |
| `data-iq-join-to` | C · D |
| `data-iq-parallel` | — |
| `data-iq-read` | OF · EF · DF · OD |
| `data-iq-x` | — |
| `data-iq-shape` | yes · no |
| `data-iq-hyp` | — |
| `data-iq-guess` | the knot |
| `data-iq-fact` | hit · miss |
| `data-iq-next` | — |
| `data-iq-again` | — |

`window.__inquiry` exposes the state (never an answer, C1).

---

## 4. The keys

### 4.1 🪢 `taqsim-qita` — P1

**Rule.** To share [AB] into n equal parts:

1. on a ray from A, lay n equal steps of any opening;
2. join the LAST mark $P_n$ to B;
3. through the other marks, draw the parallels to $(P_nB)$.

The k-th point gives $\frac{AM_k}{AB} = \frac{k}{n}$.

**The experiment `divide`** (§3.2):

| Round | Data | Fact |
|---|---|---|
| R1, HIS boundary | [AB] = 47, n = 7 | right: seven parts of $\frac{47}{7}$. Wrongs he can make: $P_6$ joined → six parts of $\frac{47}{6}$ and a point beyond B at $\frac{329}{6}$; set-square on (AB), opening 5 → 4, 8, 12, 16, 20, 24, then 23; six steps → six parts of $\frac{47}{6}$; steps 5 ×6 then 7 → six parts of $\frac{235}{37}$, then $\frac{329}{37}$ |
| R2, the same boundary | `keep: 'R1'`, another opening (walk: 4, so $AP_7 = 28$), the ray below | the same seven points, over R1's ghosts |
| R3, the apprentice | [CD] = 26, steps 3, 3, 3, 4 | 6, 6, 6, 8 (the share would be 6,5) |

**The tiles** — « تنقسم $[AB]$ إلى $n$ قطع متساوية عندما [الخطوط] ، مع [الخطوات] » (16 rules; N8: the slot with the long labels, the lines, comes first, in the wide column). A rule says « equal »
exactly when both tiles hold, and `held` = the n parts the world measured are equal and fill [AB].

| Slot | Option | Label (Arabic) |
|---|---|---|
| steps | a1 ✓ | « على نصف مستقيم مساعد $n$ خطوات متساوية، بأيّ فتحة » |
| | a2 | « $n$ خطوات فتحتها طول قطعة واحدة من $[AB]$ » |
| | a3 | « $n - 1$ خطوة متساوية » |
| | a4 | « $n$ خطوات، متساوية أو لا » |
| lines | b1 ✓ | « نصل العلامة الأخيرة بـ $B$، ومن العلامات الأخرى موازيات لهذا المستقيم » |
| | b2 | « نصل العلامة الأخيرة بـ $B$، ومن العلامات الأخرى مستقيمات عمودية على $(AB)$ » (N3) |
| | b3 | « نصل كلّ علامة بـ $B$ » |
| | b4 | « نصل العلامة قبل الأخيرة بـ $B$، والموازيات له » |

**The refutations** (script `v2.mjs`):

- **Every rule with a2, a3, b2, b3 or b4** says « not equal » on R1, whose parts are seven times $\frac{47}{7}$ —
  refuted by R1.
  - For a2 the sentence says why (N3): « قاعدتك تقول: غير متساوية، لأنّ فتحتك $5$ وليست طول قطعة — لكنّ العالم قاس سبع
    قطع متساوية. »
- **(a4, b1)** says « equal » on R3 (6, 6, 6, 8) — refuted by R3, a FIXED round.
- **(a1, b1)** agrees with every row.

**Attacks**:

- A1: [EF] = 29, n = 6, opening 4, parallels: six parts of $\frac{29}{6}$ ✓.
- A2: the same, set-square on (EF): 3,2 · 3,2 · 3,2 · 3,2 · 3,2 · 13 — the rule says « not equal » ✓.

**The last step.** The case: « $[GH]$ طولها $51$ م: قسّمها إلى ست قطع متساوية دون قياس، $M_1 … M_5$ ابتداءً من $G$. »
B10: the figure draws [GH] and a BARE ray until line 1 is written; then the rings appear.

| Line | The line | Box | The fact for a wrong answer (N13: it points at the figure, it never gives the number) |
|---|---|---|---|
| 1 | « على نصف المستقيم المساعد نعيّن [ ] قطع متساوية » | `slot` 6 | 5 / 7: « عدد قطع نصف المستقيم هو عدد قطع $[GH]$ » |
| 2 | « نصل بـ $H$ العلامة [ ] » | `choice` $P_6$ · $P_5$ · $P_1$ | $P_5$: « انظر: الموازي من $P_6$ يقع بعد $H$ » |
| 3 | « ونرسم [ ] موازيات » | `slot` 5 | 6: « العلامة الموصولة بـ $H$ لا يمرّ بها موازٍ » |
| 4 | $\dfrac{GM_5}{GH} = \dfrac{[\ ]}{[\ ]}$ | `fractionBox` 5/6 (or 10/12) | 5/7: « عدّ القطع على الشكل » |
| 5 | « $GM_5 = $ [ ] م » | `decimalBox` 42,5 | 8,5: « هذه $GM_1$ » |

**The tablet** (N18: each line under 150 characters). Title « تقسيم قطعة إلى قطع متقايسة ».

- line 1: « على نصف مستقيم مساعد $n$ قطع متقايسة بأيّ فتحة؛ نصل العلامة الأخيرة $P_n$ بـ $B$، ومن الأخرى موازيات لـ $(P_nB)$. »
- line 2: « في المثلّث $AP_nB$ تعطي خاصية طالس $\dfrac{AM_k}{AB} = \dfrac{k}{n}$. ‹متساوية› و‹متقايسة› كلمتان لمعنى واحد. »
- math: `\dfrac{AM_2}{AB} = \dfrac{2}{7}` · `AM_2 = \dfrac{2}{7} \times 47 = \dfrac{94}{7}`

### 4.2 ⚖️ `nuqtat-nisba` — P1, on the bank's two parallel lines (B1)

**Rule.** For M on line (AB) with $\frac{MA}{MB} = \frac{p}{q}$:

- on two parallel lines through A and B, lay with the same opening p marks from A and q marks from B; (EF) joins the
  last two marks;
- the marks on opposite sides of (AB) give the point of [AB]; on the same side, the point outside it;
- the point outside stands on the side of the smaller term.

**Why it holds** (written on the TABLET only, after the seal): the two triangles MAF and MBE are lesson 1's butterfly
(opposite sides) or nested figure (same side), so $\frac{MA}{MB} = \frac{AF}{BE} = \frac{p}{q}$. 🪢's fan is the same
Thalès figure with its parallels drawn from one ray.

**The experiment `ratio`** (§3.3; AB = 46; opening 3 knots on both lines):

| Round | Record | Right construction → the world's fact | His likely wrongs → their facts |
|---|---|---|---|
| R0 | M at a knot | 25 → $\frac{25}{21}$, nearer A; 26 → $\frac{13}{10}$, nearer B (written beside $\frac{5}{4}$) | — |
| R1, HIS stone | M in [AB], $\frac{MA}{MB} = \frac{5}{4}$ | 5 up, 4 down: AM = $\frac{230}{9}$, MB = $\frac{184}{9}$, ratio $\frac{5}{4}$, « على مكان السجلّ » | 4 and 5 exchanged (Reem): ratio $\frac{4}{5}$, AM = $\frac{184}{9}$; the same side: the point beyond B at 230 (an edge arrow) |
| R2, the apprentice (`given`) | the same record | — he predicts | 5 marks of 2 knots at A, 4 of 3 knots at B, opposite: ratio $\frac{10}{12} = \frac{5}{6}$, AM = $\frac{230}{11}$, « ليس مكان السجلّ » |
| R3, the post N | N outside, $\frac{NA}{NB} = \frac{9}{5}$ | 9 and 5, same side: AN = 103,5, NB = 57,5, beyond B | opposite: the point INSIDE (ratio $\frac{9}{5}$, AN = $\frac{207}{7}$): « ليس مكان السجلّ: السجلّ يضع $N$ خارج $[AB]$ »; exchanged: before A, ratio $\frac{5}{9}$ |
| R4, the jetty post J | J outside, $\frac{JA}{JB} = \frac{2}{9}$ | 2 and 9, same side: J before A, AJ = $\frac{92}{7}$, JB = $\frac{414}{7}$ | opposite: inside ($\frac{92}{11}$); exchanged: beyond B, ratio $\frac{9}{2}$ |

**The tiles** (N5: the frame gives no half of the rule) — « لنقطة $M$ من $(AB)$ حيث $\dfrac{MA}{MB} = \dfrac{p}{q}$ ،
على موازيين يشملان $A$ و $B$: [الجهتان] ، و [العلامات] » (16 rules, condition semantics: a case is a construction and its
record; N8: the sides, the long labels, stand in the wide column). **N1:** the clause « on the side of the smaller term »
is met, not forged: in R3 and R4's predictions, in line 4 of the last step and on the tablet — no tile carries it.

| Slot | Option | Label (Arabic) |
|---|---|---|
| marks | c1 ✓ | « $p$ علامة من $A$ و $q$ علامة من $B$، بالفتحة نفسها » |
| | c2 | « $q$ علامة من $A$ و $p$ علامة من $B$ » (Reem, NISBA-MAQLUBA) |
| | c3 | « $p$ من $A$ و $q$ من $B$، ولو اختلفت الفتحتان » |
| | c4 | « $p$ من $A$ و $p + q$ من $B$ » (the part and the whole, JUZ-KULL) |
| sides | s1 ✓ | « في جهتين مختلفتين لنقطة بين $A$ و $B$، وفي الجهة نفسها لنقطة خارج $[AB]$ » |
| | s2 | the reverse |
| | s3 | « في جهتين مختلفتين دائمًا » |
| | s4 | « في الجهة نفسها دائمًا » |

**The refutations** (script):

| Rules | Refuted by | Why |
|---|---|---|
| c1-s2, c1-s4 | R1 | R1 is right with opposite sides |
| c1-s3 | R3 | right with the same side |
| c2-*, c4-* | R1 | his rule says « not the record » on R1's right construction |
| c3-s1, c3-s3 | R2 | the apprentice's two openings: his rule says « the record », the world measures $\frac{5}{6}$ |
| c3-s2, c3-s4 | R1 | — |
| c1-s1 | agrees with every row | — |

**Attacks** ([CD] = 39):

- A1: inside $\frac{KC}{KD} = \frac{6}{7}$, 6 and 7 opposite: CK = 18, KD = 21 ✓.
- A2: a CROOKED one — outside $\frac{LC}{LD} = \frac{5}{9}$ built with OPPOSITE sides: the point falls inside
  ($\frac{195}{14}$). The rule says « not the record » ✓.

The right construction (same side) gives CL = 48,75 before C and LD = 87,75.

**The last step** (C1: the segment is $[RT]$, so that $(EF)$ stays the construction's joining line; N7: five lines). The
case: « $[RT]$ طولها $48$ م. السجلّ: $K$ من $[RT]$ حيث $\dfrac{KR}{KT} = \dfrac{9}{7}$، و $L$ من $(RT)$ خارج
$[RT]$ حيث $\dfrac{LR}{LT} = \dfrac{7}{3}$. »

| Line | The line | Box | Fact for a wrong answer (N5: it never names a line the card has not drawn) |
|---|---|---|---|
| 1 | « $K$: على الموازي من $R$ [ ] علامات، وعلى الموازي من $T$ [ ] علامات، في [ ] » | two `slot` (9, 7) and a `choice` جهتين مختلفتين ✓ · الجهة نفسها | 7, 9: « بهذه العلامات تنقلب $\dfrac{KR}{KT}$ »; the same side: « المستقيم الذي يصل آخر علامتين يقطع $(RT)$ خارج $[RT]$ » |
| 2 | « $RK = $ [ ] م » | `decimalBox` 27 | 21: « هذه $KT$ »; $\frac{9}{7} \times 48 \approx 61{,}7$: « $\dfrac{9}{7}$ نسبة جزأين، و $RK$ جزء من الكلّ » |
| 3 | « $L$: العلامات في [ ] » | `choice` الجهة نفسها ✓ · جهتين مختلفتين | opposite: « هذه نقطة بين $R$ و $T$ » |
| 4 | « $L$ تقع [ ] » | `choice` بعد $T$ ✓ · قبل $R$ · بين $R$ و $T$ | قبل $R$: « $LR > LT$ » |
| 5 | « $RL = $ [ ] م » | `decimalBox` 84 | 36: « هذه $LT$ » |

**The tablet**. Title « نقطة تقسم قطعة بنسبة معلومة ».

- « لـ $\dfrac{MA}{MB} = \dfrac{p}{q}$ نعيّن بفتحة واحدة $p$ علامة على موازٍ من $A$ و $q$ على موازٍ من $B$، ونصل آخرهما. »
- « جهتان مختلفتان تعطيان $M$ بين $A$ و $B$: $\dfrac{AM}{AB} = \dfrac{p}{p+q}$؛ والجهة نفسها تعطيها خارج $[AB]$، من جهة الحدّ الأصغر. »
- math: `\dfrac{MA}{MB} = \dfrac{5}{4} \Rightarrow \dfrac{AM}{AB} = \dfrac{5}{9}` · `\dfrac{NA}{NB} = \dfrac{9}{5} \Rightarrow \dfrac{AN}{AB} = \dfrac{9}{4}`
- note: « هي فراشة الدرس الأوّل، أو وضعيته المتداخلة. »

### 4.3 📏 `insha-tul` — P2, in the bank's order (B2)

**Rule.** For x with $\frac{a}{b} = \frac{c}{x}$:

1. lay $OC = a$ and $OD = b$ on $[Ox)$, and $OE = c$ on $[Oy)$;
2. join E to C (the end of a);
3. the parallel to (CE) through D meets $[Oy)$ at F, and $x = OF = \frac{b \cdot c}{a}$.

A root is first drawn as the hypotenuse of a right triangle whose legs are knots.

**The experiment `fourth`** (§3.4):

| Round | Ropes | Fact (right) | His wrongs |
|---|---|---|---|
| R0 | the garden: 15 → 13, the other side 12 | knots 10 or 11: $\frac{15}{13} \ne \frac{12}{10}$, $\frac{12}{11}$ (no knot repeats a side: N3 is moot) | — |
| R1, HIS plan | a = 15, b = 13, c = 12 | join C: OF = **10,4** (shorter than OE = 12), « بشكل الحديقة » | join D: OF = $\frac{180}{13}$ (longer); read EF: 1,6; read DF: $\sqrt{277{,}16} \approx 16{,}65$; read OD: 13 — each « ليس بشكل الحديقة » |
| R2, the apprentice (`given`: join D) | the same ropes | he predicts « longer »; then OF = $\frac{180}{13}$, « ليس بشكلها » | — |
| R3, a plan larger than its model | a = 5, b = 11, c = 4 | OF = **8,8** (longer than 4) | join D: $\frac{20}{11}$ |
| R4, a side no knot gives | legs 4 and 5, c = $\sqrt{41}$ (« بين 6 و 7 »); a = 7, b = 6 | OF = $\frac{6}{7}\sqrt{41} \approx 5{,}49$, shorter, « بين 5 و 6 » | join D: $\frac{7}{6}\sqrt{41}$ |

**The tiles** (N6: real errors only; 2 × 4 = 8 rules, exactly one holds) — « على $[Ox)$ $OC = a$ و $OD = b$، وعلى
$[Oy)$ $OE = c$. نصل $E$ بـ [s1] ، والموازي يمرّ بالأخرى، و $x$ هو [s2] » (`judge` takes any slot sizes: §10.3).

- s1: $C$ ✓ (the end of $a$) · $D$ (the end of $b$: the inverted product $\frac{a \cdot c}{b}$, NISBA-MAQLUBA)
- s2: $OF$ ✓ · $EF$ (the piece, QITAA-BADAL-DILA) · $DF$ (the parallel segment) · $OD$

**The refutations** — a rule is a recipe the mirror builds on each case (the script's values):

| Rule | On R1 (x = 10,4) | On R3 (x = 8,8) |
|---|---|---|
| (C, EF) | 1,6 | 4,8 |
| (C, DF) | ≈ 16,65 | ≈ 14,09 |
| (C, OD) | 13 | 11 |
| (D, OF) | $\frac{180}{13}$ | $\frac{20}{11}$ |
| (D, EF) | $\frac{24}{13}$ | $\frac{24}{11}$ |
| (D, DF) | ≈ 18,99 ($DF = \sqrt{13^2 + (\frac{180}{13})^2}$; C2) | ≈ 11,15 |
| (D, OD) | 13 | 11 |
| **(C, OF)** | **10,4 ✓** | **8,8 ✓** |

Every wrong rule is refuted by R1, and again by R3 (N6: two cases each).

**Attacks**:

- A1 (as built; was 10, 7, 11): a = 8, b = 5, c = 9, so x = 5,625 ✓ (join D would give 14,4).
- A2 (as built; was 4, 11, 6): a = 10, b = 13, c = 14, so x = 18,2 ✓ (join D: $\frac{140}{13}$).

**The last step** (B10: the ropes are drawn laid, the step starts at the join; C9: the hypotenuse is named $h$, not $e$,
since the card holds the point $E$). The case: « $a = 8$ و $b = 11$ و $c = 10$: ابنِ $x$ حيث
$\dfrac{a}{b} = \dfrac{c}{x}$. ثمّ وتر مثلّث قائم ضلعاه $6$ و $15$، سمّه $h$، وطولًا هو $\dfrac{4}{7}h$. »

| Line | The line | Box | Fact for a wrong answer |
|---|---|---|---|
| 1 | « نصل $E$ بـ [ ] ، والموازي من الأخرى » | `choice` $C$ ✓ · $D$ | $D$: « انظر: $\dfrac{OC}{OD}$ و $\dfrac{OE}{OF}$ في ترتيبين مختلفين » |
| 2 | « $x = OF = $ [ ] » | `decimalBox` 13,75 (or the fraction 55/4) | $\frac{80}{11}$: line 1's fact |
| 3 | « $h^2 = 6^2 + 15^2 = $ [ ] » | `slot` 261 | 441: « $(6+15)^2$ ليس مجموع المربّعين »; 21: « مجموع الضلعين » |
| 4 | « $h = $ [ ] $\sqrt{29}$ » | `slot` 3 | 9: « $261 = 9 \times 29$ » |
| 5 | « $\dfrac{4}{7}h = $ [ ] $\sqrt{29}$ » | `fractionBox` 12/7 | 4/7: « $h = 3\sqrt{29}$ لا $\sqrt{29}$ » (N4: 5/6 is gone from this card) |

**The tablet**. Title « إنشاء قطعة طولها معلوم ».

- « لـ $\dfrac{a}{b} = \dfrac{c}{x}$: $OC = a$ و $OD = b$ على $[Ox)$، و $OE = c$ على $[Oy)$؛ الموازي لـ $(CE)$ من $D$ يعيّن $F$ و $x = OF = \dfrac{b \times c}{a}$. »
- « طول لا تعطيه عقدة، كـ $\sqrt{41}$، يُرسم وترًا لمثلّث قائم ضلعاه $4$ و $5$، ثمّ يُبنى منه أو يُقسَم. »
- math: `\dfrac{15}{13} = \dfrac{12}{x} \Rightarrow x = 10{,}4` · `OF = \dfrac{6}{7}\sqrt{41}`

### 4.4 The mirror, the evidence

- A case is `{ kind: 'construct', mode, …row, held }`. `forgeParts.jsx › Mirror` draws `constructFigure(case)` through
  GeoFigure; `Line` draws the thumbnail without letters (K2, §10.1).
- Evidence:
  - 🪢 → P1: the `fraction` claim on line 4 with the whole answer;
  - ⚖️ → P1: the `fraction` claim $\frac{RK}{RT} = \frac{9}{16}$, computed from line 2, with the choices;
  - 📏 → P2: the `fraction` claims of lines 2 and 4.
- No new claim kind.

---

## 5. The final mission « الحقل الجديد »

**The field.** ABC is right-angled at A, AB = 6, AC = 27 (laid by the rope). BC = $3\sqrt{85} \approx 27{,}66$, which
the rope cannot read.

**The card.**

- lead (N12, short): « الحقل $ABC$ قائم في $A$: $AB = 6$ م و $AC = 27$ م. السجلّ: بوّابة $S$ من $[BC]$ حيث
  $\dfrac{SB}{SC} = \dfrac{7}{2}$، وشادوف $W$ من $(BC)$ خارج $[BC]$ حيث $\dfrac{WB}{WC} = \dfrac{7}{4}$. »
- figure: GeoFigure, schematic (« الشكل تخطيطيّ »).

**Its lines — all on the card at once, one « تحقّق »** (C7: the card as built, `StoryCard`, as lesson 2's; no `mission.step`;
the six lines stand in two columns of three; N12: each line ONE thing):

| # | Line | Answer | Key | Distractor → fact |
|---|---|---|---|---|
| 1 | $BC^2 = AB^2 + AC^2 = $ [ ] | 765 | held (Pythagoras) | 33: « $6 + 27$ مجموع الضلعين لا مجموع مربّعيهما »; 1089: « $(6 + 27)^2$ » |
| 2 | « لتعيين $S$ دون قياس: [ ] علامات على الموازي من $B$ و [ ] على الموازي من $C$، في [ ] » | 7, 2, « جهتين مختلفتين » | ⚖️ (N11: the construction line) | 2 and 7 (Reem): « بهذه العلامات تنقلب $\dfrac{SB}{SC}$ »; the same side: « المستقيم الذي يصل آخر علامتين يقطع $(BC)$ خارج $[BC]$ » (N5) |
| 3 | $\dfrac{BS}{BC} = \dfrac{[\ ]}{[\ ]}$ | 7/9 | ⚖️ + 🪢 (k/n) | 7/2 (JUZ-KULL): « $\dfrac{7}{2}$ نسبة جزأين » |
| 4 | $BS = $ [ ] $\sqrt{85}$ | 7/3 | P2 (a fraction of a built root) | 7/9: « $BC = 3\sqrt{85}$ لا $\sqrt{85}$ » |
| 5 | « لتعيين $W$: [ ] علامات من $B$ و [ ] من $C$، في [ ] » | 7, 4, « الجهة نفسها » | ⚖️ outside | opposite: « هذه نقطة بين $B$ و $C$ » |
| 6 | « $W$ تقع [ ] » | بعد $C$ (choice; قبل $B$ · بين $B$ و $C$) | ⚖️ side | قبل $B$ (JIHA): « $WB > WC$ » |

`check(vals)` returns `'ok'` or the first wrong line's fact.

**The verdict** (B4; the contract's `mission.verdict`): **the card's own figure, redrawn true to scale after « تحقّق »**, whatever he wrote (D16).

1. The world builds HIS two constructions from lines 2 and 5: the two parallels through B and C, his marks, (EF), and
   S and W where (EF) meets (BC).
2. It draws through S and through W the channels parallel to (AB), down to line (AC).
3. It writes what the rope reads on (AC), the record's ratio being seen on knots (AC = 27 = 21 + 6):

| He built | The rope reads | Against the record |
|---|---|---|
| S right (7, 2, opposite) | **TA = 21, TC = 6** | 21 to 6 = 7 to 2: « على السجلّ » |
| 2 and 7 (exchanged) | TA = 6, TC = 21 | « مقلوبة » |
| the same side | the channel meets (AC) beyond C | « $S$ خارج $[BC]$ » |
| any other marks p′, q′ | TA : TC = p′ : q′ | ≠ 7 : 2 (with ≤ 9 marks only 7 and 2 give it) |
| W right (7, 4, same side) | U beyond C, **UA = 63, UC = 36** | 63 to 36 = 7 to 4: « على السجلّ » |
| W, any other construction | UA : UC = his own ratio | ≠ 7 : 4 |

The verdict therefore rejects every wrong construction, the gate's case 5/8 included, and lines 3, 4 and 6 are judged
by `check`. There is no flight and no noon: `check` 'ok' leads to the finale (the contract, part 4).

**Legibility (N6).** True to scale the figure is 6 by 27 with U 36 beyond C: about 63 by 6 units, ten times longer
than high. It is laid along the card's width, with S's channel drawn bold (1,3 units long). If the walk measures a label
under 12 px on screen, the figure becomes schematic across (AB) — the heights stretched — and stays true along (AC),
where the knots are read; the card then says « الشكل تخطيطيّ ». This is a pixel question left to the walk.

**Played with lesson 1's keys only**, he fails at line 2 (there is no construction for a given ratio), at line 3 (7/2)
and at line 6 (the side). The mission needs:

- ⚖️ for lines 2, 3, 5 and 6;
- 🪢's k/n for line 3;
- P2's built root for line 4.

**It does not need 📏's fourth proportional.** That is said plainly (N11); the gate accepts §A.7 on ⚖️.

The distractors are the bank's errors:

| Error | Where |
|---|---|
| NISBA-MAQLUBA | the exchanged marks |
| JUZ-KULL | 7/2 |
| JIHA | before B |
| FITHAGHURIS-JAM | 33 |
| JADHR-MANSI | 7/9 for 7/3 |

---

## 6. The numbers

Every group below was re-computed (`v2.mjs`). It was checked by the repo script `node scripts/lesson-bank-numbers.mjs
inshaat-talis --check …` (it compares one LINE) — **CLEAR on every group** — and by the new **sheet-level comparison**
`sheetcheck.mjs`: one sheet's statement, every expected answer, hint, feedback and model solution together, against
all the group's non-trivial values (a fraction, a decimal, a number ≥ 10). This is the limit the gate found (B5); it is
owed to `defects.md` A9.

| Screen | Numbers | Sheet-level |
|---|---|---|
| stage 1, 🪢 R1–R2 | 47, 7, $\frac{47}{7}$, 42, 49, openings 5, 4 (35, 28), wrongs $\frac{47}{6}$, $\frac{329}{6}$, 4 … 24, 23, $\frac{235}{37}$, $\frac{329}{37}$ | free |
| 🪢 R3 | 26; 3, 3, 3, 4; 6, 8, 6,5 | free |
| 🪢 attacks | 29, $\frac{29}{6}$, 24, 3,2 … 16, 13 | free (v1's 30/7 and 25/6 variants met l4-005 and l5-007 — changed) |
| 🪢 last step | 51, 8,5, 42,5, $\frac{5}{6}$ | free (v1's $\frac{4}{6} = \frac{2}{3}$ stands in 19 sheets — changed to $GM_5$) |
| ⚖️ R0–R1 | 46, $\frac{5}{4}$, $\frac{5}{9}$, $\frac{230}{9}$, $\frac{184}{9}$, 1,25, 0,8, 230, 184, 25, 26, $\frac{25}{21}$, 1,3 | free |
| ⚖️ R2 | $\frac{5}{6}$, $\frac{230}{11}$, $\frac{276}{11}$ | free |
| ⚖️ R3 | $\frac{9}{5}$, $\frac{9}{4}$, 103,5, 57,5, $\frac{207}{7}$, $\frac{5}{9}$ | free |
| ⚖️ R4 | $\frac{2}{9}$, $\frac{2}{7}$, $\frac{92}{7}$, $\frac{414}{7}$, $\frac{92}{11}$, the exchanged $\frac{9}{2}$ (always written as a fraction, never 4,5 — C6) | l4-008 holds $\frac{2}{9}$ (Younes's $AM_1/AB$) and 4,5 (an equal share): incidental, the gate agrees |
| ⚖️ attacks | 39, $\frac{6}{7}$, $\frac{6}{13}$, 18, 21, $\frac{5}{9}$, $\frac{5}{4}$, 48,75, 87,75, $\frac{195}{14}$ | free |
| ⚖️ last step ([RT]) | 48, $\frac{9}{7}$, $\frac{9}{16}$, 27, 21, $\frac{7}{3}$, $\frac{7}{4}$, 84, 36 | free |
| 📏 R0–R2 (as built) | 15, 13, 12, 10,4, $\frac{180}{13}$, $\frac{15}{13}$, $\frac{6}{5}$, $\frac{12}{11}$ | free at line and sheet level (8, 6, 11 met l4-004: 6 × 4/3 = 8) |
| 📏 R3 | 5, 11, 4, 8,8, $\frac{20}{11}$ | free |
| 📏 R4 | 41, 4, 5, 7, 6, $\frac{6}{7}$, $\frac{7}{6}$ | free |
| 📏 attacks (as built) | 8, 5, 9, 5,625, 14,4 · 10, 13, 14, 18,2, $\frac{140}{13}$ | free (10, 7, 11 met l2-007's 10/7; 4, 11, 6 met l4-001's 11/4) |
| 📏 last step | 8, 11, 10, 13,75, $\frac{80}{11}$ · 6, 15, 261, 21, 441, 3√29, $\frac{4}{7}$, $\frac{12}{7}$ | free (each construction its own group; v2's legs 3, 7 gave a « sum » distractor 10 = c, l3-005 — changed) |
| mission | 6, 27, 765, 33, 1089, 85, $\frac{7}{2}$, $\frac{7}{9}$, $\frac{7}{3}$, 21, $\frac{7}{4}$, 36, 63 | free (found by a search over 2 000 fields, `msearch.mjs`; v1's 3/8, 3/5 and the variants 15/30/45 met l2-002, l5-005, l5-007) |
| board | 23, 5,75 · 52, $\frac{7}{6}$, 28, 24, $\frac{9}{4}$, 93,6, 41,6 · 10, 6, 11, 6,6, 53, $\frac{5}{7}$ | free |
| class test | $\frac{8}{9}$, $\frac{9}{8}$, 4, 6, 14, 21, 61, 41 | free |

**Why the ratios are these.** The scratch `ratios2.mjs` lists, for every p/q with p, q ≤ 9, the sheets holding p/q
TOGETHER WITH its $\frac{p}{p+q}$ or its $\frac{p}{\lvert p-q \rvert}$ (a sheet reproduced). Free of every sheet:
5/4, 5/6, 6/7, 7/6, 7/8, 8/7, 8/9, 9/8, 7/9, 9/7, 7/4, 7/2, 7/3, 9/4, 9/5, 7/5, 2/9, 5/9, 1/6 … 1/9. The lesson uses:

| Use | Ratios |
|---|---|
| ⚖️ rounds | 5/4, 9/5, 2/9 |
| ⚖️ attacks | 6/7, 5/9 |
| ⚖️ last step | 9/7, 7/3 |
| mission | 7/2, 7/4 |
| board | 7/6, 9/4 |
| class test | 8/9, 9/8 |

v1's 3/4 (l4-010), 5/2 (l3-009) and 3 : 5 (l4-003, l2-002) are gone.

**📏's numbers.** Every triple a, b, c ≤ 12 whose x or inverted product is not a value of the bank holds an 11
(`fourth.mjs`: 136 triples, all with 11): the bank covers the small fourth proportionals. The lesson's triples are 8, 6,
11 · 5, 11, 4 · 10, 7, 11 · 4, 11, 6 · 8, 11, 10 (as built: 15, 13, 12 · 5, 11, 4 · 8, 5, 9 · 10, 13, 14 · 8, 11, 10 — « As built »).

- The headline values are avoided: 14/3, 35/3, 7,5, 10/3, 20/3, 15/7.
- v1's inverted 20/3 is gone (B2).

**Against each other:**

- No two rounds share a ratio.
- The record's coefficient no longer equals a length (BS = $\frac{7}{3}\sqrt{85}$, the record 7/2).
- No wrong rule meets the truth on any case (the script's tables).

**Against lesson 1**: the repo script reads its story lines, and every group is CLEAR.

---

## 7. The river, the ladder, the cards, the trainer

### 7.1 The river (speed calculations only; examples avoid lesson 1's 2/7 and 28 — N15)

| Leg | Kind | Example 1 | Example 2 | Wrong buoys (the mistakes of THAT calculation) |
|---|---|---|---|---|
| 0 🪢 | `part` $\frac{k}{n} \times L$ | $\dfrac{4}{9} \times 36 = \square$ → 16 | $\dfrac{5}{6} \times 42 = \square$ → 35 | L ÷ n (k forgotten: 4 · 7); L × k ÷ (n − 1) (the parallels counted: 18 · 42) |
| | `lot` L ÷ n | $33 \div 6 = \square$ → 5,5 | $29 \div 5 = \square$ → 5,8 | L ÷ (n − 1) (6,6 · 7,25); the whole part (5 · 5); the next whole (6 · 6) |
| 2 ⚖️ | `inside` $\frac{p}{p+q} \times L$ | $\dfrac{4}{4 + 5} \times 18 = \square$ → 8 | $\dfrac{3}{3 + 8} \times 22 = \square$ → 6 | $\frac{p}{q}L$ (JUZ-KULL: 14,4 · 8,25); $\frac{q}{p+q}L$ (10 · 16); L ÷ (p + q) (2 · 2) |
| | `outside` $\frac{p}{\lvert p-q \rvert} \times L$ | $\dfrac{5}{5 - 2} \times 9 = \square$ → 15 | $\dfrac{3}{7 - 3} \times 12 = \square$ → 9 | $\frac{p}{q}L$ (22,5; on example 2, 36/7 is not drawn); $\frac{q}{\lvert p-q \rvert}L$ (6 · 21); $\frac{p}{p+q}L$ (45/7 not drawn · 3,6) |
| ladder 📏 | `fourth` $\frac{b \times c}{a}$ | $\dfrac{8 \times 9}{6} = \square$ → 12 | $\dfrac{4 \times 15}{10} = \square$ → 6 | $\frac{a \times c}{b}$ (6,75 · 37,5); b + c − a (11 · 9) |
| | `hyp` | $4^2 + 7^2 = \square$ → 65 | $3^2 + 8^2 = \square$ → 73 | $(l_1 + l_2)^2$ (121 · 121); $l_2^2 - l_1^2$ (33 · 55); $2l_1 + 2l_2$ (22 · 22) |
| | `rootPart` | $\dfrac{3}{4} \times 8\sqrt{5} = \square\sqrt{5}$ → 6 | $\dfrac{2}{3} \times 9\sqrt{7} = \square\sqrt{7}$ → 6 | m ÷ n (2 · 3); k × m (24 · 18) |

`run.test.js` refuses:

- a pair standing on one line of the bank, AND a wave whose numbers reproduce one sheet (the sheet-level check);
- a wrong buoy equal to the right one, or not a listed mistake;
- a non-finite buoy.

### 7.2 The ladder

| Node | Level 1 | Level 2 |
|---|---|---|
| 🪢 | part, lot, part (6,0) | the same, big (6,6) |
| ⚖️ | inside, outside, inside (6,0) | outside, inside, outside, big (6,6) |
| 📏 | fourth, hyp, rootPart (6,0) | rootPart, fourth, hyp, big (6,6) |
| « تحدّي الامتحان » | one of each of the seven kinds | — |

### 7.3 The knowledge cards

| Id | Kind | Content |
|---|---|---|
| `taqsim` | method | the 🪢 fan, 47 into 7 |
| `tabrir` | concept | $AP_nB$: $\frac{AM_k}{AB} = \frac{k}{n}$ |
| `alamat` | common_mistake | the last mark joined, n − 1 parallels |
| `fatha` | example | two openings, the same points |
| `muwaziyan` | method | two parallel graduated lines (5/4) |
| `jihatan` | concept | opposite sides → inside; the same side → outside, on the smaller term's side; the butterfly and the nested figure |
| `juz-kull` | common_mistake | $\frac{MA}{MB}$ is not $\frac{AM}{AB}$ |
| `maqluba-nisba` | common_mistake | p and q exchanged (the apprentice of R2 and Reem's error) |
| `rabi` | method | the bank's layout (15, 13, 12 as built) |
| `maqluba` | common_mistake | joining D gives $\frac{a \times c}{b}$ |
| `ghayr-natiq` | example | $\sqrt{41}$, then $\frac{6}{7}\sqrt{41}$ |
| `fithaghuris` | prerequisite | $BC^2 = AB^2 + AC^2$ |
| `khulasa` | takeaway | the three figures |

The coach is `{ P1: 'taqsim-qita', P2: 'insha-tul' }`.

### 7.4 The trainer (figures by `constructFigure`)

| Card | Kind | Game | Exam format (the bank's asks, our numbers) |
|---|---|---|---|
| taqsim, tabrir | `readFan` | `part` | a fan drawn: « احسب $\dfrac{AM}{AB}$ »; then $AM$ |
| alamat | `count` | true / false | « كم قطعة متقايسة؟ كم موازيًا؟ » |
| fatha | `opening` | true / false | « هل تتغيّر النقاط؟ » |
| muwaziyan, jihatan | `twoLines` | `inside` / `outside` | two graduated parallels drawn: « احسب $\dfrac{MA}{MB}$ »; « هل تقع بعد $B$؟ »; « احسب $\dfrac{AN}{AB}$ » |
| juz-kull, maqluba-nisba | `toWhole` | `inside` | « $\dfrac{MA}{MB} = \dfrac{p}{q}$: احسب $\dfrac{AM}{AB}$ ثمّ $AM$ » |
| rabi, maqluba | `fourth` | `fourth` | « أيّ نقطتين نصل؟ » (choice), « احسب $x$ » |
| ghayr-natiq, fithaghuris | `root` | `hyp` | « احسب $BC^2$ »; « $BM$ على الشكل $a\sqrt{m}$ » |

---

## 8. Satellites

- **The board**:

  | Station | Content |
  |---|---|
  | `ask` | [PQ] = 23 into 4 (5,75) |
  | `name` 🪢 | — |
  | `ask` | PQ = 52, $\frac{MP}{MQ} = \frac{7}{6}$ inside (PM = 28, MQ = 24), $\frac{NP}{NQ} = \frac{9}{4}$ outside (PN = 93,6 beyond Q, QN = 41,6) |
  | `name` ⚖️ | — |
  | `ask` | a = 10, b = 6, c = 11 (6,6); legs 2 and 7, $\frac{5}{7}\sqrt{53}$ |
  | `name` 📏 | — |
  | `trace` × 2 | the copybook |

  Every group is free at sheet level.
- **The class test** (new `content/class-tests/4am/inshaat-talis.json`, in lesson 1's shape):
  - **start**:
    - s1, Thalès on a nested figure;
    - s2, a hypotenuse²;
    - **teaser t1 (B8)**: « بحبل معقود كلّ متر، هل تُقسَم $41$ م إلى $3$ قطع متساوية تنتهي كلّها عند عقدة؟ » (لا) — the need, never the construction; asked again at the end.
  - **end** (N16: numbers of their own):
    - e1, the parallels for 9 parts (8);
    - e2, the marks from A for $\frac{MA}{MB} = \frac{8}{9}$ inside (8), and the sides (choice);
    - e3, outside $\frac{9}{8}$: the side of N (choice);
    - e4, the fourth proportional a = 4, b = 6, c = 14, so x = 21;
    - e5, legs 5 and 6 (61).
- **The warm-up**: the existing `3am.m2.r03` family only. The new Pythagoras family `3am.m4.r03` is **left out of this
  build** (N17: it is not a prerequisite in the learning net). Its follow-up is the net link plus the family, owed.
- **The lab instrument**: **none in this build** (B8). The lab opens freely from the lesson's home, and an instrument
  drawing the fan would run 🪢's procedure before its seal. Lesson 1's `rope` stays the cabinet's tool. A future
  `fan` instrument may be listed only once 🪢 is sealed (`LESSON_LAB.md`'s rule).
- **The revision page**:

  | Section | Content |
  |---|---|
  | `recall` | lesson 1's configuration, Pythagoras |
  | `lesson` | the three keys with their figures |
  | `examples` | 47 ÷ 7 · 5/4 on 46 · 15, 13, 12 · $\frac{6}{7}\sqrt{41}$ |
  | `traps` | n − 1 · JUZ-KULL · the exchanged marks · JIHA · the inverted product · the sum of squares |
  | `exercises` | — |
  | `summary` | — |
  | `quiz` | — |

---

## 9. The walk's outline

1. **Field**: 47; the lot at 6 (`under`), then at 7 (`over`), each planted by Space; freed.
2. **🪢**:
   - R1, first try with the set-square on (AB): « قبل العقدة 6 » predicted (hit), parts 4 … 24 and 23, « ابدأ من
     جديد ». Then right with opening 5: « من 6 إلى 7 » (hit).
   - R2: opening 4, below, « تبقى » (hit). R3: « لا ».
   - Tiles wrong (a2, b1) → R1's sentence; wrong (a4, b1) → R3; right → A1 and A2.
   - The last step: line 1 typed 7 (fact), then 6; $P_6$; 5; 5/6; 42,5. Six stones planted.
3. **Leg 0.**
4. **River**: 46.
5. **⚖️**:
   - R0: knot 25 → nearer A.
   - R1: first 4 up and 5 down (the exchange, ratio 4/5; « بين » hit), then 5 and 4 → the record.
   - R2: the apprentice, « بين » → 5/6, not the record.
   - R3: first opposite (« بعد B » predicted: miss, the point is inside), then the same side → 103,5.
   - R4: first exchanged (« قبل A » predicted: miss, beyond B), then 2 and 9, the same side → before A.
   - Tiles wrong (c3, s1) → R2; (c1, s3) → R3; right → A1, A2.
   - The last step: line 2 « الجهة نفسها » first (fact).
6. **Leg 2.**
7. **Plateau** — **📏**:
   - R0: knot 10. R1: join D first (« أطول » hit, 180/13, not the shape), then C, read EF first (1,6, not the shape),
     then OF. R2 « أطول ». R3 « أطول ». R4: the hypotenuse « بين 6 و 7 », then 6/7 √41.
   - Tiles wrong (D, OF) → R1; right → A1, A2.
   - The last step: line 1 « $D$ » first.
8. **Mission**: 6, 27, « بين 27 و 28 »; the card with 2 and 7 on line 2 first → the verdict figure TA = 6, TC = 21
   « مقلوبة »; then all right → TA = 21, TC = 6, UA = 63, UC = 36 → the finale, with no noon.

The checks at every screenshot are lesson 1's: the instruction whole, 12 px on screen, no slashed fraction, no raw `$`,
no key name before its seal.

---

## 10. Engine, the §A check, open questions

### 10.1 Engine — the gate's « shared contract » (C11), in its own words

The engine is coded from « The shared contract » of `docs/reports/gates/UNIT9_L3_GATE_A_2.md` — one statement for
lessons 2 and 3, built first and alone by the engine agent. This section lists what lesson 3 USES of it, field by
field, and nothing else. v2's own names (`tapes`, `judge.kind: 'mark'`, « اغرز الوتد », Space, `side` said at once,
`plant()`) are withdrawn. A story without `ground` plays lesson 1 unchanged.

**1. The ground** — `story.ground[stageId] = { points, stakes, given, lines, area, table, steps }`.

| Field | Lesson 3 uses it as |
|---|---|
| `points` | `{ name: [u, v] }` in metres from the dock's anchor (`u` downstream, `v` inland), for field, river and plateau (§2) |
| `stakes` | A, B (field, river); A, B, C (plateau) |
| `given` | `[]` on all three stages — he measures every length himself |
| `lines` | `{ from: 'A', to: 'B', kind: 'tape' }` — the field's boundary and the river's bank stretch |
| `area` | the field's polygon A, B, F1, F2 |
| `table` | the NAME of a point, `'T'`, on every stage |
| `steps` | §2's lists |

A `ground` switches off, for its stage, every prop, stake, label, register row, top-view label, `forgeLog` case and
collider of lesson 1. The scenery stays. Dock names come from `story.text.docks`.

**2. The steps** — `{ kind: 'slide', id, from, toward, seg?, target?, stake?, max, back?, judge?, plants?, between?, until? }`,
`{ kind: 'forge', key }`, `{ kind: 'mission', at }`.

| Step | Fields | Behaviour (the contract's) |
|---|---|---|
| a measuring slide | `boundary`, `bank`, `fieldAB`, `fieldAC`: `target`, `stake`, `seg`, `max` | ties by itself on `target`; `seg` goes into the register |
| the lot (stage 1) | a PLANTING slide: no `target`, `max: '8'`, `judge: { kind: 'lots', n: 7, truth: '47' }`, `until: { tries: 2 }` | « اغرس الوتد هنا » (Enter and Space) plants at his knot; « ضع الحبل » (E) drops; the world lays his length seven times; the fact is 7 × knot against 47, `under · on · over`; after two judged tries the step ends whatever the facts |
| `fieldBC` | `between: true`, `max: '30'` | the rope stretched to C reads « بين العقدتين 27 و 28 », does not tie; the step is done |
| the three forges | `{ kind: 'forge', key }` | played at the ground's `table` |
| the mission | `{ kind: 'mission', at: 'C' }` | §5 and part 4 below |

Lesson 3 uses no `back`, no `plants` and no `judge.kind: 'carry'` (they are lesson 2's). The facts' words are
`story.text.fact.lot = { under, on, over }`. The engine logs each judged try `{ stage, step, knot, fact, side }` and says
nothing; the freeing sentence is `story.onMiss(game, 'lot', 2)`.

**3. What the world builds** — `game.build(stageId, { marks, segments, ropes, shot? })`. Lesson 3 calls it once, from
`story.afterKey['taqsim-qita']`: `game.build('field', { marks: [{ name: 'M1', on: ['A', 'B'], at: '1/7' }, … ,
{ name: 'M6', on: ['A', 'B'], at: '6/7' }] })`. Saved and restored by stage.

**4. The mission** — `story.mission = { title, lead, figure, lines(), check(vals), verdict(vals) }`, with no `step`,
`height` or `build`.

- All lines at once, one « تحقّق » (C7).
- `verdict(vals)` returns the GeoFigure spec of §5. The card stays open and redraws its figure with `check`'s fact under
  it; « واصل » closes it.
- `check` 'ok' with no `story.box` → `finale()`. No flight, no noon.

**5. Hooks** — `story.afterKey` (above); `story.onMiss` (above); `story.evidence(game, stageId)` is NOT given by lesson
3. Its three forges read their experiments, so `forgeLog` of a ground stage returns no case, as the contract says.
`story.text`: `docks`, `objective[stepId]` (the whole instruction of each step), `fact`, `prompt: { plant, drop }`.

**6. Saved** — as the contract: `done`, the judged tries, what `game.build` drew.

**Needs of the shared contract not covered**

| Need of lesson 3 | Where | Not in the contract because | Proposed (to the engine agent, through the main session) | Without it |
|---|---|---|---|---|
| the right-angle mark at A on the plateau (the 3-4-5 rope), as lesson 1's `makeRightAngle` | §2, stage 3 | `lines.kind` is `tape · road · canal` only | `lines: [{ from: 'B', to: 'C', at: 'A', kind: 'right' }]` — a fourth kind drawing `makeRightAngle` at `at` along the two lines (about 10 lines) | the right angle is said by the objective's sentence only; the mission card's figure still shows it |
| the last try's seven lots stay drawn until the table is left | stage 1 | the contract saves `game.build`'s drawings, not a judged slide's drawing | a judged slide's last drawing kept with its log entry and restored on reload (about 10 lines) | after a reload the lots are gone; the log and the recall card still state the fact |
| the planting slide's `max` must stop BEFORE the line's far stake, not at it | stage 1 (`max: '8'` < 47) | nothing — covered | — | — |
| the felucca legs between ground stages | legs[0], legs[2] | nothing — `story.legs[i]` is unchanged | — | — |

Everything else lesson 3 needs is in the contract: grounds on three docks, a table on any dock, measuring and planting
slides, `lots`, `until: { tries }`, `between`, `onMiss`, `game.build` with marks, a mission whose verdict is a 2D figure,
no flight, no noon, the finale.

**The rest of lesson 3's engine work** (not the contract's):

| # | Delta | Owner | Size |
|---|---|---|---|
| K1 | the kind `construct` (§3; files in the build plan, wave 1 agent a) | agents | ~1 150 + ~600 tests |
| K2 | the mirror's construct case (`constructParts.jsx`, one dispatch line in `forgeParts.jsx`) | agent a | ~80 |
| K3 | the sheet-level bank check in `kit/authoring/test/bank.js` (C12): `sheetCollisions(lessonId, values)` — one sheet's statement, answers, hints, feedback and solutions together; used by `run.test.js`, `story.test.js`, `forges.test.js` | main session, wave 0 | ~60 + tests |
| K4 | the walk players of `construct` and of the planting slide | agent f | ~300 |

The kit needs no change: the decimal box, the choice token and the fraction box exist, and `forge.js` takes a 2 × 4
frame (gate, second reading §1).

### 10.2 `review.md` §A

- **Path, not list**: three keys by figure and question, and two catalogue points.
- **What lessons 1–2 made him do**: the butterfly and the nested figure are USED as ⚖️'s reason, after its seal; the
  cross product is held (📏's novelty is drawing it in the bank's order).
- **A.0 — the world's need**: the knots; stage 1 is seen in 3D, stages 2–3 in their experiments' first screen.
- **A.1 — the natures**: a condition, a classification, a procedure.
- **A.2 — (kind, mode)**: `construct` with `divide`, `ratio` and `fourth`, each with its own figure.
- **A.3 — refutable**: every wrong rule has a computed case (§4). Every wrong construction is possible and answered by
  a fact: perpendiculars, the wrong mark, unequal steps, the same side, exchanged marks, two openings, joining D,
  reading EF.
- **A.4 — told early?** The forbidden lists (§3.6); no lab instrument; the teaser asks the need only.
- **A.5 — what he holds**: §2's last column.
- **A.6 — the language of each surface**: GeoFigure everywhere, no plank.
- **A.7 — the mission needs the lesson**: §5. ⚖️ is decisive; it does not need 📏, and that is said.
- **A.8 — the weights**: P1 has two keys and two legs; P2 has the key of the l4-009 shape.
- **A.9 — the numbers**: every group is free at SHEET level (§6).

### 10.3 What remains unsure

- The kit takes a 2 × 4 frame and a recipe through `tests` (the gate read `forge.js`); the 📏 forge's `tests` is still
  to be written and run.
- No pixel was measured:
  - the sand at 600 px with a point 2,5 × AB away;
  - 9 marks on each parallel;
  - the mission's verdict figure (N6);
  - the six lines of the mission card in two columns and the five of ⚖️'s last step (N7);
  - the tablets' height.
- Lesson 2's numbers were not compared with these (its page is being rewritten on the shared contract).
- The signature counts of §1.1 are the designer's dump, not re-derived.
- The scratch scripts are not in the repository; K3 puts the sheet-level check in `kit/authoring/test/bank.js` (C12,
  wave 0).
- l4-008 (2/9 with 9/2), l5-010 (48 with 36), l5-005 (13 with 10, the legs-sum of an earlier draft, now gone): judged
  incidental.
- The two « Needs not covered » (the right angle, the lots kept on reload) wait for the engine agent's answer.

### 10.4 Open questions for the owner

1. **The need, shown once in 3D.** Only stage 1 has a 3D guess (7 lots of 6 or 7 knots on 47). Stages 2 and 3 show the
   same law as their experiments' first screen in 2D. **Recommendation: accept.** It is the gate's advice, and a 1,7°
   difference is invisible on a 3D ground.
2. **The mission needs ⚖️ and the built root, not 📏.** **Recommendation: accept** (§A.7 passes). Adding a
   fourth-proportional line would lengthen a card that is already six lines.
3. **Three docks, two legs:** 📏 has no felucca leg (ladder only). **Recommendation: accept.**
4. **The rope-stretchers' noun.** This page writes « شدّادو الحبال », lesson 2 « مدّادو الحبال »: one noun for both,
   which the owner reads first (D25). **Recommendation: « شدّادو الحبال »**, the usual one.

---

## Gate A, first reading, answered

| # | The gate's point | What changed, and where |
|---|---|---|
| B1 | ⚖️ built a fan the bank never builds; the count was 3 sheets | §1.1 recounts **13 sheets** of the two-parallels model. ⚖️ is rebuilt on it: mode `ratio` (§3.3), rounds R0–R4, tiles and refutations (§4.2), last step, tablet, mission line 2. The fan stays 🪢's. The link (butterfly / nested, the same Thalès figure as the fan) is a tablet note after the seal only. v1's open question 2 is withdrawn |
| B2 | 📏 laid a, c on one ray | the bank's layout (a, b on $[Ox)$, c on $[Oy)$, the parallel to (CE) through D): §3.4, §4.3. All numbers new (8, 6, 11 → 8,25; inverted 44/3); v1's 20/3 is gone; the headline values are avoided (§6) |
| B3 | a prediction with no true answer | the rule of the kind: predict once the construction is committed, about THAT construction, with choices covering every outcome. divide: M₁ before 6 · from 6 to 7 · after 7 (R1); stays / moves with R1's join and set-square kept (R2); the apprentice fixed (R3). ratio: where (EF) meets (AB), four outcomes including parallel. fourth: OF longer / shorter than OE, never equal. Answers listed per construction (§3.2–§3.4) |
| B4 | the verdict called 5/8 right | the verdict is the card's figure built from HIS construction: TA and TC read on (AC) give his own ratio; only 7 : 2 is the record's; W likewise with UA : UC (§5) |
| B5 | 3/4 → 3/7 is l4-010, 5/2 is l3-009, 3 : 5 everywhere | every ratio replaced by ratios free at SHEET level (`ratios2.mjs`); a sheet-level check over statement + answers + feedback + solutions for every group (§6); the limit of the line check is owed to `defects.md` A9 |
| B6 | stage 2's stone and stage 3a's plan side could not be seen | removed from 3D. Each guess is the first screen (R0) of its experiment in 2D, the two ratios side by side. The knot stays only at stage 1 (§2, §3.3, §3.4) |
| B7 | the plant gesture undefined | v2 wrote « اغرز الوتد » and Space; v3 takes the shared contract's « اغرس الوتد هنا » (Enter and Space) and « ضع الحبل » (E); a planting slide never ties by itself (§2, §10.1) |
| B8 | the lab's `fan` and teaser t1 showed the rule | no instrument in this build; t1 is the need (« … تنتهي كلّها عند عقدة؟ ») with the class test's own numbers (§8) |
| B9 | the kind's sentences unwritten | §3.6: every lead, instruction, fact and button of the three modes, and the forbidden words |
| B10 | three last-step boxes not judgeable or already shown | 🪢: the ray is bare until line 1 is written; 📏: the old line 1 is dropped (ropes drawn laid, the step starts at the join); the hypotenuse is named $e$ (§4.1, §4.3) |
| N1 | the brief's source | §1.1 names `lesson-brief.mjs` 122–133; the script fix and the D50 line are owed outside this document |
| N2 | three keys only if each has its own figure | §1.3: fan / two parallels / two rays, each with its own question |
| N3 | a2's refutation; « أعمدة » | a2's sentence says « فتحتك 5 وليست طول قطعة »; b2 says « مستقيمات عمودية على (AB) » (§4.1) |
| N4 | mark 13, mark 0, J twice | moot: the fan is no longer ⚖️'s; marks are 1 … 9; the joined mark has no letter |
| N5 | the tile sentence gave half the rule | the new frame names no mark and no side (§4.2) |
| N6 | 📏's wrong tiles not real errors; R2–R4 refuted nothing | real errors only (the inverted product, the piece EF, the parallel DF, the wrong ray OD); each refuted by R1 and again by R3 (§4.3) |
| N7 | 3,75 two ways; 3 twice; ⅔ is l2-008's; the bank cuts a root with the fan | the layout is fixed (one right way); R4: legs 4, 5, a = 7, b = 6, coefficient 6/7 (free). The fan cutting a root is in the trainer and the revision; the last step cuts $e$ by a coefficient (§4.3) |
| N8 | the 🪞 construction before the seal | it is a fact built in front of him, and the seal level then becomes `guided` (§3.1) |
| N9 | six stages in `divide` | four gestures: the ray given; after the set-square the world draws through every other mark (§3.2) |
| N10 | 9,4 is readable by a metre | 47 into **7**: 47/7 has no finite decimal (§2) |
| N11 | the mission needs ⚖️ only | a construction line added (line 2, and line 5); §5 says plainly it does not need 📏 |
| N12 | three boxes on a line; 7√29 = 7 by chance; 12 unexplained; long lead | each line one thing (the construction line is one thought: marks and sides); BS = $\frac{7}{3}\sqrt{85}$ against the record 7/2; every distractor has its fact; the lead is two sentences |
| N13 | facts gave the answer | the facts point at the figure (« عدّ القطع على الشكل », « انظر: الموازي من $P_6$ يقع بعد $H$ ») and no fact writes the right number (§4) |
| N14 | 8 twice on one dock; the 3-4-5 beside 5 | the plateau's garden lives in 2D; the field is 6 and 27; no number repeats on the dock |
| N15 | river slips | « L − k » dropped; the additive slip is b + c − a; lesson 1's 2/7 and 28 are gone (§7.1) |
| N16 | the same numbers in three places | the class test uses 8/9, 9/8, 4·6·14 and legs 5, 6; the board uses legs 2, 7 (§8) |
| N17 | the Pythagoras family is not a prerequisite in the net | left out of this build; owed with its net link (§8) |
| N18 | tablet lines too long; a line with no verb | each line under 150 characters; ⚖️'s line has its verb (§4) |
| N19 | « لا يعلّم » | « لا علامة على الحبل إلّا عُقَده » and « … لا تُقسَم إلى سبع قطع متساوية تنتهي كلّها عند عقدة » (§2) |
| N20 | « مدّادي الحبال », « المتعلّم » | « شدّادو الحبال », « المتدرّب »; both nouns go to the owner's first reading (D25) |
| N21 | phrasing | « أين يقع … ؟ », « خارج $[AB]$ », « اعقد بالمدوّر » (§3.6); the refusal of the ray along (AB) is gone with the given ray |
| N22 | a space before « ، » after a formula; متساوية / متقايسة | every list joins with a no-break space before the comma (B6); 🪢's tablet says the two words are one |
| Gate §5 (D1–D7) | D1 under-sized; D2 too large; D4 and stage 3a | D1 re-sized to 300–400 with its exact contract and switch-off list; D2 is `lots`, `between` and lesson 2's `sides`, with the plant gesture; D3 plants the stones only; D4 is the card's 2D figure; stage 3a is 2D; D5 is split in three files; about 155 lines of 3D beyond D1 (§10.1) |

## Gate A, second reading, answered

| # | Condition or note | What changed, and where |
|---|---|---|
| C1 | ⚖️ last step's segment and the joining line both « EF » | the segment is $[RT]$ (K, L, R, T); the facts say « المستقيم الذي يصل آخر علامتين » (§4.2) |
| C2 | 📏's « DF » with D joined was CF | (D, DF) is now 15,85 on R1 and 11,15 on R3, computed as $\sqrt{b^2 + OF^2}$ (§4.3) |
| C3 | 🪢 R2 let him lay any steps | he picks ONE opening, the world lays the seven steps; only the opening changes (§3.2) |
| C4 | ⚖️ R2's choices unwritten | « على مكان السجلّ » · « أقرب إلى $A$ » · « أقرب إلى $B$ »; the truth is nearer A (§3.6) |
| C5 | `ratio.lead` said « بفتحة المدوّر نفسها » | « علامات بالمدوّر » (§3.6) |
| C6 | 9/2, never 4,5 | written so in §4.2 and §6 |
| C7 | the mission's lines « one at a time » against `StoryCard` | all at once, one « تحقّق », as built and as lesson 2 (§5) |
| C8 | `guided` after a 🪞 construction needs a kit change | dropped: the 🪞 row is a fact and the level is untouched (§3.1) |
| C9 | E and e on one card | the hypotenuse is $h$; the case is now legs 6 and 15, $h = 3\sqrt{29}$, and the box asks $\frac{4}{7}h = \frac{12}{7}\sqrt{29}$, not a coefficient already shown (§4.3) |
| C10 | the lot slide had no `max` | `max: '8'` (§2) |
| C11 | the engine in the shared contract's words | §10.1 rewritten field by field; the story's grounds written in those fields (§2); « Needs of the shared contract not covered » (§10.1) |
| C12 | the sheet-level check as a kit tool | K3, wave 0, used by `run.test.js`, `story.test.js` and `forges.test.js` (§10.1, Build plan) |
| N1 | JIHA met, not forged | said under ⚖️'s tiles (§4.2) |
| N2 | stages 2–3 thin in 3D | kept (open question 1); the plateau carries the mission's three slides |
| N3 | 📏 R0's two 8s | the figure labels each 8 on its own segment (§4.3) |
| N4 | 5/6 in three places | 📏's last step no longer holds it; the two others stand on no common sheet |
| N5 | facts naming (EF) before it is drawn | the mission's and ⚖️'s facts say « المستقيم الذي يصل آخر علامتين » |
| N6 | the verdict figure ten times longer than high | the legibility rule and its schematic fall-back are written (§5); a pixel question for the walk |
| N7 | six-line last steps | ⚖️'s last step is five lines; the mission's six stand in two columns; both on the walk's list (§10.3) |
| N8 | long labels in the narrow column | the long-label slot comes first in both frames (§4.1, §4.2) |
| N9 | a space before « ، » | the plateau's recall corrected; the rule is said in §2 |
| N10 | 🪢 line 1's fact near the answer | kept: after the seal, no stricter than lesson 1 |
| M1–M13 | the thirteen mismatches | gone: lesson 3 now uses the shared contract's names and behaviours only (§10.1); M13's `story.evidence` is not needed by lesson 3 (its forges read their experiments) |

## Build plan

The pipeline is `SKILL.md` §2; the briefs are `briefs.md` (§K, §W, §F, §B, §S, §P, §X) with the « Limits » block and the
ledger. The file set is lesson 1's (`talis-hisab-atwal/`). **Lesson 2 is built at the same time on the same world.** No
agent of this lesson writes a file of lesson 2, of the engine contract, or of a shared registration. The main session
writes the shared lines below.

Every agent runs only:

- `npx vitest run <its files> --maxWorkers=2`;
- `npx eslint <its files>`;
- `npx prettier --check <its files>`.

No agent runs a heavy check. `L` = `apps/web/src/lessons/moyen/4am/handasa/khassiyat-talis/inshaat-talis`,
`NP` = `apps/web/src/lessons/common/gameworld/nilePyramids`.

### Wave 0 — before anything (main session; the engine agent alone)

- The shared contract (`Game.js`, `orders.js`, `gestures.js`, `NilePyramids.jsx`, `strings.ar.js` / `strings.fr.js`) —
  being built now by the engine agent, alone. Lesson 3's two « Needs not covered » go to it through the main session.
- **K3** (main session): `kit/authoring/test/bank.js › sheetCollisions` and its test. Every later test of the bank's
  numbers uses it.

### Wave 1 — three agents at once

| Agent | Owns (exactly) | Needs first | Checks |
|---|---|---|---|
| **a0 — `construct`, the frame** (§K) | `NP/construct.js` (exact geometry, `constructFigure`), `NP/InquiryConstruct.jsx` (the frame: lead, strip, column, it renders a mode's view), `NP/construct.css`, `NP/constructParts.jsx` (`ConstructMirror`, `ConstructLine`), `NP/strings.construct.ar.js` (the whole §3.6 table), `NP/test/constructSpecs.js`, `NP/construct.test.js`, `NP/constructParts.render.test.jsx` | §3 | its files |
| **b — the written world without forges** (§W) | `L/world/story.js`, `text.js`, `math.js`, `knowledge.js`, `tablets.js`, `run.js`, `practice.js`, `trainer.js`, `journey.js`, `evidence.js`, `sitting.js`, and `story.test.js`, `text.test.js`, `run.test.js`, `practice.test.js`, `trainer.test.js`, `journey.test.js`, `evidence.test.js`, `sitting.test.js`, `knowledge.test.js`, `limits.test.js` | K3 (wave 0); the trainer's figures need a0's `constructFigure` — written last, after a0's report | its files; at the end `npm run validate:lessons -- --strict` is run by the main session |
| **d1 — board and class test** (§B) | `L/board/script.js`, `L/board/memo.js`, `L/board/board.test.js`, `content/class-tests/4am/inshaat-talis.json` | §8's numbers; GeoFigure specs written by hand (no import of the world) | its files; `defaultTests.test.js` (read only) |

### Wave 2 — once a0 has reported

| Agent | Owns (exactly) | Needs first | Checks |
|---|---|---|---|
| **a1 — mode `divide`** | `NP/constructDivide.js`, `NP/ConstructDivide.jsx`, `NP/constructDivide.test.js`, `NP/constructDivide.render.test.jsx` | a0 | its files |
| **a2 — mode `ratio`** | `NP/constructRatio.js`, `NP/ConstructRatio.jsx`, `NP/constructRatio.test.js`, `NP/constructRatio.render.test.jsx` | a0 | its files |
| **a3 — mode `fourth`** | `NP/constructFourth.js`, `NP/ConstructFourth.jsx`, `NP/constructFourth.test.js`, `NP/constructFourth.render.test.jsx` | a0 | its files |
| **d2 — the revision page** (§S) | `L/revision.js` (+ its test if lesson 1 has one) | b's `knowledge.js`, `tablets.js`; d1's `memo.js` | its files |

### Wave 3 — once a1–a3 and b have reported

| Agent | Owns (exactly) | Needs first | Checks |
|---|---|---|---|
| **c — the forges and their experiments** (§F) | `L/world/forges.js`, `L/world/inquiries.js`, `L/world/index.js`, `L/world/forges.test.js`, `L/world/inquiries.test.js` | a1–a3's result shapes; b's `math.js`, `text.js`, `tablets.js`, `evidence.js`; K3 | its files |
| **e — the pack and the old version** (§P) | `L/lesson.pack.js`, `L/index.jsx`, `L/routes.jsx`, `L/lesson.config.js` (rewritten); the DELETION of `L/components/`, `L/content/`, `L/modules/`, `L/knowledge.jsx`, `L/knowledgeGraph.js`, `L/moduleContext.js` after the trace; its section of `docs/reports/OLD_VERSION_TRACE_2026-11-18.md`; the `notIntegrated` marks of the elements only this lesson cited (D11, D40) | b, c, d1, d2 exist. The trace (phase 1) may start in wave 1: it reads, it writes nothing | the pack, registry and class-session tests; `npm run -s status:lesson-v2 -- --lesson inshaat-talis`; `check:unreached` and `check:unused` once each, alone |

The catalogue needs no change: its status is already `available`.

**The main session after wave 3**: `npm run generate:lesson-index` once, after both lessons' packs exist (one generated
file); the two Prettier lists of `package.json` (one edit for both lessons); `npm run validate:lessons -- --strict`.

### Wave 4 — the walks (§X), one agent alone in the tree, on a frozen copy

| Agent | Owns (exactly) | Needs first | Checks |
|---|---|---|---|
| **f — the walk descriptor** | `apps/web/e2e/lessons/inshaat-talis.walk.mjs`; `apps/web/e2e/lib/lessonWalk/worlds/nilePyramidsConstruct.mjs` (the players of the three modes) | everything above, the kinds registered, the engine built; the planting-slide and `between` players are the shared contract's, written once in `worlds/nilePyramids.mjs` by whichever lesson walks first (coordinated by the main session) | `node apps/web/e2e/lesson.mjs inshaat-talis story|hub|trainer|board|launch` then `sitting`, ONE at a time, `E2E_SIZE=1366x768` |

### The lines the main session writes in shared files (this lesson's only)

| File | Line(s) |
|---|---|
| `NP/Inquiry.jsx` | `import { Construct } from './InquiryConstruct';` and the entry `construct: Construct` in `KINDS`; the head comment's line for `construct` |
| `NP/strings.ar.js` | `import { CONSTRUCT_TEXT } from './strings.construct.ar';` and `construct: CONSTRUCT_TEXT,` inside `KIND_TEXT` |
| `NP/strings.ar.test.js` and the D53 check | the new Arabic file `strings.construct.ar.js` added to the files allowed to hold Arabic (France's `strings.construct.fr.js` is owed) |
| `NP/forgeParts.jsx` | `import { ConstructMirror, ConstructLine } from './constructParts';`; in `Mirror`: `if (c.kind === 'construct') return <ConstructMirror c={c} stage={stage} tight={tight} />;`; in `Line`: `if (c.kind === 'construct') return <ConstructLine c={c} />;` |
| `apps/web/e2e/lib/lessonWalk/experiments.mjs` | `import { constructExperiment } from './worlds/nilePyramidsConstruct.mjs';` and `construct: constructExperiment` in `EXPERIMENTS` |
| `GAME_WORLD.md` §2ter-4 | the kind `construct`: its row, its spec block, its hooks |

Lesson 2's `stake` lines go beside these, in the same edits, made last.

## Documentation Sync

This pass (v3) edited ONE file, this page. No contract changed. Owed outside this document:

- `defects.md` D50 (the brief's source) and A9 (the line check misses sheets);
- `lesson-brief.mjs` printing the catalogue's points;
- the sheet-level check in `kit/authoring/test/bank.js`;
- `GAME_WORLD.md` §2ter-4 when D1–D4 are built.

## As built (2026-11-29, the written world, agent b)

The written world is `apps/web/src/lessons/moyen/4am/handasa/khassiyat-talis/inshaat-talis/world/` (every file but
`forges.js` and `inquiries.js`). `math.js` computes every number of this page from its `GIVENS`; `story.test.js`
recomputes §6's table.

**What changed, and why — the pair-level check the design lacked.** §6 ran `lesson-bank-numbers.mjs --check` on groups
of more than two numbers, which checks only their numbers of 100 or more, never their pairs. Pair by pair, nine pairs of
small numbers stand on one line of the bank. They were judged by ROLE (the main session, 2026-11-29). A pair is replaced
when the lesson uses it as the sheet does:

| Pair(s) | Bank | Role | Now |
|---|---|---|---|
| 8 ; 4/3, 6 ; 4/3 (📏 R0–R2: 8, 6, 11) | l4-004: $AN = \frac{4}{3} \times 6 = 8$ | the same ratio between 6 and 8 | **15, 13, 12**: x = 10,4, inverted 180/13, knots 10 and 11 |
| 10 ; 7, 7 ; 11 (📏 A1: 10, 7, 11) | l2-007 builds 10/7 | the same construction | **8, 5, 9**: x = 5,625, inverted 14,4 |
| 4 ; 11 (📏 A2: 4, 11, 6) | l4-001: the factor 11/4 | the same ratio as a factor | **10, 13, 14**: x = 18,2, inverted 140/13 |
| 8 ; 11, 8 ; 10 (last step 8, 11, 10) | l4-001: 11/4 × 8; l2-010: a triangle 8, 10 | incidental | kept |
| 11 ; 4 (R3: 5, 11, 4) | l4-001: 11/4 | incidental: 11 and 4 are in two ratios | kept |
| 6 ; 15 (last step legs) | l5-006: 15/6 = 10/x | incidental: legs, never a ratio | kept |
| 21 ; 6 (mission TA, TC) | not the bank: the gate list of `bahth-pgcd`'s story | incidental | kept |

The new triples are free at line and sheet level. Their pairs 13 ; 12 and 15 ; 12 stand only in other lessons' gate
lists (`qisma-iqlidiya-hasr`, `bahth-pgcd`, `ikhtizal-kasr`): incidental. `story.test.js › SMALL_HITS` keeps the
incidental four with their reasons. **`KIND_TEXT.construct.fourth.guess` (agent a0's strings) must take 15, 13, 12.**

**Other deviations, one line each:**

- ⚖️'s tablet note is the end of its first line (four lines in all, defects.md B17).
- The trainer draws its own figures (`trainer.js`: fan, two lines, rays, right triangle); `constructFigure` did not
  exist yet. They are upright so that they fit at the 12 px floor.
- The trainer's `twoLines` asks MA/MB, then AM/AB, not « after B? »: no claim kind states a side. The `fourth` question
  is never evidence (its join is a choice). P2's evidence is `root`.
- The lot slide plants `L` (`plants`), as the world's fixture does. The plateau's right angle is a line of kind `right`.
  The stones are `game.buildOn` (the built name).
- The river: seven kinds as §7.1. Every wave is refused if a pair stands on a bank line (`TAKEN`), or if one sheet
  holds its numbers (`SHEETS`).
- `story.evidence` returns [] explicitly; `STAGES = 3` (the route's docks).

