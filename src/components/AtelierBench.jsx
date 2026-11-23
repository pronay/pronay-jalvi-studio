import React from 'react';
import { ShieldCheck, UserCheck, Sparkles, Mail, CheckCircle2 } from 'lucide-react';
import { atelierBench, studioConfig } from '../data/portfolioData';

export default function AtelierBench({ onOpenInquiry }) {
  return (
    <section id="bench" className="py-24 bg-obsidian-950 border-t border-editorial-border/60">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-16">
          <div className="text-[11px] font-medium tracking-[0.25em] text-champagne-400 uppercase mb-3 flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>The Production Model</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-light text-alabaster tracking-tight">
            Founder-Led Direction. <br />
            <span className="italic font-normal text-gold-gradient">Elite Specialized Bench.</span>
          </h2>
          <p className="text-sm sm:text-base text-editorial-muted font-light mt-4 leading-relaxed">
            You don't manage fragmented freelancers or unvetted prompt engineers. Pronay Jalvi leads your strategy and creative direction, deploying a private bench of senior fashion, motion, and digital specialists.
          </p>
        </div>

        {/* Founder Card */}
        <div className="p-8 sm:p-10 rounded-2xl bg-gradient-to-br from-obsidian-850 to-obsidian-900 border border-champagne-400/30 mb-12 shadow-2xl relative overflow-hidden">
          
          <div className="absolute top-0 right-0 w-80 h-80 bg-champagne-400/5 rounded-full blur-[90px] pointer-events-none"></div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">
            <div className="md:col-span-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-champagne-400/10 border border-champagne-400/30 text-[10px] uppercase tracking-widest text-champagne-300 font-semibold mb-4">
                <UserCheck className="w-3.5 h-3.5" />
                <span>Executive Creative Director</span>
              </div>
              <h3 className="font-serif text-3xl sm:text-4xl font-light text-alabaster">
                {atelierBench.director.name}
              </h3>
              <p className="text-xs uppercase tracking-widest text-editorial-muted mt-1 mb-4 font-medium">
                {atelierBench.director.role}
              </p>
              <p className="text-sm sm:text-base text-editorial-muted font-light leading-relaxed max-w-2xl mb-6">
                {atelierBench.director.bio}
              </p>

              <div className="flex flex-wrap items-center gap-6 text-xs text-editorial-muted">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-champagne-400" />
                  <span>Single Point of Contact</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-champagne-400" />
                  <span>End-to-End Creative Accountability</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-champagne-400" />
                  <span>Direct Founder Consultation</span>
                </span>
              </div>
            </div>

            <div className="md:col-span-4 flex flex-col items-start md:items-end justify-center">
              <button
                onClick={() => onOpenInquiry('Direct Consultation with Pronay')}
                className="px-6 py-3 rounded-full bg-champagne-400 hover:bg-champagne-300 text-obsidian-950 text-xs uppercase tracking-wider font-bold transition-all shadow-lg shadow-champagne-400/10"
              >
                Schedule Briefing
              </button>
              <span className="text-[11px] text-editorial-muted mt-2 font-mono">
                {atelierBench.director.contact}
              </span>
            </div>
          </div>
        </div>

        {/* The Specialists Bench Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {atelierBench.specialists.map((spec, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-obsidian-900 border border-editorial-border hover:border-editorial-muted transition-colors flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] uppercase tracking-widest text-champagne-400 font-semibold block mb-2">
                  {spec.experience}
                </span>
                <h4 className="font-serif text-xl font-light text-alabaster mb-3">
                  {spec.title}
                </h4>
                <p className="text-xs text-editorial-muted font-light leading-relaxed">
                  {spec.role}
                </p>
              </div>

              <div className="pt-4 mt-6 border-t border-editorial-border/60 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span className="text-[10px] uppercase tracking-wider text-editorial-muted">
                  Active Atelier Member
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
