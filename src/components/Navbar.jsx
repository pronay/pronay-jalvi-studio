import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, DollarSign } from 'lucide-react';
import { studioConfig } from '../data/portfolioData';

export default function Navbar({ currency, setCurrency, onOpenInquiry }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled 
        ? 'bg-obsidian-950/95 backdrop-blur-md border-b border-editorial-border/60 py-3 shadow-2xl' 
        : 'bg-obsidian-950/80 sm:bg-transparent backdrop-blur-md sm:backdrop-blur-none border-b border-editorial-border/30 sm:border-transparent py-3.5 sm:py-5'
    }`}>
      <div className="max-w-7xl mx-auto px-6 md:px-10 flex items-center justify-between">
        
        {/* Brand Masthead */}
        <a href="#" className="flex flex-col group">
          <div className="flex items-center gap-2">
            <span className="font-serif text-xl md:text-2xl tracking-[0.2em] uppercase font-light text-alabaster group-hover:text-champagne-300 transition-colors">
              {studioConfig.name}
            </span>
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-champagne-400"></span>
          </div>
          <span className="text-[10px] tracking-[0.25em] uppercase text-editorial-muted font-sans font-medium">
            Fashion & Beauty AI Atelier
          </span>
        </a>

        {/* Navigation Links */}
        <nav className="hidden lg:flex items-center gap-8 text-xs uppercase tracking-[0.18em] text-editorial-muted font-medium">
          <a href="#comparison" className="hover:text-alabaster transition-colors">The Advantage</a>
          <a href="#transformations" className="hover:text-alabaster transition-colors">Before / After</a>
          <a href="#lookbook" className="hover:text-alabaster transition-colors">Lookbook</a>
          <a href="#services" className="hover:text-alabaster transition-colors">Services</a>
          <a href="#bench" className="hover:text-alabaster transition-colors">The Atelier</a>
          <a href="#investment" className="hover:text-alabaster transition-colors">Investment</a>
        </nav>

        {/* Actions & Currency Toggle */}
        <div className="flex items-center gap-4">
          
          {/* Currency Switcher */}
          <div className="flex items-center bg-obsidian-850 border border-editorial-border rounded-full p-0.5 text-[11px] font-medium">
            <button
              onClick={() => setCurrency('USD')}
              className={`px-2.5 py-1 rounded-full transition-all ${
                currency === 'USD'
                  ? 'bg-champagne-400 text-obsidian-950 font-semibold shadow-sm'
                  : 'text-editorial-muted hover:text-alabaster'
              }`}
              title="Show prices in US Dollars"
            >
              $ USD
            </button>
            <button
              onClick={() => setCurrency('INR')}
              className={`px-2.5 py-1 rounded-full transition-all ${
                currency === 'INR'
                  ? 'bg-champagne-400 text-obsidian-950 font-semibold shadow-sm'
                  : 'text-editorial-muted hover:text-alabaster'
              }`}
              title="Show prices in Indian Rupees"
            >
              ₹ INR
            </button>
          </div>

          {/* Inquiry CTA */}
          <button
            onClick={() => onOpenInquiry()}
            className="hidden sm:inline-flex items-center gap-2 px-5 py-2 rounded-full border border-champagne-400/60 bg-champagne-400/10 text-champagne-200 hover:bg-champagne-400 hover:text-obsidian-950 text-xs uppercase tracking-wider font-semibold transition-all duration-300 group"
          >
            <span>Book Consultation</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden text-editorial-muted hover:text-alabaster p-1"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-obsidian-900 border-b border-editorial-border px-6 py-6 flex flex-col gap-4 text-xs uppercase tracking-widest text-alabaster">
          <a href="#comparison" onClick={() => setMobileMenuOpen(false)} className="py-1">The Advantage</a>
          <a href="#transformations" onClick={() => setMobileMenuOpen(false)} className="py-1">Before / After</a>
          <a href="#lookbook" onClick={() => setMobileMenuOpen(false)} className="py-1">Lookbook</a>
          <a href="#services" onClick={() => setMobileMenuOpen(false)} className="py-1">Services</a>
          <a href="#bench" onClick={() => setMobileMenuOpen(false)} className="py-1">The Atelier</a>
          <a href="#investment" onClick={() => setMobileMenuOpen(false)} className="py-1">Investment</a>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenInquiry();
            }}
            className="mt-2 w-full py-2.5 rounded-full bg-champagne-400 text-obsidian-950 font-semibold text-center uppercase tracking-wider"
          >
            Book Consultation
          </button>
        </div>
      )}
    </header>
  );
}
