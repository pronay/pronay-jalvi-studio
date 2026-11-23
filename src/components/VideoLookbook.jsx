import React, { useState, useRef } from 'react';
import { Play, Pause, Sparkles, Film, ArrowUpRight, X, Volume2, VolumeX, Maximize2 } from 'lucide-react';
import { lookbookGalleries } from '../data/portfolioData';

export default function VideoLookbook({ onSelectPromptPlaybook }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeVideoModal, setActiveVideoModal] = useState(null);
  const [hoveredCardId, setHoveredCardId] = useState(null);

  const categories = [
    { id: 'all', label: 'All Collections' },
    { id: 'accessories', label: 'Fine Jewellery & Watches' },
    { id: 'ethnic', label: 'Heritage & Ethnic Silk' },
    { id: 'western', label: 'Haute Couture & Runway' },
    { id: 'beauty', label: 'Luxury Clean Beauty' },
    { id: 'streetwear', label: 'Contemporary Streetwear' }
  ];

  const filteredItems = activeCategory === 'all'
    ? lookbookGalleries
    : lookbookGalleries.filter(item => item.category === activeCategory);

  return (
    <section id="lookbook" className="py-24 bg-obsidian-950">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <div className="text-[11px] font-medium tracking-[0.25em] text-champagne-400 uppercase mb-3 flex items-center gap-2">
              <Film className="w-3.5 h-3.5" />
              <span>Cinematic Visual Lookbook & Motion Ads</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-light text-alabaster tracking-tight">
              Curated Motion & <span className="italic font-normal text-gold-gradient">Campaign Works</span>
            </h2>
          </div>
          <p className="text-sm text-editorial-muted max-w-md mt-4 md:mt-0 font-light">
            Engineered for high-performing Meta ads, TikTok reels, and digital flagship PDP experiences across fashion, jewelry, and cosmetics.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2 mb-12">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-xs uppercase tracking-wider transition-all duration-300 font-medium ${
                activeCategory === cat.id
                  ? 'bg-champagne-400 text-obsidian-950 font-bold shadow-md shadow-champagne-400/20'
                  : 'bg-obsidian-850 border border-editorial-border text-editorial-muted hover:text-alabaster hover:border-editorial-muted'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Lookbook Video Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredItems.map(item => {
            const isHovered = hoveredCardId === item.id;
            return (
              <div
                key={item.id}
                onMouseEnter={() => setHoveredCardId(item.id)}
                onMouseLeave={() => setHoveredCardId(null)}
                className="group relative rounded-2xl overflow-hidden border border-editorial-border bg-obsidian-900 transition-all duration-500 hover:border-champagne-400/60 hover:shadow-2xl hover:shadow-champagne-400/10 flex flex-col cursor-pointer"
                onClick={() => setActiveVideoModal(item)}
              >
                {/* Media Container with Live Video Loop */}
                <div className="relative aspect-[4/5] overflow-hidden bg-obsidian-850">
                  
                  {/* Poster Image */}
                  <img
                    src={item.image}
                    alt={item.title}
                    className={`w-full h-full object-cover transition-opacity duration-500 ${
                      isHovered && item.videoUrl ? 'opacity-0' : 'opacity-100'
                    }`}
                  />

                  {/* Motion Video Layer (Autoplays on hover or active) */}
                  {item.videoUrl && (
                    <video
                      src={item.videoUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  )}

                  {/* Badges */}
                  <div className="absolute top-4 left-4 z-10">
                    <span className="px-3 py-1 rounded-full bg-obsidian-950/85 backdrop-blur-md border border-editorial-border text-[10px] uppercase tracking-widest text-champagne-300 font-semibold shadow-lg">
                      {item.badge}
                    </span>
                  </div>

                  <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5">
                    <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-obsidian-950/85 backdrop-blur-md border border-editorial-border text-[10px] uppercase tracking-wider text-emerald-400 font-medium shadow-lg">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      <span>4K Motion</span>
                    </span>
                  </div>

                  {/* Subtle Dark Vignette */}
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950 via-transparent to-transparent opacity-60"></div>
                  
                  {/* Click to Expand Overlay Indicator */}
                  <div className="absolute bottom-4 right-4 z-10 w-9 h-9 rounded-full bg-obsidian-950/80 backdrop-blur-md border border-champagne-400/40 text-champagne-300 flex items-center justify-center shadow-lg group-hover:bg-champagne-400 group-hover:text-obsidian-950 transition-colors">
                    <Maximize2 className="w-4 h-4" />
                  </div>
                </div>

                {/* Information Card Content */}
                <div className="p-6 flex-1 flex flex-col justify-between bg-obsidian-900">
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-editorial-muted font-semibold block mb-1">
                      {item.clientType}
                    </span>
                    <h3 className="font-serif text-xl sm:text-2xl font-light text-alabaster group-hover:text-champagne-200 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-editorial-muted font-light mt-2 line-clamp-2 leading-relaxed">
                      {item.videoSample}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-editorial-border/60 flex items-center justify-between">
                    <span className="text-[11px] text-editorial-muted uppercase tracking-wider">
                      {item.format}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectPromptPlaybook(item.category);
                      }}
                      className="inline-flex items-center gap-1 text-xs text-champagne-400 hover:text-champagne-300 font-medium group/btn"
                    >
                      <span>Prompt Blueprint</span>
                      <ArrowUpRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>

      </div>

      {/* Expanded Cinema Video Modal */}
      {activeVideoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-obsidian-950/90 backdrop-blur-xl">
          <div className="relative w-full max-w-4xl max-h-[95vh] overflow-hidden bg-obsidian-900 border border-editorial-border rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col md:flex-row gap-6">
            
            {/* Close Button */}
            <button
              onClick={() => setActiveVideoModal(null)}
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-obsidian-950/80 hover:bg-obsidian-850 text-editorial-muted hover:text-alabaster border border-editorial-border transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Video Player */}
            <div className="md:w-3/5 rounded-2xl overflow-hidden bg-obsidian-950 border border-editorial-border relative aspect-[9/16] max-h-[70vh] flex items-center justify-center">
              <video
                src={activeVideoModal.videoUrl}
                autoPlay
                loop
                controls
                playsInline
                className="w-full h-full object-cover"
              />
            </div>

            {/* Modal Info */}
            <div className="md:w-2/5 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-champagne-400/10 border border-champagne-400/30 text-[10px] uppercase tracking-widest text-champagne-300 font-semibold mb-3">
                  <Film className="w-3.5 h-3.5" />
                  <span>Cinematic Motion Reel</span>
                </div>
                
                <h3 className="font-serif text-2xl sm:text-3xl font-light text-alabaster">
                  {activeVideoModal.title}
                </h3>
                
                <span className="text-xs uppercase tracking-widest text-editorial-muted font-medium block mt-1 mb-4">
                  {activeVideoModal.clientType} • {activeVideoModal.badge}
                </span>

                <p className="text-sm text-editorial-muted font-light leading-relaxed mb-6">
                  {activeVideoModal.videoSample}
                </p>

                <div className="space-y-3 pt-4 border-t border-editorial-border text-xs text-editorial-muted">
                  <div className="flex justify-between">
                    <span>Export Format:</span>
                    <strong className="text-alabaster font-mono">9:16 Vertical (Meta/TikTok)</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Resolution:</span>
                    <strong className="text-alabaster font-mono">4K Master (60 FPS)</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Turnaround:</span>
                    <strong className="text-champagne-300 font-medium">48-72 Hours</strong>
                  </div>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-editorial-border flex gap-3">
                <button
                  onClick={() => {
                    setActiveVideoModal(null);
                    onSelectPromptPlaybook(activeVideoModal.category);
                  }}
                  className="flex-1 py-3 rounded-full border border-champagne-400/40 text-champagne-200 hover:bg-champagne-400 hover:text-obsidian-950 text-xs uppercase tracking-wider font-bold transition-all text-center"
                >
                  View AI Prompt
                </button>
                <button
                  onClick={() => setActiveVideoModal(null)}
                  className="px-5 py-3 rounded-full bg-obsidian-850 hover:bg-obsidian-800 text-editorial-muted hover:text-alabaster text-xs uppercase tracking-wider"
                >
                  Close
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </section>
  );
}
