// Brief intake: validate, filter spam, then append one row to the private Google Sheet.
// The Sheet's web-app link and the shared secret live only in Vercel environment
// variables (BRIEF_SHEET_URL, BRIEF_SHEET_SECRET) and never reach the browser.
// The visitor only gets a reference number after the Sheet confirms the row.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LIMITS = { name: 80, email: 120, brand: 160, budget: 80, message: 3000, calc: 6000, page: 60 };
const RATE = { windowMs: 10 * 60 * 1000, max: 6 };
const hits = new Map(); // best effort per warm instance

const clean = (v, max) =>
  String(v ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim()
    .slice(0, max);

// A cell that starts with = + - @ would be run as a spreadsheet formula.
const cell = (v) => (/^[=+\-@\t\r]/.test(v) ? `'${v}` : v);

const today = () => {
  const d = new Date(Date.now() + 5.5 * 3600 * 1000); // IST date for the reference
  return d.toISOString().slice(2, 10).replace(/-/g, '');
};

function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < RATE.windowMs);
  list.push(now);
  hits.set(ip, list);
  return list.length > RATE.max;
}

async function forward(url, payload, attempt = 1) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 9000);
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: ctrl.signal
    });
    const text = await r.text();
    let data = null;
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
    if (r.ok && data && data.ok === true) return { ok: true };
    throw new Error(data?.error || `sheet responded ${r.status}`);
  } catch (err) {
    // The Sheet de-duplicates by reference, so a retry can never create a second row.
    if (attempt < 2) return forward(url, payload, attempt + 1);
    return { ok: false, error: String(err?.message || err) };
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Use POST.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = null;
    }
  }
  if (!body || typeof body !== 'object') return res.status(400).json({ ok: false, error: 'Empty brief.' });

  const clientId = clean(body.clientId, 24).replace(/[^a-zA-Z0-9]/g, '');
  const ref = `PJ-${today()}-${(clientId || Math.random().toString(36).slice(2)).slice(-5).toUpperCase()}`;

  // Spam traps: a hidden field people never see, and a form filled faster than a person can.
  const honeypot = clean(body.website, 200);
  const elapsed = Number(body.elapsedMs) || 0;
  if (honeypot || elapsed < 2500) return res.status(200).json({ ok: true, ref });

  const brief = {
    name: clean(body.name, LIMITS.name),
    email: clean(body.email, LIMITS.email),
    brand: clean(body.brand, LIMITS.brand),
    needs: (Array.isArray(body.needs) ? body.needs : [])
      .slice(0, 6)
      .map((n) => clean(n, 60))
      .filter(Boolean)
      .join(', '),
    budget: clean(body.budget, LIMITS.budget),
    message: clean(body.message, LIMITS.message),
    calc: clean(body.calc, LIMITS.calc),
    page: clean(body.page, LIMITS.page)
  };

  const errors = {};
  if (!brief.name) errors.name = 'Please add your name.';
  if (!EMAIL_RE.test(brief.email)) errors.email = 'Please add an email I can reply to.';
  if (!brief.needs && !brief.message) errors.message = 'Tell me what you need, even in one line.';
  if (Object.keys(errors).length) return res.status(422).json({ ok: false, errors });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ ok: false, error: 'Too many briefs from this connection. Please try again in a few minutes.' });

  const url = process.env.BRIEF_SHEET_URL;
  const secret = process.env.BRIEF_SHEET_SECRET;
  if (!url || !secret) return res.status(503).json({ ok: false, code: 'not_configured', error: 'The brief inbox is not connected yet.' });

  const row = Object.fromEntries(Object.entries(brief).map(([k, v]) => [k, cell(v)]));
  const result = await forward(url, { secret, ref, ...row });
  if (!result.ok) {
    console.error('brief: sheet write failed', ref, result.error);
    return res.status(502).json({ ok: false, code: 'sheet_failed', error: 'Your brief could not be saved just now.' });
  }
  return res.status(200).json({ ok: true, ref });
}
