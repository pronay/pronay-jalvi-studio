import React from 'react';

// Illustrated Mini-Pronay Reaction Badges matching the Creative Founder Chic look
export default function WorldDivider({
  worldCode,
  title,
  storyLine,
  mood = 'wave',
  unlocked = false,
  accentClass = 'bg-arcade-butter'
}) {
  const moodFaces = {
    wave: { emoji: '👋🏽', badge: 'START HERE' },
    tickets: { emoji: '🎟️', badge: 'PROOF VAULT' },
    lab: { emoji: '🧪', badge: 'TEST LAB' },
    tokens: { emoji: '🪙', badge: 'FAIR PRICING' },
    postcard: { emoji: '✉️', badge: 'DIRECT LINE' }
  };

  const currentMood = moodFaces[mood] || moodFaces.wave;

  return (
    <div className="py-8 sm:py-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-10">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-y-2 border-dashed border-ink/25 py-5">
        
        {/* Left: Mini-Pronay Illustrated Avatar Sticker + World Story */}
        <div className="flex items-center gap-4 text-center sm:text-left">
          {/* Custom Mini-Pronay Sticker SVG Badge */}
          <div className={`relative shrink-0 w-14 h-14 rounded-2xl ${accentClass} border-2 border-ink shadow-[3px_3px_0px_#141413] flex items-center justify-center`}>
            <svg viewBox="0 0 64 64" className="w-11 h-11" aria-hidden="true">
              {/* Hair */}
              <path d="M18 26 C18 12, 46 12, 46 26 Z" fill="#18181B" />
              {/* Face */}
              <circle cx="32" cy="31" r="14" fill="#C2855C" stroke="#141413" strokeWidth="2" />
              {/* Hair tuft */}
              <path d="M20 23 Q32 15 44 23 Q36 11 20 23 Z" fill="#18181B" />
              {/* Glasses */}
              <rect x="21" y="26" width="9" height="7" rx="2" fill="none" stroke="#141413" strokeWidth="2.2" />
              <rect x="34" y="26" width="9" height="7" rx="2" fill="none" stroke="#141413" strokeWidth="2.2" />
              <line x1="30" y1="29" x2="34" y2="29" stroke="#141413" strokeWidth="2" />
              {/* Eyes */}
              <circle cx="25.5" cy="29.5" r="1.3" fill="#141413" />
              <circle cx="38.5" cy="29.5" r="1.3" fill="#141413" />
              {/* Light beard & smile */}
              <path d="M22 36 Q32 45 42 36" fill="none" stroke="#241E1D" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M28 36 Q32 39 36 36" fill="none" stroke="#141413" strokeWidth="1.8" strokeLinecap="round" />
              {/* Jacket shoulders */}
              <path d="M16 56 C16 46, 48 46, 48 56 Z" fill="#161618" stroke="#141413" strokeWidth="2" />
              <path d="M27 47 L32 54 L37 47 Z" fill="#FAF7F0" />
            </svg>
            <span className="absolute -bottom-1.5 -right-1.5 text-sm bg-paper-card border border-ink rounded-full w-6 h-6 flex items-center justify-center shadow-sm">
              {currentMood.emoji}
            </span>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-ink text-paper-cream">
                {worldCode}
              </span>
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                · {title}
              </span>
            </div>
            <p className="font-display font-medium text-base sm:text-lg text-ink">
              {storyLine}
            </p>
          </div>
        </div>

        {/* Right: Unlock Pill */}
        <div className="shrink-0">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border-2 border-ink font-mono text-[11px] font-bold ${
              unlocked ? 'bg-arcade-sage text-ink' : 'bg-paper-card text-ink-muted'
            }`}
          >
            <span>{unlocked ? '✓ UNLOCKED' : currentMood.badge}</span>
          </span>
        </div>

      </div>
    </div>
  );
}
