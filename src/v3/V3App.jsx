import React, { useEffect, useState } from 'react';
import Lenis from 'lenis';
import HeroStageV3 from './components/HeroStageV3';
import EditorialScrapbookSection from './components/EditorialScrapbookSection';
import FeaturedGalleryV3 from './components/FeaturedGalleryV3';
import DitherChessTrackRecord from './components/DitherChessTrackRecord';
import ServicesPhysicsSection from './components/ServicesPhysicsSection';
import ProjectMailboxFooterV3 from './components/ProjectMailboxFooterV3';
import { soundEngine } from '../v2/utils/soundEngine';

export default function V3App() {
  const [activeTrack, setActiveTrack] = useState('brand');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [liteMode, setLiteMode] = useState(false);
  const [liveTime, setLiveTime] = useState('');

  // Dynamic Document Title + Live Mumbai Clock
  useEffect(() => {
    document.title = 'Pronay Jalvi — Interactive Experience V3';
    const updateClock = () => {
      try {
        const str = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        }).format(new Date());
        setLiveTime(str);
      } catch {
        setLiveTime('LIVE');
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 20000);
    return () => clearInterval(timer);
  }, []);

  // Silky Momentum Webscroll via Lenis (disabled cleanly when Accessibility/Lite Mode active)
  useEffect(() => {
    if (liteMode) return;
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });

    let rafId;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [liteMode]);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundEngine.setEnabled(next);
  };

  return (
    <div className="min-h-screen bg-[#050506] text-white font-inter antialiased selection:bg-[#2F80ED] selection:text-white">
      {/* Act I: Pitch-Black Multi-Craft Hero (Pixel Mosaic P + Vector Node J + Three.js Chrome Mini-Pronay) */}
      <HeroStageV3
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        liteMode={liteMode}
        onToggleLiteMode={() => setLiteMode((m) => !m)}
        activeTrack={activeTrack}
        onSelectTrack={setActiveTrack}
        liveTime={liveTime}
      />

      {/* Act II: Tactile Scrapbook Editorial Manifesto + Stuffed Atelier Envelope */}
      <EditorialScrapbookSection liteMode={liteMode} />

      {/* Act III: Polarity Flip -> Crisp Pure White Gallery (AI Shoots, Ops Workflow, Interactive Web) */}
      <FeaturedGalleryV3
        activeTrack={activeTrack}
        onSelectTrack={setActiveTrack}
      />

      {/* Act IV: Dark Interlude -> 1-Bit Bayer Dithered 3D Isometric Chessboard Track Record */}
      <DitherChessTrackRecord liteMode={liteMode} />

      {/* Act V: Pure White -> Playable Rally Mini-Game + 4-Col Services + 2D Physics Pile */}
      <ServicesPhysicsSection liteMode={liteMode} />

      {/* Act VI: Start Project Form + Three.js 3D Mailbox + Black Closing CTA / FAQ / Dialer */}
      <ProjectMailboxFooterV3
        liteMode={liteMode}
        onToggleLiteMode={() => setLiteMode((m) => !m)}
        liveTime={liveTime}
      />
    </div>
  );
}
