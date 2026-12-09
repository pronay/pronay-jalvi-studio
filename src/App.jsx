import React, { Suspense } from 'react';

// Only the current site ships. Earlier versions (v1–v3.3) stay in the repo
// history but are no longer bundled or reachable from the public site.
// v3.5 is in progress and only opens from the hidden preview link (/?v=35).
const V34App = React.lazy(() => import('./v3_4/V34App'));
const V35App = React.lazy(() => import('./v3_5/V35App'));

const isV35Preview = () => {
  try {
    return new URLSearchParams(window.location.search).get('v') === '35';
  } catch {
    return false;
  }
};

export default function App() {
  const preview = isV35Preview();
  if (preview && !document.querySelector('meta[name="robots"]')) {
    const m = document.createElement('meta');
    m.name = 'robots';
    m.content = 'noindex, nofollow';
    document.head.appendChild(m);
  }
  const Site = preview ? V35App : V34App;
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050506]" />}>
      <Site />
    </Suspense>
  );
}
