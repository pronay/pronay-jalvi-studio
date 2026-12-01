import React, { useState, useRef } from 'react';
import {
  MoveHorizontal,
  ArrowRight,
  Zap,
  Film,
  FileSpreadsheet,
  Sparkles,
  ShoppingBag,
  MessageCircle,
  Loader2,
  CheckCircle2,
  ArrowRightCircle,
  Mail,
  PhoneMissed,
  RotateCcw,
  Mic
} from 'lucide-react';
import { beforeAfterCases } from '../../data/portfolioData';
import { soundEngine } from '../../v2/utils/soundEngine';

const initialUnifiedItems = [
  {
    id: 'u1',
    channel: 'WhatsApp',
    channelBg: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    title: '24 Exhibition Stall Leads · Send Catalog',
    owner: 'Riya · Sales',
    stage: 0
  },
  {
    id: 'u2',
    channel: 'Excel',
    channelBg: 'bg-teal-500/15 text-teal-300 border-teal-400/30',
    title: 'Bridal Order SKU-04 Dispatch Sheet',
    owner: 'Karan · Fulfillment',
    stage: 1
  },
  {
    id: 'u3',
    channel: 'Gmail',
    channelBg: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
    title: 'Vendor Invoice & Fabric Sample Approval',
    owner: 'Pronay · Studio',
    stage: 1
  },
  {
    id: 'u4',
    channel: 'Phone',
    channelBg: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    title: 'Callback: +91 98204 •••12 (Courier / Client)',
    owner: 'Ops Desk',
    stage: 2
  }
];

