// Prices by market. Each market is priced against what local freelancers and small studios
// charge for the same scope (not converted from rupees), sitting between local freelancers and
// agencies with a discount for remote delivery. India keeps GST; exports of services are
// zero-rated under an LUT, so other markets show prices without tax.
//
// Benchmarks used (checked Dec 2026, see the pricing table in the repo notes):
// - Shoot: traditional on-model e-commerce shoots ~€40–90 / ~$35–250 per usable image;
//   Paris photographers €600–1,200/day (Malt); Dubai commercial models AED 1,500–3,000/day.
// - Store: freelance Shopify builds ~$2–10k (US), ~£0.9–3.9k (UK), ~€1–10k (France);
//   UAE startup sites AED 5–10k.
// - Ops: freelancer-built internal tools ~$5–28k; agencies $25–70k.
import { useSyncExternalStore } from 'react';

export const MARKETS = {
  in: {
    id: 'in', name: 'India', currency: 'INR', locale: 'en-IN', symbol: '₹', taxRate: 0.18,
    prices: { shoot: 16999, store: 43999, ops: 70999 },
    taxSuffix: ' + GST', inclLabel: 'incl. GST',
    note: 'Starting prices plus 18% GST. Your final quote depends on your requirement.',
    calc: {}
  },
  eu: {
    id: 'eu', name: 'Europe', currency: 'EUR', locale: 'en-IE', symbol: '€', taxRate: 0,
    prices: { shoot: 390, store: 1900, ops: 3900 },
    taxSuffix: '', inclLabel: 'starting price',
    note: 'Starting prices in euros, excluding local taxes (EU businesses self-account for VAT). Your final quote depends on your requirement.',
    calc: {
      shoot: { crewDay: 900, modelDay: 600, styleDay: 400, perDay: 15, editPer: 8, reelCost: 400, leadDays: 10 },
      store: { visitors: 15000, cr: 1.8, aov: 60, codShare: 3, codRto: 15, prepaidRto: 3, rtoCost: 8 },
      ops: { orders: 30, salary: 2800, errorCost: 25, days: 21 }
    }
  },
  uk: {
    id: 'uk', name: 'United Kingdom', currency: 'GBP', locale: 'en-GB', symbol: '£', taxRate: 0,
    prices: { shoot: 340, store: 1690, ops: 3390 },
    taxSuffix: '', inclLabel: 'starting price',
    note: 'Starting prices in pounds, excluding any local taxes. Your final quote depends on your requirement.',
    calc: {
      shoot: { crewDay: 700, modelDay: 450, styleDay: 300, perDay: 15, editPer: 7, reelCost: 350, leadDays: 10 },
      store: { visitors: 15000, cr: 1.8, aov: 50, codShare: 2, codRto: 15, prepaidRto: 3, rtoCost: 7 },
      ops: { orders: 30, salary: 2400, errorCost: 20, days: 21 }
    }
  },
  us: {
    id: 'us', name: 'US & Canada', currency: 'USD', locale: 'en-US', symbol: '$', taxRate: 0,
    prices: { shoot: 449, store: 2190, ops: 4490 },
    taxSuffix: '', inclLabel: 'starting price',
    note: 'Starting prices in US dollars, excluding any local taxes. Your final quote depends on your requirement.',
    calc: {
      shoot: { crewDay: 1200, modelDay: 800, styleDay: 500, perDay: 15, editPer: 10, reelCost: 500, leadDays: 10 },
      store: { visitors: 15000, cr: 2, aov: 70, codShare: 0, codRto: 15, prepaidRto: 3, rtoCost: 10 },
      ops: { orders: 30, salary: 4000, errorCost: 30, days: 21 }
    }
  },
  gulf: {
    id: 'gulf', name: 'UAE & Gulf', currency: 'AED', locale: 'en-AE', symbol: 'AED', taxRate: 0,
    prices: { shoot: 1599, store: 7499, ops: 14999 },
    taxSuffix: '', inclLabel: 'starting price',
    note: 'Starting prices in dirhams, excluding any local taxes. Your final quote depends on your requirement.',
    calc: {
      shoot: { crewDay: 3000, modelDay: 2000, styleDay: 1000, perDay: 15, editPer: 25, reelCost: 1500, leadDays: 10 },
      store: { visitors: 15000, cr: 1.5, aov: 250, codShare: 45, codRto: 20, prepaidRto: 4, rtoCost: 30 },
      ops: { orders: 30, salary: 8000, errorCost: 100, days: 22 }
    }
  },
  intl: {
    id: 'intl', name: 'Rest of world', currency: 'USD', locale: 'en-US', symbol: '$', taxRate: 0,
    prices: { shoot: 349, store: 1490, ops: 2990 },
    taxSuffix: '', inclLabel: 'starting price',
    note: 'Starting prices in US dollars, excluding any local taxes. Your final quote depends on your requirement.',
    calc: {
      shoot: { crewDay: 700, modelDay: 400, styleDay: 250, perDay: 15, editPer: 6, reelCost: 300, leadDays: 10 },
      store: { visitors: 15000, cr: 1.5, aov: 50, codShare: 20, codRto: 20, prepaidRto: 4, rtoCost: 6 },
      ops: { orders: 30, salary: 1200, errorCost: 15, days: 22 }
    }
  }
};

