import React, { useState } from 'react';
import { Send, Mail, Plus, Minus, Phone, ArrowUp, ExternalLink, Copy, Check, Sparkles } from 'lucide-react';
import { v3Profile, v3ScopePills, v3BudgetOptions, v3Faqs } from '../../v3/data/v3Data';
import { soundEngine } from '../../v2/utils/soundEngine';

// Sleek 3D-Tilting Physical Studio Brief Dossier Pass (Replaces Mailbox cleanly)
function LiveStudioDispatchPass({ name, company, selectedScopes, budget, dispatched, liteMode }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const handleMove = (e) => {
    if (liteMode) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setTilt({
      rx: (0.5 - py) * 12,
      ry: (px - 0.5) * 14,
      gx: px * 100,
      gy: py * 100
    });
  };

  return (
    <div className="v2-perspective w-full max-w-md mx-auto">
      <div
        onPointerMove={handleMove}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: 'transform 0.18s ease-out'
        }}
        className="relative rounded-[26px] bg-[#121215] text-white border border-black/15 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.35)] overflow-hidden"
      >
        {/* Dynamic metallic spotlight sheen */}
        <div
          className="absolute inset-0 pointer-events-none opacity-25"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.28), transparent 55%)`
          }}
        />

        {/* Pass Top Header */}
        <div className="p-6 sm:p-7 border-b border-dashed border-white/15 flex items-center justify-between gap-4 relative z-10">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45 block">
              STUDIO BRIEF PASS · MUMBAI
            </span>
            <h3 className="font-instrument text-2xl sm:text-3xl text-white mt-0.5">
              {company || name || 'Your Brand / Project'}
            </h3>
          </div>

          {/* Embossed Gold Wax Seal */}
          <div
            className={`w-12 h-12 rounded-full bg-gradient-to-br from-[#F3CA6E] via-[#C6922C] to-[#8C6112] shadow-lg border-2 border-[#FCE3A1]/70 flex items-center justify-center font-instrument italic text-lg text-[#2C1D04] shrink-0 transition-transform duration-300 ${
              dispatched ? 'scale-110 rotate-12' : 'rotate-6'
            }`}
          >
            PJ
          </div>
        </div>

        {/* Live Brief Fields Synced Directly From Form */}
        <div className="p-6 sm:p-7 space-y-5 relative z-10">
          <div className="flex items-center justify-between text-xs border-b border-white/10 pb-3">
            <span className="font-mono text-white/45 uppercase">Requested From</span>
            <span className="font-inter font-medium text-white">
              {name ? `${name}${company ? ` · ${company}` : ''}` : 'Direct Founder Inquiry'}
            </span>
          </div>

          <div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-white/45 block mb-2">
              Selected Deliverables
            </span>
            <div className="flex flex-wrap gap-1.5">
              {selectedScopes.map((s) => (
                <span
                  key={s}
                  className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 font-mono text-[10px] text-white"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/[0.06] border border-white/10 flex items-center justify-between gap-3">
            <div>
              <span className="font-mono text-[10px] uppercase text-white/45 block">
                Comfort Bracket
              </span>
              <strong className="font-mono text-xs sm:text-sm text-emerald-300 block mt-0.5">
                {budget}
              </strong>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-400/15 border border-emerald-400/40 font-mono text-[10px] text-emerald-300 shrink-0">
              {dispatched ? '✓ READY TO SEND' : '● LIVE DRAFT'}
            </span>
          </div>

          <div className="pt-2 flex items-center justify-between font-mono text-[10px] text-white/45">
            <span>Direct reply: &lt; 24 Hours</span>
            <span className="flex items-center gap-1 text-white/70">
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>1-on-1 with Pronay</span>
            </span>
          </div>
        </div>

        {/* Subtle Perforation Notches */}
        <span className="w-4 h-4 rounded-full bg-white absolute top-[88px] -left-2 z-20"></span>
        <span className="w-4 h-4 rounded-full bg-white absolute top-[88px] -right-2 z-20"></span>
      </div>

      <p className="text-center font-mono text-[10px] text-black/45 mt-3">
        Your live brief updates in real time above — move pointer to tilt
      </p>
    </div>
  );
}

export default function ProjectDispatchFooterV31({
  liteMode,
  onToggleLiteMode,
  liveTime,
  versionText = 'Version 3.1',
  isV32 = false,
  customRightPanel = null,
  projectSubtitle = 'Tell me what you’re navigating—and watch your live Studio Brief Pass stamp on the right.'
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [selectedScopes, setSelectedScopes] = useState(['Boutique Showcase Capsule']);
  const [budget, setBudget] = useState(v3BudgetOptions[0].value);
  const [notes, setNotes] = useState('');
  const [dispatched, setDispatched] = useState(false);

  const [openFaq, setOpenFaq] = useState(null);
  const [dialerOpen, setDialerOpen] = useState(false);
  const [dialDigits, setDialDigits] = useState('9987415051');
  const [copiedPhone, setCopiedPhone] = useState(false);

  const toggleScope = (pill) => {
    soundEngine.playStamp();
    setDispatched(true);
    setSelectedScopes((prev) =>
      prev.includes(pill) ? (prev.length > 1 ? prev.filter((p) => p !== pill) : prev) : [...prev, pill]
    );
  };

  const buildBrief = () => {
    return `PRONAY JALVI STUDIO — PROJECT INQUIRY BRIEF
