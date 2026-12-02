import React, { useEffect, useRef } from 'react';

/**
 * Editorial monochrome & emerald Pac-Chomp transition strip on pure #FFFFFF.
 * Gives Showcase 03 clean visual closure before the dark 3D Chessboard chapter begins.
 * Zero sound effects triggered to keep the ambient studio soundtrack uninterrupted.
 */
export default function PacChompDividerV34({ liteMode = false }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const visibleRef = useRef(true);
  const boostedRef = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = container.clientWidth || 390;
    const height = 56;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const applyCanvasSize = () => {
      width = Math.max(240, container.clientWidth || 390);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };
    applyCanvasSize();

    // Modulo distance along circular wrapping track from point A -> B (0..span)
    const spanOf = (w) => w + 72;
    const aheadDist = (chompX, dotX, span) => {
      const d = dotX - chompX;
      return ((d % span) + span) % span;
    };

    const particles = [];
    let lastPowerIndex = -1;

    const drawFrame = (chompX, elapsedSec, isMoving = true) => {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cy = height / 2;
      const span = spanOf(width);
      const spacing = width < 640 ? 28 : 34;
      const dotCount = Math.max(8, Math.floor((width - 16) / spacing));
      const startX = (width - (dotCount - 1) * spacing) / 2;

      // Subtle architectural center guide hairline
      ctx.strokeStyle = 'rgba(17, 17, 17, 0.07)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(width, cy);
      ctx.stroke();

      // Render minimalist square pixel pellets + every 5th Mint Core pellet
      for (let i = 0; i < dotCount; i++) {
        const dotX = startX + i * spacing;
        const distBehind = (chompX - dotX + span) % span;
        const distAhead = aheadDist(chompX, dotX, span);

        // Pellets disappear smoothly right inside mouth (~6px ahead) and fade back in cleanly 120..260px behind
        let alpha = 1;
        if (distAhead < 6 || distBehind < 120) {
          alpha = 0;
        } else if (distBehind >= 120 && distBehind < 250) {
          alpha = (distBehind - 120) / 130;
        }

        const isPower = i % 5 === 2;

        // Spawn tiny mint burst when an Emerald Core pixel gets chomped
        if (isMoving && isPower && distAhead < 5 && lastPowerIndex !== i) {
          lastPowerIndex = i;
          for (let p = 0; p < 5; p++) {
            const ang = (-0.75 + p * 0.37) * Math.PI * 0.5;
            particles.push({
              x: dotX,
              y: cy,
              vx: Math.cos(ang) * (1.2 + (p % 2) * 0.7),
              vy: Math.sin(ang) * 1.4 - 0.3,
              life: 1
            });
          }
        }

        if (alpha <= 0.02) continue;

        ctx.save();
        ctx.globalAlpha = alpha;
        if (isPower) {
          // Soft emerald halo around key pixels
          ctx.fillStyle = 'rgba(14, 159, 110, 0.16)';
          ctx.beginPath();
          ctx.arc(dotX, cy, 8, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#0E9F6E';
          ctx.fillRect(dotX - 3.5, cy - 3.5, 7, 7);
        } else {
          ctx.fillStyle = 'rgba(17, 17, 17, 0.24)';
          ctx.fillRect(dotX - 2, cy - 2, 4, 4);
        }
        ctx.restore();
      }

      // Update & draw crisp mini mint burst pixels
      for (let idx = particles.length - 1; idx >= 0; idx--) {
        const pt = particles[idx];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life -= 0.045;
        if (pt.life <= 0) {
          particles.splice(idx, 1);
          continue;
        }
        ctx.fillStyle = `rgba(14, 159, 110, ${Math.max(0, pt.life * 0.85)})`;
        ctx.fillRect(pt.x - 1.5, pt.y - 1.5, 3, 3);
      }

      // Draw crisp Obsidian (#111114) Editorial Chomper (zero bright yellow cartoon cheese)
      const r = width < 640 ? 11.5 : 13;
      const mouthAngle = isMoving
        ? 0.08 + 0.56 * Math.abs(Math.sin(elapsedSec * (boostedRef.current ? 13 : 8.5)))
        : 0.44;

      if (chompX >= -r * 2 && chompX <= width + r * 2) {
        // Subtle soft ground shadow on pure white
        ctx.fillStyle = 'rgba(17, 17, 17, 0.08)';
        ctx.beginPath();
        ctx.ellipse(chompX, cy + r + 5, r * 0.72, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Main obsidian disc with clean wedge mouth
        ctx.fillStyle = '#111114';
        ctx.beginPath();
        ctx.moveTo(chompX, cy);
        ctx.arc(chompX, cy, r, mouthAngle, Math.PI * 2 - mouthAngle);
        ctx.closePath();
        ctx.fill();

        // Signature mint-white eye dot
        ctx.fillStyle = '#C8FFE8';
        ctx.beginPath();
        ctx.arc(chompX + r * 0.16, cy - r * 0.46, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const resizeObserver = new ResizeObserver(() => {
      applyCanvasSize();
      if (liteMode) drawFrame(0.42 * width, 0, false);
    });
    resizeObserver.observe(container);

    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = Boolean(entry?.isIntersecting);
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(container);

    if (liteMode) {
      drawFrame(0.42 * width, 0, false);
      return () => {
        resizeObserver.disconnect();
        io.disconnect();
      };
    }

    let animId;
    let chompX = -24;
    let prevMs = performance.now();
    const startMs = prevMs;

    const tick = (now) => {
      animId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - prevMs) / 1000));
      prevMs = now;

      if (!visibleRef.current || document.hidden) return;

      const baseSpeed = width < 640 ? 78 : 108;
      const speed = boostedRef.current ? baseSpeed * 1.65 : baseSpeed;
      chompX += speed * dt;

      const span = spanOf(width);
      if (chompX > width + 48) {
        chompX = chompX - span;
        lastPowerIndex = -1;
      }

      drawFrame(chompX, (now - startMs) / 1000, true);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      io.disconnect();
    };
  }, [liteMode]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      onPointerEnter={() => {
        boostedRef.current = true;
      }}
      onPointerLeave={() => {
        boostedRef.current = false;
      }}
      onClick={() => {
        boostedRef.current = true;
        setTimeout(() => {
          boostedRef.current = false;
        }, 1200);
      }}
      className="w-full bg-white py-8 sm:py-12 overflow-hidden select-none"
    >
      <canvas ref={canvasRef} className="block w-full h-14 pointer-events-none" />
    </div>
  );
}
