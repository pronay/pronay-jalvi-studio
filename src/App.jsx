import React, { useState } from 'react';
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
import PromptPlaybookModal from './components/PromptPlaybookModal';

export default function App() {
  const [currency, setCurrency] = useState('USD');
  const [preselectedPackage, setPreselectedPackage] = useState('Growth Creative Engine');
  const [promptModalOpen, setPromptModalOpen] = useState(false);
  const [selectedNichePrompt, setSelectedNichePrompt] = useState('ethnic');

  const scrollToInquiry = (packageName) => {
    if (packageName) {
      setPreselectedPackage(packageName);
    }
    const elem = document.getElementById('inquiry');
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenPromptModal = (niche) => {
    setSelectedNichePrompt(niche);
    setPromptModalOpen(true);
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
        <VideoLookbook onSelectPromptPlaybook={handleOpenPromptModal} />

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

      {/* Interactive Prompt & AI Architecture Modal */}
      <PromptPlaybookModal
        isOpen={promptModalOpen}
        onClose={() => setPromptModalOpen(false)}
        defaultNiche={selectedNichePrompt}
      />
    </div>
  );
}
