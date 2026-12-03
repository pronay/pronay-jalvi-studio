// Shared scroll state. The smooth scroller, the hero's role gate and the auto-hiding bars all read it.
export const scrollGate = { bypassUntil: 0, lastClampAt: 0, lenis: null };

// Programmatic scrolls (menu jumps, dot taps, settling) pass straight through the role gate.
export const bypassScrollGate = (ms) => {
  scrollGate.bypassUntil = Math.max(scrollGate.bypassUntil, performance.now() + ms);
};

// True right after the gate held the page in place, so bars don't mistake it for scrolling up.
export const justClamped = () => performance.now() - scrollGate.lastClampAt < 400;

export function jumpTo(y) {
  if (scrollGate.lenis) scrollGate.lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo(0, y);
}

export function glideTo(y, duration = 0.6) {
  bypassScrollGate(duration * 1000 + 400);
  if (scrollGate.lenis) scrollGate.lenis.scrollTo(y, { duration, force: true });
  else window.scrollTo({ top: y, behavior: 'smooth' });
}
