import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ChevronLeft,
  ChevronRight,
  X,
  Film,
  MoveHorizontal,
  ArrowUpRight,
  Sparkles,
  Volume2,
  VolumeX
} from 'lucide-react';
import { beforeAfterCases } from '../../data/portfolioData';
import { soundEngine } from '../../v2/utils/soundEngine';

const CASES = beforeAfterCases;

// Wrap angular index difference onto shortest modular path [-N/2, +N/2]
function wrapDelta(idx, floatCenter, total) {
  let d = idx - floatCenter;
  while (d > total / 2) d -= total;
  while (d < -total / 2) d += total;
  return d;
}

// Create gently horizontally curved card geometry matching cylinder radius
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

// Draw cropped editorial card canvas with clean frame + fallback preloader artwork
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

  // Bottom vignette for legible overlay feel
  const vig = ctx.createLinearGradient(0, h * 0.62, 0, h);
  vig.addColorStop(0, 'rgba(5,5,6,0)');
  vig.addColorStop(1, 'rgba(5,5,6,0.58)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, h * 0.62, w, h * 0.38);

  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);
}

// ==========================================================
// FULL-EXPERIENCE LIGHT EDITORIAL CASE STUDY OVERLAY
// (mathiasadolfsson.dev dark-to-light theatre reveal + video/slider)
// ==========================================================
function FullCaseExperienceOverlay({ initialIdx, onClose, onBookShoot }) {
  const [caseIdx, setCaseIdx] = useState(initialIdx);
  const [sliderPos, setSliderPos] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [scrollProg, setScrollProg] = useState(0);

  const scrollContainerRef = useRef(null);
  const sliderRef = useRef(null);

  const current = CASES[caseIdx] || CASES[0];
  const n = CASES.length;

  // Lock body scroll and listen for Esc key
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        setCaseIdx((i) => (i + 1) % n);
      } else if (e.key === 'ArrowLeft') {
        setCaseIdx((i) => (i - 1 + n) % n);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [n, onClose]);

  // Reset scroll & slider cleanly whenever switching between campaigns inside overlay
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
      className="fixed inset-0 z-50 bg-[#F4F2EE] text-[#111111] overflow-y-auto v32-overlay-enter"
    >
      {/* Top Minimal Editorial Header */}
      <header className="sticky top-0 z-30 bg-[#F4F2EE]/85 backdrop-blur-md border-b border-black/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-10 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-full bg-black text-white shrink-0">
              0{caseIdx + 1} / 0{n}
            </span>
            <span className="font-mono text-xs text-black/65 truncate">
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
                onClose();
              }}
              className="p-2 rounded-full bg-black/8 hover:bg-black hover:text-white text-black transition-colors cursor-pointer"
              aria-label="Close campaign case study"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Light Editorial Content */}
      <div className="max-w-5xl mx-auto px-5 sm:px-10 pt-10 sm:pt-14 pb-28 space-y-14 sm:space-y-20">
        
        {/* 1. Editorial Brief & Meta */}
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

        {/* 2. Star Stage: Uncropped 9:16 Video Motion Reel + Deliverables */}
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
                className="w-full h-auto block"
              />
              <button
                type="button"
                onClick={() => setVideoMuted((m) => !m)}
                className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/70 hover:bg-black text-white border border-white/20 font-mono text-[10px] flex items-center gap-1 cursor-pointer"
              >
                {videoMuted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3 text-emerald-400" />}
                <span>{videoMuted ? 'Muted' : 'Audio'}</span>
              </button>
            </div>
            <span className="font-mono text-[11px] text-white/55 mt-3 flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5 text-emerald-400" />
              <span>Full Uncropped 9:16 Campaign Reel</span>
            </span>
          </div>

          <div className="md:col-span-6 space-y-5">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-400 block">
              AS-IS DELIVERED FORMAT
            </span>
            <h3 className="font-instrument text-3xl sm:text-4xl font-normal leading-tight text-white">
              From a single phone sample to cinema-grade reels &amp; 4K stills.
            </h3>
            <div className="space-y-3 pt-2 border-t border-white/15 font-mono text-xs text-white/75">
              <div className="flex justify-between py-1 border-b border-white/10">
                <span className="text-white/45">Input Required</span>
                <span className="text-white">{current.beforeLabel}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/10">
                <span className="text-white/45">AI Output</span>
                <span className="text-white">{current.afterLabel}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/10">
                <span className="text-white/45">Turnaround</span>
                <span className="text-emerald-300 font-semibold">{current.turnaround}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-white/45">Cost Delta</span>
                <span className="text-emerald-300 font-semibold">{current.savings}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Interactive Raw Sample -> AI Editorial Wipe Comparison */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-black/45 block mb-1">
                INTERACTIVE PROOF SLIDER
              </span>
              <h3 className="font-inter text-xl sm:text-2xl font-semibold tracking-tight">
                Drag across to compare Raw Input vs AI Output
              </h3>
            </div>
            <span className="font-mono text-xs text-black/55">
              Position: {sliderPos}%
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

          {/* Side-by-Side Uncropped Reference Plates */}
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

        {/* 4. CTA Card at End of Case Study */}
        <div className="rounded-[24px] bg-white border border-black/10 p-6 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-sm">
          <div className="space-y-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-700 font-semibold block">
              Boutique Showcase Capsule · ₹18,500 ($240)
            </span>
            <h4 className="font-instrument text-2xl sm:text-3xl text-black">
              Want a campaign like this for your collection in 48 hours?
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

      {/* ==========================================================
          PINNED BOTTOM BAR (mathiasadolfsson.dev signature UI!)
          Progress Ring (Left) + Campaign Switcher Pill + Close X
         ========================================================== */}
      <div className="sticky bottom-4 sm:bottom-6 z-40 px-4 sm:px-8 max-w-6xl mx-auto pointer-events-none flex items-center justify-between gap-2 pb-2">
        {/* Bottom-Left: Circular SVG Gallery Scroll Progress Ring */}
        <div
          className="pointer-events-auto w-10 h-10 rounded-full bg-white/95 backdrop-blur-md border border-black/15 shadow-lg flex items-center justify-center shrink-0"
          role="progressbar"
          aria-label="Gallery progress"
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

        {/* Bottom-Center: Campaign Switcher Pill */}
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

        {/* Bottom-Right: Close Case Study */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onClose();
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

// ==========================================================
// START STATE: FULL-STAGE DARK THREE.JS 3D CURVED CYLINDER GALLERY
// ==========================================================
export default function CurvedCreativeGalleryV32({ liteMode, onNavigateSection }) {
  const mountRef = useRef(null);
  const targetFloatRef = useRef(0);
  const currentFloatRef = useRef(0);
  const dragStateRef = useRef({ active: false, startX: 0, startY: 0, baseFloat: 0, moved: false });
  const pointerNdcRef = useRef({ x: 0, y: 0 });

  const [activeIdx, setActiveIdx] = useState(0);
  const [openCaseIdx, setOpenCaseIdx] = useState(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const n = CASES.length;
  const activeCase = CASES[activeIdx] || CASES[0];

  const snapToIndex = useCallback(
    (nextInt) => {
      // Choose shortest angular offset from current target so wrapping never jumps backward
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
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch {
      setWebglFailed(true);
      return;
    }

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 480;
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050506);

    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 40);
    const updateCamera = (cw) => {
      camera.position.set(0, 0.08, cw < 560 ? 7.9 : 6.7);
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

    let animId;
    const startMs = performance.now();
    const animate = () => {
      animId = requestAnimationFrame(animate);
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
    // Allow vertical finger scrolling cleanly; only capture horizontal carousel drags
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
    targetFloatRef.current = Math.round(targetFloatRef.current);
    const snappedMod = ((targetFloatRef.current % n) + n) % n;
    setActiveIdx(snappedMod);
    setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 60);
  };

  const handleBookFromCase = () => {
    setOpenCaseIdx(null);
    if (onNavigateSection) {
      onNavigateSection('project');
    } else {
      document.getElementById('project')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* ==========================================================
          FULL-STAGE 3D CURVED CREATIVE GALLERY (Start State)
         ========================================================== */}
      <section
        id="atelier-envelope"
        className="relative bg-[#050506] text-white border-t border-white/10 min-h-[82vh] sm:min-h-[88vh] flex flex-col justify-between overflow-hidden py-10 sm:py-14"
      >
        {/* Top Minimal Gallery HUD */}
        <div className="relative z-20 max-w-6xl w-full mx-auto px-5 sm:px-10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-white/50 block mb-1">
              AI VISUAL ARCHIVE · TAP CENTER PANEL FOR FULL REEL &amp; CASE
            </span>
            <p className="font-inter text-xs sm:text-sm text-white/75">
              Drag horizontally or step arrows to browse shoots
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-emerald-300">
              0{activeIdx + 1} / 0{n}
            </span>
            <span className="hidden sm:inline text-white/55">
              {activeCase.category}
            </span>
          </div>
        </div>

        {/* Center 3D WebGL Cylinder Carousel (or Lite Mode Horizontal Showcase) */}
        {liteMode || webglFailed ? (
          <div className="relative z-20 max-w-5xl w-full mx-auto px-5 py-8 flex items-center justify-center gap-4 overflow-x-auto">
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
                      ? 'scale-105 border-white shadow-2xl opacity-100'
                      : 'scale-90 border-white/15 opacity-55 hover:opacity-85'
                  }`}
                >
                  <div className="aspect-[3/4] relative bg-black">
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
            onPointerDown={handleStagePointerDown}
            onPointerMove={handleStagePointerMove}
            onPointerUp={handleStagePointerUp}
            onPointerCancel={handleStagePointerUp}
            style={{ touchAction: 'pan-y' }}
            className="relative z-10 w-full h-[380px] sm:h-[460px] cursor-grab active:cursor-grabbing select-none"
          >
            <div ref={mountRef} className="w-full h-full" />
          </div>
        )}

        {/* Bottom Curved Arc + Active Campaign Info + Elevated Z-30 Controls */}
        <div className="relative z-30 max-w-4xl w-full mx-auto px-5 sm:px-10 text-center space-y-4">
          {/* Minimal Curved Cylinder Guideline */}
          <svg
            viewBox="0 0 280 22"
            className="w-48 sm:w-64 h-5 mx-auto pointer-events-none opacity-65"
            fill="none"
          >
            <path
              d="M12 4 Q 140 24 268 4"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>

          <div className="space-y-1.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-400 block">
              {activeCase.turnaround} · {activeCase.savings}
            </span>
            <h3 className="font-instrument italic text-2xl sm:text-4xl text-white">
              {activeCase.title}
            </h3>
          </div>

          {/* Dedicated Prev / Open Full Shoot / Next Bar above canvas layer */}
          <div className="flex items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                snapToIndex(activeIdx - 1);
              }}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white cursor-pointer transition-colors"
              aria-label="Previous campaign"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playStamp();
                setOpenCaseIdx(activeIdx);
              }}
              className="px-5 py-2.5 rounded-full bg-white text-black hover:bg-emerald-300 font-mono text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors shadow-xl"
            >
              <Film className="w-3.5 h-3.5" />
              <span>Open Full Campaign &amp; 9:16 Reel</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                snapToIndex(activeIdx + 1);
              }}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white cursor-pointer transition-colors"
              aria-label="Next campaign"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Light Editorial Full-Experience Overlay when a Campaign is Tapped */}
      {openCaseIdx !== null && (
        <FullCaseExperienceOverlay
          initialIdx={openCaseIdx}
          onClose={() => setOpenCaseIdx(null)}
          onBookShoot={handleBookFromCase}
        />
      )}
    </>
  );
}
