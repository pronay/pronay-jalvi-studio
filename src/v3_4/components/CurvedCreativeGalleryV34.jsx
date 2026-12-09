import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  X,
  Film,
  MoveHorizontal,
  ArrowUpRight,
  Sparkles,
  Volume2,
  VolumeX
} from 'lucide-react';
import { v34Cases } from '../data/v34Data';
import { soundEngine } from '../../v2/utils/soundEngine';
import { guideDone } from '../utils/guideV34';

const CASES = v34Cases;

function wrapDelta(idx, floatCenter, total) {
  let d = idx - floatCenter;
  while (d > total / 2) d -= total;
  while (d < -total / 2) d += total;
  return d;
}

function createCurvedCardGeometry(width, height, radius = 4.6) {
  const geo = new THREE.PlaneGeometry(width, height, 20, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const theta = x / radius;
    pos.setX(i, Math.sin(theta) * radius);
    pos.setZ(i, (Math.cos(theta) - 1) * radius);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function drawCardPlaceholder(ctx, w, h, idx, item) {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#17181E');
  grad.addColorStop(1, '#0D0E12');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.font = '600 22px monospace';
  ctx.fillText(`0${idx + 1} / CAMPAIGN`, 28, 48);

  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = '500 28px sans-serif';
  ctx.fillText(item.category.split('&')[0].trim(), 28, h - 40);
}

function drawCoverImageToCanvas(ctx, img, w, h) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);

  const vig = ctx.createLinearGradient(0, h * 0.62, 0, h);
  vig.addColorStop(0, 'rgba(5,5,6,0)');
  vig.addColorStop(1, 'rgba(5,5,6,0.58)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, h * 0.62, w, h * 0.38);

  ctx.strokeStyle = 'rgba(0,0,0,0.14)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);
}

function FullCaseExperienceOverlay({ initialIdx, onClose, onBookShoot, onMediaAudioChange }) {
  const [caseIdx, setCaseIdx] = useState(initialIdx);
  const [sliderPos, setSliderPos] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [scrollProg, setScrollProg] = useState(0);

  useEffect(() => {
    onMediaAudioChange?.(!videoMuted);
    return () => onMediaAudioChange?.(false);
  }, [videoMuted, onMediaAudioChange]);

  const scrollContainerRef = useRef(null);
  const sliderRef = useRef(null);

  const current = CASES[caseIdx] || CASES[0];
  const n = CASES.length;

  const handleRequestClose = useCallback(() => {
    if (typeof window !== 'undefined' && window.history.state?.v34CaseOverlay) {
      window.history.back();
      return;
    }
    onClose();
  }, [onClose]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (typeof window !== 'undefined' && !window.history.state?.v34CaseOverlay) {
      window.history.pushState(
        { ...(window.history.state || {}), v34CaseOverlay: true },
        ''
      );
    }

    const onPopState = () => {
      if (!window.history.state?.v34CaseOverlay) {
        onClose();
      }
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleRequestClose();
      } else if (e.key === 'ArrowRight') {
        setCaseIdx((i) => (i + 1) % n);
      } else if (e.key === 'ArrowLeft') {
        setCaseIdx((i) => (i - 1 + n) % n);
      }
    };

    window.addEventListener('popstate', onPopState);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [n, onClose, handleRequestClose]);

  useEffect(() => {
    setSliderPos(50);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setScrollProg(0);
  }, [caseIdx]);

  const handleOverlayScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    setScrollProg(Math.min(1, Math.max(0, el.scrollTop / max)));
  };

  const moveSlider = (clientX) => {
    if (!sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setSliderPos(Math.round((x / rect.width) * 100));
  };

  const ringRadius = 15;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - scrollProg);

  return (
    <div
      ref={scrollContainerRef}
      onScroll={handleOverlayScroll}
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      data-lenis-prevent
      className="fixed inset-0 z-50 bg-[#F4F2EE] text-[#111111] overflow-y-auto overscroll-contain v32-overlay-enter"
    >
      <header className="sticky top-0 z-30 bg-[#F4F2EE]/85 backdrop-blur-md border-b border-black/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-10 py-3 sm:py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                handleRequestClose();
              }}
              className="px-3 py-1.5 rounded-full bg-white/95 hover:bg-black hover:text-white text-black border border-black/15 font-mono text-[11px] font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
              aria-label="Back to gallery"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-full bg-black text-white shrink-0">
              0{caseIdx + 1} / 0{n}
            </span>
            <span className="hidden sm:inline font-mono text-xs text-black/65 truncate">
              {current.category}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playCoin();
                onBookShoot();
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#111111] hover:bg-emerald-400 hover:text-black text-white font-mono text-[11px] font-semibold cursor-pointer transition-colors"
            >
              <span>Book This Format</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                handleRequestClose();
              }}
              className="p-2 rounded-full bg-black/[0.08] hover:bg-black hover:text-white text-black transition-colors cursor-pointer"
              aria-label="Close sample"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-5 sm:px-10 pt-10 sm:pt-14 pb-28 space-y-14 sm:space-y-20">
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-800 font-semibold border border-emerald-600/20">
              {current.savings}
            </span>
            <span className="text-black/60">⏱ Turnaround: {current.turnaround}</span>
          </div>

          <h2 className="font-instrument text-4xl sm:text-6xl font-normal tracking-tight leading-[1.06] text-[#111111]">
            {current.title}
          </h2>

          <p className="text-base sm:text-lg text-black/70 leading-relaxed max-w-3xl">
            {current.description}
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {current.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-full bg-white border border-black/10 font-mono text-[11px] text-black/70"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-[28px] bg-[#111114] text-white p-5 sm:p-10 shadow-xl grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-6 flex flex-col items-center">
            <div className="relative w-full max-w-[290px] rounded-2xl overflow-hidden bg-black border border-white/15 shadow-2xl">
              <video
                key={current.videoUrl}
                src={current.videoUrl}
                autoPlay
                loop
                muted={videoMuted}
                controls
                playsInline
                onVolumeChange={(e) => {
                  const isMutedNow = e.currentTarget.muted || e.currentTarget.volume === 0;
                  if (isMutedNow !== videoMuted) {
                    setVideoMuted(isMutedNow);
                  }
                }}
                className="w-full h-auto block"
              />
              <button
                type="button"
                onClick={() => setVideoMuted((m) => !m)}
                className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/70 hover:bg-black text-white border border-white/20 font-mono text-[11px] flex items-center gap-1 cursor-pointer"
              >
                {videoMuted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3 text-emerald-400" />}
                <span>{videoMuted ? 'Muted' : 'Audio'}</span>
              </button>
            </div>
            <span className="font-mono text-[11px] text-white/55 mt-3 flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5 text-emerald-400" />
              <span>Uncropped 9:16 Motion Output</span>
            </span>
          </div>

          <div className="md:col-span-6 space-y-5">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-400 block">
              CAMPAIGN DELIVERABLE
            </span>
            <h3 className="font-instrument text-3xl sm:text-4xl font-normal leading-tight text-white">
              One client product sample turned into paid-ad reels &amp; 4K stills.
            </h3>
            <div className="space-y-3 pt-2 border-t border-white/15 font-mono text-xs text-white/75">
              <div className="flex justify-between py-1 border-b border-white/10">
                <span className="text-white/60">Source Sample</span>
                <span className="text-white">{current.beforeLabel}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/10">
                <span className="text-white/60">Campaign Set</span>
                <span className="text-white">{current.afterLabel}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/10">
                <span className="text-white/60">Delivery Speed</span>
                <span className="text-emerald-300 font-semibold">{current.turnaround}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-white/60">Est. saving</span>
                <span className="text-emerald-300 font-semibold">{current.savings}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-black/60 block mb-1">
                SOURCE VS. CAMPAIGN PLATE
              </span>
              <h3 className="font-inter text-xl sm:text-2xl font-semibold tracking-tight">
                Raw Input vs. Final Editorial Output
              </h3>
            </div>
            <span className="font-mono text-xs text-black/55">
              Split: {sliderPos}%
            </span>
          </div>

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
            className="relative aspect-[4/5] sm:aspect-[16/10] w-full rounded-[24px] overflow-hidden select-none touch-none cursor-ew-resize bg-black shadow-xl border border-black/10"
          >
            <img
              src={current.afterImage}
              alt={current.afterLabel}
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              draggable="false"
            />
            <div
              className="absolute inset-0 overflow-hidden pointer-events-none"
              style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
            >
              <img
                src={current.beforeImage}
                alt={current.beforeLabel}
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                draggable="false"
              />
            </div>
            <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/95 text-black font-mono text-[11px] font-semibold shadow">
              {current.beforeLabel}
            </span>
            <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-black/90 text-white font-mono text-[11px] font-semibold shadow">
              {current.afterLabel}
            </span>
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white pointer-events-none"
              style={{ left: `${sliderPos}%` }}
            >
              <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white text-black shadow-xl flex items-center justify-center">
                <MoveHorizontal className="w-4 h-4" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
            <div className="bg-white rounded-2xl p-3.5 border border-black/10 shadow-sm">
              <div className="aspect-[4/5] rounded-xl overflow-hidden bg-black/5 mb-3">
                <img
                  src={current.beforeImage}
                  alt={current.beforeLabel}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="font-mono text-[11px] text-black/60 block">
                INPUT · {current.beforeLabel}
              </span>
            </div>
            <div className="bg-white rounded-2xl p-3.5 border border-black/10 shadow-sm">
              <div className="aspect-[4/5] rounded-xl overflow-hidden bg-black/5 mb-3">
                <img
                  src={current.afterImage}
                  alt={current.afterLabel}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="font-mono text-[11px] text-emerald-700 font-semibold block">
                OUTPUT · {current.afterLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-[24px] bg-white border border-black/10 p-6 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-sm">
          <div className="space-y-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-700 font-semibold block">
              Boutique Showcase Capsule · from ₹16,999 + GST
            </span>
            <h4 className="font-instrument text-2xl sm:text-3xl text-black">
              Launch this format for your next collection in 48 hours.
            </h4>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playCoin();
              onBookShoot();
            }}
            className="px-6 py-3 rounded-full bg-[#111111] hover:bg-emerald-400 hover:text-black text-white font-mono text-xs font-bold flex items-center gap-2 shrink-0 cursor-pointer transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            <span>Start This Brief →</span>
          </button>
        </div>
      </div>

      <div className="sticky bottom-4 sm:bottom-6 z-40 px-4 sm:px-8 max-w-6xl mx-auto pointer-events-none flex items-center justify-between gap-2 pb-2">
        <div
          className="pointer-events-auto w-10 h-10 rounded-full bg-white/95 backdrop-blur-md border border-black/15 shadow-lg flex items-center justify-center shrink-0"
          role="progressbar"
          aria-label="Case scroll progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(scrollProg * 100)}
        >
          <svg viewBox="0 0 36 36" className="w-8 h-8 -rotate-90">
            <circle cx="18" cy="18" r={ringRadius} fill="none" stroke="rgba(0,0,0,0.1)" strokeWidth="2.5" />
            <circle
              cx="18"
              cy="18"
              r={ringRadius}
              fill="none"
              stroke="#111111"
              strokeWidth="2.5"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="pointer-events-auto flex items-center gap-1 p-1 rounded-full bg-[#111114]/95 backdrop-blur-xl text-white border border-white/15 shadow-2xl max-w-[66vw]">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setCaseIdx((i) => (i - 1 + n) % n);
            }}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer shrink-0"
            aria-label="Previous campaign"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="px-2 sm:px-3 font-inter text-xs font-medium truncate">
            {current.title}
          </span>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setCaseIdx((i) => (i + 1) % n);
            }}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer shrink-0"
            aria-label="Next campaign"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            handleRequestClose();
          }}
          className="pointer-events-auto h-10 px-3.5 rounded-full bg-white/95 hover:bg-black hover:text-white text-black backdrop-blur-md border border-black/15 shadow-lg font-mono text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
          aria-label="Close case study"
        >
          <X className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Close</span>
        </button>
      </div>
    </div>
  );
}

