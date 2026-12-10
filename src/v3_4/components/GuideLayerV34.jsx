import React, { useEffect, useRef } from 'react';
import { GUIDE_SECTIONS, guideDone, getGuide, useGuide } from '../utils/guideV34';

// One pixel hand that walks the visitor down the page. In each section it shows the next action
// (tap, swipe or drag, start to finish), waits while they're busy, and moves on once it's done.
// Targets are marked in the page with data-guide="<step id>" (optionally data-guide-at="x,y").

// How each step is shown. Points are fractions of the target's box; `by` is a pixel offset from `from`.
// `motion` steps need dragging, which Reduced Motion turns off, so they're skipped there.
const STEPS = {
  scroll: { kind: 'drag', from: [0.5, 0.8], to: [0.5, 0.42], viewport: true },
  roles: { kind: 'tap', at: [0.8, 0.56] },
  'gallery-swipe': { kind: 'drag', from: [0.74, 0.55], to: [0.26, 0.55], motion: true },
  'gallery-open': { kind: 'tap' },
  'ops-switch': { kind: 'tap' },
  'ops-row': { kind: 'tap', at: [0.62, 0.5] },
  'store-shade': { kind: 'tap' },
  'store-add': { kind: 'tap' },
  'chess-drag': { kind: 'drag', from: [0.72, 0.62], to: [0.3, 0.62], motion: true },
  'chess-tap': { kind: 'tap' },
  'tiles-flick': { kind: 'drag', from: [0.3, 0.5], by: [120, -30], motion: true },
  'tiles-tap': { kind: 'tap' },
  'tools-edit': { kind: 'tap', at: [0.25, 0.3] },
  'arcade-cart': { kind: 'tap' },
  'arcade-a': { kind: 'tap' }
};

const IDLE_MS = 900; // the hand waits until the visitor has been still this long
const TAP_CYCLE = 2000;
const DRAG_CYCLE = 2800;

// Pixel sprites: '#' outline, 'w' fill, 's' shade.
const HAND = [
  '....##..........',
  '...#ww#.........',
  '...#ww#.........',
  '...#ww#.........',
  '...#ww###.......',
  '...#ww#ww##.....',
  '...#ww#ww#w##...',
  '.###ww#ww#w#w#..',
  '#ww#wwwwwwwwww#.',
  '#www#wwwwwwwww#.',
  '.#wwwwwwwwwwww#.',
  '..#wwwwwwwwwww#.',
  '..#wwwwwwwwwws#.',
  '...#wwwwwwwss#..',
  '....#wwwwwsss#..',
  '....#ssssssss#..',
  '....##########..'
];
const ARROW = [
  '#...........',
  '##..........',
  '#w#.........',
  '#ww#........',
  '#www#.......',
  '#wwww#......',
  '#wwwww#.....',
  '#wwwwww#....',
  '#wwwwwww#...',
  '#wwwwwwww#..',
  '#wwwwwwwww#.',
  '#wwwwww#####',
  '#www#ww#....',
  '#ww##ww#....',
  '#w#..#ww#...',
  '##...#ww#...',
  '......#ww#..',
  '......#ww#..',
  '.......##...'
];
const COIN = [
  '..####..',
  '.#yyyy#.',
  '#yhyyyy#',
  '#hyyyyo#',
  '#yyyyoo#',
  '#yyyooo#',
  '.#yooo#.',
  '..####..'
];
const COLORS = { '#': '#0b0b0d', w: '#ffffff', s: '#cfd3da', y: '#f5c542', h: '#fff6c8', o: '#d99a1e' };
const COIN_COLORS = { ...COLORS, '#': '#7a4a00' };

function Sprite({ map, scale, className, colors = COLORS }) {
  const w = map[0].length;
  const h = map.length;
  return (
    <svg className={className} width={w * scale} height={h * scale} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges">
      {map.flatMap((row, y) =>
        [...row].map((c, x) =>
          c === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={colors[c]} />
        )
      )}
    </svg>
  );
}

export function PixelCoin({ size = 2, className = '' }) {
  return <Sprite map={COIN} scale={size} colors={COIN_COLORS} className={className} />;
}

const SPARKS = [
  [0, -1],
  [0.75, -0.75],
  [1, 0],
  [0.75, 0.75],
  [0, 1],
  [-0.75, 0.75],
  [-1, 0],
  [-0.75, -0.75]
];

const lerp = (a, b, t) => a + (b - a) * t;
const stepped = (t, n) => Math.min(1, Math.floor(t * n) / n); // sprite-like motion
const snap = (v) => Math.round(v / 2) * 2;

