import React, { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import HeroStageV32 from './components/HeroStageV32';
import EditorialManifestoV32 from './components/EditorialManifestoV32';
import CurvedCreativeGalleryV32 from './components/CurvedCreativeGalleryV32';
import FeaturedGalleryV31 from '../v3_1/components/FeaturedGalleryV31';
import DitherChessTrackRecordV31 from '../v3_1/components/DitherChessTrackRecordV31';
import ServicesPhysicsSectionV32 from './components/ServicesPhysicsSectionV32';
import ProjectDispatchFooterV31 from '../v3_1/components/ProjectDispatchFooterV31';
import StudioStackGameV32 from './components/StudioStackGameV32';
import PageNavigatorV31 from '../v3_1/components/PageNavigatorV31';
import { soundEngine } from '../v2/utils/soundEngine';

const V32_CHAPTERS = [
  { id: 'top', num: '01', label: 'Intro', tag: 'P & J Opener' },
  { id: 'avatars', num: '02', label: '6 Avatars', tag: 'Lifecycle 3D' },
  { id: 'manifesto', num: '03', label: 'Manifesto', tag: 'Illuminated' },
  { id: 'atelier-envelope', num: '04', label: '3D Gallery', tag: 'Reels & Stills' },
  { id: 'showcase-brand', num: '05', label: 'AI Shoots', tag: 'Before / After' },
  { id: 'showcase-ops', num: '06', label: '4-App Ops', tag: 'Chaos → Calm' },
  { id: 'showcase-web', num: '07', label: 'Web Proof', tag: 'Storefronts' },
  { id: 'chessboard', num: '08', label: 'Track Record', tag: 'Experience' },
  { id: 'services', num: '09', label: 'Services', tag: 'Tiers & Piles' },
  { id: 'project', num: '10', label: 'Send Brief', tag: 'WhatsApp / Mail' }
];

export default function V32App() {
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
    document.title = 'Pronay Jalvi — Interactive Experience V3.2';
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
        V32_CHAPTERS.find((c) => c.id === targetId) ||
        (targetId === 'work' ? { num: '04', label: 'Selected Work' } : null);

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
      {/* gethoy.app-inspired Progressive Top-Edge Blur Feather */}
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

      {/* Anti-Fatigue Quiet Breath Veil on Long Jumps */}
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

      {/* Sticky 5-Persona Swirl Morph Hero Stage */}
      <HeroStageV32
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        liteMode={liteMode}
        onToggleLiteMode={() => setLiteMode((m) => !m)}
        activeTrack={activeTrack}
        onSelectTrack={setActiveTrack}
        onNavigateSection={navigateToSection}
        liveTime={liveTime}
      />

      {/* gethoy.app-inspired Scroll-Illuminated Manifesto + Operating Principles Proof */}
      <EditorialManifestoV32
        liteMode={liteMode}
        onNavigateSection={navigateToSection}
      />

      {/* mathiasadolfsson.dev-inspired 3D Curved Creative Cylinder -> Light Case Study Overlay */}
      <CurvedCreativeGalleryV32
        liteMode={liteMode}
        onNavigateSection={navigateToSection}
      />

      {/* 3 Disciplines Showcases (AI Production + 4-App Chaos -> Calm + Side-by-Side Web) */}
      <FeaturedGalleryV31
        activeTrack={activeTrack}
        onSelectTrack={setActiveTrack}
        onNavigateSection={navigateToSection}
      />

      {/* Crisp 1-Bit Dithered Chessboard Track Record */}
      <DitherChessTrackRecordV31 liteMode={liteMode} />

      {/* Natural Physics Offerings Pile & Services */}
      <ServicesPhysicsSectionV32
        liteMode={liteMode}
        onNavigateSection={navigateToSection}
      />

      {/* Brief Form + Studio Stack Mini-Game & Closing FAQ / Dialer */}
      <ProjectDispatchFooterV31
        liteMode={liteMode}
        onToggleLiteMode={() => setLiteMode((m) => !m)}
        liveTime={liveTime}
        versionText="Version 3.2"
        isV32={true}
        projectSubtitle="Send your project brief on WhatsApp or Email—or play a quick round of Studio Stack on the right."
        customRightPanel={<StudioStackGameV32 liteMode={liteMode} />}
      />

      <div className="h-20 sm:h-16 bg-[#070709]" aria-hidden="true" />

      {/* Thumb-Friendly Bottom Chapter Navigator */}
      <PageNavigatorV31
        onNavigateSection={navigateToSection}
        chapters={V32_CHAPTERS}
      />
    </div>
  );
}
