import React, { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Smartphone, Sparkles, ArrowUpRight } from 'lucide-react';
import { v3Services } from '../../v3/data/v3Data';
import { ServiceShapeIcon, RallyGameModal } from '../../v3_1/components/ServicesPhysicsSectionV31';
import { soundEngine } from '../../v2/utils/soundEngine';

const OFFERINGS_PILE = [
  {
    label: 'AI Editorial Shoots',
    detail: 'Turn raw packshots or phone photos into luxury 4K campaign visuals.',
    bg: '#FFE7DE',
    text: '#141413'
  },
  {
    label: '9:16 Runway Reels',
    detail: 'Uncropped vertical video reels built for Instagram Reels & Meta Ads.',
    bg: '#FF5D3A',
    text: '#FFFFFF'
  },
  {
    label: '₹18.5k Boutique Capsule',
    detail: 'Launch tier for young & exhibition brands: 6 stills + 1 reel in 48h.',
    bg: '#F5A623',
    text: '#141413'
  },
  {
    label: 'Interactive 3D Sites',
    detail: 'Three.js WebGL scenes & motion sites visitors explore and remember.',
    bg: '#141413',
    text: '#C8FFE8'
  },
  {
    label: 'Shopify & Store CRO',
    detail: 'Fast mobile product pages engineered to boost conversion & AOV.',
    bg: '#0E9F6E',
    text: '#FFFFFF'
  },
  {
    label: '4-App Ops Systems',
    detail: 'Unify messy WhatsApp, Excel sheets, Gmail threads & calls into 1 dashboard.',
    bg: '#2548FF',
    text: '#FFFFFF'
  },
  {
    label: 'AI-Assisted MVPs',
    detail: 'Clickable working web & internal software shipped in sprint cycles.',
    bg: '#E6ECFF',
    text: '#141413'
  },
  {
    label: 'User Discovery Audits',
    detail: 'Diagnose real customer drop-offs before touching a single pixel.',
    bg: '#DCFCE7',
    text: '#141413'
  },
  {
    label: 'Brand & Packaging Kits',
    detail: 'Clean identity systems, labels & exhibition booth collateral.',
    bg: '#FEF3C7',
    text: '#141413'
  },
  {
    label: 'WhatsApp Lead Routing',
    detail: 'Zero lost exhibition enquiries—auto-capture & pre-filled WhatsApp briefs.',
    bg: '#FFFFFF',
    text: '#141413'
  }
];

function computeGyroGravity(betaDeg, gammaDeg, screenAngle) {
  const G = 0.36;
  const betaRad = ((betaDeg ?? 50) * Math.PI) / 180;
  const gammaRad = ((gammaDeg ?? 0) * Math.PI) / 180;

  let rawX = Math.sin(gammaRad);
  let rawY = Math.sin(betaRad);

  if (screenAngle === 90) {
    const tmp = rawX;
    rawX = -rawY;
    rawY = tmp;
  } else if (screenAngle === -90 || screenAngle === 270) {
    const tmp = rawX;
    rawX = rawY;
    rawY = -tmp;
  } else if (screenAngle === 180) {
    rawX = -rawX;
    rawY = -rawY;
  }

  // Keep subtle natural downward bias if lying practically flat on a table
  if (Math.abs(rawX) < 0.08 && Math.abs(rawY) < 0.08) {
    rawY = 0.35;
  }

  return {
    gx: Math.max(-0.52, Math.min(0.52, rawX * G)),
    gy: Math.max(-0.52, Math.min(0.52, rawY * G))
  };
}

