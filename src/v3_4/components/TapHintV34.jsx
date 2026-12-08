import React, { useEffect, useRef, useState } from 'react';

// A small animated hand that shows people where to tap (or which way to swipe) — no words.
// Place it inside the thing to tap (positioned with left/top); it centres itself on that point.
// areaRef: watch / dismiss on a different element. anchorRef: lets a 3D scene move the cue each frame.
// It appears once that area is on screen and goes away for good the first time someone touches it.
const seenKey = (id) => `pj-hint-${id}`;

// 8-bit pointing hand, drawn pixel by pixel to match the voxel figure, Game Boy and dithered board.
// '#' outline, 'w' fill, 's' shade.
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
const HAND_RECTS = HAND.flatMap((row, y) =>
  [...row].map((c, x) => (c === '.' ? null : { x, y, c })).filter(Boolean)
);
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

function PixelHand({ dark }) {
  const ink = dark ? '#ffffff' : '#0b0b0d';
  const fill = dark ? '#111111' : '#ffffff';
  const shade = dark ? '#2a2a2e' : '#cfd3da';
  return (
    <svg
      className="pj-hint-hand absolute -left-[9px] top-[1px]"
      width="32"
      height="34"
      viewBox="0 0 16 17"
      shapeRendering="crispEdges"
    >
      {HAND_RECTS.map(({ x, y, c }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={c === '#' ? ink : c === 's' ? shade : fill} />
      ))}
    </svg>
  );
}

function wasSeen(id) {
  try {
    return window.localStorage.getItem(seenKey(id)) === '1';
  } catch {
    return false;
  }
}

function markSeen(id) {
  try {
    window.localStorage.setItem(seenKey(id), '1');
  } catch {
    /* private mode: the hint just comes back next visit */
  }
}

export default function TapHintV34({ id, kind = 'tap', className = '', style, dark = false, hidden = false, areaRef, anchorRef }) {
  const ref = useRef(null);
  const [done, setDone] = useState(() => wasSeen(id));
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (done) return undefined;
    const el = ref.current;
    const area = areaRef?.current || el?.parentElement;
    if (!area) return undefined;
    let timer = null;
    const io = new IntersectionObserver(
      ([e]) => {
        clearTimeout(timer);
        // A short pause after it arrives, so the cue reads as a nudge rather than noise.
        if (e.isIntersecting) timer = setTimeout(() => setInView(true), 500);
        else setInView(false);
      },
      { rootMargin: '-22% 0px -22% 0px' }
    );
    io.observe(area);
    const dismiss = () => {
      markSeen(id);
      setDone(true);
    };
    area.addEventListener('pointerdown', dismiss);
    return () => {
      clearTimeout(timer);
      io.disconnect();
      area.removeEventListener('pointerdown', dismiss);
    };
  }, [id, done, areaRef]);

  if (done) return null;
  const show = inView && !hidden;

  return (
    <span
      ref={(node) => {
        ref.current = node;
        if (anchorRef) anchorRef.current = node;
      }}
      aria-hidden="true"
      data-hint={id}
      style={style}
      className={`pointer-events-none absolute z-30 w-0 h-0 transition-opacity duration-300 ${
        show ? 'opacity-100' : 'opacity-0'
      } ${className}`}
    >
      {show && (
        <span className={`pj-hint pj-hint-${kind} absolute left-0 top-0`}>
          {SPARKS.map(([dx, dy], i) => (
            <span key={i} className="pj-hint-spark" style={{ '--dx': dx, '--dy': dy }} />
          ))}
          <PixelHand dark={dark} />
        </span>
      )}
    </span>
  );
}
