import { useState, useEffect } from 'react';
import { MenuIcon, SearchIcon, XIcon } from './Icons';

const NAV_LINKS = [
  { label: 'Latest', href: '/#/', type: 'home' },
  { label: 'Technology', href: '/#/category/Technology', type: 'category', category: 'Technology' },
  { label: 'Health', href: '/#/category/Health', type: 'category', category: 'Health' },
  { label: 'Lifestyle', href: '/#/category/Lifestyle', type: 'category', category: 'Lifestyle' },
  { label: 'Food', href: '/#/category/Food', type: 'category', category: 'Food' },
  { label: 'About', href: '/#/about', type: 'route', route: 'about' },
  { label: 'Contact', href: '/#/contact', type: 'route', route: 'contact' },
];

export default function Navbar({ category, currentRoute = 'home' }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState(
    typeof window !== 'undefined' ? (window.location.hash || window.location.pathname || '') : ''
  );

  useEffect(() => {
    const handleHashChange = () => {
      setActiveHash(window.location.hash || window.location.pathname || '');
    };
    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('popstate', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('popstate', handleHashChange);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const isLinkActive = (link) => {
    if (link.type === 'route') {
      if (currentRoute === link.route) return true;
      if (activeHash.includes(`/${link.route}`)) return true;
      return false;
    }

    if (currentRoute && currentRoute !== 'home') {
      return false;
    }
    if (
      activeHash.includes('/about') ||
      activeHash.includes('/contact') ||
      activeHash.includes('/privacy-policy') ||
      activeHash.includes('/terms') ||
      activeHash.includes('/blog/')
    ) {
      return false;
    }

    if (link.type === 'category') {
      if (category && category.toLowerCase() === link.category.toLowerCase()) return true;
      if (activeHash.toLowerCase().includes(`/category/${encodeURIComponent(link.category).toLowerCase()}`)) return true;
      return false;
    }

    if (link.type === 'home') {
      const hasCategory = Boolean(category) || activeHash.includes('/category/');
      return !hasCategory;
    }

    return false;
  };

  const navigateHome = (callback) => {
    window.location.hash = '#/';
    if (callback) setTimeout(callback, 120);
  };

  const handleNavClick = (e, link) => {
    e.preventDefault();
    setMobileOpen(false);
    if (link.route) {
      window.location.hash = `#/${link.route}`;
    } else if (link.category) {
      window.location.hash = `#/category/${encodeURIComponent(link.category)}`;
    } else {
      window.location.hash = '#/';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    setMobileOpen(false);
    navigateHome(() => {
      const el = document.querySelector('[data-newsletter]');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    });
  };

  const focusSearch = () => {
    setMobileOpen(false);
    navigateHome(() => {
      const input = document.querySelector('input[type="search"]');
      if (input) {
        input.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => input.focus(), 300);
      }
    });
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`sticky top-0 z-50 border-b transition-[background-color,border-color] duration-150 ease-editorial ${
          scrolled
            ? 'bg-paper-bg/95 backdrop-blur-md border-paper-ink/12'
            : 'bg-paper-bg border-paper-ink/10'
        }`}
      >
        <div className="tn-container">
          <div className="flex items-center justify-between h-16">
            {/* Editorial Wordmark */}
            <a
              href="/#/"
              onClick={(e) => {
                e.preventDefault();
                window.location.hash = '#/';
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-baseline gap-2 group"
            >
              <span className="text-[22px] font-serif font-medium tracking-[-0.02em] text-paper-ink">
                ThinkNest
              </span>
              <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-primary-600" aria-hidden="true" />
            </a>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1" aria-label="Primary">
              {NAV_LINKS.map((link) => {
                const active = isLinkActive(link);
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link)}
                    aria-current={active ? 'page' : undefined}
                    className={`relative px-3 py-2 text-[14px] transition-colors duration-150 ease-editorial ${
                      active
                        ? 'text-paper-ink font-medium'
                        : 'text-paper-secondary hover:text-paper-ink font-normal'
                    }`}
                  >
                    {link.label}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-3 bottom-0 h-[2px] bg-primary-600"
                      />
                    )}
                  </a>
                );
              })}
            </nav>

            {/* Right Actions */}
            <div className="hidden lg:flex items-center gap-2">
              <button
                type="button"
                onClick={focusSearch}
                className="w-9 h-9 rounded-[8px] flex items-center justify-center text-paper-secondary hover:text-paper-ink hover:bg-paper-raised/70 transition-colors duration-150 ease-editorial"
                aria-label="Search articles"
                title="Search articles"
              >
                <SearchIcon className="w-[18px] h-[18px]" />
              </button>
              <button
                type="button"
                onClick={handleSubscribe}
                className="tn-btn-primary h-9 px-4 text-[13px]"
              >
                Subscribe
              </button>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden w-9 h-9 rounded-[8px] flex items-center justify-center text-paper-ink hover:bg-paper-raised/70 transition-colors duration-150"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <XIcon className="w-[18px] h-[18px]" /> : <MenuIcon className="w-[18px] h-[18px]" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-paper-ink/25 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          data-mobile-menu
          className="fixed top-0 right-0 z-50 w-72 max-w-[82vw] h-full bg-paper-card border-l border-paper-ink/10 shadow-elevated lg:hidden"
        >
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between px-5 h-16 border-b border-paper-ink/8">
              <span className="text-lg font-serif font-medium text-paper-ink">ThinkNest</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="w-8 h-8 rounded-[8px] flex items-center justify-center text-paper-secondary hover:text-paper-ink hover:bg-paper-raised/70"
                aria-label="Close menu"
              >
                <XIcon className="w-[18px] h-[18px]" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-1" aria-label="Mobile">
              {NAV_LINKS.map((link) => {
                const active = isLinkActive(link);
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center gap-3 h-10 px-3 rounded-[8px] text-sm transition-colors duration-150 ${
                      active
                        ? 'text-paper-ink bg-paper-raised font-medium'
                        : 'text-paper-secondary hover:text-paper-ink hover:bg-paper-raised/50'
                    }`}
                  >
                    <span
                      className={`w-[2px] h-4 rounded-full ${
                        active ? 'bg-primary-600' : 'bg-transparent'
                      }`}
                    />
                    <span>{link.label}</span>
                  </a>
                );
              })}
            </nav>

            <div className="p-4 border-t border-paper-ink/8 space-y-2">
              <button
                type="button"
                onClick={focusSearch}
                className="w-full tn-btn-secondary h-10 text-sm"
              >
                <SearchIcon className="w-4 h-4" />
                Search
              </button>
              <button
                type="button"
                onClick={handleSubscribe}
                className="w-full tn-btn-primary h-10 text-sm"
              >
                Subscribe
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
