import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, ArrowRight } from 'lucide-react';

function tracePPath(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.moveTo(x + w * 0.12, y + h * 0.08);
  ctx.lineTo(x + w * 0.62, y + h * 0.08);
  ctx.bezierCurveTo(
    x + w * 0.94,
    y + h * 0.08,
    x + w * 0.94,
    y + h * 0.6,
    x + w * 0.6,
    y + h * 0.6
  );
  ctx.lineTo(x + w * 0.36, y + h * 0.6);
  ctx.lineTo(x + w * 0.36, y + h * 0.92);
  ctx.lineTo(x + w * 0.12, y + h * 0.92);
  ctx.closePath();

  // Counter cutout of P
  ctx.moveTo(x + w * 0.36, y + h * 0.24);
  ctx.lineTo(x + w * 0.36, y + h * 0.44);
  ctx.lineTo(x + w * 0.56, y + h * 0.44);
  ctx.bezierCurveTo(
    x + w * 0.72,
    y + h * 0.44,
    x + w * 0.72,
    y + h * 0.24,
    x + w * 0.56,
    y + h * 0.24
  );
  ctx.closePath();
}

export default function GameLoaderIntroV34({ liteMode, onPrepareAudio, onEnter }) {
  const wrapperRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5 });
  const phaseRef = useRef({ mode: 'idle', startMs: 0, targetRect: null });
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let t = 0;

    // Pre-seed deterministic converging particle tiles
    const scatterTiles = Array.from({ length: 36 }, (_, i) => ({
      sx: ((i * 73 + 19) % 100) / 100,
      sy: ((i * 41 + 11) % 100) / 100,
      txRatio: 0.14 + ((i * 29) % 58) / 100,
      tyRatio: 0.1 + ((i * 37) % 74) / 100,
      hueBias: (i * 27) % 360,
      size: 16 + (i % 4) * 10
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = (now) => {
      t += liteMode ? 0.008 : 0.028;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = canvas.width / dpr;
      const H = canvas.height / dpr;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const st = phaseRef.current;
      let progress = 0;
      if (st.mode === 'converging') {
        const dur = liteMode ? 180 : 880;
        progress = Math.min(1, Math.max(0, (now - st.startMs) / dur));
      }
      const ease = 1 - Math.pow(1 - progress, 3.6);

      // Base dark obsidian void underneath full-screen mosaic
      ctx.fillStyle = '#050506';
      ctx.fillRect(0, 0, W, H);

      // Layer 1: Full-screen iridescent pixel wave (same HSL math as PixelMosaicP)
      // Dims outward cleanly as pixels converge into Hero P
      const floodAlpha = Math.max(0, 1 - ease * 1.25);
      if (floodAlpha > 0.01) {
        const cols = W < 640 ? 14 : 24;
        const rows = Math.max(14, Math.round((cols * H) / Math.max(1, W)));
        const cellW = W / cols;
        const cellH = H / rows;

        ctx.save();
        ctx.globalAlpha = floodAlpha;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const nx = c / cols;
            const ny = r / rows;
            const dx = nx - pointerRef.current.x;
            const dy = ny - pointerRef.current.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const wave = Math.sin(nx * 5.2 + ny * 4.1 - t * 2.2) + Math.cos(dist * 9 - t * 3);
            const hue = (205 + wave * 68 + nx * 90 + t * 18) % 360;
            const light = 56 + Math.sin(wave) * 16;
            ctx.fillStyle = `hsl(${hue}, 82%, ${light}%)`;
            ctx.fillRect(c * cellW, r * cellH, Math.ceil(cellW + 0.5), Math.ceil(cellH + 0.5));
          }
        }
        ctx.restore();
      }

      // Layer 2: Converging Magnetic Mosaic Tiles + Monogram P Assembly
      if (st.mode === 'converging' && st.targetRect) {
        const tr = st.targetRect;
        const curX = 0 + (tr.left - 0) * ease;
        const curY = 0 + (tr.top - 0) * ease;
        const curW = W + (tr.width - W) * ease;
        const curH = H + (tr.height - H) * ease;

        // Floating detached pixel fragments flying straight into Hero P cells
        const tileFade = Math.sin(Math.min(1, progress * 1.15) * Math.PI);
        if (tileFade > 0.02) {
          ctx.save();
          scatterTiles.forEach((p) => {
            const px = p.sx * W + (tr.left + p.txRatio * tr.width - p.sx * W) * ease;
            const py = p.sy * H + (tr.top + p.tyRatio * tr.height - p.sy * H) * ease;
            const sz = p.size * (1 - ease * 0.45);
            ctx.globalAlpha = tileFade * 0.85;
            ctx.fillStyle = `hsl(${(210 + p.hueBias + t * 20) % 360}, 85%, 65%)`;
            ctx.fillRect(px - sz / 2, py - sz / 2, sz, sz);
          });
          ctx.restore();
        }

        // Clipped Geometric Hero P Mosaic locking tightly onto destination coordinates
        const pReveal = Math.min(1, Math.max(0, (ease - 0.14) / 0.86));
        if (pReveal > 0.01) {
          ctx.save();
          ctx.globalAlpha = pReveal;
          tracePPath(ctx, curX, curY, curW, curH);
          ctx.clip('evenodd');

          const pCols = 14;
          const pRows = 16;
          const pw = curW / pCols;
          const ph = curH / pRows;
          for (let r = 0; r < pRows; r++) {
            for (let c = 0; c < pCols; c++) {
              const nx = c / pCols;
              const ny = r / pRows;
              const wave = Math.sin(nx * 5.2 + ny * 4.1 - t * 2.2) + Math.cos(t * 1.8);
              const hue = (205 + wave * 68 + nx * 90 + t * 18) % 360;
              const light = 58 + Math.sin(wave) * 18;
              ctx.fillStyle = `hsl(${hue}, 82%, ${light}%)`;
              ctx.fillRect(curX + c * pw, curY + r * ph, Math.ceil(pw + 0.5), Math.ceil(ph + 0.5));
            }
          }
          ctx.restore();
        }

        // Fade overall scrim smoothly during tail 32% directly on DOM element (zero React re-renders)
        if (progress > 0.68 && wrapperRef.current) {
          const tail = (progress - 0.68) / 0.32;
          wrapperRef.current.style.opacity = String(Math.max(0, 1 - tail));
        }

        if (progress >= 1) {
          onEnter?.();
          return;
        }
      }

      ctx.restore();
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [liteMode, onEnter]);

  const handleLaunch = (withAudio) => {
    if (exiting) return;
    setExiting(true);
    onPrepareAudio?.({ withAudio });

    const pCanvas = document.querySelector('[aria-label="Interactive pixel shader monogram P"]');
    const rect = pCanvas?.getBoundingClientRect();
    const fallbackW = window.innerWidth < 640 ? 128 : 176;
    const fallbackH = window.innerWidth < 640 ? 144 : 192;
    const fallbackRect = {
      left: window.innerWidth * 0.5 - fallbackW - 14,
      top: window.innerHeight * 0.22,
      width: fallbackW,
      height: fallbackH
    };

    phaseRef.current = {
      mode: 'converging',
      startMs: performance.now(),
      targetRect: rect && rect.width > 20 ? rect : fallbackRect
    };
  };

  return (
    <div
      ref={wrapperRef}
      role="dialog"
      aria-modal="true"
      aria-label="Interactive monochrome pixel entry"
      onPointerMove={(e) => {
        pointerRef.current = {
          x: e.clientX / Math.max(1, window.innerWidth),
          y: e.clientY / Math.max(1, window.innerHeight)
        };
      }}
      onClick={() => handleLaunch(true)}
      className={`fixed inset-0 z-50 overflow-hidden select-none cursor-pointer ${
        exiting ? 'pointer-events-none' : ''
      }`}
    >
      {/* Full-Screen Iridescent Mosaic Shader Converging Directly Into Hero P */}
      <canvas ref={canvasRef} className="fixed inset-0 w-full h-full block" />

      {/* Frameless Radial Soft Vignette + Floating Entry Pill (zero card box blocking shader!) */}
      <div
        style={{
          background: 'radial-gradient(circle at center, rgba(5,5,6,0.52) 0%, rgba(5,5,6,0.18) 38%, rgba(5,5,6,0) 70%)'
        }}
        className={`fixed inset-0 flex flex-col items-center justify-center px-6 text-center transition-all duration-300 ${
          exiting ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
        }`}
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-white/85 mb-2 drop-shadow">
          PRONAY JALVI · STUDIO
        </span>
        <h2 className="font-instrument italic text-4xl sm:text-6xl text-white font-normal tracking-tight mb-6 drop-shadow-[0_6px_28px_rgba(0,0,0,0.5)]">
          Pixels to clarity.
        </h2>

        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleLaunch(true);
            }}
            className="relative overflow-hidden group inline-flex items-center gap-2 p-1.5 rounded-full bg-[#111114]/75 hover:bg-[#111114]/90 backdrop-blur-xl text-white border border-white/20 shadow-[0_14px_38px_rgba(0,0,0,0.45)] cursor-pointer transition-all"
          >
            <span className="w-8 h-8 rounded-full flex items-center justify-center bg-white/10 group-hover:bg-emerald-400/20 transition-colors shrink-0">
              <Volume2 className="w-4 h-4 text-emerald-400" />
            </span>

            <span className="px-2 sm:px-3 flex items-center gap-2 font-inter text-xs sm:text-sm font-medium text-white">
              <span className="relative flex h-1.5 w-1.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-85" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
              </span>
              <span>Tap to Align</span>
            </span>

            <span className="w-8 h-8 rounded-full flex items-center justify-center bg-white/10 group-hover:bg-white group-hover:text-black transition-colors shrink-0">
              <ArrowRight className="w-3.5 h-3.5" />
            </span>

            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-4 bottom-0 h-[2px] bg-white/10 overflow-hidden rounded-full"
            >
              <span className="block h-full w-1/2 mx-auto bg-emerald-400/80 rounded-full" />
            </span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleLaunch(false);
            }}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] text-white/75 hover:text-white transition-colors cursor-pointer px-3.5 py-1.5 rounded-full bg-[#111114]/55 hover:bg-[#111114]/80 border border-white/15 backdrop-blur-xl shadow-md"
          >
            <VolumeX className="w-3.5 h-3.5" />
            <span>enter muted</span>
          </button>
        </div>
      </div>
    </div>
  );
}
