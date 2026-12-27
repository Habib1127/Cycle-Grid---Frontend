'use client';

/**
 * Authentication Pages (Login & Register)
 * ---------------------------------------
 * Unified sign-in page for Customer, Operator, and Admin roles plus public
 * Customer registration with client-side validation and password eye toggles.
 */

import React, { useState, useEffect } from 'react';
import { Link, useRouter } from '../lib/router';
import { useAuth } from '../lib/auth';
import { getDashboardPathForRole } from '../lib/api';
import { PasswordInput } from '../components/UI';

export function LoginPage() {
  const { loginWithGoogle, login, bootstrapStatus } = useAuth();
  const { navigate } = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('error') === 'signup_disabled') {
      setNotice('No account found for this Google email. Please register first.');
    }
  }, []);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!email.trim() || !password) {
      setError('Enter both email and password.');
      return;
    }
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      navigate(getDashboardPathForRole(user.role), { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 animate-fade-in">
      <div className="bg-surface border border-border rounded-xl p-7">
        <p className="text-sm font-bold text-pine mb-1.5">Account Access</p>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-ink">Sign in to CycleGrid</h1>
        <p className="text-sm font-medium text-ink-muted mt-1.5">
          Customer, Operator, or Admin login.
        </p>

        {error && (
          <div className="mt-4 px-3.5 py-2.5 rounded-lg bg-error-bg border border-error-border text-sm font-semibold text-danger-text">
            {error}
          </div>
        )}
        {notice && (
          <div className="mt-4 px-3.5 py-2.5 rounded-lg bg-pine-soft border border-pine/20 text-sm font-medium text-pine">
            {notice}
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-sm font-bold text-ink mb-1.5">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-border rounded-lg focus:border-pine focus:outline-none"
              placeholder="name@example.com"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-bold text-ink mb-1.5">
              Password
            </label>
            <PasswordInput
              id="login-password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter password"
              className="bg-canvas"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 text-sm font-bold text-white bg-pine rounded-lg hover:bg-pine-hover disabled:opacity-60 transition-colors"
          >
            {submitting ? 'Signing in...' : 'Log in'}
          </button>

          {bootstrapStatus.googleOAuthConfigured && (
            <>
              <div className="relative py-2">
                <div className="border-t border-border" />
                <span className="absolute left-1/2 -translate-x-1/2 -top-0.5 bg-surface px-2 text-xs font-semibold text-ink-subtle">
                  or
                </span>
              </div>
              <button
                type="button"
                onClick={() => loginWithGoogle()}
                className="w-full py-2.5 text-sm font-semibold text-ink bg-surface border border-border rounded-lg hover:bg-surface-muted transition-colors"
              >
                Continue with Google
              </button>
            </>
          )}
        </form>

        <div className="mt-6 pt-5 border-t border-border flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-ink-muted">New customer?</span>
          <Link
            to="/register"
            className="px-4 py-2 text-sm font-semibold text-ink bg-surface border border-border rounded-lg hover:bg-surface-muted transition-colors"
          >
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register, loginWithGoogle, bootstrapStatus } = useAuth();
  const { navigate } = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError('Enter your full name.');
      return;
    }
    if (phone.trim().length < 7) {
      setError('Enter a valid phone number.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        password,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 animate-fade-in">
      <div className="bg-surface border border-border rounded-xl p-7">
        <p className="text-sm font-bold text-pine mb-1.5">Customer Registration</p>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-ink">Create account</h1>
        <p className="text-sm font-medium text-ink-muted mt-1.5">
          Register to request pickups and track recycling.
        </p>

        {error && (
          <div className="mt-4 px-3.5 py-2.5 rounded-lg bg-error-bg border border-error-border text-sm font-semibold text-danger-text">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-sm font-bold text-ink mb-1.5">
              Full name
            </label>
            <input
              id="reg-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-border rounded-lg focus:border-pine focus:outline-none"
              placeholder="Tanvir Ahmed"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-sm font-bold text-ink mb-1.5">
              Email address
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-border rounded-lg focus:border-pine focus:outline-none"
              placeholder="tanvir@example.com"
            />
          </div>

          <div>
            <label htmlFor="reg-phone" className="block text-sm font-bold text-ink mb-1.5">
              Phone number
            </label>
            <input
              id="reg-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-border rounded-lg focus:border-pine focus:outline-none"
              placeholder="+880 17XX-XXXXXX"
            />
          </div>

          <div>
            <label htmlFor="reg-address" className="block text-sm font-bold text-ink mb-1.5">
              Address (optional)
            </label>
            <input
              id="reg-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-border rounded-lg focus:border-pine focus:outline-none"
              placeholder="House 12, Road 5, Dhanmondi, Dhaka"
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-sm font-bold text-ink mb-1.5">
              Password (min 6 characters)
            </label>
            <PasswordInput
              id="reg-password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              placeholder="Choose a password"
              className="bg-canvas"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 text-sm font-bold text-white bg-pine rounded-lg hover:bg-pine-hover disabled:opacity-60 transition-colors"
          >
            {submitting ? 'Creating account...' : 'Register'}
          </button>

          {bootstrapStatus.googleOAuthConfigured && (
            <button
              type="button"
              onClick={() => loginWithGoogle(true)}
              className="w-full py-2.5 text-sm font-semibold text-ink bg-surface border border-border rounded-lg hover:bg-surface-muted transition-colors"
            >
              Register with Google
            </button>
          )}
        </form>

        <div className="mt-6 pt-5 border-t border-border flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-ink-muted">Already registered?</span>
          <Link
            to="/login"
            className="px-4 py-2 text-sm font-semibold text-ink bg-surface border border-border rounded-lg hover:bg-surface-muted transition-colors"
          >
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
}