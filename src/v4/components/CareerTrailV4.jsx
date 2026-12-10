import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import FlowLineV4, { sideRun, gutters } from './FlowLineV4';

// Career trail. Desktop: the chapter holds while the years travel left to right, and the guide
// line becomes the timeline itself. Phones, small screens and reduced motion: a vertical list.
const STOPS = [
  { year: '2018–21', company: 'Cognizant · AM Infotronix · Smart House', role: 'Systems & film ops', result: 'IT ticketing workflows (Bitrix, Freshdesk) and 2 short-film productions.', color: '#94A3B8' },
  { year: '2019–20', company: 'MONKe, Mumbai', role: 'Co-founder · storefront & go-to-market', result: 'Ran the storefront and Amazon pricing on Seller Central data, with my own money on the line.', color: '#FF5D3A' },
  { year: '2021–22', company: 'Bhoomi Farms, Bengaluru', role: 'Consumer discovery & positioning', result: '60+ buyer calls a week, turned into service and positioning fixes.', color: '#34D399' },
  { year: '2023', company: 'OLIVER for Hindustan Unilever', role: 'Account executive · campaign delivery', result: '10+ HUL e-commerce, YouTube and social campaigns shipped on schedule.', color: '#60A5FA' },
  { year: '2023–24', company: 'Founder advisory', role: 'Jewellery · apparel · FMCG · agri', result: 'Launch identities, packaging and lead-capture pages for early founders.', color: '#FBBF24' },
  { year: 'Now', company: 'Independent studio', role: 'AI shoots · storefronts · ops tools', result: 'B.E. in Electrical & Electronics plus certified product management. One builder, problem to launch.', color: '#818CF8' }
];

const Heading = ({ className = '' }) => (
  <div className={className}>
    <span className="pj-pixel text-[11px] uppercase tracking-[0.2em] text-white/55 block mb-3">Experience · since 2018</span>
    <h2 className="font-inter text-[34px] sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.05]">
      Six stops. <span className="font-instrument italic font-normal text-white/80">Each one is a service I sell now.</span>
    </h2>
  </div>
);

const Stop = ({ s, i }) => (
  <>
    <span data-node={i} aria-hidden="true" className="absolute w-[15px] h-[15px]" style={{ background: s.color, boxShadow: `0 0 0 4px #0A0A0C, 0 0 18px ${s.color}88` }} />
    <div className="pj-pixel text-[12px] tracking-wider" style={{ color: s.color }}>{s.year}</div>
    <div className="font-inter font-semibold text-[15px] mt-1 leading-snug">{s.company}</div>
    <div className="text-[12px] text-white/55 mt-0.5 leading-snug">{s.role}</div>
    <p className="text-[13px] text-white/75 mt-2 leading-relaxed">{s.result}</p>
  </>
);

function useSideways(liteMode) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px) and (min-height: 620px)');
    const set = () => setOn(mq.matches && !liteMode);
    set();
    mq.addEventListener?.('change', set);
    return () => mq.removeEventListener?.('change', set);
  }, [liteMode]);
  return on;
}

export default function CareerTrailV4({ liteMode }) {
  const sideways = useSideways(liteMode);
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const [extra, setExtra] = useState(0);
  const [p, setP] = useState(0);

  useLayoutEffect(() => {
    if (!sideways) return undefined;
    const measure = () => setExtra(Math.max(0, (trackRef.current?.scrollWidth || 0) - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(trackRef.current);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [sideways]);

  useEffect(() => {
    if (!sideways) return undefined;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = sectionRef.current.getBoundingClientRect();
      const run = Math.max(1, r.height - window.innerHeight);
      setP(Math.min(1, Math.max(0, -r.top / run)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [sideways, extra]);

  if (!sideways) {
    return (
      <section id="career" className="relative bg-[#0A0A0C] text-white pt-20 sm:pt-28 pb-16 sm:pb-24 border-t border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-10 pl-7 sm:pl-10">
          <Heading className="max-w-3xl" />
          <ol className="mt-12 grid gap-8" data-testid="career-trail">
            {STOPS.map((s, i) => (
              <li key={s.year + s.company} className="relative pl-8 min-w-0 [&>[data-node]]:left-0 [&>[data-node]]:top-0.5">
                <Stop s={s} i={i} />
              </li>
            ))}
          </ol>
        </div>
        <FlowLineV4 build={sideRun('L', 'R')} />
      </section>
    );
  }

  // The line is the timeline: in from the left gutter, through every year (a small kink between
  // stops, a rise at "Now"), then out at the right gutter for the next chapter.
  const buildTimeline = (m) => {
    const nodes = [...m.host.querySelectorAll('[data-node]')].map((n) => m.rel(n));
    if (!nodes.length) return [];
    const y = nodes[0].cy;
    const pts = [[m.L, 0], [m.L + 6, y * 0.5], [m.L - 4, y - 70], [m.L + 30, y - 10], [nodes[0].cx - 60, y + 6]];
    nodes.forEach((n, i) => {
      pts.push([n.cx, n.cy]);
      const next = nodes[i + 1];
      if (next) {
        const gap = next.cx - n.cx;
        pts.push([n.cx + gap * 0.4, y + (i % 2 ? -12 : 12)], [n.cx + gap * 0.6, y + (i % 2 ? 10 : -10)]);
      }
    });
    const last = nodes[nodes.length - 1];
    const exitX = m.w - (m.vw - gutters(m.vw).R);
    pts.push([last.cx + 70, y - 70], [last.cx + 150, y - 90], [Math.max(last.cx + 220, exitX - 40), y + 40], [exitX, m.h - 40], [exitX, m.h]);
    return pts;
  };

  return (
    <section
      id="career"
      ref={sectionRef}
      className="relative bg-[#0A0A0C] text-white border-t border-white/10"
      style={{ height: `calc(100vh + ${extra}px)` }}
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="absolute top-[16vh] inset-x-0 max-w-6xl mx-auto px-10 pointer-events-none">
          <Heading className="max-w-2xl" />
        </div>
        <div
          ref={trackRef}
          className="relative h-full flex items-stretch will-change-transform"
          style={{ transform: `translateX(${-p * extra}px)`, width: 'max-content' }}
          data-testid="career-trail"
        >
          <ol className="flex items-start shrink-0 pt-[54vh] pr-[18vw] pl-[max(40px,calc((100vw_-_1152px)/2_+_40px))]">
            {STOPS.map((s, i) => (
              <li key={s.year + s.company} className="relative w-[300px] xl:w-[330px] pr-10 pt-8 [&>[data-node]]:left-0 [&>[data-node]]:-top-2">
                <Stop s={s} i={i} />
              </li>
            ))}
          </ol>
          <FlowLineV4 build={buildTimeline} deps={[extra]} progress={0.12 + p * 0.88} />
        </div>
      </div>
    </section>
  );
}
