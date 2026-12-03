import React, { Suspense } from 'react';

// Only the current site ships. Earlier versions (v1–v3.3) stay in the repo
// history but are no longer bundled or reachable from the public site.
const V34App = React.lazy(() => import('./v3_4/V34App'));

export default function App() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050506]" />}>
      <V34App />
    </Suspense>
  );
}