const DEMO_PILLS = [
  { id: 'brand', label: 'AI shoots', target: 'atelier-envelope' },
  { id: 'product', label: 'Ops app', target: 'showcase-ops' },
  { id: 'web', label: 'Storefront', target: 'showcase-web' }
];

export default function CurvedCreativeGalleryV34({
  liteMode,
  onNavigateSection,
  onMediaAudioChange
}) {
  const mountRef = useRef(null);
  const targetFloatRef = useRef(0);
  const currentFloatRef = useRef(0);
  const dragStateRef = useRef({ active: false, startX: 0, startY: 0, baseFloat: 0, moved: false });
  const pointerNdcRef = useRef({ x: 0, y: 0 });

  const [activeIdx, setActiveIdx] = useState(0);
  const [openCaseIdx, setOpenCaseIdx] = useState(null);
  useEffect(() => {
    if (openCaseIdx !== null) guideDone('gallery-open');
  }, [openCaseIdx]);
  const [webglFailed, setWebglFailed] = useState(false);

  // Demo pills follow whichever demo you're reading, and dock under the header while you're in them.
  const pillsRef = useRef(null);
  const [activeDemo, setActiveDemo] = useState(DEMO_PILLS[0].id);
  const [dockPills, setDockPills] = useState(false);
  const [headerBottom, setHeaderBottom] = useState(64);

  useEffect(() => {
    let raf = null;
    const update = () => {
      raf = null;
      // Dock under the header while it's showing, at the very top while it's tucked away.
      const header = document.querySelector('header');
      const top = header && header.dataset.hidden !== 'true' ? header.offsetHeight : 0;
      setHeaderBottom(Math.max(0, Math.round(top)));
      const line = top + window.innerHeight * 0.35;
      let current = DEMO_PILLS[0].id;
      DEMO_PILLS.forEach((p) => {
        const el = document.getElementById(p.target);
        if (el && el.getBoundingClientRect().top <= line) current = p.id;
      });
      setActiveDemo(current);
      const pills = pillsRef.current?.getBoundingClientRect();
      const last = document.getElementById(DEMO_PILLS[DEMO_PILLS.length - 1].target)?.getBoundingClientRect();
      setDockPills(!!pills && !!last && pills.bottom < top && last.bottom > top + 140);
    };
    const onScroll = () => {
      if (raf === null) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (raf !== null) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const renderDemoPills = (inert = false) =>
    DEMO_PILLS.map((pill) => (
      <button
        key={pill.id}
        type="button"
        tabIndex={inert ? -1 : 0}
        aria-current={activeDemo === pill.id ? 'true' : undefined}
        onClick={() => {
          soundEngine.playClick();
          if (onNavigateSection) onNavigateSection(pill.target);
          else document.getElementById(pill.target)?.scrollIntoView({ behavior: 'smooth' });
        }}
        className={`min-h-[44px] sm:min-h-[40px] px-4 rounded-full font-mono text-xs whitespace-nowrap transition-colors duration-300 cursor-pointer ${
          activeDemo === pill.id
            ? 'bg-[#111111] text-white font-semibold'
            : 'bg-[#F5F5F5] text-black/65 hover:bg-black/10 hover:text-black'
        }`}
      >
        {pill.label}
      </button>
    ));

  const n = CASES.length;
  const activeCase = CASES[activeIdx] || CASES[0];

  const snapToIndex = useCallback(
    (nextInt) => {
      const cur = targetFloatRef.current;
      const curMod = ((Math.round(cur) % n) + n) % n;
      const nextMod = ((nextInt % n) + n) % n;
      let delta = nextMod - curMod;
      if (delta > n / 2) delta -= n;
      if (delta < -n / 2) delta += n;
      targetFloatRef.current = Math.round(cur) + delta;
      setActiveIdx(nextMod);
    },
    [n]
  );

  useEffect(() => {
    if (liteMode) return;
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglFailed(true);
      return;
    }

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 480;
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 40);
    const updateCamera = (cw) => {
      camera.position.set(0, 0.08, cw < 560 ? 5.95 : 6.7);
      camera.lookAt(0, 0, 0);
    };
    updateCamera(w);

    const radius = 4.6;
    const cardW = 1.95;
    const cardH = 2.52;
    const spacingRad = 0.56;
    let cardGeo;
    try {
      cardGeo = createCurvedCardGeometry(cardW, cardH, radius);
    } catch {
      renderer.dispose();
      setWebglFailed(true);
      return;
    }

    const textures = [];
    const meshes = CASES.map((item, idx) => {
      const canvas = document.createElement('canvas');
      canvas.width = 620;
      canvas.height = 800;
      const ctx = canvas.getContext('2d');
      drawCardPlaceholder(ctx, canvas.width, canvas.height, idx, item);

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      textures.push(tex);

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        drawCoverImageToCanvas(ctx, img, canvas.width, canvas.height);
        tex.needsUpdate = true;
      };
      img.src = item.afterImage;

      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 1,
        side: THREE.DoubleSide
      });

      const mesh = new THREE.Mesh(cardGeo, mat);
      mesh.userData = { index: idx };
      scene.add(mesh);
      return mesh;
    });

    const raycaster = new THREE.Raycaster();

    const handleCanvasClick = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(meshes, false);
      if (hits.length > 0) {
        const hitIdx = hits[0].object.userData.index;
        const curMod = ((Math.round(targetFloatRef.current) % n) + n) % n;
        if (hitIdx === curMod) {
          soundEngine.playStamp();
          setOpenCaseIdx(hitIdx);
        } else {
          soundEngine.playClick();
          snapToIndex(hitIdx);
        }
      }
    };

    const onDomClick = (e) => {
      if (dragStateRef.current.moved) return;
      handleCanvasClick(e.clientX, e.clientY);
    };
    renderer.domElement.addEventListener('click', onDomClick);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const nw = entry.contentRect.width;
        const nh = entry.contentRect.height;
        if (nw > 0 && nh > 0) {
          camera.aspect = nw / nh;
          updateCamera(nw);
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
        }
      }
    });
    resizeObserver.observe(container);

    let onScreen = true;
    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
      },
      { rootMargin: '120px' }
    );
    visibilityObserver.observe(container);

    let animId;
    const startMs = performance.now();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!onScreen) return;
      const t = (performance.now() - startMs) / 1000;

      currentFloatRef.current += (targetFloatRef.current - currentFloatRef.current) * 0.1;
      const centerFloat = currentFloatRef.current;

      const px = pointerNdcRef.current.x;
      const py = pointerNdcRef.current.y;
      camera.position.x += (px * 0.22 - camera.position.x) * 0.06;
      camera.position.y += (0.08 + py * 0.12 - camera.position.y) * 0.06;
      camera.lookAt(0, 0, 0);

      meshes.forEach((mesh, i) => {
        const delta = wrapDelta(i, centerFloat, n);
        const angle = delta * spacingRad;

        mesh.position.x = Math.sin(angle) * radius;
        mesh.position.z = (Math.cos(angle) - 1) * radius;
        mesh.position.y = Math.sin(t * 1.4 + i * 0.9) * 0.035;
        mesh.rotation.y = angle;

        const absDelta = Math.abs(delta);
        const scale = Math.max(0.84, 1.04 - absDelta * 0.12);
        mesh.scale.setScalar(scale);

        const opacity = Math.max(0.28, 1 - absDelta * 0.28);
        mesh.material.opacity = opacity;
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('click', onDomClick);
      cardGeo.dispose();
      textures.forEach((t) => t.dispose());
      meshes.forEach((m) => m.material.dispose());
      renderer.dispose();
    };
  }, [liteMode, n, snapToIndex]);

  const handleStagePointerDown = (e) => {
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      baseFloat: targetFloatRef.current,
      moved: false
    };
  };

  const handleStagePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerNdcRef.current = {
      x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
      y: -((e.clientY - rect.top) / rect.height) * 2 + 1
    };

    const st = dragStateRef.current;
    if (!st.active) return;

    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;
    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
      st.moved = true;
      targetFloatRef.current = st.baseFloat - dx / 220;
      const snappedMod = ((Math.round(targetFloatRef.current) % n) + n) % n;
      setActiveIdx(snappedMod);
    }
  };

  const handleStagePointerUp = () => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    if (dragStateRef.current.moved) guideDone('gallery-swipe');
    targetFloatRef.current = Math.round(targetFloatRef.current);
    const snappedMod = ((targetFloatRef.current % n) + n) % n;
    setActiveIdx(snappedMod);
    setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 60);
  };

  const handleBookFromCase = () => {
    if (typeof window !== 'undefined' && window.history.state?.v34CaseOverlay) {
      const cleaned = { ...window.history.state };
      delete cleaned.v34CaseOverlay;
      window.history.replaceState(cleaned, '');
    }
    setOpenCaseIdx(null);
    if (onNavigateSection) {
      onNavigateSection('project');
    } else {
      document.getElementById('project')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* Once the inline pills scroll away, a copy docks under the header until the last demo ends. */}
      <nav
        aria-label="Demos"
        aria-hidden={!dockPills}
        className={`fixed inset-x-0 z-30 flex justify-center px-4 pointer-events-none transition-all duration-300 ${
          dockPills ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
        }`}
        style={{ top: headerBottom + 8 }}
      >
        <div
          className={`flex gap-1.5 p-1.5 rounded-full bg-white/90 backdrop-blur-md border border-black/10 shadow-[0_8px_24px_rgba(0,0,0,0.12)] ${
            dockPills ? 'pointer-events-auto' : ''
          }`}
        >
          {renderDemoPills(!dockPills)}
        </div>
      </nav>

      <section
        id="work"
        className="relative overflow-x-hidden bg-white text-[#111111] pt-20 sm:pt-28 pb-12 sm:pb-16"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-10">

          {/* Master Work Header & 3 Discipline Index Above All Media */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 mb-12 border-b border-black/10">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-black/60 block mb-3">
                Live demos · try before you hire
              </span>
              <h2 className="reveal font-inter text-4xl sm:text-5xl font-semibold tracking-[-0.03em] leading-tight">
                Don&rsquo;t read a portfolio.{' '}
                <span className="font-instrument italic font-normal text-black/80">
                  Try the work.
                </span>
              </h2>
              <p className="text-sm sm:text-base text-black/70 mt-3 max-w-xl leading-relaxed">
                Three working samples of what I&rsquo;d build for you. Drag, tap and switch views—nothing here is a screenshot.
              </p>
            </div>

            <div ref={pillsRef} className="flex flex-wrap sm:flex-nowrap gap-2 shrink-0">
              {renderDemoPills()}
            </div>
          </div>

          {/* Showcase 01: AI Campaign Archive on White Museum Tray */}
          <div id="atelier-envelope" className="space-y-7">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="font-mono text-xs text-black/60 block mb-2">
                  01 · AI shoot demo
                </span>
                <p className="text-sm text-black/70 max-w-xl leading-relaxed">
                  Sample campaigns made from plain packshots. Drag through them, then open one to compare the input photo with the final stills and 9:16 reel.
                </p>
              </div>

              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="px-3 py-1 rounded-full bg-[#F5F5F5] border border-black/10 text-emerald-700 font-semibold">
                  0{activeIdx + 1} / 0{n}
                </span>
                <span className="hidden sm:inline text-black/65">
                  {activeCase.category}
                </span>
              </div>
            </div>

            <div className="-mx-5 sm:mx-0 bg-transparent sm:bg-[#F5F5F5] sm:rounded-[28px] sm:border sm:border-black/10 overflow-hidden py-2 sm:py-8">
              {liteMode || webglFailed ? (
                <div className="max-w-5xl w-full mx-auto px-5 py-4 flex items-center justify-center gap-4 overflow-x-auto">
                  {CASES.map((item, idx) => {
                    const isCurrent = idx === activeIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          if (isCurrent) {
                            soundEngine.playStamp();
                            setOpenCaseIdx(idx);
                          } else {
                            soundEngine.playClick();
                            setActiveIdx(idx);
                          }
                        }}
                        className={`shrink-0 w-52 sm:w-64 rounded-2xl overflow-hidden border transition-all cursor-pointer ${
                          isCurrent
                            ? 'scale-105 border-black shadow-xl opacity-100'
                            : 'scale-90 border-black/15 opacity-60 hover:opacity-90'
                        }`}
                      >
                        <div className="aspect-[3/4] relative bg-black/5">
                          <img
                            src={item.afterImage}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div
                  data-guide="gallery-swipe"
                  onPointerDown={handleStagePointerDown}
                  onPointerMove={handleStagePointerMove}
                  onPointerUp={handleStagePointerUp}
                  onPointerCancel={handleStagePointerUp}
                  style={{ touchAction: 'pan-y' }}
                  className="relative w-full h-[305px] sm:h-[430px] cursor-grab active:cursor-grabbing select-none"
                >
                  <div ref={mountRef} className="w-full h-full" />
                  <div
                    aria-hidden="true"
                    className="sm:hidden pointer-events-none absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-white via-white/40 to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="sm:hidden pointer-events-none absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-white via-white/40 to-transparent"
                  />
                </div>
              )}

              <div className="max-w-4xl w-full mx-auto px-5 sm:px-10 text-center space-y-3 sm:space-y-4 pt-1 sm:pt-2">
                <svg
                  viewBox="0 0 280 22"
                  className="w-48 sm:w-64 h-5 mx-auto pointer-events-none opacity-60"
                  fill="none"
                >
                  <path
                    d="M12 4 Q 140 24 268 4"
                    stroke="rgba(17,17,17,0.35)"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </svg>

                <div className="space-y-1.5">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.2em] text-emerald-800 font-semibold block">
                    {activeCase.turnaround} turnaround · {activeCase.savings}
                  </span>
                  <h3 className="font-instrument italic text-[26px] leading-tight sm:text-4xl text-[#111111]">
                    {activeCase.title}
                  </h3>
                </div>

                <div className="flex items-center justify-center gap-2 sm:gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      snapToIndex(activeIdx - 1);
                      guideDone('gallery-swipe');
                    }}
                    className="w-10 h-10 rounded-full bg-white hover:bg-black hover:text-white border border-black/15 flex items-center justify-center text-[#111111] cursor-pointer transition-colors shrink-0"
                    aria-label="Previous sample"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <button
                    data-guide="gallery-open"
                    type="button"
                    onClick={() => {
                      soundEngine.playStamp();
                      setOpenCaseIdx(activeIdx);
                    }}
                    className="px-4 sm:px-5 py-2.5 rounded-full bg-[#111111] text-white hover:bg-emerald-400 hover:text-black font-mono text-[11px] sm:text-xs font-bold flex items-center gap-1.5 sm:gap-2 whitespace-nowrap cursor-pointer transition-colors shadow-lg"
                  >
                    <Film className="w-3.5 h-3.5 shrink-0" />
                    <span>Open sample &amp; 9:16 reel</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      snapToIndex(activeIdx + 1);
                      guideDone('gallery-swipe');
                    }}
                    className="w-10 h-10 rounded-full bg-white hover:bg-black hover:text-white border border-black/15 flex items-center justify-center text-[#111111] cursor-pointer transition-colors shrink-0"
                    aria-label="Next sample"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {openCaseIdx !== null && (
        <FullCaseExperienceOverlay
          initialIdx={openCaseIdx}
          onClose={() => setOpenCaseIdx(null)}
          onBookShoot={handleBookFromCase}
          onMediaAudioChange={onMediaAudioChange}
        />
      )}
    </>
  );
}
