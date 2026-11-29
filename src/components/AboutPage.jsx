import { Helmet } from 'react-helmet-async';
import { ArrowRightIcon, FeatherIcon, LayersIcon, ShieldCheckIcon } from './Icons';

export default function AboutPage() {
  const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://think-nest-front-end.vercel.app';
  const pageUrl = `${siteUrl}/#/about`;

  const values = [
    {
      title: 'Editorial integrity',
      subtitle: 'Research over noise',
      desc: 'Every article is written to offer clear, grounded context without sensational headlines or filler.',
      icon: <ShieldCheckIcon className="w-[18px] h-[18px]" />,
    },
    {
      title: 'Clarity and depth',
      subtitle: 'Practical knowledge',
      desc: 'We break down topics in technology, health science, and modern work into ideas readers can use.',
      icon: <LayersIcon className="w-[18px] h-[18px]" />,
    },
    {
      title: 'Intentional living',
      subtitle: 'Human-first perspective',
      desc: 'From software tools to nutrition and habits, our focus stays on thoughtful choices that improve daily life.',
      icon: <FeatherIcon className="w-[18px] h-[18px]" />,
    },
  ];

  return (
    <div className="min-h-screen bg-paper-bg">
      <Helmet>
        <title>About ThinkNest - Editorial Mission &amp; Insights for the Modern Mind</title>
        <meta
          name="description"
          content="Learn about ThinkNest, our editorial mission, and how we craft thoughtful stories on technology, health, and productivity."
        />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content="About ThinkNest - Editorial Mission &amp; Insights" />
        <meta property="og:description" content="Discover ThinkNest's mission to help curious minds think deeper, work smarter, and live better." />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="ThinkNest" />
      </Helmet>

      {/* Masthead */}
      <section className="border-b border-paper-ink/8 bg-paper-bg">
        <div className="tn-container py-12 md:py-16">
          <div className="max-w-3xl">
            <div className="tn-label mb-4">
              <span className="tn-rule" />
              <span>About ThinkNest</span>
            </div>
            <h1 className="tn-heading text-4xl sm:text-5xl leading-[1.08] tracking-[-0.025em]">
              A quiet space for thoughtful reading
            </h1>
            <p className="mt-4 text-base sm:text-lg text-paper-secondary leading-relaxed max-w-2xl">
              ThinkNest is an independent publication exploring technology, health, lifestyle, and food through clear, practical essays.
            </p>
          </div>
        </div>
      </section>

      {/* Editorial Story & Manifesto */}
      <section className="tn-container tn-section">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-7 space-y-5 text-paper-secondary leading-relaxed text-[15px] sm:text-base">
            <div className="tn-label">
              <span className="tn-rule" />
              <span>Why we publish</span>
            </div>
            <h2 className="tn-heading text-2xl sm:text-3xl leading-snug">
              Writing that respects your attention
            </h2>
            <p>
              In feeds built around rapid takes and constant alerts, finding measured writing on the subjects that shape daily life has grown harder.
            </p>
            <p>
              ThinkNest was started around a simple standard: give useful ideas room to breathe. Technology is covered for how it helps people work and think, health is approached with practical evidence, and lifestyle focuses on sustainable habits rather than hype.
            </p>
            <p className="pt-4 border-t border-paper-ink/8 text-sm text-paper-muted">
              Every piece published here is edited for clarity, accuracy, and lasting usefulness.
            </p>
          </div>

          <div className="lg:col-span-5 rounded-[16px] bg-paper-ink text-paper-bg p-7 sm:p-9">
            <div className="font-serif text-3xl text-primary-300 leading-none mb-4">&ldquo;</div>
            <p className="font-serif text-xl text-paper-bg leading-relaxed mb-6">
              Good writing does not shout for attention. It clarifies what matters and leaves the reader better equipped than before.
            </p>
            <div className="pt-5 border-t border-white/10 flex items-center gap-3">
              <span className="w-9 h-9 rounded-[8px] bg-primary-600 flex items-center justify-center font-serif font-medium text-white text-base">
                T
              </span>
              <div>
                <div className="text-sm font-medium text-paper-bg">ThinkNest Editorial Desk</div>
                <div className="text-xs text-paper-bg/60">Independent publication</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Principles */}
      <section className="border-y border-paper-ink/8 bg-paper-card">
        <div className="tn-container tn-section">
          <div className="mb-10">
            <div className="tn-label mb-2">
              <span className="tn-rule" />
              <span>Our principles</span>
            </div>
            <h2 className="tn-heading text-2xl sm:text-3xl">How we curate and edit</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {values.map((v) => (
              <div
                key={v.title}
                className="p-6 rounded-[12px] bg-white border border-paper-ink/10 flex flex-col justify-between"
              >
                <div>
                  <div className="w-9 h-9 rounded-[8px] bg-paper-raised text-paper-secondary flex items-center justify-center mb-4">
                    {v.icon}
                  </div>
                  <div className="text-xs font-medium text-primary-700 mb-1">{v.subtitle}</div>
                  <h3 className="font-serif font-medium text-xl text-paper-ink mb-2">{v.title}</h3>
                  <p className="text-sm text-paper-secondary leading-relaxed">{v.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Contact CTA */}
      <section className="tn-container tn-section">
        <div className="rounded-[16px] bg-white border border-paper-ink/10 p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h3 className="tn-heading text-2xl sm:text-3xl mb-2">
              Have a story pitch or question?
            </h3>
            <p className="text-sm sm:text-base text-paper-secondary leading-relaxed">
              We welcome messages from readers, researchers, and writers. Reach out directly or browse our recent essays.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="/#/contact"
              onClick={(e) => {
                e.preventDefault();
                window.location.hash = '#/contact';
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="tn-btn-primary"
            >
              <span>Contact us</span>
              <ArrowRightIcon className="w-4 h-4" />
            </a>
            <a
              href="/#/"
              onClick={(e) => {
                e.preventDefault();
                window.location.hash = '#/';
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="tn-btn-secondary"
            >
              Browse articles
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
