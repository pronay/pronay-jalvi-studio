import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  FileSpreadsheet,
  Sparkles,
  ShoppingBag,
  MessageCircle,
  CheckCircle2,
  ArrowRightCircle,
  Mail,
  PhoneMissed,
  RotateCcw,
  Mic,
  AlertTriangle,
  ShieldCheck
} from 'lucide-react';
import { soundEngine } from '../../v2/utils/soundEngine';

const initialUnifiedItems = [
  {
    id: 'u1',
    channel: 'Chat Lead',
    channelBg: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    title: '24 Exhibition Stall Leads · Send Catalog',
    owner: 'Riya · Sales',
    stage: 0
  },
  {
    id: 'u2',
    channel: 'Orders Sheet',
    channelBg: 'bg-teal-500/15 text-teal-300 border-teal-400/30',
    title: 'Bridal Order SKU-04 Dispatch Sheet',
    owner: 'Karan · Fulfillment',
    stage: 1
  },
  {
    id: 'u3',
    channel: 'Email CC',
    channelBg: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
    title: 'Vendor Invoice & Fabric Sample Sign-off',
    owner: 'Pronay · Studio',
    stage: 1
  },
  {
    id: 'u4',
    channel: 'Callback Log',
    channelBg: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    title: 'Return Call: +91 98204 •••12 (Courier / Client)',
    owner: 'Ops Desk',
    stage: 2
  }
];

