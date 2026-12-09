import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { soundEngine } from '../../v2/utils/soundEngine';

const manifestoSegments = [
  'Most teams treat brand aesthetics, software, and growth as separate silos.',
  'Yet every sluggish store, stalled campaign, and chaotic internal workflow breaks for the same reason:',
  'nobody connected what makes a buyer hesitate with what gets designed and shipped.',
  'So I diagnose the real constraint first, then stay hands-on across every layer',
  'to compound'
];

const principlesV33 = [
  {
    num: '01',
    title: 'Problem Before Pixels.',
    body: 'Good work starts by isolating the real operational or buyer bottleneck—never blindly rushing into templates.',
    proof: '60+ weekly customer discovery calls @ Bhoomi Farms',
    storyRole: 'Bhoomi Farms · Bengaluru (Nov 2021 – Dec 2022)',
    storyDetail:
      'Spoke directly with 60+ buyers weekly instead of guessing messaging behind a desk—synthesizing real buying objections into sharper product positioning and retention fixes.',
    accent: '#34D399',
    diagram: 'lens'
  },
  {
    num: '02',
    title: 'Founder Accountability.',
    body: 'Having co-founded a consumer brand from scratch, I judge every asset strictly by whether it converts or saves cash.',
    proof: 'Co-Founder @ MONKe · Owned Site UX & Amazon GTM',
    storyRole: 'MONKe · Mumbai (Jul 2019 – Dec 2020)',
    storyDetail:
      'Designed the customer purchase path around live Amazon Seller Central conversion telemetry—measuring every layout change by clarity, basket size, and actual unit economics.',
    accent: '#FF5D3A',
    diagram: 'curve'
  },
  {
    num: '03',
    title: 'End-to-End Execution.',
    body: 'From enterprise HUL campaigns and short-film sets to IT ticketing systems and React code, one builder owns the handoff.',
    proof: '10+ HUL Projects @ OLIVER · Film Sets & IT Ops',
    storyRole: 'OLIVER Agency (HUL) · Smart House · AM Infotronix',
    storyDetail:
      'Shipped 10+ HUL e-commerce, YouTube & social campaigns while bringing hands-on Bitrix/Freshdesk workflow design and 2 short-film set productions together.',
    accent: '#60A5FA',
    diagram: 'triad'
  },
  {
    num: '04',
    title: 'Craft Without Agency Bloat.',
    body: 'Structured so young labels, exhibition stalls, and lean teams access luxury visuals and systems early in their growth.',
    proof: 'Launch capsules from ₹16,999 + GST',
    storyRole: 'Boutique & Early-Founder Advisory',
    storyDetail:
      'After advising early founders across jewellery, sustainable apparel, FMCG, and agri-tech, I engineered a lean 48-hour AI campaign format without ₹1L+ production overhead.',
    accent: '#FBBF24',
    diagram: 'step'
  }
];

