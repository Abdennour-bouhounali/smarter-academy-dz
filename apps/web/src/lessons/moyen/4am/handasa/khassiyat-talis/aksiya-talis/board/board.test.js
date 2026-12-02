import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { SCRIPT, BOARD, KEYS, FIGURES, BAR, PIPE, COMPUTED } from './script';
import { MEMO, SHEARS, SHELF } from './memo';
import { MOMENTS } from '../../../../../../../features/classSession/boardLessons';
import { partKeys } from '../../../../../../../features/classSession/lessonMemos';
import { askWords, askHeld, askProof } from '../../../../../../../features/classSession/lessonScripts';
import { boardFigure, BOARD_LABEL_PX } from '../../../../../../../features/classSession/boardFigure';
import { layoutGeoFigure, validateGeoFigure } from '../../../../../../common/components/geoFigure';
import { compare, equal, minus, over, plus, read, times, write } from '../../../../../../common/gameworld/kit/exact';
import {
  alone,
  bankPairs,
  collisions,
  readBank,
  storiesOf,
} from '../../../../../../common/gameworld/kit/authoring/test/bank';
import * as TH from '@smarter-academy/core/arithmetic/thales.js';
import { NUMBERS, FIGURES as WORLD_FIGURES, SITE } from '../world/math';

/** « حصّة القسم » of `aksiya-talis`: every number the board, the memo and the class test say is computed here. */
const KINDS = ['ask', 'name', 'trace'];
const asks = SCRIPT.steps.filter((s) => s.kind === 'ask');
const names = SCRIPT.steps.filter((s) => s.kind === 'name');
const said = (s) =>
  [s.title, s.text, s.question, s.after, s.cue, ...(s.options ?? []).map(String)].filter(Boolean).join(' ');
