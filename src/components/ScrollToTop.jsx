import { useState, useEffect } from 'react';
import { ArrowUpIcon } from './Icons';

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed bottom-5 right-5 z-40 w-11 h-11 rounded-[6px] bg-ink text-canvas border border-hairline flex items-center justify-center hover:opacity-85 transition-opacity duration-150"
      aria-label="Scroll to top"
    >
      <ArrowUpIcon className="w-4 h-4" />
    </button>
  );
}
