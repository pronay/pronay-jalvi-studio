import { useSyncExternalStore } from 'react';
import { soundEngine } from '../../v2/utils/soundEngine';

// The page walkthrough: a pixel hand shows each section's action until the visitor has done it.
// Every section finished pays one coin; all of them turn the Game Boy gold.
// Steps in a section run in order; finishing a later step counts the earlier ones too.
export let GUIDE_SECTIONS = [
  { id: 'start', steps: ['scroll'] },
  { id: 'roles', steps: ['roles'] },
  { id: 'gallery', steps: ['gallery-swipe', 'gallery-open'] },
  { id: 'ops', steps: ['ops-switch', 'ops-row'] },
  { id: 'store', steps: ['store-shade', 'store-add'] },
  { id: 'chess', steps: ['chess-drag', 'chess-tap'] },
  { id: 'tiles', steps: ['tiles-flick', 'tiles-tap'] },
  { id: 'arcade', steps: ['arcade-cart', 'arcade-a'] }
];

const KEY = 'pj-guide-v1';
const listeners = new Set();

function load() {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) || '{}');
    return { done: new Set(Array.isArray(raw.done) ? raw.done : []), off: !!raw.off };
  } catch {
    return { done: new Set(), off: false };
  }
}

const stored = typeof window === 'undefined' ? { done: new Set(), off: false } : load();
const countCoins = (done) => GUIDE_SECTIONS.filter((s) => s.steps.every((id) => done.has(id))).length;

let state = {
  done: stored.done,
  off: stored.off,
  coins: countCoins(stored.done),
  total: GUIDE_SECTIONS.length,
  lastCoinAt: 0
};

function save() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ done: [...state.done], off: state.off }));
  } catch {
    /* private mode: progress lasts for this visit only */
  }
}

function set(next) {
  state = { ...state, ...next };
  save();
  listeners.forEach((l) => l());
}

export function guideDone(stepId) {
  if (state.done.has(stepId)) return;
  const section = GUIDE_SECTIONS.find((s) => s.steps.includes(stepId));
  if (!section) return;
  const done = new Set(state.done);
  for (const id of section.steps) {
    done.add(id);
    if (id === stepId) break;
  }
  const coins = countCoins(done);
  const earned = coins > state.coins;
  if (earned) soundEngine.playCoin();
  set({ done, coins, lastCoinAt: earned ? performance.now() : state.lastCoinAt });
}

// Another version of the page can swap in its own sections (v3.4 keeps the list above).
export function configureGuide(sections) {
  GUIDE_SECTIONS = sections;
  set({ coins: countCoins(state.done), total: sections.length });
}

export function setGuideOff(off) {
  set({ off: !!off });
}

export function getGuide() {
  return state;
}

function subscribe(l) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useGuide() {
  return useSyncExternalStore(subscribe, getGuide, getGuide);
}
