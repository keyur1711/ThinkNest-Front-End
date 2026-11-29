import { ArrowRightIcon } from './Icons';

export default function Footer() {
  const quickLinks = [
    { label: 'Home', href: '/#/' },
    { label: 'Technology', href: '/#/category/Technology', category: 'Technology' },
    { label: 'Health', href: '/#/category/Health', category: 'Health' },
    { label: 'Lifestyle', href: '/#/category/Lifestyle', category: 'Lifestyle' },
    { label: 'Food', href: '/#/category/Food', category: 'Food' },
  ];

  const companyLinks = [
    { label: 'About us', href: '/#/about', route: 'about' },
    { label: 'Contact', href: '/#/contact', route: 'contact' },
    { label: 'Privacy policy', href: '/#/privacy-policy', route: 'privacyPolicy' },
  ];

  const handleLinkClick = (link) => (e) => {
    e.preventDefault();
    if (link.route) {
      window.location.hash = `#/${link.route === 'privacyPolicy' ? 'privacy-policy' : link.route}`;
    } else if (link.category !== undefined) {
      window.location.hash = link.category ? `#/category/${encodeURIComponent(link.category)}` : '#/';
    } else {
      window.location.hash = '#/';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-paper-ink/10 bg-paper-card text-paper-secondary">
      <div className="tn-container py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand */}
          <div className="md:col-span-5">
            <a
              href="/#/"
              onClick={handleLinkClick({})}
              className="inline-flex items-center gap-2.5"
            >
              <span className="w-7 h-7 rounded-[6px] bg-primary-600 flex items-center justify-center text-white font-serif font-medium text-base leading-none">
                T
              </span>
              <span className="text-[17px] font-serif font-medium text-paper-ink">ThinkNest</span>
            </a>
            <p className="mt-4 text-sm text-paper-secondary max-w-sm leading-relaxed">
              Independent writing on technology, health, lifestyle, and food for curious readers.
            </p>
          </div>

          {/* Sections */}
          <div className="md:col-span-2">
            <h3 className="text-sm font-medium text-paper-ink mb-4">Sections</h3>
            <ul className="space-y-2.5">
              {quickLinks.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    onClick={handleLinkClick(l)}
                    className="text-sm text-paper-secondary hover:text-paper-ink transition-colors duration-150"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Publication */}
          <div className="md:col-span-2">
            <h3 className="text-sm font-medium text-paper-ink mb-4">Publication</h3>
            <ul className="space-y-2.5">
              {companyLinks.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    onClick={handleLinkClick(l)}
                    className="text-sm text-paper-secondary hover:text-paper-ink transition-colors duration-150"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Stay Updated */}
          <div className="md:col-span-3">
            <h3 className="text-sm font-medium text-paper-ink mb-4">Stay updated</h3>
            <p className="text-sm text-paper-secondary leading-relaxed">
              Get new articles delivered straight to your inbox.
            </p>
            <button
              type="button"
              onClick={() => {
                const el = document.querySelector('[data-newsletter]');
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth' });
                } else {
                  window.location.hash = '#/';
                  setTimeout(() => {
                    document.querySelector('[data-newsletter]')?.scrollIntoView({ behavior: 'smooth' });
                  }, 150);
                }
              }}
              className="mt-4 tn-btn-secondary h-9 px-3.5 text-[13px]"
            >
              <span>Subscribe</span>
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-paper-ink/8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-paper-muted">
          <p>&copy; 2026 ThinkNest</p>
          <a
            href="/#/privacy-policy"
            onClick={handleLinkClick({ route: 'privacyPolicy' })}
            className="hover:text-paper-ink transition-colors duration-150"
          >
            Privacy policy
          </a>
        </div>
      </div>
    </footer>
  );
}
