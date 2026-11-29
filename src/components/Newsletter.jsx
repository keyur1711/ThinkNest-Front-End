import { useState } from 'react';
import { subscribe } from '../services/api';
import { CheckIcon, MailIcon } from './Icons';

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
    <section data-newsletter className="tn-container tn-section">
      <div className="rounded-[16px] bg-paper-ink text-paper-bg p-8 sm:p-12 lg:p-14 border border-paper-ink/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 text-[13px] font-medium text-primary-300 mb-3">
              <MailIcon className="w-4 h-4" />
              <span>Newsletter</span>
            </div>
            <h2 className="font-serif font-medium text-2xl sm:text-3xl lg:text-4xl tracking-[-0.02em] text-paper-bg">
              The weekly ThinkNest dispatch
            </h2>
            <p className="mt-3 text-sm sm:text-base text-paper-bg/70 leading-relaxed max-w-lg">
              Receive our latest essays on technology, health, and intentional living directly in your inbox. No spam, unsubscribe anytime.
            </p>
          </div>

          <div className="lg:col-span-6">
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email address"
                required
                disabled={status === 'loading'}
                className="flex-1 h-11 rounded-[8px] border border-white/15 bg-white/10 px-4 text-sm text-paper-bg placeholder-paper-bg/45 focus:border-primary-400 focus:ring-2 focus:ring-primary-400/20 focus:outline-none transition-[border-color,box-shadow] duration-150 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={status === 'loading'}
                className="h-11 px-6 rounded-[8px] bg-paper-bg text-paper-ink text-sm font-medium hover:bg-white transition-colors duration-150 ease-editorial active:scale-[0.98] disabled:opacity-60 shrink-0"
              >
                {status === 'loading' ? 'Subscribing…' : 'Subscribe'}
              </button>
            </form>

            {message && (
              <div
                className={`mt-4 inline-flex items-center gap-2 px-3.5 py-2 rounded-[8px] text-sm ${
                  status === 'success'
                    ? 'bg-primary-900/60 text-primary-200 border border-primary-700/60'
                    : 'bg-red-950/60 text-red-200 border border-red-800/60'
                }`}
              >
                {status === 'success' && <CheckIcon className="w-4 h-4 shrink-0" />}
                <span>{message}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
