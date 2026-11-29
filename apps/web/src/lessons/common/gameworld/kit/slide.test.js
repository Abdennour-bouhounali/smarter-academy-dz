import { describe, expect, it } from 'vitest';
import * as kitSlide from './slide';
import * as kitSun from './sun';
import * as gestures from '../nilePyramids/gestures';
import * as logic from '../nilePyramids/logic';
import { knotsOf, ROPE, slide, slidePoint, slideStep, slideTap, tied } from './slide';
import { shadowLength, shadowTip, sunVector } from './sun';

describe('kit/slide and kit/sun — moved from nilePyramids, re-exported there (design UNIT9_L4 §5.0 K4′)', () => {
  it('the pyramids world gives the SAME functions (re-exports, never copies)', () => {
    for (const k of ['slide', 'knotsOf', 'slideStep', 'slideTap', 'slidePoint', 'tied'])
      expect(gestures[k]).toBe(kitSlide[k]);
    expect(logic.ROPE).toBe(kitSlide.ROPE);
    expect(logic.knotRate).toBe(kitSlide.knotRate);
    for (const k of ['shadowLength', 'shadowTip', 'sunVector']) expect(logic[k]).toBe(kitSun[k]);
  });

  it('a mark is one metre by default: the pyramids rope is unchanged', () => {
    const s = slideTap(slide({ id: 'r', from: { x: 0, z: 0 }, dir: { x: 1, z: 0 }, max: 10, target: 3, top: 5 }), 1);
    expect(s.step).toBe(1);
    expect(slidePoint(s)).toEqual({ x: 1, y: 0, z: 0 });
  });

  it('a tape of 0,1 m: marks count tenths, the point is in metres, it ties on its mark', () => {
    let s = slide({
      id: 't',
      from: { x: 2, y: 0, z: 0 },
      dir: { x: 0, y: 1, z: 0 },
      max: 40,
      target: 16,
      step: 0.1,
      top: 20,
    });
    for (let k = 0; k < 16; k += 1) s = slideTap(s, 1);
    expect(knotsOf(s)).toBe(16);
    expect(slidePoint(s).y).toBeCloseTo(1.6, 9);
    expect(tied(s)).toBe(true);
    // held, it runs and settles on a whole mark; never past `max`
    for (let k = 0; k < 200; k += 1) s = slideStep(s, 1, 0.05);
    expect(s.pos).toBe(40);
    s = slideStep(s, 0, 0.05);
    expect(knotsOf(s)).toBe(40);
    expect(tied(s)).toBe(false);
    expect(ROPE.MIN).toBe(3);
  });

  it('the sun: a shadow on flat ground, exact', () => {
    expect(shadowLength('1,6', '4/3')).toBe('1,2');
    expect(shadowLength('1,6', '4/5')).toBe('2');
    const t = shadowTip({ tan: '4/3', azimuth: Math.PI / 2, height: '1,6', foot: { x: 0, z: 0 } });
    expect(t.length).toBe('1,2');
    expect(t.x).toBeCloseTo(-1.2, 9);
    const v = sunVector('4/3', 0);
    expect(v.y / v.z).toBeCloseTo(4 / 3, 9);
  });
});