const rowStages = [
  { label: 'Needs Owner', pill: 'bg-amber-500/20 text-amber-300 border-amber-400/30' },
  { label: 'In Progress', pill: 'bg-sky-500/20 text-sky-300 border-sky-400/30' },
  { label: 'Resolved ✓', pill: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30' }
];

export default function FeaturedGalleryV31({ activeTrack, onSelectTrack, onNavigateSection }) {
  // Showcase 01: AI Shoots & Before/After
  const [caseIdx, setCaseIdx] = useState(0);
  const [sliderPos, setSliderPos] = useState(50);
  const sliderRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  // Showcase 02: 4-App Chaos <-> One Calm Unified Workspace
  const [opsView, setOpsView] = useState('chaos'); // 'chaos' | 'system'
  const [unifiedItems, setUnifiedItems] = useState(initialUnifiedItems);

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

  const advanceUnifiedRow = (id) => {
    soundEngine.playStamp();
    setUnifiedItems((prev) =>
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
                  const targetMap = { brand: 'showcase-brand', product: 'showcase-ops', web: 'showcase-web' };
                  if (onNavigateSection) {
                    onNavigateSection(targetMap[pill.id]);
                  } else {
                    workRefs[pill.id]?.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }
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
          <div id="showcase-brand" ref={workRefs.brand} className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl space-y-3">
                <span className="font-mono text-xs text-black/45 block">
                  01 · AI Campaign Production
                </span>
                <h3 className="font-inter text-2xl sm:text-4xl font-semibold tracking-tight leading-tight">
                  {activeCase.title}
                </h3>
                <p className="text-sm text-black/65 leading-relaxed">
                  {activeCase.description}
                </p>
                <div className="pt-1 flex items-center gap-4 font-mono text-xs text-black/80">
                  <span>⏱ {activeCase.turnaround}</span>
                  <span>·</span>
                  <span className="text-emerald-700 font-semibold">{activeCase.savings}</span>
                </div>
              </div>
              <a
                href="#project"
                onClick={() => soundEngine.playClick()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111111] text-white hover:bg-black/80 font-mono text-xs w-fit shrink-0 transition-colors"
              >
                <span>Request a shoot capsule</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="bg-[#F5F5F5] rounded-[28px] p-5 sm:p-8">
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
                  <div className="w-full max-w-[220px] rounded-2xl overflow-hidden bg-black shadow-md">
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
          </div>

          {/* ==========================================================
              SHOWCASE 02: 4-TOOL MESSY DESK -> ONE CALM WORKSPACE
             ========================================================== */}
          <div id="showcase-ops" ref={workRefs.product} className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl space-y-3">
                <span className="font-mono text-xs text-black/45 block">
                  02 · Custom Operations Software
                </span>
                <h3 className="font-inter text-2xl sm:text-4xl font-semibold tracking-tight leading-tight">
                  Turn buried chats, sheets, emails &amp; calls into one calm workspace.
                </h3>
                <p className="text-sm text-black/65 leading-relaxed">
                  Most teams juggle WhatsApp voice notes, broken Excel files, long Gmail CC threads, and missed phone calls. Flip the switch to unify all four channels—then tap any row to update it live.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setOpsView('chaos');
                  }}
                  className={`px-4 py-2 rounded-full font-mono text-xs transition-all cursor-pointer ${
                    opsView === 'chaos'
                      ? 'bg-[#FF5D3A] text-white font-semibold shadow-sm'
                      : 'bg-[#F5F5F5] text-black/70 hover:bg-black/10'
                  }`}
                >
                  1. 4-App Mess
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playCoin();
                    setOpsView('system');
                  }}
                  className={`px-4 py-2 rounded-full font-mono text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                    opsView === 'system'
                      ? 'bg-[#111111] text-white font-semibold shadow-sm'
                      : 'bg-[#F5F5F5] text-black/70 hover:bg-black/10'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span>2. One Calm System</span>
                </button>
              </div>
            </div>

            {/* Interactive Desk Pile <-> Unified V3.1 Paper/Ink Workspace */}
            <div
              className={`rounded-[28px] overflow-hidden border transition-all duration-500 ${
                opsView === 'chaos'
                  ? 'bg-[#F5F5F5] text-[#111111] border-black/10'
                  : 'bg-[#111114] text-white border-black shadow-2xl'
              }`}
            >
              {/* Clean Editorial Workspace Status Bar */}
              <div
                className={`flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b transition-colors ${
                  opsView === 'chaos'
                    ? 'bg-[#ECEAE4] border-black/10'
                    : 'bg-[#181A20] border-white/10'
                }`}
              >
                <div className="flex items-center gap-2 font-mono text-[11px]">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      opsView === 'chaos' ? 'bg-red-500 animate-pulse' : 'bg-emerald-400'
                    }`}
                  />
                  <span className={opsView === 'chaos' ? 'text-black/75 font-semibold' : 'text-white/85 font-semibold'}>
                    {opsView === 'chaos'
                      ? '4 Disconnected Tools · 19 Untracked Fires'
                      : 'Unified Studio Ops · All 4 Channels Synced'}
                  </span>
                </div>

                {/* Compact Inline Toggle */}
                <div
                  className={`inline-flex rounded-full p-0.5 font-mono text-[10px] ${
                    opsView === 'chaos' ? 'bg-black/10' : 'bg-white/10'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setOpsView('chaos');
                    }}
                    className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                      opsView === 'chaos' ? 'bg-[#FF5D3A] text-white font-bold' : 'text-white/60 hover:text-white'
                    }`}
                  >
                    Mess (4)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playCoin();
                      setOpsView('system');
                    }}
                    className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                      opsView === 'system' ? 'bg-emerald-400 text-black font-bold' : 'text-black/60 hover:text-black'
                    }`}
                  >
                    Calm (1)
                  </button>
                </div>
              </div>

              <div className="p-4 sm:p-6 min-h-[340px] flex flex-col justify-between">
                {opsView === 'chaos' ? (
                  /* Tactile Overlapping 4-Tool Desk Chaos Collage */
                  <div
                    className="space-y-5"
                    style={{
                      backgroundImage: 'radial-gradient(rgba(17,17,17,0.08) 1px, transparent 1px)',
                      backgroundSize: '18px 18px'
                    }}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 pt-2 pb-1">
                      
                      {/* 1. Mini WhatsApp */}
                      <div className="relative bg-white rounded-2xl border border-black/15 shadow-md -rotate-1 hover:rotate-0 hover:z-20 transition-transform overflow-visible">
                        <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full bg-red-600 text-white font-mono text-[9px] font-bold shadow">
                          14 UNREAD
                        </span>
                        <div className="bg-[#075E54] text-white px-3 py-2 rounded-t-2xl flex items-center justify-between font-mono text-[10px]">
                          <span className="flex items-center gap-1.5 font-semibold">
                            <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" /> WhatsApp · Bridal Group
                          </span>
                          <span className="opacity-75">11:42 PM</span>
                        </div>
                        <div className="p-3 bg-[#EFEAE2] rounded-b-2xl space-y-2">
                          <div className="bg-[#DCF8C6] text-[#111111] p-2.5 rounded-xl rounded-tl-none shadow-sm space-y-1.5">
                            <div className="flex items-center gap-2">
                              <span className="w-5 h-5 rounded-full bg-[#128C7E] text-white flex items-center justify-center shrink-0">
                                <Mic className="w-3 h-3" />
                              </span>
                              <div className="flex items-center gap-0.5 flex-1">
                                {[3, 5, 2, 6, 4, 3, 6, 5, 2, 4, 3, 5].map((h, i) => (
                                  <span
                                    key={i}
                                    className="w-1 rounded-full bg-[#075E54]/55"
                                    style={{ height: `${h * 2.5}px` }}
                                  />
                                ))}
                              </div>
                              <span className="font-mono text-[9px] text-black/60">0:48</span>
                            </div>
                            <p className="text-[11px] leading-snug font-medium">
                              “24 Surat exhibition buyers asked for catalog!! Did anyone send pricing?”
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* 2. Mini Excel */}
                      <div className="relative bg-white rounded-2xl border border-red-400/50 shadow-md rotate-2 hover:rotate-0 hover:z-20 transition-transform sm:translate-y-2">
                        <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full bg-amber-300 text-black font-mono text-[9px] font-bold border border-black/15 shadow">
                          Which version?!
                        </span>
                        <div className="bg-[#1D6F42] text-white px-3 py-2 rounded-t-2xl flex items-center justify-between font-mono text-[10px]">
                          <span className="flex items-center gap-1.5 font-semibold truncate">
                            <FileSpreadsheet className="w-3.5 h-3.5" /> Orders_FINAL_v4_NEW.xlsx
                          </span>
                          <span className="text-red-200 font-bold">#REF!</span>
                        </div>
                        <div className="p-2.5 font-mono text-[10px]">
                          <div className="grid grid-cols-3 border border-black/15 rounded-lg overflow-hidden text-center">
                            <span className="bg-black/5 p-1.5 font-bold border-b border-r border-black/10">SKU</span>
                            <span className="bg-black/5 p-1.5 font-bold border-b border-r border-black/10">Owner</span>
                            <span className="bg-black/5 p-1.5 font-bold border-b border-black/10">Total</span>
                            <span className="p-1.5 border-b border-r border-black/10 text-black/80">SKU-04</span>
                            <span className="p-1.5 border-b border-r border-black/10 bg-amber-100 text-amber-800 font-semibold">???</span>
                            <span className="p-1.5 border-b border-black/10 bg-red-100 text-red-700 font-bold">#REF!</span>
                            <span className="p-1.5 border-r border-black/10 text-black/50">SKU-09</span>
                            <span className="p-1.5 border-r border-black/10 text-black/50">Dupe</span>
                            <span className="p-1.5 text-red-600">Unsaved</span>
                          </div>
                        </div>
                      </div>

                      {/* 3. Mini Gmail */}
                      <div className="relative bg-white rounded-2xl border border-black/15 border-t-[3px] border-t-[#EA4335] shadow-md rotate-1 hover:rotate-0 hover:z-20 transition-transform p-3 space-y-1.5">
                        <div className="flex items-center justify-between font-mono text-[10px]">
                          <span className="flex items-center gap-1.5 font-bold text-[#EA4335]">
                            <Mail className="w-3.5 h-3.5" /> Gmail · 9 CC replies
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 font-bold text-[9px]">
                            2d stale
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-black leading-tight">
                          Fwd: Re: Urgent vendor invoice &amp; fabric sample approval
                        </p>
                        <p className="text-[11px] text-black/60 leading-snug">
                          “Thought you approved this on Tuesday—production is paused without sign-off.”
                        </p>
                      </div>

                      {/* 4. Mini Phone Missed Calls */}
                      <div className="relative bg-[#18191F] text-white rounded-2xl border border-red-500/40 shadow-lg -rotate-2 hover:rotate-0 hover:z-20 transition-transform p-3.5 space-y-2 sm:translate-y-1">
                        <div className="flex items-center justify-between font-mono text-[10px]">
                          <span className="flex items-center gap-1.5 text-red-400 font-bold">
                            <PhoneMissed className="w-3.5 h-3.5" /> 3 MISSED CALLS
                          </span>
                          <span className="text-white/45">6:14 PM</span>
                        </div>
                        <div>
                          <p className="font-mono text-xs font-semibold text-white">
                            +91 98204 •••12
                          </p>
                          <p className="text-[11px] text-white/65 mt-0.5">
                            Unknown caller: Courier pickup or bridal client? Zero callback log.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Chaos Footer Call-to-Action */}
                    <div className="p-3.5 rounded-2xl bg-[#FAF8F4] border border-black/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <span className="font-mono text-[11px] text-black/75">
                        Nobody sees the full picture across 4 separate apps.
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playCoin();
                          setOpsView('system');
                        }}
                        className="px-4 py-2 rounded-full bg-[#111111] hover:bg-emerald-400 hover:text-black text-white font-mono text-[11px] font-bold flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Unify 4 Apps into 1 System →</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Unified Calm Single-Screen Ops Workspace (Those Exact 4 Items Synced) */
                  <div className="space-y-4">
                    <div className="grid grid-cols-12 px-3 pb-2 border-b border-white/10 font-mono text-[10px] uppercase tracking-wider text-white/45">
                      <span className="col-span-3 sm:col-span-2">Source</span>
                      <span className="col-span-5 sm:col-span-7">Task &amp; Owner</span>
                      <span className="col-span-4 sm:col-span-3 text-right">Live Stage</span>
                    </div>

                    <div className="space-y-2.5">
                      {unifiedItems.map((item) => {
                        const stageInfo = rowStages[item.stage];
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => advanceUnifiedRow(item.id)}
                            className="w-full text-left grid grid-cols-12 items-center gap-2 p-3 rounded-2xl bg-[#1A1C23] hover:bg-[#232630] border border-white/10 transition-all cursor-pointer group"
                          >
                            <div className="col-span-3 sm:col-span-2">
                              <span
                                className={`inline-block px-2 py-0.5 rounded-md border font-mono text-[10px] font-semibold ${item.channelBg}`}
                              >
                                {item.channel}
                              </span>
                            </div>

                            <div className="col-span-5 sm:col-span-7 min-w-0">
                              <p className="text-xs sm:text-sm font-medium text-white truncate">
                                {item.title}
                              </p>
                              <span className="font-mono text-[10px] text-white/50 block">
                                Owner: {item.owner}
                              </span>
                            </div>

                            <div className="col-span-4 sm:col-span-3 flex justify-end">
                              <span
                                className={`px-2.5 py-1 rounded-full border font-mono text-[10px] font-semibold whitespace-nowrap group-hover:scale-105 transition-transform ${stageInfo.pill}`}
                              >
                                {stageInfo.label}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 font-mono text-[11px] text-white/60">
                      <span className="flex items-center gap-1.5 text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Tap any row to update stage live
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setOpsView('chaos');
                        }}
                        className="inline-flex items-center gap-1 text-white/65 hover:text-white cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Replay 4-App Mess</span>
                      </button>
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
