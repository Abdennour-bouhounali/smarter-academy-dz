/**
 * THE SUN AND A SHADOW ON FLAT GROUND — exact, pure (moved here from `nilePyramids/logic.js` on 2026-11-29 so that a
 * second world draws its shadows with the same law: design UNIT9_L4 §5.0 K4′). A sun is an elevation given by its
 * tangent `tan` (exact: « 4/3 ») and an AZIMUTH (radians; the horizontal direction TOWARDS the sun is
 * (sin azimuth, cos azimuth) in x, z). It names no world.
 */
import { approx, over, write } from './exact';

/** A shadow's length on flat ground: height / tan(elevation) — exact. */
export const shadowLength = (height, tan) => write(over(height, tan));

/**
 * The tip of the shadow of a vertical thing of `height` standing at `foot` (its horizontal point under the top), for a
 * sun of elevation `tan` and azimuth `azimuth`. `length` is exact; `x`, `z` are for drawing.
 */
export function shadowTip({ tan, azimuth, height, foot }) {
  const length = shadowLength(height, tan);
  const l = approx(length);
  return { length, x: foot.x - Math.sin(azimuth) * l, z: foot.z - Math.cos(azimuth) * l };
}

/** The unit vector towards a sun of elevation `tan` and azimuth `azimuth` (for the runtime's `sunDir`). */
export function sunVector(tan, azimuth) {
  const t = approx(tan);
  const k = 1 / Math.sqrt(1 + t * t);
  return { x: Math.sin(azimuth) * k, y: t * k, z: Math.cos(azimuth) * k };
}
