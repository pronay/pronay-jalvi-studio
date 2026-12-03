import React, { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import HeroStageV34 from './components/HeroStageV34';
import ManifestoV34 from './components/ManifestoV34';
import CurvedCreativeGalleryV34 from './components/CurvedCreativeGalleryV34';
import WorkShowcaseV34 from './components/WorkShowcaseV34';
import PacChompDividerV34 from './components/PacChompDividerV34';
import DitherChessTrackRecordV34 from './components/DitherChessTrackRecordV34';
import ServicesPhysicsSectionV34 from './components/ServicesPhysicsSectionV34';
import ProjectDispatchFooterV34 from './components/ProjectDispatchFooterV34';
import PageNavigatorV34 from './components/PageNavigatorV34';
import { soundEngine } from '../v2/utils/soundEngine';
import { ambientSoundtrackV34 } from './utils/ambientSoundtrackV34';

const V34_CHAPTERS = [
  { id: 'top', num: '01', label: 'Intro', tag: 'Start here' },
  { id: 'avatars', num: '02', label: 'Services', tag: '4 services' },
  { id: 'work', num: '03', label: 'Live demos', tag: 'Try them' },
  { id: 'chessboard', num: '04', label: 'Experience', tag: 'Since 2018' },
  { id: 'manifesto', num: '05', label: 'How I work', tag: 'Principles' },
  { id: 'services', num: '06', label: 'Pricing', tag: 'Packages' },
  { id: 'faq', num: '07', label: 'FAQ', tag: 'Answers' },
  { id: 'project', num: '08', label: 'Start a brief', tag: 'Reply in 24h' },
  { id: 'arcade', num: '09', label: 'Pocket Boy', tag: 'Bonus games' }
];

const prefersReducedMotion = () => {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};

export default function V34App() {
  const [activeTrack, setActiveTrack] = useState('brand');
  // Sound is opt-in; motion follows the visitor's system setting.
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [liteMode, setLiteMode] = useState(prefersReducedMotion);
  const [liveTime, setLiveTime] = useState('');

  const lenisRef = useRef(null);

  useEffect(() => {
    soundEngine.setEnabled(false);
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
    return () => {
      clearInterval(timer);
      ambientSoundtrackV34.stop();
    };
  }, []);

  useEffect(() => {
    let mql;
    try {
      mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    } catch {
      return undefined;
    }
    const onChange = (e) => setLiteMode(e.matches);
    mql.addEventListener?.('change', onChange);
    return () => mql.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (liteMode) {
      lenisRef.current = null;
      return;
    }
    const lenis = new Lenis({
      duration: 0.9,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.85,
      touchMultiplier: 1.05
    });
    lenisRef.current = lenis;
    let rafId;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [liteMode]);

  // One continuous glide to any section: no overlay, no jump cut.
  // Lands just below the sticky header; long trips take a little longer.
  const navigateToSection = useCallback(
    (targetId) => {
      const targetEl = targetId === 'top' ? null : document.getElementById(targetId);
      if (targetId !== 'top' && !targetEl) return;
      const headerH = document.querySelector('header')?.getBoundingClientRect().height || 64;
      const targetY =
        targetId === 'top'
          ? 0
          : Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - headerH - 8);
      const dist = Math.abs(targetY - window.scrollY);

      if (liteMode || !lenisRef.current) {
        window.scrollTo({ top: targetY, behavior: liteMode ? 'auto' : 'smooth' });
        return;
      }
      lenisRef.current.scrollTo(targetY, {
        duration: Math.min(1.6, 0.7 + dist / 9000),
        easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
      });
    },
    [liteMode]
  );

  const handleAnchorDelegation = (e) => {
    const anchor = e.target.closest?.('a[href^="#"]');
    if (!anchor) return;
    const hash = anchor.getAttribute('href');
    if (!hash || hash.length < 2) return;
    const id = hash.slice(1);
    if (id === 'top' || document.getElementById(id)) {
      e.preventDefault();
      navigateToSection(id);
    }
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundEngine.setEnabled(next);
    if (next) {
      soundEngine.playWave();
      ambientSoundtrackV34.start({ muted: false });
    } else {
      ambientSoundtrackV34.setMuted(true);
    }
  };

  const handleMediaAudioChange = useCallback((playingVideoAudio) => {
    ambientSoundtrackV34.setDuck(playingVideoAudio);
  }, []);

  const handleArcadePlayingChange = useCallback((isPlaying) => {
    ambientSoundtrackV34.setDuck(isPlaying ? 0.58 : false);
  }, []);

  return (
    <div
      onClick={handleAnchorDelegation}
      className={`${liteMode ? 'pj-lite ' : ''}min-h-screen bg-[#050506] text-white font-inter antialiased selection:bg-[#2F80ED] selection:text-white`}
    >
      <div
        aria-hidden="true"
        className="fixed top-0 inset-x-0 h-14 sm:h-16 pointer-events-none z-30 backdrop-blur-[10px]"
        style={{
          WebkitMaskImage:
            'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.55) 55%, rgba(0,0,0,0) 100%)',
          maskImage:
            'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.55) 55%, rgba(0,0,0,0) 100%)'
        }}
      />

      <HeroStageV34
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        liteMode={liteMode}
        onToggleLiteMode={() => setLiteMode((m) => !m)}
        onSelectTrack={setActiveTrack}
        liveTime={liveTime}
      />

      <CurvedCreativeGalleryV34
        liteMode={liteMode}
        activeTrack={activeTrack}
        onSelectTrack={setActiveTrack}
        onNavigateSection={navigateToSection}
        onMediaAudioChange={handleMediaAudioChange}
      />

      <WorkShowcaseV34 />

      <PacChompDividerV34 liteMode={liteMode} />

      <DitherChessTrackRecordV34 liteMode={liteMode} />

      <ManifestoV34 liteMode={liteMode} />

      <ServicesPhysicsSectionV34
        liteMode={liteMode}
        onNavigateSection={navigateToSection}
      />

      <ProjectDispatchFooterV34
        liteMode={liteMode}
        onToggleLiteMode={() => setLiteMode((m) => !m)}
        liveTime={liveTime}
        onArcadePlayingChange={handleArcadePlayingChange}
      />

      <div className="h-20 md:hidden bg-[#050506]" aria-hidden="true" />

      <PageNavigatorV34
        onNavigateSection={navigateToSection}
        chapters={V34_CHAPTERS}
      />
    </div>
  );
}
