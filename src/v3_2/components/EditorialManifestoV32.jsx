import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ArrowDownRight } from 'lucide-react';
import { soundEngine } from '../../v2/utils/soundEngine';

const manifestoSegments = [
  'I didn’t begin behind slides—I started inside businesses.',
  'From running startup storefronts, speaking to 60+ buyers weekly, and shipping HUL campaigns',
  'to coordinating film sets, IT ticketing ops, and AI visual shoots.',
  'Now I bridge messy operations and creative craft',
  'to build'
];

const principlesV32 = [
  {
    num: '01',
    title: 'Problem Before Pixels.',
    body: 'Good work starts by diagnosing the real operational bottleneck—never blindly rushing into templates or aesthetics.',
    proof: '60+ weekly customer discovery calls @ Bhoomi Farms',
    storyRole: 'Bhoomi Farms · Bengaluru (Nov 2021 – Dec 2022)',
    storyDetail:
      'Instead of guessing messaging from behind a desk, I spoke directly with 60+ buyers weekly—synthesizing recurring friction points into clearer product positioning and service fixes.',
    jumpLabel: 'Test 4-App Ops Cockpit',
    jumpTarget: 'showcase-ops',
    accent: '#34D399',
    diagram: 'lens'
  },
  {
    num: '02',
    title: 'Founder Accountability.',
    body: 'As a past co-founder (MONKe), I care whether creative assets and digital tools actually convert and save cash.',
    proof: 'Co-Founder @ MONKe · Led site UX & Amazon GTM',
    storyRole: 'MONKe · Mumbai (Jul 2019 – Dec 2020)',
    storyDetail:
      'Built and iterated the customer journey and storefront using live Amazon Seller Central market telemetry—measuring design strictly by conversion clarity and real sales velocity.',
    jumpLabel: 'See Side-by-Side Web Proof',
    jumpTarget: 'showcase-web',
    accent: '#FF5D3A',
    diagram: 'curve'
  },
  {
    num: '03',
    title: 'Cross-Disciplinary Execution.',
    body: 'From film shoots and HUL campaigns to IT workflows and AI apps, one builder bridges strategy and shipping.',
    proof: '10+ HUL Projects @ OLIVER · IT Ops @ AM Infotronix',
    storyRole: 'OLIVER Agency (HUL) · Smart House · AM Infotronix',
    storyDetail:
      'Delivered 10+ HUL e-commerce, YouTube & social campaigns while carrying real background from Bitrix/Freshdesk IT coordination and coordinating 2 short-film sets end to end.',
    jumpLabel: 'Inspect Interactive Chessboard',
    jumpTarget: 'chessboard',
    accent: '#60A5FA',
    diagram: 'triad'
  },
  {
    num: '04',
    title: 'Built to Scale Early.',
    body: 'Designed so rising boutiques, exhibition labels, and lean startups get enterprise craft without agency bloat.',
    proof: 'Boutique Capsules starting ₹18,500 ($240)',
    storyRole: 'Independent Brand Consultant · Boutique Capsules',
    storyDetail:
      'After advising early founders across jewellery, sustainable fashion, FMCG, and agri-tech, I packaged magazine-grade AI shoots & 9:16 reels so young labels can launch without ₹1L+ shoot budgets.',
    jumpLabel: 'Enter 3D Shoot Gallery',
    jumpTarget: 'atelier-envelope',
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

export default function EditorialManifestoV32({ liteMode, onNavigateSection }) {
  const [activePrincipleIdx, setActivePrincipleIdx] = useState(-1);
  const [litIdx, setLitIdx] = useState(0);
  const segmentRefs = useRef([]);

  // gethoy.app /why-inspired Scroll-Linked Phrase Illumination
  useEffect(() => {
    if (liteMode) {
      setLitIdx(-1);
      return;
    }

    let rafId = null;
    const updateActivePhrase = () => {
      rafId = null;
      const focalY = window.innerHeight * 0.44;
      let bestIdx = 0;
      let bestDist = Infinity;

      segmentRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const centerY = rect.top + rect.height * 0.5;
        const dist = Math.abs(centerY - focalY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });

      setLitIdx(bestIdx);
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(updateActivePhrase);
    };

    updateActivePhrase();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [liteMode]);

  const scrollToTarget = (e, targetId) => {
    e.stopPropagation();
    soundEngine.playCoin();
    if (onNavigateSection) {
      onNavigateSection(targetId);
      return;
    }
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <section id="manifesto" className="bg-[#0B0B0D] text-white border-t border-white/15">
      <div className="max-w-5xl mx-auto px-5 sm:px-10 py-20 sm:py-28">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/50">
            WHO I AM · SCROLL TO READ
          </span>
          <span className="font-mono text-[10px] text-white/40">
            {liteMode ? 'All lines illuminated' : 'Active line brightens as you read'}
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
            digital growth.
          </span>
        </h2>

        {/* Visually Redesigned Interactive 2x2 Bento Operating Principles */}
        <div className="pt-12 border-t border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-8">
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/50">
              MY OPERATING PRINCIPLES · TAP TO INSPECT PROOF
            </span>
            <span className="font-mono text-[11px] text-emerald-400">
              {activePrincipleIdx >= 0 ? `0${activePrincipleIdx + 1} / 04 Active` : 'Tap a card'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-start">
            {principlesV32.map((item, idx) => {
              const isSelected = activePrincipleIdx === idx;
              return (
                <div
                  key={item.num}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    soundEngine.playClick();
                    setActivePrincipleIdx(isSelected ? -1 : idx);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      soundEngine.playClick();
                      setActivePrincipleIdx(isSelected ? -1 : idx);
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
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-300 ${
                        isSelected ? 'rotate-180 text-white' : 'text-white/45'
                      }`}
                    />
                  </h3>

                  <p className="text-xs sm:text-sm text-white/65 leading-relaxed font-light mb-5">
                    {item.body}
                  </p>

                  <div className="pt-3.5 border-t border-white/10 flex items-center justify-between gap-2 font-mono text-[11px] text-white/80">
                    <span className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: item.accent }} />
                      <span>{item.proof}</span>
                    </span>
                    <span className="text-[10px] text-white/45 shrink-0">
                      {isSelected ? 'Open' : 'Tap'}
                    </span>
                  </div>

                  {isSelected && (
                    <div className="mt-4 pt-4 border-t border-white/15 space-y-3 bg-black/30 -mx-2 px-3.5 py-3.5 rounded-xl">
                      <span
                        className="font-mono text-[10px] font-bold uppercase tracking-wider block"
                        style={{ color: item.accent }}
                      >
                        CASE PROOF · {item.storyRole}
                      </span>
                      <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                        {item.storyDetail}
                      </p>
                      <button
                        type="button"
                        onClick={(e) => scrollToTarget(e, item.jumpTarget)}
                        className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-black hover:bg-emerald-300 font-mono text-[11px] font-bold cursor-pointer transition-colors"
                      >
                        <span>{item.jumpLabel}</span>
                        <ArrowDownRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
