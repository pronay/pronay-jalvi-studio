import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  FileSpreadsheet,
  Sparkles,
  ShoppingBag,
  MessageCircle,
  CheckCircle2,
  ArrowRightCircle,
  Mail,
  PhoneMissed,
  Mic,
  AlertTriangle,
  ShieldCheck
} from 'lucide-react';
import { soundEngine } from '../../v2/utils/soundEngine';

const initialUnifiedItems = [
  {
    id: 'u1',
    channel: 'Chat',
    channelBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    title: '24 Exhibition Stall Leads · Send Catalog',
    owner: 'Riya · Sales',
    stage: 0
  },
  {
    id: 'u2',
    channel: 'Sheets',
    channelBg: 'bg-teal-50 text-teal-700 border-teal-200',
    title: 'Bridal Order SKU-04 Dispatch Sheet',
    owner: 'Karan · Fulfillment',
    stage: 1
  },
  {
    id: 'u3',
    channel: 'Email',
    channelBg: 'bg-rose-50 text-rose-700 border-rose-200',
    title: 'Vendor Invoice & Fabric Sample Sign-off',
    owner: 'Pronay · Studio',
    stage: 1
  },
  {
    id: 'u4',
    channel: 'Calls',
    channelBg: 'bg-amber-50 text-amber-800 border-amber-200',
    title: 'Return Call: +91 98204 •••12 (Courier / Client)',
    owner: 'Ops Desk',
    stage: 2
  }
];

const rowStages = [
  { label: 'Needs Owner', pill: 'bg-amber-100 text-amber-900 border-amber-300' },
  { label: 'In Progress', pill: 'bg-sky-100 text-sky-800 border-sky-300' },
  { label: 'Resolved ✓', pill: 'bg-emerald-100 text-emerald-800 border-emerald-300' }
];

const D2C_SHADES = [
  { id: 'crimson', label: 'Crimson Satin', swatch: '#B91C1C' },
  { id: 'rose', label: 'Spiced Rose', swatch: '#BE185D' },
  { id: 'plum', label: 'Velvet Plum', swatch: '#7E22CE' }
];

const SERVICE_BOTTLENECKS = [
  {
    id: 'visuals',
    pill: 'Low Ad CTR',
    outcome: '6 Campaign Stills + 1 Uncropped 9:16 Reel in 48h',
    floor: '₹18,500 ($240)'
  },
  {
    id: 'cro',
    pill: 'Site Drop-off',
    outcome: 'Objection-First Storefront + Express UPI / WhatsApp Flow',
    floor: '₹45k Launch Sprint'
  },
  {
    id: 'ops',
    pill: 'Ops Bottleneck',
    outcome: 'Unified Internal Dashboard Replacing Ad-Hoc Sheets',
    floor: '₹70k+ Product MVP'
  }
];

const CHAOS_CARDS_STYLE = {
  '--m': 0,
  '--co': 1,
  '--nf': 1,
  '--uo': 0
};

