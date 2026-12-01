import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Sparkles, Layers } from 'lucide-react';
import { soundEngine } from '../../v2/utils/soundEngine';

const STAGE_PALETTE = [
  { color: '#34D399', label: '01 · DISCOVERY' },
  { color: '#FF5D3A', label: '02 · IDENTITY' },
  { color: '#F5A623', label: '03 · AI SHOOT' },
  { color: '#A78BFA', label: '04 · 9:16 REEL' },
  { color: '#38BDF8', label: '05 · STOREFRONT' },
  { color: '#0E9F6E', label: '06 · OPS SYSTEM' },
  { color: '#F472B6', label: '07 · LAUNCH ✓' }
];

const LOGICAL_W = 420;
const LOGICAL_H = 380;
const BLOCK_H = 26;
const BLOCK_GAP = 2;
const ROW_STEP = BLOCK_H + BLOCK_GAP;
const BASE_Y = LOGICAL_H - 42;
const INITIAL_W = 164;

function pathRoundedBox(ctx, x, y, w, h, r) {
  const rad = Math.min(r, Math.max(0, w * 0.5), Math.max(0, h * 0.5));
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, rad);
  } else {
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }
}

export default function StudioStackGameV32({ liteMode }) {
  const canvasRef = useRef(null);

  const gameRef = useRef({
    status: 'playing', // 'playing' | 'gameover'
    stack: [
      {
        x: (LOGICAL_W - INITIAL_W) / 2,
        w: INITIAL_W,
        color: '#2A2D37',
        label: 'FOUNDATION'
      }
    ],
    moving: {
      x: 32,
      w: INITIAL_W,
      dir: 1,
      speed: 170
    },
    scraps: [],
    cameraY: 0,
    targetCameraY: 0,
    flashText: '',
    flashAlpha: 0,
    streak: 0
  });

  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => {
    try {
      return Number(localStorage.getItem('pj_v32_stack_best') || 0);
    } catch {
      return 0;
    }
  });
  const [status, setStatus] = useState('playing');

  const resetGame = useCallback(() => {
    soundEngine.playClick();
    gameRef.current = {
      status: 'playing',
      stack: [
        {
          x: (LOGICAL_W - INITIAL_W) / 2,
          w: INITIAL_W,
          color: '#2A2D37',
          label: 'FOUNDATION'
        }
      ],
      moving: {
        x: 32,
        w: INITIAL_W,
        dir: 1,
        speed: 170
      },
      scraps: [],
      cameraY: 0,
      targetCameraY: 0,
      flashText: '',
      flashAlpha: 0,
      streak: 0
    };
    setScore(0);
    setStatus('playing');
  }, []);

  const handleDrop = useCallback(() => {
    const g = gameRef.current;
    if (g.status !== 'playing') {
      resetGame();
      return;
    }

    const top = g.stack[g.stack.length - 1];
    const mov = g.moving;

    const delta = mov.x - top.x;
    const absDelta = Math.abs(delta);
    const stageIdx = (g.stack.length - 1) % STAGE_PALETTE.length;
    const stage = STAGE_PALETTE[stageIdx];

    // Check overlap
    const overlapLeft = Math.max(mov.x, top.x);
    const overlapRight = Math.min(mov.x + mov.w, top.x + top.w);
    const overlapW = overlapRight - overlapLeft;

    if (overlapW <= 4) {
      // Missed completely: whole moving piece falls as scrap
      soundEngine.playClick();
      g.scraps.push({
        x: mov.x,
        y: BASE_Y - g.stack.length * ROW_STEP,
        w: mov.w,
        color: stage.color,
        vx: mov.dir * 45,
        vy: 30,
        rot: 0,
        vRot: mov.dir * 1.4,
        alpha: 1
      });
      g.status = 'gameover';
      g.flashText = 'MISSED!';
      g.flashAlpha = 1;
      setStatus('gameover');
      return;
    }

    let placedX = overlapLeft;
    let placedW = overlapW;

    // Dead-center precision snap tolerance
    if (absDelta <= 7.5) {
      placedX = top.x;
      placedW = top.w;
      g.streak += 1;
      g.flashText = g.streak > 1 ? `PERFECT ×${g.streak}` : 'PERFECT!';
      g.flashAlpha = 1;
      soundEngine.playCoin();
    } else {
      g.streak = 0;
      soundEngine.playStamp();
      // Spawn trimmed overhang falling off the edge
      const scrapOnRight = delta > 0;
      const scrapW = mov.w - overlapW;
      const scrapX = scrapOnRight ? overlapRight : mov.x;
      g.scraps.push({
        x: scrapX,
        y: BASE_Y - g.stack.length * ROW_STEP,
        w: scrapW,
        color: stage.color,
        vx: scrapOnRight ? 65 : -65,
        vy: -20,
        rot: 0,
        vRot: scrapOnRight ? 2.4 : -2.4,
        alpha: 1
      });
    }

    const customLabel =
      g.stack.length <= STAGE_PALETTE.length
        ? stage.label
        : `BONUS +${g.stack.length - STAGE_PALETTE.length}`;

    g.stack.push({
      x: placedX,
      w: placedW,
      color: stage.color,
      label: customLabel
    });

    const newScore = g.stack.length - 1;
    setScore(newScore);
    setBestScore((prev) => {
      const next = Math.max(prev, newScore);
      try {
        localStorage.setItem('pj_v32_stack_best', String(next));
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });

    // Pan camera smoothly once tower reaches middle of frame
    if (newScore > 6) {
      g.targetCameraY = (newScore - 6) * ROW_STEP;
    }

    // Prepare next moving block alternating sides
    const nextDir = g.stack.length % 2 === 0 ? 1 : -1;
    const nextSpeed = Math.min(350, 170 + newScore * 13);
    g.moving = {
      x: nextDir === 1 ? 22 : LOGICAL_W - placedW - 22,
      w: placedW,
      dir: nextDir,
      speed: nextSpeed
    };
  }, [resetGame]);

  // Allow keyboard Spacebar when card focused
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;

    let animId;
    let prevNow = performance.now();

    const render = (now) => {
      animId = requestAnimationFrame(render);
      const dt = Math.min(0.04, Math.max(0.002, (now - prevNow) / 1000));
      prevNow = now;

      const g = gameRef.current;

      // Update gliding piece
      if (g.status === 'playing') {
        const mov = g.moving;
        const speedMult = liteMode ? 0.85 : 1;
        mov.x += mov.dir * mov.speed * speedMult * dt;
        if (mov.x <= 18) {
          mov.x = 18;
          mov.dir = 1;
        } else if (mov.x + mov.w >= LOGICAL_W - 18) {
          mov.x = LOGICAL_W - 18 - mov.w;
          mov.dir = -1;
        }
      }

      // Smooth camera lift
      g.cameraY += (g.targetCameraY - g.cameraY) * Math.min(1, dt * 8);

      // Update falling trimmed scraps
      for (let i = g.scraps.length - 1; i >= 0; i--) {
        const s = g.scraps[i];
        s.vy += 580 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.rot += s.vRot * dt;
        s.alpha -= dt * 1.35;
        if (s.alpha <= 0) {
          g.scraps.splice(i, 1);
        }
      }

      if (g.flashAlpha > 0) {
        g.flashAlpha = Math.max(0, g.flashAlpha - dt * 1.4);
      }

      // Draw crisp HiDPI scene
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#111114';
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Subtle architectural grid lines
      ctx.strokeStyle = 'rgba(255,255,255,0.035)';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < LOGICAL_W; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, LOGICAL_H);
        ctx.stroke();
      }
      for (let gy = (g.cameraY % 40); gy < LOGICAL_H; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(LOGICAL_W, gy);
        ctx.stroke();
      }

      ctx.save();
      ctx.translate(0, g.cameraY);

      // Draw stacked tower blocks
      const startDraw = Math.max(0, g.stack.length - 16);
      for (let i = startDraw; i < g.stack.length; i++) {
        const blk = g.stack[i];
        const by = BASE_Y - i * ROW_STEP;

        ctx.fillStyle = blk.color;
        pathRoundedBox(ctx, blk.x, by, blk.w, BLOCK_H, 6);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255,255,255,0.18)';
        ctx.lineWidth = 1;
        ctx.stroke();

        if (blk.w > 78) {
          ctx.fillStyle = i === 0 ? 'rgba(255,255,255,0.55)' : 'rgba(15,15,18,0.82)';
          ctx.font = '700 9.5px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(blk.label, blk.x + blk.w / 2, by + BLOCK_H / 2 + 0.5);
        }
      }

      // Draw active gliding bar
      if (g.status === 'playing') {
        const activeIdx = g.stack.length;
        const stage = STAGE_PALETTE[(activeIdx - 1) % STAGE_PALETTE.length];
        const my = BASE_Y - activeIdx * ROW_STEP;

        ctx.fillStyle = stage.color;
        pathRoundedBox(ctx, g.moving.x, my, g.moving.w, BLOCK_H, 6);
        ctx.fill();

        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        if (g.moving.w > 78) {
          ctx.fillStyle = '#0D0E12';
          ctx.font = '700 9.5px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(stage.label, g.moving.x + g.moving.w / 2, my + BLOCK_H / 2 + 0.5);
        }
      }

      // Draw trimmed overhang falling pieces
      g.scraps.forEach((s) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, s.alpha);
        ctx.translate(s.x + s.w / 2, s.y + BLOCK_H / 2);
        ctx.rotate(s.rot);
        ctx.fillStyle = s.color;
        pathRoundedBox(ctx, -s.w / 2, -BLOCK_H / 2, s.w, BLOCK_H, 4);
        ctx.fill();
        ctx.restore();
      });

      ctx.restore();

      // Feedback flash text near top center
      if (g.flashAlpha > 0 && g.flashText) {
        ctx.save();
        ctx.globalAlpha = g.flashAlpha;
        ctx.fillStyle = g.flashText === 'MISSED!' ? '#FF5D3A' : '#34D399';
        ctx.font = '700 13px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(g.flashText, LOGICAL_W / 2, 34);
        ctx.restore();
      }
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [liteMode]);

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="rounded-[26px] overflow-hidden bg-[#111114] text-white border border-black/15 shadow-[0_28px_60px_-16px_rgba(0,0,0,0.35)]">
        {/* Crisp Studio Arcade Top HUD */}
        <div className="px-5 py-3.5 bg-[#18191F] border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            <span className="font-mono text-[11px] font-bold tracking-wider uppercase text-white">
              Studio Stack
            </span>
          </div>

          <div className="flex items-center gap-3 font-mono text-[11px]">
            <span className="text-white/60">
              LVL <strong className="text-emerald-300">{String(score).padStart(2, '0')}</strong>
            </span>
            <span className="text-white/40">
              BEST <strong className="text-white/85">{String(bestScore).padStart(2, '0')}</strong>
            </span>
            <button
              type="button"
              onClick={resetGame}
              className="p-1.5 rounded-full bg-white/8 hover:bg-white/20 text-white/75 hover:text-white cursor-pointer transition-colors"
              aria-label="Restart Studio Stack"
              title="Restart game"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Playable One-Tap Canvas */}
        <div
          role="button"
          tabIndex={0}
          onPointerDown={() => handleDrop()}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault();
              handleDrop();
            }
          }}
          style={{ touchAction: 'pan-y' }}
          className="relative cursor-pointer select-none focus:outline-none"
          aria-label="Tap to drop and stack milestone block"
        >
          <canvas
            ref={canvasRef}
            className="w-full h-auto block"
          />

          {/* Compact Overlay on Game Over */}
          {status === 'gameover' && (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute inset-0 bg-black/55 backdrop-blur-[3px] flex flex-col items-center justify-center p-6 text-center space-y-3"
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-300">
                STACK COMPLETE
              </span>
              <h4 className="font-instrument text-3xl text-white">
                {score >= 7 ? 'Full Launch Shipped!' : `${score} ${score === 1 ? 'Layer' : 'Layers'} Stacked`}
              </h4>
              <p className="font-mono text-xs text-white/70">
                Best Streak Height: {bestScore}
              </p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  resetGame();
                }}
                className="mt-1 px-5 py-2 rounded-full bg-white text-black hover:bg-emerald-300 font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-lg"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Play Again</span>
              </button>
            </div>
          )}
        </div>

        {/* Bottom Instruction Strip */}
        <div className="px-5 py-2.5 bg-[#0C0C0F] border-t border-white/10 flex items-center justify-between font-mono text-[10px] text-white/50">
          <span>Tap canvas or Space to drop cleanly</span>
          <span className="text-emerald-400/90">Dead-center = Perfect!</span>
        </div>
      </div>
    </div>
  );
}