--------------------------------------------------
Name: ${name || 'Not specified'}
Email: ${email || 'Will confirm'}
Brand / Company: ${company || 'Optional'}
Building: ${selectedScopes.join(', ')}
Bracket: ${budget}

Project Notes:
${notes || 'Looking forward to discussing this project with you!'}`;
  };

  const handleWhatsApp = (e) => {
    if (e) e.preventDefault();
    soundEngine.playLevelUp();
    setDispatched(true);
    window.open(`https://wa.me/${v3Profile.phoneRaw}?text=${encodeURIComponent(buildBrief())}`, '_blank');
  };

  const handleEmail = () => {
    soundEngine.playLevelUp();
    setDispatched(true);
    const subj = encodeURIComponent(`[Project Inquiry] ${company || name || 'New Brief'} — ${selectedScopes[0]}`);
    window.open(`mailto:${v3Profile.email}?subject=${subj}&body=${encodeURIComponent(buildBrief())}`, '_blank');
  };

  const handleKeyPress = (k) => {
    soundEngine.playDTMF(k);
    if (k === 'C') setDialDigits('');
    else if (k === '←') setDialDigits((d) => d.slice(0, -1));
    else if (dialDigits.length < 10) setDialDigits((d) => d + String(k));
  };

  return (
    <>
      <section id="project" className="bg-white text-[#111111] py-20 sm:py-28 border-t border-black/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left 6 Cols: Tactile Project Form */}
            <div className="lg:col-span-6 space-y-7">
              <div>
                <h2 className="font-inter text-4xl sm:text-5xl font-semibold tracking-[-0.03em] mb-2">
                  Start a project
                </h2>
                <p className="text-sm text-black/55">
                  {projectSubtitle}
                </p>
              </div>

              <form onSubmit={handleWhatsApp} className="space-y-6">
                <div className="rounded-2xl bg-[#F5F5F5] overflow-hidden divide-y divide-black/10">
                  <input
                    type="text"
                    placeholder="Your name *"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (e.target.value.length > 1) setDispatched(true);
                    }}
                    className="w-full px-5 py-4 bg-transparent text-sm text-[#111111] placeholder:text-black/40 focus:outline-none"
                  />
                  <input
                    type="email"
                    placeholder="Work email (or skip for WhatsApp)"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-5 py-4 bg-transparent text-sm text-[#111111] placeholder:text-black/40 focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Brand, store link, or company (optional)"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-5 py-4 bg-transparent text-sm text-[#111111] placeholder:text-black/40 focus:outline-none"
                  />
                </div>

                <div>
                  <span className="font-mono text-xs text-black/60 block mb-2.5">
                    What are we building?
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {v3ScopePills.map((pill) => {
                      const active = selectedScopes.includes(pill);
                      return (
                        <button
                          key={pill}
                          type="button"
                          onClick={() => toggleScope(pill)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-inter transition-all cursor-pointer ${
                            active
                              ? 'bg-[#111111] text-white font-medium'
                              : 'bg-[#F5F5F5] text-black/70 hover:bg-black/10'
                          }`}
                        >
                          {pill}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="font-mono text-xs text-black/60 block mb-2.5">
                    Starting comfort bracket
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {v3BudgetOptions.map((opt) => {
                      const active = budget === opt.value;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setBudget(opt.value);
                            setDispatched(true);
                          }}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer ${
                            active
                              ? 'bg-[#0066FF] text-white font-semibold'
                              : 'bg-[#F5F5F5] text-black/70 hover:bg-black/10'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl bg-[#F5F5F5] p-1">
                  <textarea
                    rows={3}
                    placeholder="Share a quick goal or timeline..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-4 py-3 bg-transparent text-sm text-[#111111] placeholder:text-black/40 focus:outline-none resize-none"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="submit"
                    className="flex-1 py-4 px-6 rounded-full bg-[#111111] hover:bg-black/85 text-white font-inter text-xs sm:text-sm font-medium flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <span>Fold &amp; send on WhatsApp</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={handleEmail}
                    className="flex-1 py-4 px-6 rounded-full bg-[#F5F5F5] hover:bg-black hover:text-white text-[#111111] font-inter text-xs sm:text-sm font-medium flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Fold &amp; send via Email</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Right 6 Cols: Custom Panel (e.g. V3.2 Studio Stack Game) or Live Studio Brief Pass */}
            <div className="lg:col-span-6">
              {customRightPanel || (
                <LiveStudioDispatchPass
                  name={name}
                  company={company}
                  selectedScopes={selectedScopes}
                  budget={budget}
                  dispatched={dispatched}
                  liteMode={liteMode}
                />
              )}
            </div>

          </div>
        </div>
      </section>

      {/* Pitch-Black Closing Act, FAQ & Mumbai Clock Footer */}
      <footer className="bg-[#050506] text-white pt-24 pb-12">
        <div className="max-w-6xl mx-auto px-5 sm:px-10">
          
          <div className="text-center pb-20 mb-20 border-b border-white/10">
            <span className="font-mono text-xs text-white/45 block mb-3">
              Got a bottleneck?
            </span>
            <h2 className="font-inter text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-[-0.04em] mb-6">
              Let’s make it{' '}
              <span className="font-instrument italic font-normal">effortless.</span>
            </h2>

            <div className="flex flex-wrap items-center justify-center gap-4 font-mono text-xs text-white/70">
              <span className="inline-flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>{v3Profile.availability}</span>
              </span>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setDialerOpen((o) => !o);
                }}
                className="px-3.5 py-1.5 rounded-full border border-white/20 hover:border-white text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Phone className="w-3 h-3" />
                <span>{dialerOpen ? 'Hide Phone Pad' : `Dial ${v3Profile.phoneDisplay}`}</span>
              </button>
            </div>

            {dialerOpen && (
              <div className="max-w-xs mx-auto mt-8 p-5 rounded-2xl bg-[#111114] border border-white/15 text-left space-y-4">
                <div className="flex items-center justify-between font-mono text-sm">
                  <span className="text-emerald-400">+91 {dialDigits || '__________'}</span>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playCoin();
                      navigator.clipboard.writeText(v3Profile.phoneDisplay);
                      setCopiedPhone(true);
                      setTimeout(() => setCopiedPhone(false), 2000);
                    }}
                    className="text-xs text-white/60 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    {copiedPhone ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedPhone ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', '←', '0', 'C'].map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => handleKeyPress(k)}
                      className="py-2 rounded-lg bg-white/5 hover:bg-white/15 font-mono text-sm text-white cursor-pointer"
                    >
                      {k}
                    </button>
                  ))}
                </div>

                <a
                  href={`tel:+91${dialDigits || '9987415051'}`}
                  onClick={() => soundEngine.playLevelUp()}
                  className="block w-full text-center py-2.5 rounded-full bg-white text-black font-mono text-xs font-bold"
                >
                  Call +91 {dialDigits || '9987415051'}
                </a>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-20 mb-14 border-b border-white/10">
            <div className="lg:col-span-5">
              <h3 className="font-inter text-2xl sm:text-3xl font-semibold tracking-tight">
                Questions, answered.
              </h3>
            </div>
            <div className="lg:col-span-7 divide-y divide-white/15">
              {v3Faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={idx} className="py-5 first:pt-0">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setOpenFaq(isOpen ? null : idx);
                      }}
                      className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
                    >
                      <span className="font-inter text-sm sm:text-base text-white/90 group-hover:text-white">
                        {faq.q}
                      </span>
                      <span className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                        {isOpen ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                    {isOpen && (
                      <p className="text-xs sm:text-sm text-white/60 leading-relaxed mt-3 pr-8">
                        {faq.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-12 border-b border-white/10">
            <div>
              <p className="font-inter text-xl sm:text-2xl font-semibold tracking-tight mb-3">
                Visuals, Web &amp; Systems by{' '}
                <span className="font-instrument italic font-normal">{v3Profile.name}.</span>
              </p>
              <div className="flex flex-wrap items-center gap-5 font-mono text-xs text-white/55">
                <span>Mumbai {liveTime}</span>
                <a href={`mailto:${v3Profile.email}`} className="text-white hover:text-emerald-300 transition-colors">
                  {v3Profile.email}
                </a>
                <a
                  href={v3Profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-5 font-mono text-xs text-white/60">
              <a href="#work" className="hover:text-white">Work</a>
              <a href="#chessboard" className="hover:text-white">Experience</a>
              <a href="#services" className="hover:text-white">Services</a>
              <a href="#project" className="hover:text-white">Contact</a>
              <a href="/" className="hover:text-white">V1</a>
              <a href="/v2" className="hover:text-white">V2</a>
              <a href="/v3" className="hover:text-white">V3</a>
              {isV32 ? (
                <a href="/v3.1" className="hover:text-white">V3.1</a>
              ) : (
                <a href="/v3.2" className="hover:text-white">V3.2</a>
              )}
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] text-white/45">
            <span>© 2026 Pronay Jalvi · {versionText}</span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onToggleLiteMode();
              }}
              className="hover:text-white cursor-pointer"
            >
              {liteMode ? 'Accessibility / Lite Mode: ON' : 'Accessibility / Lite Mode: OFF'}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
            >
              <span>back to top</span>
              <ArrowUp className="w-3 h-3" />
            </button>
          </div>

        </div>
      </footer>
    </>
  );
}
