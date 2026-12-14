import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, AlertCircle, RotateCcw, X, Loader2 } from 'lucide-react';
import { SERVICES_V35, priceLabel } from '../data/offerV35';
import { getMarket } from '../data/marketsV35';
import { BRIEF_PREFILL_EVENT } from '../../v3_4/utils/briefPrefillV34';
import { soundV35 } from '../utils/soundV35';

const DRAFT_KEY = 'pj-v35-brief-draft';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NOT_SURE = 'Not sure yet';
// Built at render time so budgets follow the visitor's market and currency.
const budgets = () => [...SERVICES_V35.map((s) => priceLabel(s)), NOT_SURE];

const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const emptyDraft = () => ({ name: '', email: '', brand: '', needs: [], budget: '', message: '', calc: '', clientId: newId() });

function readDraft() {
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
    return d && typeof d === 'object' ? { ...emptyDraft(), ...d } : emptyDraft();
  } catch {
    return emptyDraft();
  }
}

const FAIL_COPY = {
  not_configured: 'The brief inbox isn’t connected yet, so nothing was sent.',
  sheet_failed: 'Your brief couldn’t be saved just now, so nothing was sent.',
  network: 'Your connection dropped before the brief was sent.',
  rate: 'Too many briefs from this connection. Please try again in a few minutes.',
  other: 'Something went wrong, so nothing was sent.'
};

async function postBrief(payload) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const r = await fetch('/api/brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl.signal
      });
      const data = await r.json().catch(() => ({}));
      if (r.ok && data.ok && data.ref) return { ok: true, ref: data.ref };
      if (r.status === 422) return { ok: false, code: 'invalid', errors: data.errors || {} };
      if (r.status === 429) return { ok: false, code: 'rate' };
      if (data.code === 'not_configured') return { ok: false, code: 'not_configured' };
      if (attempt === 2) return { ok: false, code: data.code === 'sheet_failed' ? 'sheet_failed' : 'other' };
    } catch {
      if (attempt === 2) return { ok: false, code: 'network' };
    } finally {
      clearTimeout(timer);
    }
    await new Promise((res) => setTimeout(res, 1500)); // same reference, so a retry never duplicates
  }
  return { ok: false, code: 'other' };
}

