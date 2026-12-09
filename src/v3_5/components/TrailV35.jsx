import React, { useEffect, useRef, useState } from 'react';

// A tiny pixel Pronay (8×8) for the trail.
const SPRITE = [
  '..hhhh..',
  '.hhhhhh.',
  'hhssssh.',
  '.sesses.',
  '.ssssss.',
  '..smms..',
  '.oooooo.',
  '.o.oo.o.'
];
const COLORS = { h: '#1C1C22', s: '#E0A36E', e: '#1C1C22', m: '#B5634B', o: '#F5F5F5' };

function Sprite() {
  return (
    <svg width="16" height="16" viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true">
      {SPRITE.flatMap((row, y) =>
        [...row].map((c, x) => (c === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={COLORS[c]} />))
      )}
    </svg>
  );
}

// The dotted trail down the edge: one dot per section, lit once passed, with you walking it.
export default function TrailV35({ chapters, current, onNavigate }) {
  const [marks, setMarks] = useState([]);
  const spriteRef = useRef(null);
  const fillRef = useRef(null);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setMarks(
        chapters.map((c) => {
          const el = c.id === 'top' ? null : document.getElementById(c.id);
          const y = el ? el.getBoundingClientRect().top + window.scrollY : 0;
          return { id: c.id, label: c.label, at: Math.min(1, y / max) };
        })
      );
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const p = Math.min(1, Math.max(0, window.scrollY / max));
        if (spriteRef.current) spriteRef.current.style.top = `${p * 100}%`;
        if (fillRef.current) fillRef.current.style.transform = `scaleY(${p})`;
      });
    };
    measure();
    onScroll();
    const ro = new ResizeObserver(() => {
      measure();
      onScroll();
    });
    ro.observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [chapters]);

  const curIdx = chapters.findIndex((c) => c.id === current);

  return (
    <div className="pj-chrome fixed z-40 right-1.5 sm:right-4 top-[18vh] bottom-[18vh] w-4 pointer-events-none" aria-hidden="true">
      <div className="absolute left-1/2 -translate-x-1/2 inset-y-0 w-px bg-[repeating-linear-gradient(to_bottom,rgba(255,255,255,0.22)_0_2px,transparent_2px_6px)]" />
      <div ref={fillRef} className="absolute left-1/2 -translate-x-1/2 inset-y-0 w-px bg-white/60 origin-top" style={{ transform: 'scaleY(0)' }} />
      {marks.map((m, i) => (
        <button
          key={m.id}
          type="button"
          tabIndex={-1}
          onClick={() => onNavigate(m.id)}
          title={m.label}
          className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 hidden sm:flex items-center justify-center pointer-events-auto"
          style={{ top: `${m.at * 100}%` }}
        >
          <span className={`block w-[5px] h-[5px] rounded-[1px] transition-colors ${i <= curIdx ? 'bg-white' : 'bg-white/25'}`} />
        </button>
      ))}
      <div ref={spriteRef} className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-90 hidden sm:block" style={{ top: 0 }}>
        <Sprite />
      </div>
    </div>
  );
}
