import { Helmet } from 'react-helmet-async';
import AdSlot from './AdSlot';

export default function PrivacyPolicyPage() {
  const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://think-nest-front-end.vercel.app';
  const pageUrl = `${siteUrl}/#/privacy-policy`;

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Helmet>
        <title>Privacy Policy - ThinkNest</title>
        <meta
          name="description"
          content="Privacy Policy for ThinkNest. Learn how we handle reader data, cookies, analytics, and third-party advertising in accordance with GDPR, CCPA, and Google AdSense guidelines."
        />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content="Privacy Policy - ThinkNest" />
        <meta property="og:description" content="ThinkNest Privacy Policy regarding reader data, cookies, and privacy rights." />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="ThinkNest" />
      </Helmet>

      {/* Header */}
      <section className="border-b border-hairline">
        <div className="tn-container py-10 md:py-14">
          <div className="max-w-[680px] mx-auto">
            <span className="text-xs font-semibold uppercase tracking-[0.06em] text-accent">
              Legal and privacy
            </span>
            <h1 className="tn-heading text-3xl sm:text-5xl leading-[1.08] tracking-[-0.025em] mt-2">
              Privacy policy
            </h1>
            <p className="mt-3 font-mono text-xs text-ink-muted tabular-nums">
              Last updated: November 29, 2026
            </p>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="tn-container py-10 md:py-14">
        <div className="max-w-[680px] mx-auto">
          <div className="blog-content">
            <p>
              At <strong>ThinkNest</strong> (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;), accessible from <code>https://think-nest-front-end.vercel.app</code>, one of our main priorities is the privacy of our visitors. This Privacy Policy document outlines the types of information that is collected and recorded by ThinkNest and how we use it.
            </p>

            <p>
              If you have additional questions or require more information about our Privacy Policy, contact us at{' '}
              <a href="mailto:privacy@thinknest.com">privacy@thinknest.com</a>.
            </p>

            <h2>1. Consent</h2>
            <p>
              By using our website, you hereby consent to our Privacy Policy and agree to its terms.
            </p>

            <h2>2. Information we collect</h2>
            <p>
              The personal information that you are asked to provide, and the reasons why you are asked to provide it, will be made clear to you at the point we ask you to provide your personal information:
            </p>
            <ul>
              <li><strong>Newsletter Subscription:</strong> When you subscribe to our newsletter, we collect your email address solely to deliver articles and updates.</li>
              <li><strong>Comments on Articles:</strong> When you submit a comment, we collect your name and email address to display with your comment and prevent automated spam.</li>
              <li><strong>Contact Submissions:</strong> If you contact us directly via our contact form, we receive your name, email address, message contents, and any attachments you choose to send.</li>
            </ul>

            <h2>3. Log files</h2>
            <p>
              ThinkNest follows a standard procedure of using log files. These files log visitors when they visit websites. The information collected by log files includes internet protocol (IP) addresses, browser type, Internet Service Provider (ISP), date and time stamp, referring/exit pages, and possibly the number of clicks. These are not linked to any information that is personally identifiable. The purpose of the information is for analyzing trends, administering the site, tracking users&apos; movement on the website, and gathering demographic information.
            </p>

            <h2>4. Cookies and web beacons</h2>
            <p>
              Like any other website, ThinkNest uses &ldquo;cookies&rdquo;. These cookies are used to store information including visitors&apos; preferences, and the pages on the website that the visitor accessed or visited. The information is used to optimize the users&apos; experience by customizing our web page content based on visitors&apos; browser type and/or other information.
            </p>

            <h2>5. Google DoubleClick DART cookies &amp; advertising partners</h2>
            <p>
              Google is one of a third-party vendor on our site. It also uses cookies, known as DART cookies, to serve ads to our site visitors based upon their visit to our site and other sites on the internet. However, visitors may choose to decline the use of DART cookies by visiting the Google ad and content network Privacy Policy at:{' '}
              <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">
                https://policies.google.com/technologies/ads
              </a>.
            </p>
            <p>
              Some of our advertising partners may use cookies and web beacons on our site. Our advertising partners include:
            </p>
            <ul>
              <li>
                <strong>Google AdSense:</strong>{' '}
                <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">
                  Google Privacy &amp; Terms
                </a>
              </li>
            </ul>

            <h2>6. Third-party privacy policies</h2>
            <p>
              ThinkNest&apos;s Privacy Policy does not apply to other advertisers or websites. Thus, we are advising you to consult the respective Privacy Policies of these third-party ad servers for more detailed information. It may include their practices and instructions about how to opt-out of certain options.
            </p>
            <p>
              You can choose to disable cookies through your individual browser options. To know more detailed information about cookie management with specific web browsers, it can be found at the browsers&apos; respective websites.
            </p>

            <h2>7. CCPA privacy rights (do not sell my personal information)</h2>
            <p>Under the CCPA, among other rights, California consumers have the right to:</p>
            <ul>
              <li>Request that a business disclose the categories and specific pieces of personal data that a business has collected about consumers.</li>
              <li>Request that a business delete any personal data about the consumer that a business has collected.</li>
              <li>Request that a business that sells a consumer&apos;s personal data, not sell the consumer&apos;s personal data. <strong>(ThinkNest does not sell personal data.)</strong></li>
            </ul>

          </div>

          <div className="my-12">
            <AdSlot id="privacy-mid" size="leaderboard" />
          </div>

          <div className="blog-content">
            <h2>8. GDPR data protection rights</h2>
            <p>We would like to make sure you are fully aware of all of your data protection rights. Every user is entitled to the following:</p>
            <ul>
              <li><strong>The right to access</strong> &ndash; You have the right to request copies of your personal data.</li>
              <li><strong>The right to rectification</strong> &ndash; You have the right to request that we correct any information you believe is inaccurate.</li>
              <li><strong>The right to erasure</strong> &ndash; You have the right to request that we erase your personal data, under certain conditions.</li>
              <li><strong>The right to restrict processing</strong> &ndash; You have the right to request that we restrict the processing of your personal data.</li>
              <li><strong>The right to data portability</strong> &ndash; You have the right to request that we transfer the data that we have collected to another organization.</li>
            </ul>

            <h2>9. Children&apos;s information</h2>
            <p>
              Another part of our priority is adding protection for children while using the internet. We encourage parents and guardians to observe, participate in, and/or monitor and guide their online activity. ThinkNest does not knowingly collect any Personal Identifiable Information from children under the age of 13.
            </p>

            <h2>10. Contact us</h2>
            <p>
              If you have any questions or suggestions about our Privacy Policy, contact us at{' '}
              <a href="mailto:privacy@thinknest.com">privacy@thinknest.com</a>.
            </p>
          </div>
        </div>

        <div className="max-w-[680px] mx-auto mt-12">
          <AdSlot id="privacy-pre-footer" size="leaderboard" />
        </div>
      </section>
    </div>
  );
}
