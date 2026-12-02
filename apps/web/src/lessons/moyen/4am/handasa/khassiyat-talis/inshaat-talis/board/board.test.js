import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { SCRIPT, BOARD, KEYS, FIGURES, ASKED } from './script';
import { MEMO, MEMO_NUMBERS } from './memo';
import { MOMENTS } from '../../../../../../../features/classSession/boardLessons';
import { partKeys } from '../../../../../../../features/classSession/lessonMemos';
import { askWords, askHeld, askProof } from '../../../../../../../features/classSession/lessonScripts';
import { boardFigure, BOARD_LABEL_PX } from '../../../../../../../features/classSession/boardFigure';
import { layoutGeoFigure, validateGeoFigure } from '../../../../../../common/components/geoFigure';
import { compare, equal, minus, over, plus, read, times, write } from '../../../../../../common/gameworld/kit/exact';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { GIVENS, NUMBERS } from '../world/math';

/** « حصّة القسم » of `inshaat-talis`: every length the board and the memo say is computed here, never trusted. */
const KINDS = ['ask', 'name', 'trace'];
const asks = SCRIPT.steps.filter((s) => s.kind === 'ask');
const names = SCRIPT.steps.filter((s) => s.kind === 'name');
const said = (s) => [s.title, s.text, s.question, s.after, s.cue].filter(Boolean).join(' ');
/** Every « $…$ » of a text, without its dollars. */
const formulas = (text) => [...String(text).matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
const TABLETS_LOADER = Object.values(import.meta.glob('../world/tablets.js'))[0] ?? null;
const JOURNEY_LOADER = Object.values(import.meta.glob('../world/journey.js'))[0] ?? null;
const w = (x) => write(x);

// ── an EXACT evaluator of the board's formulas (lesson 1's): numbers « 7{,}5 », \dfrac{…}{…}, \times, +, −, ( ); a side
// with a letter, a root or a power is skipped; relations =, \neq, <, > between the numeric sides ──
function side(src) {
  const s = src
    .replace(/\{,\}/g, ',')
    .replace(/\\times/g, '*')
    .replace(/\\dfrac/g, '§');
  if (/[A-Za-z\\^]/.test(s)) return null;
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
/** Is every relation between the numeric sides of a formula true? null when fewer than two sides are numbers. */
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
/** The words a length never speaks (a plank's, a bridge's, a verdict of error). */
const FOREIGN = /(?<![ء-ي])(?:ال|بال|و|ب|ف)?(?:لوح|ألواح|يثبت|ثبت|ينهار|انهار|جسر|جسور|خطأ|خاطئ|غلط)(?![ء-ي])/;
/** The names of each key as a cue or a text could say them before its naming (design §3.6, the forbidden words). */
const KEY_WORDS = [
  /متقايسة|العلامة الأخيرة|بأيّ فتحة|تقسيم قطعة|\\dfrac\{k\}\{n\}/,
  /مختلفتين|مختلفتان|الجهة نفسها|الحدّ الأصغر|p \+ q/,
  /الرابع المتناسب|b \\times c|نصل \$C\$ بـ \$E\$|إنشاء قطعة/,
];

/** Each station recomputed from BOARD alone, with kit/exact: the right card and the error each other card makes. */
const { fence: FE, road: RD, tank: TK, plan: PL, yard: YD } = BOARD;
const root = (n) => `√${n}`;
const FIG = (() => {
  const roadParts = String(RD.M.p + RD.M.q);
  const tankParts = String(TK.N.p - TK.N.q);
  const x = over(times(PL.b, PL.c), PL.a);
  const sq = plus(times(YD.AB, YD.AB), times(YD.AC, YD.AC));
  return {
    fence: {
      right: w(over(FE.AB, String(FE.n))),
      wrong: { stepTaken: FE.step, oneMore: w(over(FE.AB, String(FE.n + 1))) },
      data: [FE.AB],
      measured: num(over(FE.AB, String(FE.n))),
    },
    road: {
      right: w(times(over(String(RD.M.p), roadParts), RD.PQ)),
      wrong: { otherPart: w(times(over(String(RD.M.q), roadParts), RD.PQ)), oneShare: w(over(RD.PQ, roadParts)) },
      data: [RD.PQ, `${RD.M.p}/${RD.M.q}`],
    },
    tank: {
      right: w(times(over(String(TK.N.p), tankParts), RD.PQ)),
      wrong: {
        fromQ: w(times(over(String(TK.N.q), tankParts), RD.PQ)),
        partForWhole: w(times(over(String(TK.N.p), String(TK.N.q)), RD.PQ)),
        between: w(times(over(String(TK.N.p), String(TK.N.p + TK.N.q)), RD.PQ)),
      },
      data: [RD.PQ, `${TK.N.p}/${TK.N.q}`],
    },
    plan: {
      right: w(x),
      wrong: { piece: w(minus(PL.c, x)), added: w(minus(plus(PL.b, PL.c), PL.a)) },
      data: [PL.a, PL.b, PL.c],
    },
    yard: {
      right: root(w(sq)),
      wrong: { sum: w(plus(YD.AB, YD.AC)), difference: root(w(minus(times(YD.AB, YD.AB), times(YD.AC, YD.AC)))) },
      data: [YD.AB, YD.AC, w(sq)],
    },
  };
})();
function num(x) {
  const r = read(x);
  return Number(r.n) / Number(r.d);
}
/** A card's length as a JS number: « 5,75 », « √317 ». */
const valueOfCard = (c) => (String(c).startsWith('√') ? Math.sqrt(num(String(c).slice(1))) : num(c));

/** The lengths each figure writes, as written (the one asked is « ? »). */
const GIVEN = {
  fence: [FE.AB, FE.step],
  road: [RD.PQ],
  tank: [RD.PQ],
  plan: [PL.a, PL.b, PL.c],
  yard: [YD.AB, YD.AC],
};
const seg = (x) => (Array.isArray(x) ? { from: x[0], to: x[1] } : x);
const dist = (fig, a, b) => Math.hypot(...[0, 1].map((k) => fig.points[a][k] - fig.points[b][k]));
/** The labels of a figure (point names shown, lengths) whose boxes meet, as GeoFigure lays them out. */
function overlaps(fig) {
  const L = layoutGeoFigure(fig);
  const hidden = new Set(fig.hidden ?? []);
  const boxes = Object.entries(L.pointLabels)
    .filter(([k]) => !hidden.has(k))
    .map(([k, q]) => [k, q[0], q[1] - 5, 10 * k.length, 14]);
  for (const x of fig.segments.map(seg)) {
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
/** The world's numbers, group by group (GIVENS and NUMBERS of `world/math.js`): only the telling ones (≥ 10, a decimal, a fraction). */
const numbersIn = (v) =>
  [...JSON.stringify(v).matchAll(/\d+\/\d+|\d+,\d+|\d+/g)].map((m) => m[0]).filter((x) => /[,/]/.test(x) || +x >= 10);
/** A group is one leaf of the world's data: an object or a list whose values are all numbers or texts (a round, a case). */
const leaves = (v) => {
  if (v == null || typeof v !== 'object') return [];
  const vals = Object.values(v);
  return vals.every((x) => x == null || typeof x !== 'object') ? [v] : vals.flatMap(leaves);
};
const WORLD_GROUPS = [GIVENS, NUMBERS].flatMap(leaves).map((g) => new Set(numbersIn(g)));
const worldPair = (group) => {
  const mine = [...new Set(group.flatMap(numbersIn))];
  return WORLD_GROUPS.find((g) => mine.filter((x) => g.has(x)).length >= 2) ?? null;
};

describe('إنشاءات هندسية — the evaluator of the board’s formulas', () => {
  it('says the truth on hand-worked cases', () => {
    expect(holds('\\dfrac{AM_1}{AB} = \\dfrac{5}{20} = \\dfrac{1}{4}')).toBe(true);
    expect(holds('\\dfrac{5}{20} = \\dfrac{1}{5}')).toBe(false);
    expect(holds('AM_1 = \\dfrac{23}{4} = 5{,}75')).toBe(true);
    expect(holds('OF = \\dfrac{9 \\times 19}{15} = 11{,}4')).toBe(true);
    expect(holds('BC^2 = 14^2 + 11^2 = 317')).toBe(null); // a power: not judged here (checked below by hand)
    expect(holds('\\dfrac{MP}{MQ} = \\dfrac{PF}{QE}')).toBe(null);
  });
});

describe('إنشاءات هندسية — the script of the lesson on the board', () => {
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
        expect(s[k] ?? '', `${s.id}.${k}`).not.toMatch(/[A-Za-z]/);
      }
      for (const k of ['cue', 'question', 'title', 'text', 'after'])
        expect((s[k] ?? '').replace(/\$[^$]+\$/g, ''), `${s.id}.${k}`).not.toMatch(/\d\s*\/\s*\d|[A-Za-z]/);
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
  });

  it('every ask’s answer is the right length, computed from the board — the one card the board says agrees', () => {
    expect(asks.map((s) => s.id)).toEqual(['fence', 'road', 'tank', 'plan', 'yard']);
    for (const s of asks) {
      const f = FIG[s.id];
      expect(s.answer, s.id).toEqual([f.right]);
      expect(askProof(s), s.id).toBe('none');
      expect(
        s.options.filter((o) => askHeld(s, o)),
        s.id,
      ).toEqual(s.answer);
      // the other cards are the errors the lesson fights, each computed, each wrong; every card is text, written with a
      // comma (never a JS decimal point) or a root
      expect([...s.options].sort(), s.id).toEqual([f.right, ...Object.values(f.wrong)].sort());
      for (const o of s.options) {
        expect(typeof o, s.id).toBe('string');
        expect(o, s.id).toMatch(/^(√)?\d+(,\d+)?$/);
      }
      expect(new Set(s.options).size, s.id).toBe(s.options.length);
      expect(s.options.length, s.id).toBeGreaterThanOrEqual(3);
      expect(s.options.length, s.id).toBeLessThanOrEqual(6);
      expect(s.after, s.id).toContain('$');
    }
    expect(new Set(asks.map((s) => s.options.indexOf(s.answer[0]))).size).toBeGreaterThanOrEqual(2);
    // 🪢 the share has a finite decimal, and the step is not it; 📏 the hypotenuse has no whole value
    expect(FIG.fence.right).toBe('5,75');
    expect(Number.isInteger(Math.sqrt(num(FIG.yard.data[2])))).toBe(false);
  });

  it('every ask CARRIES its figure, drawn to scale: its given lengths, « ? » on the one asked, measured = the answer', () => {
    for (const s of asks) {
      const fig = s.figure;
      expect(fig, s.id).toBe(FIGURES[s.id]);
      expect(validateGeoFigure(fig), s.id).toEqual([]);
      const segs = fig.segments.map(seg);
      const given = segs.filter((x) => x.label != null && x.label !== ASKED);
      expect(given.map((x) => x.label).sort(), s.id).toEqual(GIVEN[s.id].map(String).sort());
      for (const x of given)
        expect(dist(fig, x.from, x.to) / num(x.label), `${s.id}: ${x.from}${x.to}`).toBeCloseTo(1, 9);
      const asked = segs.filter((x) => x.label === ASKED);
      expect(asked, s.id).toHaveLength(1);
      expect(dist(fig, asked[0].from, asked[0].to), s.id).toBeCloseTo(valueOfCard(s.answer[0]), 9);
      // the parallels are parallel (all of them, whatever their number)
      const par = segs.filter((x) => x.arrows);
      const dir = (x) => [0, 1].map((k) => fig.points[x.to][k] - fig.points[x.from][k]);
      if (s.id !== 'yard') expect(par.length, s.id).toBeGreaterThanOrEqual(2);
      for (const x of par.slice(1)) {
        const [u, v] = [dir(par[0]), dir(x)];
        expect(u[0] * v[1] - u[1] * v[0], `${s.id}: ${x.from}${x.to}`).toBeCloseTo(0, 6);
      }
      expect(s.text.length, s.id).toBeLessThanOrEqual(130);
    }
    // the yard is right-angled at A
    expect(FIGURES.yard.rightAngles).toEqual([['B', 'A', 'C']]);
  });

  it('draws the constructions as the class makes them: equal steps, the last mark joined, the marks of one opening', () => {
    // 🪢 n equal steps from A, Pn joined to B, the parallel through each other mark meets [AB] at k/n of it
    const f = FIGURES.fence;
    const steps = f.segments.map(seg).filter((x) => x.ticks);
    expect(steps).toHaveLength(FE.n);
    for (const x of steps) expect(dist(f, x.from, x.to)).toBeCloseTo(num(FE.step), 9);
    expect(f.segments.map(seg).some((x) => x.from === `P${FE.n}` && x.to === 'B' && x.arrows)).toBe(true);
    for (let k = 1; k < FE.n; k += 1) expect(f.points[`M${k}`][0]).toBeCloseTo((num(FE.AB) * k) / FE.n, 9);
    // ⚖️ p marks from P and q from Q of one opening; the point where (EF) meets (PQ) is the right one, measured
    for (const [id, r, side0] of [
      ['road', RD.M, -1],
      ['tank', TK.N, 1],
    ]) {
      const g = FIGURES[id];
      const ticks = g.segments.map(seg).filter((x) => x.ticks);
      expect(ticks, id).toHaveLength(r.p + r.q);
      const len = dist(g, ticks[0].from, ticks[0].to);
      for (const x of ticks) expect(dist(g, x.from, x.to), id).toBeCloseTo(len, 9);
      expect(dist(g, 'P', 'F') / dist(g, 'Q', 'E'), id).toBeCloseTo(r.p / r.q, 9);
      expect(Math.sign(g.points.E[1]), `${id}: the side of Q's marks`).toBe(side0);
      expect(Math.sign(g.points.F[1]), id).toBe(1);
      // the point lies on line (EF)
      const pt = g.points[id === 'road' ? 'M' : 'N'];
      const [e, fp] = [g.points.E, g.points.F];
      expect((fp[0] - e[0]) * (pt[1] - e[1]) - (fp[1] - e[1]) * (pt[0] - e[0]), id).toBeCloseTo(0, 6);
    }
    expect(FIGURES.tank.points.N[0]).toBeGreaterThan(FIGURES.tank.points.Q[0]); // beyond Q: the side of the smaller term
  });

  it('draws each figure for the back of the class: labels of 18 px at 1366 × 768, none on another', () => {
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
    expect(count).toBeGreaterThanOrEqual(14);
    for (const s of SCRIPT.steps)
      for (const f of formulas([s.text, s.after].join(' '))) expect(f, s.id).not.toMatch(/[×*÷]/);
    // the powers the evaluator skips, by hand: BC² = AB² + AC²
    expect(step('yard').after).toContain(`${YD.AB}^2 + ${YD.AC}^2 = ${FIG.yard.data[2]}`);
    expect(num(FIG.yard.data[2])).toBe(num(YD.AB) ** 2 + num(YD.AC) ** 2);
  });

  it('speaks of lengths — never a plank’s word, never « wrong »', () => {
    expect(JSON.stringify(SCRIPT)).not.toMatch(FOREIGN);
    expect(JSON.stringify(MEMO)).not.toMatch(FOREIGN);
    for (const s of asks) expect(askWords(s), s.id).toEqual({ card: 'الطول', held: 'يوافق', fell: 'لا يوافق' });
  });

  it('holds ONE of its numbers a line of code, and uses its OWN numbers: none of the bank, of a story, of the world', () => {
    const headline = Object.values(BOARD)
      .flatMap((g) => Object.values(g))
      .filter((x) => typeof x !== 'object' && String(x).length >= 2);
    for (const file of ['./script.js', './memo.js']) {
      const lines = readFileSync(new URL(file, import.meta.url), 'utf8').split('\n');
      for (const l of lines) {
        const found = headline.filter((x) => new RegExp(`(?<![0-9,/])${x}(?![0-9,/])`).test(l));
        expect(new Set(found).size, `${file}: « ${l.trim()} »`).toBeLessThanOrEqual(1);
      }
    }
    const bank = readBank('inshaat-talis');
    const stories = storiesOf({ exceptId: 'inshaat-talis' });
    const groups = {
      ...Object.fromEntries(Object.entries(FIG).map(([id, f]) => [id, [...f.data, f.right]])),
      ribbon: [MEMO_NUMBERS.RIBBON.L, MEMO_NUMBERS.ribbonMm],
      map: [MEMO_NUMBERS.MAP.a, MEMO_NUMBERS.MAP.b, MEMO_NUMBERS.MAP.c, MEMO_NUMBERS.mapX],
    };
    for (const [id, g0] of Object.entries(groups)) {
      // a root « √317 » is checked as its number under the sign
      const group = [...new Set(g0.map((x) => String(x).replace('√', '')))];
      for (let i = 0; i < group.length; i += 1) {
        for (let j = i + 1; j < group.length; j += 1)
          expect(collisions(bank, [group[i], group[j]], { stories }).clear, `${id}: ${group[i]} ; ${group[j]}`).toBe(
            true,
          );
        expect(collisions(bank, [group[i]], { stories }).clear, `${id}: ${group[i]}`).toBe(true);
      }
      expect(worldPair(group), `${id}: a pair of the world`).toBe(null);
    }
    // the board's ratios are none the student's world builds with (the records and cases of GIVENS, as written; the
    // road's 7/6 is the design's, the inverse of the world's attack 6/7 — accepted, design §6)
    const worldRatios = leaves(GIVENS)
      .filter((g) => Number.isInteger(g.p) && Number.isInteger(g.q))
      .map((g) => `${g.p}/${g.q}`);
    expect(worldRatios.length).toBeGreaterThanOrEqual(5);
    for (const r of [RD.M, TK.N]) expect(worldRatios, `${r.p}/${r.q}`).not.toContain(`${r.p}/${r.q}`);
  });

  it('names each key with the tablet of the STUDENT’S world: the three keys in order, then the copybook', () => {
    expect(names.map((s) => s.tablet)).toEqual(KEYS);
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
        for (const word of s.recall) expect(text, `${s.tablet}: « ${word} »`).toContain(word);
        expect(t.math.length, s.tablet).toBeLessThanOrEqual(2);
      }
    },
  );
});

