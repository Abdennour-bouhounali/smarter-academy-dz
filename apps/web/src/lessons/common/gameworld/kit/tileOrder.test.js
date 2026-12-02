/**
 * The tiles' order on the screen (forge.js › tileOrder; gate B of unit 9, 2026-11-29): every forge of every v2 lesson
 * shows its tiles in a stable order of its own, never the right tile first in all its columns.
 */
import { describe, it, expect } from 'vitest';
import { tileOrder } from './forge';

const LESSONS = import.meta.glob('../../../moyen/**/world/forges.js', { eager: true });
const FORGES = Object.entries(LESSONS).flatMap(([path, mod]) =>
  Object.values(mod.FORGES ?? {})
    .filter((f) => f?.slots?.length && typeof f.isTheRule === 'function')
    .map((f) => [`${path.split('/').slice(-3, -2)[0]} › ${f.key}`, f]),
);

describe('the forge tiles’ order', () => {
  it('finds the forges of the lessons', () => {
    expect(FORGES.length).toBeGreaterThan(10);
  });
  it.each(FORGES)('%s: the same order every time, every tile once', (_, forge) => {
    const a = tileOrder(forge);
    expect(tileOrder(forge)).toEqual(a);
    for (const s of forge.slots) expect(a[s.id].map((o) => o.id).sort()).toEqual(s.options.map((o) => o.id).sort());
  });
  it.each(FORGES)('%s: the right tile is not first in every column', (_, forge) => {
    let right = [{}];
    for (const s of forge.slots) right = right.flatMap((r) => s.options.map((o) => ({ ...r, [s.id]: o.id })));
    const rule = right.find((r) => forge.isTheRule(r));
    // (a forge whose every column holds one tile — a rule written by his experiment — has no order to choose)
    if (!rule || forge.slots.every((s) => s.options.length < 2)) return;
    const order = tileOrder(forge);
    expect(forge.slots.every((s) => order[s.id][0].id === rule[s.id])).toBe(false);
  });
});
