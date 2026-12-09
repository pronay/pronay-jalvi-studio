import React, { useEffect, useState } from 'react';
import {
  Send,
  Plus,
  Minus,
  ArrowUp,
  CheckCircle2,
  RotateCcw,
  AlertCircle,
  Clock,
  ShieldCheck
} from 'lucide-react';
import {
  v34Profile,
  v34ScopePills,
  v34BudgetOptions,
  v34Faqs
} from '../data/v34Data';
import { useGuide, setGuideOff } from '../utils/guideV34';
import { soundEngine } from '../../v2/utils/soundEngine';
import { BRIEF_PREFILL_EVENT } from '../utils/briefPrefillV34';
import StudioGameBoyV34 from './StudioGameBoyV34';

const COOLDOWN_MS = 45000;
const COOLDOWN_STORAGE_KEY = 'pj_v34_last_submit_at';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readLastSubmitAt() {
  try {
    const raw = window.localStorage.getItem(COOLDOWN_STORAGE_KEY);
    return raw ? Number(raw) || 0 : 0;
  } catch {
    return 0;
  }
}

function writeLastSubmitAt(ts) {
  try {
    window.localStorage.setItem(COOLDOWN_STORAGE_KEY, String(ts));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

export default function ProjectDispatchFooterV34({
  liteMode,
  onToggleLiteMode,
  liveTime,
  onArcadePlayingChange
}) {
  const guideOff = useGuide().off;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [selectedScopes, setSelectedScopes] = useState([]);
  const [budget, setBudget] = useState('');
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [openFaq, setOpenFaq] = useState(null);
  const clientIdRef = React.useRef(Math.random().toString(36).slice(2, 10));
  const mountedAtRef = React.useRef(Date.now());

  // "Brief this" / "Add to brief" buttons elsewhere on the page pre-select scope & budget.
  useEffect(() => {
    const onPrefill = (e) => {
      const { scope, budgetId } = e.detail || {};
      if (scope) {
        setSelectedScopes((prev) => (prev.includes(scope) ? prev : [...prev, scope]));
      }
      const opt = v34BudgetOptions.find((o) => o.id === budgetId);
      if (opt) setBudget(opt.value);
      setReceipt(null);
    };
    window.addEventListener(BRIEF_PREFILL_EVENT, onPrefill);
    return () => window.removeEventListener(BRIEF_PREFILL_EVENT, onPrefill);
  }, []);

  const toggleScope = (pill) => {
    soundEngine.playStamp();
    setSelectedScopes((prev) =>
      prev.includes(pill) ? prev.filter((p) => p !== pill) : [...prev, pill]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanCompany = company.trim();
    const cleanNotes = notes.trim();

    if (!cleanName) {
      soundEngine.playClick();
      setErrorMsg('Please enter your name before submitting.');
      return;
    }

    if (!EMAIL_RE.test(cleanEmail)) {
      soundEngine.playClick();
      setErrorMsg('Please enter a valid email so I can reply.');
      return;
    }

    // Silent honeypot trap: pretend success without triggering backend quota
    if (honeypot.trim()) {
      soundEngine.playLevelUp();
      setReceipt({
        name: cleanName,
        email: cleanEmail,
        company: cleanCompany,
        scopes: [...selectedScopes],
        budget,
        notes: cleanNotes || '—',
        submittedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        previewMode: false
      });
      return;
    }

    const now = Date.now();
    const elapsed = now - readLastSubmitAt();
    if (elapsed < COOLDOWN_MS) {
      const waitSec = Math.max(1, Math.ceil((COOLDOWN_MS - elapsed) / 1000));
      soundEngine.playClick();
      setErrorMsg(`Please wait ${waitSec}s before sending another enquiry.`);
      return;
    }

    const isPlaceholder = false;

    setSubmitting(true);
    soundEngine.playClick();

    try {
      // Same private server step as v3.5: it saves to the Google Sheet and only
      // answers ok once the row is written, so a receipt is never shown falsely.
      let result = null;
      for (let attempt = 1; attempt <= 2 && !result; attempt++) {
        try {
          const response = await fetch('/api/brief', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              clientId: clientIdRef.current,
              name: cleanName,
              email: cleanEmail,
              brand: cleanCompany,
              needs: selectedScopes,
              budget,
              message: cleanNotes,
              page: 'v3.4',
              website: '',
              elapsedMs: Date.now() - mountedAtRef.current
            })
          });
          const data = await response.json().catch(() => ({}));
          if (response.ok && data.ok) result = data;
          else if (response.status === 503) throw new Error('The brief form is offline right now, so nothing was sent. Please try again later.');
          else if (response.status === 422 || response.status === 429) throw new Error(Object.values(data.errors || {})[0] || data.error || 'Please check the form and try again.');
          else if (attempt === 2) throw new Error("Couldn't send your brief just now, so nothing was sent. Please try again.");
        } catch (err) {
          if (attempt === 2 || !(err instanceof TypeError)) throw err; // TypeError = network drop: retry once
        }
        if (!result && attempt === 1) await new Promise((r) => setTimeout(r, 1500));
      }

      if (!isPlaceholder) {
        writeLastSubmitAt(Date.now());
      }

      soundEngine.playLevelUp();
      setReceipt({
        name: cleanName,
        email: cleanEmail,
        company: cleanCompany,
        scopes: [...selectedScopes],
        budget,
        notes: cleanNotes || '—',
        submittedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        previewMode: isPlaceholder
      });
    } catch (err) {
      setErrorMsg(
        err?.message && !(err instanceof TypeError)
          ? err.message
          : "Couldn't send your brief. Please check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetReceipt = () => {
    soundEngine.playClick();
    setReceipt(null);
    setErrorMsg('');
    setName('');
    setEmail('');
    setCompany('');
    setNotes('');
  };

  return (
    <>
      <section id="faq" className="bg-white text-[#111111] pt-20 sm:pt-28 pb-4 border-t border-black/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          <div className="lg:col-span-5">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-black/60 block mb-3">
              Before you brief me
            </span>
            <h2 className="reveal font-inter text-3xl sm:text-4xl font-semibold tracking-tight">
              Questions, answered.
            </h2>
          </div>
          <div className="lg:col-span-7 divide-y divide-black/10">
            {v34Faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q}>
                  <h3>
                    <button
                      type="button"
                      id={`faq-q-${idx}`}
                      aria-expanded={isOpen}
                      aria-controls={`faq-a-${idx}`}
                      onClick={() => {
                        soundEngine.playClick();
                        setOpenFaq(isOpen ? null : idx);
                      }}
                      className="w-full min-h-[56px] py-3 flex items-center justify-between gap-4 text-left cursor-pointer group"
                    >
                      <span className="font-inter text-sm sm:text-base font-medium text-[#111111]">
                        {faq.q}
                      </span>
                      <span className="w-8 h-8 rounded-full bg-[#F5F5F5] group-hover:bg-black/10 flex items-center justify-center shrink-0">
                        {isOpen ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  </h3>
                  <div
                    id={`faq-a-${idx}`}
                    role="region"
                    aria-labelledby={`faq-q-${idx}`}
                    hidden={!isOpen}
                  >
                    <p className="text-sm text-black/70 leading-relaxed pb-5 pr-10">{faq.a}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="project" className="bg-white text-[#111111] py-20 sm:py-28">
        <div className="max-w-2xl mx-auto px-5 sm:px-10">
          <div className="space-y-7">
            <div>
              <h2 className="reveal font-inter text-4xl sm:text-5xl font-semibold tracking-[-0.03em] mb-2">
                Start a brief
              </h2>
              <p className="text-sm sm:text-base text-black/70">
                Tell me what you need. I read every brief myself and reply within 24 hours.
              </p>
            </div>

              {receipt ? (
                <div
                  data-testid="v34-brief-receipt"
                  className="rounded-3xl bg-[#F7F7F8] border border-black/10 p-6 sm:p-7 space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[11px] font-semibold ${
                        receipt.previewMode
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {receipt.previewMode
                          ? 'Dev preview · not sent (set VITE_GOOGLE_SCRIPT_URL)'
                          : 'Brief sent · reply within 24h'}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-black/60">
                      <Clock className="w-3 h-3" />
                      <span>{receipt.submittedAt}</span>
                    </span>
                  </div>

                  <div>
                    <h3 className="font-inter text-xl sm:text-2xl font-semibold tracking-tight text-[#111111]">
                      Thanks, {receipt.name} — your brief is in.
                    </h3>
                    <p className="text-xs sm:text-sm text-black/70 mt-1">
                      Here&rsquo;s what you sent. I&rsquo;ll reply to {receipt.email} within 24 hours.
                    </p>
                  </div>

                  <dl className="rounded-2xl bg-white border border-black/10 divide-y divide-black/5 text-xs sm:text-sm">
                    <div className="px-4 py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="font-mono text-[11px] uppercase tracking-wider text-black/60">Name</dt>
                      <dd className="font-medium text-[#111111]">{receipt.name}</dd>
                    </div>
                    <div className="px-4 py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="font-mono text-[11px] uppercase tracking-wider text-black/60">Email</dt>
                      <dd className="font-medium text-[#111111] break-all">{receipt.email}</dd>
                    </div>
                    {receipt.company && (
                      <div className="px-4 py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                        <dt className="font-mono text-[11px] uppercase tracking-wider text-black/60">Brand / Company</dt>
                        <dd className="font-medium text-[#111111]">{receipt.company}</dd>
                      </div>
                    )}
                    <div className="px-4 py-3 space-y-1.5">
                      <dt className="font-mono text-[11px] uppercase tracking-wider text-black/60">Selected Scope</dt>
                      <dd className="flex flex-wrap gap-1.5">
                        {receipt.scopes.length === 0 && <span className="text-black/70">—</span>}
                        {receipt.scopes.map((sc) => (
                          <span
                            key={sc}
                            className="px-2.5 py-1 rounded-full bg-[#111111] text-white font-mono text-[11px]"
                          >
                            {sc}
                          </span>
                        ))}
                      </dd>
                    </div>
                    <div className="px-4 py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="font-mono text-[11px] uppercase tracking-wider text-black/60">Budget</dt>
                      <dd className="font-mono text-xs font-semibold text-[#0055D4]">{receipt.budget || '—'}</dd>
                    </div>
                    <div className="px-4 py-3 space-y-1">
                      <dt className="font-mono text-[11px] uppercase tracking-wider text-black/60">Notes</dt>
                      <dd className="text-black/80 leading-relaxed whitespace-pre-wrap">{receipt.notes}</dd>
                    </div>
                  </dl>

                  <button
                    type="button"
                    onClick={handleResetReceipt}
                    className="w-full sm:w-auto px-5 py-3 rounded-full bg-[#111111] hover:bg-black/85 text-white font-inter text-xs font-medium inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Send another brief</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6 relative">
                  {/* Honeypot field invisible to human visitors and screen readers */}
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      left: '-9999px',
                      width: '1px',
                      height: '1px',
                      overflow: 'hidden',
                      opacity: 0,
                      pointerEvents: 'none'
                    }}
                  >
                    <label htmlFor="v34-website-hp">Company Website</label>
                    <input
                      id="v34-website-hp"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="v34-name" className="block text-sm font-medium text-[#111111] mb-1.5">
                        Your name <span className="text-black/60 font-normal">(required)</span>
                      </label>
                      <input
                        id="v34-name"
                        type="text"
                        name="name"
                        autoComplete="name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full h-12 px-4 rounded-xl bg-[#F5F5F5] border border-black/10 text-base sm:text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#0066FF] focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label htmlFor="v34-email" className="block text-sm font-medium text-[#111111] mb-1.5">
                        Email <span className="text-black/60 font-normal">(required)</span>
                      </label>
                      <input
                        id="v34-email"
                        type="email"
                        name="email"
                        autoComplete="email"
                        inputMode="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full h-12 px-4 rounded-xl bg-[#F5F5F5] border border-black/10 text-base sm:text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#0066FF] focus:border-transparent"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="v34-company" className="block text-sm font-medium text-[#111111] mb-1.5">
                        Brand, store link or company <span className="text-black/60 font-normal">(optional)</span>
                      </label>
                      <input
                        id="v34-company"
                        type="text"
                        name="company"
                        autoComplete="organization"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        className="w-full h-12 px-4 rounded-xl bg-[#F5F5F5] border border-black/10 text-base sm:text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#0066FF] focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div role="group" aria-labelledby="v34-scope-label">
                    <span id="v34-scope-label" className="text-sm font-medium text-[#111111] block mb-2.5">
                      What do you need? <span className="text-black/60 font-normal">(pick any)</span>
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {v34ScopePills.map((pill) => {
                        const active = selectedScopes.includes(pill);
                        return (
                          <button
                            key={pill}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleScope(pill)}
                            className={`min-h-[44px] px-4 rounded-full text-sm font-inter transition-all cursor-pointer ${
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

                  <div role="radiogroup" aria-labelledby="v34-budget-label">
                    <span id="v34-budget-label" className="text-sm font-medium text-[#111111] block mb-2.5">
                      Budget <span className="text-black/60 font-normal">(optional)</span>
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {v34BudgetOptions.map((opt) => {
                        const active = budget === opt.value;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => {
                              soundEngine.playClick();
                              setBudget(active ? '' : opt.value);
                            }}
                            className={`min-h-[52px] px-4 py-2 rounded-xl text-left border transition-all cursor-pointer ${
                              active
                                ? 'bg-[#0066FF] border-[#0066FF] text-white'
                                : 'bg-[#F5F5F5] border-black/10 text-[#111111] hover:bg-black/10'
                            }`}
                          >
                            <span className="block font-mono text-xs font-semibold">{opt.label}</span>
                            <span className={`block text-xs ${active ? 'text-white/85' : 'text-black/60'}`}>{opt.hint}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="v34-notes" className="block text-sm font-medium text-[#111111] mb-1.5">
                      Goal or timeline <span className="text-black/60 font-normal">(optional)</span>
                    </label>
                    <textarea
                      id="v34-notes"
                      rows={3}
                      name="notes"
                      placeholder="e.g. Launching a jewellery line in March, need shoots + a Shopify store"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#F5F5F5] border border-black/10 text-base sm:text-sm text-[#111111] placeholder:text-black/55 focus:outline-none focus:ring-2 focus:ring-[#0066FF] focus:border-transparent resize-none"
                    />
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-mono text-red-700 flex items-center gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="space-y-2.5">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full min-h-[52px] py-4 px-6 rounded-full bg-[#111111] hover:bg-black/85 disabled:opacity-60 text-white font-inter text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all"
                    >
                      <span>{submitting ? 'Sending…' : 'Send brief'}</span>
                      <Send className="w-3.5 h-3.5" />
                    </button>

                    <p className="font-mono text-[11px] text-black/60 flex items-center justify-center gap-1.5 text-center">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span>Goes straight to me · Personal reply within 24 hours</span>
                    </p>
                  </div>
                </form>
              )}
          </div>
        </div>
      </section>

      <footer className="bg-[#050506] text-white pt-24 pb-12">
        <div className="max-w-6xl mx-auto px-5 sm:px-10">

          <div className="text-center pb-14 sm:pb-16 border-b border-white/10">
            <span className="font-mono text-xs text-white/60 block mb-3">
              Got a bottleneck?
            </span>
            <h2 className="reveal font-inter text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-[-0.04em] mb-6">
              Let’s make it{' '}
              <span className="font-instrument italic font-normal">effortless.</span>
            </h2>

            <div className="flex flex-wrap items-center justify-center gap-4 font-mono text-xs text-white/70">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.04] border border-white/10">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>{v34Profile.availability}</span>
              </span>
            </div>
          </div>

          <div className="py-10 sm:py-12 mb-12 sm:mb-16">
            <StudioGameBoyV34 onPlayingChange={onArcadePlayingChange} />
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-12 border-b border-white/10">
            <div className="space-y-4">
              <div>
                <p className="font-inter text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-white/80 leading-snug">
                  Visuals, Web &amp; Systems
                </p>
                <p className="font-instrument italic font-normal text-[40px] sm:text-5xl text-white leading-[1.06] tracking-[-0.01em] whitespace-nowrap mt-0.5">
                  by {v34Profile.name}.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-xs text-white/60">
                <span className="inline-flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>{v34Profile.location} {liveTime}</span>
                </span>
                <span className="text-white/30">·</span>
                <span>Direct brief replies within 24h</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-x-8 gap-y-3 font-mono text-sm sm:text-xs text-white/70 pt-1 md:pt-0">
              <a href="#work" className="py-2 hover:text-white transition-colors">Demos</a>
              <a href="#chessboard" className="py-2 hover:text-white transition-colors">Experience</a>
              <a href="#services" className="py-2 hover:text-white transition-colors">Pricing</a>
              <a href="#project" className="py-2 hover:text-white transition-colors">Start a brief</a>
            </div>
          </div>

          <div className="pt-6 sm:pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 font-mono text-xs text-white/60">
            <span>© {new Date().getFullYear()} {v34Profile.name}</span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onToggleLiteMode();
              }}
              className="py-2 hover:text-white cursor-pointer"
            >
              {liteMode ? 'Reduced Motion: ON' : 'Reduced Motion: OFF'}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setGuideOff(!guideOff);
              }}
              className="py-2 hover:text-white cursor-pointer"
            >
              {guideOff ? 'Guide: OFF' : 'Guide: ON'}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="py-2 inline-flex items-center gap-1 hover:text-white cursor-pointer"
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
