import React from 'react';
import { Volume2, VolumeX, ArrowRight, Sparkles, Trophy, ExternalLink } from 'lucide-react';
import { worldsMeta } from '../data/v2Data';
import { soundEngine } from '../utils/soundEngine';

export default function QuestHud({
  xp,
  unlockedWorlds,
  soundEnabled,
  onToggleSound,
  currency,
  setCurrency,
  xpToast,
  onJumpToWorld
}) {
  const maxXp = 500;
  const pct = Math.min(100, Math.round((xp / maxXp) * 100));

  const nextWorld = worldsMeta.find((w) => !unlockedWorlds.includes(w.id)) || worldsMeta[worldsMeta.length - 1];

  return (
    <header className="sticky top-0 z-50 bg-paper-cream/95 backdrop-blur-md border-b-2 border-ink">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        
        {/* Brand + XP Meter */}
        <div className="flex items-center gap-3">
          <a
            href="#world-1"
            onClick={() => soundEngine.playClick()}
            className="flex items-center gap-2 group"
          >
            <span className="w-8 h-8 rounded-xl bg-arcade-marigold border-2 border-ink flex items-center justify-center text-base shadow-[2px_2px_0px_#141413] group-hover:-rotate-6 transition-transform">
              👋🏽
            </span>
            <div className="leading-tight">
              <span className="font-display font-bold text-sm sm:text-base text-ink block tracking-tight">
                Pronay Jalvi
              </span>
              <span className="font-mono text-[10px] text-ink-muted hidden sm:block">
                V2 · Interactive Preview
              </span>
            </div>
          </a>

          {/* XP Counter Pill */}
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-paper-card border-2 border-ink shadow-[2px_2px_0px_#141413]">
            <Trophy className="w-3.5 h-3.5 text-arcade-marigold shrink-0" />
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-ink">
              <span>{xp}</span>
              <span className="text-ink-soft font-normal">/ {maxXp} XP</span>
            </div>
            <div className="hidden xs:block w-12 sm:w-16 h-2 rounded-full bg-paper-sand overflow-hidden border border-ink/30">
              <div
                className="h-full bg-arcade-mint transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Center: World Doors Navigation (Desktop) */}
        <nav className="hidden xl:flex items-center gap-1.5" aria-label="Worlds progress">
          {worldsMeta.map((w) => {
            const done = unlockedWorlds.includes(w.id);
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onJumpToWorld(w.id);
                }}
                className={`px-2.5 py-1 rounded-full border-2 border-ink text-[11px] font-mono font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  done
                    ? 'bg-arcade-mint text-white shadow-[2px_2px_0px_#141413]'
                    : 'bg-paper-card text-ink hover:bg-arcade-butter'
                }`}
              >
                <span>{w.code}</span>
                <span className="font-sans font-medium">{w.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onJumpToWorld(nextWorld.id);
            }}
            className="ml-1 v2-btn px-3 py-1 rounded-full bg-ink text-paper-cream text-[11px] font-mono font-bold flex items-center gap-1 cursor-pointer"
          >
            <span>Next: {nextWorld.code}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </nav>

        {/* Right: Sound Toggle + Currency + Compare V1 */}
        <div className="flex items-center gap-2">
          {/* Currency Toggle */}
          <div className="flex items-center rounded-full border-2 border-ink bg-paper-card p-0.5 text-[11px] font-mono font-bold shadow-[2px_2px_0px_#141413]">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setCurrency('USD');
              }}
              className={`px-2 py-0.5 rounded-full transition-colors cursor-pointer ${
                currency === 'USD' ? 'bg-ink text-paper-cream' : 'text-ink hover:bg-paper-warm'
              }`}
            >
              $
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setCurrency('INR');
              }}
              className={`px-2 py-0.5 rounded-full transition-colors cursor-pointer ${
                currency === 'INR' ? 'bg-ink text-paper-cream' : 'text-ink hover:bg-paper-warm'
              }`}
            >
              ₹
            </button>
          </div>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            className={`v2-btn px-2.5 py-1 rounded-full text-[11px] font-mono font-bold flex items-center gap-1.5 cursor-pointer ${
              soundEnabled ? 'bg-arcade-butter text-ink' : 'bg-paper-warm text-ink-muted'
            }`}
            title={soundEnabled ? 'Mute tactile sound effects' : 'Turn on sound effects'}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{soundEnabled ? 'Sound ON' : 'Muted'}</span>
          </button>

          {/* Subtle Classic V1 Switch Link */}
          <a
            href="/"
            onClick={() => soundEngine.playClick()}
            className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-ink/30 text-[11px] font-mono text-ink-muted hover:text-ink hover:border-ink transition-colors"
            title="Switch to live V1 Editorial Atelier"
          >
            <span>V1</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* XP Reward Toast Popup */}
      {xpToast && (
        <div className="fixed top-16 right-4 sm:right-8 z-50 animate-bounce pointer-events-none">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-arcade-marigold border-2 border-ink shadow-[4px_4px_0px_#141413] font-mono text-xs font-bold text-ink">
            <Sparkles className="w-4 h-4" />
            <span>{xpToast}</span>
          </div>
        </div>
      )}
    </header>
  );
}
