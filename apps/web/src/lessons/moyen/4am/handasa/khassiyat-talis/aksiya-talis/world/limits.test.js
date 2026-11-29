/**
 * THE LIMITS of lesson `aksiya-talis` against what the walks proved (`describeLimits`, kit/authoring/test/suites.js ›
 * PROVEN_LIMITS): its forges (walked 2026-11-29 — 🧭's ONE column of tiles walked and admitted there; 🔁's order tile
 * shortened to the proven 32), its tablets, every instruction the world shows on its three stages, the mission card's
 * lead and lines (walked 2026-11-29), the felucca's prompt on its one line.
 */
import { describe, expect, it } from 'vitest';
import { describeLimits } from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import { rng } from '../../../../../../common/gameworld/kit/random';
import { boxesOf } from '../../../../../../common/gameworld/kit/authoring/forgeBlocks';
import { TABLETS } from './tablets';
import { FORGES } from './forges';
import { KEYS } from './journey';
import { STORY_TEXT } from './text';
import { STORY } from './story';
import { GENERATORS, fairWave } from './run';

const OBJECTIVES = Object.values(STORY_TEXT.objective);
describeLimits({ forges: FORGES, keys: KEYS, tablets: TABLETS, objectives: OBJECTIVES });

const len = (s) => [...String(s).replace(/[⁦⁩]/g, '')].length;
/** The rail's prompt: one line of at most 40 characters (lesson 1's measure, proved by the French lessons' walks). */
const RAIL_PROMPT = 40;
const texWidth = (t) =>
  [
    ...String(t ?? '')
      .replace(/\\[dt]?frac\{([^}]*)\}\{([^}]*)\}/g, (_, a, b) => (a.length > b.length ? a : b))
      .replace(/\{,\}/g, ',')
      .replace(/\\square/g, '□')
      .replace(/\s+/g, '')
      .replace(/=/g, '==')
      .replace(/\\[a-zA-Z ]*/g, '×')
      .replace(/[{}]/g, ''),
  ].length;

describe('aksiya-talis — the limits of its own screens', () => {
  it('the rail’s prompt fits its ONE line, at both levels of numbers', () => {
    let widest = 0;
    for (const kind of Object.keys(GENERATORS))
      for (const params of [{}, { big: true }])
        for (let s = 0; s < 120; s += 1) {
          const w = fairWave(rng((s + 1) * 7919 + kind.length), kind, params);
          const width = [...w.say].length + 1 + texWidth(w.tex);
          widest = Math.max(widest, width);
          expect(width, `${w.say} | ${w.tex}`).toBeLessThanOrEqual(RAIL_PROMPT);
        }
    expect(widest).toBeGreaterThan(8);
  });

  it('the mission card: its lead under 260 characters, six lines (three ratios on one row), none wider than 70, two boxes a line', () => {
    // 260 / 70: lesson 1's card (its longest lead 205, its longest line ~60) walked at 1366×768. Walked 2026-11-29: five
    // lines one under the other zoomed the card to 0,67 (text at 10 px); the three ratios on ONE row (`mission.row`) and
    // the stakes' two questions on two lines (one thing a line) fit at 12 px at least (the story walk)
    for (const l of STORY.mission.lead) expect(len(l), l).toBeLessThanOrEqual(260);
    const lines = STORY.mission.lines();
    expect(lines).toHaveLength(6);
    expect(STORY.mission.row).toBe(3);
    for (const l of lines.slice(0, 3)) expect(boxesOf(l.tokens).every((t) => t.slot != null)).toBe(true); // a ratio each
    for (const l of lines) {
      const printed = l.tokens
        .map((t) =>
          typeof t === 'string'
            ? t
            : t?.options
              ? t.options.map((o) => o.text).sort((a, b) => b.length - a.length)[0]
              : '□□',
        )
        .join(' ');
      expect(len(printed), printed).toBeLessThanOrEqual(70);
      expect(boxesOf(l.tokens).length).toBeLessThanOrEqual(2);
    }
  });
});