function PrincipleDiagram({ type, accent }) {
  if (type === 'lens') {
    return (
      <svg viewBox="0 0 120 44" className="w-28 h-10" fill="none">
        <circle cx="26" cy="22" r="14" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" strokeDasharray="3 3" />
        <line x1="40" y1="22" x2="72" y2="22" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        <polygon points="72,17 82,22 72,27" fill={accent} />
        <rect x="86" y="10" width="22" height="24" rx="5" fill={accent} fillOpacity="0.18" stroke={accent} strokeWidth="1.5" />
        <circle cx="97" cy="22" r="4" fill={accent} />
      </svg>
    );
  }
  if (type === 'curve') {
    return (
      <svg viewBox="0 0 120 44" className="w-28 h-10" fill="none">
        <path d="M8 34 C 30 34, 42 28, 58 20 C 74 12, 86 8, 110 8" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="58" cy="20" r="3.5" fill="#fff" />
        <circle cx="110" cy="8" r="4.5" fill={accent} />
        <line x1="8" y1="36" x2="112" y2="36" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
      </svg>
    );
  }
  if (type === 'triad') {
    return (
      <svg viewBox="0 0 120 44" className="w-28 h-10" fill="none">
        <line x1="22" y1="30" x2="58" y2="12" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
        <line x1="58" y1="12" x2="96" y2="30" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
        <line x1="22" y1="30" x2="96" y2="30" stroke={accent} strokeWidth="1.8" />
        <circle cx="22" cy="30" r="6" fill="#FF5D3A" />
        <circle cx="58" cy="12" r="6" fill={accent} />
        <circle cx="96" cy="30" r="6" fill="#34D399" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 44" className="w-28 h-10" fill="none">
      <rect x="10" y="26" width="22" height="10" rx="2" fill="rgba(255,255,255,0.16)" />
      <rect x="40" y="18" width="24" height="18" rx="2" fill="rgba(255,255,255,0.28)" />
      <rect x="72" y="8" width="36" height="28" rx="4" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="1.5" />
      <circle cx="90" cy="22" r="4" fill={accent} />
    </svg>
  );
}

export default function ManifestoV34({ liteMode }) {
  const [activePrincipleIdx, setActivePrincipleIdx] = useState(-1);
  const [litIdx, setLitIdx] = useState(0);
  const segmentRefs = useRef([]);
  const principlesGridRef = useRef(null);
  const cardRefs = useRef([]);
  const manualOverrideRef = useRef({ active: false, scrollY: 0 });
  // Phones: every card stays open and the one at the reading line lights up, so nothing grows or shrinks under a scrolling thumb
  const [singleCol, setSingleCol] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);
  useEffect(() => {
    const onResize = () => setSingleCol(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (liteMode) {
      setLitIdx(-1);
      return;
    }

    let rafId = null;
    const updateOnScroll = () => {
      rafId = null;
      const vh = window.innerHeight || 800;

      // 1. Scroll-Illuminated Manifesto Phrases
      const focalY = vh * 0.44;
      let bestSeg = 0;
      let bestSegDist = Infinity;
      segmentRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const centerY = rect.top + rect.height * 0.5;
        const dist = Math.abs(centerY - focalY);
        if (dist < bestSegDist) {
          bestSegDist = dist;
          bestSeg = idx;
        }
      });
      setLitIdx(bestSeg);

      // 2. Scroll-Driven Sequential Expand & Collapse for Operating Principles
      if (manualOverrideRef.current.active) {
        if (Math.abs(window.scrollY - manualOverrideRef.current.scrollY) < 95) {
          return;
        }
        manualOverrideRef.current.active = false;
      }

      const grid = principlesGridRef.current;
      if (!grid) return;
      const rect = grid.getBoundingClientRect();

      // Initially closed before scrolling into zone; closes cleanly once scrolled past
      if (rect.top > vh * 0.72 || rect.bottom < vh * 0.14) {
        setActivePrincipleIdx((prev) => (prev !== -1 ? -1 : prev));
        return;
      }

      const isSingleCol = window.innerWidth < 768;
      if (isSingleCol) {
        const cardFocal = vh * 0.48;
        let closestIdx = -1;
        let minDist = Infinity;
        cardRefs.current.forEach((cardEl, i) => {
          if (!cardEl) return;
          const cr = cardEl.getBoundingClientRect();
          const cCenter = cr.top + cr.height * 0.45;
          const d = Math.abs(cCenter - cardFocal);
          if (d < minDist) {
            minDist = d;
            closestIdx = i;
          }
        });
        if (closestIdx >= 0) {
          setActivePrincipleIdx((prev) => (prev !== closestIdx ? closestIdx : prev));
        }
      } else {
        // Desktop 2x2 grid: step smoothly 01 -> 02 -> 03 -> 04 across section scroll span
        const startTop = vh * 0.72;
        const travel = Math.max(240, rect.height + vh * 0.18);
        const progress = Math.min(1, Math.max(0, (startTop - rect.top) / travel));

        let nextIdx = -1;
        if (progress >= 0.06 && progress < 0.96) {
          const norm = (progress - 0.06) / 0.9;
          nextIdx = Math.min(3, Math.floor(norm * 4));
        }
        setActivePrincipleIdx((prev) => (prev !== nextIdx ? nextIdx : prev));
      }
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(updateOnScroll);
    };

    updateOnScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [liteMode]);

  const handleCardToggle = (idx) => {
    soundEngine.playClick();
    manualOverrideRef.current = { active: true, scrollY: window.scrollY };
    setActivePrincipleIdx((prev) => (prev === idx ? -1 : idx));
  };

  return (
    <section id="manifesto" className="bg-[#0B0B0D] text-white">
      <div className="max-w-5xl mx-auto px-5 sm:px-10 py-20 sm:py-28">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/60">
            HOW I WORK
          </span>
        </div>

        {/* Scroll-Illuminated Manifesto Statement */}
        <h2 className="font-inter text-2xl sm:text-4xl lg:text-[42px] font-normal tracking-[-0.025em] leading-[1.32] max-w-5xl mb-16 sm:mb-24 space-y-1">
          {manifestoSegments.map((text, idx) => {
            const isLit = liteMode || litIdx === -1 || Math.abs(idx - litIdx) <= 1;
            const isExact = liteMode || litIdx === -1 || idx === litIdx;
            return (
              <span
                key={idx}
                ref={(el) => {
                  segmentRefs.current[idx] = el;
                }}
                className={`inline transition-opacity duration-500 ${
                  isExact ? 'text-white opacity-100' : isLit ? 'text-white opacity-60' : 'text-white opacity-25'
                }`}
              >
                {text}{' '}
              </span>
            );
          })}
          <span
            ref={(el) => {
              segmentRefs.current[manifestoSegments.length] = el;
            }}
            className={`font-instrument italic text-[1.12em] font-normal inline transition-opacity duration-500 ${
              liteMode || litIdx === -1 || litIdx >= manifestoSegments.length - 1
                ? 'text-white opacity-100'
                : 'text-white opacity-35'
            }`}
          >
            <span className="relative inline-block px-3 py-0.5 mx-1">
              <span className="relative z-10">long-term</span>
              <svg
                viewBox="0 0 200 66"
                className="absolute -inset-x-2 -inset-y-1.5 w-[calc(100%+16px)] h-[calc(100%+12px)] pointer-events-none"
                fill="none"
              >
                <ellipse
                  cx="100"
                  cy="33"
                  rx="94"
                  ry="26"
                  stroke="rgba(255,255,255,0.65)"
                  strokeWidth="1.6"
                  strokeDasharray="6 6"
                  transform="rotate(-2 100 33)"
                  className={liteMode ? '' : 'v3-oval-path'}
                />
              </svg>
            </span>{' '}
            revenue.
          </span>
        </h2>

        {/* Scroll-Sequenced 2x2 Bento Operating Principles (Closed initially, expands per card on scroll, zero jump buttons) */}
        <div className="pt-12 border-t border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-8">
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/60">
              MY OPERATING PRINCIPLES
            </span>
            {activePrincipleIdx >= 0 && (
              <span className="font-mono text-[11px] text-emerald-400">
                0{activePrincipleIdx + 1} / 04
              </span>
            )}
          </div>

          <div
            ref={principlesGridRef}
            className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-start"
          >
            {principlesV33.map((item, idx) => {
              const isSelected = activePrincipleIdx === idx;
              const open = singleCol || isSelected;
              return (
                <div
                  key={item.num}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  role="button"
                  tabIndex={0}
                  aria-expanded={open}
                  onClick={() => handleCardToggle(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleCardToggle(idx);
                    }
                  }}
                  className={`text-left rounded-2xl p-6 sm:p-7 border transition-all duration-300 relative overflow-hidden cursor-pointer group ${
                    isSelected
                      ? 'bg-[#15161C] border-white/45 shadow-[0_18px_40px_rgba(0,0,0,0.55)]'
                      : 'bg-[#101013] border-white/10 hover:border-white/25 hover:bg-[#131418]'
                  }`}
                >
                  <div
                    className="absolute -top-12 -right-12 w-36 h-36 rounded-full blur-3xl opacity-20 pointer-events-none transition-opacity group-hover:opacity-35"
                    style={{ backgroundColor: item.accent }}
                  />

                  <div className="flex items-start justify-between gap-4 mb-5">
                    <span
                      className="font-mono text-xs font-bold px-2.5 py-1 rounded-full border"
                      style={{
                        borderColor: `${item.accent}55`,
                        color: item.accent,
                        backgroundColor: `${item.accent}15`
                      }}
                    >
                      {item.num}
                    </span>
                    <PrincipleDiagram type={item.diagram} accent={item.accent} />
                  </div>

                  <h3 className="font-inter text-lg sm:text-xl font-semibold text-white mb-2 flex items-center justify-between gap-2">
                    <span>{item.title}</span>
                    {!singleCol && (
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform duration-300 ${
                          isSelected ? 'rotate-180 text-white' : 'text-white/60'
                        }`}
                      />
                    )}
                  </h3>

                  <p className="text-xs sm:text-sm text-white/65 leading-relaxed font-light mb-5">
                    {item.body}
                  </p>

                  <div className="pt-3.5 border-t border-white/10 flex items-center gap-2 font-mono text-[11px] text-white/80">
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: item.accent }} />
                    <span>{item.proof}</span>
                  </div>

                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                      open ? `grid-rows-[1fr] mt-4 ${isSelected ? 'opacity-100' : 'opacity-40'}` : 'grid-rows-[0fr] opacity-0 mt-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="pt-4 border-t border-white/15 space-y-2.5 bg-black/30 px-3.5 py-3.5 rounded-xl">
                        <span
                          className="font-mono text-[11px] font-bold uppercase tracking-wider block"
                          style={{ color: item.accent }}
                        >
                          WHERE I LEARNED IT · {item.storyRole}
                        </span>
                        <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                          {item.storyDetail}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
