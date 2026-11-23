import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Clock, TrendingUp, MoveHorizontal, Play, Film } from 'lucide-react';
import { beforeAfterCases } from '../data/portfolioData';

export default function BeforeAfterSlider() {
  const [activeCaseIndex, setActiveCaseIndex] = useState(0);
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [showVideoPreview, setShowVideoPreview] = useState(false);
  const containerRef = useRef(null);

  const activeCase = beforeAfterCases[activeCaseIndex];

  const handleMove = (clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percentage);
  };

  const handleMouseDown = () => setIsDragging(true);

  useEffect(() => {
    const handleMouseUp = () => setIsDragging(false);
    const onMouseMove = (e) => {
      if (isDragging) handleMove(e.clientX);
    };
    const onTouchMove = (e) => {
      if (isDragging && e.touches[0]) handleMove(e.touches[0].clientX);
    };

    if (isDragging) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', onTouchMove);
      window.addEventListener('touchend', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging]);

  const handleClick = (e) => {
    handleMove(e.clientX);
  };

  return (
    <section id="transformations" className="py-24 bg-obsidian-900 border-t border-b border-editorial-border/80">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <div className="text-[11px] font-medium tracking-[0.25em] text-champagne-400 uppercase mb-3 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Interactive Demonstrator • 6 Core Categories</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-light text-alabaster tracking-tight">
              Raw Sample to <span className="italic font-normal text-gold-gradient">Editorial Masterpiece</span>
            </h2>
          </div>
          <p className="text-sm text-editorial-muted max-w-md mt-4 md:mt-0 font-light">
            Slide horizontally to see how raw client photos, jeweller trays, and sample packshots are transformed into hyper-realistic on-model campaigns and motion video in 72 hours.
          </p>
        </div>

        {/* Case Switcher Tabs across all 6 categories */}
        <div className="flex flex-wrap gap-2.5 mb-8">
          {beforeAfterCases.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveCaseIndex(idx);
                setSliderPosition(50);
                setShowVideoPreview(false);
              }}
              className={`px-4 sm:px-5 py-2.5 rounded-full text-xs uppercase tracking-wider font-medium transition-all ${
                activeCaseIndex === idx
                  ? 'bg-champagne-400 text-obsidian-950 font-bold shadow-lg shadow-champagne-400/20'
                  : 'bg-obsidian-850 border border-editorial-border text-editorial-muted hover:text-alabaster'
              }`}
            >
              {item.title}
            </button>
          ))}
        </div>

        {/* Interactive Comparison Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* The Slider Frame (8 cols) */}
          <div className="lg:col-span-8 relative">
            <div
              ref={containerRef}
              onClick={handleClick}
              onMouseDown={handleMouseDown}
              onTouchStart={handleMouseDown}
              className="relative w-full h-[500px] sm:h-[600px] md:h-[680px] rounded-2xl overflow-hidden cursor-ew-resize select-none border border-editorial-border bg-obsidian-950 shadow-2xl"
            >
              {/* After Image (Base Layer - 100% visible) */}
              <img
                src={activeCase.afterImage}
                alt={activeCase.afterLabel}
                className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
                draggable={false}
              />
              <div className="absolute top-4 right-4 z-20 px-3 py-1.5 rounded-full bg-obsidian-950/85 backdrop-blur-md border border-champagne-400/40 text-[10px] uppercase tracking-widest text-champagne-300 font-semibold shadow-lg">
                {activeCase.afterLabel}
              </div>

              {/* Before Image (Top Layer - Clipped via clip-path for 100% pixel sync) */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)`,
                  WebkitClipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)`
                }}
              >
                <img
                  src={activeCase.beforeImage}
                  alt={activeCase.beforeLabel}
                  className="w-full h-full object-cover object-center pointer-events-none"
                  draggable={false}
                />
              </div>

              <div className="absolute top-4 left-4 z-20 px-3 py-1.5 rounded-full bg-obsidian-950/85 backdrop-blur-md border border-editorial-border text-[10px] uppercase tracking-widest text-editorial-muted font-semibold shadow-lg">
                {activeCase.beforeLabel}
              </div>

              {/* Divider Line & Circular Handle */}
              <div
                className="absolute top-0 bottom-0 z-30 w-0.5 bg-champagne-300 pointer-events-none shadow-[0_0_12px_rgba(212,191,156,0.6)]"
                style={{ left: `${sliderPosition}%` }}
              >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-11 h-11 rounded-full bg-champagne-400 text-obsidian-950 shadow-2xl flex items-center justify-center border-2 border-obsidian-950 transition-transform active:scale-95">
                  <MoveHorizontal className="w-5 h-5 stroke-[2.5]" />
                </div>
              </div>

              {/* Interaction Hint */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-obsidian-950/80 backdrop-blur-md border border-editorial-border text-[11px] text-editorial-muted font-sans pointer-events-none flex items-center gap-2">
                <span>Drag slider to reveal transformation</span>
              </div>
            </div>
          </div>

          {/* Case Metadata & Context (4 cols) */}
          <div className="lg:col-span-4 flex flex-col justify-between h-full bg-obsidian-850/60 border border-editorial-border p-8 rounded-2xl">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-champagne-400 font-semibold">
                {activeCase.category}
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-light text-alabaster mt-2 mb-4">
                {activeCase.title}
              </h3>
              <p className="text-sm text-editorial-muted leading-relaxed font-light mb-6">
                {activeCase.description}
              </p>

              {/* Motion Video Preview Box */}
              {activeCase.videoUrl && (
                <div className="mb-6 p-4 rounded-xl bg-obsidian-900 border border-editorial-border/80">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] uppercase tracking-wider text-champagne-300 font-semibold flex items-center gap-1.5">
                      <Film className="w-3.5 h-3.5" />
                      <span>Motion Video Output</span>
                    </span>
                    <span className="text-[10px] text-editorial-muted font-mono">9:16 Reel • 4K</span>
                  </div>
                  <div className="relative aspect-[9/16] max-w-[200px] mx-auto rounded-xl overflow-hidden bg-obsidian-950 border border-editorial-border shadow-2xl">
                    <video
                      src={activeCase.videoUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-contain bg-black"
                    />
                  </div>
                </div>
              )}

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mb-6">
                {activeCase.tags.map((tag, i) => (
                  <span
                    key={i}
                    className="text-[11px] px-3 py-1 rounded-full bg-obsidian-900 border border-editorial-border text-editorial-muted"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Performance Metrics */}
            <div className="grid grid-cols-2 gap-4 pt-6 border-t border-editorial-border">
              <div className="flex flex-col">
                <span className="flex items-center gap-1.5 text-xs text-editorial-muted uppercase tracking-wider mb-1">
                  <Clock className="w-3.5 h-3.5 text-champagne-400" />
                  Turnaround
                </span>
                <span className="font-serif text-xl text-alabaster font-normal">
                  {activeCase.turnaround}
                </span>
              </div>

              <div className="flex flex-col">
                <span className="flex items-center gap-1.5 text-xs text-editorial-muted uppercase tracking-wider mb-1">
                  <TrendingUp className="w-3.5 h-3.5 text-champagne-400" />
                  Shoot Savings
                </span>
                <span className="font-serif text-xl text-champagne-300 font-normal">
                  {activeCase.savings}
                </span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
