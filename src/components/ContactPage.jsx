import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { sendContact } from '../services/api';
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
    <div className="min-h-screen bg-paper-bg">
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
      <section className="border-b border-paper-ink/8 bg-paper-bg">
        <div className="tn-container py-12 md:py-16">
          <div className="max-w-2xl">
            <div className="tn-label mb-4">
              <span className="tn-rule" />
              <span>Contact</span>
            </div>
            <h1 className="tn-heading text-4xl sm:text-5xl leading-[1.08] tracking-[-0.025em]">
              Get in touch with ThinkNest
            </h1>
            <p className="mt-4 text-base sm:text-lg text-paper-secondary leading-relaxed">
              Send a story pitch, article correction, or general question directly to our editorial desk.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="tn-container tn-section">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Direct Channels */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-6 rounded-[12px] bg-white border border-paper-ink/10">
              <div className="flex items-center justify-between mb-4">
                <span className="w-9 h-9 rounded-[8px] bg-paper-raised text-paper-secondary flex items-center justify-center">
                  <MailIcon className="w-[18px] h-[18px]" />
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyEmail('editorial@thinknest.com')}
                  className="h-8 px-2.5 rounded-[6px] border border-paper-ink/12 bg-paper-card text-xs font-medium text-paper-secondary hover:text-paper-ink hover:border-paper-ink/25 transition-colors duration-150 inline-flex items-center gap-1"
                >
                  {copiedEmail === 'editorial@thinknest.com' ? (
                    <>
                      <CheckIcon className="w-3.5 h-3.5 text-primary-700" />
                      <span>Copied</span>
                    </>
                  ) : (
                    'Copy email'
                  )}
                </button>
              </div>
              <h2 className="font-serif font-medium text-lg text-paper-ink mb-1">
                Editorial &amp; pitches
              </h2>
              <p className="text-sm text-paper-secondary mb-3 leading-relaxed">
                For story tips, contributor inquiries, and reader feedback.
              </p>
              <a
                href="mailto:editorial@thinknest.com"
                className="font-mono text-[13px] font-medium text-primary-700 hover:text-primary-800"
              >
                editorial@thinknest.com
              </a>
            </div>

            <div className="p-6 rounded-[12px] bg-white border border-paper-ink/10">
              <div className="flex items-center justify-between mb-4">
                <span className="w-9 h-9 rounded-[8px] bg-paper-raised text-paper-secondary flex items-center justify-center">
                  <MessageSquareIcon className="w-[18px] h-[18px]" />
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyEmail('press@thinknest.com')}
                  className="h-8 px-2.5 rounded-[6px] border border-paper-ink/12 bg-paper-card text-xs font-medium text-paper-secondary hover:text-paper-ink hover:border-paper-ink/25 transition-colors duration-150 inline-flex items-center gap-1"
                >
                  {copiedEmail === 'press@thinknest.com' ? (
                    <>
                      <CheckIcon className="w-3.5 h-3.5 text-primary-700" />
                      <span>Copied</span>
                    </>
                  ) : (
                    'Copy email'
                  )}
                </button>
              </div>
              <h2 className="font-serif font-medium text-lg text-paper-ink mb-1">
                Partnerships &amp; media
              </h2>
              <p className="text-sm text-paper-secondary mb-3 leading-relaxed">
                For syndication, collaborations, and press inquiries.
              </p>
              <a
                href="mailto:press@thinknest.com"
                className="font-mono text-[13px] font-medium text-primary-700 hover:text-primary-800"
              >
                press@thinknest.com
              </a>
            </div>

            <div className="p-6 rounded-[12px] bg-paper-card border border-paper-ink/10">
              <div className="flex items-start gap-3.5">
                <span className="w-9 h-9 rounded-[8px] bg-paper-raised text-paper-secondary flex items-center justify-center shrink-0">
                  <ClockIcon className="w-[18px] h-[18px]" />
                </span>
                <div>
                  <h3 className="text-sm font-medium text-paper-ink mb-1">Response window</h3>
                  <p className="text-sm text-paper-secondary leading-relaxed">
                    Our team reviews messages regularly and replies within 24 to 48 hours. Your contact details remain private.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Message Form */}
          <div className="lg:col-span-7 bg-white p-6 sm:p-8 lg:p-10 rounded-[16px] border border-paper-ink/10 shadow-card">
            <div className="mb-6">
              <h2 className="font-serif font-medium text-2xl text-paper-ink mb-1">
                Send a message
              </h2>
              <p className="text-sm text-paper-secondary">
                Choose a subject category so your message reaches the right desk.
              </p>
            </div>

            {/* Topic Presets */}
            <div className="mb-6">
              <span className="block text-xs font-medium text-paper-secondary mb-2">Topic</span>
              <div className="flex flex-wrap gap-2">
                {TOPIC_PRESETS.map((t) => {
                  const active = selectedTopic === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => handleTopicClick(t)}
                      className={`h-8 px-3 rounded-[6px] text-xs font-medium transition-colors duration-150 ${
                        active
                          ? 'bg-paper-ink text-paper-bg'
                          : 'bg-paper-card text-paper-secondary border border-paper-ink/12 hover:border-paper-ink/25 hover:text-paper-ink'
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
                  <label htmlFor="contact-name" className="block text-xs font-medium text-paper-ink mb-1.5">
                    Name <span className="text-red-600">*</span>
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
                  <label htmlFor="contact-email" className="block text-xs font-medium text-paper-ink mb-1.5">
                    Email address <span className="text-red-600">*</span>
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
                <label htmlFor="contact-subject" className="block text-xs font-medium text-paper-ink mb-1.5">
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
                <label htmlFor="contact-message" className="block text-xs font-medium text-paper-ink mb-1.5">
                  Message <span className="text-red-600">*</span>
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
                className="w-full tn-btn-primary h-11"
              >
                {status === 'loading' ? 'Sending…' : 'Send message'}
              </button>

              {feedback && (
                <div
                  className={`p-3.5 rounded-[8px] text-sm font-medium ${
                    status === 'success'
                      ? 'bg-primary-50 text-primary-800 border border-primary-200'
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}
                >
                  {feedback}
                </div>
              )}
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