function step(id) {
  return SCRIPT.steps.find((s) => s.id === id);
}

describe('إنشاءات هندسية — the written memo', () => {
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
    // the two الكفاءات of the lesson: P1 by two keys, P2 by one — one criterion each key
    expect(MEMO.criteria).toHaveLength(3);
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

  it('proposes three openings, the board’s one first, each with its figure, its numbers computed', () => {
    expect(MEMO.openings.map((o) => o.id)).toEqual(['fence', 'ribbon', 'map']);
    expect(MEMO.openings.filter((o) => o.board).map((o) => o.id)).toEqual(['fence']);
    const [fence, ribbon, map] = MEMO.openings;
    expect(fence.figure).toBe(FIGURES.fence);
    expect(fence.story).toContain(FE.AB);
    expect(fence.expect).toContain(FIG.fence.right);
    for (const o of MEMO.openings) {
      expect(validateGeoFigure(o.figure), o.id).toEqual([]);
      expect(
        o.figure.segments.map(seg).filter((x) => x.label === ASKED),
        o.id,
      ).toHaveLength(1);
      expect(overlaps(o.figure), o.id).toEqual([]);
    }
    // the ribbon: its third has no finite decimal — no mark of the ruler gives it; the map: 17 × 14 ÷ 20 = 11,9
    const { RIBBON, MAP } = MEMO_NUMBERS;
    expect(write(over(times(RIBBON.L, '10'), String(RIBBON.n)))).toMatch(/\//);
    expect(ribbon.story).toContain(RIBBON.L);
    expect(write(over(times(MAP.b, MAP.c), MAP.a))).toBe('11,9');
    expect(dist(map.figure, 'O', 'F')).toBeCloseTo(11.9, 9);
    expect(map.story).toMatch(new RegExp(`${MAP.a}.*${MAP.b}.*${MAP.c}`));
  });

  it('anticipates answers (right and wrong) with a question to check and one to push forward — the wrong ones ARE wrong', () => {
    expect(MEMO.anticipated.filter((a) => a.kind === 'miss').length).toBeGreaterThanOrEqual(3);
    for (const a of MEMO.anticipated) {
      expect(a.assess, a.says).toBeTruthy();
      expect(a.advance, a.says).toBeTruthy();
      expect(a.assess).not.toBe(a.advance);
    }
    expect(allTrue(MEMO.anticipated.filter((a) => a.kind === 'right').map((a) => a.says))).toBeGreaterThanOrEqual(2);
    expect(equal(FIG.fence.wrong.stepTaken, FIG.fence.right)).toBe(false);
    expect(equal(FIG.tank.wrong.partForWhole, FIG.tank.right)).toBe(false);
    expect(equal(FIG.yard.wrong.sum, '0')).toBe(false);
    expect(num(FIG.yard.wrong.sum) ** 2).not.toBe(num(FIG.yard.data[2]));
  });

  it('writes only true relations: the glance, the criteria, the written trace, the exit ticket, the extension', () => {
    const texts = [
      ...MEMO.glance.three,
      ...MEMO.criteria.map((c) => c.see),
      MEMO.connect,
      ...MEMO.written,
      ...MEMO.exit.flatMap((e) => [e.q, e.a]),
      ...MEMO.support,
      ...MEMO.extend,
    ];
    expect(allTrue(texts)).toBeGreaterThanOrEqual(12);
    expect(MEMO.exit).toHaveLength(3);
    // exit 1: 5 parallels, 4/6 × 27 = 18; exit 2: 5/8 × 32 = 20; exit 3: 10 × 9 ÷ 6 = 15
    expect(write(times(over('4', '6'), '27'))).toBe('18');
    expect(write(times(over('5', plus('5', '3')), '32'))).toBe('20');
    expect(write(over(times('10', '9'), '6'))).toBe('15');
    // the extension: K before P with KP / KQ = 6/7 (the same side, 7 − 6 = 1 part on PQ); √13 then half of it
    const { K, root: r13 } = MEMO.extendCheck;
    expect(K.where).toBe('beforeA');
    expect(equal(over(K.MA, K.MB), over(String(RD.M.q), String(RD.M.p)))).toBe(true);
    expect(r13).toBe('13');
  });
});

describe('إنشاءات هندسية — the default class test (content/class-tests/4am/inshaat-talis.json)', () => {
  const test = JSON.parse(
    readFileSync(
      new URL('../../../../../../../../../../content/class-tests/4am/inshaat-talis.json', import.meta.url),
      'utf8',
    ),
  );
  const all = [...test.start, ...test.end];

  it('asks the need of the new lesson at the start, never its construction, with the numbers its check reads', () => {
    const teasers = test.start.filter((q) => q.teaser);
    expect(teasers).toHaveLength(2);
    for (const q of [...teasers, ...test.end.filter((x) => x.pairOf)]) {
      expect(q.check.type).toBe('divisible');
      expect(q.text).toContain(`$${q.check.a}$`);
      expect(q.text).toContain(`$${q.check.k}$`);
    }
    const start = test.start.map((q) => q.text).join(' ');
    for (const words of KEY_WORDS) expect(start).not.toMatch(words);
    expect(start).not.toMatch(/موازي|علامة|نصف مستقيم/);
  });

  it('uses lengths of its own: no pair of lengths of ten and more on a line of the bank, none of the world', () => {
    const bank = readBank('inshaat-talis');
    for (const q of all) {
      const lengths = [
        ...new Set(
          numbersIn(q.text)
            .concat(numbersIn(q.answer))
            .filter((x) => +x >= 10),
        ),
      ];
      for (let i = 0; i < lengths.length; i += 1)
        for (let j = i + 1; j < lengths.length; j += 1)
          expect(
            collisions(bank, [lengths[i], lengths[j]], { stories: [] }).clear,
            `${q.id}: ${lengths[i]} ; ${lengths[j]}`,
          ).toBe(true);
      expect(worldPair([q.text]), `${q.id}: a pair of the world`).toBe(null);
    }
  });
});
