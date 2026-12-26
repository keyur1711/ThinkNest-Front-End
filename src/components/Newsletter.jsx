import { useState } from 'react';
import { subscribe } from '../services/api';
import { Notice } from './UI';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus('loading');
    setMessage('');
    try {
      const res = await subscribe(email.trim());
      if (res.success) {
        setStatus('success');
        setMessage('Subscribed. New dispatches will arrive in your inbox.');
        setEmail('');
      } else {
        setStatus('error');
        setMessage(res.message || 'Something went wrong.');
      }
    } catch {
      setStatus('error');
      setMessage('Could not subscribe. Please try again.');
    }
  };

  return (
    <section data-newsletter className="mt-12 pt-10 border-t border-hairline">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        <div className="lg:col-span-6">
          <span className="text-xs font-semibold uppercase tracking-[0.06em] text-accent">
            Newsletter
          </span>
          <h2 className="tn-heading text-2xl sm:text-3xl mt-1.5">
            Get new stories in your inbox
          </h2>
          <p className="mt-2 text-sm text-ink-secondary leading-relaxed max-w-md">
            Concise dispatches on technology, health, and culture. No spam, unsubscribe anytime.
          </p>
        </div>

        <div className="lg:col-span-6">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              disabled={status === 'loading'}
              className="tn-input flex-1"
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="tn-btn-primary px-6 shrink-0"
            >
              {status === 'loading' ? 'Subscribing…' : 'Subscribe'}
            </button>
          </form>

          {message && (
            <Notice
              tone={status === 'success' ? 'success' : 'error'}
              className="mt-3"
            >
              {message}
            </Notice>
          )}
        </div>
      </div>
    </section>
  );
}
