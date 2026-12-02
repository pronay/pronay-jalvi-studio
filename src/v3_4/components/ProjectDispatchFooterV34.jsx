import React, { useState } from 'react';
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
  GOOGLE_SCRIPT_URL,
  v34Profile,
  v34ScopePills,
  v34BudgetOptions,
  v34Faqs
} from '../data/v34Data';
import { soundEngine } from '../../v2/utils/soundEngine';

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
  rightPanel
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [selectedScopes, setSelectedScopes] = useState(['Boutique Showcase Capsule']);
  const [budget, setBudget] = useState(v34BudgetOptions[0].value);
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [openFaq, setOpenFaq] = useState(null);

  const toggleScope = (pill) => {
    soundEngine.playStamp();
    setSelectedScopes((prev) =>
      prev.includes(pill) ? (prev.length > 1 ? prev.filter((p) => p !== pill) : prev) : [...prev, pill]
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
      setErrorMsg('Please enter a valid work email so we can reply directly.');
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

    const isPlaceholder =
      !GOOGLE_SCRIPT_URL ||
      GOOGLE_SCRIPT_URL.includes('PASTE_YOUR_GOOGLE_APPS_SCRIPT_URL');

    const payload = {
      name: cleanName,
      email: cleanEmail,
      company: cleanCompany,
      scopes: selectedScopes.join(', '),
      budget,
      notes: cleanNotes,
      website: '',
      source: '/v3.4',
      submittedAt: new Date().toISOString()
    };

    setSubmitting(true);
    soundEngine.playClick();

    try {
      if (isPlaceholder) {
        await new Promise((r) => setTimeout(r, 250));
      } else {
        const response = await fetch(GOOGLE_SCRIPT_URL, {
          method: 'POST',
          mode: 'cors',
          headers: {
            'Content-Type': 'text/plain;charset=utf-8'
          },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          throw new Error(`Request failed (${response.status})`);
        }

        const text = await response.text();
        if (text) {
          try {
            const parsed = JSON.parse(text);
            if (parsed && parsed.ok === false) {
              throw new Error(parsed.error || 'Submission rejected by server.');
            }
          } catch (jsonErr) {
            if (jsonErr instanceof SyntaxError === false) {
              throw jsonErr;
            }
          }
        }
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
        err?.message && !err.message.includes('Failed to fetch')
          ? err.message
          : 'Could not reach the studio intake endpoint. Please try again in a moment.'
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
      <section id="project" className="bg-white text-[#111111] py-20 sm:py-28 border-t border-black/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

            <div className="lg:col-span-6 space-y-7">
              <div>
                <h2 className="font-inter text-4xl sm:text-5xl font-semibold tracking-[-0.03em] mb-2">
                  Start a project
                </h2>
                <p className="text-sm text-black/55">
                  Send your brief straight into the studio queue for a direct 24-hour reply—or play a round of Studio Stack on the right.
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
                          ? 'Preview Mode · Link GOOGLE_SCRIPT_URL to log live'
                          : 'Brief Logged · Reply within 24h'}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-black/45">
                      <Clock className="w-3 h-3" />
                      <span>{receipt.submittedAt}</span>
                    </span>
                  </div>

                  <div>
                    <h3 className="font-inter text-xl sm:text-2xl font-semibold tracking-tight text-[#111111]">
                      Thanks, {receipt.name} — your brief is in.
                    </h3>
                    <p className="text-xs sm:text-sm text-black/60 mt-1">
                      Review the captured details below. We respond directly to your work email within one business day.
                    </p>
                  </div>

                  <dl className="rounded-2xl bg-white border border-black/10 divide-y divide-black/5 text-xs sm:text-sm">
                    <div className="px-4 py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="font-mono text-[11px] uppercase tracking-wider text-black/45">Name</dt>
                      <dd className="font-medium text-[#111111]">{receipt.name}</dd>
                    </div>
                    <div className="px-4 py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="font-mono text-[11px] uppercase tracking-wider text-black/45">Work Email</dt>
                      <dd className="font-medium text-[#111111] break-all">{receipt.email}</dd>
                    </div>
                    {receipt.company && (
                      <div className="px-4 py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                        <dt className="font-mono text-[11px] uppercase tracking-wider text-black/45">Brand / Company</dt>
                        <dd className="font-medium text-[#111111]">{receipt.company}</dd>
                      </div>
                    )}
                    <div className="px-4 py-3 space-y-1.5">
                      <dt className="font-mono text-[11px] uppercase tracking-wider text-black/45">Selected Scope</dt>
                      <dd className="flex flex-wrap gap-1.5">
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
                      <dt className="font-mono text-[11px] uppercase tracking-wider text-black/45">Budget Bracket</dt>
                      <dd className="font-mono text-xs font-semibold text-[#0066FF]">{receipt.budget}</dd>
                    </div>
                    <div className="px-4 py-3 space-y-1">
                      <dt className="font-mono text-[11px] uppercase tracking-wider text-black/45">Project Notes</dt>
                      <dd className="text-black/80 leading-relaxed whitespace-pre-wrap">{receipt.notes}</dd>
                    </div>
                  </dl>

                  <button
                    type="button"
                    onClick={handleResetReceipt}
                    className="w-full sm:w-auto px-5 py-3 rounded-full bg-[#111111] hover:bg-black/85 text-white font-inter text-xs font-medium inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Send Another Brief</span>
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

                  <div className="rounded-2xl bg-[#F5F5F5] overflow-hidden divide-y divide-black/10">
                    <input
                      type="text"
                      name="name"
                      placeholder="Your name *"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-5 py-4 bg-transparent text-sm text-[#111111] placeholder:text-black/40 focus:outline-none"
                    />
                    <input
                      type="email"
                      name="email"
                      placeholder="Work email *"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-5 py-4 bg-transparent text-sm text-[#111111] placeholder:text-black/40 focus:outline-none"
                    />
                    <input
                      type="text"
                      name="company"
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
                      {v34ScopePills.map((pill) => {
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
                      {v34BudgetOptions.map((opt) => {
                        const active = budget === opt.value;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              setBudget(opt.value);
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
                      name="notes"
                      placeholder="Share a quick goal or timeline..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full px-4 py-3 bg-transparent text-sm text-[#111111] placeholder:text-black/40 focus:outline-none resize-none"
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
                      className="w-full py-4 px-6 rounded-full bg-[#111111] hover:bg-black/85 disabled:opacity-60 text-white font-inter text-xs sm:text-sm font-medium flex items-center justify-center gap-2 cursor-pointer transition-all"
                    >
                      <span>{submitting ? 'Logging Project Brief...' : 'Submit Project Brief'}</span>
                      <Send className="w-3.5 h-3.5" />
                    </button>

                    <p className="font-mono text-[11px] text-black/45 flex items-center justify-center gap-1.5 text-center">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Private intake · Brief confirmation shown on-screen immediately · Reply within 24h</span>
                    </p>
                  </div>
                </form>
              )}
            </div>

            <div className="lg:col-span-6">
              {rightPanel}
            </div>

          </div>
        </div>
      </section>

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
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.04] border border-white/10">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>{v34Profile.availability}</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-20 mb-14 border-b border-white/10">
            <div className="lg:col-span-5">
              <h3 className="font-inter text-2xl sm:text-3xl font-semibold tracking-tight">
                Questions, answered.
              </h3>
            </div>
            <div className="lg:col-span-7 divide-y divide-white/15">
              {v34Faqs.map((faq, idx) => {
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
              <a href="#work" className="hover:text-white transition-colors">Work</a>
              <a href="#chessboard" className="hover:text-white transition-colors">Experience</a>
              <a href="#services" className="hover:text-white transition-colors">Services</a>
              <a href="#project" className="hover:text-white transition-colors">Contact</a>
            </div>
          </div>

          <div className="pt-6 sm:pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 font-mono text-[11px] text-white/45">
            <span>© 2027 Pronay Jalvi</span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onToggleLiteMode();
              }}
              className="hover:text-white cursor-pointer"
            >
              {liteMode ? 'Reduced Motion: ON' : 'Reduced Motion: OFF'}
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
