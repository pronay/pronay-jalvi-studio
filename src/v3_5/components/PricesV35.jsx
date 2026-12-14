import React from 'react';
import { ArrowRight, Calculator } from 'lucide-react';
import { SERVICES_V35 } from '../data/offerV35';
import { useMarket, fmtMoney, priceOf, priceWithTax } from '../data/marketsV35';
import MarketPickerV35 from './MarketPickerV35';
import { setQuest, useQuest } from '../utils/questV35';
import { prefillBriefV35 } from '../utils/briefV35';
import { soundV35 } from '../utils/soundV35';

// What is sold and from what price, in one glance. The visitor's chosen problem is lit up.
export default function PricesV35({ onNavigate, picker = false }) {
  const quest = useQuest();
  const mk = useMarket();
  return (
    <section id="services" className="bg-[#050506] text-white pt-20 sm:pt-28 pb-16 sm:pb-24 border-t border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="pj-pixel text-[11px] uppercase tracking-[0.2em] text-white/55 block mb-3">Prices · upfront</span>
            <h2 className="font-inter text-[34px] sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.05]">
              Four services. <span className="font-instrument italic font-normal text-white/80">Starting prices, in public.</span>
            </h2>
          </div>
          <div className="max-w-xs space-y-3">
            {picker && <MarketPickerV35 />}
            <p className="text-[13px] text-white/55 leading-relaxed" data-testid="price-note">{mk.note}</p>
          </div>
        </div>

        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SERVICES_V35.map((s) => {
            const mine = quest === s.id;
            return (
              <article
                key={s.id}
                data-testid={`price-${s.id}`}
                className={`relative flex flex-col rounded-3xl p-5 sm:p-6 ring-1 transition-colors ${mine ? 'bg-white/[0.06]' : 'bg-white/[0.02] ring-white/10'}`}
                style={mine ? { boxShadow: `inset 0 0 0 1.5px ${s.color}, 0 30px 80px -40px ${s.color}` } : undefined}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="pj-pixel text-[11px] uppercase tracking-[0.16em]" style={{ color: s.color }}>
                    {s.role}
                  </span>
                  {mine && <span className="pj-pixel text-[10px] rounded px-1.5 py-0.5 text-[#050506]" style={{ background: s.color }}>Your pick</span>}
                </div>
                <h3 className="font-inter text-xl font-semibold mt-3 leading-tight">{s.name}</h3>
                <p className="font-instrument italic text-white/60 text-[15px] mt-1">“{s.problem}.”</p>
                <div className="mt-5">
                  <div className="font-inter text-[28px] font-semibold tracking-tight tabular-nums leading-none">
                    {priceOf(s.id, mk) ? `${fmtMoney(priceOf(s.id, mk), mk)}+` : s.priceText}
                  </div>
                  <div className="text-[12px] text-white/55 mt-1.5">
                    {mk.taxRate
                      ? priceOf(s.id, mk)
                        ? `+ GST · ${fmtMoney(priceWithTax(s.id, mk), mk)} incl. GST`
                        : '+ GST · scoped to you'
                      : priceOf(s.id, mk)
                        ? `${mk.currency} · excl. local taxes`
                        : 'Scoped to you'}
                  </div>
                </div>
                <ul className="mt-5 space-y-2 text-[13px] text-white/75 leading-snug flex-1">
                  <li>{s.includes}</li>
                  <li className="text-white/55">{s.time}{s.timeNote ? ` ${s.timeNote}` : ''}</li>
                  <li className="text-white/55">{s.extra}</li>
                </ul>
                <div className="mt-6 flex flex-col gap-2">
                  <a
                    href="#project"
                    onClick={() => {
                      soundV35.tap();
                      prefillBriefV35({ service: s.id });
                    }}
                    className="pj-key h-11 rounded-full inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-[#050506]"
                    style={{ background: s.color }}
                  >
                    Add to brief <ArrowRight className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setQuest(s.id);
                      soundV35.select();
                      onNavigate?.('tools');
                    }}
                    className="pj-key h-11 rounded-full inline-flex items-center justify-center gap-1.5 text-sm ring-1 ring-white/20 text-white/85 hover:bg-white/[0.06]"
                  >
                    <Calculator className="w-4 h-4" /> {s.id === 'strategy' ? 'Plan what comes first' : 'Try the calculator'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
