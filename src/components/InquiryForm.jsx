import React, { useState, useEffect } from 'react';
import { Mail, Send, CheckCircle2, Copy, Sparkles, Clock, ShieldCheck } from 'lucide-react';
import { studioConfig } from '../data/portfolioData';

export default function InquiryForm({ preselectedPackage, onClose }) {
  const [formData, setFormData] = useState({
    brandName: '',
    contactName: '',
    brandUrl: '',
    email: '',
    niche: 'Ethnic & Heritage Silk',
    packageInterest: preselectedPackage || 'Growth Creative Engine',
    timeline: 'Within 2-3 Weeks',
    sampleLink: '',
    projectNotes: ''
  });

  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (preselectedPackage) {
      setFormData(prev => ({ ...prev, packageInterest: preselectedPackage }));
    }
  }, [preselectedPackage]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const generateMailtoBody = () => {
    return encodeURIComponent(
`PROMPT JALVI STUDIO — PROJECT INQUIRY BRIEF
--------------------------------------------------
Brand / Label: ${formData.brandName}
Contact Person: ${formData.contactName}
Website / Instagram: ${formData.brandUrl}
Client Email: ${formData.email}
Industry Niche: ${formData.niche}
Selected Package: ${formData.packageInterest}
Target Timeline: ${formData.timeline}
Sample Garment / Product Link: ${formData.sampleLink || 'Will provide on briefing call'}

Project Vision & Goals:
${formData.projectNotes}
--------------------------------------------------
Submitted via Pronay Jalvi Studio Portfolio`
    );
  };

  const getBriefPlainText = () => {
    return `PROMPT JALVI STUDIO — PROJECT INQUIRY BRIEF
Brand / Label: ${formData.brandName}
Contact Person: ${formData.contactName}
Website / Instagram: ${formData.brandUrl}
Client Email: ${formData.email}
Industry Niche: ${formData.niche}
Selected Package: ${formData.packageInterest}
Target Timeline: ${formData.timeline}
Sample Link: ${formData.sampleLink || 'Will provide on briefing call'}

Project Vision & Goals:
${formData.projectNotes}`;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    
    // Trigger mailto link directly to pronayjalvi@gmail.com
    const subject = encodeURIComponent(`[Studio Brief] ${formData.brandName} - ${formData.packageInterest}`);
    const mailtoUrl = `mailto:${studioConfig.email}?subject=${subject}&body=${generateMailtoBody()}`;
    window.open(mailtoUrl, '_blank');
  };

  const handleCopyBrief = () => {
    navigator.clipboard.writeText(getBriefPlainText());
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <section id="inquiry" className="py-24 bg-obsidian-950 border-t border-editorial-border/60 relative">
      <div className="max-w-4xl mx-auto px-6 md:px-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-champagne-400/10 border border-champagne-400/30 text-[10px] uppercase tracking-widest text-champagne-300 font-semibold mb-3">
            <Mail className="w-3.5 h-3.5" />
            <span>Direct Studio Access</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-light text-alabaster tracking-tight">
            Initiate Your <span className="italic font-normal text-gold-gradient">Creative Brief</span>
          </h2>
          <p className="text-sm text-editorial-muted font-light mt-3">
            Submit your collection details directly to Pronay Jalvi. We respect privacy — zero third-party brokers, spam calls, or leaked project briefs.
          </p>
        </div>

        {/* The Form Card */}
        <div className="bg-obsidian-900 border border-editorial-border rounded-3xl p-8 sm:p-12 shadow-2xl relative">
          
          {submitted ? (
            <div className="text-center py-12 flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-champagne-400/10 border border-champagne-400/30 flex items-center justify-center text-champagne-400 mb-6">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              
              <h3 className="font-serif text-3xl font-light text-alabaster mb-2">
                Brief Dispatched to Pronay
              </h3>
              
              <p className="text-sm text-editorial-muted max-w-md mb-6 font-light">
                Your email client was opened with the formatted brief addressed to <strong className="text-alabaster font-mono">{studioConfig.email}</strong>. If your mail client didn't open automatically, you can copy the brief text below.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4">
                <button
                  onClick={handleCopyBrief}
                  className="px-6 py-2.5 rounded-full bg-champagne-400 text-obsidian-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2"
                >
                  {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Brief Copied!' : 'Copy Brief to Clipboard'}</span>
                </button>
                
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-6 py-2.5 rounded-full border border-editorial-border text-editorial-muted hover:text-alabaster text-xs uppercase tracking-wider"
                >
                  Edit Brief
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-editorial-border/60 flex items-center gap-2 text-xs text-editorial-muted">
                <Clock className="w-4 h-4 text-champagne-400" />
                <span>Typical response window: Under 24 hours</span>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Row 1: Brand & Contact */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-alabaster font-medium mb-2">
                    Brand / Label Name *
                  </label>
                  <input
                    type="text"
                    name="brandName"
                    required
                    value={formData.brandName}
                    onChange={handleChange}
                    placeholder="e.g. Saffron & Silk, Atelier V, Lumière Beauty"
                    className="w-full px-4 py-3 rounded-xl bg-obsidian-950 border border-editorial-border text-alabaster text-sm focus:outline-none focus:border-champagne-400 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-alabaster font-medium mb-2">
                    Your Name & Title *
                  </label>
                  <input
                    type="text"
                    name="contactName"
                    required
                    value={formData.contactName}
                    onChange={handleChange}
                    placeholder="e.g. Maya Sharma, Founder & CMO"
                    className="w-full px-4 py-3 rounded-xl bg-obsidian-950 border border-editorial-border text-alabaster text-sm focus:outline-none focus:border-champagne-400 transition-colors"
                  />
                </div>
              </div>

              {/* Row 2: Website & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-alabaster font-medium mb-2">
                    Website or Instagram Link *
                  </label>
                  <input
                    type="text"
                    name="brandUrl"
                    required
                    value={formData.brandUrl}
                    onChange={handleChange}
                    placeholder="e.g. brandname.com or @brandinstagram"
                    className="w-full px-4 py-3 rounded-xl bg-obsidian-950 border border-editorial-border text-alabaster text-sm focus:outline-none focus:border-champagne-400 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-alabaster font-medium mb-2">
                    Business Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="founder@yourbrand.com"
                    className="w-full px-4 py-3 rounded-xl bg-obsidian-950 border border-editorial-border text-alabaster text-sm focus:outline-none focus:border-champagne-400 transition-colors"
                  />
                </div>
              </div>

              {/* Row 3: Niche & Package */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-alabaster font-medium mb-2">
                    Product / Brand Niche
                  </label>
                  <select
                    name="niche"
                    value={formData.niche}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-obsidian-950 border border-editorial-border text-alabaster text-sm focus:outline-none focus:border-champagne-400 transition-colors"
                  >
                    <option value="Ethnic & Heritage Silk">Ethnic & Heritage Silk (Sarees, Lehengas)</option>
                    <option value="Haute Couture & Western Apparel">Haute Couture & Western Apparel</option>
                    <option value="Contemporary Streetwear & Menswear">Contemporary Streetwear & Menswear</option>
                    <option value="Luxury Beauty & Skincare">Luxury Beauty & Skincare</option>
                    <option value="Fine Jewelry & Accessories">Fine Jewelry & Accessories</option>
                    <option value="Other / Multi-Category">Other / Multi-Category</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-alabaster font-medium mb-2">
                    Engagement Package
                  </label>
                  <select
                    name="packageInterest"
                    value={formData.packageInterest}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-obsidian-950 border border-editorial-border text-alabaster text-sm focus:outline-none focus:border-champagne-400 transition-colors"
                  >
                    <option value="Collection Launch Sprint">Collection Launch Sprint ($850 / ₹68k)</option>
                    <option value="Growth Creative Engine">Growth Creative Engine ($1,850 / ₹1.48L/mo)</option>
                    <option value="Flagship Brand Transformation">Flagship Brand Transformation ($3,800 / ₹3.1L)</option>
                    <option value="Custom Enterprise Scope">Custom Enterprise Scope</option>
                  </select>
                </div>
              </div>

              {/* Row 4: Timeline & Sample Link */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-alabaster font-medium mb-2">
                    Target Launch Window
                  </label>
                  <select
                    name="timeline"
                    value={formData.timeline}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-obsidian-950 border border-editorial-border text-alabaster text-sm focus:outline-none focus:border-champagne-400 transition-colors"
                  >
                    <option value="Immediate (Within 72 Hours)">Immediate (Within 72 Hours)</option>
                    <option value="Within 2-3 Weeks">Within 2-3 Weeks</option>
                    <option value="Upcoming Season / Next Month">Upcoming Season / Next Month</option>
                    <option value="Exploring Options">Exploring Options</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-alabaster font-medium mb-2">
                    Garment / Sample Link (Optional)
                  </label>
                  <input
                    type="url"
                    name="sampleLink"
                    value={formData.sampleLink}
                    onChange={handleChange}
                    placeholder="Google Drive, Dropbox, or product page link"
                    className="w-full px-4 py-3 rounded-xl bg-obsidian-950 border border-editorial-border text-alabaster text-sm focus:outline-none focus:border-champagne-400 transition-colors"
                  />
                </div>
              </div>

              {/* Row 5: Notes */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-alabaster font-medium mb-2">
                  Campaign Vision or Specific Requirements
                </label>
                <textarea
                  name="projectNotes"
                  rows={4}
                  value={formData.projectNotes}
                  onChange={handleChange}
                  placeholder="Tell us about your upcoming collection, desired aesthetic, model demographics, or specific ad goals..."
                  className="w-full px-4 py-3 rounded-xl bg-obsidian-950 border border-editorial-border text-alabaster text-sm focus:outline-none focus:border-champagne-400 transition-colors resize-none"
                ></textarea>
              </div>

              {/* Submit CTA */}
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-editorial-muted">
                  <ShieldCheck className="w-4 h-4 text-champagne-400" />
                  <span>Direct submission to <strong className="text-alabaster font-mono">{studioConfig.email}</strong></span>
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-champagne-400 hover:bg-champagne-300 text-obsidian-950 font-bold text-xs uppercase tracking-widest transition-all shadow-lg shadow-champagne-400/20 flex items-center justify-center gap-2 group"
                >
                  <span>Submit Project Brief</span>
                  <Send className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

            </form>
          )}

        </div>

      </div>
    </section>
  );
}
