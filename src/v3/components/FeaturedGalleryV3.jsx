import React, { useState, useRef, useEffect } from 'react';
import { MoveHorizontal, CheckCircle2, ArrowRight, RotateCcw, Zap, Film } from 'lucide-react';
import { beforeAfterCases } from '../../data/portfolioData';
import { opsSandboxTasks, webExperimentComparison } from '../../v2/data/v2Data';
import { soundEngine } from '../../v2/utils/soundEngine';

export default function FeaturedGalleryV3({ activeTrack, onSelectTrack }) {
  const [caseIdx, setCaseIdx] = useState(0);
  const [sliderPos, setSliderPos] = useState(50);
  const sliderRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const [opsState, setOpsState] = useState(
    opsSandboxTasks.reduce((acc, item) => ({ ...acc, [item.id]: false }), {})
  );
  const [webMode, setWebMode] = useState('interactive');

  const workRefs = {
    brand: useRef(null),
    product: useRef(null),
    web: useRef(null)
  };

  useEffect(() => {
    // Allow subtle visual pulse highlight based on activeTrack
  }, [activeTrack]);

  const activeCase = beforeAfterCases[caseIdx] || beforeAfterCases[0];

  const moveSlider = (clientX) => {
    if (!sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setSliderPos(Math.round((x / rect.width) * 100));
  };

  const fixedCount = Object.values(opsState).filter(Boolean).length;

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
          <div ref={workRefs.brand} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-8 bg-[#F5F5F5] rounded-[28px] p-5 sm:p-8">
              {/* Minimal category tabs inside gallery frame */}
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
                {/* Interactive Before/After Slider */}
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

                {/* Uncropped Natural Video Frame (Zero cropping, Zero letterbox) */}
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

            {/* Clean Editorial Caption Column */}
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
              SHOWCASE 02: PRODUCT DISCOVERY & OPS WORKFLOW SYSTEMS
             ========================================================== */}
          <div ref={workRefs.product} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-4 order-2 lg:order-1 space-y-4">
              <span className="font-mono text-xs text-black/45 block">
                02 · Product &amp; Business Systems
              </span>
              <h3 className="font-inter text-2xl sm:text-3xl font-semibold tracking-tight">
                Turn messy WhatsApp &amp; sheet ops into calm tools.
              </h3>
              <p className="text-sm text-black/65 leading-relaxed">
                Applying Certified Product Management rigor and AI-assisted development to diagnose daily bottlenecks and ship clean tracking systems founders actually use.
              </p>
              <div className="pt-2 flex items-center gap-3">
                <span className="font-mono text-xs px-3 py-1 rounded-full bg-[#E6ECFF] text-[#1733C9] font-semibold">
                  Cleaned: {fixedCount} / {opsSandboxTasks.length}
                </span>
                {fixedCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setOpsState(opsSandboxTasks.reduce((a, t) => ({ ...a, [t.id]: false }), {}));
                    }}
                    className="text-xs font-mono text-black/50 hover:text-black flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-8 order-1 lg:order-2 bg-[#111113] text-white rounded-[28px] p-6 sm:p-10 relative overflow-hidden">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
                <span className="font-mono text-xs text-white/60">
                  Interactive Flow Simulation · Click any raw bottleneck
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
              </div>

              <div className="space-y-3.5">
                {opsSandboxTasks.map((task, idx) => {
                  const done = Boolean(opsState[task.id]);
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playStamp();
                        setOpsState((p) => ({ ...p, [task.id]: !p[task.id] }));
                      }}
                      className={`w-full text-left p-4 rounded-2xl transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        done
                          ? 'bg-emerald-500/15 border border-emerald-400/50'
                          : 'bg-white/[0.06] border border-white/10 hover:bg-white/[0.1]'
                      }`}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold ${
                              done ? 'bg-emerald-400 text-black' : 'bg-[#FF5D3A] text-white'
                            }`}
                          >
                            {done ? '✓ ORGANIZED WORKFLOW' : `RAW INPUT 0${idx + 1}`}
                          </span>
                          <span className="font-mono text-[10px] text-white/45">{task.owner}</span>
                        </div>
                        <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                          {done ? `${task.cleanTitle} — ${task.impact}` : task.messyText}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-xs text-white/70">
                        {done ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : 'Resolve →'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ==========================================================
              SHOWCASE 03: HIGH-CONVERTING WEBSITES & STOREFRONTS
             ========================================================== */}
          <div ref={workRefs.web} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-8 bg-[#F5F5F5] rounded-[28px] p-6 sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div className="inline-flex rounded-full bg-white p-1 border border-black/10">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setWebMode('brochure');
                    }}
                    className={`px-4 py-1.5 rounded-full font-mono text-xs cursor-pointer transition-all ${
                      webMode === 'brochure' ? 'bg-black text-white' : 'text-black/60'
                    }`}
                  >
                    Generic Site
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playCoin();
                      setWebMode('interactive');
                    }}
                    className={`px-4 py-1.5 rounded-full font-mono text-xs cursor-pointer transition-all ${
                      webMode === 'interactive' ? 'bg-[#0E9F6E] text-white font-semibold' : 'text-black/60'
                    }`}
                  >
                    Interactive Build
                  </button>
                </div>

                <span className="font-mono text-xs text-black/55 flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-emerald-600" />
                  Load Time: <strong>{webExperimentComparison[webMode].loadTime}</strong>
                </span>
              </div>

              <div className="rounded-2xl bg-white p-6 border border-black/10 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-black/10 pb-3">
                  <span className="font-inter font-semibold text-base">
                    {webExperimentComparison[webMode].label}
                  </span>
                  <span className={`font-mono text-[11px] px-2.5 py-0.5 rounded-full ${
                    webMode === 'interactive' ? 'bg-emerald-100 text-emerald-800' : 'bg-black/10 text-black/60'
                  }`}>
                    {webMode === 'interactive' ? 'High Retention' : 'High Bounce'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                  <div className="p-3.5 rounded-xl bg-[#F5F5F5]">
                    <span className="font-mono text-[10px] text-black/50 uppercase block mb-1">Clarity</span>
                    <p className="text-xs font-medium text-black">{webExperimentComparison[webMode].clarity}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F5F5F5]">
                    <span className="font-mono text-[10px] text-black/50 uppercase block mb-1">Engagement</span>
                    <p className="text-xs font-medium text-black">{webExperimentComparison[webMode].engagement}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F5F5F5]">
                    <span className="font-mono text-[10px] text-black/50 uppercase block mb-1">Outcome</span>
                    <p className="text-xs font-medium text-black">{webExperimentComparison[webMode].conversion}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-4">
              <span className="font-mono text-xs text-black/45 block">
                03 · Conversion Web &amp; Storefronts
              </span>
              <h3 className="font-inter text-2xl sm:text-3xl font-semibold tracking-tight">
                Sites that explain your offer before a sales call.
              </h3>
              <p className="text-sm text-black/65 leading-relaxed">
                From co-founding MONKe’s web journey to building custom React, Three.js, and Shopify conversion experiences with direct WhatsApp routing.
              </p>
              <a
                href="#project"
                onClick={() => soundEngine.playClick()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111111] text-white hover:bg-black/80 font-mono text-xs transition-colors"
              >
                <span>Build a site like this</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
