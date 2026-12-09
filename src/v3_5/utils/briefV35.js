// Fills the brief from anywhere on the page: a service, a budget and/or calculator results.
import { BRIEF_PREFILL_EVENT } from '../../v3_4/utils/briefPrefillV34';

export function prefillBriefV35(detail = {}) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(BRIEF_PREFILL_EVENT, { detail }));
}
