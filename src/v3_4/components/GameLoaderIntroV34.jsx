import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, ArrowRight } from 'lucide-react';

const BOOT_MESSAGES = [
  'INITIALIZING STUDIO SPACE',
  'CALIBRATING 3D LIFECYCLE STAGE',
  'MASTERING AMBIENT SYNTH',
  'READY TO EXPLORE'
];

export default function GameLoaderIntroV34({ liteMode, onPrepareAudio, onEnter }) {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (liteMode) {
      setProgress(100);
      setReady(true);
      return;
    }

    let rafId;
    const duration = 1150;
    const start = performance.now();

    const step = (now) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Fast responsive easing curve
      const eased = 1 - Math.pow(1 - t, 2.4);
      const pct = Math.min(100, Math.round(eased * 100));
      setProgress(pct);

      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setReady(true);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [liteMode]);

  const handleLaunch = (withAudio) => {
    if (exiting) return;
    // Unlock Web Audio synchronously inside the direct user tap (required for iOS/Safari)
    onPrepareAudio?.({ withAudio });
    setExiting(true);
    setTimeout(() => {
      onEnter?.({ withAudio });
    }, liteMode ? 120 : 520);
  };

  const msgIdx = Math.min(
    BOOT_MESSAGES.length - 1,
    Math.floor((progress / 100) * (BOOT_MESSAGES.length - 0.01))
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Studio experience loader"
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden select-none transition-opacity duration-500 ${
        exiting ? 'pointer-events-none' : ''
      }`}
    >
      {/* Top Curtain Shutter */}
      <div
        className={`fixed inset-x-0 top-0 h-1/2 bg-[#050506] border-b border-white/10 transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
          exiting ? '-translate-y-full' : 'translate-y-0'
        }`}
      />

      {/* Bottom Curtain Shutter */}
      <div
        className={`fixed inset-x-0 bottom-0 h-1/2 bg-[#050506] border-t border-white/10 transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
          exiting ? 'translate-y-full' : 'translate-y-0'
        }`}
      />

      {/* Subtle Corner Bracket Accents (Game HUD aesthetic) */}
      <div
        className={`relative z-10 w-full max-w-md mx-5 p-7 sm:p-9 rounded-3xl bg-[#0B0C10]/90 border border-white/15 shadow-[0_32px_80px_rgba(0,0,0,0.75)] text-center transition-all duration-400 ${
          exiting ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        {/* Pixel-Meets-Vector Emblem */}
        <div className="flex items-center justify-center gap-3 mb-7">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#38BDF8] via-[#A78BFA] to-[#F472B6] p-[1.5px] shadow-lg">
            <div className="w-full h-full rounded-[10px] bg-[#0B0C10] flex items-center justify-center font-mono text-sm font-bold text-white tracking-wider">
              PJ
            </div>
          </div>
          <div className="text-left">
            <span className="font-inter text-xs font-semibold tracking-wider uppercase text-white block">
              Pronay Jalvi
            </span>
            <span className="font-mono text-[10px] text-white/45 block">
              Brand · Web · Product Studio
            </span>
          </div>
        </div>

        {/* Arcade Boot Progress Meter */}
        <div className="space-y-2.5 mb-7">
          <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em]">
            <span className="text-emerald-400">{BOOT_MESSAGES[msgIdx]}</span>
            <span className="text-white/75 tabular-nums">{String(progress).padStart(3, '0')}%</span>
          </div>

          <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden p-[2px]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#34D399] via-[#38BDF8] to-[#A78BFA] transition-[width] duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Tactile Start Controls (Unlock Audio Gesture Cleanly) */}
        <div
          className={`space-y-3 transition-all duration-400 ${
            ready ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
          }`}
        >
          <button
            type="button"
            onClick={() => handleLaunch(true)}
            className="w-full py-3.5 px-6 rounded-full bg-white hover:bg-emerald-300 text-black font-inter text-xs sm:text-sm font-semibold flex items-center justify-center gap-2.5 cursor-pointer transition-all shadow-[0_12px_32px_rgba(255,255,255,0.18)]"
          >
            <Volume2 className="w-4 h-4 text-emerald-700" />
            <span>Enter Studio Experience</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => handleLaunch(false)}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] text-white/50 hover:text-white transition-colors cursor-pointer py-1"
          >
            <VolumeX className="w-3.5 h-3.5" />
            <span>enter muted</span>
          </button>
        </div>
      </div>
    </div>
  );
}