/** Every « $…$ » of a text, without its dollars. */
const formulas = (text) => [...String(text).matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
/** The lesson's world: its tablets and its keys (one wording for the world and the board). */
const TABLETS_LOADER = Object.values(import.meta.glob('../world/tablets.js'))[0] ?? null;
const JOURNEY_LOADER = Object.values(import.meta.glob('../world/journey.js'))[0] ?? null;
const ROOT = new URL('../../../../../../../../../../', import.meta.url);
const CLASS_TEST = JSON.parse(readFileSync(new URL('content/class-tests/4am/aksiya-talis.json', ROOT), 'utf8'));

// ── an EXACT evaluator of the board's formulas: numbers « 7{,}5 », \dfrac{…}{…}, \times, +, −, ( ); a side with a letter
// is skipped; relations =, \neq, <, > between the numeric sides ──
function side(src) {
  const s = src
    .replace(/\{,\}/g, ',')
    .replace(/\\times/g, '*')
    .replace(/\\dfrac/g, '§');
  if (/[A-Za-z\\]/.test(s)) return null;
  const t = s.match(/\d+(?:,\d+)?|§|[{}()*+-]|\S/g) ?? [];
  if (t.some((x) => !/^(\d+(?:,\d+)?|§|[{}()*+-])$/.test(x))) return null;
  let i = 0;
  const need = (x) => {
    expect(t[i], src).toBe(x);
    i += 1;
  };
  const braced = () => {
    need('{');
    const v = sum(); // eslint-disable-line no-use-before-define
    need('}');
    return v;
  };
  const atom = () => {
    const x = t[i];
    if (x === '(') {
      i += 1;
      const v = sum(); // eslint-disable-line no-use-before-define
      need(')');
      return v;
    }
    if (x === '§') {
      i += 1;
      const [a, b] = [braced(), braced()];
      return over(a, b);
    }
    i += 1;
    return read(x);
  };
  const product = () => {
    let v = atom();
    while (t[i] === '*') {
      i += 1;
      v = times(v, atom());
    }
    return v;
  };
  function sum() {
    let v = product();
    while (t[i] === '+' || t[i] === '-') {
      const op = t[i];
      i += 1;
      const u = product();
      v = op === '+' ? plus(v, u) : minus(v, u);
    }
    return v;
  }
  const v = sum();
  expect(i, `${src}: read whole`).toBe(t.length);
  return v;
}
function holds(f) {
  const parts = f.split(/\s*(=|\\neq|<|>)\s*/);
  const sides = parts.filter((_, k) => k % 2 === 0).map(side);
  const rels = parts.filter((_, k) => k % 2 === 1);
  let last = null;
  let between = [];
  let checked = 0;
  for (let k = 0; k < sides.length; k += 1) {
    if (k > 0) between.push(rels[k - 1]);
    if (sides[k] == null) continue;
    if (last != null) {
      const c = compare(sides[last], sides[k]);
      const ok = between.every((r) => r === '=')
        ? c === 0
        : between.length === 1 && between[0] === '\\neq'
          ? c !== 0
          : between.length === 1 && between[0] === '<'
            ? c < 0
            : between.length === 1 && between[0] === '>'
              ? c > 0
              : null;
      if (ok === null) return null;
      if (!ok) return false;
      checked += 1;
    }
    last = k;
    between = [];
  }
  return checked ? true : null;
}
function allTrue(texts) {
  let count = 0;
  for (const t of texts)
    for (const f of formulas(t)) {
      const h = holds(f);
      if (h === null) continue;
      expect(h, `« ${f} » in « ${t} »`).toBe(true);
      count += 1;
    }
  return count;
}
/** The words a verdict never speaks (a plank's, a bridge's, an error). */
const FOREIGN = /(?<![ء-ي])(?:ال|بال|و|ب|ف)?(?:لوح|ألواح|يثبت|ثبت|ينهار|انهار|جسر|جسور|خطأ|خاطئ|غلط)(?![ء-ي])/;
/** The names of each key, as a cue or a text could say them before its naming. */
const KEY_WORDS = [/عكسي|الترتيب نفسه/, /مضبوط|متصالب|عدم التوازي/];
/** The student's world: the river, the field, the stakes, the rope — never on the class's board. */
const WORLD_WORDS = /نيل|هرم|فلوك|حقل|قناة|وتد|أوتاد|حبل|زيرو|مدّاد|ورشة|زلّاج/;

/** Every group of the lesson's own numbers (its story's cases, its practice figures): no two of them in one station. */
const groupsOf = (...sources) => {
  const groups = [];
  const walk = (o) => {
    if (!o || typeof o !== 'object') return;
    const nums = Object.values(o)
      .filter((v) => typeof v === 'string' && /^-?\d+(,\d+)?$/.test(v))
      .map((v) => Math.abs(Number(v.replace(',', '.'))))
      .filter((x) => x >= 10);
    if (nums.length >= 2) groups.push(nums);
    Object.values(o).forEach(walk);
  };
  sources.forEach(walk);
  return groups;
};
const WORLD_GROUPS = groupsOf(NUMBERS, WORLD_FIGURES, SITE);
/** What the student MEETS in his world (the story's situations and the forges' cases), without the practice figures. */
const STORY_GROUPS = groupsOf(NUMBERS, SITE);
const worldPair = (g, groups = WORLD_GROUPS) => {
  const big = [...new Set(g.map(Number).filter((x) => x >= 10))];
  return groups.find((w) => big.filter((x) => w.includes(x)).length >= 2) ?? null;
};
/** The bank's pairs and the other stories: every pair of a group, and every number of 100 and more, CLEAR. */
const bank = readBank('aksiya-talis');
const stories = storiesOf();
const pairsNamed = bankPairs(bank);
/**
 * A question of the class test or of the exit ticket: its small numbers stand on many long lines of a bank and of other
 * stories, so it is held to what a copied exercise would break — no pair the bank NAMES, no line of the bank holding all
 * its numbers, no number of 100 and more of the bank or of a story, no pair of the lesson's world.
 */
function ownQuestion(id, group) {
  const g = [...new Set(group.map((x) => String(x)))];
  for (let i = 0; i < g.length; i += 1)
    for (let j = i + 1; j < g.length; j += 1)
      expect(pairsNamed.has([g[i], g[j]].sort((x, y) => x - y).join(';')), `${id}: ${g[i]} ; ${g[j]} named`).toBe(
        false,
      );
  if (g.length >= 3) {
    const all = bank.sheets.flatMap((sh) => sh.body.split('\n')).filter((l) => g.every((x) => alone(x).test(l)));
    expect(all, `${id}: one line of the bank holds them all`).toEqual([]);
  }
  for (const x of g)
    if (Number(x) >= 100) expect(collisions(bank, [Number(x)], { stories }).clear, `${id}: ${x}`).toBe(true);
  expect(worldPair(g, STORY_GROUPS), `${id}: a pair of the lesson's story`).toBe(null);
}
function ownNumbers(id, group) {
  const g = [...new Set(group.map(String))];
  for (let i = 0; i < g.length; i += 1) {
    for (let j = i + 1; j < g.length; j += 1) {
      const c = collisions(
        bank,
        [g[i], g[j]].map((x) => Number(x.replace(',', '.'))),
        { stories },
      );
      expect(c.clear, `${id}: ${g[i]} ; ${g[j]}`).toBe(true);
    }
    expect(collisions(bank, [Number(g[i].replace(',', '.'))], { stories }).clear, `${id}: ${g[i]}`).toBe(true);
  }
  expect(worldPair(g), `${id}: a pair of the lesson's world`).toBe(null);
}

/** The labels of a figure (point names, lengths) whose boxes meet, as GeoFigure lays them out (geoFigure.js). */
function overlaps(fig) {
  const L = layoutGeoFigure(fig);
  const boxes = Object.entries(L.pointLabels).map(([k, q]) => [k, q[0], q[1] - 5, 10, 14]);
  for (const x0 of fig.segments) {
    const x = Array.isArray(x0) ? { from: x0[0], to: x0[1] } : x0;
    if (x.label == null) continue;
    const q = L.segmentLabel(x.from, x.to, x.labelSide, x.label);
    boxes.push([`${x.from}${x.to}`, q[0], q[1] - 4.5, String(x.label).length * 7.4 + 2, 14]);
  }
  const out = [];
  boxes.forEach((a, i) =>
    boxes.slice(i + 1).forEach((b) => {
      if (Math.abs(a[1] - b[1]) < (a[3] + b[3]) / 2 && Math.abs(a[2] - b[2]) < (a[4] + b[4]) / 2)
        out.push(`${a[0]}×${b[0]}`);
    }),
  );
  return out;
}
const dist = (fig, a, b) => Math.hypot(...[0, 1].map((k) => fig.points[a][k] - fig.points[b][k]));
const num = (x) => Number(read(x).n) / Number(read(x).d);
/** Is P on the segment [XY] (between its ends), on the figure's own coordinates? */
const between = (fig, P, X, Y) => {
  const [p, x, y] = [fig.points[P], fig.points[X], fig.points[Y]];
  const cr = (x[0] - p[0]) * (y[1] - p[1]) - (x[1] - p[1]) * (y[0] - p[0]);
  const dt = (x[0] - p[0]) * (y[0] - p[0]) + (x[1] - p[1]) * (y[1] - p[1]);
  return Math.abs(cr) < 1e-9 && dt < 0;
};

const { tent: T, pipes: P } = BOARD;
/** The truth of each verdict station, from the core law (signed abscissas: `bp` and `cp` across the apex are negative). */
const LAW = {
  tent: TH.converse({ b: T.SA, bp: T.SM, c: T.SB, cp: T.SN }),
  bar: TH.converse({ b: T.SA, bp: T.SM, c: T.SB, cp: `-${T.SN}` }),
  pipes: TH.converse({ b: P.OA, bp: P.OC, c: P.OB, cp: P.OD }),
};

describe('الخاصية العكسية — the evaluator of the board’s formulas', () => {
  it('says the truth on hand-worked cases', () => {
    expect(holds('\\dfrac{SM}{SA} = \\dfrac{25}{60} = \\dfrac{5}{12}')).toBe(true);
    expect(holds('\\dfrac{25}{60} = \\dfrac{35}{84}')).toBe(true);
    expect(holds('\\dfrac{81}{48} \\neq \\dfrac{82}{48}')).toBe(true);
    expect(holds('648 \\neq 656')).toBe(true);
    expect(holds('27 \\times 24 = 656')).toBe(false);
    expect(holds('\\dfrac{OC}{OA} = \\dfrac{OD}{OB}')).toBe(null);
  });
});

describe('الخاصية العكسية — the script of the lesson on the board', () => {
  it('uses only the kinds of step it needs, with unique ids, a chapter and a short oral question for each', () => {
    expect(SCRIPT.steps.every((s) => KINDS.includes(s.kind))).toBe(true);
    expect(new Set(SCRIPT.steps.map((s) => s.id)).size).toBe(SCRIPT.steps.length);
    expect(SCRIPT.steps.every((s) => s.chapter && s.cue)).toBe(true);
    expect(SCRIPT.steps[0].kind).toBe('ask');
    expect(SCRIPT.steps.at(-1).kind).toBe('trace');
    for (const s of SCRIPT.steps) {
      expect(s.cue.length, `${s.id}: « ${s.cue} » (${s.cue.length})`).toBeLessThanOrEqual(70);
      for (const k of ['cue', 'question', 'title']) {
        expect(s[k] ?? '', `${s.id}.${k}`).not.toContain('$');
        // a Latin name inside a plain Arabic sentence is scrambled by the bidi algorithm (defects.md B7): never there
        expect(s[k] ?? '', `${s.id}.${k}`).not.toMatch(/[A-Za-z]/);
      }
      for (const k of ['cue', 'question', 'title', 'text', 'after'])
        expect((s[k] ?? '').replace(/\$[^$]+\$/g, ''), `${s.id}.${k}`).not.toMatch(/\d\s*\/\s*\d|[A-Za-z]/);
      // a card's label holds no number (it would need Arabic number agreement)
      if (s.kind === 'ask') expect(askWords(s).card, s.id).not.toMatch(/\d/);
    }
  });

  it('never names a key before the class has acted: every name follows an ask, and nothing before says its name', () => {
    SCRIPT.steps.forEach((s, i) => {
      if (s.kind === 'name') expect(SCRIPT.steps[i - 1].kind, s.id).toBe('ask');
    });
    names.forEach((nm, k) => {
      const before = SCRIPT.steps.slice(0, SCRIPT.steps.indexOf(nm)).map(said).join(' ');
      for (let j = k; j < KEY_WORDS.length; j += 1) expect(before, `${nm.id}: key ${j + 1}`).not.toMatch(KEY_WORDS[j]);
    });
    expect(JSON.stringify(SCRIPT)).not.toMatch(WORLD_WORDS);
  });

  it('every verdict station’s answer is what the core law says of its figure — the one card the board says agrees', () => {
    expect(asks.map((s) => s.id)).toEqual(['tent', 'bar', 'pipes', 'rounded']);
    const want = {
      tent: LAW.tent.parallel ? BAR.yes : BAR.no,
      bar: LAW.bar.parallel ? BAR.yes : BAR.no,
      pipes: LAW.pipes.parallel ? PIPE.yes : PIPE.no,
    };
    // the hour's three facts: equal ratios and the same order; equal ratios, another order; two ratios that differ
    expect([LAW.tent.ratiosEqual, LAW.tent.sameOrder, LAW.tent.parallel]).toEqual([true, true, true]);
    expect([LAW.bar.ratiosEqual, LAW.bar.sameOrder, LAW.bar.parallel]).toEqual([true, false, false]);
    expect([LAW.pipes.ratiosEqual, LAW.pipes.parallel]).toEqual([false, false]);
    for (const s of asks) {
      expect(askProof(s), s.id).toBe('none'); // a station with its figure draws no bridge
      expect(s.a, `${s.id}: no gap of a bridge`).toBeUndefined();
      expect(
        s.options.filter((o) => askHeld(s, o)),
        s.id,
      ).toEqual(s.answer);
      expect(s.answer, s.id).toHaveLength(1);
      expect(new Set(s.options).size, s.id).toBe(s.options.length);
      expect(s.after, s.id).toContain('$');
      if (want[s.id]) expect(s.answer, s.id).toEqual([want[s.id]]);
    }
    // the right card is not always in the same place
    expect(new Set(asks.map((s) => s.options.indexOf(s.answer[0]))).size).toBeGreaterThanOrEqual(2);
  });

  it('the rounding station: both ratios round alike to 0,1, the products differ — and the other cards are the other diagonal', () => {
    const s = asks.find((x) => x.id === 'rounded');
    const [c, d] = [over(P.OC, P.OA), over(P.OD, P.OB)];
    // rounded half up to one decimal, here: 10 × p / q to the nearest whole
    const tenth = (x) => Math.floor((Number(read(x).n) * 10) / Number(read(x).d) + 0.5) / 10;
    expect(tenth(c)).toBe(1.4);
    expect(tenth(d)).toBe(1.4);
    expect(equal(c, d)).toBe(false);
    expect(COMPUTED.sameTenth).toBe(true);
    expect(s.text).toContain('1{,}4');
    const right = Number(write(times(P.OA, P.OD)));
    expect(s.answer).toEqual([right]);
    expect(right).not.toBe(Number(write(times(P.OC, P.OB))));
    expect([...s.options].sort((x, y) => x - y)).toEqual(
      [right, Number(write(times(P.OC, P.OD))), Number(write(times(P.OA, P.OB)))].sort((x, y) => x - y),
    );
    // the products decide as the cross products of the two ratios do
    expect(TH.crossEqual(P.OC, P.OA, P.OD, P.OB)).toBe(false);
    expect(askWords(s)).toEqual({ card: 'الجداء', held: 'يقارَن به', fell: 'لا يقارَن به' });
  });

  it('every ask CARRIES its figure, drawn to scale: its lengths as written, the points where the station says', () => {
    for (const s of asks) {
      const fig = s.figure;
      expect(fig, s.id).toBe(FIGURES[s.id === 'rounded' ? 'pipes' : s.id]);
      expect(validateGeoFigure(fig), s.id).toEqual([]);
      const seg = fig.segments.map((x) => (Array.isArray(x) ? { from: x[0], to: x[1] } : x));
      const given = seg.filter((x) => x.label != null);
      for (const x of given)
        expect(dist(fig, x.from, x.to) / num(x.label), `${s.id}: ${x.from}${x.to}`).toBeCloseTo(1, 9);
      // no parallel is drawn: whether there is one is the question
      expect(
        seg.filter((x) => x.arrows),
        s.id,
      ).toEqual([]);
      expect(
        formulas(s.text).filter((f) => /\d/.test(f)),
        s.id,
      ).toEqual(s.id === 'rounded' ? formulas(s.text).filter((f) => /\d/.test(f)) : []);
      expect(s.text.length, s.id).toBeLessThanOrEqual(150);
    }
    const [tent, bar, pipes] = [FIGURES.tent, FIGURES.bar, FIGURES.pipes];
    // the tent: M and N on the poles between the apex and the ground; then N above the apex, on (BS) prolonged
    expect(between(tent, 'M', 'S', 'A') && between(tent, 'N', 'S', 'B')).toBe(true);
    expect(between(bar, 'M', 'S', 'A') && between(bar, 'S', 'N', 'B')).toBe(true);
    // the pipes: A between O and C, B between O and D; the cross pipes look parallel, they are not (the law above)
    expect(between(pipes, 'A', 'O', 'C') && between(pipes, 'B', 'O', 'D')).toBe(true);
    const slope = (f, a, b) => Math.atan2(f.points[b][1] - f.points[a][1], f.points[b][0] - f.points[a][0]);
    expect(Math.abs(slope(pipes, 'A', 'B') - slope(pipes, 'C', 'D'))).toBeLessThan(0.05); // they LOOK parallel
    expect(Math.abs(slope(tent, 'M', 'N') - slope(tent, 'A', 'B'))).toBeLessThan(1e-9); // the tent's bar IS
    expect(Math.abs(slope(bar, 'M', 'N') - slope(bar, 'A', 'B'))).toBeGreaterThan(0.2); // and above the apex it is not
  });

  it('draws each figure for the back of the class: labels of 18 px at 1366 × 768, beside the cards, none on another', () => {
    for (const s of asks) {
      const f = boardFigure(s.figure);
      expect(f.label, s.id).toBeGreaterThanOrEqual(BOARD_LABEL_PX);
      expect(f.width, s.id).toBeLessThanOrEqual(500);
      expect(f.height, s.id).toBeLessThanOrEqual(480);
      expect(overlaps(s.figure), s.id).toEqual([]);
    }
  });

  it('writes only true relations in what the class reads, every formula in LaTeX', () => {
    const count = allTrue(SCRIPT.steps.flatMap((s) => [s.text, s.after].filter(Boolean)));
    expect(count).toBeGreaterThanOrEqual(8);
    for (const s of SCRIPT.steps)
      for (const f of formulas([s.text, s.after].join(' '))) expect(f, s.id).not.toMatch(/[×*÷]/);
  });

  it('speaks of a bar and of pipes — never a plank’s word, never « wrong »', () => {
    expect('لوح 5').toMatch(FOREIGN);
    expect(JSON.stringify(SCRIPT)).not.toMatch(FOREIGN);
    expect(JSON.stringify(MEMO)).not.toMatch(FOREIGN);
  });

  it('holds ONE of its numbers a line of code, and uses its OWN numbers: none of the bank, of a story, of the world', () => {
    const headline = Object.values(BOARD)
      .flatMap((g) => Object.values(g))
      .filter((x) => String(x).length >= 2);
    for (const file of ['./script.js', './memo.js']) {
      const lines = readFileSync(new URL(file, import.meta.url), 'utf8').split('\n');
      for (const l of lines) {
        const found = headline.filter((x) => new RegExp(`(?<![0-9,/])${x}(?![0-9,/])`).test(l));
        expect(new Set(found).size, `${file}: « ${l.trim()} »`).toBeLessThanOrEqual(1);
      }
    }
    expect(WORLD_GROUPS.length).toBeGreaterThanOrEqual(20);
    ownNumbers('tent', [T.SA, T.SM, T.SB, T.SN]);
    ownNumbers('pipes', [P.OA, P.OC, P.OB, P.OD, COMPUTED.lcd, ...Object.values(COMPUTED.pp)]);
    ownNumbers('shears', Object.values(SHEARS));
    ownNumbers('shelf', [...Object.values(SHELF), write(times(SHELF.OC, SHELF.OB)), write(times(SHELF.OA, SHELF.OD))]);
    // the board's ratios are none the student's world gives him
    const worldK = [];
    for (const c of [...Object.values(NUMBERS.aksiya), ...Object.values(NUMBERS.madbuta)])
      if (c && c.r1) worldK.push(c.r1, c.r2);
    for (const k of [over(T.SM, T.SA), over(SHEARS.OC, SHEARS.OA)])
      for (const x of worldK) expect(equal(k, x), `${write(k)} is a ratio of the world`).toBe(false);
  });

  it('names each key with the tablet of the STUDENT’S world: the two keys in order, then the copybook', () => {
    expect(names.map((s) => s.tablet)).toEqual(KEYS);
    expect(KEYS).toEqual(['al-aksiya', 'muqarana-madbuta']);
    const traced = SCRIPT.steps.filter((s) => s.kind === 'trace').flatMap((s) => s.tablets);
    expect(traced).toEqual(KEYS);
    for (const s of names) expect(s.recall.length, s.id).toBeGreaterThanOrEqual(2);
  });

  it.runIf(Boolean(TABLETS_LOADER))(
    'each recall word stands in its tablet’s words (never inside a formula)',
    async () => {
      const { TABLETS } = await TABLETS_LOADER();
      if (JOURNEY_LOADER) expect((await JOURNEY_LOADER()).KEYS).toEqual(KEYS);
      for (const s of names) {
        const t = TABLETS[s.tablet];
        expect(t, s.tablet).toBeTruthy();
        const text = [...t.lines, ...(t.list ?? [])].join(' ').replace(/\$[^$]+\$/g, ' ');
        for (const w of s.recall) expect(text, `${s.tablet}: « ${w} »`).toContain(w);
        expect(t.math.length, s.tablet).toBeLessThanOrEqual(2);
      }
    },
  );
});

describe('الخاصية العكسية — the written memo', () => {
  it('has every part of a good lesson plan and runs the four moments in a 45-minute hour', () => {
    expect(partKeys()).toHaveLength(9);
    for (const k of [
      'glance',
      'criteria',
      'openings',
      'phases',
      'anticipated',
      'sequence',
      'written',
      'exit',
      'support',
      'extend',
      'next',
      'connect',
      'stands',
    ])
      expect(MEMO[k], k).toBeTruthy();
    expect(MEMO.title).toBe(SCRIPT.title);
    expect(MEMO.phases.map((p) => p.moment)).toEqual([...MOMENTS]);
    expect(MEMO.glance.minutes.map((m) => m.moment)).toEqual([...MOMENTS]);
    expect(MEMO.glance.minutes.reduce((s, m) => s + m.min, 0)).toBe(45);
    expect(MEMO.phases.map((p) => p.min)).toEqual(MEMO.glance.minutes.map((m) => m.min));
    expect(JSON.stringify(MEMO)).not.toContain('وضع القسم');
    expect(JSON.stringify(MEMO)).not.toContain('نقطة التعلّم');
    // the two الكفاءات of the lesson: the proof of parallel lines, the order of the points, the proof of « not parallel »
    expect(MEMO.criteria).toHaveLength(3);
    expect(JSON.stringify(MEMO)).not.toMatch(WORLD_WORDS);
  });

  it('writes no formula where the memo page draws plain text', () => {
    const plain = [
      MEMO.glance.goal,
      MEMO.glance.idea,
      MEMO.glance.trap,
      MEMO.stands,
      MEMO.next,
      ...MEMO.sequence,
      ...MEMO.criteria.map((c) => c.can),
      ...MEMO.openings.flatMap((o) => [o.title, o.story, o.ask, o.why, o.expect]),
      ...MEMO.phases.flatMap((p) => [p.name, p.aim, p.teacher, p.class, p.watch]),
    ];
    for (const t of plain) expect(t, t).not.toContain('$');
    for (const t of plain) expect(t, t).not.toMatch(/\d\s*\/\s*\d|[A-Za-z]/);
  });

  it('proposes three openings, the board’s one first, each with a valid figure to scale and its truth computed', () => {
    expect(MEMO.openings.map((o) => o.id)).toEqual(['tent', 'shears', 'shelf']);
    expect(MEMO.openings.filter((o) => o.board).map((o) => o.id)).toEqual(['tent']);
    const [tent, shears, shelf] = MEMO.openings;
    expect(tent.figure).toBe(FIGURES.tent);
    for (const x of [T.SA, T.SB, T.SM, T.SN]) expect(tent.story).toContain(x);
    for (const o of MEMO.openings) {
      expect(validateGeoFigure(o.figure), o.id).toEqual([]);
      expect(overlaps(o.figure), o.id).toEqual([]);
      for (const x0 of o.figure.segments) {
        const x = Array.isArray(x0) ? { from: x0[0], to: x0[1] } : x0;
        if (x.label != null)
          expect(dist(o.figure, x.from, x.to) / num(x.label), `${o.id}: ${x.from}${x.to}`).toBeCloseTo(1, 9);
      }
    }
    for (const x of Object.values(SHEARS)) expect(shears.story).toContain(x);
    for (const x of Object.values(SHELF)) expect(shelf.story).toContain(x);
    // the shears: a butterfly (C across O from A, D across O from B), equal ratios and the same order — parallel
    const sh = TH.converse({ b: SHEARS.OA, bp: `-${SHEARS.OC}`, c: SHEARS.OB, cp: `-${SHEARS.OD}` });
    expect(sh.parallel).toBe(true);
    expect(between(shears.figure, 'O', 'A', 'C') && between(shears.figure, 'O', 'B', 'D')).toBe(true);
    // the shelves: two ratios that round alike to 0,1 and differ — not parallel
    const sf = TH.converse({ b: SHELF.OA, bp: SHELF.OC, c: SHELF.OB, cp: SHELF.OD });
    expect(sf.ratiosEqual).toBe(false);
    expect(TH.rounded(sf.ratioB, 1)).toBe(TH.rounded(sf.ratioC, 1));
  });

  it('anticipates answers (right and wrong) with a question to check and one to push forward', () => {
    expect(MEMO.anticipated.filter((a) => a.kind === 'miss').length).toBeGreaterThanOrEqual(3);
    expect(MEMO.anticipated.some((a) => a.kind === 'right')).toBe(true);
    for (const a of MEMO.anticipated) {
      expect(a.assess, a.says).toBeTruthy();
      expect(a.advance, a.says).toBeTruthy();
      expect(a.assess).not.toBe(a.advance);
    }
    expect(allTrue(MEMO.anticipated.filter((a) => a.kind === 'right').map((a) => a.says))).toBeGreaterThanOrEqual(2);
  });

  it('writes only true relations: the glance, the criteria, the written trace, the exit ticket, the support', () => {
    const texts = [
      ...MEMO.glance.three,
      ...MEMO.criteria.map((c) => c.see),
      MEMO.connect,
      ...MEMO.written,
      ...MEMO.exit.flatMap((e) => [e.q, e.a]),
      ...MEMO.support,
      ...MEMO.extend,
    ];
    expect(allTrue(texts)).toBeGreaterThanOrEqual(10);
    expect(MEMO.exit).toHaveLength(3);
    // exit 1: 6/15 = 8/20 = 2/5, nested — parallel; exit 2: 11 × 9 ≠ 7 × 14 — not parallel; exit 3: the order
    expect(TH.converse({ b: '15', bp: '6', c: '20', cp: '8' }).parallel).toBe(true);
    expect(TH.crossEqual('11', '7', '14', '9')).toBe(false);
    expect(MEMO.exit[2].a).toMatch(/^لا/);
    // the extension: D for the pipes is OC × OB ÷ OA, not a whole number
    expect(read(over(times(P.OC, P.OB), P.OA)).d).not.toBe(1n);
    for (const ex of MEMO.exit) {
      ownQuestion(
        `exit « ${ex.q.slice(0, 20)} »`,
        [...ex.q.matchAll(/= (\d+)\$/g)].map((m) => m[1]),
      );
    }
  });
});

describe('الخاصية العكسية — the class test (content/class-tests/4am/aksiya-talis.json)', () => {
  const all = [...CLASS_TEST.start, ...CLASS_TEST.end, ...CLASS_TEST.pool];
  it('is the lesson’s, and uses its own numbers: no pair of the bank, of a story, of the world', () => {
    expect([CLASS_TEST.lesson, CLASS_TEST.grade]).toEqual(['aksiya-talis', '4am']);
    for (const q of all) {
      const nums = [...q.text.matchAll(/(?<!\d|\{,\})\d+(?!\d|\{,\})/g)].map((m) => m[0]);
      ownQuestion(q.id, q.kind === 'number' ? [...nums, String(q.answer)] : nums);
    }
  });
  it('asks the new lesson as plain geometry: no key’s name, no word of the world', () => {
    for (const q of all) {
      expect(q.text, q.id).not.toMatch(WORLD_WORDS);
      if (CLASS_TEST.start.includes(q)) for (const k of KEY_WORDS) expect(q.text, q.id).not.toMatch(k);
    }
  });
  it('each « … ، إذن متوازيان » sentence is true exactly when the core law says the lines are parallel', () => {
    // a sentence « $p \times q = r \times s$ ، إذن (…) ∥ (…) » about two ratios from the vertex, the points in order
    const sentences = all.filter((q) => q.check.type === 'equality' && q.text.includes('\\parallel'));
    expect(sentences.length).toBeGreaterThanOrEqual(3);
    for (const q of sentences) {
      const [l, r] = q.check.expr.split(' = ').map((x) => x.split(' \\times ').map(Number));
      expect(q.text, q.id).toMatch(/إذن \$\([A-Z]{2}\) \\parallel \([A-Z]{2}\)\$/);
      const truth = l[0] * l[1] === r[0] * r[1];
      expect(q.answer, q.id).toBe(truth);
    }
  });
});
