import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Smartphone, Sparkles, ArrowUpRight, ArrowRight } from 'lucide-react';
import { v34Services, v34OfferingsPile } from '../data/v34Data';
import { soundEngine } from '../../v2/utils/soundEngine';
import { guideDone } from '../utils/guideV34';
import { prefillBrief } from '../utils/briefPrefillV34';
export function ServiceShapeIcon({ shape, color }) {
  if (shape === 'burst') {
    return (
      <svg viewBox="0 0 36 36" className="w-9 h-9" fill="none">
        <path
          d="M18 2L21.5 10.5L30.5 7.5L26 15.8L34 20.5L24.8 22.8L27.2 31.8L19.2 26.5L13.5 34L12.5 24.8L3.5 26.2L9.2 18.8L2.5 12.5L11.8 11.8L10.8 2.8L18 9.2L18 2Z"
          fill={color}
        />
        <circle cx="18" cy="18" r="3.5" fill="white" />
      </svg>
    );
  }
  if (shape === 'browser') {
    return (
      <svg viewBox="0 0 36 36" className="w-9 h-9" fill="none">
        <rect x="3" y="6" width="30" height="24" rx="5" fill={color} />
        <rect x="7" y="13" width="22" height="13" rx="2.5" fill="white" fillOpacity="0.25" />
        <circle cx="8" cy="9.5" r="1.3" fill="white" />
        <circle cx="12" cy="9.5" r="1.3" fill="white" />
        <rect x="16" y="8.5" width="12" height="2" rx="1" fill="white" />
      </svg>
    );
  }
  if (shape === 'app') {
    return (
      <svg viewBox="0 0 36 36" className="w-9 h-9" fill="none">
        <rect x="8" y="3" width="20" height="30" rx="5" fill={color} />
        <circle cx="14" cy="12" r="2.2" fill="white" />
        <circle cx="22" cy="12" r="2.2" fill="white" />
        <circle cx="14" cy="19" r="2.2" fill="white" />
        <circle cx="22" cy="19" r="2.2" fill="white" />
        <rect x="13" y="25" width="10" height="2.5" rx="1.25" fill="white" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 36 36" className="w-9 h-9" fill="none">
      <polygon points="18,3 32,10.5 32,25.5 18,33 4,25.5 4,10.5" fill={color} />
      <polyline points="4,10.5 18,18 32,10.5" stroke="white" strokeWidth="2.2" />
      <line x1="18" y1="18" x2="18" y2="33" stroke="white" strokeWidth="2.2" />
    </svg>
  );
}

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

  if (Math.abs(rawX) < 0.08 && Math.abs(rawY) < 0.08) {
    rawY = 0.35;
  }

  return {
    gx: Math.max(-0.52, Math.min(0.52, rawX * G)),
    gy: Math.max(-0.52, Math.min(0.52, rawY * G))
  };
}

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

  const [tiltStatus, setTiltStatus] = useState('auto');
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
      v34OfferingsPile.map((_, idx) => {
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

    bodiesRef.current = v34OfferingsPile.map((_, idx) => {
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

      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        if (i === draggedIdx) continue;

        b.vx = (b.vx + sg.gx * stepScale) * airDrag;
        b.vy = (b.vy + sg.gy * stepScale) * airDrag;

        b.x += b.vx * stepScale;
        b.y += b.vy * stepScale;

        b.omega = (b.omega - b.angle * 0.018 * stepScale) * Math.pow(0.9, stepScale);
        b.angle = Math.max(-0.34, Math.min(0.34, b.angle + b.omega * stepScale));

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
                  const relVn = (b.vy - o.vy) * ny;
                  if (relVn < 0) {
                    const impulse = -(1 + restitution) * relVn * 0.5;
                    if (i !== draggedIdx) b.vy += impulse * ny;
                    if (j !== draggedIdx) o.vy -= impulse * ny;
                  }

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

              b.x = Math.min(Math.max(pad, b.x), Math.max(pad, cw - pad - b.w));
              b.y = Math.min(Math.max(pad, b.y), Math.max(pad, ch - pad - b.h));
              o.x = Math.min(Math.max(pad, o.x), Math.max(pad, cw - pad - o.w));
              o.y = Math.min(Math.max(pad, o.y), Math.max(pad, ch - pad - o.h));
            }
          }
        }
      }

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
      guideDone('tiles-tap');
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
      guideDone(drag.moved ? 'tiles-flick' : 'tiles-tap');
      if (drag.moved) {
        b.vx = drag.vx;
        b.vy = drag.vy;
        soundEngine.playStamp();
      } else {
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

  const selectedOffering = selectedIdx !== null ? v34OfferingsPile[selectedIdx] : null;

  return (
    <div className="mt-16">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="font-mono text-xs text-black/70 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#0066FF]" />
          <span>Or mix &amp; match · drag, toss or tilt your phone</span>
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={requestTiltPermission}
            className={`min-h-[44px] sm:min-h-[36px] px-3.5 rounded-full font-mono text-xs flex items-center gap-1.5 cursor-pointer transition-colors ${
              tiltStatus === 'active'
                ? 'bg-emerald-100 text-emerald-800 font-semibold'
                : 'bg-[#F5F5F5] hover:bg-black hover:text-white text-black/75'
            }`}
          >
            <Smartphone className="w-3 h-3" />
            <span>{tiltStatus === 'active' ? 'Tilt on' : 'Use phone tilt'}</span>
          </button>

          <button
            type="button"
            onClick={scatterAll}
            className="min-h-[44px] sm:min-h-[36px] px-3.5 rounded-full bg-[#F5F5F5] hover:bg-black hover:text-white font-mono text-xs text-black/75 transition-colors flex items-center gap-1 cursor-pointer"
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
        onPointerCancel={() => { dragRef.current.idx = -1; }}
        onPointerLeave={() => {
          if (dragRef.current.idx < 0 && tiltStatus !== 'active') {
            targetGravityRef.current = { gx: 0, gy: 0.34 };
          }
        }}
        className="relative h-80 sm:h-72 rounded-[28px] bg-[#F5F5F5] overflow-hidden select-none border border-black/10"
      >
        <div
          className="absolute top-3.5 right-3.5 z-10 w-8 h-8 rounded-full border border-black/15 bg-white/80 flex items-center justify-center pointer-events-none"
          title="Live gravity direction"
        >
          <span ref={gyroIndicatorRef} className="w-2 h-2 rounded-full bg-[#0066FF]" />
        </div>

        {v34OfferingsPile.map((badge, idx) => {
          const isSel = selectedIdx === idx;
          return (
            <button
              key={badge.label}
              ref={(el) => (badgeElsRef.current[idx] = el)}
              data-guide={idx === 0 ? 'tiles-flick tiles-tap' : undefined}
              type="button"
              onPointerDown={(e) => handlePillPointerDown(e, idx)}
              style={{
                backgroundColor: badge.bg,
                color: badge.text,
                // pan-y: a vertical swipe keeps scrolling the page, a sideways grab throws the tile
                touchAction: 'pan-y'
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
                onBookOffering?.(selectedOffering);
              }}
              className="inline-flex items-center gap-1 min-h-[44px] px-4 rounded-full bg-[#111111] hover:bg-emerald-400 hover:text-black text-white font-mono text-xs font-bold shrink-0 cursor-pointer transition-colors w-fit"
            >
              <span>Add to brief</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </>
        ) : (
          <span className="font-mono text-xs text-black/70">
            Tap a tile to see what&rsquo;s included
          </span>
        )}
      </div>
    </div>
  );
}

export default function ServicesPhysicsSectionV34({ liteMode, onNavigateSection }) {
  const goTo = (id) => {
    if (onNavigateSection) onNavigateSection(id);
    else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="services" className="bg-white text-[#111111] py-20 sm:py-28">
      <div className="max-w-6xl mx-auto px-5 sm:px-10">

        <div className="mb-12">
          <div className="max-w-2xl mb-12">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-black/60 block mb-3">
              Services &amp; pricing
            </span>
            <h2 className="reveal font-inter text-3xl sm:text-5xl font-semibold tracking-[-0.03em]">
              Clear starting prices.{' '}
              <span className="bg-gradient-to-r from-[#2548FF] via-[#0E9F6E] to-[#FF5D3A] bg-clip-text text-transparent">
                No agency bloat.
              </span>
            </h2>
            <p className="text-sm sm:text-base text-black/70 mt-3 leading-relaxed">
              Every project is scoped in my first reply, and you work with me directly from brief to launch.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {v34Services.map((srv) => (
              <article
                key={srv.id}
                className="reveal flex flex-col rounded-3xl border border-black/10 bg-[#FAFAFA] p-5 sm:p-6"
              >
                <ServiceShapeIcon shape={srv.shape} color={srv.iconColor} />
                <h3 className="font-inter text-lg font-semibold text-[#111111] mt-4 mb-1.5">
                  {srv.title}
                </h3>
                <p className="text-sm text-black/70 leading-relaxed">{srv.tagline}</p>

                <ul className="space-y-2 text-sm text-black/80 mt-4 pt-4 border-t border-black/10">
                  {srv.items.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span aria-hidden="true" style={{ color: srv.iconColor }}>•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-5">
                  <p className="font-inter text-base font-semibold text-[#111111]">{srv.price}</p>
                  <p className="text-xs text-black/60 mb-4">{srv.priceNote}</p>
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playCoin();
                        prefillBrief({ scope: srv.scope, budgetId: srv.budgetId });
                        goTo('project');
                      }}
                      className="min-h-[44px] px-4 rounded-full bg-[#111111] hover:bg-emerald-400 hover:text-black text-white font-mono text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <span>Brief this</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        goTo(srv.demo.target);
                      }}
                      className="min-h-[44px] px-4 rounded-full border border-black/15 hover:bg-black/5 text-[#111111] font-mono text-xs inline-flex items-center justify-center cursor-pointer transition-colors"
                    >
                      {srv.demo.label}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <TiltPhysicsOfferingsPile
          liteMode={liteMode}
          onBookOffering={(offering) => {
            prefillBrief({ scope: offering?.scope, budgetId: offering?.budgetId });
            goTo('project');
          }}
        />
      </div>
    </section>
  );
}
