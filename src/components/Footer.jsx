import React from 'react';
import { Mail, ArrowUp, Sparkles } from 'lucide-react';
import { studioConfig } from '../data/portfolioData';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-obsidian-950 border-t border-editorial-border py-16 text-xs text-editorial-muted">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-12">
          
          {/* Brand Col */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="font-serif text-2xl tracking-[0.2em] uppercase font-light text-alabaster">
                {studioConfig.name}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-champagne-400"></span>
            </div>
            <p className="text-sm text-editorial-muted font-light max-w-sm mb-6 leading-relaxed">
              AI Visual Direction & Digital Innovation for Fashion, Apparel, Accessories, and Beauty Brands worldwide.
            </p>
            <div className="flex items-center gap-2 text-alabaster">
              <Mail className="w-4 h-4 text-champagne-400" />
              <a href={`mailto:${studioConfig.email}`} className="font-mono hover:text-champagne-300 transition-colors">
                {studioConfig.email}
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <span className="text-[11px] uppercase tracking-widest text-alabaster font-semibold block mb-4">
              Navigation
            </span>
            <ul className="space-y-2.5">
              <li><a href="#comparison" className="hover:text-alabaster transition-colors">The Commercial Economics</a></li>
              <li><a href="#transformations" className="hover:text-alabaster transition-colors">Interactive Before / After</a></li>
              <li><a href="#lookbook" className="hover:text-alabaster transition-colors">Motion Video Lookbook</a></li>
              <li><a href="#services" className="hover:text-alabaster transition-colors">Full-Funnel Capabilities</a></li>
              <li><a href="#bench" className="hover:text-alabaster transition-colors">The Atelier Bench</a></li>
              <li><a href="#investment" className="hover:text-alabaster transition-colors">Investment & Packages</a></li>
            </ul>
          </div>

          {/* Niche Specializations */}
          <div className="md:col-span-4">
            <span className="text-[11px] uppercase tracking-widest text-alabaster font-semibold block mb-4">
              Niche Specializations
            </span>
            <div className="flex flex-wrap gap-2">
              <span className="px-2.5 py-1 rounded-md bg-obsidian-900 border border-editorial-border text-[11px]">Indian Silk & Sarees</span>
              <span className="px-2.5 py-1 rounded-md bg-obsidian-900 border border-editorial-border text-[11px]">Haute Couture Runway</span>
              <span className="px-2.5 py-1 rounded-md bg-obsidian-900 border border-editorial-border text-[11px]">Clean Beauty & Cosmetics</span>
              <span className="px-2.5 py-1 rounded-md bg-obsidian-900 border border-editorial-border text-[11px]">Fine Horology & Jewelry</span>
              <span className="px-2.5 py-1 rounded-md bg-obsidian-900 border border-editorial-border text-[11px]">Luxury Streetwear</span>
              <span className="px-2.5 py-1 rounded-md bg-obsidian-900 border border-editorial-border text-[11px]">Shopify Storefronts</span>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-editorial-border/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-light">
            © {studioConfig.year} {studioConfig.name}. Directed by Pronay Jalvi. All rights reserved.
          </p>

          <button
            onClick={scrollToTop}
            className="flex items-center gap-1.5 text-xs text-editorial-muted hover:text-alabaster transition-colors group"
          >
            <span>Back to Top</span>
            <ArrowUp className="w-3.5 h-3.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>

      </div>
    </footer>
  );
}
