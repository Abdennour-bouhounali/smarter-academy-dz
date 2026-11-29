/**
 * The rules every mission of « أدمج تعلّماتي » (unit 9) is tested against (design « For the build briefs » 9) — test code
 * only. A mission test gives its RIGHT values step by step and its distractors; these helpers play them and check:
 *   - every wrong value gets a FACT (D15), never « خطأ » in a fact;
 *   - no fact, sheet or figure label of a step holds a value that step or a later step asks for the first time;
 *   - no right choice differs from a wrong one by its length (within 30 %: words of a sentence, characters of a formula);
 *   - every figure is a valid GeoFigure spec, its labels plain text;
 *   - no string holds a number the design forbids.
 */
import { expect } from 'vitest';
import { validateGeoFigure } from '../../../../../../../common/components/geoFigure';
import { write } from '../../../../../../../common/gameworld/kit/exact';

/** A number as it stands in a text, plain (« 26,5 ») or LaTeX (« 26{,}5 »), never a piece of a longer number. */
export function stands(n) {
  const [w, d] = write(n).split(',');
  const C = String.raw`(?:,|\{,\})`;
  const before = String.raw`(?<![0-9])(?<!,)(?<!\{,\})`;
  const after = String.raw`(?![0-9])(?!${C}[0-9])`;
  return new RegExp(d ? `${before}${w}${C}${d}${after}` : `${before}${w}${after}`);
}

export const stepOf = (mission, id) => mission.steps.find((s) => s.id === id);
/** Plays a step: its result, with the fact said (a fact may be a function of what the world built). */
export function play(mission, id, v = {}, choice = null, ctx = { vals: {}, data: [], plan: [], fails: 0 }) {
  const r = stepOf(mission, id).check(v, ctx, choice);
  return { ...r, said: typeof r.fact === 'function' ? r.fact(null) : r.fact };
}

/** The labels a figure prints. */
export const labelsOf = (fig) =>
  Array.isArray(fig)
    ? fig.flatMap(labelsOf)
    : fig
      ? [...(fig.segments ?? []).map((s) => s.label), ...(fig.angles ?? []).map((a) => a.label)].filter(Boolean)
      : [];

/**
 * A figure is a GeoFigure spec (the ellipses of delta B8 aside, until the shared validator knows them), its labels
 * plain — or an ARRAY of specs, the main drawing and its insets (`UNIT9_L4_ENGINE_NOTES.md` §3).
 */
export function expectFigure(fig, where) {
  if (Array.isArray(fig)) {
    expect(fig.length, where).toBeGreaterThan(0);
    fig.forEach((f, i) => expectFigure(f, `${where}[${i}]`));
    return;
  }
  const { ellipses, ...rest } = fig;
  expect(validateGeoFigure(rest), where).toEqual([]);
  (ellipses ?? []).forEach((e) => expect(Object.keys(fig.points), where).toContain(e.center));
  labelsOf(fig).forEach((l) => expect(l, where).not.toMatch(/\$|\\/));
}

/**
 * The values each step asks for the FIRST time: `right` maps a step id to its right boxes `{ v }`; the order is the
 * mission's. → (stepId, { boxesRight }) => the values a sentence of that step must not hold.
 */
export function forbiddenAt(mission, right) {
  const ids = mission.steps.map((s) => s.id);
  const seen = [];
  const first = {};
  for (const id of ids) {
    // `asks`: the values a step really asks, when its boxes are not them (a fraction's two terms ask ONE value)
    const asked = right[id]?.asks ?? Object.values(right[id]?.v ?? {});
    const fresh = asked.filter((x) => !seen.some((y) => write(y) === write(x)));
    first[id] = fresh;
    seen.push(...fresh);
  }
  return (id, { boxesRight = false } = {}) =>
    ids.slice(ids.indexOf(id)).flatMap((j) => (j === id && boxesRight ? [] : first[j]));
}

/** No text of `texts` holds one of `values`. */
export function expectNone(texts, values, where) {
  for (const t of texts.filter(Boolean))
    for (const n of values) expect(stands(n).test(t), `${where}: « ${t} » holds ${write(n)}`).toBe(false);
}

/** The words of a choice (a formula: its characters), to compare the options' lengths. */
const size = (c) => (c.tex ? c.tex.length : (c.text ?? '').trim().split(/\s+/).length);
/** No right option recognisable by its length: every option within 30 % of the right one(s). */
export function expectSameForm(step, rights) {
  const opts = step.choices.filter((c) => !c.figure);
  const base = opts.filter((c) => rights.includes(c.id)).map(size);
  for (const c of opts)
    for (const b of base)
      expect(Math.abs(size(c) - b) / b, `${step.id}: « ${c.text ?? c.tex} »`).toBeLessThanOrEqual(0.3);
}

/** Every string a mission holds as data (functions are played by the tests). */
export const stringsOf = (mission) => JSON.stringify(mission);