const rowStages = [
  { label: 'Needs Owner', pill: 'bg-amber-500/20 text-amber-300 border-amber-400/30' },
  { label: 'In Progress', pill: 'bg-sky-500/20 text-sky-300 border-sky-400/30' },
  { label: 'Resolved ✓', pill: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30' }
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

export default function WorkShowcaseV33({ activeTrack, onSelectTrack, onNavigateSection }) {
  // Showcase 02: Disconnected 4-App Desk <-> Calm Unified Workspace
  const [opsView, setOpsView] = useState('chaos');
  const [unifiedItems, setUnifiedItems] = useState(initialUnifiedItems);

  // Showcase 03: Modern Pretty Template vs Conversion Architecture
  const [webMode, setWebMode] = useState('d2c'); // 'd2c' | 'service'
  const [proofView, setProofView] = useState('editorial'); // 'editorial' | 'raw'
  const [selectedShade, setSelectedShade] = useState(D2C_SHADES[0]);
  const [bagCount, setBagCount] = useState(1);
  const [addedFlash, setAddedFlash] = useState(false);
  const [servicePick, setServicePick] = useState(SERVICE_BOTTLENECKS[0]);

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
    <section id="work" className="bg-white text-[#111111] py-24 sm:py-32">
      <div className="max-w-6xl mx-auto px-5 sm:px-10">

        {/* Clean Work Header — AI Shoots links cleanly up to 3D Archive without repeating it */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 mb-16 border-b border-black/10">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-black/45 block mb-3">
              SYSTEMS &amp; CONVERSION ARCHITECTURE
            </span>
            <h2 className="font-inter text-4xl sm:text-5xl font-semibold tracking-[-0.03em] leading-tight">
              Built to convert.{' '}
              <span className="font-instrument italic font-normal text-black/80">
                Structured to scale.
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-2 shrink-0">
            {[
              { id: 'brand', label: 'AI Shoots', target: 'atelier-envelope', up: true },
              { id: 'product', label: 'Ops Cockpit', target: 'showcase-ops', up: false },
              { id: 'web', label: 'Conversion Web', target: 'showcase-web', up: false }
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSelectTrack(pill.id);
                  if (onNavigateSection) {
                    onNavigateSection(pill.target);
                  } else {
                    document.getElementById(pill.target)?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className={`px-4 py-1.5 rounded-full font-mono text-xs whitespace-nowrap inline-flex items-center gap-1 transition-colors cursor-pointer ${
                  activeTrack === pill.id
                    ? 'bg-black text-white font-semibold'
                    : 'bg-[#F5F5F5] text-black/65 hover:bg-black/10 hover:text-black'
                }`}
              >
                <span>{pill.label}</span>
                {pill.up && <ArrowUp className="w-3 h-3" />}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-24 sm:space-y-32">

          {/* ==========================================================
              SHOWCASE 02: DISCONNECTED DESK -> CALM OPERATIONS COCKPIT
             ========================================================== */}
          <div id="showcase-ops" className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl space-y-3">
                <span className="font-mono text-xs text-black/45 block">
                  02 · Custom Operations Software
                </span>
                <h3 className="font-inter text-2xl sm:text-4xl font-semibold tracking-tight leading-tight">
                  Four fragmented channels. One single source of truth.
                </h3>
                <p className="text-sm text-black/65 leading-relaxed">
                  Growing teams quietly lose orders between chat groups, broken inventory sheets, approval emails, and missed calls. Switch into Calm System and click any task row to update ownership live.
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
                  1. Disconnected Desk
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
                  <span>2. Calm Workspace</span>
                </button>
              </div>
            </div>

            <div
              className={`rounded-[28px] overflow-hidden border transition-all duration-500 ${
                opsView === 'chaos'
                  ? 'bg-[#F5F5F5] text-[#111111] border-black/10'
                  : 'bg-[#111114] text-white border-black shadow-2xl'
              }`}
            >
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
                      ? '4 Siloed Tools · 19 Unassigned Follow-ups'
                      : 'Unified Studio Ops · All Channels Synced'}
                  </span>
                </div>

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
                    Siloed (4)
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
                    Unified (1)
                  </button>
                </div>
              </div>

              <div className="p-4 sm:p-6 min-h-[340px] flex flex-col justify-between">
                {opsView === 'chaos' ? (
                  <div
                    className="space-y-5"
                    style={{
                      backgroundImage: 'radial-gradient(rgba(17,17,17,0.08) 1px, transparent 1px)',
                      backgroundSize: '18px 18px'
                    }}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 pt-2 pb-1">
                      {/* Chat Voice Note */}
                      <div className="relative bg-white rounded-2xl border border-black/15 shadow-md -rotate-1 hover:rotate-0 hover:z-20 transition-transform overflow-visible">
                        <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full bg-red-600 text-white font-mono text-[9px] font-bold shadow">
                          14 UNREAD
                        </span>
                        <div className="bg-[#075E54] text-white px-3 py-2 rounded-t-2xl flex items-center justify-between font-mono text-[10px]">
                          <span className="flex items-center gap-1.5 font-semibold">
                            <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" /> Chat · Bridal Group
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
                              “24 Surat exhibition buyers asked for pricing—did anyone reply?”
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Broken Spreadsheet */}
                      <div className="relative bg-white rounded-2xl border border-red-400/50 shadow-md rotate-2 hover:rotate-0 hover:z-20 transition-transform sm:translate-y-2">
                        <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full bg-amber-300 text-black font-mono text-[9px] font-bold border border-black/15 shadow">
                          Which file?!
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

                      {/* Stale Email Chain */}
                      <div className="relative bg-white rounded-2xl border border-black/15 border-t-[3px] border-t-[#EA4335] shadow-md rotate-1 hover:rotate-0 hover:z-20 transition-transform p-3 space-y-1.5">
                        <div className="flex items-center justify-between font-mono text-[10px]">
                          <span className="flex items-center gap-1.5 font-bold text-[#EA4335]">
                            <Mail className="w-3.5 h-3.5" /> Email · 9 CC replies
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

                      {/* Missed Phone Log */}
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
                            Unknown caller: Courier pickup or bridal client? Zero callback note.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#FAF8F4] border border-black/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <span className="font-mono text-[11px] text-black/75">
                        Zero shared context when accountability lives in four tabs.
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
                        <span>Unify Into 1 Workspace →</span>
                      </button>
                    </div>
                  </div>
                ) : (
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
                        <CheckCircle2 className="w-3.5 h-3.5" /> Interactive cockpit: click any task to advance status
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
                        <span>View Siloed State</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ==========================================================
              SHOWCASE 03: MODERN PRETTY TEMPLATE VS CONVERSION ARCHITECTURE
             ========================================================== */}
          <div id="showcase-web" className="space-y-10">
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

              {/* LEFT: MODERN PRETTY TEMPLATE (SLEEK SURFACE, QUIET REVENUE LEAKS) */}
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

                  {/* Polished Yet Passive Template Preview */}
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

                        {/* Hidden Conversion Friction Annotations */}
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

              {/* RIGHT: CONVERSION ARCHITECTURE (INTERACTIVE OBJECTION SOLVER) */}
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

                            {/* Playable Shade Selector */}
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

                            {/* Transparent Pricing + Dispatch Callout */}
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
      </div>
    </section>
  );
}
