import React, { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import HeroStageV34 from './components/HeroStageV34';
import EditorialManifestoV33 from '../v3_3/components/EditorialManifestoV33';
import CurvedCreativeGalleryV34 from './components/CurvedCreativeGalleryV34';
import WorkShowcaseV34 from './components/WorkShowcaseV34';
import PacChompDividerV34 from './components/PacChompDividerV34';
import DitherChessTrackRecordV34 from './components/DitherChessTrackRecordV34';
import ServicesPhysicsSectionV34 from './components/ServicesPhysicsSectionV34';
import ProjectDispatchFooterV34 from './components/ProjectDispatchFooterV34';
import PageNavigatorV33 from '../v3_3/components/PageNavigatorV33';
import GameLoaderIntroV34 from './components/GameLoaderIntroV34';
import { soundEngine } from '../v2/utils/soundEngine';
import { ambientSoundtrackV34 } from './utils/ambientSoundtrackV34';

const V34_CHAPTERS = [
  { id: 'top', num: '01', label: 'Intro', tag: 'Opener' },
  { id: 'avatars', num: '02', label: 'Roles', tag: 'Lifecycle 3D' },
  { id: 'manifesto', num: '03', label: 'Perspective', tag: 'Principles' },
  { id: 'atelier-envelope', num: '04', label: 'AI Shoots', tag: '3D Lookbook' },
  { id: 'showcase-ops', num: '05', label: 'Ops Cockpit', tag: 'Workflows' },
  { id: 'showcase-web', num: '06', label: 'Conversion Web', tag: 'Architecture' },
  { id: 'chessboard', num: '07', label: 'Track Record', tag: 'Milestones' },
  { id: 'services', num: '08', label: 'Services', tag: 'Capabilities' },
  { id: 'project', num: '09', label: 'Start Brief', tag: 'Direct Inquiry' },
  { id: 'arcade', num: '10', label: 'Pocket Boy', tag: '6 Mini-Games' }
];

export default function V34App() {
  const [entered, setEntered] = useState(false);
  const [activeTrack, setActiveTrack] = useState('brand');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [liteMode, setLiteMode] = useState(false);
  const [liveTime, setLiveTime] = useState('');
  const [transitionVeil, setTransitionVeil] = useState({
    active: false,
    num: '',
    label: ''
  });

  const lenisRef = useRef(null);
  const navTimersRef = useRef([]);

  useEffect(() => {
    document.title = 'Pronay Jalvi — Brand, Product & 3D Web Studio';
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
    if (!entered) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [entered]);

  useEffect(() => {
    if (liteMode || !entered) {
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
  }, [liteMode, entered]);

  useEffect(() => {
    return () => {
      navTimersRef.current.forEach(clearTimeout);
    };
  }, []);

  const navigateToSection = useCallback(
    (targetId) => {
      navTimersRef.current.forEach(clearTimeout);
      navTimersRef.current = [];

      const targetEl = targetId === 'top' ? null : document.getElementById(targetId);
      if (targetId !== 'top' && !targetEl) return;

      const startY = window.scrollY;
      const targetY =
        targetId === 'top'
          ? 0
          : Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - 24);
      const dist = Math.abs(targetY - startY);
      const chapter =
        V34_CHAPTERS.find((c) => c.id === targetId) ||
        (targetId === 'work' ? { num: '04', label: 'AI Shoots' } : null);

      if (liteMode || dist < 900) {
        if (!liteMode && lenisRef.current) {
          lenisRef.current.scrollTo(targetY, { duration: 0.65 });
        } else {
          window.scrollTo({ top: targetY, behavior: 'auto' });
        }
        return;
      }

      const goingDown = targetY > startY;
      const settleOriginY = goingDown ? Math.max(0, targetY - 44) : targetY + 44;

      setTransitionVeil({
        active: true,
        num: chapter?.num || '→',
        label: chapter?.label || 'Navigating'
      });

      const t1 = setTimeout(() => {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(settleOriginY, { immediate: true });
        } else {
          window.scrollTo(0, settleOriginY);
        }
      }, 170);

      const t2 = setTimeout(() => {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(targetY, { duration: 0.45 });
        } else {
          window.scrollTo({ top: targetY, behavior: 'smooth' });
        }
        setTransitionVeil((v) => ({ ...v, active: false }));
      }, 215);

      navTimersRef.current.push(t1, t2);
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

  const handlePrepareAudio = ({ withAudio }) => {
    const enable = Boolean(withAudio);
    setSoundEnabled(enable);
    soundEngine.setEnabled(enable);
    if (enable) {
      soundEngine.playWave();
      ambientSoundtrackV34.start({ muted: false });
    } else {
      ambientSoundtrackV34.setMuted(true);
    }
  };

  const handleEnterExperience = () => {
    setEntered(true);
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundEngine.setEnabled(next);
    ambientSoundtrackV34.setMuted(!next);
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
      className="min-h-screen bg-[#050506] text-white font-inter antialiased selection:bg-[#2F80ED] selection:text-white"
    >
      {!entered && (
        <GameLoaderIntroV34
          liteMode={liteMode}
          onPrepareAudio={handlePrepareAudio}
          onEnter={handleEnterExperience}
        />
      )}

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

      <div
        aria-hidden="true"
        className={`fixed inset-0 z-50 pointer-events-none flex items-center justify-center bg-[#09090C]/75 backdrop-blur-[8px] transition-opacity duration-300 ${
          transitionVeil.active ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="px-5 py-2.5 rounded-full bg-[#151519]/95 border border-white/15 shadow-2xl flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-mono text-xs text-white/55">{transitionVeil.num}</span>
          <span className="font-inter text-sm font-medium text-white">
            {transitionVeil.label}
          </span>
        </div>
      </div>

      <HeroStageV34
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        liteMode={liteMode}
        onToggleLiteMode={() => setLiteMode((m) => !m)}
        onSelectTrack={setActiveTrack}
        liveTime={liveTime}
      />

      <EditorialManifestoV33 liteMode={liteMode} />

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

      <div className="h-20 sm:h-16 bg-[#070709]" aria-hidden="true" />

      <PageNavigatorV33
        onNavigateSection={navigateToSection}
        chapters={V34_CHAPTERS}
      />
    </div>
  );
}
