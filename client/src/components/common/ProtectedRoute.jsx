import { useAuth } from './AuthContext';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { loading, isAuthenticated, isAdmin, user, openAuthModal } = useAuth();

  if (loading) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <div className="animate-pulse space-y-3 rounded-2xl border border-slate-200 bg-white p-8">
          <div className="h-5 w-48 rounded bg-slate-200" />
          <div className="h-3 w-72 rounded bg-slate-200" />
        </div>
      </section>
    );
  }

  if (!isAuthenticated) {
    return (
      <section className="mx-auto max-w-xl px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <span className="inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            Authentication Required
          </span>
          <h1 className="mt-3 text-xl font-bold text-slate-900">
            {requireAdmin ? 'Admin Sign In Required' : 'Student Sign In Required'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            {requireAdmin
              ? 'Please sign in with an administrator account to manage destinations and places.'
              : 'Sign in with your college account to access this section.'}
          </p>
          <div className="mt-5 flex justify-center gap-2.5">
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              Sign In
            </button>
            {!requireAdmin && (
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Create Account
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (requireAdmin && !isAdmin) {
    return (
      <section className="mx-auto max-w-xl px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-8 text-center shadow-sm">
          <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            403 · Restricted Access
          </span>
          <h1 className="mt-3 text-xl font-bold text-slate-900">Admin Privileges Needed</h1>
          <p className="mt-1.5 text-sm text-slate-700">
            You are signed in as <span className="font-semibold">{user?.email}</span> ({user?.role}).
            Only admin accounts can add, edit, or delete destination places.
          </p>
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="mt-5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Switch to Admin Account
          </button>
        </div>
      </section>
    );
  }

  return children;
}
