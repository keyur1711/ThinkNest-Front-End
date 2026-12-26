import { Helmet } from 'react-helmet-async';
import AdSlot from './AdSlot';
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
    <div className="min-h-screen bg-canvas text-ink">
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
      <section className="border-b border-hairline">
        <div className="tn-container py-10 md:py-14">
          <div className="max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-[0.06em] text-accent">
              About ThinkNest
            </span>
            <h1 className="tn-heading text-3xl sm:text-5xl leading-[1.08] tracking-[-0.025em] mt-2">
              A quiet space for thoughtful reading
            </h1>
            <p className="mt-4 text-base sm:text-lg text-ink-secondary leading-relaxed max-w-2xl">
              ThinkNest is an independent publication exploring technology, health, lifestyle, and food through clear, practical essays.
            </p>
          </div>
        </div>
      </section>

      {/* Editorial Story & Quote */}
      <section className="tn-container tn-section">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-7 space-y-5 text-ink-secondary leading-relaxed text-base">
            <span className="tn-label">Why we publish</span>
            <h2 className="tn-heading text-2xl sm:text-3xl leading-snug">
              Writing that respects your attention
            </h2>
            <p>
              In feeds built around rapid takes and constant alerts, finding measured writing on the subjects that shape daily life has grown harder.
            </p>
            <p>
              ThinkNest was started around a simple standard: give useful ideas room to breathe. Technology is covered for how it helps people work and think, health is approached with practical evidence, and lifestyle focuses on sustainable habits rather than hype.
            </p>
            <p className="pt-4 border-t border-hairline text-sm text-ink-muted">
              Every piece published here is edited for clarity, accuracy, and lasting usefulness.
            </p>
          </div>

          <div className="lg:col-span-5 border-l-2 border-accent pl-6 py-2">
            <p className="font-serif text-2xl text-ink leading-relaxed mb-4">
              &ldquo;Good writing does not shout for attention. It clarifies what matters and leaves the reader better equipped than before.&rdquo;
            </p>
            <div className="text-sm font-medium text-ink">ThinkNest Editorial Desk</div>
            <div className="text-xs text-ink-muted">Independent publication</div>
          </div>
        </div>
      </section>

      {/* Mid-page Ad */}
      <div className="tn-container my-12">
        <AdSlot id="about-mid" size="leaderboard" />
      </div>

      {/* Editorial Principles */}
      <section className="border-y border-hairline">
        <div className="tn-container tn-section">
          <div className="pb-3 mb-8 border-b border-hairline">
            <h2 className="tn-heading text-2xl sm:text-3xl">How we curate and edit</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {values.map((v) => (
              <div key={v.title} className="pb-6 border-b border-hairline md:border-b-0">
                <div className="w-9 h-9 rounded-[4px] bg-surface text-ink flex items-center justify-center mb-4">
                  {v.icon}
                </div>
                <div className="text-xs font-semibold uppercase tracking-[0.06em] text-accent mb-1">
                  {v.subtitle}
                </div>
                <h3 className="font-serif font-semibold text-xl text-ink mb-2">{v.title}</h3>
                <p className="text-sm text-ink-secondary leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Contact CTA */}
      <section className="tn-container tn-section">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h3 className="tn-heading text-2xl sm:text-3xl mb-2">
              Have a story pitch or question?
            </h3>
            <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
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

      {/* Pre-footer Ad */}
      <div className="tn-container my-12">
        <AdSlot id="about-pre-footer" size="leaderboard" />
      </div>
    </div>
  );
}
