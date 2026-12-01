import React, { useState, useRef } from 'react';
import {
  MoveHorizontal,
  ArrowRight,
  Zap,
  Film,
  MessageSquareWarning,
  FileSpreadsheet,
  ClockAlert,
  Sparkles,
  ShoppingBag,
  MessageCircle,
  Loader2,
  CheckCircle2,
  ArrowRightCircle
} from 'lucide-react';
import { beforeAfterCases } from '../../data/portfolioData';
import { soundEngine } from '../../v2/utils/soundEngine';

const initialBoardItems = [
  { id: 'b1', label: 'Bridal Lehenga Shoot · Surat', meta: '48h Capsule', stage: 0, accent: '#FF5D3A' },
  { id: 'b2', label: '24 Exhibition Stall Leads', meta: 'WhatsApp Follow-up', stage: 1, accent: '#3B82F6' },
  { id: 'b3', label: 'Jewellery Reel Campaign', meta: 'Delivered to Client', stage: 2, accent: '#10B981' }
];

const stageNames = ['Incoming Brief', 'In Production', 'Delivered ✓'];

export default function FeaturedGalleryV31({ activeTrack, onSelectTrack }) {
  // Showcase 01: AI Shoots & Before/After
  const [caseIdx, setCaseIdx] = useState(0);
  const [sliderPos, setSliderPos] = useState(50);
  const sliderRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  // Showcase 02: Visual Ops Chaos <-> Organized Cockpit
  const [opsView, setOpsView] = useState('system'); // 'chaos' | 'system'
  const [boardItems, setBoardItems] = useState(initialBoardItems);

  // Showcase 03: Live Interactive Bag Test on Side-by-Side Right Frame
  const [bagCount, setBagCount] = useState(1);

  const workRefs = {
    brand: useRef(null),
    product: useRef(null),
    web: useRef(null)
  };

  const activeCase = beforeAfterCases[caseIdx] || beforeAfterCases[0];

  const moveSlider = (clientX) => {
    if (!sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setSliderPos(Math.round((x / rect.width) * 100));
  };

  const advanceCard = (id) => {
    soundEngine.playStamp();
    setBoardItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, stage: (item.stage + 1) % 3 } : item
      )
    );
  };

  return (
    <section id="work" className="bg-white text-[#111111] py-24 sm:py-32">
      <div className="max-w-6xl mx-auto px-5 sm:px-10">
        
        {/* Clean Minimal Gallery Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 mb-16 border-b border-black/10">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-black/45 block mb-3">
              SELECTED WORK &amp; CAPABILITIES
            </span>
            <h2 className="font-inter text-4xl sm:text-5xl font-semibold tracking-[-0.03em] leading-tight">
              Three disciplines.{' '}
              <span className="font-instrument italic font-normal text-black/80">
                One clear result.
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-2 shrink-0">
            {[
              { id: 'brand', label: 'AI Shoots' },
              { id: 'product', label: 'Product & Ops' },
              { id: 'web', label: 'Web & Stores' }
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSelectTrack(pill.id);
                  workRefs[pill.id]?.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
                className={`px-4 py-1.5 rounded-full font-mono text-xs whitespace-nowrap transition-colors cursor-pointer ${
                  activeTrack === pill.id
                    ? 'bg-black text-white font-semibold'
                    : 'bg-[#F5F5F5] text-black/65 hover:bg-black/10 hover:text-black'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-24 sm:space-y-32">
          
          {/* ==========================================================
              SHOWCASE 01: AI EDITORIAL SHOOTS & 9:16 VIDEO PRODUCTION
             ========================================================== */}
          <div id="showcase-brand" ref={workRefs.brand} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-8 bg-[#F5F5F5] rounded-[28px] p-5 sm:p-8">
              <div className="flex flex-wrap gap-2 mb-5">
                {beforeAfterCases.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setCaseIdx(idx);
                    }}
                    className={`px-3 py-1 rounded-full font-mono text-[11px] transition-all cursor-pointer ${
                      caseIdx === idx
                        ? 'bg-black text-white'
                        : 'bg-white text-black/60 hover:text-black'
                    }`}
                  >
                    {c.category.split('&')[0].trim()}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                <div className="md:col-span-8">
                  <div
                    ref={sliderRef}
                    onMouseDown={(e) => {
                      setDragging(true);
                      moveSlider(e.clientX);
                    }}
                    onMouseUp={() => setDragging(false)}
                    onMouseLeave={() => setDragging(false)}
                    onMouseMove={(e) => dragging && moveSlider(e.clientX)}
                    onTouchStart={(e) => moveSlider(e.touches[0].clientX)}
                    onTouchMove={(e) => moveSlider(e.touches[0].clientX)}
                    className="relative aspect-[4/5] sm:aspect-[5/4] w-full rounded-2xl overflow-hidden select-none touch-none cursor-ew-resize bg-black shadow-md"
                  >
                    <img
                      src={activeCase.afterImage}
                      alt={activeCase.afterLabel}
                      className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                      draggable="false"
                    />
                    <div
                      className="absolute inset-0 overflow-hidden pointer-events-none"
                      style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                    >
                      <img
                        src={activeCase.beforeImage}
                        alt={activeCase.beforeLabel}
                        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                        draggable="false"
                      />
                    </div>
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-black font-mono text-[10px] font-semibold">
                      Raw Sample
                    </span>
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/90 text-white font-mono text-[10px] font-semibold">
                      AI Editorial
                    </span>
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-white pointer-events-none"
                      style={{ left: `${sliderPos}%` }}
                    >
                      <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white text-black shadow-lg flex items-center justify-center">
                        <MoveHorizontal className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-4 flex flex-col items-center">
                  <div className="w-full max-w-[190px] rounded-2xl overflow-hidden bg-black shadow-md">
                    <video
                      key={activeCase.videoUrl}
                      src={activeCase.videoUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-auto block"
                    />
                  </div>
                  <span className="font-mono text-[10px] text-black/45 mt-2 flex items-center gap-1">
                    <Film className="w-3 h-3" /> Full Uncropped Motion Reel
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-4">
              <span className="font-mono text-xs text-black/45 block">
                01 · AI Campaign Production
              </span>
              <h3 className="font-inter text-2xl sm:text-3xl font-semibold tracking-tight">
                {activeCase.title}
              </h3>
              <p className="text-sm text-black/65 leading-relaxed">
                {activeCase.description}
              </p>
              <div className="pt-2 flex items-center gap-4 font-mono text-xs text-black/80">
                <span>⏱ {activeCase.turnaround}</span>
                <span>·</span>
                <span className="text-emerald-700 font-semibold">{activeCase.savings}</span>
              </div>
              <a
                href="#project"
                onClick={() => soundEngine.playClick()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111111] text-white hover:bg-black/80 font-mono text-xs transition-colors"
              >
                <span>Request a shoot capsule</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* ==========================================================
              SHOWCASE 02: VISUAL OPS COCKPIT (CHAOS -> ORDER KANBAN APP)
             ========================================================== */}
          <div id="showcase-ops" ref={workRefs.product} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-4 order-2 lg:order-1 space-y-4">
              <span className="font-mono text-xs text-black/45 block">
                02 · Custom Operations Software
              </span>
              <h3 className="font-inter text-2xl sm:text-3xl font-semibold tracking-tight">
                Replace WhatsApp &amp; Excel chaos with one calm workspace.
              </h3>
              <p className="text-sm text-black/65 leading-relaxed">
                Toggle between Monday-morning mess and a real lightweight tracking app tailored to how your team works—or tap any card inside the board to advance its status live.
              </p>
              <div className="pt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setOpsView('chaos');
                  }}
                  className={`px-4 py-2 rounded-full font-mono text-xs transition-all cursor-pointer ${
                    opsView === 'chaos'
                      ? 'bg-[#FF5D3A] text-white font-semibold'
                      : 'bg-[#F5F5F5] text-black/70 hover:bg-black/10'
                  }`}
                >
                  Before: Messy Chats
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playCoin();
                    setOpsView('system');
                  }}
                  className={`px-4 py-2 rounded-full font-mono text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                    opsView === 'system'
                      ? 'bg-black text-white font-semibold'
                      : 'bg-[#F5F5F5] text-black/70 hover:bg-black/10'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span>After: Custom Ops App</span>
                </button>
              </div>
            </div>

            {/* Live Simulated macOS Ops Cockpit Frame */}
            <div className="lg:col-span-8 order-1 lg:order-2 rounded-[28px] overflow-hidden bg-[#101114] text-white border border-black/15 shadow-2xl">
              {/* macOS Window Header */}
              <div className="flex items-center justify-between px-5 py-3.5 bg-[#18191E] border-b border-white/10">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#FF5F57]"></span>
                  <span className="w-3 h-3 rounded-full bg-[#FEBC2E]"></span>
                  <span className="w-3 h-3 rounded-full bg-[#28C840]"></span>
                </div>
                <span className="font-mono text-[11px] text-white/60">
                  {opsView === 'chaos' ? '⚠ Unorganized WhatsApp & Sheets' : 'Studio Ops OS · Live Pipeline'}
                </span>
                <span className={`font-mono text-[10px] px-2.5 py-0.5 rounded-full ${
                  opsView === 'chaos' ? 'bg-red-500/20 text-red-300' : 'bg-emerald-500/20 text-emerald-300'
                }`}>
                  {opsView === 'chaos' ? '14 Unread' : '0 Lost Leads'}
                </span>
              </div>

              <div className="p-5 sm:p-7 min-h-[300px] flex flex-col justify-between">
                {opsView === 'chaos' ? (
                  /* Scattered Visual Chaos Collage */
                  <div className="relative py-4 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                    <div className="p-4 rounded-xl bg-amber-300 text-black -rotate-2 shadow-lg space-y-1.5">
                      <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold">
                        <MessageSquareWarning className="w-3.5 h-3.5 text-red-600" />
                        <span>WHATSAPP VOICE NOTE · 11:42 PM</span>
                      </div>
                      <p className="text-xs font-medium">“Did someone follow up with those 24 stall enquiries from Sunday’s exhibition??”</p>
                    </div>

                    <div className="p-4 rounded-xl bg-white/10 border border-red-400/40 rotate-2 shadow-lg space-y-2">
                      <div className="flex items-center justify-between font-mono text-[10px] text-red-300">
                        <span className="flex items-center gap-1"><FileSpreadsheet className="w-3.5 h-3.5" /> orders_FINAL_v4.xlsx</span>
                        <span>#REF!</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1 font-mono text-[10px] text-white/60">
                        <span className="bg-white/5 p-1 rounded">Sku_04</span>
                        <span className="bg-red-500/20 p-1 rounded text-red-300">Missing?</span>
                        <span className="bg-white/5 p-1 rounded">Delayed</span>
                      </div>
                    </div>

                    <div className="sm:col-span-2 p-3.5 rounded-xl bg-red-500/15 border border-red-400/30 flex items-center justify-between">
                      <span className="flex items-center gap-2 font-mono text-xs text-red-200">
                        <ClockAlert className="w-4 h-4 text-red-400" />
                        <span>No single owner sees what is pending, in-progress, or shipped.</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playCoin();
                          setOpsView('system');
                        }}
                        className="px-3 py-1.5 rounded-full bg-white text-black font-mono text-[11px] font-bold shrink-0 cursor-pointer"
                      >
                        Organize →
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Clean 3-Column Live Kanban Board */
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {stageNames.map((colName, stageIdx) => {
                        const colItems = boardItems.filter((item) => item.stage === stageIdx);
                        return (
                          <div key={colName} className="space-y-2.5 min-h-[130px] p-3 rounded-xl bg-white/[0.04] border border-white/[0.06]">
                            <div className="flex items-center justify-between pb-2 border-b border-white/10 font-mono text-[10px] text-white/65 uppercase tracking-wider">
                              <span>{colName}</span>
                              <span className="px-1.5 py-0.5 rounded bg-white/10 text-white">{colItems.length}</span>
                            </div>
                            {colItems.map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => advanceCard(item.id)}
                                className="w-full text-left p-3 rounded-xl bg-[#1A1C23] hover:bg-[#232630] border border-white/10 transition-all cursor-pointer group"
                              >
                                <div className="flex items-center justify-between gap-2 mb-1.5">
                                  <span
                                    className="w-2 h-2 rounded-full shrink-0"
                                    style={{ backgroundColor: item.accent }}
                                  />
                                  <span className="font-mono text-[9px] text-white/45 group-hover:text-emerald-300">
                                    Tap to move →
                                  </span>
                                </div>
                                <p className="text-xs font-medium text-white leading-snug mb-1">
                                  {item.label}
                                </p>
                                <span className="font-mono text-[10px] text-white/55">
                                  {item.meta}
                                </span>
                              </button>
                            ))}
                            {colItems.length === 0 && (
                              <p className="py-5 text-center font-mono text-[10px] text-white/30">
                                Stage clear
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 font-mono text-[11px] text-white/60">
                      <span className="flex items-center gap-1.5 text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Tap any card to move it across stages live
                      </span>
                      <span>Zero spreadsheets · Built around your workflow</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ==========================================================
              SHOWCASE 03: SIDE-BY-SIDE VISUAL WEBSITE COMPARISON
             ========================================================== */}
          <div id="showcase-web" ref={workRefs.web} className="space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="font-mono text-xs text-black/45 block mb-2">
                  03 · Conversion Web &amp; Storefronts
                </span>
                <h3 className="font-inter text-2xl sm:text-4xl font-semibold tracking-tight">
                  Why generic websites lose buyers—side by side.
                </h3>
              </div>
              <a
                href="#project"
                onClick={() => soundEngine.playClick()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111111] text-white hover:bg-black/80 font-mono text-xs w-fit transition-colors"
              >
                <span>Upgrade your website</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* True Side-by-Side Dual Visual Mockups */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              
              {/* LEFT SIDE: DULL GENERIC TEMPLATE BROWSER MOCKUP */}
              <div className="rounded-[26px] bg-[#F5F5F5] border border-black/10 p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs font-semibold text-black/60">
                      Typical Generic Site
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 font-mono text-[10px] font-bold">
                      4.2s Slow Load · High Bounce
                    </span>
                  </div>

                  {/* Mock Browser Frame: Generic Bore */}
                  <div className="rounded-2xl bg-white border border-black/10 overflow-hidden shadow-sm">
                    <div className="px-3 py-2 bg-[#ECECEC] border-b border-black/10 flex items-center justify-between font-mono text-[10px] text-black/45">
                      <span>generic-template.com</span>
                      <Loader2 className="w-3 h-3 animate-spin text-black/40" />
                    </div>
                    <div className="p-5 space-y-3 text-center">
                      <div className="h-28 rounded-xl bg-[#E4E4E7] flex flex-col items-center justify-center text-black/40 font-mono text-[11px] gap-1">
                        <span>[Static Banner Still Loading...]</span>
                      </div>
                      <div className="space-y-1.5 text-left pt-1">
                        <div className="h-3 w-2/3 bg-[#E4E4E7] rounded"></div>
                        <p className="text-xs text-black/45">
                          “Welcome to our company. Read 5 paragraphs to figure out what we offer or pricing.”
                        </p>
                      </div>
                      <div className="pt-2 flex justify-start">
                        <span className="px-3 py-1.5 rounded bg-[#E4E4E7] text-black/45 font-mono text-[10px]">
                          Submit Generic Form
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-black/10 font-mono text-[11px] text-black/55 flex justify-between">
                  <span>✗ Visitors scroll 5s &amp; leave</span>
                  <span>✗ Unclear pricing</span>
                </div>
              </div>

              {/* RIGHT SIDE: PRONAY INTERACTIVE LUXURY STORE / SITE MOCKUP */}
              <div className="rounded-[26px] bg-[#111114] text-white border border-black p-5 sm:p-6 flex flex-col justify-between shadow-xl">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs font-semibold text-white">
                      Interactive Build by Pronay
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold flex items-center gap-1">
                      <Zap className="w-3 h-3" /> 0.7s Fast · Built to Convert
                    </span>
                  </div>

                  {/* Mock Browser Frame: Live Playable Interactive Preview */}
                  <div className="rounded-2xl bg-[#1A1C23] border border-white/15 overflow-hidden">
                    <div className="px-3 py-2 bg-[#22252E] border-b border-white/10 flex items-center justify-between font-mono text-[10px] text-white/75">
                      <span>yourlabel.vercel.app</span>
                      <span className="flex items-center gap-1 text-emerald-300">
                        <ShoppingBag className="w-3 h-3" /> Bag ({bagCount})
                      </span>
                    </div>

                    <div className="p-4 grid grid-cols-12 gap-3 items-center">
                      <div className="col-span-5">
                        <img
                          src="/images/cat_lipstick_after.jpg"
                          alt="Interactive storefront item"
                          className="w-full h-36 object-cover rounded-xl border border-white/15"
                        />
                      </div>
                      <div className="col-span-7 space-y-2.5">
                        <span className="font-mono text-[10px] text-emerald-300 uppercase block">
                          Instant Interactive PDP
                        </span>
                        <h4 className="font-instrument text-2xl text-white leading-tight">
                          Velvet Rouge Edition
                        </h4>
                        <p className="font-mono text-xs text-white/70">
                          ₹1,450 · Ready to ship in 24h
                        </p>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playCoin();
                              setBagCount((c) => c + 1);
                            }}
                            className="px-3 py-1.5 rounded-full bg-emerald-400 hover:bg-emerald-300 text-black font-mono text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <ArrowRightCircle className="w-3.5 h-3.5" />
                            <span>Tap Quick Add ({bagCount})</span>
                          </button>
                          <a
                            href="#project"
                            onClick={() => soundEngine.playClick()}
                            className="px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-mono text-[10px] flex items-center gap-1"
                          >
                            <MessageCircle className="w-3 h-3" /> WhatsApp
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 font-mono text-[11px] text-emerald-300 flex justify-between">
                  <span>✓ Instant clarity in 3 sec</span>
                  <span>✓ Pre-filled WhatsApp brief</span>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
