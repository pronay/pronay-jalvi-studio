import React, { useEffect, useState } from 'react';
import Lenis from 'lenis';
import HeroStageV3 from '../v3/components/HeroStageV3';
import EditorialScrapbookSectionV31 from './components/EditorialScrapbookSectionV31';
import FeaturedGalleryV31 from './components/FeaturedGalleryV31';
import DitherChessTrackRecordV31 from './components/DitherChessTrackRecordV31';
import ServicesPhysicsSectionV31 from './components/ServicesPhysicsSectionV31';
import ProjectDispatchFooterV31 from './components/ProjectDispatchFooterV31';
import { soundEngine } from '../v2/utils/soundEngine';

export default function V31App() {
  const [activeTrack, setActiveTrack] = useState('brand');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [liteMode, setLiteMode] = useState(false);
  const [liveTime, setLiveTime] = useState('');

  useEffect(() => {
    document.title = 'Pronay Jalvi — Interactive Experience V3.1';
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
      {/* Unchanged Hero Stage V3 */}
      <HeroStageV3
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        liteMode={liteMode}
        onToggleLiteMode={() => setLiteMode((m) => !m)}
        activeTrack={activeTrack}
        onSelectTrack={setActiveTrack}
        liveTime={liveTime}
      />

      {/* Upgraded Operating Principles Bento + Atelier Envelope */}
      <EditorialScrapbookSectionV31 liteMode={liteMode} />

      {/* Upgraded Visual Ops Cockpit (Chaos -> Order) + True Side-by-Side Web Comparison */}
      <FeaturedGalleryV31
        activeTrack={activeTrack}
        onSelectTrack={setActiveTrack}
      />

      {/* Sharpened High-Definition 1-Bit Bayer Dithered 3D Chessboard */}
      <DitherChessTrackRecordV31 liteMode={liteMode} />

      {/* Upgraded Phone-Tilt Gyroscope Physics Sticker Pile + Rally Game */}
      <ServicesPhysicsSectionV31 liteMode={liteMode} />

      {/* Replaced Mailbox with Sleek 3D-Tilting Studio Brief Pass + Closing FAQ & Dialer */}
      <ProjectDispatchFooterV31
        liteMode={liteMode}
        onToggleLiteMode={() => setLiteMode((m) => !m)}
        liveTime={liveTime}
      />
    </div>
  );
}