export const MARKET_ORDER = ['in', 'eu', 'uk', 'us', 'gulf', 'intl'];

const EU = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE NO CH IS LI MC AD SM VA'.split(' ');
const GULF = 'AE SA QA KW BH OM'.split(' ');

export function marketForCountry(cc) {
  const c = (cc || '').toUpperCase();
  if (c === 'IN') return 'in';
  if (c === 'GB' || c === 'UK') return 'uk';
  if (c === 'US' || c === 'CA') return 'us';
  if (GULF.includes(c)) return 'gulf';
  if (EU.includes(c)) return 'eu';
  return c ? 'intl' : null;
}

// First guess before the server answers: the visitor's time zone.
function marketForTimeZone() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') return 'in';
    if (tz === 'Europe/London') return 'uk';
    if (tz.startsWith('Europe/')) return 'eu';
    if (tz === 'Asia/Dubai' || tz === 'Asia/Riyadh' || tz === 'Asia/Qatar' || tz === 'Asia/Kuwait' || tz === 'Asia/Bahrain' || tz === 'Asia/Muscat') return 'gulf';
    if (tz.startsWith('America/') && /New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Detroit|Indiana|Boise|Regina|St_Johns/.test(tz)) return 'us';
    if (tz) return 'intl';
  } catch {
    /* fall through */
  }
  return null;
}

const KEY = 'pj-market';
const subs = new Set();
let current = MARKETS.in;
let manual = false;

export const getMarket = () => current;
export const isManualMarket = () => manual;

export function setMarket(id, { byVisitor = false } = {}) {
  const m = MARKETS[id];
  if (!m) return;
  if (byVisitor) {
    manual = true;
    try {
      localStorage.setItem(KEY, id);
    } catch {
      /* private mode */
    }
  }
  if (m === current) return;
  current = m;
  subs.forEach((fn) => fn());
}

let started = false;
// v4 only: remembered choice, else time zone now, then the country from the server.
export function initMarket() {
  if (started || typeof window === 'undefined') return;
  started = true;
  let saved = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    saved = null;
  }
  const forced = new URLSearchParams(window.location.search).get('market');
  if (forced && MARKETS[forced]) {
    setMarket(forced);
    manual = true;
    return;
  }
  if (saved && MARKETS[saved]) {
    manual = true;
    setMarket(saved);
    return;
  }
  const guess = marketForTimeZone();
  if (guess) setMarket(guess);
  fetch('/api/geo', { headers: { accept: 'application/json' } })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      const id = marketForCountry(d?.country);
      if (id && !manual) setMarket(id);
    })
    .catch(() => {});
}

const subscribe = (fn) => {
  subs.add(fn);
  return () => subs.delete(fn);
};
export const useMarket = () => useSyncExternalStore(subscribe, getMarket, getMarket);

const fmtCache = {};
export function fmtMoney(n, m = current) {
  if (!fmtCache[m.id]) {
    fmtCache[m.id] = new Intl.NumberFormat(m.locale, { style: 'currency', currency: m.currency, maximumFractionDigits: 0, minimumFractionDigits: 0 });
  }
  return fmtCache[m.id].format(Math.round(Number(n) || 0)).replace(/ /g, ' ');
}

export const priceOf = (id, m = current) => m.prices[id] ?? null;
export const priceWithTax = (id, m = current) => (priceOf(id, m) ?? 0) * (1 + m.taxRate);
