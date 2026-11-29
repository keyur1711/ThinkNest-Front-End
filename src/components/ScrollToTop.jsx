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
      className="fixed bottom-6 right-6 z-40 w-10 h-10 rounded-[8px] bg-paper-ink text-paper-bg shadow-elevated flex items-center justify-center hover:bg-neutral-800 active:scale-[0.98] transition-[background-color,transform] duration-150 ease-editorial"
      aria-label="Scroll to top"
    >
      <ArrowUpIcon className="w-4 h-4" />
    </button>
  );
}
