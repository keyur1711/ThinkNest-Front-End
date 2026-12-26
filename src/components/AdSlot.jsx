import { useEffect, useRef, useState } from 'react';

/**
 * Single configuration point for Google AdSense.
 * Set `enabled: true`, add your `client` ID (`ca-pub-...`),
 * and map each `id` to its AdSense `data-ad-slot` ID when ready.
 */
export const ADSENSE_CONFIG = {
  enabled: false,
  client: '',
  slots: {
    'home-sidebar-rect': '',
    'home-feed-6': '',
    'home-feed-12': '',
    'home-pre-footer': '',
    'archive-feed-4': '',
    'archive-feed-8': '',
    'archive-pre-footer': '',
    'article-rail-left': '',
    'article-rail-right': '',
    'article-pre-footer': '',
    'article-slot-1': '',
    'article-slot-2': '',
    'article-slot-3': '',
    'article-slot-4': '',
    'about-mid': '',
    'about-pre-footer': '',
    'contact-mid': '',
    'contact-pre-footer': '',
    'privacy-mid': '',
    'privacy-pre-footer': '',
    'terms-mid': '',
    'terms-pre-footer': '',
  },
};

const SIZE_STYLES = {
  rect: {
    container: 'w-full max-w-[300px] min-h-[250px]',
    dimensions: '300 × 250',
  },
  leaderboard: {
    container: 'w-full max-w-[320px] min-h-[100px] md:max-w-[728px] md:min-h-[90px]',
    dimensions: '728 × 90 / 320 × 100',
  },
  skyscraper: {
    container: 'w-[160px] min-h-[600px]',
    dimensions: '160 × 600',
  },
};

/**
 * Returns 2 for short content, 3 for medium, and 4 for long content.
 * Enforces min 2 and max 4 ads per page.
 */
export function getAdCount(contentLength = 0) {
  const len = Number(contentLength) || 0;
  if (len >= 4000) return 4;
  if (len >= 1500) return 3;
  return 2;
}

function loadAdSenseScript(client) {
  if (typeof document === 'undefined' || !client) {
    return Promise.reject(new Error('Missing AdSense client'));
  }
  const existing = document.querySelector('script[data-thinknest-adsense]');
  if (existing) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
    script.crossOrigin = 'anonymous';
    script.setAttribute('data-thinknest-adsense', 'true');
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('AdSense script failed to load'));
    document.head.appendChild(script);
  });
}

export default function AdSlot({
  id = 'ad-slot',
  size = 'leaderboard',
  label = 'Advertisement',
  className = '',
}) {
  const wrapperRef = useRef(null);
  const insRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [failed, setFailed] = useState(false);

  const sizeConfig = SIZE_STYLES[size] || SIZE_STYLES.leaderboard;
  const slotId = ADSENSE_CONFIG.slots[id] || '';
  const liveAdEnabled = Boolean(ADSENSE_CONFIG.enabled && ADSENSE_CONFIG.client && slotId);

  // Lazy-load: activate when scrolled within 200px of viewport
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Initialize AdSense when enabled and near viewport; collapse gracefully on error/unfilled
  useEffect(() => {
    if (!inView || !liveAdEnabled) return undefined;

    let cancelled = false;
    let mutationObserver;

    loadAdSenseScript(ADSENSE_CONFIG.client)
      .then(() => {
        if (cancelled || !insRef.current) return;
        try {
          (window.adsbygoogle = window.adsbygoogle || []).push({});
        } catch {
          if (!cancelled) setFailed(true);
          return;
        }

        mutationObserver = new MutationObserver(() => {
          const status = insRef.current?.getAttribute('data-ad-status');
          if (status === 'unfilled') {
            setFailed(true);
          }
        });
        mutationObserver.observe(insRef.current, {
          attributes: true,
          attributeFilter: ['data-ad-status'],
        });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      mutationObserver?.disconnect();
    };
  }, [inView, liveAdEnabled]);

  // Collapse slot height gracefully if ad fails to load or is unfilled
  if (failed) return null;

  return (
    <aside
      ref={wrapperRef}
      id={id}
      aria-label={label}
      className={`flex flex-col items-center ${className}`}
    >
      <span className="text-[11px] uppercase tracking-[0.06em] text-ink-muted mb-1.5 select-none">
        {label}
      </span>

      <div
        className={`${sizeConfig.container} mx-auto rounded-[6px] border border-hairline bg-surface flex items-center justify-center overflow-hidden`}
      >
        {liveAdEnabled && inView ? (
          <ins
            ref={insRef}
            className="adsbygoogle block w-full h-full"
            style={{ display: 'block' }}
            data-ad-client={ADSENSE_CONFIG.client}
            data-ad-slot={slotId}
            data-ad-format={
              size === 'leaderboard'
                ? 'horizontal'
                : size === 'skyscraper'
                ? 'vertical'
                : 'rectangle'
            }
            data-full-width-responsive={size === 'leaderboard' ? 'true' : undefined}
          />
        ) : (
          <div className="px-4 py-3 text-center select-none">
            <span className="block text-xs font-medium text-ink-secondary">
              Ad placeholder
            </span>
            <span className="block font-mono text-[11px] text-ink-muted tabular-nums mt-0.5">
              {sizeConfig.dimensions}
            </span>
          </div>
        )}
      </div>
    </aside>
  );
}