export default function WorkShowcaseV33({ liteMode = false }) {
  // Showcase 02: Scroll-Driven 4 Siloed Tools -> 1 Clean White Unified Workspace
  const opsRunwayRef = useRef(null);
  const opsStageRef = useRef(null);
  const manualOpsRef = useRef({ active: false, target: 0, scrollY: 0 });
  const targetMergeRef = useRef(0);
  const smoothMergeRef = useRef(0);
  const [isUnified, setIsUnified] = useState(false);
  const [unifiedItems, setUnifiedItems] = useState(initialUnifiedItems);

  // Showcase 03: Modern Pretty Template vs Conversion Architecture
  const [webMode, setWebMode] = useState('d2c');
  const [proofView, setProofView] = useState('editorial');
  const [selectedShade, setSelectedShade] = useState(D2C_SHADES[0]);
  const [bagCount, setBagCount] = useState(1);
  const [addedFlash, setAddedFlash] = useState(false);
  const [servicePick, setServicePick] = useState(SERVICE_BOTTLENECKS[0]);

  useEffect(() => {
    const stage = opsStageRef.current;
    if (!stage) return;

    if (liteMode) {
      const m = isUnified ? 1 : 0;
      stage.style.setProperty('--m', String(m));
      stage.style.setProperty('--co', String(1 - m));
      stage.style.setProperty('--nf', String(1 - m));
      stage.style.setProperty('--uo', String(m));
      return;
    }

    let rafId = null;

    const measureTarget = () => {
      if (manualOpsRef.current.active) {
        if (Math.abs(window.scrollY - manualOpsRef.current.scrollY) < 48) {
          targetMergeRef.current = manualOpsRef.current.target;
          return;
        }
        manualOpsRef.current.active = false;
      }

      const runway = opsRunwayRef.current;
      if (!runway) return;
      const rect = runway.getBoundingClientRect();
      const scrollable = Math.max(240, runway.offsetHeight - window.innerHeight * 0.88);
      const rawOffset = Math.max(0, 72 - rect.top);
      const p = Math.min(1, rawOffset / scrollable);

      // Hold siloed briefly on entry (0..0.14), converge (0.14..0.68), rest unified (0.68..1.0)
      const mergeT = Math.min(1, Math.max(0, (p - 0.14) / 0.54));
      targetMergeRef.current = mergeT;
    };

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      measureTarget();

      const diff = targetMergeRef.current - smoothMergeRef.current;
      if (Math.abs(diff) > 0.001) {
        smoothMergeRef.current += diff * 0.14;
      } else {
        smoothMergeRef.current = targetMergeRef.current;
      }

      const raw = smoothMergeRef.current;
      const eased = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
      const noiseFade = Math.min(1, Math.max(0, 1 - eased * 2.35));
      const chaosOpacity = Math.min(1, Math.max(0, 1 - (eased - 0.4) / 0.34));
      const unifiedOpacity = Math.min(1, Math.max(0, (eased - 0.44) / 0.42));

      stage.style.setProperty('--m', eased.toFixed(4));
      stage.style.setProperty('--nf', noiseFade.toFixed(4));
      stage.style.setProperty('--co', chaosOpacity.toFixed(4));
      stage.style.setProperty('--uo', unifiedOpacity.toFixed(4));

      const nextUnified = eased >= 0.54;
      setIsUnified((prev) => (prev !== nextUnified ? nextUnified : prev));
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [liteMode, isUnified]);

  const jumpOpsState = (targetState) => {
    soundEngine.playClick();
    if (targetState === 'system') soundEngine.playCoin();
    const targetVal = targetState === 'system' ? 1 : 0;
    manualOpsRef.current = { active: true, target: targetVal, scrollY: window.scrollY };
    targetMergeRef.current = targetVal;
    setIsUnified(targetVal === 1);

    const runway = opsRunwayRef.current;
    if (!liteMode && runway) {
      const runwayTop = runway.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(240, runway.offsetHeight - window.innerHeight * 0.88);
      const destY = targetVal === 1
        ? runwayTop - 72 + scrollable * 0.84
        : Math.max(0, runwayTop - 72);
      window.scrollTo({ top: destY, behavior: 'smooth' });
      manualOpsRef.current.active = false;
    }
  };

  const advanceUnifiedRow = (id) => {
    soundEngine.playStamp();
    setUnifiedItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, stage: (item.stage + 1) % 3 } : item
      )
    );
  };

  const handleQuickAdd = () => {
    soundEngine.playCoin();
    setBagCount((c) => c + 1);
    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 1800);
  };

  return (
    <section className="bg-white text-[#111111] pt-10 sm:pt-14 pb-24 sm:pb-32">
      <div className="max-w-6xl mx-auto px-5 sm:px-10 space-y-24 sm:space-y-32">

        {/* ==========================================================
            SHOWCASE 02: SCROLL-MERGE 4 SILOED TOOLS -> CLEAN WHITE COCKPIT
           ========================================================== */}
        <div
          id="showcase-ops"
          ref={opsRunwayRef}
          className={`relative border-t border-black/10 pt-14 sm:pt-20 ${
            liteMode ? '' : 'min-h-[168vh]'
          }`}
        >
          <div className={liteMode ? 'space-y-7' : 'sticky top-16 sm:top-20 space-y-6'}>
            {/* Header + Side-by-Side 1 -> 2 Pill Stepper */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
              <div className="max-w-2xl space-y-2.5">
                <span className="font-mono text-xs text-black/45 block">
                  02 · Custom Operations Software
                </span>
                <h3 className="font-inter text-2xl sm:text-4xl font-semibold tracking-tight leading-tight">
                  Four fragmented channels. One single source of truth.
                </h3>
                <p className="text-sm text-black/65 leading-relaxed">
                  Scroll to watch scattered chats, broken inventory sheets, stale email chains, and missed calls converge into one clean white workspace—then tap any row to update live.
                </p>
              </div>

              {/* Forced One-Row 1 -> 2 Header Switcher */}
              <div className="inline-flex items-center gap-1.5 sm:gap-2 p-1 rounded-full bg-[#F5F5F5] border border-black/10 shrink-0 self-start md:self-end">
                <button
                  type="button"
                  onClick={() => jumpOpsState('chaos')}
                  className={`px-3 sm:px-3.5 py-1.5 rounded-full font-mono text-[11px] sm:text-xs whitespace-nowrap transition-all cursor-pointer ${
                    !isUnified
                      ? 'bg-[#FF5D3A] text-white font-semibold shadow-sm'
                      : 'text-black/65 hover:text-black'
                  }`}
                >
                  1. Siloed Desk
                </button>
                <ArrowRight className="w-3.5 h-3.5 text-black/40 shrink-0" />
                <button
                  type="button"
                  onClick={() => jumpOpsState('system')}
                  className={`px-3 sm:px-3.5 py-1.5 rounded-full font-mono text-[11px] sm:text-xs whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                    isUnified
                      ? 'bg-[#111111] text-white font-semibold shadow-sm'
                      : 'text-black/65 hover:text-black'
                  }`}
                >
                  <Sparkles className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span>2. Calm App</span>
                </button>
              </div>
            </div>

            {/* Unified Morphing Container (Zero Inside Toggle Pills!) */}
            <div
              ref={opsStageRef}
              style={CHAOS_CARDS_STYLE}
              className={`rounded-[28px] overflow-hidden border transition-all duration-500 ${
                isUnified
                  ? 'bg-white text-[#111111] border-black/15 shadow-[0_24px_64px_rgba(0,0,0,0.08)]'
                  : 'bg-[#F5F5F5] text-[#111111] border-black/10'
              }`}
            >
              {/* Clean Status Strip (Zero Inside Switcher Pills) */}
              <div
                className={`flex items-center justify-between gap-2 px-5 py-3.5 border-b transition-colors duration-500 ${
                  isUnified
                    ? 'bg-white border-black/10'
                    : 'bg-[#ECEAE4] border-black/10'
                }`}
              >
                <div className="flex items-center gap-2 font-mono text-[11px]">
                  <span
                    className={`w-2 h-2 rounded-full transition-colors ${
                      isUnified ? 'bg-emerald-500' : 'bg-red-500 animate-pulse'
                    }`}
                  />
                  <span className="text-black/80 font-semibold">
                    {isUnified
                      ? 'Unified Studio Ops · All Channels Synced'
                      : '4 Siloed Tools · 19 Unassigned Follow-ups'}
                  </span>
                </div>
                <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-wider text-black/45">
                  {isUnified ? 'Stage 02 · Single Source' : 'Stage 01 · Fragmented'}
                </span>
              </div>

              {/* Synchronized Morphing Stage */}
              <div className="relative p-3.5 sm:p-6 min-h-[430px] sm:min-h-[385px] overflow-hidden">
                {/* Subtle Chaos Dotted Surface fading out into pure White */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    opacity: 'var(--nf)',
                    backgroundImage: 'radial-gradient(rgba(17,17,17,0.085) 1px, transparent 1px)',
                    backgroundSize: '18px 18px'
                  }}
                />

                {/* LAYER 1: 4 SILOED CARDS CONVERGING RADIALLY INWARD */}
                <div
                  style={{
                    opacity: 'var(--co)',
                    pointerEvents: isUnified ? 'none' : 'auto'
                  }}
                  className="relative z-10 h-full flex flex-col justify-between gap-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4 pt-1">
                    {/* Card 1: Chat Voice Note */}
                    <div
                      style={{
                        '--rot0': '-1.3deg',
                        transform:
                          'translate3d(calc(var(--m) * var(--dx)), calc(var(--m) * var(--dy)), 0) rotate(calc((1 - var(--m)) * var(--rot0))) scale(calc(1 - var(--m) * 0.16))'
                      }}
                      className="max-sm:[--dx:0px] max-sm:[--dy:95px] sm:[--dx:115px] sm:[--dy:52px] relative bg-white rounded-2xl border border-black/15 shadow-md will-change-transform"
                    >
                      <span
                        style={{ opacity: 'var(--nf)' }}
                        className="absolute -top-2 right-3 px-2 py-0.5 rounded-full bg-red-600 text-white font-mono text-[9px] font-bold shadow"
                      >
                        14 UNREAD
                      </span>
                      <div className="bg-[#075E54] text-white px-3 py-1.5 sm:py-2 rounded-t-2xl flex items-center justify-between font-mono text-[10px]">
                        <span className="flex items-center gap-1.5 font-semibold">
                          <MessageCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#25D366]" /> Chat · Bridal Group
                        </span>
                        <span className="opacity-75">11:42 PM</span>
                      </div>
                      <div className="p-2.5 sm:p-3 bg-[#EFEAE2] rounded-b-2xl">
                        <div className="bg-[#DCF8C6] text-[#111111] p-2 sm:p-2.5 rounded-xl rounded-tl-none shadow-sm space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#128C7E] text-white flex items-center justify-center shrink-0">
                              <Mic className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                            </span>
                            <div className="flex items-center gap-0.5 flex-1">
                              {[3, 5, 2, 6, 4, 3, 6, 5, 2, 4, 3, 5].map((h, i) => (
                                <span
                                  key={i}
                                  className="w-1 rounded-full bg-[#075E54]/55"
                                  style={{ height: `${h * 2}px` }}
                                />
                              ))}
                            </div>
                            <span className="font-mono text-[9px] text-black/60">0:48</span>
                          </div>
                          <p className="text-[11px] leading-snug font-medium">
                            “24 Surat exhibition buyers asked for pricing—did anyone reply?”
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Card 2: Broken Excel */}
                    <div
                      style={{
                        '--rot0': '1.8deg',
                        transform:
                          'translate3d(calc(var(--m) * var(--dx)), calc(var(--m) * var(--dy)), 0) rotate(calc((1 - var(--m)) * var(--rot0))) scale(calc(1 - var(--m) * 0.16))'
                      }}
                      className="max-sm:[--dx:0px] max-sm:[--dy:30px] sm:[--dx:-115px] sm:[--dy:52px] relative bg-white rounded-2xl border border-red-400/50 shadow-md will-change-transform"
                    >
                      <span
                        style={{ opacity: 'var(--nf)' }}
                        className="absolute -top-2 right-3 px-2 py-0.5 rounded-full bg-amber-300 text-black font-mono text-[9px] font-bold border border-black/15 shadow"
                      >
                        Which file?!
                      </span>
                      <div className="bg-[#1D6F42] text-white px-3 py-1.5 sm:py-2 rounded-t-2xl flex items-center justify-between font-mono text-[10px]">
                        <span className="flex items-center gap-1.5 font-semibold truncate">
                          <FileSpreadsheet className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> Orders_FINAL_v4.xlsx
                        </span>
                        <span className="text-red-200 font-bold">#REF!</span>
                      </div>
                      <div className="p-2 sm:p-2.5 font-mono text-[10px]">
                        <div className="grid grid-cols-3 border border-black/15 rounded-lg overflow-hidden text-center">
                          <span className="bg-black/5 p-1 sm:p-1.5 font-bold border-b border-r border-black/10">SKU</span>
                          <span className="bg-black/5 p-1 sm:p-1.5 font-bold border-b border-r border-black/10">Owner</span>
                          <span className="bg-black/5 p-1 sm:p-1.5 font-bold border-b border-black/10">Total</span>
                          <span className="p-1 sm:p-1.5 border-r border-black/10 text-black/80">SKU-04</span>
                          <span className="p-1 sm:p-1.5 border-r border-black/10 bg-amber-100 text-amber-800 font-semibold">???</span>
                          <span className="p-1 sm:p-1.5 bg-red-100 text-red-700 font-bold">#REF!</span>
                        </div>
                      </div>
                    </div>

                    {/* Card 3: Stale Email Thread */}
                    <div
                      style={{
                        '--rot0': '1.2deg',
                        transform:
                          'translate3d(calc(var(--m) * var(--dx)), calc(var(--m) * var(--dy)), 0) rotate(calc((1 - var(--m)) * var(--rot0))) scale(calc(1 - var(--m) * 0.16))'
                      }}
                      className="max-sm:[--dx:0px] max-sm:[--dy:-30px] sm:[--dx:115px] sm:[--dy:-52px] relative bg-white rounded-2xl border border-black/15 border-t-[3px] border-t-[#EA4335] shadow-md p-2.5 sm:p-3 space-y-1 will-change-transform"
                    >
                      <div className="flex items-center justify-between font-mono text-[10px]">
                        <span className="flex items-center gap-1.5 font-bold text-[#EA4335]">
                          <Mail className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> Email · 9 CC replies
                        </span>
                        <span
                          style={{ opacity: 'var(--nf)' }}
                          className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 font-bold text-[9px]"
                        >
                          2d stale
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-black leading-tight">
                        Fwd: Re: Urgent vendor invoice &amp; fabric sample approval
                      </p>
                      <p className="hidden sm:block text-[11px] text-black/60 leading-snug">
                        “Thought you approved this on Tuesday—production is paused.”
                      </p>
                    </div>

                    {/* Card 4: Missed Calls Log */}
                    <div
                      style={{
                        '--rot0': '-1.8deg',
                        transform:
                          'translate3d(calc(var(--m) * var(--dx)), calc(var(--m) * var(--dy)), 0) rotate(calc((1 - var(--m)) * var(--rot0))) scale(calc(1 - var(--m) * 0.16))'
                      }}
                      className="max-sm:[--dx:0px] max-sm:[--dy:-95px] sm:[--dx:-115px] sm:[--dy:-52px] relative bg-[#18191F] text-white rounded-2xl border border-red-500/40 shadow-lg p-2.5 sm:p-3.5 space-y-1.5 will-change-transform"
                    >
                      <div className="flex items-center justify-between font-mono text-[10px]">
                        <span
                          style={{ opacity: 'var(--nf)' }}
                          className="flex items-center gap-1.5 text-red-400 font-bold"
                        >
                          <PhoneMissed className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> 3 MISSED CALLS
                        </span>
                        <span className="text-white/45">6:14 PM</span>
                      </div>
                      <div>
                        <p className="font-mono text-xs font-semibold text-white">
                          +91 98204 •••12
                        </p>
                        <p className="text-[11px] text-white/65 mt-0.5">
                          Courier pickup or bridal client? Zero callback note.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div
                    style={{ opacity: 'var(--nf)' }}
                    className="p-3 rounded-2xl bg-[#FAF8F4] border border-black/10 flex flex-wrap items-center justify-between gap-2"
                  >
                    <span className="font-mono text-[11px] text-black/70">
                      Zero shared accountability when work spans four isolated apps.
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-black/45">
                      Scroll to merge ↓
                    </span>
                  </div>
                </div>

                {/* LAYER 2: CLEAN WHITE UNIFIED WORKSPACE UNFOLDING OUT OF CONVERGED CORE */}
                <div
                  style={{
                    opacity: 'var(--uo)',
                    pointerEvents: isUnified ? 'auto' : 'none'
                  }}
                  className="absolute inset-0 z-20 p-3.5 sm:p-6 bg-white flex flex-col justify-start space-y-3 sm:space-y-4 overflow-y-auto"
                >
                  <div className="space-y-2.5 sm:space-y-3">
                    <div className="grid grid-cols-12 px-2.5 sm:px-3 pb-2 border-b border-black/10 font-mono text-[10px] uppercase tracking-wider text-black/45">
                      <span className="col-span-3 sm:col-span-2">Source</span>
                      <span className="col-span-5 sm:col-span-7">Task &amp; Owner</span>
                      <span className="col-span-4 sm:col-span-3 text-right">Live Stage</span>
                    </div>

                    <div className="space-y-2">
                      {unifiedItems.map((item, idx) => {
                        const stageInfo = rowStages[item.stage];
                        const spreadY = (1.5 - idx) * 26;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => advanceUnifiedRow(item.id)}
                            style={{
                              transform: `translate3d(0, calc((1 - var(--uo)) * ${spreadY}px), 0) scale(calc(0.94 + var(--uo) * 0.06))`
                            }}
                            className="w-full text-left grid grid-cols-12 items-center gap-2 p-2.5 sm:p-3 rounded-2xl bg-[#FAFAFA] hover:bg-[#F2F3F5] border border-black/10 transition-colors cursor-pointer group will-change-transform"
                          >
                            <div className="col-span-3 sm:col-span-2">
                              <span
                                className={`inline-block px-2 py-0.5 rounded-md border font-mono text-[10px] font-semibold whitespace-nowrap ${item.channelBg}`}
                              >
                                {item.channel}
                              </span>
                            </div>

                            <div className="col-span-5 sm:col-span-7 min-w-0">
                              <p className="text-xs sm:text-sm font-medium text-[#111111] truncate">
                                {item.title}
                              </p>
                              <span className="font-mono text-[10px] text-black/50 block">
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
                  </div>

                  <div className="pt-3 flex items-center justify-between gap-2 border-t border-black/10 font-mono text-[11px] text-black/60">
                    <span className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Interactive cockpit: click any task to advance stage
                    </span>
                    <span className="hidden sm:inline text-[10px] uppercase tracking-wider text-black/40">
                      4 → 1 Synchronized
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ==========================================================
            SHOWCASE 03: MODERN PRETTY TEMPLATE VS CONVERSION ARCHITECTURE
           ========================================================== */}
        <div id="showcase-web" className="space-y-10 border-t border-black/10 pt-14 sm:pt-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <span className="font-mono text-xs text-black/45 block">
                03 · Conversion Web &amp; Storefronts
              </span>
              <h3 className="font-inter text-2xl sm:text-4xl font-semibold tracking-tight leading-tight">
                Modern Pretty Template vs. Conversion Architecture
              </h3>
              <p className="text-sm text-black/65 leading-relaxed">
                Modern templates no longer look broken—they pass a 2-second aesthetic glance cleanly, yet still leak undecided buyers through buried proof, late shipping math, and dead-end forms.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="inline-flex rounded-full p-1 bg-[#F5F5F5] border border-black/10 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setWebMode('d2c');
                  }}
                  className={`px-3.5 py-1.5 rounded-full transition-colors cursor-pointer ${
                    webMode === 'd2c' ? 'bg-black text-white font-semibold' : 'text-black/65 hover:text-black'
                  }`}
                >
                  D2C Product Page
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setWebMode('service');
                  }}
                  className={`px-3.5 py-1.5 rounded-full transition-colors cursor-pointer ${
                    webMode === 'service' ? 'bg-black text-white font-semibold' : 'text-black/65 hover:text-black'
                  }`}
                >
                  Service / Brand Site
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">

            {/* LEFT: MODERN PRETTY TEMPLATE */}
            <div className="rounded-[26px] bg-[#F5F5F5] border border-black/10 p-5 sm:p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="font-mono text-xs font-semibold text-black/75">
                    Modern Pretty Template
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 font-mono text-[10px] font-semibold">
                    Looks Polished · Leaks Intent
                  </span>
                </div>

                <div className="rounded-2xl bg-white border border-black/10 overflow-hidden shadow-sm">
                  <div className="px-3.5 py-2 bg-[#F8F8F7] border-b border-black/10 flex items-center justify-between font-mono text-[10px] text-black/50">
                    <span>clean-template.com</span>
                    <span>{webMode === 'd2c' ? 'Bag (0)' : 'Menu'}</span>
                  </div>

                  {webMode === 'd2c' ? (
                    <div className="p-4 sm:p-5 space-y-4">
                      <div className="grid grid-cols-12 gap-4 items-center">
                        <div className="col-span-5">
                          <div className="relative rounded-xl overflow-hidden border border-black/10 aspect-[4/5]">
                            <img
                              src="/images/cat_lipstick_before.jpg"
                              alt="Standard catalog angle"
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute bottom-2 left-2 right-2 text-center px-1.5 py-0.5 rounded bg-black/75 text-white font-mono text-[9px]">
                              Studio shot only
                            </span>
                          </div>
                        </div>
                        <div className="col-span-7 space-y-2.5">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-black/40 block">
                            AW26 SIGNATURE
                          </span>
                          <h4 className="font-instrument text-2xl text-black leading-tight">
                            Velvet Rouge Lipstick
                          </h4>
                          <p className="font-mono text-xs text-black/70">
                            ₹1,450 · Taxes &amp; shipping calculated at step 3
                          </p>
                          <div className="pt-1">
                            <span className="inline-block px-4 py-2 rounded-full bg-black text-white font-mono text-[11px] opacity-85">
                              Add to Bag
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2 pt-3 border-t border-black/10 text-xs">
                        <div className="flex items-start gap-2 text-amber-900 bg-amber-50 border border-amber-200/80 rounded-xl p-2.5">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                          <span>
                            <strong>Leak 01 · Unanswered proof gap:</strong> No on-skin wear clip or daylight tone comparison—unsure buyers close tab to “think”.
                          </span>
                        </div>
                        <div className="flex items-start gap-2 text-red-900 bg-red-50 border border-red-200/80 rounded-xl p-2.5">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-600" />
                          <span>
                            <strong>Leak 02 · Late checkout shock:</strong> Hiding courier ETA, COD eligibility &amp; fees until billing forces 3-step abandonment.
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 sm:p-5 space-y-4">
                      <div className="rounded-xl bg-[#FAFAFA] border border-black/10 p-4 space-y-2">
                        <span className="font-mono text-[10px] uppercase tracking-widest text-black/40">
                          DIGITAL ATELIER
                        </span>
                        <h4 className="font-instrument text-2xl text-black leading-snug">
                          Crafting timeless digital experiences for visionary brands.
                        </h4>
                        <p className="text-xs text-black/55">
                          Book a discovery call and our team will respond in 3–5 business days.
                        </p>
                        <div className="pt-1 flex gap-2">
                          <span className="px-3.5 py-1.5 rounded-full bg-black text-white font-mono text-[10px]">
                            Submit Inquiry Form
                          </span>
                          <span className="px-3.5 py-1.5 rounded-full border border-black/15 text-black/60 font-mono text-[10px]">
                            View Static Deck
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2 pt-1 text-xs">
                        <div className="flex items-start gap-2 text-amber-900 bg-amber-50 border border-amber-200/80 rounded-xl p-2.5">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                          <span>
                            <strong>Leak 01 · Zero specificity in 5s:</strong> Poetic fluff fails to state what commercial problem you actually solve or for whom.
                          </span>
                        </div>
                        <div className="flex items-start gap-2 text-red-900 bg-red-50 border border-red-200/80 rounded-xl p-2.5">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-600" />
                          <span>
                            <strong>Leak 02 · Cold form bottleneck:</strong> High-intent founders drop off before filling 7 blank fields without pricing expectations.
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-black/10 font-mono text-[11px] text-black/60 flex flex-wrap justify-between gap-2">
                <span>✓ Passes visual drip</span>
                <span className="text-red-700 font-semibold">✗ Fails buyer hesitation &amp; proof</span>
              </div>
            </div>

            {/* RIGHT: CONVERSION ARCHITECTURE */}
            <div className="rounded-[26px] bg-[#111114] text-white border border-black p-5 sm:p-6 flex flex-col justify-between shadow-2xl">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="font-mono text-xs font-semibold text-white">
                    Conversion Architecture
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Objections Cleared On-Screen
                  </span>
                </div>

                <div className="rounded-2xl bg-[#1A1C23] border border-white/15 overflow-hidden">
                  <div className="px-3.5 py-2 bg-[#22252E] border-b border-white/10 flex items-center justify-between font-mono text-[10px] text-white/75">
                    <span>{webMode === 'd2c' ? 'yourbrand.in/velvet-rouge' : 'yourbrand.in/sprints'}</span>
                    <span className="flex items-center gap-1 text-emerald-300 font-semibold">
                      <ShoppingBag className="w-3 h-3" /> {webMode === 'd2c' ? `Bag (${bagCount})` : 'Instant Scope'}
                    </span>
                  </div>

                  {webMode === 'd2c' ? (
                    <div className="p-4 sm:p-5 space-y-4">
                      <div className="grid grid-cols-12 gap-4 items-center">
                        <div className="col-span-5 space-y-2">
                          <div className="relative rounded-xl overflow-hidden border border-white/15 aspect-[4/5] bg-black">
                            <img
                              src={proofView === 'editorial' ? '/images/cat_lipstick_after.jpg' : '/images/cat_lipstick_before.jpg'}
                              alt="Product proof view"
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/75 text-emerald-300 font-mono text-[9px] font-semibold">
                              {proofView === 'editorial' ? 'On-Skin Finish' : 'True Packshot'}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-white/10 font-mono text-[9px]">
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.playClick();
                                setProofView('editorial');
                              }}
                              className={`py-1 rounded-md cursor-pointer transition-colors ${
                                proofView === 'editorial' ? 'bg-white text-black font-bold' : 'text-white/65 hover:text-white'
                              }`}
                            >
                              On Model
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.playClick();
                                setProofView('raw');
                              }}
                              className={`py-1 rounded-md cursor-pointer transition-colors ${
                                proofView === 'raw' ? 'bg-white text-black font-bold' : 'text-white/65 hover:text-white'
                              }`}
                            >
                              Raw Shade
                            </button>
                          </div>
                        </div>

                        <div className="col-span-7 space-y-3">
                          <div>
                            <span className="font-mono text-[10px] text-emerald-300 uppercase block">
                              ZERO-SURPRISE DECISION STACK
                            </span>
                            <h4 className="font-instrument text-2xl text-white leading-tight mt-0.5">
                              Velvet Rouge · {selectedShade.label}
                            </h4>
                          </div>

                          <div className="flex items-center gap-2">
                            {D2C_SHADES.map((sh) => {
                              const isSel = selectedShade.id === sh.id;
                              return (
                                <button
                                  key={sh.id}
                                  type="button"
                                  onClick={() => {
                                    soundEngine.playClick();
                                    setSelectedShade(sh);
                                  }}
                                  aria-label={sh.label}
                                  className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                                    isSel ? 'ring-2 ring-white scale-110' : 'opacity-70 hover:opacity-100'
                                  }`}
                                  style={{ backgroundColor: sh.swatch }}
                                />
                              );
                            })}
                            <span className="font-mono text-[10px] text-white/60 ml-1">
                              Warm-neutral friendly
                            </span>
                          </div>

                          <div className="p-2.5 rounded-xl bg-white/[0.06] border border-white/10 font-mono text-[11px] space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-white font-bold">₹1,450 Total</span>
                              <span className="text-emerald-300">No extra fees</span>
                            </div>
                            <p className="text-[10px] text-white/60">
                              Ships in 24h (Mumbai) · Free UPI &amp; COD · 7-day swap
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2 pt-0.5">
                            <button
                              type="button"
                              onClick={handleQuickAdd}
                              className="px-3.5 py-2 rounded-full bg-emerald-400 hover:bg-emerald-300 text-black font-mono text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <ArrowRightCircle className="w-3.5 h-3.5" />
                              <span>{addedFlash ? 'Added · Express UPI Ready!' : `Quick Add (${bagCount})`}</span>
                            </button>
                            <a
                              href="#project"
                              onClick={() => soundEngine.playClick()}
                              className="px-3 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white font-mono text-[10px] flex items-center gap-1"
                            >
                              <MessageCircle className="w-3 h-3 text-emerald-300" /> Ask Shade
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 sm:p-5 space-y-4">
                      <div className="space-y-1.5">
                        <span className="font-mono text-[10px] text-emerald-300 uppercase block">
                          PLAYABLE SCOPE TRIAGE
                        </span>
                        <h4 className="font-instrument text-2xl text-white leading-tight">
                          Pick the exact friction slowing down growth right now:
                        </h4>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {SERVICE_BOTTLENECKS.map((b) => {
                          const active = servicePick.id === b.id;
                          return (
                            <button
                              key={b.id}
                              type="button"
                              onClick={() => {
                                soundEngine.playClick();
                                setServicePick(b);
                              }}
                              className={`px-3 py-1.5 rounded-full font-mono text-[11px] cursor-pointer transition-colors border ${
                                active
                                  ? 'bg-emerald-400 text-black border-emerald-300 font-bold'
                                  : 'bg-white/5 text-white/75 border-white/15 hover:text-white'
                              }`}
                            >
                              {b.pill}
                            </button>
                          );
                        })}
                      </div>

                      <div className="p-3.5 rounded-xl bg-white/[0.06] border border-white/15 space-y-2">
                        <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                          <span className="text-white/55">Recommended Sprint</span>
                          <span className="text-emerald-300 font-bold">{servicePick.floor}</span>
                        </div>
                        <p className="text-xs sm:text-sm text-white/90 font-medium">
                          {servicePick.outcome}
                        </p>
                        <div className="pt-1">
                          <a
                            href="#project"
                            onClick={() => soundEngine.playCoin()}
                            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-black hover:bg-emerald-300 font-mono text-[11px] font-bold transition-colors"
                          >
                            <span>Lock This Sprint in 24h</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/10 font-mono text-[11px] text-emerald-300 flex flex-wrap justify-between gap-2">
                <span>✓ Proof + price upfront in 3 sec</span>
                <span>✓ Pre-filled WhatsApp / Express flow</span>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
