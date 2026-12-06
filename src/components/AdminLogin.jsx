import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { adminLogin } from '../services/api';
import { EyeIcon, EyeOffIcon } from './Icons';
import { Button, Notice } from './UI';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }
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
      setError(err?.message || 'Unable to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center bg-graphite-bg py-12 px-4 min-h-screen">
      <Helmet>
        <title>Admin Sign In - ThinkNest</title>
      </Helmet>

      <div className="w-full max-w-md rounded-[12px] bg-white border border-neutral-200 shadow-card p-6 sm:p-8">
        <div className="mb-6">
          <div className="flex items-center justify-between gap-2 mb-5">
            <a href="/#/" className="inline-flex items-baseline gap-2">
              <span className="text-[20px] font-serif font-medium tracking-[-0.02em] text-graphite-ink">
                ThinkNest
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-primary-600" aria-hidden="true" />
            </a>
            <span className="font-mono text-[11px] text-graphite-muted bg-graphite-raised px-2 py-0.5 rounded-[4px]">
              Admin
            </span>
          </div>

          <h1 className="font-serif font-medium text-2xl sm:text-3xl text-graphite-ink tracking-[-0.02em]">
            Sign in
          </h1>
          <p className="mt-1.5 text-sm text-graphite-secondary">
            Access the ThinkNest editorial desk to manage articles, comments, and subscribers.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-medium text-graphite-ink mb-1.5">
              Email address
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
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="admin-input pr-10"
                placeholder="Enter password"
                disabled={loading}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 px-3 flex items-center text-graphite-muted hover:text-graphite-ink transition-colors duration-150"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                disabled={loading}
              >
                {showPassword ? (
                  <EyeOffIcon className="w-4 h-4" />
                ) : (
                  <EyeIcon className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {error && <Notice tone="error">{error}</Notice>}

          <Button
            type="submit"
            variant="graphitePrimary"
            size="md"
            disabled={loading}
            className="w-full"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </Button>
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
