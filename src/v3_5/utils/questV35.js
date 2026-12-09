// The visitor's chosen problem ("quest"). It tailors the calculators, prices, dock and brief.
import { useSyncExternalStore } from 'react';

const KEY = 'pj-v35-quest';
const subs = new Set();
let quest = null;
try {
  quest = localStorage.getItem(KEY) || null;
} catch {
  quest = null;
}

export const getQuest = () => quest;

export function setQuest(id) {
  quest = id || null;
  try {
    if (quest) localStorage.setItem(KEY, quest);
    else localStorage.removeItem(KEY);
  } catch {
    /* private mode */
  }
  subs.forEach((fn) => fn());
}

const subscribe = (fn) => {
  subs.add(fn);
  return () => subs.delete(fn);
};

export const useQuest = () => useSyncExternalStore(subscribe, getQuest, getQuest);
