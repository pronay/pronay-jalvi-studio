import React, { useState, useEffect, Suspense } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import CostComparison from './components/CostComparison';
import BeforeAfterSlider from './components/BeforeAfterSlider';
import VideoLookbook from './components/VideoLookbook';
import ServicesGrid from './components/ServicesGrid';
import AtelierBench from './components/AtelierBench';
import PricingCalculator from './components/PricingCalculator';
import InquiryForm from './components/InquiryForm';
import Footer from './components/Footer';

const V2App = React.lazy(() => import('./v2/V2App'));
const V3App = React.lazy(() => import('./v3/V3App'));
const V31App = React.lazy(() => import('./v3_1/V31App'));
const V32App = React.lazy(() => import('./v3_2/V32App'));
const V33App = React.lazy(() => import('./v3_3/V33App'));
const V34App = React.lazy(() => import('./v3_4/V34App'));

const resolveRouteMode = () => {
  if (typeof window === 'undefined') return 'v1';
  const p = window.location.pathname;
  const h = window.location.hash;
  if (p.startsWith('/v3.4') || p.startsWith('/v3-4') || h === '#v3.4') return 'v3.4';
  if (p.startsWith('/v3.3') || p.startsWith('/v3-3') || h === '#v3.3') return 'v3.3';
  if (p.startsWith('/v3.2') || p.startsWith('/v3-2') || h === '#v3.2') return 'v3.2';
  if (p.startsWith('/v3.1') || p.startsWith('/v3-1') || h === '#v3.1') return 'v3.1';
  if (p.startsWith('/v3') || h === '#v3') return 'v3';
  if (p.startsWith('/v2') || h === '#v2') return 'v2';
  return 'v1';
};

export default function App() {
  const [routeMode, setRouteMode] = useState(resolveRouteMode);

  useEffect(() => {
    const syncRoute = () => setRouteMode(resolveRouteMode());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  if (routeMode === 'v3.4') {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#050506] text-white flex flex-col items-center justify-center font-mono text-xs tracking-widest uppercase">
            <span>Loading Studio...</span>
          </div>
        }
      >
        <V34App />
      </Suspense>
    );
  }

  if (routeMode === 'v3.3') {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#050506] text-white flex flex-col items-center justify-center font-mono text-xs tracking-widest uppercase">
            <span>Loading Studio...</span>
          </div>
        }
      >
        <V33App />
      </Suspense>
    );
  }

  if (routeMode === 'v3.2') {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#050506] text-white flex flex-col items-center justify-center font-mono text-xs tracking-widest uppercase">
            <span>Loading Experience V3.2...</span>
          </div>
        }
      >
        <V32App />
      </Suspense>
    );
  }

  if (routeMode === 'v3.1') {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#050506] text-white flex flex-col items-center justify-center font-mono text-xs tracking-widest uppercase">
            <span>Loading Experience V3.1...</span>
          </div>
        }
      >
        <V31App />
      </Suspense>
    );
  }

  if (routeMode === 'v3') {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#050506] text-white flex flex-col items-center justify-center font-mono text-xs tracking-widest uppercase">
            <span>Loading Experience V3...</span>
          </div>
        }
      >
        <V3App />
      </Suspense>
    );
  }

  if (routeMode === 'v2') {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#FAF7F0] text-[#141413] flex flex-col items-center justify-center font-mono text-sm">
            <span className="text-3xl mb-3 animate-bounce">👋🏽</span>
            <span>Loading Pronay’s 3D World...</span>
          </div>
        }
      >
        <V2App />
      </Suspense>
    );
  }

  return <ClassicV1App />;
}

function ClassicV1App() {
  const [currency, setCurrency] = useState('USD');
  const [preselectedPackage, setPreselectedPackage] = useState('Boutique Showcase Capsule');

  const scrollToInquiry = (packageName) => {
    if (packageName) {
      setPreselectedPackage(packageName);
    }
    const elem = document.getElementById('inquiry');
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-obsidian-950 text-alabaster font-sans selection:bg-champagne-400 selection:text-obsidian-950">
      
      {/* Sticky Top Navbar */}
      <Navbar
        currency={currency}
        setCurrency={setCurrency}
        onOpenInquiry={scrollToInquiry}
      />

      <main>
        {/* Hero Section */}
        <Hero onOpenInquiry={scrollToInquiry} />

        {/* Commercial Economics & Cost Comparison */}
        <CostComparison onOpenInquiry={scrollToInquiry} />

        {/* Interactive Before/After Garment-to-Model Slider */}
        <BeforeAfterSlider />

        {/* Cinematic Video Lookbook Gallery */}
        <VideoLookbook />

        {/* Full-Funnel Capabilities */}
        <ServicesGrid onOpenInquiry={scrollToInquiry} />

        {/* The Atelier Bench: Founder & Vetted Specialists */}
        <AtelierBench onOpenInquiry={scrollToInquiry} />

        {/* Investment & Dual-Currency Calculator */}
        <PricingCalculator
          currency={currency}
          setCurrency={setCurrency}
          onOpenInquiry={scrollToInquiry}
        />

        {/* Direct Project Brief & Inquiry Form */}
        <InquiryForm preselectedPackage={preselectedPackage} />
      </main>

      {/* Studio Footer */}
      <Footer />
    </div>
  );
}
