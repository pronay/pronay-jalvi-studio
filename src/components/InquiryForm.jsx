import React, { useState, useEffect } from 'react';
import { Mail, Send, CheckCircle2, Copy, Sparkles, Clock, MessageCircle } from 'lucide-react';
import { studioConfig } from '../data/portfolioData';

export default function InquiryForm({ preselectedPackage, onClose }) {
  const [formData, setFormData] = useState({
    brandName: '',
    contactName: '',
    brandUrl: '',
    email: '',
    niche: 'Ethnic & Heritage Silk',
    packageInterest: preselectedPackage || 'Boutique Showcase Capsule',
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
`PRONAY JALVI STUDIO — PROJECT INQUIRY BRIEF
--------------------------------------------------
Brand / Label: ${formData.brandName}
Contact Person: ${formData.contactName}
Website / Instagram: ${formData.brandUrl}
Client Email: ${formData.email || 'Not provided'}
Industry Niche: ${formData.niche}
Selected Package: ${formData.packageInterest}
Target Timeline: ${formData.timeline}
Sample Garment / Product Link: ${formData.sampleLink || 'Will provide on briefing call'}

Project Vision & Goals:
${formData.projectNotes || 'Interested in discussing a tailored collection launch.'}
--------------------------------------------------
Submitted via Pronay Jalvi Studio Portfolio (pronayjalvi@gmail.com)`
    );
  };

  const generateWhatsAppBody = () => {
    return encodeURIComponent(
`*PRONAY JALVI STUDIO — PROJECT INQUIRY BRIEF*
✨ *Brand / Label:* ${formData.brandName}
👤 *Contact Person:* ${formData.contactName}
🌐 *Website / Instagram:* ${formData.brandUrl}
📧 *Client Email:* ${formData.email || 'Will provide in chat'}
💎 *Industry Niche:* ${formData.niche}
📦 *Selected Package:* ${formData.packageInterest}
⏱️ *Target Timeline:* ${formData.timeline}
🔗 *Sample / Garment Link:* ${formData.sampleLink || 'Will share directly'}

📝 *Campaign Vision & Notes:*
${formData.projectNotes || 'Interested in discussing a tailored collection launch.'}`
    );
  };

  const getBriefPlainText = () => {
    return `PRONAY JALVI STUDIO — PROJECT INQUIRY BRIEF
Brand / Label: ${formData.brandName}
Contact Person: ${formData.contactName}
Website / Instagram: ${formData.brandUrl}
Client Email: ${formData.email || 'Will provide in chat'}
Industry Niche: ${formData.niche}
Selected Package: ${formData.packageInterest}
Target Timeline: ${formData.timeline}
Sample Link: ${formData.sampleLink || 'Will provide on briefing call'}

Project Vision & Goals:
${formData.projectNotes || 'Interested in discussing a tailored collection launch.'}`;
  };

  const validateForm = () => {
    if (!formData.brandName.trim()) {
      alert("Please enter your Brand or Label name.");
      return false;
    }
    if (!formData.contactName.trim()) {
      alert("Please enter your Name.");
      return false;
    }
    if (!formData.brandUrl.trim()) {
      alert("Please enter your Website or Instagram link.");
      return false;
    }
    return true;
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (!validateForm()) return;
    setSubmitted(true);
    
    // Trigger mailto link directly to pronayjalvi@gmail.com
    const subject = encodeURIComponent(`[Studio Brief] ${formData.brandName} - ${formData.packageInterest}`);
    const mailtoUrl = `mailto:${studioConfig.email}?subject=${subject}&body=${generateMailtoBody()}`;
    window.open(mailtoUrl, '_blank');
  };

  const handleWhatsAppSubmit = () => {
    if (!validateForm()) return;
    setSubmitted(true);
    const whatsappUrl = `https://wa.me/?text=${generateWhatsAppBody()}`;
    window.open(whatsappUrl, '_blank');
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
                Brief Prepared for Pronay Jalvi
              </h3>
              
              <p className="text-sm text-editorial-muted max-w-md mb-8 font-light">
                Choose your preferred channel below to send your brief or copy the formatted text.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={() => window.open(`https://wa.me/?text=${generateWhatsAppBody()}`, '_blank')}
                  className="px-6 py-2.5 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-obsidian-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 fill-current" />
                  <span>Send on WhatsApp</span>
                </button>

                <button
                  onClick={() => {
                    const subject = encodeURIComponent(`[Studio Brief] ${formData.brandName} - ${formData.packageInterest}`);
                    window.open(`mailto:${studioConfig.email}?subject=${subject}&body=${generateMailtoBody()}`, '_blank');
                  }}
                  className="px-6 py-2.5 rounded-full bg-champagne-400 hover:bg-champagne-300 text-obsidian-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg cursor-pointer"
                >
                  <Mail className="w-4 h-4" />
                  <span>Send via Email</span>
                </button>

                <button
                  onClick={handleCopyBrief}
                  className="px-5 py-2.5 rounded-full bg-obsidian-850 hover:bg-obsidian-800 border border-editorial-border text-editorial-muted hover:text-alabaster text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
                >
                  {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied!' : 'Copy Text'}</span>
                </button>
                
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-5 py-2.5 rounded-full border border-editorial-border text-editorial-muted hover:text-alabaster text-xs uppercase tracking-wider cursor-pointer"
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
                    placeholder="e.g. Maya Sharma, Founder & Designer"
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
                    placeholder="e.g. instagram.com/yourlabel or brand.com"
                    className="w-full px-4 py-3 rounded-xl bg-obsidian-950 border border-editorial-border text-alabaster text-sm focus:outline-none focus:border-champagne-400 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-alabaster font-medium mb-2">
                    Work Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@brand.com"
                    className="w-full px-4 py-3 rounded-xl bg-obsidian-950 border border-editorial-border text-alabaster text-sm focus:outline-none focus:border-champagne-400 transition-colors"
                  />
                </div>
              </div>

              {/* Row 3: Niche & Package */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-alabaster font-medium mb-2">
                    Industry Category
                  </label>
                  <select
                    name="niche"
                    value={formData.niche}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-obsidian-950 border border-editorial-border text-alabaster text-sm focus:outline-none focus:border-champagne-400 transition-colors"
                  >
                    <option value="Ethnic & Heritage Silk">Ethnic & Heritage Silk (Sarees, Lehengas)</option>
                    <option value="Fine Jewellery & Diamonds">Fine Jewellery & Diamonds</option>
                    <option value="Haute Couture & Eveningwear">Haute Couture & Eveningwear</option>
                    <option value="Luxury Cosmetics & Beauty">Luxury Cosmetics & Beauty</option>
                    <option value="Contemporary Streetwear & Menswear">Contemporary Streetwear & Menswear</option>
                    <option value="Luxury Accessories & Leather">Luxury Accessories & Leather</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-alabaster font-medium mb-2">
                    Target Package / Engagement
                  </label>
                  <select
                    name="packageInterest"
                    value={formData.packageInterest}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-obsidian-950 border border-editorial-border text-alabaster text-sm focus:outline-none focus:border-champagne-400 transition-colors"
                  >
                    <option value="Boutique Showcase Capsule">Boutique Showcase Capsule ($240 / ₹18,500)</option>
                    <option value="Collection Launch Sprint">Collection Launch Sprint ($580 / ₹45,000)</option>
                    <option value="Growth Creative Engine">Growth Creative Engine ($1,250 / ₹95,000/mo)</option>
                    <option value="Flagship Brand Transformation">Flagship Brand Transformation ($2,450 / ₹1,95,000)</option>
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
                    <option value="Immediate (Within 48-72 Hours)">Immediate (Within 48-72 Hours)</option>
                    <option value="Within 2-3 Weeks">Within 2-3 Weeks</option>
                    <option value="Upcoming Season / Next Month">Upcoming Season / Next Month</option>
                    <option value="Exploring Options / Event Showcase">Exploring Options / Event Showcase</option>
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
                    placeholder="Google Drive, Dropbox, or Instagram post"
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
                  placeholder="Tell us about your upcoming collection, desired aesthetic, model demographics, or exhibition showcase..."
                  className="w-full px-4 py-3 rounded-xl bg-obsidian-950 border border-editorial-border text-alabaster text-sm focus:outline-none focus:border-champagne-400 transition-colors resize-none"
                ></textarea>
              </div>

              {/* Dual Submission Actions */}
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-end gap-3.5">
                <button
                  type="button"
                  onClick={handleWhatsAppSubmit}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-obsidian-950 font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-[#25D366]/20 flex items-center justify-center gap-2 group cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 fill-current" />
                  <span>Contact on WhatsApp</span>
                </button>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-champagne-400 hover:bg-champagne-300 text-obsidian-950 font-bold text-xs uppercase tracking-widest transition-all shadow-lg shadow-champagne-400/20 flex items-center justify-center gap-2 group cursor-pointer"
                >
                  <Mail className="w-4 h-4" />
                  <span>Contact on Email</span>
                </button>
              </div>

            </form>
          )}

        </div>

      </div>
    </section>
  );
}
