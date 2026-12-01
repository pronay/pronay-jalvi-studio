import React, { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import HeroStageV3 from '../v3/components/HeroStageV3';
import EditorialScrapbookSectionV31 from './components/EditorialScrapbookSectionV31';
import FeaturedGalleryV31 from './components/FeaturedGalleryV31';
import DitherChessTrackRecordV31 from './components/DitherChessTrackRecordV31';
import ServicesPhysicsSectionV31 from './components/ServicesPhysicsSectionV31';
import ProjectDispatchFooterV31 from './components/ProjectDispatchFooterV31';
import PageNavigatorV31, { V31_CHAPTERS } from './components/PageNavigatorV31';
import { soundEngine } from '../v2/utils/soundEngine';

export default function V31App() {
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
        V31_CHAPTERS.find((c) => c.id === targetId) ||
        (targetId === 'work' ? { num: '04', label: 'Selected Work' } : null);

      // Short adjacent step or Lite Mode: gentle direct glide / jump without curtain
      if (liteMode || dist < 900) {
        if (!liteMode && lenisRef.current) {
          lenisRef.current.scrollTo(targetY, { duration: 0.65 });
        } else {
          window.scrollTo({ top: targetY, behavior: 'auto' });
        }
        return;
      }

      // Multi-screen jump: soft frosted breath veil eliminates dizzying full-page scroll blur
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

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundEngine.setEnabled(next);
  };

  return (
    <div
      onClick={handleAnchorDelegation}
      className="min-h-screen bg-[#050506] text-white font-inter antialiased selection:bg-[#2F80ED] selection:text-white"
    >
      {/* Subtle Anti-Fatigue Breath Veil during long vertical jumps */}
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
      <EditorialScrapbookSectionV31
        liteMode={liteMode}
        onNavigateSection={navigateToSection}
      />

      {/* Upgraded Visual Ops Cockpit (Chaos -> Order) + True Side-by-Side Web Comparison */}
      <FeaturedGalleryV31
        activeTrack={activeTrack}
        onSelectTrack={setActiveTrack}
        onNavigateSection={navigateToSection}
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

      {/* Breathing room below footer so the floating mobile dock never overlaps footer links */}
      <div className="h-20 sm:h-16 bg-[#070709]" aria-hidden="true" />

      {/* Sticky Bottom Thumb-Friendly Chapter Navigator & Quick Jump Drawer */}
      <PageNavigatorV31 onNavigateSection={navigateToSection} />
    </div>
  );
}
