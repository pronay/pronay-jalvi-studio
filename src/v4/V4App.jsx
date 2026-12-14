import React, { useCallback, useEffect, useRef, useState } from 'react';
import '@fontsource/departure-mono';
import Lenis from 'lenis';
import HeroStageV4 from './components/HeroStageV4';
import CareerTrailV4 from './components/CareerTrailV4';
import { FlowChapter, gutterRun, phoneRun, loop } from './components/FlowLineV4';
import CalculatorsV35 from '../v3_5/components/CalculatorsV35';
import ExhibitV35 from '../v3_5/components/ExhibitV35';
import HouseRulesV35 from '../v3_5/components/HouseRulesV35';
import PricesV35 from '../v3_5/components/PricesV35';
import CurvedCreativeGalleryV34 from '../v3_4/components/CurvedCreativeGalleryV34';
import WorkShowcaseV34 from '../v3_4/components/WorkShowcaseV34';
import ClosingV35 from '../v3_5/components/ClosingV35';
import ConsoleDockV35 from '../v3_5/components/ConsoleDockV35';
import { soundV35 } from '../v3_5/utils/soundV35';
import { useQuest } from '../v3_5/utils/questV35';
import { initMarket, useMarket } from '../v3_5/data/marketsV35';
import GuideLayerV34 from '../v3_4/components/GuideLayerV34';
import { configureGuide } from '../v3_4/utils/guideV34';
import { soundEngine } from '../v2/utils/soundEngine';
import { scrollGate, bypassScrollGate, glideTo } from '../v3_4/utils/scrollGateV34';

const V4_CHAPTERS = [
  { id: 'top', num: '01', label: 'Intro', tag: 'Start here' },
  { id: 'avatars', num: '02', label: 'Pick a problem', tag: '4 services' },
  { id: 'tools', num: '03', label: 'Calculators', tag: 'Your numbers' },
  { id: 'work', num: '04', label: 'Sample work', tag: 'Try them' },
  { id: 'career', num: '05', label: 'Experience', tag: 'Since 2018' },
  { id: 'manifesto', num: '06', label: 'How I work', tag: '4 rules' },
  { id: 'services', num: '07', label: 'Prices', tag: 'Starting prices' },
  { id: 'faq', num: '08', label: 'FAQ', tag: 'Answers' },
  { id: 'project', num: '09', label: 'Start a brief', tag: 'Reply in 24h' },
  { id: 'arcade', num: '10', label: 'Pocket Boy', tag: 'Bonus games' }
];

// v4's walkthrough (same as v3.5): no chess or tiles; the calculators count instead.
configureGuide([
  { id: 'start', steps: ['scroll'] },
  { id: 'roles', steps: ['roles'] },
  { id: 'tools', steps: ['tools-edit'] },
  { id: 'gallery', steps: ['gallery-swipe', 'gallery-open'] },
  { id: 'ops', steps: ['ops-switch', 'ops-row'] },
  { id: 'store', steps: ['store-shade', 'store-add'] },
  { id: 'arcade', steps: ['arcade-cart', 'arcade-a'] }
]);

// ---- The guide line, chapter by chapter. Each stretch ends where the next begins
// (R = right gutter, L = left gutter): title R → roles R → calculators L → samples L → career R
// → how I work L → prices R → FAQ/brief → plugged into the Pocket Boy.
const mid = (a, b) => (a + b) / 2;
const crossTo = (m, from, to) => [[from, m.h - 90], [from + (to - from) * 0.15, m.h - 42], [from + (to - from) * 0.85, m.h - 54], [to, m.h - 12], [to, m.h]];

const lineTools = (m) => {
  if (m.phone) return phoneRun(m);
  const tabs = m.rel('[role=tablist]');
  const card = m.rel('[role=tabpanel] > :last-child');
  if (!tabs || !card) return [...gutterRun(m.R, 0, m.h - 90), ...crossTo(m, m.R, m.L)];
  const x = mid(card.r, m.R);
  return [
    [m.R, 0], [m.R - 6, tabs.cy], [x, card.y + 24], [x + 6, card.cy], [x, card.b - 16],
    [card.cx + card.w * 0.2, card.b + 24], [card.x + card.w * 0.35, card.b + 30], [card.cx, card.b + 46], [x, card.b + 70],
    ...gutterRun(m.R, card.b + 140, m.h - 120).slice(1), ...crossTo(m, m.R, m.L)
  ];
};

const lineWork = (m) => {
  if (m.phone) return phoneRun(m);
  const frames = [...document.querySelectorAll('[data-exhibit]')].map((f) => m.rel(f)).filter((f) => f && f.y >= -5 && f.y < m.h);
  const pts = [[m.L, 0]];
  for (const f of frames) {
    const g = Math.max(10, f.x / 2);
    pts.push([g, f.y - 40], ...loop(f.x + 46, f.y + 52, 16, 1), [g, f.y + 150], [g + 4, Math.min(f.b - 80, f.y + 700)]);
  }
  pts.push([Math.max(10, (frames[0]?.x ?? m.L) / 2), m.h - 50], [m.L, m.h - 8], [m.L, m.h]);
  return pts;
};

