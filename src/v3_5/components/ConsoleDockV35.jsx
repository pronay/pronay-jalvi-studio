import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Volume2, VolumeX, ArrowRight } from 'lucide-react';
import { useGuide } from '../../v3_4/utils/guideV34';
import { soundV35 } from '../utils/soundV35';
import { useQuest } from '../utils/questV35';
import { serviceById } from '../data/offerV35';

// The one control surface for the whole page: where you are, previous/next, sound, and the brief.
// In the full-screen roles it shrinks to a small chip so it never disappears.
export default function ConsoleDockV35({ chapters, current, onNavigate, soundOn, onToggleSound }) {
  const guide = useGuide();
  const quest = serviceById(useQuest());
  const [open, setOpen] = useState(false);
  const [immersive, setImmersive] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    const read = () => setImmersive(root.hasAttribute('data-pj-immersive'));
    read();
    const mo = new MutationObserver(read);
    mo.observe(root, { attributes: true, attributeFilter: ['data-pj-immersive'] });
    return () => mo.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const idx = Math.max(0, chapters.findIndex((c) => c.id === current));
  const chapter = chapters[idx];
  const go = (i) => {
    const c = chapters[Math.min(chapters.length - 1, Math.max(0, i))];
    soundV35.tap();
    setOpen(false);
    onNavigate(c.id);
  };
  const coins = !guide.off && guide.coins > 0 ? guide.coins : 0;

  const list = open && (
    <div
      role="menu"
      data-lenis-prevent
      className={`absolute ${immersive ? 'top-full mt-2 right-0' : 'bottom-full mb-2 left-1/2 -translate-x-1/2'} w-[min(320px,calc(100vw-24px))] max-h-[60vh] overflow-auto rounded-2xl bg-[#16171B]/95 backdrop-blur-xl border border-white/[0.12] p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.6)]`}
    >
      {chapters.map((c, i) => (
        <button
          key={c.id}
          role="menuitem"
          type="button"
          onClick={() => go(i)}
          className={`w-full min-h-[44px] px-3 rounded-xl flex items-center gap-3 text-left transition-colors ${i === idx ? 'bg-white/10' : 'hover:bg-white/[0.06]'}`}
        >
          <span className="pj-pixel text-[11px] text-white/45 w-6">{c.num}</span>
          <span className="text-[15px] text-white/90 flex-1">{c.label}</span>
          <span className="pj-pixel text-[11px] text-white/45">{c.tag}</span>
        </button>
      ))}
    </div>
  );

  if (immersive) {
    return (
      <div ref={wrapRef} className="fixed z-50 right-3 top-[calc(max(0.75rem,env(safe-area-inset-top))+22px)]">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label="Open section list"
          className="h-9 px-3 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-white/85 pj-pixel text-[11px] flex items-center gap-2"
        >
          <span>{chapter.num}/{String(chapters.length).padStart(2, '0')}</span>
          <span className="w-3.5 h-[9px] flex flex-col justify-between">
            <span className="h-px bg-current" />
            <span className="h-px bg-current" />
            <span className="h-px bg-current" />
          </span>
        </button>
        {list}
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      className="fixed z-50 left-1/2 -translate-x-1/2 bottom-[max(0.75rem,env(safe-area-inset-bottom))]"
      data-testid="v35-dock"
    >
      {list}
      <div className="flex items-center gap-1 p-1 rounded-[20px] bg-[#16171B]/[0.92] backdrop-blur-xl border border-white/[0.12] shadow-[0_12px_40px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.06)]">
        <button type="button" onClick={() => go(idx - 1)} disabled={idx === 0} aria-label="Previous section"
          className="pj-key w-10 h-11 rounded-[14px] flex items-center justify-center text-white/75 disabled:opacity-30">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label="Open section list"
          className="h-11 min-w-[128px] sm:min-w-[170px] px-3 rounded-[12px] bg-[#0B0B0D] border border-white/[0.07] text-left flex items-center gap-2.5"
        >
          <span className="pj-pixel text-[11px] text-white/45">{chapter.num}</span>
          {quest && <span className="w-2 h-2 rounded-full shrink-0" style={{ background: quest.color }} title={`Your pick: ${quest.name}`} aria-label={`Your pick: ${quest.name}`} />}
          <span className="text-[13px] sm:text-sm text-white/90 truncate flex-1">{chapter.label}</span>
          {coins > 0 && (
            <span className="pj-pixel text-[11px] text-[#F5C542] flex items-center gap-1" aria-label={`${coins} of ${guide.total} demos tried`}>
              <span className="w-2 h-2 rounded-[2px] bg-[#F5C542]" />
              {coins}
            </span>
          )}
        </button>
        <button type="button" onClick={() => go(idx + 1)} disabled={idx === chapters.length - 1} aria-label="Next section"
          className="pj-key w-10 h-11 rounded-[14px] flex items-center justify-center text-white/75 disabled:opacity-30">
          <ChevronRight className="w-4 h-4" />
        </button>
        <button type="button" onClick={onToggleSound} aria-pressed={soundOn} aria-label={soundOn ? 'Sound on' : 'Sound off'}
          className="pj-key w-10 h-11 rounded-[14px] flex items-center justify-center text-white/75 relative">
          {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          <span className={`absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full ${soundOn ? 'bg-[#34D399] shadow-[0_0_6px_#34D399]' : 'bg-white/15'}`} />
        </button>
        <button type="button" onClick={() => go(chapters.findIndex((c) => c.id === 'project'))}
          className="pj-key h-11 px-4 rounded-[14px] bg-white text-[#0B0B0D] font-semibold text-[13px] sm:text-sm inline-flex items-center gap-1.5">
          <span className="sm:hidden">Brief</span>
          <span className="hidden sm:inline">Start a brief</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
