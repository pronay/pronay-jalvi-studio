import React, { Suspense } from 'react';

// Only the current site ships. Earlier versions (v1–v3.3) stay in the repo
// history but are no longer bundled or reachable from the public site.
// v3.5 (/?v=35) and v4 (/?v=4) are previews: hidden links, not indexed.
const V34App = React.lazy(() => import('./v3_4/V34App'));
const V35App = React.lazy(() => import('./v3_5/V35App'));
const V4App = React.lazy(() => import('./v4/V4App'));

const previewVersion = () => {
  try {
    const v = new URLSearchParams(window.location.search).get('v');
    return v === '35' || v === '4' ? v : null;
  } catch {
    return null;
  }
};

export default function App() {
  const preview = previewVersion();
  if (preview && !document.querySelector('meta[name="robots"]')) {
    const m = document.createElement('meta');
    m.name = 'robots';
    m.content = 'noindex, nofollow';
    document.head.appendChild(m);
  }
  const Site = preview === '4' ? V4App : preview === '35' ? V35App : V34App;
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050506]" />}>
      <Site />
    </Suspense>
  );
}
