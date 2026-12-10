import React from 'react';

// Frames the older light demos as lit exhibits on the dark page, labelled as samples.
export default function ExhibitV35({ label, children, first, last }) {
  return (
    <div className={`bg-[#050506] px-2 sm:px-6 ${first ? 'pt-14 sm:pt-20' : 'pt-4'} ${last ? 'pb-16' : 'pb-4'}`}>
      <div className="max-w-[1400px] mx-auto">
        {label && (
          <div className="flex items-center gap-2 px-3 pb-3">
            <span className="w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_12px_#fcd34d]" />
            <span className="pj-pixel text-[11px] uppercase tracking-[0.18em] text-white/60">{label}</span>
          </div>
        )}
        <div data-exhibit="" className="rounded-[22px] sm:rounded-[32px] overflow-clip ring-1 ring-white/15 shadow-[0_0_0_6px_rgba(255,255,255,0.03),0_40px_120px_-40px_rgba(255,255,255,0.25)]">
          {children}
        </div>
      </div>
    </div>
  );
}
