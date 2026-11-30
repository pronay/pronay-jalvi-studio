import React, { useState } from 'react';
import { Check, Ticket, Disc, RotateCw, Pause, Play, Sparkles } from 'lucide-react';
import { careerTickets, cassetteSides } from '../data/v2Data';
import { soundEngine } from '../utils/soundEngine';

export default function WorldTrackRecord({ onUnlockWorld }) {
  const [stampedIds, setStampedIds] = useState([]);
  const [cassetteSide, setCassetteSide] = useState('A');
  const [reelsSpinning, setReelsSpinning] = useState(true);

  const toggleStamp = (id) => {
    const already = stampedIds.includes(id);
    if (!already) {
      soundEngine.playStamp();
      const next = [...stampedIds, id];
      setStampedIds(next);
      onUnlockWorld('world-2', '+100 XP · Track Record Verified!');
    } else {
      soundEngine.playClick();
    }
  };

  const handleStampAll = () => {
    soundEngine.playLevelUp();
    setStampedIds(careerTickets.map((t) => t.id));
    onUnlockWorld('world-2', '+100 XP · All 6 Tickets Stamped!');
  };

  const handleFlipCassette = (side) => {
    soundEngine.playFlip();
    setCassetteSide(side);
    onUnlockWorld('world-2', '+100 XP · Dual-Brain Unlocked!');
  };

  const currentSide = cassetteSides[cassetteSide];

  return (
    <section id="world-2" className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-paper-card border-2 border-ink font-mono text-[11px] font-bold uppercase tracking-wider text-ink mb-3 shadow-[2px_2px_0px_#141413]">
              <Ticket className="w-3.5 h-3.5 text-arcade-coral" />
              <span>Real Experience · LinkedIn Verified</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink tracking-tight">
              Not overnight hype.{' '}
              <span className="italic font-serif font-semibold underline decoration-arcade-marigold decoration-4 underline-offset-4">
                6 real stops
              </span>{' '}
              that shaped how I build.
            </h2>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="px-3 py-1.5 rounded-full bg-paper-card border-2 border-ink font-mono text-xs font-bold text-ink">
              {stampedIds.length} / {careerTickets.length} tickets stamped
            </span>
            {stampedIds.length < careerTickets.length && (
              <button
                type="button"
                onClick={handleStampAll}
                className="v2-btn px-3.5 py-1.5 rounded-full bg-arcade-butter font-mono text-xs font-bold text-ink cursor-pointer"
              >
                Stamp All
              </button>
            )}
          </div>
        </div>

        {/* Instruction Strip */}
        <p className="text-sm text-ink-muted mb-6 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-arcade-coral shrink-0" />
          <span>Tap any <strong>Admit One</strong> ticket below to stamp it and see how each role directly helps your brand or product today.</span>
        </p>

        {/* Perforated Career Tickets Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-14">
          {careerTickets.map((ticket) => {
            const isStamped = stampedIds.includes(ticket.id);
            return (
              <button
                key={ticket.id}
                type="button"
                onClick={() => toggleStamp(ticket.id)}
                className={`v2-ticket text-left rounded-2xl overflow-hidden transition-all cursor-pointer flex flex-col justify-between ${
                  isStamped ? `${ticket.tint}` : 'bg-paper-card hover:bg-paper-warm'
                }`}
              >
                {/* Ticket Top Stub */}
                <div className="p-5 pb-4 relative">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-ink text-paper-cream">
                      ADMIT ONE · Nº {ticket.num}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-ink-muted">
                      {ticket.period}
                    </span>
                  </div>

                  <h3 className="font-display text-lg sm:text-xl font-bold text-ink leading-snug">
                    {ticket.company}
                  </h3>
                  <p className="text-xs font-mono font-bold text-ink-muted mt-0.5 mb-3">
                    {ticket.role} · {ticket.location}
                  </p>

                  <p className="text-xs sm:text-sm text-ink leading-relaxed">
                    {ticket.takeaway}
                  </p>

                  {/* Animated Rubber Stamp Overlay */}
                  {isStamped && (
                    <div className="animate-v2-stamp pointer-events-none absolute top-4 right-4 px-2.5 py-1 rounded-md border-2 border-arcade-mint bg-paper-card/95 text-arcade-mint font-mono text-[10px] font-extrabold uppercase tracking-widest shadow-sm">
                      ✓ VALIDATED
                    </div>
                  )}
                </div>

                {/* Perforated Tear Line Footer */}
                <div className="border-t-2 border-dashed border-ink/30 px-5 py-3 bg-paper-cream/60 flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold text-ink">
                    {ticket.tag}
                  </span>
                  <span className={`font-mono text-[11px] font-bold flex items-center gap-1 ${
                    isStamped ? 'text-arcade-mint' : 'text-arcade-coral'
                  }`}>
                    {isStamped ? (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        <span>+Stamped</span>
                      </>
                    ) : (
                      <span>Tap to validate →</span>
                    )}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Portable Cassette Deck: Side A (Brand) <-> Side B (Product & Systems) */}
        <div className="v2-card-static rounded-3xl bg-paper-warm p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left 5 Cols: Tactile Cassette Tape Visual */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-ink text-paper-cream p-5 border-2 border-ink shadow-[5px_5px_0px_#FF5D3A]">
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-paper-sand mb-3">
                  <span>FIELD NOTES · PORTABLE DECK</span>
                  <span className="px-2 py-0.5 rounded bg-arcade-coral text-ink font-bold">
                    SIDE {cassetteSide}
                  </span>
                </div>

                {/* Tape Label Window */}
                <div className="rounded-xl bg-paper-cream text-ink p-4 border-2 border-ink mb-4">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-1">
                    {currentSide.label}
                  </p>
                  <p className="font-display font-bold text-lg text-ink mb-3">
                    {currentSide.rpmText}
                  </p>

                  {/* Spinning Reels Strip */}
                  <div className="rounded-lg bg-ink px-4 py-3 flex items-center justify-between gap-4">
                    <div className={`w-10 h-10 rounded-full border-2 border-paper-cream flex items-center justify-center ${reelsSpinning ? 'animate-v2-reel' : ''}`}>
                      <Disc className="w-6 h-6 text-arcade-marigold" />
                    </div>
                    <div className="flex-1 h-4 rounded bg-paper-cream/15 border border-paper-cream/30 flex items-center justify-center overflow-hidden">
                      <div className="w-16 h-1.5 bg-arcade-coral rounded-full"></div>
                    </div>
                    <div className={`w-10 h-10 rounded-full border-2 border-paper-cream flex items-center justify-center ${reelsSpinning ? 'animate-v2-reel' : ''}`}>
                      <Disc className="w-6 h-6 text-arcade-marigold" />
                    </div>
                  </div>
                </div>

                {/* Cassette Physical Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleFlipCassette('A')}
                      className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold border transition-all cursor-pointer ${
                        cassetteSide === 'A'
                          ? 'bg-arcade-coral text-ink border-paper-cream'
                          : 'bg-paper-card/10 text-paper-cream border-paper-cream/30 hover:bg-paper-card/20'
                      }`}
                    >
                      Side A · Brand
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFlipCassette('B')}
                      className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold border transition-all cursor-pointer ${
                        cassetteSide === 'B'
                          ? 'bg-arcade-cobalt text-white border-paper-cream'
                          : 'bg-paper-card/10 text-paper-cream border-paper-cream/30 hover:bg-paper-card/20'
                      }`}
                    >
                      Side B · Systems
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setReelsSpinning(!reelsSpinning);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-paper-card/15 hover:bg-paper-card/25 text-paper-cream font-mono text-[11px] flex items-center gap-1.5 cursor-pointer"
                  >
                    {reelsSpinning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{reelsSpinning ? 'Pause reels' : 'Spin reels'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right 7 Cols: Why Both Sides Work Together */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-paper-card border-2 border-ink font-mono text-[11px] font-bold text-ink mb-3">
                <RotateCw className="w-3.5 h-3.5 text-arcade-cobalt" />
                <span>Why Clients Love Working With One Builder</span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-bold text-ink mb-4">
                {cassetteSide === 'A'
                  ? 'Side A: I know what makes a customer stop scrolling and buy.'
                  : 'Side B: I turn messy operations into calm working software.'}
              </h3>

              <div className="space-y-3 mb-6">
                {currentSide.bullets.map((line, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-2xl bg-paper-card border-2 border-ink flex items-start gap-3 shadow-[2px_2px_0px_#141413]"
                  >
                    <span className={`w-6 h-6 rounded-lg border border-ink font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                      cassetteSide === 'A' ? 'bg-arcade-blush text-ink' : 'bg-arcade-sky text-ink'
                    }`}>
                      {i + 1}
                    </span>
                    <p className="text-sm text-ink leading-relaxed">{line}</p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleFlipCassette(cassetteSide === 'A' ? 'B' : 'A')}
                className="v2-btn px-4 py-2 rounded-full bg-paper-card font-mono text-xs font-bold text-ink inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Flip to Side {cassetteSide === 'A' ? 'B (Product & Systems)' : 'A (Brand & Visuals)'}</span>
              </button>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
