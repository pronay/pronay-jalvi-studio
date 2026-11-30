import React, { useState } from 'react';
import { Mail, MessageCircle, Phone, Copy, CheckCircle2, RotateCw, Stamp } from 'lucide-react';
import { profileMeta, serviceBrackets, v2PricingTiers } from '../data/v2Data';
import { soundEngine } from '../utils/soundEngine';

export default function WorldContactPostcard({
  activeBracket,
  selectedTierId,
  xp,
  onUnlockWorld
}) {
  const [flipped, setFlipped] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    link: '',
    notes: ''
  });
  const [dialedDigits, setDialedDigits] = useState('9987415051');
  const [copiedPhone, setCopiedPhone] = useState(false);

  const selectedBracketObj = serviceBrackets.find((b) => b.id === activeBracket) || serviceBrackets[0];
  const selectedTierObj = v2PricingTiers.find((t) => t.id === selectedTierId) || v2PricingTiers[0];

  const handleFlip = () => {
    soundEngine.playFlip();
    setFlipped((f) => !f);
    onUnlockWorld('world-5', '🏆 500 / 500 XP · Contact Line Ready!');
  };

  const buildBriefText = () => {
    return `PRONAY JALVI STUDIO — PROJECT INQUIRY BRIEF
--------------------------------------------------
Name: ${formData.name || 'Visitor'}
Brand / Company: ${formData.brand || 'Not specified'}
Instagram / Website: ${formData.link || 'Will share in chat'}
Focus Track: ${selectedBracketObj.shortLabel}
Interested Package: ${selectedTierObj.name} (${selectedTierObj.price.inr} / ${selectedTierObj.price.usd})
Quest Progress: ${xp} / 500 XP

Message / Project Notes:
${formData.notes || `Hi Pronay! I explored your interactive V2 portfolio and would love to discuss ${selectedTierObj.name}.`}
--------------------------------------------------
Sent via Pronay Jalvi Interactive Portfolio`;
  };

  const handleSendWhatsApp = () => {
    soundEngine.playLevelUp();
    onUnlockWorld('world-5', '🏆 500 / 500 XP · Sent to WhatsApp!');
    const text = encodeURIComponent(buildBriefText());
    window.open(`https://wa.me/${profileMeta.phoneRaw}?text=${text}`, '_blank');
  };

  const handleSendEmail = () => {
    soundEngine.playLevelUp();
    onUnlockWorld('world-5', '🏆 500 / 500 XP · Email Brief Ready!');
    const subject = encodeURIComponent(`[V2 Brief] ${formData.brand || formData.name || 'New Inquiry'} — ${selectedTierObj.name}`);
    const body = encodeURIComponent(buildBriefText());
    window.open(`mailto:${profileMeta.email}?subject=${subject}&body=${body}`, '_blank');
  };

  // Coin-line phone dialer key handler
  const handleKeypadPress = (key) => {
    soundEngine.playDTMF(key);
    onUnlockWorld('world-5', '🏆 500 / 500 XP · Dialer Unlocked!');
    if (key === 'C') {
      setDialedDigits('');
    } else if (key === '←') {
      setDialedDigits((prev) => prev.slice(0, -1));
    } else if (dialedDigits.length < 10) {
      setDialedDigits((prev) => prev + String(key));
    }
  };

  const handleCopyNumber = () => {
    soundEngine.playCoin();
    navigator.clipboard.writeText(profileMeta.phoneDisplay);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2500);
  };

  const keypadButtons = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '←', '0', 'C'];

  return (
    <section id="world-5" className="py-10 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-paper-card border-2 border-ink font-mono text-[11px] font-bold uppercase tracking-wider text-ink mb-3 shadow-[2px_2px_0px_#141413]">
            <Stamp className="w-3.5 h-3.5 text-arcade-coral" />
            <span>Postcard From Mumbai · Finish Quest (+100 XP)</span>
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-bold text-ink tracking-tight mb-3">
            Let’s build something{' '}
            <span className="italic font-serif font-semibold underline decoration-arcade-coral decoration-4 underline-offset-4">
              unforgettable
            </span>.
          </h2>
          <p className="text-sm text-ink-muted">
            Send your quick brief on WhatsApp or Email, or flip the postcard to use the sound-enabled Coin-Line Phone Dialer!
          </p>
        </div>

        {/* 3D Flip Container */}
        <div className="v2-perspective">
          <div
            className={`v2-preserve-3d relative w-full ${flipped ? 'v2-rotate-y-180' : ''}`}
          >
            {/* ==================================================
                FRONT FACE: INDIA POST BRIEF POSTCARD
               ================================================== */}
            <div
              className={`v2-backface-hidden min-h-[490px] rounded-3xl bg-paper-card border-2 border-ink shadow-[8px_8px_0px_#141413] p-6 sm:p-10 ${
                flipped ? 'pointer-events-none' : ''
              }`}
            >
              {/* Postcard Top Header Row */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b-2 border-dashed border-ink/30">
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-ink-muted block">
                    INDIA POST · DIRECT BRIEF CARD Nº 05
                  </span>
                  <span className="font-display font-bold text-xl text-ink">
                    To: Pronay Jalvi ({profileMeta.location})
                  </span>
                </div>

                {/* Flip Button + Decorative Stamp */}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleFlip}
                    className="v2-btn px-4 py-2 rounded-full bg-arcade-butter font-mono text-xs font-bold text-ink flex items-center gap-1.5 cursor-pointer"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Flip for Phone Dialer</span>
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>

                  <div className="hidden sm:flex flex-col items-center justify-center w-16 h-20 rounded-xl border-2 border-dashed border-ink bg-arcade-blush text-ink p-1.5 rotate-3">
                    <span className="text-xl">👋🏽</span>
                    <span className="font-mono text-[8px] font-bold text-center leading-tight uppercase">
                      MUMBAI<br />2026
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Left 5 Cols: Auto-Selected Quest Summary */}
                <div className="lg:col-span-5 flex flex-col justify-between bg-paper-warm rounded-2xl border-2 border-ink p-5">
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-ink text-paper-cream inline-block mb-3">
                      YOUR SELECTED LOADOUT
                    </span>

                    <div className="space-y-3 text-sm">
                      <div className="p-3 rounded-xl bg-paper-card border border-ink">
                        <span className="font-mono text-[10px] text-ink-muted block uppercase">Goal Bracket</span>
                        <strong className="font-display text-ink">{selectedBracketObj.shortLabel}</strong>
                      </div>

                      <div className="p-3 rounded-xl bg-arcade-butter border border-ink">
                        <span className="font-mono text-[10px] text-ink-muted block uppercase">Package Match</span>
                        <strong className="font-display text-ink block">{selectedTierObj.name}</strong>
                        <span className="font-mono text-xs font-bold text-ink-muted">
                          {selectedTierObj.price.inr} · {selectedTierObj.price.usd}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-dashed border-ink/30 font-mono text-[11px] text-ink-muted space-y-1">
                    <p>✓ 100% private — direct 1-on-1 reply from Pronay</p>
                    <p>✓ Quest score attached: <strong className="text-ink">{xp} / 500 XP</strong></p>
                  </div>
                </div>

                {/* Right 7 Cols: Quick Message Form + Dual Submit */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-mono text-[11px] font-bold uppercase text-ink mb-1.5">
                        Your Name
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Riya / Arjun"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-paper-cream border-2 border-ink text-sm text-ink focus:outline-none focus:bg-paper-card"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] font-bold uppercase text-ink mb-1.5">
                        Brand / Company
                      </label>
                      <input
                        type="text"
                        value={formData.brand}
                        onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                        placeholder="e.g. Zari House, Studio V"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-paper-cream border-2 border-ink text-sm text-ink focus:outline-none focus:bg-paper-card"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase text-ink mb-1.5">
                      Instagram Handle or Website (Optional)
                    </label>
                    <input
                      type="text"
                      value={formData.link}
                      onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                      placeholder="instagram.com/yourlabel"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-paper-cream border-2 border-ink text-sm text-ink focus:outline-none focus:bg-paper-card"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase text-ink mb-1.5">
                      Quick Note on What You Need
                    </label>
                    <textarea
                      rows={3}
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="Tell me about your upcoming collection, website idea, or ops bottleneck..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-paper-cream border-2 border-ink text-sm text-ink focus:outline-none focus:bg-paper-card resize-none"
                    />
                  </div>

                  {/* Dual WhatsApp + Email Actions */}
                  <div className="pt-2 flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={handleSendWhatsApp}
                      className="v2-btn flex-1 py-3 px-5 rounded-2xl bg-[#25D366] text-ink font-mono text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4 fill-current" />
                      <span>Contact on WhatsApp</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSendEmail}
                      className="v2-btn flex-1 py-3 px-5 rounded-2xl bg-arcade-marigold text-ink font-mono text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Mail className="w-4 h-4" />
                      <span>Contact on Email</span>
                    </button>
                  </div>
                </div>

              </div>
            </div>

            {/* ==================================================
                BACK FACE: SOUND-ENABLED COIN-LINE PHONE DIALER
               ================================================== */}
            <div
              className={`v2-backface-hidden v2-rotate-y-180 absolute inset-0 overflow-y-auto rounded-3xl bg-paper-warm border-2 border-ink shadow-[8px_8px_0px_#141413] p-6 sm:p-10 flex flex-col justify-between ${
                flipped ? '' : 'pointer-events-none'
              }`}
            >
              <div className="flex items-center justify-between gap-4 pb-4 border-b-2 border-dashed border-ink/30">
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-arcade-coral block">
                    COIN LINE · DIRECT TO PRONAY
                  </span>
                  <h3 className="font-display font-bold text-2xl text-ink">
                    Let’s talk directly.
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={handleFlip}
                  className="v2-btn px-4 py-2 rounded-full bg-paper-card font-mono text-xs font-bold text-ink cursor-pointer"
                >
                  ← Back to Postcard
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center my-auto py-4">
                
                {/* Left 6 Cols: Digital Display + Direct Call / Copy Actions */}
                <div className="md:col-span-6 space-y-4">
                  <div className="rounded-2xl bg-ink text-paper-cream p-5 border-2 border-ink shadow-[4px_4px_0px_#FF5D3A]">
                    <div className="flex justify-between font-mono text-[10px] text-paper-sand mb-1">
                      <span>+91 INDIA DIRECT</span>
                      <span>{dialedDigits.length} / 10 digits</span>
                    </div>
                    <div className="font-mono text-2xl sm:text-3xl font-bold tracking-widest text-arcade-marigold min-h-[38px]">
                      +91 {dialedDigits || '__________'}
                    </div>
                  </div>

                  <p className="font-mono text-[11px] text-ink-muted">
                    🔊 Keypad tones play cleanly when you press each digit!
                  </p>

                  <div className="flex flex-wrap gap-2.5">
                    <a
                      href={`tel:+91${dialedDigits || '9987415051'}`}
                      onClick={() => soundEngine.playLevelUp()}
                      className="v2-btn flex-1 py-2.5 px-4 rounded-xl bg-arcade-mint text-white font-mono text-xs font-bold flex items-center justify-center gap-2"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call This Number</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyNumber}
                      className="v2-btn py-2.5 px-4 rounded-xl bg-paper-card text-ink font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedPhone ? <CheckCircle2 className="w-3.5 h-3.5 text-arcade-mint" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedPhone ? 'Copied!' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                {/* Right 6 Cols: Tactile Sound Keypad */}
                <div className="md:col-span-6 max-w-[290px] w-full mx-auto">
                  <div className="grid grid-cols-3 gap-2.5 bg-paper-card p-4 rounded-2xl border-2 border-ink shadow-[4px_4px_0px_#141413]">
                    {keypadButtons.map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => handleKeypadPress(k)}
                        className={`v2-btn py-3 rounded-xl font-mono text-base font-bold cursor-pointer ${
                          k === 'C' || k === '←'
                            ? 'bg-arcade-blush text-ink'
                            : 'bg-paper-cream text-ink hover:bg-arcade-butter'
                        }`}
                      >
                        {k}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              <div className="text-center font-mono text-[11px] text-ink-muted pt-3 border-t border-ink/20">
                Or click <button type="button" onClick={handleSendWhatsApp} className="underline font-bold text-ink cursor-pointer">Open WhatsApp Direct</button> · <a href={`mailto:${profileMeta.email}`} className="underline font-bold text-ink">{profileMeta.email}</a>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
