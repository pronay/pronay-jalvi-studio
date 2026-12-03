import { useEffect, useState } from 'react';

// Phones and tablets get the full-screen treatment; desktop (1024px and up) keeps its layout.
const read = () => ({
  compact: window.matchMedia('(max-width: 1023px)').matches,
  landscapePhone: window.matchMedia('(orientation: landscape) and (max-height: 540px)').matches
});

export function useViewportV34() {
  const [vp, setVp] = useState(() =>
    typeof window === 'undefined' ? { compact: false, landscapePhone: false } : read()
  );
  useEffect(() => {
    const update = () =>
      setVp((prev) => {
        const next = read();
        return prev.compact === next.compact && prev.landscapePhone === next.landscapePhone ? prev : next;
      });
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);
  return vp;
}
