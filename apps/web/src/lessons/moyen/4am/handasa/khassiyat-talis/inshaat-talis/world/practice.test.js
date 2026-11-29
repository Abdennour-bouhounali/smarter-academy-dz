import { describe, it, expect } from 'vitest';
import { rng } from '../../../../../../common/gameworld/kit/random';
import { SUMMARY } from '../../../../../../common/gameworld/kit/ladder';
import { roundOfWave } from '../../../../../../common/gameworld/nilePyramids/practice';
import { plain } from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import { ladder, PRACTICE_MAP, PRACTICE_NODES } from './practice';
import { isRight, LEG_MIX, SPARE, THINK } from './run';
import { KEYS } from './journey';
import { KNOWLEDGE } from './knowledge';
import { TEXT } from './text';

const runs = (seeds, salt) =>
  ladder.LEVEL_ORDER.flatMap(({ node, level, id }) =>
    Array.from({ length: seeds }, (_, s) =>
      ladder.makeRun(rng((s + 1) * salt + level * 7 + node), node, level),
    ).flatMap((run) => run.map((w) => ({ w, node, id }))),
  );
const RULE_WORDS = /متقايس|موازي|جهة|جهتين|متناسب|طالس|الحدّ الأصغر/;

describe('« فضاء التدريب » — the practice ladder of « إنشاءات هندسية وتطبيقات خاصية طالس »', () => {
  it('one node per key and a summary node, two levels each from the easiest, each named and placed on the hub', () => {
    expect(PRACTICE_NODES.map((n) => n.id)).toEqual([...KEYS, SUMMARY]);
    for (const node of PRACTICE_NODES) {
      expect(TEXT.levels[node.id], node.id).toHaveLength(node.levels.length);
      expect(PRACTICE_MAP.positions[node.id], node.id).toBeTruthy();
      const speeds = node.levels.map((l) => l.speed);
      expect([...speeds].sort((x, y) => x - y)).toEqual(speeds);
    }
    expect(ladder.LEVEL_ORDER).toHaveLength(7);
  });

  it('the felucca’s leg after a key asks the kinds of that key’s first level (design §7.2); 📏 has no leg', () => {
    const kinds = (mix) => [...new Set(mix.map(([k]) => k))].sort();
    expect(kinds(LEG_MIX[0])).toEqual(kinds(PRACTICE_NODES[0].levels[0].mix));
    expect(kinds(LEG_MIX[2])).toEqual(kinds(PRACTICE_NODES[1].levels[0].mix));
    expect(Object.keys(LEG_MIX)).toEqual(['0', '2']);
    // the summary: one of each of the seven kinds
    expect(kinds(PRACTICE_NODES[3].levels[0].mix)).toHaveLength(7);
  });

  it('a level that opens with a key asks only what that key gives; the summary mixes all three', () => {
    const owner = (w) => w.key;
    for (const { w, node } of runs(15, 131)) {
      const id = PRACTICE_NODES[node].id;
      if (id !== SUMMARY) expect(owner(w), `${id} ${w.type}`).toBe(id);
      expect(w.gates.filter((g) => isRight(w, g))).toHaveLength(1);
      plain(w.say);
    }
    const summaryKeys = new Set(
      runs(15, 977)
        .filter(({ node }) => PRACTICE_NODES[node].id === SUMMARY)
        .map(({ w }) => w.key),
    );
    expect([...summaryKeys].sort()).toEqual([...KEYS].sort());
  });

  it('every buoy of every level carries its kind’s thinking time plus five seconds (the rail spaces the rows by it)', () => {
    ladder.nodes.forEach((node, n) =>
      node.levels.forEach((_, l) => {
        for (const w of ladder.makeRun(rng(n * 7 + l + 1), n, l)) expect(w.seconds).toBe(THINK[w.type] + SPARE);
      }),
    );
  });

  it('every buoy of every level is a bare calculation to the river (`roundOfWave`): no figure, no point (owner, 2026-11-27)', () => {
    ladder.nodes.forEach((node, n) =>
      node.levels.forEach((_, l) => {
        for (const w of ladder.makeRun(rng(n * 7 + l + 1), n, l)) {
          const r = roundOfWave(w);
          expect(r, w.type).not.toHaveProperty('figure');
          expect(r.ask).toBe('أكمل');
          expect(r.tex.replace(/\\[a-z]+/g, ''), r.tex).not.toMatch(/[A-Za-z]/);
        }
      }),
    );
  });

  it('the second level of every node draws the bigger numbers (`{ big: true }`), the first the small ones', () => {
    for (const node of PRACTICE_NODES) {
      for (const [, params] of node.levels[0].mix) expect(params.big, node.id).toBeFalsy();
      for (const [, params] of node.levels[1]?.mix ?? []) expect(params.big, node.id).toBe(true);
    }
    // the numbers an order shows, at each level of each node: the second's largest above the first's
    const biggest = (node, level) =>
      Math.max(
        ...Array.from({ length: 20 }, (_, s) => ladder.makeRun(rng((s + 1) * 211 + node), node, level))
          .flat()
          .flatMap((w) => (w.tex.match(/\d+/g) ?? []).map(Number)),
      );
    ladder.nodes.forEach((node, n) => {
      if (node.levels.length > 1) expect(biggest(n, 1), node.id).toBeGreaterThan(biggest(n, 0));
    });
  });

  it('the hub names no key and no rule before its forge', () => {
    const shown = [PRACTICE_MAP.root, ...PRACTICE_MAP.edges.map((e) => e[2]).filter(Boolean)];
    for (const line of shown) {
      plain(line);
      expect(line, line).not.toMatch(RULE_WORDS);
    }
  });

  it('the map is laid out as lesson 1’s: the longest name inside, no label on a node', () => {
    const P = PRACTICE_MAP.positions;
    // a node's name is its key's title (the memo sheet's, the tablet's at wave 2), or the summary's
    const titles = Object.fromEntries(
      Object.values(KNOWLEDGE.modules)
        .flat()
        .map((m) => [m.id, m.title]),
    );
    const nameOf = (id) => (id === SUMMARY ? TEXT.summary.title : titles[id]);
    const boxes = (id) => {
      const [x, y] = P[id];
      if (id === 'root') {
        const h = ([...PRACTICE_MAP.root].length * 8.5 + 38) / 5.9 / 2;
        return [[x - h, x + h, y - 4, y + 4]];
      }
      const h = ([...nameOf(id)].length * 7 + 16) / 5.9 / 2;
      return [
        [x - 5.6, x + 5.6, y - 13, y + 4],
        [x - h, x + h, y + 4, y + 13],
      ];
    };
    const meet = (p, q) => p[0] < q[1] && q[0] < p[1] && p[2] < q[3] && q[2] < p[3];
    const ids = Object.keys(P);
    for (const id of ids)
      for (const [x0, x1, y0, y1] of boxes(id)) {
        expect(x0, id).toBeGreaterThanOrEqual(2);
        expect(x1, id).toBeLessThanOrEqual(98);
        expect(y0, id).toBeGreaterThanOrEqual(1);
        expect(y1, id).toBeLessThanOrEqual(99);
      }
    for (const a of ids)
      for (const b of ids)
        if (a < b) for (const p of boxes(a)) for (const q of boxes(b)) expect(meet(p, q), `${a} on ${b}`).toBe(false);
    for (const [a, b, label] of PRACTICE_MAP.edges.filter((e) => e[2])) {
      const [mx, my] = [(P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2];
      const h = ([...label].length * 6 + 18) / 5.9 / 2;
      const box = [mx - h, mx + h, my - 2.5, my + 2.5];
      for (const id of ids) for (const q of boxes(id)) expect(meet(box, q), `« ${label} » on ${id}`).toBe(false);
    }
  });
});
