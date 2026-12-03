// Lets any "Brief this" / "Add to brief" button pre-select scope and budget
// in the brief form without threading props through every section.
export const BRIEF_PREFILL_EVENT = 'pj:brief-prefill';

export function prefillBrief({ scope, budgetId } = {}) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(BRIEF_PREFILL_EVENT, { detail: { scope, budgetId } }));
}
