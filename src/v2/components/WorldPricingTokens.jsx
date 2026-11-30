import React, { useState, useEffect } from 'react';
import { Coins, Check, ArrowDown, Sparkles } from 'lucide-react';
import { v2PricingTiers } from '../data/v2Data';
import { soundEngine } from '../utils/soundEngine';

export default function WorldPricingTokens({
  activeBracket,
  selectedTierId,
  onSelectTier,
  currency,
  setCurrency,
  onUnlockWorld,
  onScrollToContact
}) {
  const [tokenFilter, setTokenFilter] = useState('all');

  useEffect(() => {
    // Allow easy overview or highlight matching bracket
    setTokenFilter('all');
  }, [activeBracket]);

  const tokenOptions = [
    { id: 'all', label: 'All Brackets', letter: '★', bg: 'bg-arcade-butter' },
    { id: 'brand', label: 'AI Shoots', letter: 'A', bg: 'bg-arcade-blush' },
    { id: 'web', label: 'Web / Stores', letter: 'W', bg: 'bg-arcade-sage' },
    { id: 'product', label: 'Product / Ops', letter: 'P', bg: 'bg-arcade-sky' }
  ];

  const visibleTiers = tokenFilter === 'all'
    ? v2PricingTiers
    : v2PricingTiers.filter((t) => t.bracket === tokenFilter);

  const handleTokenClick = (id) => {
    soundEngine.playCoin();
    setTokenFilter(id);
    onUnlockWorld('world-4', '+100 XP · Token Dropped!');
  };

  const handlePickPackage = (tier) => {
    soundEngine.playLevelUp();
    onSelectTier(tier.id);
    onUnlockWorld('world-4', `+100 XP · Picked ${tier.name}!`);
    onScrollToContact();
  };

  return (
    <section id="world-4" className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        
        {/* Section Header + Currency Toggle */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-paper-card border-2 border-ink font-mono text-[11px] font-bold uppercase tracking-wider text-ink mb-3 shadow-[2px_2px_0px_#141413]">
              <Coins className="w-3.5 h-3.5 text-arcade-marigold" />
              <span>Honest Brackets · No Agency Fluff</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink tracking-tight">
              Drop a token to see your{' '}
              <span className="italic font-serif font-semibold underline decoration-arcade-cobalt decoration-4 underline-offset-4">
                starting bracket
              </span>.
            </h2>
            <p className="text-sm text-ink-muted mt-2 max-w-2xl">
              Built so rising boutiques, exhibition founders, and fast-moving teams can start without intimidating retainers. Pick any capsule below and customize from there.
            </p>
          </div>

          {/* Dual Currency Selector */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono text-xs text-ink-muted">Currency:</span>
            <div className="flex items-center rounded-full border-2 border-ink bg-paper-card p-1 font-mono text-xs font-bold shadow-[2px_2px_0px_#141413]">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setCurrency('USD');
                }}
                className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
                  currency === 'USD' ? 'bg-ink text-paper-cream' : 'text-ink hover:bg-paper-warm'
                }`}
              >
                $ USD
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setCurrency('INR');
                }}
                className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
                  currency === 'INR' ? 'bg-ink text-paper-cream' : 'text-ink hover:bg-paper-warm'
                }`}
              >
                ₹ INR
              </button>
            </div>
          </div>
        </div>

        {/* Arcade Token Drop Slots */}
        <div className="v2-card-static rounded-2xl bg-paper-warm p-4 sm:p-5 mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-mono text-xs font-bold text-ink">
            <Sparkles className="w-4 h-4 text-arcade-coral" />
            <span>Insert a token to filter brackets:</span>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {tokenOptions.map((tok) => {
              const isSelected = tokenFilter === tok.id;
              return (
                <button
                  key={tok.id}
                  type="button"
                  onClick={() => handleTokenClick(tok.id)}
                  className={`v2-btn px-3.5 py-2 rounded-full font-mono text-xs font-bold flex items-center gap-2 cursor-pointer ${
                    isSelected ? `${tok.bg} ring-2 ring-ink` : 'bg-paper-card text-ink'
                  }`}
                >
                  <span className="w-6 h-6 rounded-full bg-arcade-marigold border-2 border-ink flex items-center justify-center text-[11px] font-extrabold text-ink">
                    {tok.letter}
                  </span>
                  <span>{tok.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {visibleTiers.map((tier) => {
            const isPicked = selectedTierId === tier.id;
            const matchesActiveBracket = tier.bracket === activeBracket;
            const priceLabel = currency === 'USD' ? tier.price.usd : tier.price.inr;

            return (
              <div
                key={tier.id}
                className={`v2-card rounded-3xl p-6 flex flex-col justify-between transition-all ${
                  isPicked
                    ? 'bg-arcade-butter ring-2 ring-ink'
                    : matchesActiveBracket
                      ? 'bg-paper-card ring-2 ring-ink/60'
                      : 'bg-paper-card'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-paper-warm border border-ink text-ink">
                      {tier.badge}
                    </span>
                    {matchesActiveBracket && (
                      <span className="font-mono text-[10px] font-bold text-arcade-mint">
                        ★ Match
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-xl font-bold text-ink leading-snug mb-2">
                    {tier.name}
                  </h3>

                  <p className="text-xs text-ink-muted leading-relaxed mb-5 min-h-[48px]">
                    {tier.idealFor}
                  </p>

                  {/* Price Tag */}
                  <div className="pb-4 mb-5 border-b-2 border-dashed border-ink/25 flex items-baseline gap-2 flex-wrap">
                    <span className="font-display text-4xl font-bold text-ink tracking-tight">
                      {priceLabel}
                    </span>
                    <span className="font-mono text-[11px] text-ink-muted">
                      / {tier.unit}
                    </span>
                  </div>

                  {/* Deliverables */}
                  <div className="space-y-2.5 mb-6">
                    {tier.features.map((feat, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-ink">
                        <Check className="w-4 h-4 text-arcade-mint shrink-0 mt-0.5 stroke-[2.5]" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handlePickPackage(tier)}
                  className={`v2-btn w-full py-3 px-4 rounded-2xl font-mono text-xs font-bold flex items-center justify-center gap-2 cursor-pointer ${
                    isPicked
                      ? 'bg-arcade-mint text-white'
                      : 'bg-ink text-paper-cream hover:bg-arcade-cobalt'
                  }`}
                >
                  <span>{isPicked ? '✓ Added to Postcard' : tier.cta}</span>
                  {!isPicked && <ArrowDown className="w-3.5 h-3.5" />}
                </button>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
