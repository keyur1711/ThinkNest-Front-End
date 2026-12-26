export default function Footer() {
  const quickLinks = [
    { label: 'Latest', href: '/#/' },
    { label: 'Technology', href: '/#/category/Technology', category: 'Technology' },
    { label: 'Health', href: '/#/category/Health', category: 'Health' },
    { label: 'Lifestyle', href: '/#/category/Lifestyle', category: 'Lifestyle' },
    { label: 'Food', href: '/#/category/Food', category: 'Food' },
    { label: 'Education', href: '/#/category/Education', category: 'Education' },
  ];

  const companyLinks = [
    { label: 'About', href: '/#/about', route: 'about' },
    { label: 'Contact', href: '/#/contact', route: 'contact' },
    { label: 'Privacy policy', href: '/#/privacy-policy', route: 'privacyPolicy' },
    { label: 'Terms', href: '/#/terms', route: 'terms' },
  ];

  const handleLinkClick = (link) => (e) => {
    e.preventDefault();
    if (link.route) {
      const slug = link.route === 'privacyPolicy' ? 'privacy-policy' : link.route;
      window.location.hash = `#/${slug}`;
    } else if (link.category !== undefined) {
      window.location.hash = link.category ? `#/category/${encodeURIComponent(link.category)}` : '#/';
    } else {
      window.location.hash = '#/';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-hairline bg-canvas text-ink-secondary">
      <div className="tn-container py-10 md:py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-hairline">
          <div>
            <a
              href="/#/"
              onClick={handleLinkClick({})}
              className="inline-flex items-center gap-1.5"
            >
              <span className="font-serif font-bold text-xl tracking-[-0.03em] text-ink">
                ThinkNest
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5" aria-hidden="true" />
            </a>
            <p className="mt-1.5 text-sm text-ink-muted max-w-sm">
              Independent journalism and essays on technology, health, and modern life.
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm" aria-label="Footer sections">
            {quickLinks.map((l) => (
              <a
                key={l.label}
                href={l.href}
                onClick={handleLinkClick(l)}
                className="min-h-[44px] inline-flex items-center text-ink-secondary hover:text-accent transition-colors duration-150"
              >
                {l.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-ink-muted">
          <p>&copy; {new Date().getFullYear()} ThinkNest. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            {companyLinks.map((l) => (
              <a
                key={l.label}
                href={l.href}
                onClick={handleLinkClick(l)}
                className="min-h-[44px] inline-flex items-center hover:text-accent transition-colors duration-150"
              >
                {l.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
