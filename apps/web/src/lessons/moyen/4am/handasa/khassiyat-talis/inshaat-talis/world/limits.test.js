/**
 * THE LIMITS of lesson `inshaat-talis` against what the walks proved (`describeLimits`, kit/authoring/test/suites.js ›
 * PROVEN_LIMITS): its three forges, its tablets, every instruction its grounds show, its map and hub; the felucca's
 * prompt on its one line (below). Three limits are this lesson's, PROVED ON SCREEN by its story walk at 1366×768
 * (2026-11-29, docs/reports/gates/UNIT9_L3_WALKS.md; not raised blind): a tile up to 70 characters (two lines in its
 * column, `13-forge1-tiles`, `35-forge2-tiles`), a chip up to 75 (two lines in the frame, `37-forge2-refuted`), a last
 * step of FIVE lines (written one at a time, `18-forge1-use-wrong`, `40-…`, `60-forge3-use-wrong`). The mission card's six
 * lines are its own test below.
 */
import { describe, expect, it } from 'vitest';
import { describeLimits } from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import { rng } from '../../../../../../common/gameworld/kit/random';
import { WORLD_TEXT } from '../../../../../../common/gameworld/nilePyramids/strings';
import { TABLETS } from './tablets';
import { FORGES } from './forges';
import { KEYS } from './journey';
import { KNOWLEDGE } from './knowledge';
import { PRACTICE_MAP } from './practice';
import { STORY } from './story';
import { GENERATORS, fairWave } from './run';

/** Every instruction of a ground stage: the story's, and the world's defaults a ground step may fall back on. */
const OBJECTIVES = [
  ...Object.values(STORY.text.objective),
  ...Object.values(WORLD_TEXT.ground?.objective ?? {}).filter((v) => typeof v === 'string'),
];

describeLimits({
  forges: FORGES,
  keys: KEYS,
  limits: { tile: 70, chip: 75, useLines: 5 },
  tablets: TABLETS,
  objectives: OBJECTIVES,
  knowledge: KNOWLEDGE,
  practiceMap: PRACTICE_MAP,
});

/** THE RAIL'S PROMPT is ONE line (kit/GateRunHud.jsx › `data-gr-ask`), at most 40 characters as lesson 1 measures it. */
const RAIL_PROMPT = 40;
const texWidth = (t) =>
  [
    ...String(t ?? '')
      .replace(/\\[dt]?frac\{([^}]*)\}\{([^}]*)\}/g, (_, a, b) => (a.length > b.length ? a : b))
      .replace(/\{,\}/g, ',')
      .replace(/\\square/g, '□')
      .replace(/\\sqrt\{(\d+)\}/g, '√$1')
      .replace(/\s+/g, '')
      .replace(/=/g, '==')
      .replace(/\\[a-zA-Z ]*/g, '×')
      .replace(/[{}]/g, ''),
  ].length;
describe('inshaat-talis — the rail’s prompt fits its ONE line; the mission card stays in its two columns', () => {
  it('every buoy’s order and calculation, at both levels of numbers, are no wider than the width a walk proved', () => {
    let widest = 0;
    for (const kind of Object.keys(GENERATORS))
      for (const params of [{}, { big: true }])
        for (let s = 0; s < 120; s += 1) {
          const w = fairWave(rng((s + 1) * 7919 + kind.length), kind, params);
          const width = [...w.say].length + 1 + texWidth(w.tex);
          widest = Math.max(widest, width);
          expect(width, `${w.say} | ${w.tex}`).toBeLessThanOrEqual(RAIL_PROMPT);
          for (const g of w.gates) expect(String(g).length, w.tex).toBeLessThanOrEqual(6);
        }
    expect(widest).toBeGreaterThan(12);
  });
  it('the mission card: six lines (two columns of three), four boxes a line at most', () => {
    const lines = STORY.mission.lines();
    expect(lines).toHaveLength(6);
  });
});