const lineRules = (m) => {
  if (m.phone) return phoneRun(m);
  const box = m.rel('[class*="ring-2"]');
  if (!box) return [...gutterRun(m.R, 0, m.h - 90), ...crossTo(m, m.R, m.L)];
  const x = mid(box.r, m.R);
  return [[m.R, 0], [x, box.y - 40], ...loop(box.r + 4, box.y - 4, 14, -1), [x, box.b + 10], [m.R, box.b + 70], ...crossTo(m, m.R, m.L)];
};

const linePrices = (quest) => (m) => {
  if (m.phone) return phoneRun(m);
  const grid = m.rel('section > div > .grid');
  if (!grid) return [...gutterRun(m.L, 0, m.h - 90), ...crossTo(m, m.L, m.R)];
  const pick = quest && m.rel(`[data-testid="price-${quest}"]`);
  const y = grid.b + 30;
  const pts = [[m.L, 0], [m.L + 6, grid.cy], [m.L, grid.b - 20], [m.L + 40, y]];
  if (pick) pts.push([pick.x - 30, y], [pick.x + 10, pick.b + 14], [pick.cx, pick.b + 12], [pick.r - 10, pick.b + 14], [pick.r + 30, y]);
  else pts.push([grid.cx, y + 8]);
  pts.push([m.R - 40, y], [m.R, y + 40], [m.R, m.h]);
  return pts;
};

const lineClosing = (m) => {
  const btn = m.rel('[data-testid=v35-brief-form] button[type=submit]');
  const boy = m.rel('#arcade');
  if (m.phone) {
    const end = boy ? boy.y + 40 : m.h;
    return [...gutterRun(m.L, 0, end - 60, 3, 160), ...(boy ? [[m.L + 2, end - 20], [boy.x + 8, end]] : [])];
  }
  const pts = [[m.R, 0]];
  if (btn) {
    const x = mid(btn.r, m.R);
    pts.push(...gutterRun(m.R, 0, btn.y - 120).slice(1), [x, btn.cy - 30], [btn.r + 8, btn.cy], [x, btn.b + 30], [m.R, btn.b + 110]);
  }
  if (boy) pts.push([m.R, boy.cy - 80], [Math.min(m.R - 10, boy.r + 60), boy.cy - 30], [boy.r + 4, boy.cy]);
  else pts.push([m.R, m.h]);
  return pts;
};

const prefersReducedMotion = () => {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};

