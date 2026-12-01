import React, { useEffect, useRef, useState } from 'react';
import { Play, X, RotateCcw, Smartphone, Sparkles } from 'lucide-react';
import { v3Services, physicsPileBadges } from '../../v3/data/v3Data';
import { soundEngine } from '../../v2/utils/soundEngine';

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

export function RallyGameModal({ onClose }) {
  const canvasRef = useRef(null);
  const [scores, setScores] = useState({ you: 0, ai: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    const w = 680;
    const h = 380;
    const paddleH = 74;
    const paddleW = 10;
    let playerY = h / 2 - paddleH / 2;
    let aiY = h / 2 - paddleH / 2;
    let ball = { x: w / 2, y: h / 2, vx: 4.8, vy: 3.1, r: 7 };
    let scoreYou = 0;
    let scoreAi = 0;

    const movePaddle = (clientY) => {
      const r = canvas.getBoundingClientRect();
      const relY = ((clientY - r.top) / r.height) * h;
      playerY = Math.max(8, Math.min(h - paddleH - 8, relY - paddleH / 2));
    };
    const onPointerMove = (e) => movePaddle(e.clientY);
    const onTouchMove = (e) => {
      if (e.touches[0]) movePaddle(e.touches[0].clientY);
    };
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('touchmove', onTouchMove, { passive: true });

    const resetBall = (dir = 1) => {
      ball.x = w / 2;
      ball.y = h / 2;
      ball.vx = dir * 4.8;
      ball.vy = (Math.random() > 0.5 ? 1 : -1) * (2.6 + Math.random() * 1.5);
    };

    const tick = () => {
      animId = requestAnimationFrame(tick);
      ball.x += ball.vx;
      ball.y += ball.vy;
      if (ball.y - ball.r < 0 || ball.y + ball.r > h) {
        ball.vy *= -1;
        soundEngine.playPongHit(0.8);
      }
      const aiCenter = aiY + paddleH / 2;
      if (aiCenter < ball.y - 10) aiY += 3.9;
      else if (aiCenter > ball.y + 10) aiY -= 3.9;
      aiY = Math.max(8, Math.min(h - paddleH - 8, aiY));

      if (
        ball.x - ball.r <= 24 + paddleW &&
        ball.x - ball.r >= 20 &&
        ball.y >= playerY &&
        ball.y <= playerY + paddleH &&
        ball.vx < 0
      ) {
        ball.vx = Math.min(9.5, Math.abs(ball.vx) * 1.06);
        ball.vy = ((ball.y - (playerY + paddleH / 2)) / (paddleH / 2)) * 5.2;
        soundEngine.playPongHit(1.15);
      }
      if (
        ball.x + ball.r >= w - 24 - paddleW &&
        ball.x + ball.r <= w - 20 &&
        ball.y >= aiY &&
        ball.y <= aiY + paddleH &&
        ball.vx > 0
      ) {
        ball.vx = -Math.min(9.5, Math.abs(ball.vx) * 1.06);
        ball.vy = ((ball.y - (aiY + paddleH / 2)) / (paddleH / 2)) * 5.2;
        soundEngine.playPongHit(0.95);
      }
      if (ball.x < 0) {
        scoreAi += 1;
        setScores({ you: scoreYou, ai: scoreAi });
        soundEngine.playClick();
        resetBall(1);
      } else if (ball.x > w) {
        scoreYou += 1;
        setScores({ you: scoreYou, ai: scoreAi });
        soundEngine.playCoin();
        resetBall(-1);
      }

      ctx.fillStyle = '#09090B';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.setLineDash([8, 8]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2, h);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#0066FF';
      ctx.beginPath();
      ctx.roundRect(24, playerY, paddleW, paddleH, 5);
      ctx.fill();

      ctx.fillStyle = '#FF5D3A';
      ctx.beginPath();
      ctx.roundRect(w - 24 - paddleW, aiY, paddleW, paddleH, 5);
      ctx.fill();

      ctx.fillStyle = '#C8FFE8';
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fill();
    };
    tick();

    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('touchmove', onTouchMove);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-2xl overflow-hidden bg-[#111114] border border-white/15 shadow-2xl">
        <div className="flex items-center justify-between px-4 py-3 bg-[#1A1A1F] border-b border-white/10">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              className="w-3.5 h-3.5 rounded-full bg-[#FF5F57] hover:brightness-110 cursor-pointer"
              aria-label="Close Rally"
            />
            <span className="w-3.5 h-3.5 rounded-full bg-[#FEBC2E]"></span>
            <span className="w-3.5 h-3.5 rounded-full bg-[#28C840]"></span>
          </div>
          <span className="font-mono text-xs text-white/75">
            You <strong className="text-blue-400">{scores.you}</strong> – <strong className="text-orange-400">{scores.ai}</strong> Pronay Bot
          </span>
          <button type="button" onClick={() => { soundEngine.playClick(); onClose(); }} className="text-white/60 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <canvas ref={canvasRef} width={680} height={380} className="w-full h-auto block cursor-none touch-none" />
        <div className="px-4 py-2.5 bg-[#09090B] text-center font-mono text-[11px] text-white/50">
          Move your cursor or finger vertically on the court to control the blue paddle.
        </div>
      </div>
    </div>
  );
}

// 2D Physics Pile responding to Phone Rotation / Gyroscope + Scroll Momentum + Pointer Gravity!
function TiltPhysicsStickerPile({ liteMode }) {
  const boxRef = useRef(null);
  const bodiesRef = useRef([]);
  const badgeElsRef = useRef([]);
  const gravityRef = useRef({ gx: 0, gy: 0.44 });
  const gyroIndicatorRef = useRef(null);
  const [tiltStatus, setTiltStatus] = useState('auto'); // 'auto' | 'active' | 'denied'

  // Listen to DeviceOrientation (automatically active on Android; requestable button on iOS 13+)
  useEffect(() => {
    if (liteMode) return;
    let gyroNotified = false;

    const handleOrientation = (e) => {
      if (e.gamma === null && e.beta === null) return;
      if (!gyroNotified) {
        gyroNotified = true;
        setTiltStatus('active');
      }
      const gammaRad = ((e.gamma || 0) * Math.PI) / 180;
      const betaDeg = e.beta || 45;
      // Map phone tilt cleanly into 2D gravity vector [-0.78..0.78]
      const gx = Math.max(-0.78, Math.min(0.78, Math.sin(gammaRad) * 0.85));
      const gy = Math.max(-0.78, Math.min(0.78, Math.sin((betaDeg * Math.PI) / 180) * 0.65));
      gravityRef.current = { gx, gy: Math.abs(gy) < 0.08 && Math.abs(gx) < 0.08 ? 0.35 : gy };
    };

    // Scroll momentum subtly shakes & nudges pills as user scrolls!
    let lastScrollY = window.scrollY;
    const handleScrollImpulse = () => {
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      const impulse = Math.max(-3.5, Math.min(3.5, dy * 0.06));
      bodiesRef.current.forEach((b) => {
        b.vy -= impulse * 0.35;
        b.vx += (Math.random() - 0.5) * Math.abs(impulse) * 0.35;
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
      // Non-iOS device or desktop: bounce test & shift tilt momentarily so user feels physics!
      setTiltStatus('active');
      bodiesRef.current.forEach((b) => {
        b.vy = -7 - Math.random() * 5;
        b.vx = (Math.random() - 0.5) * 10;
      });
    }
  };

  useEffect(() => {
    const container = boxRef.current;
    if (!container) return;

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 260;

    bodiesRef.current = physicsPileBadges.map((item, idx) => {
      const approxW = Math.min(185, Math.max(110, item.label.length * 7.8 + 26));
      const approxH = 34;
      const cols = Math.max(2, Math.floor(w / 165));
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      return {
        x: Math.min(w - approxW - 10, Math.max(10, col * (w / cols) + Math.random() * 18)),
        y: liteMode ? Math.max(12, h - approxH - 14 - row * 40) : Math.max(10, 12 + row * 28),
        vx: (Math.random() - 0.5) * 2.2,
        vy: liteMode ? 0 : Math.random() * 1.5,
        w: approxW,
        h: approxH,
        rot: (Math.random() - 0.5) * 0.14
      };
    });

    if (liteMode) {
      bodiesRef.current.forEach((b, i) => {
        const el = badgeElsRef.current[i];
        if (el) el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0) rotate(${b.rot}rad)`;
      });
      return;
    }

    let animId;
    const step = () => {
      animId = requestAnimationFrame(step);
      const cw = container.clientWidth || w;
      const ch = container.clientHeight || h;
      const { gx, gy } = gravityRef.current;
      const bodies = bodiesRef.current;

      if (gyroIndicatorRef.current) {
        gyroIndicatorRef.current.style.transform = `translate(${gx * 16}px, ${gy * 16}px)`;
      }

      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        b.vx += gx;
        b.vy += gy;
        b.vx *= 0.985;
        b.vy *= 0.985;
        b.x += b.vx;
        b.y += b.vy;

        // Bounds on all 4 edges (supports upside-down & sideways phone tilting!)
        if (b.y < 10) {
          b.y = 10;
          b.vy *= -0.45;
          b.vx *= 0.94;
        } else if (b.y + b.h > ch - 10) {
          b.y = ch - 10 - b.h;
          b.vy *= -0.45;
          b.vx *= 0.94;
        }
        if (b.x < 8) {
          b.x = 8;
          b.vx *= -0.48;
          b.vy *= 0.94;
        } else if (b.x + b.w > cw - 8) {
          b.x = cw - 8 - b.w;
          b.vx *= -0.48;
          b.vy *= 0.94;
        }

        for (let j = i + 1; j < bodies.length; j++) {
          const o = bodies[j];
          const overlapX = Math.min(b.x + b.w, o.x + o.w) - Math.max(b.x, o.x);
          const overlapY = Math.min(b.y + b.h, o.y + o.h) - Math.max(b.y, o.y);
          if (overlapX > 0 && overlapY > 0) {
            if (overlapY < overlapX) {
              const push = overlapY * 0.5;
              if (b.y < o.y) {
                b.y = Math.max(10, b.y - push);
                o.y = Math.min(ch - 10 - o.h, o.y + push);
              } else {
                b.y = Math.min(ch - 10 - b.h, b.y + push);
                o.y = Math.max(10, o.y - push);
              }
              b.vy *= 0.65;
              o.vy *= 0.65;
            } else {
              const push = overlapX * 0.45;
              if (b.x < o.x) {
                b.x = Math.max(8, b.x - push);
                o.x = Math.min(cw - 8 - o.w, o.x + push);
              } else {
                b.x = Math.min(cw - 8 - b.w, b.x + push);
                o.x = Math.max(8, o.x - push);
              }
              b.vx += (Math.random() - 0.5) * 0.6;
              o.vx += (Math.random() - 0.5) * 0.6;
            }
          }
        }

        const el = badgeElsRef.current[i];
        if (el) el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0) rotate(${b.rot + b.vx * 0.015}rad)`;
      }
    };

    step();
    return () => cancelAnimationFrame(animId);
  }, [liteMode]);

  const scatterAll = () => {
    soundEngine.playMailboxPop();
    bodiesRef.current.forEach((b) => {
      b.vy = -8 - Math.random() * 8;
      b.vx = (Math.random() - 0.5) * 14;
    });
  };

  return (
    <div className="mt-16">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="font-mono text-[11px] text-black/55 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#0066FF]" />
          <span>Tilt phone (or poke pills) — gravity follows phone rotation</span>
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

      {/* Interactive Tray + Subtle Pointer Tilt Steering on Desktop */}
      <div
        ref={boxRef}
        onPointerMove={(e) => {
          // On desktop / mouse, gently lean gravity toward cursor inside tray unless real gyro active
          if (liteMode || tiltStatus === 'active') return;
          const r = e.currentTarget.getBoundingClientRect();
          const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
          const ny = ((e.clientY - r.top) / r.height);
          gravityRef.current = { gx: nx * 0.25, gy: 0.28 + ny * 0.28 };
        }}
        onPointerLeave={() => {
          if (tiltStatus !== 'active') gravityRef.current = { gx: 0, gy: 0.44 };
        }}
        className="relative h-72 sm:h-64 rounded-[28px] bg-[#F5F5F5] overflow-hidden select-none border border-black/5"
      >
        {/* Subtle live Gravity Direction Compass in Corner */}
        <div className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full border border-black/15 bg-white/75 flex items-center justify-center pointer-events-none" title="Current Gravity Pull Direction">
          <span ref={gyroIndicatorRef} className="w-2 h-2 rounded-full bg-[#0066FF] transition-transform duration-75" />
        </div>

        {physicsPileBadges.map((badge, idx) => (
          <button
            key={badge.label}
            ref={(el) => (badgeElsRef.current[idx] = el)}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              const b = bodiesRef.current[idx];
              if (b) {
                b.vy = -10;
                b.vx = (Math.random() - 0.5) * 12;
              }
            }}
            style={{ backgroundColor: badge.bg, color: badge.text }}
            className="absolute top-0 left-0 px-3.5 py-1.5 rounded-full font-mono text-[11px] font-semibold shadow-sm border border-black/10 cursor-grab active:cursor-grabbing whitespace-nowrap hover:brightness-95"
          >
            {badge.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ServicesPhysicsSectionV31({ liteMode }) {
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

        {/* Gyroscope / Tilt + Pointer Physics Pile */}
        <TiltPhysicsStickerPile liteMode={liteMode} />

      </div>

      {gameOpen && <RallyGameModal onClose={() => setGameOpen(false)} />}
    </section>
  );
}
