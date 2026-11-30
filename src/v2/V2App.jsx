import React, { useState, useCallback, useEffect } from 'react';
import { ArrowUp, ExternalLink, Sparkles } from 'lucide-react';
import QuestHud from './components/QuestHud';
import HeroWorld from './components/HeroWorld';
import WorldDivider from './components/WorldDivider';
import WorldTrackRecord from './components/WorldTrackRecord';
import WorldProofLab from './components/WorldProofLab';
import WorldPricingTokens from './components/WorldPricingTokens';
import WorldContactPostcard from './components/WorldContactPostcard';
import { profileMeta, serviceBrackets } from './data/v2Data';
import { soundEngine } from './utils/soundEngine';

export default function V2App() {
  const [activeBracket, setActiveBracket] = useState('brand');
  const [selectedTierId, setSelectedTierId] = useState('boutique');
  const [currency, setCurrency] = useState('INR');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [unlockedWorlds, setUnlockedWorlds] = useState([]);
  const [xpToast, setXpToast] = useState(null);
  const toastTimerRef = React.useRef(null);

  useEffect(() => {
    document.title = `${profileMeta.name} — Interactive Product & Studio V2`;
  }, []);

  const xp = Math.min(500, unlockedWorlds.length * 100);

  const showToast = useCallback((msg) => {
    setXpToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setXpToast(null), 2600);
  }, []);

  const handleUnlockWorld = useCallback((worldId, toastMessage) => {
    setUnlockedWorlds((prev) => {
      if (prev.includes(worldId)) {
        return prev;
      }
      const next = [...prev, worldId];
      if (next.length === 5) {
        soundEngine.playLevelUp();
        showToast('🏆 500 / 500 XP · All 5 Worlds Unlocked!');
      } else {
        showToast(toastMessage || `+100 XP · ${worldId.toUpperCase()} Unlocked!`);
      }
      return next;
    });
  }, [showToast]);

  const handleSelectBracket = useCallback((bracketId) => {
    setActiveBracket(bracketId);
    const match = serviceBrackets.find((b) => b.id === bracketId);
    if (match?.defaultPackageId) {
      setSelectedTierId(match.defaultPackageId);
    }
  }, []);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundEngine.setEnabled(next);
  };

  const handleJumpToWorld = (worldId) => {
    const el = document.getElementById(worldId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen v2-paper-grid text-ink font-sans selection:bg-arcade-marigold selection:text-ink">
      
      {/* Sticky Gamified Top Progress HUD */}
      <QuestHud
        xp={xp}
        unlockedWorlds={unlockedWorlds}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        currency={currency}
        setCurrency={setCurrency}
        xpToast={xpToast}
        onJumpToWorld={handleJumpToWorld}
      />

      <main>
        {/* World 1: Hero + 3D Mini-Pronay Desk World + Immediate Bracket Matcher */}
        <HeroWorld
          activeBracket={activeBracket}
          onSelectBracket={handleSelectBracket}
          onUnlockWorld={handleUnlockWorld}
          onWaveMiniMe={() => handleUnlockWorld('world-1', '+100 XP · Said Hi to Mini-Pronay!')}
          onJumpToProof={() => handleJumpToWorld('world-3')}
        />

        <WorldDivider
          worldCode="WORLD 1-1"
          title="The Real Track Record"
          storyLine="Before trusting anyone with your product or brand, stamp the tickets below to inspect the real work."
          mood="tickets"
          unlocked={unlockedWorlds.includes('world-2')}
          accentClass="bg-arcade-blush"
        />

        {/* World 2: Tap-to-Stamp LinkedIn Career Tickets + Dual-Brain Cassette Deck */}
        <WorldTrackRecord onUnlockWorld={handleUnlockWorld} />

        <WorldDivider
          worldCode="WORLD 2-1"
          title="Interactive Proof Lab"
          storyLine="Test actual AI transformations, speed comparisons, and workflow fixes live right here."
          mood="lab"
          unlocked={unlockedWorlds.includes('world-3')}
          accentClass="bg-arcade-sage"
        />

        {/* World 3: Interactive Playable Proof Sandboxes */}
        <WorldProofLab
          activeBracket={activeBracket}
          onSelectBracket={handleSelectBracket}
          onUnlockWorld={handleUnlockWorld}
        />

        <WorldDivider
          worldCode="WORLD 3-1"
          title="Honest Brackets"
          storyLine="Whether you’re testing a boutique capsule or launching a software MVP—pick what fits without agency fluff."
          mood="tokens"
          unlocked={unlockedWorlds.includes('world-4')}
          accentClass="bg-arcade-sky"
        />

        {/* World 4: Token-Drop Bracket Matcher & Pricing */}
        <WorldPricingTokens
          activeBracket={activeBracket}
          selectedTierId={selectedTierId}
          onSelectTier={setSelectedTierId}
          currency={currency}
          setCurrency={setCurrency}
          onUnlockWorld={handleUnlockWorld}
          onScrollToContact={() => handleJumpToWorld('world-5')}
        />

        <WorldDivider
          worldCode="WORLD 4-1"
          title="Direct Line"
          storyLine="Postcard to Mumbai or use the sound keypad to dial directly—zero gatekeepers."
          mood="postcard"
          unlocked={unlockedWorlds.includes('world-5')}
          accentClass="bg-arcade-butter"
        />

        {/* World 5: 3D Flip India Post Brief + DTMF Coin-Line Dialer */}
        <WorldContactPostcard
          activeBracket={activeBracket}
          selectedTierId={selectedTierId}
          xp={xp}
          onUnlockWorld={handleUnlockWorld}
        />
      </main>

      {/* Playful V2 Footer */}
      <footer className="border-t-2 border-ink bg-paper-warm py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-arcade-marigold border-2 border-ink flex items-center justify-center text-sm shadow-[2px_2px_0px_#141413]">
              👋🏽
            </span>
            <div>
              <p className="font-display font-bold text-sm text-ink">
                {profileMeta.name} · Interactive Atelier V2
              </p>
              <p className="font-mono text-[11px] text-ink-muted">
                Designed around real work, experiments & learnings · {xp}/500 XP
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <a
              href={profileMeta.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="v2-btn px-3.5 py-1.5 rounded-full bg-paper-card text-ink font-bold inline-flex items-center gap-1"
            >
              <span>LinkedIn</span>
              <ExternalLink className="w-3 h-3" />
            </a>

            <a
              href="/"
              className="v2-btn px-3.5 py-1.5 rounded-full bg-paper-card text-ink font-bold inline-flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3 text-arcade-coral" />
              <span>View Classic V1</span>
            </a>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="v2-btn px-3.5 py-1.5 rounded-full bg-ink text-paper-cream font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Top</span>
              <ArrowUp className="w-3 h-3" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
