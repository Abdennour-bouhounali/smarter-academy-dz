/**
 * LOOKING BACK, AT ANY MOMENT (owner, 2026-11-29: « the student must be able at any time to review the previous questions'
 * answers and everything … the student needs to review the L position »). Pure: which earlier steps he may open again
 * (read-only), what each one shows — its question, what he wrote, what was said — and which named points of the mission
 * he has met so far (`sit.points`, the legend « النقاط »). Played by `MissionRunner.jsx`, drawn by `Look.jsx`.
 */

/** The steps already passed (index < i; after the last step, all of them). */
export const passedSteps = (steps, i, phase) => (phase === 'play' ? steps.slice(0, i) : phase === 'card' ? [] : steps);

/** The stages that hold a passed step: their chips open them. */
export const passedStages = (steps, i, phase) => [...new Set(passedSteps(steps, i, phase).map((s) => s.stage))];

/** The lines of « ورقتي » a step wrote (`id`, `id-k`; free tries write `ok-n-k`). */
export const stepLines = (step, lines) =>
  lines.filter((l) =>
    step.kind === 'tries' ? l.id.startsWith('ok-') : l.id === step.id || l.id.startsWith(`${step.id}-`),
  );

/** The question a step asked, as it was asked (the fixed words of the runner for the steps of the text). */
export function stepQuestion(step, ctx) {
  if (step.kind === 'data') return 'ما المعطيات؟';
  if (step.kind === 'goal') return 'ما المطلوب؟';
  if (step.kind === 'plan') return 'السؤال يخفي خطوات: بأيّ ترتيب؟';
  const ask = typeof step.ask === 'function' ? step.ask(ctx) : step.ask;
  return ask ?? '';
}

/** The named points he has met: those of the statement, and each later one from its step on (`from`). */
export function pointsMet(sit, i, phase) {
  if (!sit.points?.length) return [];
  const at = phase === 'play' ? i : sit.steps.length;
  return sit.points.filter((p) => {
    if (!p.from) return true;
    const k = sit.steps.findIndex((s) => s.id === p.from);
    return k >= 0 && k <= at;
  });
}
