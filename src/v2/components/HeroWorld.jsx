import React from 'react';
import { ArrowDown, CheckCircle2, Camera, Globe, Workflow, Sparkles } from 'lucide-react';
import { profileMeta, serviceBrackets } from '../data/v2Data';
import MiniMeCanvas from './MiniMeCanvas';
import { soundEngine } from '../utils/soundEngine';

const bracketIcons = {
  brand: Camera,
  web: Globe,
  product: Workflow
};

export default function HeroWorld({
  activeBracket,
  onSelectBracket,
  onUnlockWorld,
  onWaveMiniMe,
  onJumpToProof
}) {
  const currentBracket = serviceBrackets.find((b) => b.id === activeBracket) || serviceBrackets[0];

  const handleBracketPick = (id) => {
    soundEngine.playCoin();
    onSelectBracket(id);
    onUnlockWorld('world-1', '+100 XP · Bracket Matched!');
  };

  return (
    <section id="world-1" className="pt-8 pb-12 sm:pt-12 sm:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        
        {/* Top Credibility Strip */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-arcade-butter border-2 border-ink font-mono text-[11px] font-bold text-ink shadow-[2px_2px_0px_#141413]">
            <Sparkles className="w-3.5 h-3.5 text-arcade-coral" />
            <span>{profileMeta.tagline}</span>
          </span>
          <span className="px-3 py-1 rounded-full bg-paper-card border-2 border-ink font-mono text-[11px] text-ink-muted">
            {profileMeta.location}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-start">
          
          {/* Left 7 Cols: Clear Human Hook + 3 Interactive Bracket Pickers */}
          <div className="lg:col-span-7">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-ink leading-[1.06] mb-5">
              I solve business bottlenecks with{' '}
              <span className="inline-block px-2 py-0.5 bg-arcade-blush border-2 border-ink rounded-xl rotate-[-1deg] shadow-[3px_3px_0px_#141413] animate-v2-letter">
                visuals
              </span>
              ,{' '}
              <span className="inline-block px-2 py-0.5 bg-arcade-sage border-2 border-ink rounded-xl rotate-[1deg] shadow-[3px_3px_0px_#141413] animate-v2-letter">
                websites
              </span>
              , and{' '}
              <span className="inline-block px-2 py-0.5 bg-arcade-sky border-2 border-ink rounded-xl rotate-[-0.5deg] shadow-[3px_3px_0px_#141413] animate-v2-letter">
                product systems
              </span>
              .
            </h1>

            <p className="text-base sm:text-lg text-ink-muted leading-relaxed max-w-2xl mb-7">
              I’m <strong className="text-ink font-semibold">Pronay Jalvi</strong> — engineering grad, startup co-founder, ex-HUL creative account executive, and Certified Product Manager. Whatever stage your brand or team is at, pick what you need below and watch the studio adapt to you.
            </p>

            {/* Step 1 Quest Prompt: Pick Your Bracket */}
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-ink flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-ink text-paper-cream inline-flex items-center justify-center text-[10px]">
                  1
                </span>
                Pick what brought you here today:
              </span>
              <span className="font-mono text-[11px] font-bold text-arcade-mint">
                +100 XP Quest Start
              </span>
            </div>

            {/* 3 Interactive Bracket Switchers */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
              {serviceBrackets.map((bracket) => {
                const Icon = bracketIcons[bracket.id] || Sparkles;
                const isActive = bracket.id === activeBracket;
                return (
                  <button
                    key={bracket.id}
                    type="button"
                    onClick={() => handleBracketPick(bracket.id)}
                    className={`v2-btn text-left p-3.5 rounded-2xl transition-all cursor-pointer flex flex-col justify-between ${
                      isActive
                        ? `${bracket.bgClass} ring-2 ring-ink`
                        : 'bg-paper-card hover:bg-paper-warm'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className="w-8 h-8 rounded-xl border-2 border-ink flex items-center justify-center text-white shadow-[2px_2px_0px_#141413]"
                        style={{ backgroundColor: bracket.colorHex }}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      {isActive && (
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-ink text-paper-cream">
                          ACTIVE
                        </span>
                      )}
                    </div>
                    <span className="font-display font-bold text-sm text-ink leading-snug">
                      {bracket.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Dynamic Bracket Answer Card (Updates Immediately!) */}
            <div className={`v2-card-static rounded-3xl p-5 sm:p-6 ${currentBracket.bgClass} transition-colors duration-300`}>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
                  {currentBracket.badge}
                </span>
                <span className="font-mono text-[11px] font-bold text-ink bg-paper-card px-2.5 py-0.5 rounded-full border border-ink">
                  1-on-1 Direct With Pronay
                </span>
              </div>

              <h2 className="font-display text-xl sm:text-2xl font-bold text-ink mb-2">
                {currentBracket.headline}
              </h2>

              <p className="text-sm italic text-ink-muted mb-4">
                {currentBracket.clientNeed}
              </p>

              <div className="space-y-1.5 mb-5">
                {currentBracket.proofPoints.map((pt, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-ink">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-ink" />
                    <span>{pt}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onJumpToProof();
                  }}
                  className="v2-btn px-5 py-2.5 rounded-full bg-ink text-paper-cream font-mono text-xs font-bold flex items-center gap-2 cursor-pointer"
                >
                  <span>Test Live Proof for This</span>
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <a
                  href="#world-4"
                  onClick={() => soundEngine.playClick()}
                  className="v2-btn px-5 py-2.5 rounded-full bg-paper-card text-ink font-mono text-xs font-bold cursor-pointer"
                >
                  See Matching Budget →
                </a>
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Three.js 3D Mini-Pronay Desk World */}
          <div className="lg:col-span-5">
            <MiniMeCanvas
              activeBracket={activeBracket}
              onSelectBracket={handleBracketPick}
              onWaveMiniMe={onWaveMiniMe}
            />
          </div>

        </div>
      </div>
    </section>
  );
}
