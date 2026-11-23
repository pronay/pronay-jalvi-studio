import React, { useState } from 'react';
import { X, Copy, Check, Terminal, Sparkles, Camera, SunMedium, Play } from 'lucide-react';
import { promptPlaybooks } from '../data/portfolioData';

export default function PromptPlaybookModal({ isOpen, onClose, defaultNiche }) {
  const [copiedIndex, setCopiedIndex] = useState(null);

  if (!isOpen) return null;

  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-obsidian-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-obsidian-900 border border-editorial-border rounded-3xl p-6 sm:p-10 shadow-2xl">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full bg-obsidian-850 hover:bg-obsidian-800 text-editorial-muted hover:text-alabaster border border-editorial-border transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-champagne-400/10 border border-champagne-400/30 text-[10px] uppercase tracking-widest text-champagne-300 font-semibold mb-3">
            <Terminal className="w-3.5 h-3.5" />
            <span>Proprietary AI Prompt Architecture</span>
          </div>
          <h3 className="font-serif text-2xl sm:text-4xl font-light text-alabaster">
            The Craft Behind the Visuals
          </h3>
          <p className="text-xs sm:text-sm text-editorial-muted font-light mt-2 max-w-2xl">
            We don't use generic AI filters. Every campaign visual is synthesized with precise optical simulations, custom lighting rigs, and photorealistic fabric physics.
          </p>
        </div>

        {/* Playbook Cards */}
        <div className="space-y-6">
          {promptPlaybooks.map((pb, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-obsidian-850/80 border border-editorial-border flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs uppercase tracking-wider text-champagne-400 font-bold">
                    {pb.niche}
                  </span>
                  <span className="text-[11px] text-editorial-muted ml-2">
                    ({pb.system})
                  </span>
                </div>

                <div className="flex items-center gap-4 text-xs text-editorial-muted">
                  <span className="flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5 text-champagne-300" />
                    <span>{pb.camera}</span>
                  </span>
                  <span className="hidden sm:flex items-center gap-1.5">
                    <SunMedium className="w-3.5 h-3.5 text-champagne-300" />
                    <span>{pb.lighting}</span>
                  </span>
                </div>
              </div>

              {/* Prompt Box */}
              <div className="relative p-4 rounded-xl bg-obsidian-950 border border-editorial-border/80 font-mono text-xs text-alabaster/90 leading-relaxed">
                <p>{pb.promptSnippet}</p>
                <button
                  onClick={() => handleCopy(pb.promptSnippet, `p-${idx}`)}
                  className="absolute top-3 right-3 p-1.5 rounded-lg bg-obsidian-850 hover:bg-obsidian-800 text-editorial-muted hover:text-champagne-300 border border-editorial-border transition-colors flex items-center gap-1 text-[10px]"
                  title="Copy Prompt"
                >
                  {copiedIndex === `p-${idx}` ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              {/* Motion Directive */}
              <div className="flex items-start gap-2 text-xs text-editorial-muted font-sans bg-obsidian-900/60 p-3 rounded-lg border border-editorial-border/40">
                <Play className="w-4 h-4 text-champagne-400 shrink-0 mt-0.5 fill-current" />
                <div>
                  <strong className="text-alabaster font-medium">Runway Motion Directive: </strong>
                  <span>{pb.motionPrompt}</span>
                </div>
              </div>

            </div>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-editorial-border text-center">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-full bg-champagne-400 hover:bg-champagne-300 text-obsidian-950 text-xs uppercase tracking-wider font-bold transition-all"
          >
            Close Blueprint
          </button>
        </div>

      </div>
    </div>
  );
}
