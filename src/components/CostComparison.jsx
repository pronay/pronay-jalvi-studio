import React from 'react';
import { Check, X, Sparkles, ArrowRight } from 'lucide-react';
import { roiComparison } from '../data/portfolioData';

export default function CostComparison({ onOpenInquiry }) {
  return (
    <section id="comparison" className="py-24 bg-obsidian-950 relative overflow-hidden">
      
      {/* Decorative background glow */}
      <div className="absolute bottom-0 right-0 w-[500px] h-[400px] bg-champagne-400/5 rounded-full blur-[120px] pointer-events-none -z-10"></div>

      <div className="max-w-7xl mx-auto px-6 md:px-10">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-16">
          <div className="text-[11px] font-medium tracking-[0.25em] text-champagne-400 uppercase mb-3 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>The Commercial Economics</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-light text-alabaster tracking-tight leading-tight">
            Traditional Shoots are Slow & Bloated. <br />
            <span className="italic font-normal text-gold-gradient">The Atelier Model is Fast & Scalable.</span>
          </h2>
          <p className="text-sm sm:text-base text-editorial-muted font-light mt-4">
            Compare the realities of legacy fashion photography against our AI visual production pipeline.
          </p>
        </div>

        {/* Desktop Comparison Matrix Table */}
        <div className="hidden md:block overflow-x-auto">
          <div className="min-w-[700px] border border-editorial-border rounded-2xl bg-obsidian-900/60 backdrop-blur-sm overflow-hidden shadow-2xl">
            
            {/* Table Header */}
            <div className="grid grid-cols-12 bg-obsidian-850 px-6 py-4 border-b border-editorial-border text-xs uppercase tracking-widest font-semibold">
              <div className="col-span-4 text-editorial-muted">Production Parameter</div>
              <div className="col-span-4 text-editorial-muted flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-400/80"></span>
                <span>Traditional Fashion Shoot</span>
              </div>
              <div className="col-span-4 text-champagne-300 flex items-center gap-1.5 font-bold">
                <span className="w-2 h-2 rounded-full bg-champagne-400"></span>
                <span>Pronay Jalvi Studio AI</span>
              </div>
            </div>

            {/* Table Rows */}
            <div className="divide-y divide-editorial-border/60">
              {roiComparison.map((row, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 px-6 py-5 items-center hover:bg-obsidian-850/40 transition-colors text-sm"
                >
                  {/* Parameter & Advantage */}
                  <div className="col-span-4 pr-4">
                    <span className="font-medium text-alabaster block">{row.aspect}</span>
                    <span className="text-[11px] text-champagne-400/90 font-sans tracking-wide mt-0.5 inline-block">
                      ★ {row.advantage}
                    </span>
                  </div>

                  {/* Traditional */}
                  <div className="col-span-4 text-editorial-muted flex items-start gap-2 pr-4 font-light">
                    <X className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <span>{row.traditional}</span>
                  </div>

                  {/* Studio */}
                  <div className="col-span-4 text-alabaster flex items-start gap-2 font-medium">
                    <Check className="w-4 h-4 text-champagne-400 shrink-0 mt-0.5" />
                    <span className="text-champagne-100">{row.studio}</span>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>

        {/* Mobile Comparison Cards (Stack on small screens) */}
        <div className="block md:hidden space-y-4">
          {roiComparison.map((row, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-editorial-border bg-obsidian-900/80 p-5 shadow-lg flex flex-col gap-3.5"
            >
              {/* Parameter Header */}
              <div className="flex flex-col gap-1 pb-3 border-b border-editorial-border/60">
                <span className="font-serif text-lg font-light text-alabaster">{row.aspect}</span>
                <span className="text-[10px] text-champagne-400 font-sans tracking-wider uppercase font-semibold">
                  ★ {row.advantage}
                </span>
              </div>

              {/* Traditional Shoot Comparison */}
              <div className="rounded-xl p-3.5 bg-red-950/20 border border-red-900/30 flex items-start gap-2.5">
                <div className="p-1 rounded-full bg-red-900/40 text-red-400 shrink-0 mt-0.5">
                  <X className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-red-300/80 font-semibold block mb-0.5">
                    Traditional Fashion Shoot
                  </span>
                  <p className="text-xs text-editorial-muted font-light leading-relaxed">
                    {row.traditional}
                  </p>
                </div>
              </div>

              {/* Pronay Jalvi Studio AI */}
              <div className="rounded-xl p-3.5 bg-champagne-400/10 border border-champagne-400/30 flex items-start gap-2.5">
                <div className="p-1 rounded-full bg-champagne-400 text-obsidian-950 shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-champagne-300 font-semibold block mb-0.5">
                    Pronay Jalvi Studio
                  </span>
                  <p className="text-xs text-alabaster font-medium leading-relaxed">
                    {row.studio}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Banner Note */}
        <div className="mt-10 p-6 rounded-2xl bg-obsidian-850/80 border border-champagne-400/20 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
            <p className="text-xs sm:text-sm text-editorial-muted font-light">
              <strong className="text-alabaster font-medium">Ready to cut your production overhead?</strong> We accept only 4 new fashion/beauty brands per monthly cycle to preserve bespoke artistic quality.
            </p>
          </div>
          <button
            onClick={() => onOpenInquiry()}
            className="shrink-0 px-5 py-2.5 rounded-full bg-champagne-400 hover:bg-champagne-300 text-obsidian-950 text-xs uppercase tracking-wider font-bold transition-all"
          >
            Check Availability
          </button>
        </div>

      </div>
    </section>
  );
}
