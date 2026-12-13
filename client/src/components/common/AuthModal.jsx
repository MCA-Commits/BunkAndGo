import { useEffect, useId, useState } from 'react';
import { useAuth } from './AuthContext';
import { useTripCart } from './TripCartContext';

export function AuthCard({
  mode,
  onModeChange,
  onSuccess,
  onClose,
  showCloseButton = true,
}) {
  const { login, signup } = useAuth();
  const { pushToast } = useTripCart();
  const [name, setName] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const nameId = useId();
  const collegeId = useId();
  const emailId = useId();
  const passwordId = useId();

  useEffect(() => {
    setError('');
  }, [mode]);

  function fillDemoAccount(type) {
    setError('');
    if (type === 'admin') {
      onModeChange('login');
      setEmail('admin@bunkandgo.edu');
      setPassword('Admin@123');
    } else {
      onModeChange('login');
      setEmail('student@annauniv.edu');
      setPassword('Student@123');
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const user =
        mode === 'signup'
          ? await signup({ name, collegeName, email, password })
          : await login({ email, password });

      pushToast(`Welcome${user?.name ? `, ${user.name}` : ''}!`, 'success');
      onSuccess?.(user);
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        'Authentication failed. Please check your details.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
      <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
            Student JWT Auth
          </span>
          <h2 className="mt-2 text-lg font-bold text-slate-900">
            {mode === 'signup' ? 'Create your student account' : 'Sign in to Bunk & Go'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {mode === 'signup'
              ? 'Verify your college to plan group trips & book unified passes.'
              : 'Access your trip rooms, bookings, or admin place manager.'}
          </p>
        </div>
        {showCloseButton && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close authentication modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden="true">
              <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
            </svg>
          </button>
        )}
      </div>

      <div className="px-6 pt-4">
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="grid grid-cols-2 rounded-xl bg-slate-100 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => onModeChange('login')}
            className={`rounded-lg py-1.5 text-xs font-semibold transition-all ${
              mode === 'login'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Log In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            onClick={() => onModeChange('signup')}
            className={`rounded-lg py-1.5 text-xs font-semibold transition-all ${
              mode === 'signup'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Student Sign Up
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5 px-6 py-5">
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
          >
            {error}
          </div>
        )}

        {mode === 'signup' && (
          <>
            <div>
              <label htmlFor={nameId} className="block text-xs font-semibold text-slate-700">
                Full Name
              </label>
              <input
                id={nameId}
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => {
                  setError('');
                  setName(e.target.value);
                }}
                placeholder="Priya Sharma"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label htmlFor={collegeId} className="block text-xs font-semibold text-slate-700">
                College / University Name
              </label>
              <input
                id={collegeId}
                type="text"
                required
                minLength={2}
                value={collegeName}
                onChange={(e) => {
                  setError('');
                  setCollegeName(e.target.value);
                }}
                placeholder="Anna University, Chennai"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </>
        )}

        <div>
          <label htmlFor={emailId} className="block text-xs font-semibold text-slate-700">
            Email Address
          </label>
          <input
            id={emailId}
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setError('');
              setEmail(e.target.value);
            }}
            placeholder="you@college.edu"
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div>
          <label htmlFor={passwordId} className="block text-xs font-semibold text-slate-700">
            Password
          </label>
          <div className="relative mt-1">
            <input
              id={passwordId}
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => {
                setError('');
                setPassword(e.target.value);
              }}
              placeholder="Minimum 6 characters"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 pr-14 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded px-1.5 py-0.5 text-[11px] font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-700"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting
            ? mode === 'signup'
              ? 'Creating account...'
              : 'Signing in...'
            : mode === 'signup'
            ? 'Create Student Account'
            : 'Sign In'}
        </button>

        {mode === 'login' && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Quick Demo Credentials
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillDemoAccount('student')}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-700"
              >
                Demo Student
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount('admin')}
                className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-100"
              >
                Demo Admin
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}

export default function AuthModal() {
  const { authModalOpen, authModalMode, setAuthModalMode, closeAuthModal } = useAuth();

  useEffect(() => {
    if (!authModalOpen) return;
    function handleKeyDown(event) {
      if (event.key === 'Escape') closeAuthModal();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Student authentication"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeAuthModal();
      }}
    >
      <AuthCard
        mode={authModalMode}
        onModeChange={setAuthModalMode}
        onClose={closeAuthModal}
      />
    </div>
  );
}