// ==========================================================
// NATURAL RIGID-PILL 2D PHYSICS OFFERINGS TRAY
// - Real measured DOM box bounds (zero invisible forcefields)
// - Delta-time normalized (identical speed across 60Hz & 120Hz)
// - Multi-pass impulse collision + angular spin + quiet resting sleep
// - Pointer grab/fling throw + low-pass filtered phone tilt gravity
// ==========================================================
function TiltPhysicsOfferingsPile({ liteMode, onBookOffering }) {
  const boxRef = useRef(null);
  const bodiesRef = useRef([]);
  const badgeElsRef = useRef([]);
  const targetGravityRef = useRef({ gx: 0, gy: 0.34 });
  const smoothGravityRef = useRef({ gx: 0, gy: 0.34 });
  const gyroIndicatorRef = useRef(null);
  const dragRef = useRef({
    idx: -1,
    offsetX: 0,
    offsetY: 0,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    vx: 0,
    vy: 0,
    moved: false
  });

  const [tiltStatus, setTiltStatus] = useState('auto'); // 'auto' | 'active' | 'denied'
  const [selectedIdx, setSelectedIdx] = useState(null);

  useEffect(() => {
    if (liteMode) return;
    let gyroDetected = false;

    const handleOrientation = (e) => {
      if (e.gamma === null && e.beta === null) return;
      if (!gyroDetected) {
        gyroDetected = true;
        setTiltStatus('active');
      }
      const angle = window.screen?.orientation?.angle ?? window.orientation ?? 0;
      targetGravityRef.current = computeGyroGravity(e.beta, e.gamma, angle);
    };

    let lastScrollY = window.scrollY;
    const handleScrollImpulse = () => {
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      const push = Math.max(-1.6, Math.min(1.6, dy * 0.03));
      bodiesRef.current.forEach((b) => {
        if (Math.abs(push) > 0.25) {
          b.vy -= push * 0.35;
        }
      });
    };

    window.addEventListener('deviceorientation', handleOrientation);
    window.addEventListener('scroll', handleScrollImpulse, { passive: true });
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
      window.removeEventListener('scroll', handleScrollImpulse);
    };
  }, [liteMode]);

  const requestTiltPermission = async () => {
    soundEngine.playCoin();
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      try {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res === 'granted') {
          setTiltStatus('active');
        } else {
          setTiltStatus('denied');
        }
      } catch {
        setTiltStatus('denied');
      }
    } else {
      setTiltStatus('active');
      // Subtle celebratory lift so desktop / Android users immediately feel the tray respond
      bodiesRef.current.forEach((b, i) => {
        b.vy = -4.5 - (i % 3) * 1.4;
        b.vx = ((i % 2 === 0 ? 1 : -1) * (1.8 + (i % 4) * 0.6));
        b.omega = (i % 2 === 0 ? 1 : -1) * 0.04;
      });
    }
  };

  useEffect(() => {
    const container = boxRef.current;
    if (!container) return;

    const measureDims = () =>
      OFFERINGS_PILE.map((_, idx) => {
        const el = badgeElsRef.current[idx];
        return {
          w: el ? Math.max(96, el.offsetWidth) : 148,
          h: el ? Math.max(30, el.offsetHeight) : 34
        };
      });

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 280;
    const dims = measureDims();
    const cols = Math.max(2, Math.floor((w - 24) / 185));

    bodiesRef.current = OFFERINGS_PILE.map((_, idx) => {
      const { w: pw, h: ph } = dims[idx];
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cellW = (w - 24) / cols;
      const startX = Math.min(w - pw - 10, Math.max(10, 12 + col * cellW + ((idx * 17) % 24)));
      const startY = liteMode
        ? Math.max(12, h - ph - 14 - row * (ph + 10))
        : Math.max(12, 16 + row * (ph + 12));

      return {
        x: startX,
        y: startY,
        vx: liteMode ? 0 : ((idx % 2 === 0 ? 1 : -1) * 0.6),
        vy: 0,
        w: pw,
        h: ph,
        angle: liteMode ? ((idx % 3) - 1) * 0.04 : ((idx % 5) - 2) * 0.03,
        omega: 0
      };
    });

    if (liteMode) {
      bodiesRef.current.forEach((b, i) => {
        const el = badgeElsRef.current[i];
        if (el) el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0) rotate(${b.angle}rad)`;
      });
      return;
    }

    const resizeObserver = new ResizeObserver(() => {
      const nw = container.clientWidth || w;
      const nh = container.clientHeight || h;
      const updated = measureDims();
      bodiesRef.current.forEach((b, idx) => {
        b.w = updated[idx].w;
        b.h = updated[idx].h;
        b.x = Math.min(Math.max(8, b.x), Math.max(8, nw - b.w - 8));
        b.y = Math.min(Math.max(8, b.y), Math.max(8, nh - b.h - 8));
      });
    });
    resizeObserver.observe(container);

    let animId;
    let prevNow = performance.now();

    const step = (now) => {
      animId = requestAnimationFrame(step);
      const dtMs = Math.min(28, Math.max(4, now - prevNow));
      prevNow = now;
      const stepScale = dtMs / 16.6667;

      const cw = container.clientWidth || w;
      const ch = container.clientHeight || h;

      // Low-pass filter gravity so hand tremor never jitters resting tiles
      const tg = targetGravityRef.current;
      const sg = smoothGravityRef.current;
      const filterAlpha = 1 - Math.pow(0.8, stepScale);
      sg.gx += (tg.gx - sg.gx) * filterAlpha;
      sg.gy += (tg.gy - sg.gy) * filterAlpha;

      if (gyroIndicatorRef.current) {
        gyroIndicatorRef.current.style.transform = `translate(${sg.gx * 24}px, ${sg.gy * 24}px)`;
      }

      const bodies = bodiesRef.current;
      const draggedIdx = dragRef.current.idx;
      const pad = 8;
      const restitution = 0.24;
      const airDrag = Math.pow(0.992, stepScale);

      // 1. Integrate forces & velocities
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        if (i === draggedIdx) continue;

        b.vx = (b.vx + sg.gx * stepScale) * airDrag;
        b.vy = (b.vy + sg.gy * stepScale) * airDrag;

        b.x += b.vx * stepScale;
        b.y += b.vy * stepScale;

        // Angular velocity with gentle self-righting restore so tiles sit cleanly
        b.omega = (b.omega - b.angle * 0.018 * stepScale) * Math.pow(0.9, stepScale);
        b.angle = Math.max(-0.34, Math.min(0.34, b.angle + b.omega * stepScale));

        // Container wall collisions with surface friction
        if (b.y < pad) {
          b.y = pad;
          if (b.vy < 0) b.vy *= -restitution;
          b.vx *= Math.pow(0.92, stepScale);
        } else if (b.y + b.h > ch - pad) {
          b.y = ch - pad - b.h;
          if (b.vy > 0) b.vy *= -restitution;
          b.vx *= Math.pow(0.92, stepScale);
        }

        if (b.x < pad) {
          b.x = pad;
          if (b.vx < 0) b.vx *= -restitution;
          b.vy *= Math.pow(0.94, stepScale);
        } else if (b.x + b.w > cw - pad) {
          b.x = cw - pad - b.w;
          if (b.vx > 0) b.vx *= -restitution;
          b.vy *= Math.pow(0.94, stepScale);
        }
      }

      // 2. Iterative pairwise rigid collision solver (zero random noise)
      const solverPasses = 3;
      for (let pass = 0; pass < solverPasses; pass++) {
        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          for (let j = i + 1; j < bodies.length; j++) {
            const o = bodies[j];
            const overlapX = Math.min(b.x + b.w, o.x + o.w) - Math.max(b.x, o.x);
            const overlapY = Math.min(b.y + b.h, o.y + o.h) - Math.max(b.y, o.y);

            if (overlapX > 0.2 && overlapY > 0.2) {
              const bCx = b.x + b.w * 0.5;
              const bCy = b.y + b.h * 0.5;
              const oCx = o.x + o.w * 0.5;
              const oCy = o.y + o.h * 0.5;

              const bMassRatio = i === draggedIdx ? 0 : j === draggedIdx ? 1 : 0.5;
              const oMassRatio = 1 - bMassRatio;

              if (overlapY < overlapX) {
                const ny = bCy < oCy ? -1 : 1;
                b.y += ny * overlapY * bMassRatio;
                o.y -= ny * overlapY * oMassRatio;

                if (pass === 0) {
                  // Relative velocity along contact normal
                  const relVn = (b.vy - o.vy) * ny;
                  if (relVn < 0) {
                    const impulse = -(1 + restitution) * relVn * 0.5;
                    if (i !== draggedIdx) b.vy += impulse * ny;
                    if (j !== draggedIdx) o.vy -= impulse * ny;
                  }

                  // Surface sliding friction + natural off-center tip-off torque
                  const dx = bCx - oCx;
                  if (Math.abs(dx) > 14) {
                    const tipDir = Math.sign(dx);
                    if (i !== draggedIdx) b.vx += tipDir * 0.045 * stepScale;
                    if (j !== draggedIdx) o.vx -= tipDir * 0.045 * stepScale;
                  }
                  const avgVx = (b.vx + o.vx) * 0.5;
                  if (i !== draggedIdx) b.vx += (avgVx - b.vx) * 0.08;
                  if (j !== draggedIdx) o.vx += (avgVx - o.vx) * 0.08;
                }
              } else {
                const nx = bCx < oCx ? -1 : 1;
                b.x += nx * overlapX * bMassRatio;
                o.x -= nx * overlapX * oMassRatio;

                if (pass === 0) {
                  const relVn = (b.vx - o.vx) * nx;
                  if (relVn < 0) {
                    const impulse = -(1 + restitution) * relVn * 0.5;
                    if (i !== draggedIdx) {
                      b.vx += impulse * nx;
                      b.omega += -nx * 0.008;
                    }
                    if (j !== draggedIdx) {
                      o.vx -= impulse * nx;
                      o.omega += nx * 0.008;
                    }
                  }
                }
              }

              // Keep bounded after separation
              b.x = Math.min(Math.max(pad, b.x), Math.max(pad, cw - pad - b.w));
              b.y = Math.min(Math.max(pad, b.y), Math.max(pad, ch - pad - b.h));
              o.x = Math.min(Math.max(pad, o.x), Math.max(pad, cw - pad - o.w));
              o.y = Math.min(Math.max(pad, o.y), Math.max(pad, ch - pad - o.h));
            }
          }
        }
      }

      // 3. Apply quiet micro-sleep damping & write GPU transforms
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        if (i !== draggedIdx) {
          if (Math.abs(b.vx) < 0.03) b.vx = 0;
          if (Math.abs(b.vy) < 0.03) b.vy = 0;
        }
        const el = badgeElsRef.current[i];
        if (el) {
          el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.angle.toFixed(3)}rad)`;
        }
      }
    };

    animId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
    };
  }, [liteMode]);

  const handlePillPointerDown = (e, idx) => {
    if (liteMode) {
      soundEngine.playClick();
      setSelectedIdx(idx);
      return;
    }
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }
    const container = boxRef.current;
    const b = bodiesRef.current[idx];
    if (!container || !b) return;

    const rect = container.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    dragRef.current = {
      idx,
      offsetX: px - b.x,
      offsetY: py - b.y,
      startX: px,
      startY: py,
      lastX: px,
      lastY: py,
      lastTime: performance.now(),
      vx: 0,
      vy: 0,
      moved: false
    };
  };

  const handleTrayPointerMove = (e) => {
    const container = boxRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    const drag = dragRef.current;
    if (drag.idx >= 0) {
      const b = bodiesRef.current[drag.idx];
      if (!b) return;
      const dist = Math.hypot(px - drag.startX, py - drag.startY);
      if (dist > 5) drag.moved = true;

      const now = performance.now();
      const dt = Math.max(8, now - drag.lastTime);
      const instVx = ((px - drag.lastX) / dt) * 16.6667;
      const instVy = ((py - drag.lastY) / dt) * 16.6667;
      drag.vx = drag.vx * 0.5 + Math.max(-18, Math.min(18, instVx)) * 0.5;
      drag.vy = drag.vy * 0.5 + Math.max(-18, Math.min(18, instVy)) * 0.5;
      drag.lastX = px;
      drag.lastY = py;
      drag.lastTime = now;

      b.x = Math.min(Math.max(8, px - drag.offsetX), rect.width - b.w - 8);
      b.y = Math.min(Math.max(8, py - drag.offsetY), rect.height - b.h - 8);
      b.vx = drag.vx * 0.6;
      b.vy = drag.vy * 0.6;
      b.angle = Math.max(-0.28, Math.min(0.28, drag.vx * 0.015));
      return;
    }

    // Gentle desktop steering gravity unless live gyroscope is active
    if (!liteMode && tiltStatus !== 'active') {
      const nx = (px / rect.width - 0.5) * 2;
      const ny = py / rect.height;
      targetGravityRef.current = { gx: nx * 0.14, gy: 0.24 + ny * 0.18 };
    }
  };

  const handleTrayPointerUp = () => {
    const drag = dragRef.current;
    if (drag.idx < 0) return;

    const b = bodiesRef.current[drag.idx];
    if (b) {
      if (drag.moved) {
        b.vx = drag.vx;
        b.vy = drag.vy;
        soundEngine.playStamp();
      } else {
        // Quick tap: natural bounce + show offering details
        b.vy = -7.2;
        b.vx = (Math.random() - 0.5) * 3.5;
        b.omega = (Math.random() - 0.5) * 0.08;
        soundEngine.playClick();
      }
      setSelectedIdx(drag.idx);
    }

    dragRef.current.idx = -1;
  };

  const scatterAll = () => {
    soundEngine.playMailboxPop();
    bodiesRef.current.forEach((b, i) => {
      b.vy = -6 - Math.random() * 5;
      b.vx = (i % 2 === 0 ? 1 : -1) * (2.5 + Math.random() * 4);
      b.omega = (Math.random() - 0.5) * 0.1;
    });
  };

  const selectedOffering = selectedIdx !== null ? OFFERINGS_PILE[selectedIdx] : null;

  return (
    <div className="mt-16">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="font-mono text-[11px] text-black/60 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#0066FF]" />
          <span>What all I offer · Drag, fling, tap or tilt phone to explore</span>
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={requestTiltPermission}
            className={`px-3 py-1 rounded-full font-mono text-[11px] flex items-center gap-1.5 cursor-pointer transition-colors ${
              tiltStatus === 'active'
                ? 'bg-emerald-100 text-emerald-800 font-semibold'
                : 'bg-[#F5F5F5] hover:bg-black hover:text-white text-black/75'
            }`}
          >
            <Smartphone className="w-3 h-3" />
            <span>{tiltStatus === 'active' ? 'Tilt Gravity Active' : 'Enable Phone Tilt'}</span>
          </button>

          <button
            type="button"
            onClick={scatterAll}
            className="px-3 py-1 rounded-full bg-[#F5F5F5] hover:bg-black hover:text-white font-mono text-[11px] text-black/75 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Scatter</span>
          </button>
        </div>
      </div>

      <div
        ref={boxRef}
        onPointerMove={handleTrayPointerMove}
        onPointerUp={handleTrayPointerUp}
        onPointerCancel={handleTrayPointerUp}
        onPointerLeave={() => {
          if (dragRef.current.idx < 0 && tiltStatus !== 'active') {
            targetGravityRef.current = { gx: 0, gy: 0.34 };
          }
        }}
        className="relative h-80 sm:h-72 rounded-[28px] bg-[#F5F5F5] overflow-hidden select-none border border-black/10"
      >
        {/* Subtle Gravity Direction Compass */}
        <div
          className="absolute top-3.5 right-3.5 z-10 w-8 h-8 rounded-full border border-black/15 bg-white/80 flex items-center justify-center pointer-events-none"
          title="Live gravity direction"
        >
          <span ref={gyroIndicatorRef} className="w-2 h-2 rounded-full bg-[#0066FF]" />
        </div>

        {OFFERINGS_PILE.map((badge, idx) => {
          const isSel = selectedIdx === idx;
          return (
            <button
              key={badge.label}
              ref={(el) => (badgeElsRef.current[idx] = el)}
              type="button"
              onPointerDown={(e) => handlePillPointerDown(e, idx)}
              style={{
                backgroundColor: badge.bg,
                color: badge.text,
                touchAction: 'none'
              }}
              className={`absolute top-0 left-0 px-3.5 py-1.5 rounded-full font-mono text-[11px] font-semibold shadow-sm whitespace-nowrap cursor-grab active:cursor-grabbing border transition-[box-shadow,border-color] ${
                isSel ? 'ring-2 ring-[#2548FF] border-black/40 shadow-md z-20' : 'border-black/10 hover:brightness-95 z-10'
              }`}
            >
              {badge.label}
            </button>
          );
        })}
      </div>

      {/* Live Selected Offering Readout Bar directly below tray */}
      <div className="mt-3 px-4 py-3 rounded-2xl bg-[#FAF8F4] border border-black/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        {selectedOffering ? (
          <>
            <div className="text-xs text-black/80">
              <span className="font-mono font-bold text-black mr-2">
                {selectedOffering.label}:
              </span>
              <span>{selectedOffering.detail}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playCoin();
                onBookOffering?.();
              }}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#111111] hover:bg-emerald-400 hover:text-black text-white font-mono text-[11px] font-bold shrink-0 cursor-pointer transition-colors w-fit"
            >
              <span>Request This</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </>
        ) : (
          <span className="font-mono text-[11px] text-black/55">
            Tap or fling any offering pill above to inspect what is included
          </span>
        )}
      </div>
    </div>
  );
}

