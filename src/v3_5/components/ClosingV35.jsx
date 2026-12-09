import React, { useState } from 'react';
import { Plus, Minus, ArrowUp } from 'lucide-react';
import { v34Profile } from '../../v3_4/data/v34Data';
import { FAQ_V35 as v34Faqs } from '../data/offerV35';
import { useGuide, setGuideOff } from '../../v3_4/utils/guideV34';
import StudioGameBoyV34 from '../../v3_4/components/StudioGameBoyV34';
import BriefV35 from './BriefV35';
import { soundV35 } from '../utils/soundV35';

// FAQ, the brief, then the sign-off and the Pocket Boy bonus.
export default function ClosingV35({ liteMode, onToggleLiteMode, liveTime, onArcadePlayingChange }) {
  const guideOff = useGuide().off;
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <>
      <section id="faq" className="bg-[#0B0B0D] text-white pt-20 sm:pt-28 pb-4 border-t border-white/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          <div className="lg:col-span-5">
            <span className="pj-pixel text-[11px] uppercase tracking-[0.18em] text-white/55 block mb-3">Before you brief me</span>
            <h2 className="font-inter text-3xl sm:text-4xl font-semibold tracking-tight">Questions, answered.</h2>
          </div>
          <div className="lg:col-span-7 divide-y divide-white/10">
            {v34Faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q}>
                  <h3>
                    <button
                      type="button"
                      id={`faq-q-${idx}`}
                      aria-expanded={isOpen}
                      aria-controls={`faq-a-${idx}`}
                      onClick={() => {
                        soundV35.tap();
                        setOpenFaq(isOpen ? null : idx);
                      }}
                      className="w-full min-h-[56px] py-3 flex items-center justify-between gap-4 text-left group"
                    >
                      <span className="font-inter text-[15px] sm:text-base font-medium text-white/90">{faq.q}</span>
                      <span className="w-8 h-8 rounded-full bg-white/[0.06] group-hover:bg-white/15 flex items-center justify-center shrink-0">
                        {isOpen ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  </h3>
                  <div id={`faq-a-${idx}`} role="region" aria-labelledby={`faq-q-${idx}`} hidden={!isOpen}>
                    <p className="text-[15px] text-white/70 leading-relaxed pb-5 pr-10">{faq.a}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="project" className="bg-[#0B0B0D] text-white py-20 sm:py-28">
        <div className="max-w-2xl mx-auto px-5 sm:px-10 relative">
          <span className="pj-pixel text-[11px] uppercase tracking-[0.18em] text-white/55 block mb-3">Your turn</span>
          <h2 className="font-inter text-3xl sm:text-5xl font-semibold tracking-tight mb-3">
            Start a <span className="font-instrument italic font-normal">brief.</span>
          </h2>
          <p className="text-white/65 text-[15px] sm:text-base leading-relaxed mb-10">
            Tell me what you need. I read every brief myself and reply within 24 hours with scope, timeline and a quote.
          </p>
          <BriefV35 />
        </div>
      </section>

      <footer className="bg-[#050506] text-white pt-24 pb-12">
        <div className="max-w-6xl mx-auto px-5 sm:px-10">
          <div className="text-center pb-14 sm:pb-16 border-b border-white/10">
            <span className="pj-pixel text-xs text-white/55 block mb-3">Got a bottleneck?</span>
            <h2 className="font-inter text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-[-0.04em] mb-6">
              Let’s make it <span className="font-instrument italic font-normal">effortless.</span>
            </h2>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.04] border border-white/10 font-mono text-xs text-white/70">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{v34Profile.availability}</span>
            </span>
          </div>

          <div className="py-10 sm:py-12 mb-12 sm:mb-16">
            <StudioGameBoyV34 onPlayingChange={onArcadePlayingChange} />
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-12 border-b border-white/10">
            <div className="space-y-4">
              <div>
                <p className="font-inter text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-white/80 leading-snug">Visuals, Web &amp; Systems</p>
                <p className="font-instrument italic font-normal text-[40px] sm:text-5xl text-white leading-[1.06] tracking-[-0.01em] whitespace-nowrap mt-0.5">
                  by {v34Profile.name}.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-xs text-white/60">
                <span className="inline-flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>{v34Profile.location} {liveTime}</span>
                </span>
                <span className="text-white/30">·</span>
                <span>Direct brief replies within 24h</span>
              </div>
            </div>
          </div>

          <div className="pt-6 sm:pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 font-mono text-xs text-white/60">
            <span>© {new Date().getFullYear()} {v34Profile.name}</span>
            <button type="button" onClick={onToggleLiteMode} className="py-2 hover:text-white">
              {liteMode ? 'Reduced motion: on' : 'Reduced motion: off'}
            </button>
            <button type="button" onClick={() => setGuideOff(!guideOff)} className="py-2 hover:text-white">
              {guideOff ? 'Guide: off' : 'Guide: on'}
            </button>
            <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="py-2 inline-flex items-center gap-1 hover:text-white">
              <span>back to top</span>
              <ArrowUp className="w-3 h-3" />
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
