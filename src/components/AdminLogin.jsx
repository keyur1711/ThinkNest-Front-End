import { useState } from 'react';
import { adminLogin } from '../services/api';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await adminLogin({ email: email.trim(), password: password.trim() });
      if (res?.success && res?.token) {
        try {
          localStorage.setItem('thinknest_admin_token', res.token);
        } catch {
          // ignore storage errors
        }
        window.location.href = '/admin/dashboard';
      } else {
        setError(res?.message || 'Login failed. Please check your credentials.');
      }
    } catch (err) {
      setError(err?.message || 'Unable to login. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center bg-graphite-bg py-12 px-4 min-h-screen">
      <div className="w-full max-w-md rounded-[12px] bg-white border border-neutral-200 shadow-card p-6 sm:p-8">
        <div className="mb-6">
          <div className="flex items-center gap-2.5 mb-5">
            <span className="w-7 h-7 rounded-[6px] bg-primary-600 flex items-center justify-center text-white font-serif font-medium text-base leading-none">
              T
            </span>
            <span className="text-[17px] font-serif font-medium text-graphite-ink">ThinkNest</span>
            <span className="font-mono text-[11px] text-graphite-muted bg-graphite-raised px-2 py-0.5 rounded-[4px]">
              Admin
            </span>
          </div>

          <h1 className="font-serif font-medium text-2xl sm:text-3xl text-graphite-ink tracking-[-0.02em]">
            Sign in
          </h1>
          <p className="mt-1.5 text-sm text-graphite-secondary">
            Manage articles, reader comments, subscribers, and messages.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-medium text-graphite-ink mb-1.5">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="admin-input"
              placeholder="admin@thinknest.com"
              disabled={loading}
              required
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-medium text-graphite-ink mb-1.5">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="admin-input"
              placeholder="Enter password"
              disabled={loading}
              required
            />
          </div>

          {error && (
            <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-[8px] px-3.5 py-2.5">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 rounded-[8px] bg-graphite-ink text-white text-sm font-medium hover:bg-neutral-800 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-primary-600/25 focus:ring-offset-2 transition-[background-color,transform] duration-150 ease-editorial disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-neutral-100 text-center">
          <a
            href="/#/"
            className="text-xs text-graphite-muted hover:text-graphite-ink transition-colors duration-150"
          >
            Return to ThinkNest
          </a>
        </div>
      </div>
    </div>
  );
}
