import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { sendContact } from '../services/api';
import AdSlot from './AdSlot';
import { CheckIcon, ClockIcon, MailIcon, MessageSquareIcon } from './Icons';

const TOPIC_PRESETS = [
  'General Inquiry',
  'Story Pitch / Guest Article',
  'Article Feedback / Correction',
  'Partnership & Press',
];

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: 'General Inquiry', message: '' });
  const [selectedTopic, setSelectedTopic] = useState('General Inquiry');
  const [status, setStatus] = useState('idle');
  const [feedback, setFeedback] = useState('');
  const [copiedEmail, setCopiedEmail] = useState('');

  const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://think-nest-front-end.vercel.app';
  const pageUrl = `${siteUrl}/#/contact`;

  const handleTopicClick = (topic) => {
    setSelectedTopic(topic);
    setForm((prev) => ({ ...prev, subject: topic }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCopyEmail = (email) => {
    navigator.clipboard?.writeText(email);
    setCopiedEmail(email);
    setTimeout(() => setCopiedEmail(''), 2000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;

    setStatus('loading');
    setFeedback('');

    try {
      const res = await sendContact({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim() || 'General Inquiry',
        message: form.message.trim(),
      });

      if (res?.success) {
        setStatus('success');
        setFeedback('Message received. Our editorial desk typically replies within 1 to 2 business days.');
        setForm({ name: '', email: '', subject: selectedTopic, message: '' });
      } else {
        setStatus('error');
        setFeedback(res?.message || 'Unable to send your message right now. Please email editorial@thinknest.com.');
      }
    } catch (err) {
      setStatus('error');
      setFeedback(err?.message || 'Failed to send message. Please email editorial@thinknest.com.');
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Helmet>
        <title>Contact Us - ThinkNest Editorial &amp; Reader Support</title>
        <meta
          name="description"
          content="Get in touch with the ThinkNest editorial team. Submit story ideas, inquiries, feedback, or partnership proposals."
        />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content="Contact ThinkNest - Editorial &amp; Reader Support" />
        <meta property="og:description" content="Reach out to the ThinkNest team for inquiries, feedback, or story submissions." />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="ThinkNest" />
      </Helmet>

      {/* Header */}
      <section className="border-b border-hairline">
        <div className="tn-container py-10 md:py-14">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.06em] text-accent">
              Contact
            </span>
            <h1 className="tn-heading text-3xl sm:text-5xl leading-[1.08] tracking-[-0.025em] mt-2">
              Get in touch with ThinkNest
            </h1>
            <p className="mt-4 text-base sm:text-lg text-ink-secondary leading-relaxed">
              Send a story pitch, article correction, or general question directly to our editorial desk.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="tn-container tn-section">
        <div className="mb-12">
          <AdSlot id="contact-mid" size="leaderboard" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Direct Channels */}
          <div className="lg:col-span-5 divide-y divide-hairline border-y border-hairline">
            <div className="py-6">
              <div className="flex items-center justify-between mb-3">
                <span className="w-9 h-9 rounded-[4px] bg-surface text-ink flex items-center justify-center">
                  <MailIcon className="w-[18px] h-[18px]" />
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyEmail('editorial@thinknest.com')}
                  className="min-h-[36px] px-2.5 rounded-[4px] border border-hairline text-xs font-medium text-ink-secondary hover:text-ink hover:border-hairline-strong transition-colors duration-150 inline-flex items-center gap-1"
                >
                  {copiedEmail === 'editorial@thinknest.com' ? (
                    <>
                      <CheckIcon className="w-3.5 h-3.5 text-accent" />
                      <span>Copied</span>
                    </>
                  ) : (
                    'Copy email'
                  )}
                </button>
              </div>
              <h2 className="font-serif font-semibold text-lg text-ink mb-1">
                Editorial &amp; pitches
              </h2>
              <p className="text-sm text-ink-secondary mb-2.5 leading-relaxed">
                For story tips, contributor inquiries, and reader feedback.
              </p>
              <a
                href="mailto:editorial@thinknest.com"
                className="font-mono text-[13px] font-medium text-accent hover:text-accent-hover"
              >
                editorial@thinknest.com
              </a>
            </div>

            <div className="py-6">
              <div className="flex items-center justify-between mb-3">
                <span className="w-9 h-9 rounded-[4px] bg-surface text-ink flex items-center justify-center">
                  <MessageSquareIcon className="w-[18px] h-[18px]" />
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyEmail('press@thinknest.com')}
                  className="min-h-[36px] px-2.5 rounded-[4px] border border-hairline text-xs font-medium text-ink-secondary hover:text-ink hover:border-hairline-strong transition-colors duration-150 inline-flex items-center gap-1"
                >
                  {copiedEmail === 'press@thinknest.com' ? (
                    <>
                      <CheckIcon className="w-3.5 h-3.5 text-accent" />
                      <span>Copied</span>
                    </>
                  ) : (
                    'Copy email'
                  )}
                </button>
              </div>
              <h2 className="font-serif font-semibold text-lg text-ink mb-1">
                Partnerships &amp; media
              </h2>
              <p className="text-sm text-ink-secondary mb-2.5 leading-relaxed">
                For syndication, collaborations, and press inquiries.
              </p>
              <a
                href="mailto:press@thinknest.com"
                className="font-mono text-[13px] font-medium text-accent hover:text-accent-hover"
              >
                press@thinknest.com
              </a>
            </div>

            <div className="py-6">
              <div className="flex items-start gap-3.5">
                <span className="w-9 h-9 rounded-[4px] bg-surface text-ink flex items-center justify-center shrink-0">
                  <ClockIcon className="w-[18px] h-[18px]" />
                </span>
                <div>
                  <h3 className="text-sm font-medium text-ink mb-1">Response window</h3>
                  <p className="text-sm text-ink-secondary leading-relaxed">
                    Our team reviews messages regularly and replies within 24 to 48 hours. Your contact details remain private.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Message Form */}
          <div className="lg:col-span-7 p-6 sm:p-8 rounded-[6px] border border-hairline bg-surface/40">
            <div className="mb-6">
              <h2 className="font-serif font-semibold text-2xl text-ink mb-1">
                Send a message
              </h2>
              <p className="text-sm text-ink-secondary">
                Choose a subject category so your message reaches the right desk.
              </p>
            </div>

            {/* Topic Presets */}
            <div className="mb-6">
              <span className="block text-xs font-medium text-ink-secondary mb-2">Topic</span>
              <div className="flex flex-wrap gap-2">
                {TOPIC_PRESETS.map((t) => {
                  const active = selectedTopic === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => handleTopicClick(t)}
                      className={`min-h-[36px] px-3 rounded-[4px] text-xs font-medium transition-colors duration-150 ${
                        active
                          ? 'bg-ink text-canvas'
                          : 'bg-transparent text-ink-secondary border border-hairline hover:border-hairline-strong hover:text-ink'
                      }`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-ink mb-1.5">
                    Name <span className="text-accent">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    required
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Maya Patel"
                    className="tn-input"
                    disabled={status === 'loading'}
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-ink mb-1.5">
                    Email address <span className="text-accent">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="maya@example.com"
                    className="tn-input"
                    disabled={status === 'loading'}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs font-medium text-ink mb-1.5">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="Subject line"
                  className="tn-input"
                  disabled={status === 'loading'}
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-ink mb-1.5">
                  Message <span className="text-accent">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={5}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Write your message here"
                  className="tn-textarea"
                  disabled={status === 'loading'}
                />
              </div>

              <button
                type="submit"
                disabled={status === 'loading'}
                className="w-full tn-btn-primary"
              >
                {status === 'loading' ? 'Sending…' : 'Send message'}
              </button>

              {feedback && (
                <div
                  className={`p-3.5 rounded-[6px] text-sm font-medium border ${
                    status === 'success'
                      ? 'border-hairline-strong bg-surface text-ink'
                      : 'border-red-300 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200'
                  }`}
                >
                  {feedback}
                </div>
              )}
            </form>
          </div>
        </div>

        <div className="mt-12">
          <AdSlot id="contact-pre-footer" size="leaderboard" />
        </div>
      </section>
    </div>
  );
}
