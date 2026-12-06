import { Helmet } from 'react-helmet-async';

export default function TermsPage() {
  const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://think-nest-front-end.vercel.app';
  const pageUrl = `${siteUrl}/#/terms`;

  return (
    <div className="min-h-screen bg-paper-bg">
      <Helmet>
        <title>Terms and Conditions - ThinkNest</title>
        <meta
          name="description"
          content="Terms and Conditions governing use of ThinkNest articles, comments, newsletter, and editorial content."
        />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content="Terms and Conditions - ThinkNest" />
        <meta property="og:description" content="Terms of use for ThinkNest readers and contributors." />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="ThinkNest" />
      </Helmet>

      {/* Header */}
      <section className="border-b border-paper-ink/8 bg-paper-bg">
        <div className="tn-container py-12 md:py-16">
          <div className="max-w-3xl">
            <div className="tn-label mb-4">
              <span className="tn-rule" />
              <span>Legal and terms</span>
            </div>
            <h1 className="tn-heading text-4xl sm:text-5xl leading-[1.08] tracking-[-0.025em]">
              Terms and conditions
            </h1>
            <p className="mt-3 font-mono text-xs text-paper-muted tabular-nums">
              Last updated: December 6, 2026
            </p>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="tn-container py-12 md:py-16">
        <div className="max-w-3xl bg-white rounded-[16px] border border-paper-ink/10 p-6 sm:p-10">
          <div className="blog-content">
            <p>
              By accessing and reading <strong>ThinkNest</strong>, you agree to these Terms and Conditions. If you do not agree with any part of these terms, please discontinue use of the site.
            </p>

            <h2>1. Editorial content</h2>
            <p>
              Articles published on ThinkNest are intended for informational and educational reading across technology, health, lifestyle, and food. Content on health or productivity topics does not substitute for qualified professional advice.
            </p>

            <h2>2. Intellectual property</h2>
            <p>
              Unless otherwise credited, articles, layouts, and original media on ThinkNest belong to ThinkNest or their respective authors. You may share links and brief quotations with attribution, but may not republish full articles without permission.
            </p>

            <h2>3. Reader comments</h2>
            <p>
              When posting comments on an article, you agree to contribute constructively and avoid spam, harassment, or unlawful material. ThinkNest editors reserve the right to moderate or remove comments that violate these standards.
            </p>

            <h2>4. Newsletter and communications</h2>
            <p>
              By subscribing to our newsletter or submitting a contact form, you consent to receive replies or requested dispatches at the email address you provide. You can opt out or request removal at any time.
            </p>

            <h2>5. External links</h2>
            <p>
              Articles may reference external sites for further reading. ThinkNest is not responsible for the content, availability, or privacy practices of third-party websites.
            </p>

            <h2>6. Contact</h2>
            <p>
              Questions about these terms can be sent to{' '}
              <a href="mailto:editorial@thinknest.com">editorial@thinknest.com</a>.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
