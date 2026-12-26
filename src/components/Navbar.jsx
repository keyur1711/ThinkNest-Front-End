import { useState, useEffect, useRef } from 'react';
import { MenuIcon, MoonIcon, SearchIcon, SunIcon, XIcon } from './Icons';

const NAV_LINKS = [
  { label: 'Latest', href: '/#/', type: 'home' },
  { label: 'Technology', href: '/#/category/Technology', type: 'category', category: 'Technology' },
  { label: 'Health', href: '/#/category/Health', type: 'category', category: 'Health' },
  { label: 'Lifestyle', href: '/#/category/Lifestyle', type: 'category', category: 'Lifestyle' },
  { label: 'Food', href: '/#/category/Food', type: 'category', category: 'Food' },
  { label: 'Education', href: '/#/category/Education', type: 'category', category: 'Education' },
  { label: 'About', href: '/#/about', type: 'route', route: 'about' },
];

export default function Navbar({ category, currentRoute = 'home', onSearch, search = '' }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [headerQuery, setHeaderQuery] = useState(search);
  const [dark, setDark] = useState(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  );
  const searchInputRef = useRef(null);
  const [activeHash, setActiveHash] = useState(
    typeof window !== 'undefined' ? (window.location.hash || window.location.pathname || '') : ''
  );

  useEffect(() => {
    setHeaderQuery(search);
  }, [search]);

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
    if (!mobileOpen && !searchOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, searchOpen]);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const toggleTheme = () => {
    const nextDark = !dark;
    setDark(nextDark);
    document.documentElement.classList.toggle('dark', nextDark);
    try {
      localStorage.setItem('thinknest_theme', nextDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  };

  const isLinkActive = (link) => {
    if (link.type === 'route') {
      return currentRoute === link.route || activeHash.includes(`/${link.route}`);
    }
    if (currentRoute && currentRoute !== 'home') return false;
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
      return activeHash.toLowerCase().includes(`/category/${encodeURIComponent(link.category).toLowerCase()}`);
    }
    if (link.type === 'home') {
      return !category && !activeHash.includes('/category/');
    }
    return false;
  };

  const handleNavClick = (e, link) => {
    e.preventDefault();
    setMobileOpen(false);
    setSearchOpen(false);
    if (link.route) {
      window.location.hash = `#/${link.route}`;
    } else if (link.category) {
      window.location.hash = `#/category/${encodeURIComponent(link.category)}`;
    } else {
      window.location.hash = '#/';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleHeaderSearchSubmit = (e) => {
    e.preventDefault();
    const q = headerQuery.trim();
    setSearchOpen(false);
    if (onSearch) {
      onSearch(q);
      if (currentRoute !== 'home') {
        window.location.hash = '#/';
      }
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 80);
    } else {
      window.location.hash = q ? `#/?search=${encodeURIComponent(q)}` : '#/';
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-hairline bg-canvas/95 backdrop-blur-sm">
        <div className="tn-container">
          <div className="flex items-center justify-between h-14 gap-4">
            {/* Left: Wordmark */}
            <a
              href="/#/"
              onClick={(e) => {
                e.preventDefault();
                setMobileOpen(false);
                if (onSearch) onSearch('');
                window.location.hash = '#/';
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 min-h-[44px] shrink-0"
            >
              <span className="font-serif font-bold text-[22px] tracking-[-0.03em] text-ink">
                ThinkNest
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-accent mt-2" aria-hidden="true" />
            </a>

            {/* Center: Category Links */}
            <nav className="hidden lg:flex items-center gap-1" aria-label="Primary">
              {NAV_LINKS.map((link) => {
                const active = isLinkActive(link);
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link)}
                    aria-current={active ? 'page' : undefined}
                    className={`relative px-2.5 xl:px-3 min-h-[44px] inline-flex items-center text-[13.5px] whitespace-nowrap transition-colors duration-150 ${
                      active
                        ? 'text-accent font-medium'
                        : 'text-ink-secondary hover:text-ink font-normal'
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
            </nav>

            {/* Right: Theme Toggle, Search Icon & Mobile Menu */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                className="w-11 h-11 rounded-[6px] flex items-center justify-center text-ink-secondary hover:text-ink hover:bg-surface transition-colors duration-150"
                aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
                title={dark ? 'Light mode' : 'Dark mode'}
              >
                {dark ? <SunIcon className="w-[18px] h-[18px]" /> : <MoonIcon className="w-[18px] h-[18px]" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setSearchOpen((prev) => !prev);
                }}
                aria-expanded={searchOpen}
                aria-label="Search articles"
                className={`w-11 h-11 rounded-[6px] flex items-center justify-center transition-colors duration-150 ${
                  searchOpen
                    ? 'text-accent bg-surface'
                    : 'text-ink-secondary hover:text-ink hover:bg-surface'
                }`}
              >
                {searchOpen ? <XIcon className="w-[18px] h-[18px]" /> : <SearchIcon className="w-[18px] h-[18px]" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setMobileOpen(!mobileOpen);
                }}
                className="lg:hidden w-11 h-11 rounded-[6px] flex items-center justify-center text-ink hover:bg-surface transition-colors duration-150"
                aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <XIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Inline Slim Search Bar */}
        {searchOpen && (
          <div className="border-t border-hairline bg-canvas">
            <div className="tn-container py-3">
              <form onSubmit={handleHeaderSearchSubmit} className="flex items-center gap-2 max-w-2xl mx-auto">
                <div className="relative flex-1">
                  <SearchIcon className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={headerQuery}
                    onChange={(e) => setHeaderQuery(e.target.value)}
                    placeholder="Search articles, topics, or tags…"
                    aria-label="Search ThinkNest articles"
                    className="tn-input pl-10 pr-10"
                  />
                  {headerQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setHeaderQuery('');
                        if (onSearch) onSearch('');
                        searchInputRef.current?.focus();
                      }}
                      aria-label="Clear search query"
                      className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 rounded-[4px] flex items-center justify-center text-ink-muted hover:text-ink"
                    >
                      <XIcon className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <button type="submit" className="tn-btn-primary px-4 shrink-0">
                  Search
                </button>
              </form>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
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
          className="fixed top-0 right-0 z-50 w-72 max-w-[85vw] h-full bg-canvas border-l border-hairline lg:hidden"
        >
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between px-4 h-14 border-b border-hairline">
              <span className="font-serif font-bold text-lg text-ink">ThinkNest</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="w-11 h-11 rounded-[6px] flex items-center justify-center text-ink-secondary hover:text-ink hover:bg-surface"
                aria-label="Close menu"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto py-2 px-3 divide-y divide-hairline" aria-label="Mobile">
              {NAV_LINKS.map((link) => {
                const active = isLinkActive(link);
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center justify-between min-h-[44px] px-2 text-base transition-colors duration-150 ${
                      active
                        ? 'text-accent font-medium'
                        : 'text-ink hover:text-accent'
                    }`}
                  >
                    <span>{link.label}</span>
                  </a>
                );
              })}
              <a
                href="/#/contact"
                onClick={(e) => handleNavClick(e, { route: 'contact' })}
                className="flex items-center justify-between min-h-[44px] px-2 text-base text-ink hover:text-accent"
              >
                <span>Contact</span>
              </a>
            </nav>

            <div className="p-4 border-t border-hairline">
              <button
                type="button"
                onClick={toggleTheme}
                className="w-full tn-btn-secondary justify-between px-4"
              >
                <span>{dark ? 'Light mode' : 'Dark mode'}</span>
                {dark ? <SunIcon className="w-4 h-4" /> : <MoonIcon className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
