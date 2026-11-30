import { describe, it, expect } from 'vitest';
import { stepLetters } from '../../../../../../common/gameworld/missions/review';
import { MINARET_SHADOW as MS } from './minaretShadow';
import { CAKE_COVER as CC } from './cakeCover';

const at = (sit, id) =>
  stepLetters(
    sit,
    sit.steps.find((s) => s.id === id),
  );

/** The letters each step names come first in the scene, at full opacity (gate B, second reading, N1). */
describe('the letters each step names (review.js › stepLetters)', () => {
  it('the minaret: K at « كم من K إلى الجدار؟ », L/S at the equality, K/S at the height', () => {
    expect(at(MS, 'kw')).toEqual(expect.arrayContaining(['K', 'W']));
    expect(at(MS, 'kl')).toEqual(expect.arrayContaining(['K', 'E', 'L']));
    expect(at(MS, 'ratio')).toEqual(expect.arrayContaining(['S', 'L']));
    expect(at(MS, 'height')).toEqual(expect.arrayContaining(['K', 'S']));
    expect(at(MS, 'data')).toEqual([]);
  });
  it('the cake: M and N at the equality', () => {
    expect(at(CC, 'equality')).toEqual(expect.arrayContaining(['M', 'N', 'I', 'O', 'A', 'S']));
    expect(at(CC, 'cut')).toEqual(expect.arrayContaining(['S', 'O']));
  });
  it('only the points of the mission met by the step, never a unit or a command', () => {
    for (const sit of [MS, CC])
      for (const s of sit.steps) {
        const ids = sit.points.map((p) => p.id);
        for (const id of stepLetters(sit, s)) expect(ids).toContain(id);
      }
    // L is met at « kl »: the step before does not name it
    expect(at(MS, 'kw')).not.toContain('L');
  });
});
