import React from 'react';
import { Check, Sparkles, ArrowRight, DollarSign } from 'lucide-react';
import { pricingTiers } from '../data/portfolioData';

export default function PricingCalculator({ currency, setCurrency, onOpenInquiry }) {
  return (
    <section id="investment" className="py-24 bg-obsidian-900 border-t border-editorial-border/60">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        
        {/* Section Header with Currency Toggle */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16">
          <div>
            <div className="text-[11px] font-medium tracking-[0.25em] text-champagne-400 uppercase mb-3 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Investment & Engagement</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-light text-alabaster tracking-tight">
              Predictable Pricing. <br />
              <span className="italic font-normal text-gold-gradient">Exponential Creative Output.</span>
            </h2>
          </div>

          {/* Currency Switcher in Section */}
          <div className="mt-6 md:mt-0 flex items-center gap-3">
            <span className="text-xs uppercase tracking-wider text-editorial-muted">Display Currency:</span>
            <div className="flex items-center bg-obsidian-850 border border-editorial-border rounded-full p-1 text-xs">
              <button
                onClick={() => setCurrency('USD')}
                className={`px-3 py-1.5 rounded-full transition-all ${
                  currency === 'USD'
                    ? 'bg-champagne-400 text-obsidian-950 font-bold'
                    : 'text-editorial-muted hover:text-alabaster'
                }`}
              >
                $ USD (Global)
              </button>
              <button
                onClick={() => setCurrency('INR')}
                className={`px-3 py-1.5 rounded-full transition-all ${
                  currency === 'INR'
                    ? 'bg-champagne-400 text-obsidian-950 font-bold'
                    : 'text-editorial-muted hover:text-alabaster'
                }`}
              >
                ₹ INR (India)
              </button>
            </div>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {pricingTiers.map((tier) => {
            const priceDisplay = currency === 'USD' ? tier.price.usd : tier.price.inr;
            return (
              <div
                key={tier.id}
                className={`relative rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-all duration-300 ${
                  tier.popular
                    ? 'bg-obsidian-850 border-2 border-champagne-400/80 shadow-2xl shadow-champagne-400/10 -translate-y-1'
                    : 'bg-obsidian-950 border border-editorial-border hover:border-editorial-muted'
                }`}
              >
                {/* Badge Pill */}
                {tier.badge && (
                  <div className={`absolute -top-3 left-1/2 -translate-x-1/2 px-3.5 py-0.5 rounded-full text-[9px] uppercase tracking-widest font-extrabold shadow-md whitespace-nowrap ${
                    tier.popular
                      ? 'bg-champagne-400 text-obsidian-950'
                      : 'bg-obsidian-800 text-champagne-300 border border-champagne-400/40'
                  }`}>
                    {tier.badge}
                  </div>
                )}

                <div>
                  <h3 className="font-serif text-xl sm:text-2xl font-light text-alabaster">
                    {tier.name}
                  </h3>
                  <p className="text-xs text-editorial-muted font-light mt-2 mb-6 min-h-[44px]">
                    {tier.subtitle}
                  </p>

                  {/* Price */}
                  <div className="mb-6 pb-5 border-b border-editorial-border/60">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="font-serif text-3xl sm:text-4xl font-light text-alabaster tracking-tight">
                        {priceDisplay}
                      </span>
                      <span className="text-[11px] text-editorial-muted font-sans uppercase tracking-wider">
                        / {tier.billing}
                      </span>
                    </div>
                  </div>

                  {/* Features List */}
                  <div className="space-y-3 mb-8">
                    <span className="text-[10px] uppercase tracking-wider text-champagne-300 font-semibold block">
                      Included in Scope:
                    </span>
                    {tier.features.map((feat, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 text-xs text-editorial-muted font-light">
                        <Check className="w-3.5 h-3.5 text-champagne-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Card Button */}
                <button
                  onClick={() => onOpenInquiry(tier.name)}
                  className={`w-full py-3 rounded-full text-xs uppercase tracking-widest font-bold transition-all flex items-center justify-center gap-2 ${
                    tier.popular
                      ? 'bg-champagne-400 hover:bg-champagne-300 text-obsidian-950 shadow-lg shadow-champagne-400/20'
                      : 'border border-champagne-400/40 hover:bg-champagne-400 hover:text-obsidian-950 text-champagne-200'
                  }`}
                >
                  <span>{tier.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Custom Scope Footer */}
        <div className="mt-12 text-center">
          <p className="text-xs text-editorial-muted">
            Need a bespoke enterprise arrangement, multi-brand umbrella license, or retail catalog migration?{' '}
            <button
              onClick={() => onOpenInquiry('Custom Enterprise Scope')}
              className="text-champagne-400 underline hover:text-champagne-300 font-medium ml-1"
            >
              Contact Pronay directly for custom scoping.
            </button>
          </p>
        </div>

      </div>
    </section>
  );
}