export default function ServicesPhysicsSectionV32({ liteMode, onNavigateSection }) {
  const [gameOpen, setGameOpen] = useState(false);

  return (
    <section id="services" className="bg-white text-[#111111] py-20 sm:py-28 border-t border-black/10">
      <div className="max-w-6xl mx-auto px-5 sm:px-10">
        
        {/* Interactive Rally Easter Egg Bridge */}
        <div className="text-center pb-20 mb-20 border-b border-black/10">
          <div className="relative inline-block mb-6">
            <h2 className="font-inter text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-[#111111]">
              Want to test quick reflexes?
            </h2>
            <svg viewBox="0 0 88 38" className="hidden sm:block w-20 h-9 absolute -top-6 -right-12 rotate-6 pointer-events-none drop-shadow-sm">
              <rect x="4" y="28" width="80" height="6" rx="3" fill="#2563EB" />
              <rect x="8" y="6" width="72" height="22" fill="white" stroke="#CBD5E1" strokeWidth="1.5" />
              <line x1="8" y1="6" x2="8" y2="32" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
              <line x1="80" y1="6" x2="80" y2="32" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
              <line x1="20" y1="7" x2="20" y2="27" stroke="#E2E8F0" strokeWidth="1" />
              <line x1="36" y1="7" x2="36" y2="27" stroke="#E2E8F0" strokeWidth="1" />
              <line x1="52" y1="7" x2="52" y2="27" stroke="#E2E8F0" strokeWidth="1" />
              <line x1="68" y1="7" x2="68" y2="27" stroke="#E2E8F0" strokeWidth="1" />
            </svg>
          </div>

          <div className="flex items-center justify-center gap-3">
            <a href="#work" onClick={() => soundEngine.playClick()} className="px-5 py-2.5 rounded-full bg-[#111111] text-white font-inter text-xs sm:text-sm font-medium hover:bg-black/80 transition-colors">
              Back to Work ↑
            </a>
            <button
              type="button"
              onClick={() => {
                soundEngine.playCoin();
                setGameOpen(true);
              }}
              className="px-5 py-2.5 rounded-full bg-[#0066FF] hover:bg-[#0052CC] text-white font-inter text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 shadow-md cursor-pointer transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Play Rally</span>
            </button>
          </div>
        </div>

        {/* 4-Column Minimal Services Grid */}
        <div className="mb-12">
          <h2 className="font-inter text-3xl sm:text-5xl font-semibold tracking-[-0.03em] mb-12">
            Everything it takes to{' '}
            <span className="bg-gradient-to-r from-[#2548FF] via-[#0E9F6E] to-[#FF5D3A] bg-clip-text text-transparent">
              make it work.
            </span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {v3Services.map((srv) => (
              <div key={srv.id} className="space-y-4">
                <ServiceShapeIcon shape={srv.shape} color={srv.iconColor} />
                <div className="pb-4 border-b border-black/10">
                  <h3 className="font-inter text-lg font-semibold text-[#111111] mb-1.5">
                    {srv.title}
                  </h3>
                  <p className="text-xs text-black/55 leading-relaxed min-h-[36px]">
                    {srv.tagline}
                  </p>
                </div>
                <ul className="space-y-2 text-xs text-black/75">
                  {srv.items.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Natural Rigid-Body Tilt + Grab/Fling Offerings Pile */}
        <TiltPhysicsOfferingsPile
          liteMode={liteMode}
          onBookOffering={() => {
            if (onNavigateSection) onNavigateSection('project');
            else document.getElementById('project')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />
      </div>

      {gameOpen && <RallyGameModal onClose={() => setGameOpen(false)} />}
    </section>
  );
}