export default function GuideLayerV34({ liteMode }) {
  const { off, coins, total, lastCoinAt } = useGuide();
  const rootRef = useRef(null);
  const pointerRef = useRef(null);
  const sparkRefs = useRef([]);
  const trailRef = useRef(null);
  const trailDoneRef = useRef(null);
  const handPosRef = useRef(null);
  const fineRef = useRef(false);
  if (typeof window !== 'undefined') fineRef.current = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  useEffect(() => {
    if (off) return undefined;
    const root = rootRef.current;
    const pointer = pointerRef.current;
    if (!root || !pointer) return undefined;
    const still = liteMode || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = fineRef.current;
    // Where the fingertip sits inside the sprite (sprites are drawn at 2x).
    const tip = fine ? [0, 0] : [9, 1];

    // Busy = a finger or key was used recently, or the page is still moving.
    let lastActive = performance.now();
    let lastScroll = 0;
    let down = false;
    const bump = () => {
      lastActive = performance.now();
    };
    const onScroll = () => {
      lastScroll = performance.now();
      if (window.scrollY > 150) guideDone('scroll');
    };
    const onDown = () => {
      down = true;
      bump();
    };
    const onUp = () => {
      down = false;
      bump();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', bump, { passive: true });
    window.addEventListener('keydown', bump);
    window.addEventListener('touchmove', bump, { passive: true });
    window.addEventListener('pointerdown', onDown, true);
    window.addEventListener('pointerup', onUp, true);
    window.addEventListener('pointercancel', onUp, true);

    // The open step closest to the middle of the screen (only the next step of each section counts).
    const pick = () => {
      const g = getGuide();
      const vh = window.innerHeight;
      let best = null;
      let bestD = Infinity;
      for (const sec of GUIDE_SECTIONS) {
        for (const id of sec.steps) {
          if (g.done.has(id)) continue;
          const spec = STEPS[id];
          if (!spec) continue;
          if (spec.motion && liteMode) continue;
          if (spec.viewport) {
            if (window.scrollY < 150) {
              best = { id, el: null };
              bestD = -1;
            }
            break;
          }
          const el = document.querySelector(`[data-guide~="${id}"]`);
          if (!el) continue;
          if (el.getClientRects().length) {
            const r = el.getBoundingClientRect();
            const cy = r.top + r.height / 2;
            if (r.bottom > vh * 0.12 && r.top < vh * 0.88) {
              const d = Math.abs(cy - vh / 2);
              if (d < bestD) {
                best = { id, el };
                bestD = d;
              }
            }
          }
          break;
        }
      }
      return best;
    };

    const pointOf = (cur, spec, key) => {
      const r = spec.viewport
        ? { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight }
        : cur.el.getBoundingClientRect();
      let f = spec[key] || [0.5, 0.5];
      if (key !== 'to') {
        const attr = cur.el?.dataset.guideAt;
        if (attr && key === (spec.kind === 'tap' ? 'at' : 'from')) f = attr.split(',').map(Number);
      }
      return { x: r.left + r.width * f[0], y: r.top + r.height * f[1] };
    };

    let cur = null;
    let shownAt = 0;
    let travelFrom = null;
    let showing = false;
    let lastPick = 0;
    let raf = 0;

    const hide = () => {
      if (!showing) return;
      showing = false;
      root.style.opacity = '0';
    };

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (now - lastPick > 250) {
        lastPick = now;
        const next = pick();
        if ((next && next.id) !== (cur && cur.id) || (next && cur && next.el !== cur.el)) {
          cur = next;
          if (showing) {
            travelFrom = handPosRef.current;
            shownAt = now;
          }
        }
      }
      const ready =
        cur && !down && now - lastActive > IDLE_MS && now - lastScroll > 350 && document.visibilityState === 'visible';
      if (!ready) {
        hide();
        return;
      }
      if (!showing) {
        showing = true;
        travelFrom = handPosRef.current;
        shownAt = now;
        root.style.opacity = '1';
      }

      const spec = STEPS[cur.id];
      const drag = spec.kind === 'drag';
      const a = pointOf(cur, spec, drag ? 'from' : 'at');
      const b = drag ? (spec.by ? { x: a.x + spec.by[0], y: a.y + spec.by[1] } : pointOf(cur, spec, 'to')) : a;

      // Coming from the last target: hop over in a few pixel steps first.
      let t = now - shownAt;
      let x = a.x;
      let y = a.y;
      let pressed = false;
      let spark = -1;
      let progress = 0;
      let alpha = 1;
      const travelMs = travelFrom && Math.hypot(travelFrom.x - a.x, travelFrom.y - a.y) > 30 && !still ? 420 : 0;
      if (t < travelMs) {
        const p = stepped(t / travelMs, 7);
        x = lerp(travelFrom.x, a.x, p);
        y = lerp(travelFrom.y, a.y, p);
      } else if (still) {
        progress = drag ? 1 : 0;
      } else {
        t -= travelMs;
        if (!drag) {
          const c = t % TAP_CYCLE;
          if (c < 450) {
            const p = stepped(c / 450, 4);
            x = a.x + (1 - p) * 14;
            y = a.y + (1 - p) * 20;
          }
          pressed = c >= 450 && c < 620;
          if (c >= 470 && c < 950) spark = (c - 470) / 480;
        } else {
          const c = t % DRAG_CYCLE;
          if (c < 350) {
            alpha = c / 350;
          } else if (c < 450) {
            pressed = true;
          } else if (c < 1550) {
            pressed = true;
            progress = stepped((c - 450) / 1100, 12);
            x = lerp(a.x, b.x, progress);
            y = lerp(a.y, b.y, progress);
          } else {
            x = b.x;
            y = b.y;
            progress = 1;
            pressed = c < 1700;
            if (c > 2300) alpha = 1 - (c - 2300) / 500;
          }
        }
      }

      x = snap(x);
      y = snap(y);
      handPosRef.current = { x, y };
      pointer.style.transform = `translate(${x - tip[0]}px, ${y - tip[1] + (pressed ? 2 : 0)}px)`;
      pointer.style.opacity = String(Math.max(0, Math.min(1, alpha)));

      sparkRefs.current.forEach((s, i) => {
        if (!s) return;
        if (spark < 0) {
          s.style.opacity = '0';
          return;
        }
        const k = stepped(spark, 3);
        const r = 8 + k * 14;
        s.style.opacity = spark < 0.66 ? '1' : spark < 0.85 ? '0.55' : '0';
        s.style.transform = `translate(${snap(a.x + SPARKS[i][0] * r) - 2}px, ${snap(a.y + SPARKS[i][1] * r) - 2}px)`;
      });

      const trail = trailRef.current;
      const doneLine = trailDoneRef.current;
      if (trail && doneLine) {
        trail.style.opacity = drag ? '1' : '0';
        doneLine.style.opacity = drag ? '1' : '0';
        if (drag) {
          trail.setAttribute('x1', a.x);
          trail.setAttribute('y1', a.y);
          trail.setAttribute('x2', b.x);
          trail.setAttribute('y2', b.y);
          doneLine.setAttribute('x1', a.x);
          doneLine.setAttribute('y1', a.y);
          doneLine.setAttribute('x2', lerp(a.x, b.x, progress));
          doneLine.setAttribute('y2', lerp(a.y, b.y, progress));
        }
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', bump);
      window.removeEventListener('keydown', bump);
      window.removeEventListener('touchmove', bump);
      window.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('pointerup', onUp, true);
      window.removeEventListener('pointercancel', onUp, true);
    };
  }, [off, liteMode]);

  if (off) return null;
  const coinPos = handPosRef.current;

  return (
    <>
      <div
        ref={rootRef}
        aria-hidden="true"
        className="fixed inset-0 z-[38] pointer-events-none transition-opacity duration-300"
        style={{ opacity: 0 }}
      >
        <svg className="absolute inset-0 w-full h-full overflow-visible">
          <line ref={trailRef} stroke="#34d399" strokeOpacity="0.45" strokeWidth="4" strokeDasharray="4 6" />
          <line ref={trailDoneRef} stroke="#34d399" strokeWidth="4" strokeDasharray="4 6" />
        </svg>
        {SPARKS.map((_, i) => (
          <span key={i} ref={(el) => (sparkRefs.current[i] = el)} className="pj-guide-spark" />
        ))}
        <div ref={pointerRef} className="absolute left-0 top-0 will-change-transform">
          <Sprite map={fineRef.current ? ARROW : HAND} scale={2} className="pj-guide-sprite" />
        </div>
      </div>

      {lastCoinAt > 0 && coinPos && (
        <div
          key={lastCoinAt}
          aria-hidden="true"
          className="pj-coin-pop fixed z-[39] pointer-events-none"
          style={{ left: coinPos.x - 8, top: coinPos.y - 28 }}
        >
          <PixelCoin size={2} />
        </div>
      )}

      {/* Desktop counter (phones show it in the section pill). */}
      {coins > 0 && (
        <div
          className="hidden md:flex fixed left-4 bottom-4 z-[38] items-center gap-1.5 px-3 h-9 rounded-full bg-[#111114]/90 backdrop-blur border border-white/15 font-mono text-xs text-white"
          aria-label={`Demos tried: ${coins} of ${total}`}
          title="Demos tried"
        >
          <PixelCoin size={2} />
          <span>
            {coins}/{total}
          </span>
        </div>
      )}
    </>
  );
}
