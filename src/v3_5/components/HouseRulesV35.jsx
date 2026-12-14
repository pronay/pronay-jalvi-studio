import React from 'react';
import { priceLabel, serviceById } from '../data/offerV35';

// How I work: one line of dialogue, then four rules. Static, no layout shift.
const RULES = [
  { n: '01', title: 'Problem before pixels.', body: 'I find the real bottleneck first: what makes a buyer hesitate or a team slow down.', proof: '60+ buyer calls a week at Bhoomi Farms', color: '#34D399' },
  { n: '02', title: 'Judged by money.', body: 'Every asset should sell more or cost less. That’s why the calculators exist.', proof: 'Co-founded MONKe, owned the P&L', color: '#FF5D3A' },
  { n: '03', title: 'One builder, no hand-offs.', body: 'The person who scopes your project designs it, builds it and ships it.', proof: '10+ HUL campaigns at OLIVER, systems and film ops', color: '#60A5FA' },
  { n: '04', title: 'Prices in public.', body: 'Starting prices are on this page. The final quote comes in writing before work starts.', proof: null, color: '#FBBF24' }
];

export default function HouseRulesV35() {
  return (
    <section id="manifesto" className="bg-[#050506] text-white pt-20 sm:pt-28 pb-16 sm:pb-24 border-t border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-10">
        <span className="pj-pixel text-[11px] uppercase tracking-[0.2em] text-white/55 block mb-3">How I work</span>
        <div className="relative max-w-3xl rounded-2xl ring-2 ring-white/80 bg-[#0B0B0D] px-5 py-4 sm:px-6 sm:py-5 shadow-[6px_6px_0_rgba(255,255,255,0.12)]">
          <span className="pj-pixel absolute -top-3 left-4 bg-[#050506] px-2 text-[11px] text-white/80">PRONAY</span>
          <p className="font-inter text-[19px] sm:text-2xl leading-snug">
            Most brands treat looks, software and growth as separate jobs. They break for the same reason: nobody connected what makes a buyer hesitate with what gets built.
            <span className="pj-pixel text-white/50 ml-1 animate-pulse">▼</span>
          </p>
        </div>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {RULES.map((r) => (
            <div key={r.n} className="rounded-3xl bg-white/[0.02] ring-1 ring-white/10 p-5 sm:p-6">
              <span className="pj-pixel text-[12px]" style={{ color: r.color }}>RULE {r.n}</span>
              <h3 className="font-inter text-lg font-semibold mt-2 leading-snug">{r.title}</h3>
              <p className="text-[14px] text-white/70 mt-2 leading-relaxed">{r.body}</p>
              <p className="text-[12px] text-white/45 mt-4 leading-snug">{r.proof || `AI shoots ${priceLabel(serviceById('shoot')).replace('From', 'from')}`}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
