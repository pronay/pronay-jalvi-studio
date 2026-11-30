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

export default function App() {
  const [isV2Route, setIsV2Route] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.location.pathname.startsWith('/v2') || window.location.hash === '#v2';
  });

  useEffect(() => {
    const syncRoute = () => {
      setIsV2Route(window.location.pathname.startsWith('/v2') || window.location.hash === '#v2');
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  if (isV2Route) {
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
