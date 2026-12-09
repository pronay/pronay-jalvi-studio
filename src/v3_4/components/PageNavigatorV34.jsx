import React, { useEffect, useState } from 'react';
import { justClamped } from '../utils/scrollGateV34';
import { ChevronUp, ChevronDown, ArrowUp, List, X } from 'lucide-react';
import { soundEngine } from '../../v2/utils/soundEngine';
import { useGuide } from '../utils/guideV34';
import { PixelCoin } from './GuideLayerV34';

// Mobile-only chapter pill (desktop uses the header nav). It tucks away while
// the visitor scrolls down so it never sits on top of content, and returns on
// scroll up or near the end of the page.
export default function PageNavigatorV34({ onNavigateSection, chapters }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [tucked, setTucked] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const guide = useGuide();

  useEffect(() => {
    let rafId = null;

    let lastY = window.scrollY;
    const updateProgressAndChapter = () => {
      rafId = null;
      const y = window.scrollY;
      const delta = y - lastY;
      if (justClamped()) {
        lastY = y;
      } else if (Math.abs(delta) > 6) {
        setTucked(delta > 0 && y > 120);
        lastY = y;
      }
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      setScrollPct(pct);

      const triggerY = window.scrollY + window.innerHeight * 0.36;
      let current = 0;

      for (let i = 0; i < chapters.length; i++) {
        const el = document.getElementById(chapters[i].id);
        if (!el) continue;
        const absTop = el.getBoundingClientRect().top + window.scrollY;
        if (absTop <= triggerY) {
          current = i;
        }
      }

      if (window.scrollY < 80) {
        current = 0;
      } else if (pct > 97) {
        current = chapters.length - 1;
      }
      if (pct > 97) setTucked(false);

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
  }, [chapters]);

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

  const currentChapter = chapters[activeIdx] || chapters[0];
  const isFirst = activeIdx === 0;
  const isLast = activeIdx === chapters.length - 1;

  const jumpTo = (id) => {
    soundEngine.playClick();
    setDrawerOpen(false);
    onNavigateSection(id);
  };

  return (
    <>
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-30 bg-black/30 backdrop-blur-[2px]"
          aria-hidden="true"
        />
      )}

      <div
        className={`pj-chrome md:hidden fixed left-1/2 -translate-x-1/2 z-40 transition-all duration-300 ${
          inputFocused || (tucked && !drawerOpen)
            ? 'translate-y-24 opacity-0 pointer-events-none'
            : 'translate-y-0 opacity-100'
        }`}
        style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
      >
        {drawerOpen && (
          <div className="mb-2.5 w-[min(92vw,360px)] rounded-2xl bg-[#111114]/95 backdrop-blur-xl text-white border border-white/20 shadow-[0_24px_56px_rgba(0,0,0,0.65)] p-3.5">
            <div className="flex items-center justify-between px-1 pb-2.5 mb-2 border-b border-white/10">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/65">
                Jump to section ({Math.round(scrollPct)}%)
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="w-11 h-11 -m-2 flex items-center justify-center rounded-full text-white/65 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Close section menu"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div data-lenis-prevent className="grid grid-cols-1 gap-1 max-h-[52vh] overflow-y-auto overscroll-contain">
              {chapters.map((ch, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => jumpTo(ch.id)}
                    className={`w-full min-h-[44px] flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-emerald-400/15 text-emerald-300 border border-emerald-400/35'
                        : 'hover:bg-white/10 text-white/80 border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="font-mono text-[11px] text-white/60 w-5">{ch.num}</span>
                      <span className="font-inter text-xs font-medium">{ch.label}</span>
                    </span>
                    <span className="font-mono text-[11px] text-white/60">{ch.tag}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <nav
          aria-label="Section navigator"
          className="relative overflow-hidden flex items-center gap-1 p-1.5 rounded-full bg-[#111114]/95 backdrop-blur-xl text-white border border-white/20 shadow-[0_14px_38px_rgba(0,0,0,0.45)]"
        >
          <button
            type="button"
            disabled={isFirst}
            onClick={() => !isFirst && jumpTo(chapters[activeIdx - 1].id)}
            className="w-11 h-11 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer shrink-0"
            aria-label="Previous section"
            title="Previous section"
          >
            <ChevronUp className="w-4 h-4" />
          </button>

          {guide.coins > 0 && !guide.off && (
            <span
              className="flex items-center gap-1 pl-1.5 font-mono text-[11px] text-white/85 shrink-0"
              aria-label={`Demos tried: ${guide.coins} of ${guide.total}`}
            >
              <PixelCoin size={2} />
              {guide.coins}/{guide.total}
            </span>
          )}

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setDrawerOpen((o) => !o);
            }}
            className="px-3 h-11 rounded-full flex items-center gap-2 hover:bg-white/10 transition-colors cursor-pointer min-w-[136px] justify-center"
            aria-expanded={drawerOpen}
            aria-label="Open section list"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
            <span className="font-mono text-[11px] text-white/65">
              {currentChapter.num}/{String(chapters.length).padStart(2, '0')}
            </span>
            <span className="font-inter text-xs font-medium text-white truncate">
              {currentChapter.label}
            </span>
            <List className="w-3 h-3 text-white/60 shrink-0" />
          </button>

          {isLast ? (
            <button
              type="button"
              onClick={() => jumpTo('top')}
              className="h-11 px-3.5 rounded-full flex items-center gap-1 bg-white text-black hover:bg-emerald-300 font-mono text-xs font-bold transition-colors cursor-pointer shrink-0"
              aria-label="Return to top"
              title="Back to top"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>Top</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => jumpTo(chapters[activeIdx + 1].id)}
              className="w-11 h-11 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 transition-colors cursor-pointer shrink-0"
              aria-label="Next section"
              title={`Next: ${chapters[activeIdx + 1].label}`}
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          )}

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
