import React from 'react';
import { Sparkles, ArrowRight, Check, Layers, Video, ShoppingBag, BarChart3 } from 'lucide-react';
import { servicePillars } from '../data/portfolioData';

export default function ServicesGrid({ onOpenInquiry }) {
  const getIcon = (id) => {
    switch (id) {
      case 'virtual-editorial': return Layers;
      case 'motion-runway': return Video;
      case 'luxury-ecommerce': return ShoppingBag;
      case 'performance-growth': return BarChart3;
      default: return Sparkles;
    }
  };

  return (
    <section id="services" className="py-24 bg-obsidian-900 border-t border-editorial-border/60">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-16">
          <div className="text-[11px] font-medium tracking-[0.25em] text-champagne-400 uppercase mb-3 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Full-Funnel Capabilities</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-light text-alabaster tracking-tight">
            The Complete Digital & <br />
            <span className="italic font-normal text-champagne-200">Creative Production Suite</span>
          </h2>
          <p className="text-sm sm:text-base text-editorial-muted font-light mt-4 leading-relaxed">
            From raw fabric samples to high-converting Shopify storefronts and scalable Meta/TikTok ad creative, we provide end-to-end creative direction.
          </p>
        </div>

        {/* 4 Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {servicePillars.map((pillar, i) => {
            const IconComponent = getIcon(pillar.id);
            return (
              <div
                key={pillar.id}
                className="relative p-8 md:p-10 rounded-2xl bg-obsidian-850/70 border border-editorial-border hover:border-champagne-400/40 transition-all duration-300 group flex flex-col justify-between"
              >
                <div>
                  {/* Top Bar with Number & Icon */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-xl bg-obsidian-900 border border-editorial-border flex items-center justify-center text-champagne-300 group-hover:border-champagne-400/50 transition-colors">
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <span className="font-serif text-2xl text-editorial-border group-hover:text-champagne-400/40 transition-colors">
                      0{i + 1}
                    </span>
                  </div>

                  {/* Titles */}
                  <span className="text-[10px] uppercase tracking-[0.2em] text-champagne-400 font-semibold block mb-1">
                    {pillar.subtitle}
                  </span>
                  <h3 className="font-serif text-2xl sm:text-3xl font-light text-alabaster mb-4">
                    {pillar.title}
                  </h3>
                  
                  <p className="text-sm text-editorial-muted font-light leading-relaxed mb-8">
                    {pillar.description}
                  </p>

                  {/* Deliverables Checklist */}
                  <div className="space-y-3 mb-8">
                    <span className="text-[11px] uppercase tracking-wider text-alabaster font-semibold block">
                      Core Deliverables:
                    </span>
                    {pillar.deliverables.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 text-xs text-editorial-muted font-light">
                        <Check className="w-4 h-4 text-champagne-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Tag & CTA */}
                <div className="pt-6 border-t border-editorial-border/60 flex items-center justify-between">
                  <span className="text-[11px] text-editorial-muted">
                    Best for: <strong className="text-alabaster font-medium">{pillar.nicheFocus}</strong>
                  </span>
                  <button
                    onClick={() => onOpenInquiry(pillar.title)}
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-champagne-400 hover:text-champagne-300 font-semibold group/btn"
                  >
                    <span>Inquire</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
