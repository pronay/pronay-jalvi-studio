import React from 'react';
import { MARKETS, MARKET_ORDER, setMarket, useMarket } from '../data/marketsV35';
import { soundV35 } from '../utils/soundV35';

// Prices are set per market; visitors can switch if the guess is wrong (e.g. a French brand browsing from India).
export default function MarketPickerV35({ className = '' }) {
  const mk = useMarket();
  return (
    <label className={`inline-flex items-center gap-2 text-[12px] text-white/60 ${className}`}>
      <span className="pj-pixel uppercase tracking-[0.14em] text-[11px]">Prices for</span>
      <select
        data-testid="market-picker"
        value={mk.id}
        onChange={(e) => {
          setMarket(e.target.value, { byVisitor: true });
          soundV35.tap();
        }}
        className="h-9 rounded-full bg-white/[0.06] ring-1 ring-white/15 hover:ring-white/30 text-white px-3 text-[13px] outline-none cursor-pointer"
      >
        {MARKET_ORDER.map((id) => (
          <option key={id} value={id} className="bg-[#111]">
            {MARKETS[id].name} · {MARKETS[id].currency}
          </option>
        ))}
      </select>
    </label>
  );
}