export default function V4App() {
  // Sound is opt-in; motion follows the visitor's system setting.
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [current, setCurrent] = useState('top');
  const [liteMode, setLiteMode] = useState(prefersReducedMotion);
  const [liveTime, setLiveTime] = useState('');

  const lenisRef = useRef(null);
  const quest = useQuest();
  // Prices follow the visitor's market; re-rendering here refreshes every price on the page.
  useMarket();
  useEffect(() => initMarket(), []);

  // One guide on screen: the line and the dock. The browser scrollbar steps aside (back with reduced motion).
  useEffect(() => {
    const root = document.documentElement;
    if (liteMode) root.classList.remove('pj-noscrollbar');
    else root.classList.add('pj-noscrollbar');
    return () => root.classList.remove('pj-noscrollbar');
  }, [liteMode]);

  useEffect(() => {
    // Sound stays off unless this visitor switched it on before.
    const remembered = soundV35.init();
    setSoundEnabled(remembered);
    soundEngine.setEnabled(remembered);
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
    scrollGate.lenis = lenis;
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
      scrollGate.lenis = null;
    };
  }, [liteMode]);

  // Phones: when you stop scrolling close to a full-screen area (the roles or the Game Boy),
  // the page eases the rest of the way so it fills the screen exactly. Never mid-gesture.
  useEffect(() => {
    if (liteMode) return undefined;
    const mq = window.matchMedia('(max-width: 1023px)');
    let timer = null;
    let touching = false;
    // Only help in the direction of travel: scrolling up out of a full-screen area never pulls you back in.
    let lastY = window.scrollY;
    let dir = 1;
    const settle = () => {
      if (!mq.matches || touching || performance.now() < scrollGate.bypassUntil) return;
      const vh = window.innerHeight;
      for (const el of document.querySelectorAll('[data-settle]')) {
        const top = el.getBoundingClientRect().top;
        const entering = dir > 0 && top > 2 && top < vh * 0.35;
        const leaving = dir < 0 && el.dataset.settle === 'both' && top < -2 && top > -vh * 0.3;
        if (entering || leaving) {
          glideTo(window.scrollY + top, 0.5);
          return;
        }
      }
    };
    const later = (ms) => {
      clearTimeout(timer);
      timer = setTimeout(settle, ms);
    };
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) > 1) dir = y > lastY ? 1 : -1;
      lastY = y;
      if (!touching) later(180);
    };
    const onTouchStart = () => {
      touching = true;
      clearTimeout(timer);
    };
    const onTouchEnd = () => {
      touching = false;
      later(260);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [liteMode]);

  // One continuous glide to any section: no overlay, no jump cut.
  // Long trips take a little longer.
  const navigateToSection = useCallback(
    (targetId) => {
      const targetEl = targetId === 'top' ? null : document.getElementById(targetId);
      if (targetId !== 'top' && !targetEl) return;
      // Scrolling down tucks the header away, so only leave room for it when heading up.
      const headerH = document.querySelector('header')?.offsetHeight || 64;
      const rawY = targetId === 'top' ? 0 : targetEl.getBoundingClientRect().top + window.scrollY;
      // Full-screen sections (data-settle) land flush, so they fill the screen exactly.
      const gap = targetEl?.hasAttribute('data-settle') ? 0 : rawY < window.scrollY ? headerH + 8 : 16;
      const targetY = Math.max(0, rawY - gap);
      const dist = Math.abs(targetY - window.scrollY);

      const duration = Math.min(1.6, 0.7 + dist / 9000);
      bypassScrollGate(duration * 1000 + 500);
      if (liteMode || !lenisRef.current) {
        window.scrollTo({ top: targetY, behavior: liteMode ? 'auto' : 'smooth' });
        return;
      }
      lenisRef.current.scrollTo(targetY, {
        duration,
        force: true,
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
    soundV35.set(next);
  };

  const handleArcadePlayingChange = useCallback(() => {}, []);

  // Which section you're in (drives the dock and trail), plus soft scroll ticks when sound is on.
  useEffect(() => {
    let raf = 0;
    let lastY = window.scrollY;
    let lastT = performance.now();
    let travelled = 0;
    let cur = 'top';
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      let id = 'top';
      let el = null;
      for (const c of V4_CHAPTERS) {
        const e = c.id === 'top' ? null : document.getElementById(c.id);
        if (c.id === 'top' || (e && e.getBoundingClientRect().top <= vh * 0.4)) {
          id = c.id;
          el = e;
        }
      }
      const y = window.scrollY;
      const now = performance.now();
      const speed = Math.abs(y - lastY) / Math.max(1, now - lastT);
      travelled += Math.abs(y - lastY);
      lastY = y;
      lastT = now;
      if (id !== cur) {
        cur = id;
        setCurrent(id);
        soundV35.enter(V4_CHAPTERS.findIndex((c) => c.id === id));
        travelled = 0;
      } else if (travelled > 140) {
        travelled = 0;
        const r = el ? el.getBoundingClientRect() : { top: -y, height: vh };
        soundV35.tick((vh * 0.4 - r.top) / Math.max(1, r.height), speed);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div
      onClick={handleAnchorDelegation}
      className={`${liteMode ? 'pj-lite ' : ''}min-h-screen bg-[#050506] text-white font-inter antialiased selection:bg-[#2F80ED] selection:text-white`}
    >
      <div
        aria-hidden="true"
        className="pj-chrome fixed top-0 inset-x-0 h-14 sm:h-16 pointer-events-none z-30 backdrop-blur-[10px]"
        style={{
          WebkitMaskImage:
            'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.55) 55%, rgba(0,0,0,0) 100%)',
          maskImage:
            'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.55) 55%, rgba(0,0,0,0) 100%)'
        }}
      />

      <HeroStageV4
        onNavigate={navigateToSection}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        liteMode={liteMode}
        onToggleLiteMode={() => setLiteMode((m) => !m)}
        liveTime={liveTime}
      />

      <FlowChapter build={lineTools}>
        <CalculatorsV35 onNavigate={navigateToSection} />
      </FlowChapter>

      <FlowChapter build={lineWork}>
        <ExhibitV35 first label="Sample work · demo data, not client results">
          <CurvedCreativeGalleryV34 liteMode={liteMode} onNavigateSection={navigateToSection} />
        </ExhibitV35>
        <ExhibitV35 last label="Sample apps · try them">
          <WorkShowcaseV34 />
        </ExhibitV35>
      </FlowChapter>

      <CareerTrailV4 liteMode={liteMode} />

      <FlowChapter build={lineRules}>
        <HouseRulesV35 />
      </FlowChapter>

      <FlowChapter build={linePrices(quest)} deps={[quest]}>
        <PricesV35 onNavigate={navigateToSection} picker />
      </FlowChapter>

      <FlowChapter build={lineClosing}>
        <ClosingV35
          liteMode={liteMode}
          onToggleLiteMode={() => setLiteMode((m) => !m)}
          liveTime={liveTime}
          onArcadePlayingChange={handleArcadePlayingChange}
        />
      </FlowChapter>

      <div className="h-24 bg-[#050506]" aria-hidden="true" />


      <ConsoleDockV35
        chapters={V4_CHAPTERS}
        current={current}
        onNavigate={navigateToSection}
        soundOn={soundEnabled}
        onToggleSound={handleToggleSound}
      />

      <GuideLayerV34 liteMode={liteMode} />
    </div>
  );
}
