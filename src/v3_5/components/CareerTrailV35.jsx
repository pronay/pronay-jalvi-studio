import React from 'react';

// Career trail: year, company, role and one result. Horizontal on desktop, vertical on phones.
const STOPS = [
  { year: '2018–21', company: 'Cognizant · AM Infotronix · Smart House', role: 'Systems & film ops', result: 'IT ticketing workflows (Bitrix, Freshdesk) and 2 short-film productions.', color: '#94A3B8' },
  { year: '2019–20', company: 'MONKe, Mumbai', role: 'Co-founder · storefront & go-to-market', result: 'Ran the storefront and Amazon pricing on Seller Central data, with my own money on the line.', color: '#FF5D3A' },
  { year: '2021–22', company: 'Bhoomi Farms, Bengaluru', role: 'Consumer discovery & positioning', result: '60+ buyer calls a week, turned into service and positioning fixes.', color: '#34D399' },
  { year: '2023', company: 'OLIVER for Hindustan Unilever', role: 'Account executive · campaign delivery', result: '10+ HUL e-commerce, YouTube and social campaigns shipped on schedule.', color: '#60A5FA' },
  { year: '2023–24', company: 'Founder advisory', role: 'Jewellery · apparel · FMCG · agri', result: 'Launch identities, packaging and lead-capture pages for early founders.', color: '#FBBF24' },
  { year: 'Now', company: 'Independent studio', role: 'AI shoots · storefronts · ops tools', result: 'B.E. in Electrical & Electronics plus certified product management. One builder, problem to launch.', color: '#818CF8' }
];

export default function CareerTrailV35() {
  return (
    <section id="career" className="bg-[#0A0A0C] text-white pt-20 sm:pt-28 pb-16 sm:pb-24 border-t border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-10">
        <span className="pj-pixel text-[11px] uppercase tracking-[0.2em] text-white/55 block mb-3">Experience · since 2018</span>
        <h2 className="font-inter text-[34px] sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.05] max-w-3xl">
          Six stops. <span className="font-instrument italic font-normal text-white/80">Each one is a service I sell now.</span>
        </h2>

        <ol className="mt-12 relative grid gap-8 lg:gap-4 lg:grid-cols-6" data-testid="career-trail">
          <span aria-hidden="true" className="absolute left-[7px] top-2 bottom-2 w-px lg:left-0 lg:right-0 lg:top-[7px] lg:bottom-auto lg:w-auto lg:h-px bg-[repeating-linear-gradient(to_bottom,rgba(255,255,255,0.25)_0_4px,transparent_4px_8px)] lg:bg-[repeating-linear-gradient(to_right,rgba(255,255,255,0.25)_0_4px,transparent_4px_8px)]" />
          {STOPS.map((s) => (
            <li key={s.year + s.company} className="relative pl-8 lg:pl-0 lg:pt-8 min-w-0">
              <span aria-hidden="true" className="absolute left-0 top-0.5 lg:top-0 w-[15px] h-[15px]" style={{ background: s.color, boxShadow: `0 0 0 3px #0A0A0C, 0 0 18px ${s.color}88` }} />
              <div className="pj-pixel text-[12px] tracking-wider" style={{ color: s.color }}>{s.year}</div>
              <div className="font-inter font-semibold text-[15px] mt-1 leading-snug">{s.company}</div>
              <div className="text-[12px] text-white/55 mt-0.5 leading-snug">{s.role}</div>
              <p className="text-[13px] text-white/75 mt-2 leading-relaxed">{s.result}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
