import React, { useEffect, useId, useLayoutEffect, useRef } from 'react';

// The dotted line that guides the whole page. Each chapter draws its own stretch; every stretch
// starts where the last one ended (left or right gutter), so together they read as one line.
// It draws itself as you scroll, stays drawn behind you, and a small sprite rides its tip.

// Smooth curve through points (Catmull-Rom → cubic Bézier).
export function smoothPath(pts) {
  if (!pts.length) return '';
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

// A loop drawn around a centre point, entered and left in the direction of travel.
export function loop(cx, cy, r, dir = 1) {
  return [
    [cx - r * dir, cy],
    [cx, cy + r],
    [cx + r * dir, cy],
    [cx, cy - r],
    [cx - r * 0.6 * dir, cy + r * 0.2]
  ];
}

// Where the gutters are for a page whose content is max-w-6xl with px-4 / sm:px-10.
export function gutters(w) {
  if (w < 640) return { L: 7, R: w - 7, phone: true };
  const content = Math.min(w, 1152);
  const edge = (w - content) / 2 + 40;
  const g = Math.max(14, edge / 2);
  return { L: g, R: w - g, phone: false };
}

const DOT = 'rgba(210,212,222,0.55)';

export default function FlowLineV4({ build, deps = [], progress = null, className = '', zIndex = 5 }) {
  const svgRef = useRef(null);
  const pathRef = useRef(null);
  const maskRef = useRef(null);
  const tipRef = useRef(null);
  const geo = useRef({ len: 0, samples: [] });
  const id = useId().replace(/:/g, '');
  const progRef = useRef(progress);
  progRef.current = progress;

  const draw = () => {
    const { len, samples } = geo.current;
    const path = pathRef.current;
    if (!path || !len) return;
    let drawn;
    if (progRef.current != null) {
      drawn = Math.max(0, Math.min(1, progRef.current)) * len;
    } else {
      // Draw up to the point of the line level with 62% down the screen.
      const top = svgRef.current.getBoundingClientRect().top;
      const target = window.innerHeight * 0.62 - top;
      drawn = len;
      for (const s of samples) {
        if (s.y > target) {
          drawn = s.l;
          break;
        }
      }
    }
    maskRef.current.style.strokeDashoffset = String(len - drawn);
    const tip = tipRef.current;
    if (drawn > 2 && drawn < len - 2) {
      const p = path.getPointAtLength(drawn);
      tip.setAttribute('transform', `translate(${p.x - 4},${p.y - 4})`);
      tip.style.opacity = '1';
    } else {
      tip.style.opacity = '0';
    }
  };

  const measure = () => {
    const svg = svgRef.current;
    const host = svg?.parentElement;
    if (!host) return;
    const box = host.getBoundingClientRect();
    const w = host.scrollWidth || box.width;
    const h = host.scrollHeight || box.height;
    const rel = (sel) => {
      const el = typeof sel === 'string' ? host.querySelector(sel) : sel;
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height, r: r.right - box.left, b: r.bottom - box.top, cx: r.left - box.left + r.width / 2, cy: r.top - box.top + r.height / 2 };
    };
    const g = gutters(window.innerWidth);
    // Gutters are page positions; convert them to this chapter's own coordinates.
    const pts = build({ w, h, host, vh: window.innerHeight, rel, vw: window.innerWidth, L: g.L - box.left, R: g.R - box.left, phone: g.phone }) || [];
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.style.width = `${w}px`;
    svg.style.height = `${h}px`;
    const d = smoothPath(pts.filter(Boolean));
    pathRef.current.setAttribute('d', d);
    maskRef.current.setAttribute('d', d);
    const len = pathRef.current.getTotalLength();
    const samples = [];
    const step = Math.max(6, len / 400);
    for (let l = 0; l <= len; l += step) samples.push({ l, y: pathRef.current.getPointAtLength(l).y });
    geo.current = { len, samples };
    maskRef.current.style.strokeDasharray = `${len} ${len + 10}`;
    draw();
  };

  useLayoutEffect(() => {
    measure();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    const host = svgRef.current?.parentElement;
    if (!host) return undefined;
    let raf = 0;
    const later = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    const ro = new ResizeObserver(later);
    ro.observe(host);
    window.addEventListener('resize', later);
    // Fonts and images shift layout after first paint.
    const t = setTimeout(later, 900);
    const onScroll = () => requestAnimationFrame(draw);
    if (progRef.current == null) window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      ro.disconnect();
      clearTimeout(t);
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', later);
      window.removeEventListener('scroll', onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (progress != null) draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress]);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      data-flow-line=""
      className={`absolute left-0 top-0 pointer-events-none overflow-visible ${className}`}
      style={{ zIndex }}
    >
      <defs>
        <mask id={`m${id}`} maskUnits="userSpaceOnUse">
          <path ref={maskRef} fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" style={{ transition: 'stroke-dashoffset 120ms linear' }} />
        </mask>
      </defs>
      <path ref={pathRef} fill="none" stroke={DOT} strokeWidth="2.2" strokeLinecap="round" strokeDasharray="0 7" mask={`url(#m${id})`} />
      <g ref={tipRef} style={{ opacity: 0, transition: 'opacity 200ms' }}>
        <rect width="8" height="8" fill="#F5C542" />
        <rect x="2" y="2" width="4" height="4" fill="#050506" />
        <rect width="8" height="8" fill="none" stroke="#F5C542" strokeOpacity="0.35" strokeWidth="6" />
      </g>
    </svg>
  );
}

// Wraps a chapter so its stretch of line can measure it.
export function FlowChapter({ build, deps, children, className = '' }) {
  return (
    <div className={`relative ${className}`}>
      {children}
      <FlowLineV4 build={build} deps={deps} />
    </div>
  );
}

// A gentle run down one gutter, with a soft wave so it never looks ruled.
export function gutterRun(x, y0, y1, amp = 10, every = 220) {
  const pts = [];
  const n = Math.max(1, Math.round((y1 - y0) / every));
  for (let i = 0; i <= n; i++) pts.push([x + (i % 2 ? amp : -amp) * (i === 0 || i === n ? 0 : 1), y0 + ((y1 - y0) * i) / n]);
  return pts;
}

// Phones: a calm, narrow line hugging the left edge, top to bottom.
export const phoneRun = ({ h, L }) => gutterRun(L, 0, h, 3, 160);

// Down one gutter and across the bottom padding to the other, so the next chapter picks it up.
export const sideRun = (from, to, extra = []) => (m) => {
  if (m.phone) return phoneRun(m);
  const a = m[from];
  const b = m[to];
  const pts = [...gutterRun(a, 0, Math.max(40, m.h - 90)), ...(typeof extra === 'function' ? extra(m) : extra)];
  if (from !== to) pts.push([a + (b - a) * 0.15, m.h - 40], [a + (b - a) * 0.85, m.h - 52], [b, m.h - 12]);
  pts.push([b, m.h]);
  return pts;
};
