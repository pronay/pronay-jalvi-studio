import React, { useEffect, useState } from 'react';
import { ChevronUp, ChevronDown, ArrowUp, List, X } from 'lucide-react';
import { soundEngine } from '../../v2/utils/soundEngine';

export const V31_CHAPTERS = [
  { id: 'top', num: '01', label: 'Intro', tag: 'Hero & 3D' },
  { id: 'manifesto', num: '02', label: 'Principles', tag: 'Case Proof' },
  { id: 'atelier-envelope', num: '03', label: 'Polaroids', tag: 'Shoots & Reels' },
  { id: 'showcase-brand', num: '04', label: 'AI Shoots', tag: 'Before / After' },
  { id: 'showcase-ops', num: '05', label: '4-App Ops', tag: 'Chaos → Calm' },
  { id: 'showcase-web', num: '06', label: 'Web Proof', tag: 'Storefronts' },
  { id: 'chessboard', num: '07', label: 'Track Record', tag: 'Experience' },
  { id: 'services', num: '08', label: 'Services', tag: 'Tiers & Piles' },
  { id: 'project', num: '09', label: 'Send Brief', tag: 'WhatsApp / Mail' }
];

export default function PageNavigatorV31({ onNavigateSection }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);

  useEffect(() => {
    let rafId = null;

    const updateProgressAndChapter = () => {
      rafId = null;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      setScrollPct(pct);

      const triggerY = window.scrollY + window.innerHeight * 0.36;
      let current = 0;

      for (let i = 0; i < V31_CHAPTERS.length; i++) {
        const el = document.getElementById(V31_CHAPTERS[i].id);
        if (!el) continue;
        const absTop = el.getBoundingClientRect().top + window.scrollY;
        if (absTop <= triggerY) {
          current = i;
        }
      }

      if (window.scrollY < 80) {
        current = 0;
      } else if (pct > 97) {
        current = V31_CHAPTERS.length - 1;
      }

      setActiveIdx(current);
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(updateProgressAndChapter);
    };

    updateProgressAndChapter();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  useEffect(() => {
    const onFocusIn = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        setInputFocused(true);
        setDrawerOpen(false);
      }
    };
    const onFocusOut = () => {
      setTimeout(() => {
        const tag = document.activeElement?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
          setInputFocused(false);
        }
      }, 120);
    };

    window.addEventListener('focusin', onFocusIn);
    window.addEventListener('focusout', onFocusOut);
    return () => {
      window.removeEventListener('focusin', onFocusIn);
      window.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  const currentChapter = V31_CHAPTERS[activeIdx] || V31_CHAPTERS[0];
  const isFirst = activeIdx === 0;
  const isLast = activeIdx === V31_CHAPTERS.length - 1;

  const jumpTo = (id) => {
    soundEngine.playClick();
    setDrawerOpen(false);
    onNavigateSection(id);
  };

  return (
    <>
      {/* Tap-away backdrop when Chapter Drawer is open */}
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-30 bg-black/30 backdrop-blur-[2px]"
          aria-hidden="true"
        />
      )}

      {/* Floating Bottom Chapter Navigator Dock */}
      <div
        className={`fixed bottom-4 sm:bottom-5 left-1/2 -translate-x-1/2 z-40 transition-all duration-300 ${
          inputFocused
            ? 'translate-y-24 opacity-0 pointer-events-none'
            : 'translate-y-0 opacity-100'
        }`}
      >
        {/* Expandable 9-Chapter Quick Jump Sheet */}
        {drawerOpen && (
          <div className="mb-2.5 w-[min(92vw,360px)] rounded-2xl bg-[#121216]/95 backdrop-blur-xl text-white border border-white/15 shadow-[0_24px_56px_rgba(0,0,0,0.65)] p-3.5">
            <div className="flex items-center justify-between px-1 pb-2.5 mb-2 border-b border-white/10">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/55">
                Jump to Chapter ({Math.round(scrollPct)}%)
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1 rounded-full text-white/55 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Close chapter menu"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-1 max-h-[52vh] overflow-y-auto">
              {V31_CHAPTERS.map((ch, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => jumpTo(ch.id)}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-emerald-400/15 text-emerald-300 border border-emerald-400/35'
                        : 'hover:bg-white/8 text-white/80 border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="font-mono text-[10px] text-white/45 w-5">{ch.num}</span>
                      <span className="font-inter text-xs font-medium">{ch.label}</span>
                    </span>
                    <span className="font-mono text-[10px] text-white/45">{ch.tag}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Compact Capsule Bar */}
        <nav
          aria-label="Section navigator"
          className="relative overflow-hidden flex items-center gap-1 p-1.5 rounded-full bg-[#121216]/92 backdrop-blur-xl text-white border border-white/18 shadow-[0_14px_38px_rgba(0,0,0,0.45)]"
        >
          {/* Previous Section (Up) */}
          <button
            type="button"
            disabled={isFirst}
            onClick={() => !isFirst && jumpTo(V31_CHAPTERS[activeIdx - 1].id)}
            className="w-8 h-8 rounded-full flex items-center justify-center bg-white/8 hover:bg-white/18 disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer shrink-0"
            aria-label="Previous section"
            title="Previous section"
          >
            <ChevronUp className="w-4 h-4" />
          </button>

          {/* Active Chapter Selector Pill */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setDrawerOpen((o) => !o);
            }}
            className="px-3 h-8 rounded-full flex items-center gap-2 hover:bg-white/10 transition-colors cursor-pointer min-w-[148px] sm:min-w-[170px] justify-center"
            aria-expanded={drawerOpen}
            aria-label="Open section list"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
            <span className="font-mono text-[10px] text-white/55">
              {currentChapter.num}/{String(V31_CHAPTERS.length).padStart(2, '0')}
            </span>
            <span className="font-inter text-xs font-medium truncate">
              {currentChapter.label}
            </span>
            <List className="w-3 h-3 text-white/55 shrink-0" />
          </button>

          {/* Next Section (Down) or Back to Top on final chapter */}
          {isLast ? (
            <button
              type="button"
              onClick={() => jumpTo('top')}
              className="h-8 px-2.5 rounded-full flex items-center gap-1 bg-white text-black hover:bg-emerald-300 font-mono text-[10px] font-bold transition-colors cursor-pointer shrink-0"
              aria-label="Return to top"
              title="Back to top"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>Top</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => jumpTo(V31_CHAPTERS[activeIdx + 1].id)}
              className="w-8 h-8 rounded-full flex items-center justify-center bg-white/8 hover:bg-white/18 transition-colors cursor-pointer shrink-0"
              aria-label="Next section"
              title={`Next: ${V31_CHAPTERS[activeIdx + 1].label}`}
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          )}

          {/* Hairline Read Progress Fill along capsule bottom */}
          <div className="pointer-events-none absolute inset-x-4 bottom-0 h-[2px] bg-white/10 overflow-hidden rounded-full">
            <div
              className="h-full bg-emerald-400 transition-[width] duration-150 ease-out"
              style={{ width: `${scrollPct}%` }}
            />
          </div>
        </nav>
      </div>
    </>
  );
}
