import React, { useState, useEffect, Suspense } from 'react';

const V34App = React.lazy(() => import('./v3_4/V34App'));
const ClassicV1App = React.lazy(() => import('./ClassicV1App'));
const V2App = React.lazy(() => import('./v2/V2App'));
const V3App = React.lazy(() => import('./v3/V3App'));
const V31App = React.lazy(() => import('./v3_1/V31App'));
const V32App = React.lazy(() => import('./v3_2/V32App'));
const V33App = React.lazy(() => import('./v3_3/V33App'));

const ARCHIVE_SESSION_KEY = 'pj_archive_unlocked';
const ARCHIVE_CODE = String(import.meta.env.VITE_ARCHIVE_CODE || 'STUDIO27').trim();

const resolveRouteMode = () => {
  if (typeof window === 'undefined') return 'v3.4';
  const p = window.location.pathname;
  const h = window.location.hash;
  if (p === '/old' || p.startsWith('/old/') || h === '#old') return 'old';
  if (p.startsWith('/v3.3') || p.startsWith('/v3-3') || h === '#v3.3') return 'v3.3';
  if (p.startsWith('/v3.2') || p.startsWith('/v3-2') || h === '#v3.2') return 'v3.2';
  if (p.startsWith('/v3.1') || p.startsWith('/v3-1') || h === '#v3.1') return 'v3.1';
  if (p.startsWith('/v3.4') || p.startsWith('/v3-4') || h === '#v3.4') return 'v3.4';
  if (p.startsWith('/v3') || h === '#v3') return 'v3';
  if (p.startsWith('/v2') || h === '#v2') return 'v2';
  return 'v3.4';
};

function readSessionUnlocked() {
  try {
    return window.sessionStorage.getItem(ARCHIVE_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function ArchivePasscodeGate({ routeLabel, onUnlock }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (code.trim() === ARCHIVE_CODE) {
      setError('');
      try {
        window.sessionStorage.setItem(ARCHIVE_SESSION_KEY, '1');
      } catch {
        // Ignore session storage errors
      }
      onUnlock();
    } else {
      setError('Invalid access code. Please try again.');
    }
  };

  return (
    <main className="min-h-screen bg-[#050506] text-white flex items-center justify-center px-5 py-12 font-inter antialiased">
      <div className="w-full max-w-md rounded-3xl bg-[#111114] border border-white/15 p-7 sm:p-9 shadow-[0_28px_72px_rgba(0,0,0,0.65)] space-y-6">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-300">
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 stroke-current fill-none" strokeWidth="2">
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
            <span>Archive Access</span>
          </span>
          <span className="font-mono text-[11px] text-white/45">/{routeLabel}</span>
        </div>

        <div className="space-y-1.5">
          <h1 className="font-inter text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Archive Access Code
          </h1>
          <p className="text-xs sm:text-sm text-white/60 leading-relaxed">
            Earlier studio builds are gated cleanly from public indexing. Enter your passcode to load this archive version.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-2xl bg-[#09090B] border border-white/15 focus-within:border-emerald-400/70 transition-colors">
            <input
              type="password"
              name="archive_code"
              autoFocus
              autoComplete="off"
              placeholder="Enter archive passcode"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (error) setError('');
              }}
              className="w-full px-4 py-3.5 bg-transparent font-mono text-sm text-white placeholder:text-white/35 focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="font-mono text-xs text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3.5 px-5 rounded-full bg-white hover:bg-emerald-300 text-[#111111] font-inter text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            Unlock Archive →
          </button>
        </form>

        <div className="pt-4 border-t border-white/10 flex items-center justify-between font-mono text-[11px] text-white/55">
          <a href="/" className="hover:text-white transition-colors">
            ← Return to Studio (/)
          </a>
          <span>Protected Build</span>
        </div>
      </div>
    </main>
  );
}

const ARCHIVE_ROUTES = new Set(['old', 'v2', 'v3', 'v3.1', 'v3.2', 'v3.3']);

export default function App() {
  const [routeMode, setRouteMode] = useState(resolveRouteMode);
  const [archiveUnlocked, setArchiveUnlocked] = useState(readSessionUnlocked);

  useEffect(() => {
    const syncRoute = () => setRouteMode(resolveRouteMode());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  // Normalize /v3.4 or /v3-4 alias cleanly to / in browser address bar if hit directly via dev/hash
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const p = window.location.pathname;
    if (p.startsWith('/v3.4') || p.startsWith('/v3-4') || window.location.hash === '#v3.4') {
      window.history.replaceState(window.history.state || {}, '', '/');
    }
  }, [routeMode]);

  if (ARCHIVE_ROUTES.has(routeMode) && !archiveUnlocked) {
    return (
      <ArchivePasscodeGate
        routeLabel={routeMode}
        onUnlock={() => setArchiveUnlocked(true)}
      />
    );
  }

  if (routeMode === 'v3.3') {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#050506] text-white flex flex-col items-center justify-center font-mono text-xs tracking-widest uppercase">
            <span>Loading Studio...</span>
          </div>
        }
      >
        <V33App />
      </Suspense>
    );
  }

  if (routeMode === 'v3.2') {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#050506] text-white flex flex-col items-center justify-center font-mono text-xs tracking-widest uppercase">
            <span>Loading Experience V3.2...</span>
          </div>
        }
      >
        <V32App />
      </Suspense>
    );
  }

  if (routeMode === 'v3.1') {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#050506] text-white flex flex-col items-center justify-center font-mono text-xs tracking-widest uppercase">
            <span>Loading Experience V3.1...</span>
          </div>
        }
      >
        <V31App />
      </Suspense>
    );
  }

  if (routeMode === 'v3') {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#050506] text-white flex flex-col items-center justify-center font-mono text-xs tracking-widest uppercase">
            <span>Loading Experience V3...</span>
          </div>
        }
      >
        <V3App />
      </Suspense>
    );
  }

  if (routeMode === 'v2') {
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

  if (routeMode === 'old') {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-obsidian-950 text-alabaster flex flex-col items-center justify-center font-mono text-xs tracking-widest uppercase">
            <span>Loading Classic Studio...</span>
          </div>
        }
      >
        <ClassicV1App />
      </Suspense>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#050506] text-white flex flex-col items-center justify-center font-mono text-xs tracking-widest uppercase">
          <span>Loading Studio...</span>
        </div>
      }
    >
      <V34App />
    </Suspense>
  );
}