export default function BriefV35() {
  const [draft, setDraft] = useState(readDraft);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: 'idle' }); // idle | sending | sent | failed
  const [honeypot, setHoneypot] = useState('');
  const startedAt = useRef(Date.now());
  const sentRef = useRef(null);

  // The form is taller than the confirmation; bring the confirmation into view.
  useEffect(() => {
    if (status.state !== 'sent' || !sentRef.current) return;
    const r = sentRef.current.getBoundingClientRect();
    if (r.top < 60 || r.bottom > window.innerHeight - 90) sentRef.current.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [status.state]);

  // Keep the draft on this device until it is confirmed as received.
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      /* private mode */
    }
  }, [draft]);

  // "Brief this", the calculators and the role picker can fill the form from anywhere on the page.
  useEffect(() => {
    const onPrefill = (e) => {
      const { scope, budgetId, service, calc } = e.detail || {};
      const svc = SERVICES_V35.find((s) => s.id === service || s.legacyScope === scope || s.legacyBudgetId === budgetId);
      setDraft((d) => ({
        ...d,
        needs: svc && !d.needs.includes(svc.id) ? [...d.needs, svc.id] : d.needs,
        budget: svc && !d.budget ? priceLabel(svc) : d.budget,
        calc: calc ? (d.calc && !d.calc.includes(calc) ? `${d.calc}\n\n${calc}` : calc) : d.calc
      }));
      setStatus((s) => (s.state === 'sent' ? { state: 'idle' } : s));
    };
    window.addEventListener(BRIEF_PREFILL_EVENT, onPrefill);
    return () => window.removeEventListener(BRIEF_PREFILL_EVENT, onPrefill);
  }, []);

  const set = (k, v) => {
    setDraft((d) => ({ ...d, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const toggleNeed = (id) => {
    soundV35.tap();
    set('needs', draft.needs.includes(id) ? draft.needs.filter((n) => n !== id) : [...draft.needs, id]);
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!draft.name.trim()) errs.name = 'Please add your name.';
    if (!EMAIL_RE.test(draft.email.trim())) errs.email = 'Please add an email I can reply to.';
    if (!draft.needs.length && !draft.message.trim()) errs.message = 'Pick what you need or write one line about it.';
    if (Object.keys(errs).length) {
      setErrors(errs);
      soundV35.error();
      return;
    }
    setStatus({ state: 'sending' });
    const res = await postBrief({
      clientId: draft.clientId,
      name: draft.name,
      email: draft.email,
      brand: draft.brand,
      needs: draft.needs.map((id) => SERVICES_V35.find((s) => s.id === id)?.name || id),
      budget: draft.budget,
      message: draft.message,
      calc: draft.calc,
      // Which page and which price list the visitor saw (e.g. "v4 · Europe EUR").
      page: `${window.location.search.includes('v=4') ? 'v4' : 'v3.5'} · ${getMarket().name} ${getMarket().currency}`,
      website: honeypot,
      elapsedMs: Date.now() - startedAt.current
    });
    if (res.ok) {
      soundV35.sent();
      setStatus({ state: 'sent', ref: res.ref, name: draft.name.trim().split(' ')[0] });
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        /* ignore */
      }
      setDraft(emptyDraft());
      return;
    }
    soundV35.error();
    if (res.code === 'invalid') {
      setErrors(res.errors);
      setStatus({ state: 'idle' });
      return;
    }
    setStatus({ state: 'failed', code: res.code });
  };

  const field = 'w-full h-12 rounded-xl bg-white/[0.04] border px-4 text-[15px] text-white placeholder:text-white/35 outline-none focus:border-white/50 transition-colors';
  const err = (k) => (errors[k] ? 'border-[#FF6B6B]/70' : 'border-white/[0.12]');
  const label = 'pj-pixel text-[11px] uppercase tracking-[0.14em] text-white/60 block mb-2';

  if (status.state === 'sent') {
    return (
      <div ref={sentRef} className="rounded-3xl border border-white/[0.12] bg-white/[0.03] p-6 sm:p-8" role="status" data-testid="v35-brief-sent">
        <CheckCircle2 className="w-7 h-7 text-[#34D399] mb-4" />
        <h3 className="font-inter text-2xl font-semibold text-white mb-2">Brief received{status.name ? `, ${status.name}` : ''}.</h3>
        <p className="text-white/70 text-[15px] leading-relaxed mb-5">
          I read every brief myself and reply within 24 hours with scope, timeline and a quote.
        </p>
        <p className="pj-pixel text-xs text-white/60 mb-6">
          Reference <span className="text-white">{status.ref}</span>
        </p>
        <button type="button" onClick={() => setStatus({ state: 'idle' })} className="h-11 px-5 rounded-full border border-white/25 text-white text-sm hover:bg-white/10 transition-colors">
          Send another brief
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6" data-testid="v35-brief-form">
      <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} name="website" />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="v35-name" className={label}>Your name</label>
          <input id="v35-name" className={`${field} ${err('name')}`} value={draft.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" aria-invalid={!!errors.name} />
          {errors.name && <p className="text-[13px] text-[#FF8A8A] mt-1.5">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="v35-email" className={label}>Email</label>
          <input id="v35-email" type="email" inputMode="email" className={`${field} ${err('email')}`} value={draft.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" aria-invalid={!!errors.email} />
          {errors.email && <p className="text-[13px] text-[#FF8A8A] mt-1.5">{errors.email}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="v35-brand" className={label}>Brand, store link or company <span className="normal-case tracking-normal text-white/40">(optional)</span></label>
        <input id="v35-brand" className={`${field} ${err('brand')}`} value={draft.brand} onChange={(e) => set('brand', e.target.value)} autoComplete="organization" />
      </div>

      <fieldset>
        <legend className={label}>What do you need?</legend>
        <div className="flex flex-wrap gap-2">
          {SERVICES_V35.map((s) => {
            const on = draft.needs.includes(s.id);
            return (
              <button key={s.id} type="button" aria-pressed={on} onClick={() => toggleNeed(s.id)}
                className={`min-h-[44px] px-4 rounded-full border text-sm inline-flex items-center gap-2 transition-colors ${on ? 'bg-white text-[#0B0B0D] border-white' : 'border-white/15 text-white/80 hover:border-white/40'}`}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                {s.name}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className={label}>Budget <span className="normal-case tracking-normal text-white/40">(optional · prices are starting points)</span></legend>
        <div className="flex flex-wrap gap-2">
          {budgets().map((b) => {
            const on = draft.budget === b;
            return (
              <button key={b} type="button" aria-pressed={on} onClick={() => { soundV35.tap(); set('budget', on ? '' : b); }}
                className={`min-h-[44px] px-4 rounded-full border text-sm transition-colors ${on ? 'bg-white text-[#0B0B0D] border-white' : 'border-white/15 text-white/80 hover:border-white/40'}`}>
                {b}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor="v35-message" className={label}>What’s the problem?</label>
        <textarea id="v35-message" rows={4} className={`${field} h-auto py-3 resize-y ${err('message')}`} value={draft.message}
          onChange={(e) => set('message', e.target.value)} placeholder="e.g. Launching a jewellery line in March, need shoots and a Shopify store." aria-invalid={!!errors.message} />
        {errors.message && <p className="text-[13px] text-[#FF8A8A] mt-1.5">{errors.message}</p>}
      </div>

      {draft.calc && (
        <div className="rounded-2xl border border-white/[0.12] bg-white/[0.03] p-4">
          <div className="flex items-center justify-between gap-3 mb-2">
            <span className={label + ' mb-0'}>Attached calculator results</span>
            <button type="button" onClick={() => set('calc', '')} aria-label="Remove calculator results" className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-white/60">
              <X className="w-4 h-4" />
            </button>
          </div>
          <pre className="whitespace-pre-wrap font-inter text-[13px] text-white/70 leading-relaxed max-h-40 overflow-auto">{draft.calc}</pre>
        </div>
      )}

      {status.state === 'failed' && (
        <div className="rounded-2xl border border-[#FF6B6B]/40 bg-[#FF6B6B]/[0.06] p-4 flex gap-3" role="alert">
          <AlertCircle className="w-5 h-5 text-[#FF8A8A] shrink-0 mt-0.5" />
          <div className="text-sm text-white/85 leading-relaxed">
            <p>{FAIL_COPY[status.code] || FAIL_COPY.other}</p>
            <p className="text-white/60 mt-1">Your draft is saved on this device. Try again in a moment.</p>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <button type="submit" disabled={status.state === 'sending'}
          className="h-12 px-7 rounded-full bg-white text-[#0B0B0D] font-semibold text-[15px] inline-flex items-center justify-center gap-2 disabled:opacity-60 hover:bg-white/90 transition-colors">
          {status.state === 'sending' ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending…</> : status.state === 'failed' ? <><RotateCcw className="w-4 h-4" /> Try again</> : <>Send brief <ArrowRight className="w-4 h-4" /></>}
        </button>
        <p className="text-[13px] text-white/55">Goes straight to me. Reply within 24 hours.</p>
      </div>
    </form>
  );
}
