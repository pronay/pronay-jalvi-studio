import React, { useState } from 'react';
import { X, Film, ArrowLeftRight, ChevronDown, ArrowDownRight } from 'lucide-react';
import { envelopePolaroids } from '../../v3/data/v3Data';
import { soundEngine } from '../../v2/utils/soundEngine';

const enhancedPrinciples = [
  {
    num: '01',
    title: 'Problem Before Pixels.',
    body: 'Good work starts by diagnosing the real operational bottleneck—never blindly rushing into templates or aesthetics.',
    proof: '60+ weekly customer discovery calls @ Bhoomi Farms',
    storyRole: 'Bhoomi Farms · Bengaluru (Nov 2021 – Dec 2022)',
    storyDetail:
      'Instead of guessing messaging from behind a desk, I spoke directly with 60+ buyers weekly—synthesizing recurring friction points into clearer product positioning and service fixes.',
    jumpLabel: 'Test Live Ops Cockpit',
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
    jumpLabel: 'Open AI Shoot Polaroids',
    jumpTarget: 'atelier-envelope',
    accent: '#FBBF24',
    diagram: 'step'
  }
];

function PrincipleDiagram({ type, accent }) {
  if (type === 'lens') {
    return (
      <svg viewBox="0 0 120 44" className="w-28 h-10" fill="none">
        <circle cx="22" cy="22" r="14" stroke={accent} strokeWidth="1.5" strokeDasharray="3 3" />
        <circle cx="22" cy="22" r="6" fill={accent} fillOpacity="0.25" stroke={accent} strokeWidth="1.5" />
        <line x1="40" y1="22" x2="72" y2="22" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" strokeDasharray="3 3" />
        <rect x="76" y="12" width="36" height="20" rx="5" fill="rgba(255,255,255,0.06)" stroke={accent} strokeWidth="1.5" />
        <circle cx="85" cy="22" r="2.5" fill={accent} />
        <line x1="92" y1="22" x2="105" y2="22" stroke="rgba(255,255,255,0.6)" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'curve') {
    return (
      <svg viewBox="0 0 120 44" className="w-28 h-10" fill="none">
        <path d="M8 34 L34 28 L58 31 L84 16 L110 8" stroke={accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M8 34 L34 28 L58 31 L84 16 L110 8 L110 40 L8 40 Z" fill={accent} fillOpacity="0.12" />
        <circle cx="110" cy="8" r="3.5" fill={accent} />
      </svg>
    );
  }
  if (type === 'triad') {
    return (
      <svg viewBox="0 0 120 44" className="w-28 h-10" fill="none">
        <line x1="20" y1="30" x2="58" y2="12" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
        <line x1="58" y1="12" x2="96" y2="30" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
        <line x1="20" y1="30" x2="96" y2="30" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
        <circle cx="20" cy="30" r="6" fill="#FF5D3A" />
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

export default function EditorialScrapbookSectionV31({ liteMode, onNavigateSection }) {
  const [activePolaroid, setActivePolaroid] = useState(null);
  const [modalMode, setModalMode] = useState('video');
  const [activePrincipleIdx, setActivePrincipleIdx] = useState(-1);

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
      
      {/* Part 1: High-Contrast Manifesto & Visual Bento Principles */}
      <div className="max-w-6xl mx-auto px-5 sm:px-10 py-20 sm:py-28">
        <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/50 block mb-6">
          WHO I AM
        </span>

        {/* Mixed Grotesque Inter + Italic Instrument Serif with Dashed Oval SVG */}
        <h2 className="font-inter text-2xl sm:text-4xl lg:text-[44px] font-normal tracking-[-0.025em] leading-[1.22] text-white/95 max-w-5xl mb-16 sm:mb-24">
          I didn’t begin behind slides—I started inside businesses. From running startup storefronts, speaking to 60+ buyers weekly, and shipping HUL campaigns to leading AI visual shoots and product workflows.{' '}
          <span className="font-instrument italic text-white text-[1.1em] font-normal">
            Now I bridge messy operations and creative craft to build{' '}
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
            {enhancedPrinciples.map((item, idx) => {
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
                  {/* Subtle Top Spotlight Glow */}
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

                  {/* Real Proof Anchor Badge */}
                  <div className="pt-3.5 border-t border-white/10 flex items-center justify-between gap-2 font-mono text-[11px] text-white/80">
                    <span className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: item.accent }} />
                      <span>{item.proof}</span>
                    </span>
                    <span className="text-[10px] text-white/45 shrink-0">
                      {isSelected ? 'Open' : 'Tap'}
                    </span>
                  </div>

                  {/* Expanded Inline Case Proof Panel + Jump CTA */}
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

      {/* Part 2: Tactile Scrapbook Atelier Envelope ("On Camera & On Campaign") */}
      <div id="atelier-envelope" className="border-t border-white/15 py-20 sm:py-28 px-4 sm:px-8 overflow-hidden">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/50 block mb-2">
              TAP ANY POLAROID TO INSPECT LIVE SHOOTS &amp; 9:16 REELS
            </span>
          </div>

          <div className="relative pt-14 sm:pt-28">
            <div className="relative z-10 max-w-4xl mx-auto px-2 sm:px-8 flex items-end justify-start sm:justify-center gap-3 overflow-x-auto sm:overflow-visible pb-6 sm:pb-0 -mb-6 sm:-mb-12">
              
              <div className="hidden md:block w-48 p-4 rounded-sm bg-[#C7D3BA] text-[#141413] shadow-2xl -rotate-6 -translate-y-12 border border-black/15 shrink-0">
                <span className="font-mono text-[9px] font-bold uppercase tracking-wider block mb-1.5 opacity-75">
                  TRUSTED ACROSS SECTORS
                </span>
                <p className="font-instrument text-lg leading-snug">
                  HUL · Fine Jewellery, Silk, Clean Beauty, FMCG, Agri-Tech &amp; D2C
                </p>
              </div>

              {envelopePolaroids.map((pol, i) => (
                <button
                  key={pol.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playStamp();
                    setModalMode('video');
                    setActivePolaroid(pol);
                  }}
                  onMouseEnter={() => !liteMode && soundEngine.playClick()}
                  className={`group relative w-32 sm:w-36 bg-[#FAF8F4] p-1.5 pb-4 shadow-2xl border border-black/15 transition-all duration-300 cursor-pointer shrink-0 ${pol.rotate} hover:rotate-0 hover:-translate-y-8 hover:z-30`}
                  style={{ zIndex: 10 + i }}
                >
                  <div className="aspect-[3/4] w-full overflow-hidden bg-black/10">
                    <img
                      src={pol.image}
                      alt={pol.label}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="mt-1.5 text-left px-0.5">
                    <span className="font-instrument text-xs sm:text-sm text-[#141413] block leading-tight">
                      {pol.label}
                    </span>
                    <span className="font-mono text-[9px] text-[#57534E] uppercase">
                      ▶ {pol.turnaround}
                    </span>
                  </div>
                </button>
              ))}

              <div className="hidden lg:flex items-center justify-center w-9 h-44 bg-[#93ADDF] text-[#141413] shadow-xl rotate-12 -translate-y-10 font-mono text-[10px] font-bold tracking-widest uppercase [writing-mode:vertical-rl]">
                AI STUDIO · REELS
              </div>
            </div>

            <div className="relative z-20 rounded-xl bg-[#F4F2EE] text-[#2A2927] shadow-[0_30px_70px_rgba(0,0,0,0.75)] pt-16 sm:pt-24 pb-12 sm:pb-16 px-6 sm:px-12 text-center border border-white/60 overflow-hidden">
              <div
                className="absolute inset-x-0 top-0 h-20 pointer-events-none border-b border-black/10"
                style={{
                  background: 'linear-gradient(to bottom right, transparent 49.4%, rgba(0,0,0,0.06) 50%, #EFECE6 50.6%), linear-gradient(to bottom left, transparent 49.4%, rgba(0,0,0,0.06) 50%, #EFECE6 50.6%)',
                  backgroundSize: '50% 100%',
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'left, right'
                }}
              />
              <div className="hidden sm:block absolute top-4 left-12 w-5 h-16 rounded-full border-[3px] border-[#8E8E93] shadow-sm pointer-events-none" />
              <div className="hidden sm:flex absolute bottom-6 right-8 w-14 h-14 rounded-full bg-gradient-to-br from-[#E2B75B] via-[#C6922C] to-[#8F6515] shadow-lg items-center justify-center font-instrument italic text-lg text-[#3E2A06] border-2 border-[#F5D68A]/60 rotate-12 pointer-events-none">
                PJ
              </div>

              <div className="relative z-10">
                <p className="font-instrument italic text-2xl sm:text-4xl text-[#3E3D3A] mb-1">
                  On Campaign &amp; In Motion:
                </p>
                <h3 className="font-instrument text-3xl sm:text-5xl lg:text-6xl tracking-wide text-[#2A2927] uppercase font-normal">
                  AI VISUAL PORTFOLIO
                </h3>
                <p className="font-mono text-[11px] text-[#6B6760] mt-4">
                  Click any Polaroid tucked above to inspect before/after &amp; full 9:16 video
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Polaroid Quick-Inspect Cinema Modal */}
      {activePolaroid && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6">
          <div className="relative w-full max-w-3xl bg-[#111114] border border-white/15 rounded-3xl p-5 sm:p-8 text-white shadow-2xl">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActivePolaroid(null);
              }}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-wrap items-center gap-2 mb-5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setModalMode('video');
                }}
                className={`px-3.5 py-1.5 rounded-full font-mono text-xs flex items-center gap-1.5 cursor-pointer ${
                  modalMode === 'video' ? 'bg-white text-black font-bold' : 'bg-white/10 text-white/75'
                }`}
              >
                <Film className="w-3.5 h-3.5" />
                <span>Uncropped 9:16 Reel</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setModalMode('compare');
                }}
                className={`px-3.5 py-1.5 rounded-full font-mono text-xs flex items-center gap-1.5 cursor-pointer ${
                  modalMode === 'compare' ? 'bg-white text-black font-bold' : 'bg-white/10 text-white/75'
                }`}
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>Raw Sample → AI Output</span>
              </button>
            </div>

            {modalMode === 'video' ? (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-6 max-h-[62vh] mx-auto w-full max-w-[260px] rounded-2xl overflow-hidden bg-black border border-white/15 flex items-center justify-center">
                  <video
                    src={activePolaroid.videoUrl}
                    autoPlay
                    loop
                    controls
                    playsInline
                    className="w-full h-auto block"
                  />
                </div>
                <div className="md:col-span-6 space-y-3">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-400">
                    {activePolaroid.category} · {activePolaroid.turnaround}
                  </span>
                  <h4 className="font-instrument text-3xl sm:text-4xl text-white">
                    {activePolaroid.label}
                  </h4>
                  <p className="text-sm text-white/65 leading-relaxed">
                    Produced directly from raw client sample packshots into editorial stills &amp; smooth 9:16 vertical video ready for Meta, Reels, and Shopify lookbooks.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl overflow-hidden border border-white/15 bg-black">
                  <img
                    src={activePolaroid.beforeImage}
                    alt="Before raw sample"
                    className="w-full h-64 sm:h-80 object-cover"
                  />
                  <div className="p-3 font-mono text-xs text-white/65">BEFORE · Raw Client Sample</div>
                </div>
                <div className="rounded-2xl overflow-hidden border border-white/15 bg-black">
                  <img
                    src={activePolaroid.image}
                    alt="After AI editorial"
                    className="w-full h-64 sm:h-80 object-cover"
                  />
                  <div className="p-3 font-mono text-xs text-emerald-400">AFTER · Final Campaign Still</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </section>
  );
}
