import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  Globe,
  Workflow,
  MoveHorizontal,
  Film,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ShoppingBag,
  Zap,
  RotateCcw
} from 'lucide-react';
import { beforeAfterCases } from '../../data/portfolioData';
import { opsSandboxTasks, webExperimentComparison } from '../data/v2Data';
import { soundEngine } from '../utils/soundEngine';

export default function WorldProofLab({ activeBracket, onSelectBracket, onUnlockWorld }) {
  // Tab syncs with selected bracket (user can freely explore all 3!)
  const [labTab, setLabTab] = useState(activeBracket || 'brand');

  useEffect(() => {
    if (activeBracket) setLabTab(activeBracket);
  }, [activeBracket]);

  // --- Lab 1: AI Shoots & Video Reels state ---
  const [caseIdx, setCaseIdx] = useState(0);
  const [sliderPos, setSliderPos] = useState(50);
  const sliderRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const activeCase = beforeAfterCases[caseIdx] || beforeAfterCases[0];

  const handleSliderMove = (clientX) => {
    if (!sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setSliderPos(Math.round((x / rect.width) * 100));
  };

  // --- Lab 2: Conversion Web Demo state ---
  const [webMode, setWebMode] = useState('interactive'); // 'brochure' | 'interactive'
  const [bagCount, setBagCount] = useState(0);

  // --- Lab 3: Operations Workflow Sandbox state ---
  const [taskStatuses, setTaskStatuses] = useState(
    opsSandboxTasks.reduce((acc, t) => ({ ...acc, [t.id]: 'messy' }), {})
  );

  const fixedCount = Object.values(taskStatuses).filter((s) => s === 'fixed').length;

  const handleTabSwitch = (tab) => {
    soundEngine.playClick();
    setLabTab(tab);
    onSelectBracket(tab);
    onUnlockWorld('world-3', '+100 XP · Explored Playable Proof!');
  };

  const handleFixTask = (id) => {
    const current = taskStatuses[id];
    if (current === 'messy') {
      soundEngine.playStamp();
      setTaskStatuses((prev) => ({ ...prev, [id]: 'fixed' }));
      onUnlockWorld('world-3', '+100 XP · Workflow Automated!');
    } else {
      soundEngine.playClick();
      setTaskStatuses((prev) => ({ ...prev, [id]: 'messy' }));
    }
  };

  const tabs = [
    { id: 'brand', label: 'AI Shoots & Motion Reels', icon: Camera, activeBg: 'bg-arcade-blush', colorHex: '#FF5D3A' },
    { id: 'web', label: 'Interactive Websites & Stores', icon: Globe, activeBg: 'bg-arcade-sage', colorHex: '#0E9F6E' },
    { id: 'product', label: 'Messy Ops → Clean Software', icon: Workflow, activeBg: 'bg-arcade-sky', colorHex: '#2548FF' }
  ];

  return (
    <section id="world-3" className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-paper-card border-2 border-ink font-mono text-[11px] font-bold uppercase tracking-wider text-ink mb-3 shadow-[2px_2px_0px_#141413]">
              <Sparkles className="w-3.5 h-3.5 text-arcade-mint" />
              <span>Playable Proof Lab · +100 XP</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink tracking-tight">
              Don’t take my word for it.{' '}
              <span className="italic font-serif font-semibold underline decoration-arcade-mint decoration-4 underline-offset-4">
                Play with what I build.
              </span>
            </h2>
          </div>

          <p className="text-sm text-ink-muted max-w-md">
            Switch between all 3 sandboxes below to test real AI shoots & 9:16 videos, a fast storefront comparison, and how I turn messy workflows into calm software.
          </p>
        </div>

        {/* Interactive Lab Tab Bar */}
        <div className="flex flex-wrap gap-3 mb-7">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isSelected = labTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabSwitch(tab.id)}
                className={`v2-btn px-4 py-2.5 rounded-2xl font-display text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer ${
                  isSelected ? `${tab.activeBg} text-ink ring-2 ring-ink` : 'bg-paper-card text-ink-muted hover:text-ink'
                }`}
              >
                <span
                  className="w-6 h-6 rounded-lg border border-ink flex items-center justify-center text-white"
                  style={{ backgroundColor: tab.colorHex }}
                >
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ============================================================
            TAB 1: AI BRAND SHOOTS & UNCROPPED 9:16 MOTION VIDEO LAB
           ============================================================ */}
        {labTab === 'brand' && (
          <div className="v2-card-static rounded-3xl bg-paper-card p-5 sm:p-8">
            {/* Case Selector Pills */}
            <div className="flex flex-wrap gap-2 mb-6">
              {beforeAfterCases.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setCaseIdx(idx);
                    onUnlockWorld('world-3', '+100 XP · Explored AI Visuals!');
                  }}
                  className={`px-3.5 py-1.5 rounded-full border-2 border-ink font-mono text-[11px] font-bold transition-all cursor-pointer ${
                    caseIdx === idx
                      ? 'bg-arcade-coral text-white shadow-[2px_2px_0px_#141413]'
                      : 'bg-paper-cream text-ink hover:bg-arcade-blush'
                  }`}
                >
                  {item.category.split('&')[0].trim()}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left 7 Cols: Interactive Before/After Image Slider */}
              <div className="lg:col-span-7">
                <div
                  ref={sliderRef}
                  onMouseDown={(e) => {
                    setDragging(true);
                    handleSliderMove(e.clientX);
                    onUnlockWorld('world-3', '+100 XP · Tested Before/After!');
                  }}
                  onMouseUp={() => setDragging(false)}
                  onMouseLeave={() => setDragging(false)}
                  onMouseMove={(e) => dragging && handleSliderMove(e.clientX)}
                  onTouchStart={(e) => {
                    handleSliderMove(e.touches[0].clientX);
                    onUnlockWorld('world-3', '+100 XP · Tested Before/After!');
                  }}
                  onTouchMove={(e) => handleSliderMove(e.touches[0].clientX)}
                  className="relative aspect-[4/5] sm:aspect-[16/11] w-full rounded-2xl overflow-hidden border-2 border-ink select-none touch-none cursor-ew-resize bg-ink shadow-[4px_4px_0px_#141413]"
                >
                  {/* After Image */}
                  <img
                    src={activeCase.afterImage}
                    alt={activeCase.afterLabel}
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                    draggable="false"
                  />

                  {/* Before Image clipped */}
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

                  {/* Labels */}
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-paper-card/95 border border-ink font-mono text-[10px] font-bold uppercase text-ink shadow-sm pointer-events-none">
                    Before: {activeCase.beforeLabel}
                  </span>
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-arcade-coral border border-ink font-mono text-[10px] font-bold uppercase text-white shadow-sm pointer-events-none">
                    After: {activeCase.afterLabel}
                  </span>

                  {/* Vertical Handle */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-paper-card pointer-events-none"
                    style={{ left: `${sliderPos}%` }}
                  >
                    <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-paper-card border-2 border-ink flex items-center justify-center text-ink shadow-[2px_2px_0px_#141413]">
                      <MoveHorizontal className="w-4 h-4" />
                    </div>
                  </div>
                </div>
                <p className="font-mono text-[11px] text-ink-muted text-center mt-2">
                  ← Drag handle to compare raw product vs. finished editorial visual →
                </p>
              </div>

              {/* Right 5 Cols: Details + Uncropped 9:16 Video Reel */}
              <div className="lg:col-span-5 flex flex-col justify-between bg-arcade-blush/60 border-2 border-ink rounded-2xl p-5">
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-ink text-paper-cream">
                    {activeCase.turnaround} · {activeCase.savings}
                  </span>
                  <h3 className="font-display text-2xl font-bold text-ink mt-2 mb-2">
                    {activeCase.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-muted leading-relaxed mb-4">
                    {activeCase.description}
                  </p>
                </div>

                {/* Uncropped Native 9:16 Motion Video */}
                {activeCase.videoUrl && (
                  <div className="rounded-xl bg-paper-card border-2 border-ink p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-[11px] font-bold text-ink flex items-center gap-1.5">
                        <Film className="w-3.5 h-3.5 text-arcade-coral" />
                        <span>Final 9:16 Video Reel</span>
                      </span>
                      <span className="font-mono text-[10px] text-arcade-mint font-bold">
                        UNCROPPED FULL FRAME
                      </span>
                    </div>
                    <div className="relative aspect-[9/16] max-w-[190px] mx-auto rounded-xl overflow-hidden border-2 border-ink bg-black">
                      <video
                        key={activeCase.videoUrl}
                        src={activeCase.videoUrl}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-contain bg-black"
                      />
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* ============================================================
            TAB 2: CONVERSION WEBSITES & INTERACTIVE STORE LAB
           ============================================================ */}
        {labTab === 'web' && (
          <div className="v2-card-static rounded-3xl bg-paper-card p-5 sm:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              {/* Left Controls & Metrics Comparison */}
              <div className="lg:col-span-6">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-arcade-sage border border-ink text-ink inline-block mb-3">
                  Interactive Experience Test
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-ink mb-3">
                  Compare a “static brochure site” against an experience I build:
                </h3>
                <p className="text-sm text-ink-muted mb-5">
                  Whether it’s a D2C Shopify store or a custom 3D showcase, speed and tactile interaction turn casual scrollers into leads.
                </p>

                {/* Mode Switch */}
                <div className="flex gap-2.5 mb-6">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setWebMode('brochure');
                      onUnlockWorld('world-3', '+100 XP · Tested Web Compare!');
                    }}
                    className={`v2-btn flex-1 py-2.5 px-3 rounded-xl font-mono text-xs font-bold cursor-pointer ${
                      webMode === 'brochure' ? 'bg-ink text-paper-cream' : 'bg-paper-cream text-ink'
                    }`}
                  >
                    Old Brochure Site
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playCoin();
                      setWebMode('interactive');
                      onUnlockWorld('world-3', '+100 XP · Tested Web Compare!');
                    }}
                    className={`v2-btn flex-1 py-2.5 px-3 rounded-xl font-mono text-xs font-bold cursor-pointer ${
                      webMode === 'interactive' ? 'bg-arcade-mint text-white' : 'bg-paper-cream text-ink'
                    }`}
                  >
                    Pronay Interactive Build
                  </button>
                </div>

                {/* Live Readout Box */}
                <div className={`rounded-2xl p-5 border-2 border-ink space-y-3 ${
                  webMode === 'interactive' ? 'bg-arcade-sage' : 'bg-paper-warm'
                }`}>
                  <div className="flex justify-between text-xs border-b border-ink/20 pb-2">
                    <span className="font-mono text-ink-muted">Mobile Load Speed:</span>
                    <strong className="font-mono text-ink text-sm">
                      {webExperimentComparison[webMode].loadTime}
                    </strong>
                  </div>
                  <div className="flex justify-between text-xs border-b border-ink/20 pb-2 gap-3">
                    <span className="font-mono text-ink-muted">First 5 Seconds:</span>
                    <strong className="text-right text-ink">{webExperimentComparison[webMode].clarity}</strong>
                  </div>
                  <div className="flex justify-between text-xs border-b border-ink/20 pb-2 gap-3">
                    <span className="font-mono text-ink-muted">Visitor Behavior:</span>
                    <strong className="text-right text-ink">{webExperimentComparison[webMode].engagement}</strong>
                  </div>
                  <div className="flex justify-between text-xs gap-3">
                    <span className="font-mono text-ink-muted">Inquiry Outcome:</span>
                    <strong className="text-right text-ink">{webExperimentComparison[webMode].conversion}</strong>
                  </div>
                </div>
              </div>

              {/* Right Live Interactive Store Preview Mock */}
              <div className="lg:col-span-6">
                <div className="rounded-3xl border-2 border-ink bg-paper-warm p-5 shadow-[5px_5px_0px_#141413]">
                  <div className="flex items-center justify-between border-b-2 border-ink pb-3 mb-4">
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-full bg-arcade-coral border border-ink"></span>
                      <span className="w-3 h-3 rounded-full bg-arcade-marigold border border-ink"></span>
                      <span className="w-3 h-3 rounded-full bg-arcade-mint border border-ink"></span>
                    </div>
                    <span className="font-mono text-[10px] font-bold text-ink">
                      {webMode === 'interactive' ? 'live-store-v2.vercel.app' : 'generic-template.com'}
                    </span>
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-paper-card border border-ink font-mono text-[10px] font-bold">
                      <ShoppingBag className="w-3 h-3" />
                      <span>{bagCount}</span>
                    </div>
                  </div>

                  {webMode === 'brochure' ? (
                    <div className="p-6 rounded-2xl bg-paper-card border border-ink/30 text-center space-y-3 opacity-80">
                      <div className="h-24 rounded-xl bg-paper-sand flex items-center justify-center font-mono text-xs text-ink-muted">
                        [Slow 4MB Generic Hero Image Loading...]
                      </div>
                      <p className="font-display font-bold text-ink text-lg">Welcome to Our Company</p>
                      <p className="text-xs text-ink-muted">We offer quality services since 2020. Scroll down to read 6 long paragraphs.</p>
                      <span className="inline-block px-4 py-2 rounded bg-ink/20 text-xs font-mono text-ink-muted">
                        Contact Form ↓
                      </span>
                    </div>
                  ) : (
                    <div className="p-5 rounded-2xl bg-paper-card border-2 border-ink space-y-4">
                      <div className="grid grid-cols-2 gap-3 items-center">
                        <img
                          src="/images/cat_lipstick_after.jpg"
                          alt="Product card"
                          className="w-full h-36 object-cover rounded-xl border-2 border-ink"
                        />
                        <div>
                          <span className="font-mono text-[10px] font-bold uppercase text-arcade-mint flex items-center gap-1">
                            <Zap className="w-3 h-3" /> 0.7s Ready
                          </span>
                          <p className="font-display font-bold text-base text-ink mt-1">
                            Velvet Rouge Limited Edition
                          </p>
                          <p className="font-mono text-xs text-ink-muted mt-1 mb-3">
                            ₹1,450 · Ships in 24h
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playCoin();
                              setBagCount((c) => c + 1);
                              onUnlockWorld('world-3', '+100 XP · Interactive Store Tested!');
                            }}
                            className="v2-btn w-full py-2 px-3 rounded-xl bg-arcade-mint text-white font-mono text-[11px] font-bold cursor-pointer"
                          >
                            + Tap Instant Buy ({bagCount})
                          </button>
                        </div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-arcade-butter border border-ink font-mono text-[11px] text-ink flex items-center justify-between">
                        <span>✓ Built for phone thumbs & direct WhatsApp checkout</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ============================================================
            TAB 3: PRODUCT DISCOVERY & MESSY OPS -> CLEAN SOFTWARE SANDBOX
           ============================================================ */}
        {labTab === 'product' && (
          <div className="v2-card-static rounded-3xl bg-paper-card p-5 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b-2 border-dashed border-ink/25">
              <div>
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-arcade-sky border border-ink text-ink inline-block mb-2">
                  Live Workflow Sandbox · Click Each Problem Below
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-ink">
                  Watch messy daily operations turn into calm tracked systems:
                </h3>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="px-4 py-2 rounded-2xl bg-arcade-sky border-2 border-ink font-mono text-xs font-bold text-ink">
                  Fixed: {fixedCount} / {opsSandboxTasks.length}
                </div>
                {fixedCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setTaskStatuses(opsSandboxTasks.reduce((acc, t) => ({ ...acc, [t.id]: 'messy' }), {}));
                    }}
                    className="v2-btn p-2 rounded-xl bg-paper-warm text-ink cursor-pointer"
                    title="Reset demo tasks"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {opsSandboxTasks.map((task) => {
                const isFixed = taskStatuses[task.id] === 'fixed';
                return (
                  <div
                    key={task.id}
                    className={`rounded-2xl border-2 border-ink p-5 flex flex-col justify-between transition-all ${
                      isFixed
                        ? 'bg-arcade-sage shadow-[4px_4px_0px_#0E9F6E]'
                        : 'bg-arcade-blush/60 shadow-[4px_4px_0px_#141413]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className={`font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded border border-ink ${
                          isFixed ? 'bg-arcade-mint text-white' : 'bg-paper-card text-arcade-coral'
                        }`}>
                          {isFixed ? '✓ SYSTEM ORGANIZED' : '⚠ MESSY CHAOS'}
                        </span>
                        <span className="font-mono text-[10px] text-ink-muted">
                          {task.owner}
                        </span>
                      </div>

                      {!isFixed ? (
                        <p className="text-xs sm:text-sm text-ink leading-relaxed mb-5 bg-paper-card p-3 rounded-xl border border-ink/30 italic">
                          {task.messyText}
                        </p>
                      ) : (
                        <div className="space-y-2 mb-5 bg-paper-card p-3.5 rounded-xl border-2 border-ink">
                          <div className="flex items-center gap-1.5 text-arcade-mint font-mono text-xs font-bold">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>{task.cleanTitle}</span>
                          </div>
                          <p className="font-mono text-[11px] text-ink-muted">
                            Outcome: <strong className="text-ink">{task.impact}</strong>
                          </p>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleFixTask(task.id)}
                      className={`v2-btn w-full py-2.5 px-4 rounded-xl font-mono text-xs font-bold cursor-pointer ${
                        isFixed
                          ? 'bg-paper-card text-ink'
                          : 'bg-arcade-cobalt text-white'
                      }`}
                    >
                      {isFixed ? '↺ Re-simulate Chaos' : 'Organize Into System →'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </section>
  );
}
