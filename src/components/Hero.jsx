import React from 'react';
import { ArrowDown, Sparkles, CheckCircle2, Play } from 'lucide-react';
import { studioConfig } from '../data/portfolioData';

export default function Hero({ onOpenInquiry }) {
  return (
    <section className="relative min-h-screen pt-36 sm:pt-40 md:pt-44 pb-20 flex flex-col justify-center overflow-hidden bg-luxury-gradient">
      
      {/* Background ambient light orb */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-champagne-400/5 rounded-full blur-[140px] pointer-events-none -z-10 animate-subtle-pulse"></div>
      
      <div className="max-w-7xl mx-auto px-5 sm:px-6 md:px-10 w-full">
        
        {/* Editorial Sub-badge */}
        <div className="inline-flex max-w-full items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-full border border-champagne-400/30 bg-obsidian-850/90 backdrop-blur-sm text-[9.5px] sm:text-[11px] font-medium tracking-[0.12em] sm:tracking-[0.2em] text-champagne-300 uppercase mb-6 sm:mb-8 leading-normal shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-champagne-400 shrink-0" />
          <span className="hidden sm:inline">Haute Couture • Indian Ethnic • Fine Jewelry • Clean Beauty</span>
          <span className="inline sm:hidden">Couture • Indian Ethnic • Fine Jewelry • Beauty</span>
        </div>

        {/* Hero Headline */}
        <div className="max-w-4xl">
          <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-light tracking-tight leading-[1.05] text-alabaster mb-8">
            High-Art Editorial Campaigns. <br />
            <span className="italic font-normal text-gold-gradient">Zero Photoshoot Friction.</span>
          </h1>
          
          <p className="text-base sm:text-lg md:text-xl text-editorial-muted font-light leading-relaxed max-w-2xl mb-10">
            We transform flat-lays, ghost mannequins, and raw product samples into photorealistic runway lookbooks, cinematic video ads, and high-converting e-commerce experiences in <strong className="text-alabaster font-medium">72 hours</strong>.
          </p>
        </div>

        {/* Action CTAs */}
        <div className="flex flex-wrap items-center gap-4 mb-16">
          <button
            onClick={() => onOpenInquiry()}
            className="px-8 py-3.5 rounded-full bg-champagne-400 hover:bg-champagne-300 text-obsidian-950 text-xs uppercase tracking-[0.16em] font-bold shadow-lg shadow-champagne-400/10 hover:shadow-champagne-400/20 transition-all duration-300 transform hover:-translate-y-0.5"
          >
            Request Private Consultation
          </button>
          
          <a
            href="#transformations"
            className="px-7 py-3.5 rounded-full border border-editorial-border hover:border-champagne-400/60 bg-obsidian-850/60 hover:bg-obsidian-800 text-alabaster text-xs uppercase tracking-[0.16em] font-medium transition-all duration-300 flex items-center gap-2"
          >
            <span>See Transformations</span>
            <ArrowDown className="w-3.5 h-3.5 text-champagne-400" />
          </a>
        </div>

        {/* Live Metric Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-10 border-t border-editorial-border/60">
          {studioConfig.stats.map((stat, i) => (
            <div key={i} className="flex flex-col">
              <span className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light text-champagne-200 tracking-tight">
                {stat.value}
              </span>
              <span className="text-xs uppercase tracking-[0.14em] text-editorial-muted mt-1.5 font-medium">
                {stat.label}
              </span>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
