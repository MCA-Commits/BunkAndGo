import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { useTripCart } from './TripCartContext';

function navLinkClass({ isActive }) {
  return `inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${
    isActive
      ? 'bg-white/12 text-white shadow-sm ring-1 ring-white/10'
      : 'text-slate-300 hover:bg-white/8 hover:text-white'
  }`;
}

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, openAuthModal, logout } = useAuth();
  const { tripPlaces, bookingCart, pushToast } = useTripCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const totalCartUnits = bookingCart.reduce((sum, item) => sum + (item.quantity || 1), 0);

  async function handleLogout() {
    await logout();
    setMobileMenuOpen(false);
    pushToast('Signed out successfully.', 'info');
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 focus:outline-none">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-extrabold text-white shadow-sm">
              BG
            </span>
            <div className="leading-tight">
              <span className="block text-sm font-bold tracking-tight text-white sm:text-base">
                Bunk &amp; Go
              </span>
              <span className="hidden text-[11px] font-medium text-slate-400 sm:block">
                Plan Smart. Split Easy.
              </span>
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              Explore
            </NavLink>
            <NavLink to="/planner" className={navLinkClass}>
              <span>Trip Room</span>
              {tripPlaces.length > 0 && (
                <span className="rounded-full bg-indigo-600 px-1.5 py-0.2 text-[10px] font-bold text-white">
                  {tripPlaces.length}
                </span>
              )}
            </NavLink>
            <NavLink to="/booking" className={navLinkClass}>
              <span>Booking Cart</span>
              {totalCartUnits > 0 && (
                <span className="rounded-full bg-emerald-600 px-1.5 py-0.2 text-[10px] font-bold text-white">
                  {totalCartUnits}
                </span>
              )}
            </NavLink>
            <NavLink to="/admin" className={navLinkClass}>
              <span>Admin Manager</span>
              {isAdmin && (
                <span className="rounded-full bg-amber-100 px-1.5 py-0.2 text-[10px] font-bold text-amber-800">
                  Admin
                </span>
              )}
            </NavLink>
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                  {(user?.name || 'U').slice(0, 1).toUpperCase()}
                </div>
                <div className="leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-slate-900">{user?.name}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        isAdmin
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-indigo-100 text-indigo-700'
                      }`}
                    >
                      {user?.role}
                    </span>
                  </div>
                  <span className="block max-w-[180px] truncate text-[11px] text-slate-500">
                    {user?.collegeName}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1"
              >
                Student Sign Up
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          aria-expanded={mobileMenuOpen}
          aria-label="Toggle navigation menu"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 md:hidden"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5">
            {mobileMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-white/10 bg-slate-950/95 px-4 py-3 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            <NavLink to="/" end className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
              Explore
            </NavLink>
            <NavLink to="/planner" className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
              Trip Room ({tripPlaces.length})
            </NavLink>
            <NavLink to="/booking" className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
              Booking Cart ({totalCartUnits})
            </NavLink>
            <NavLink to="/admin" className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
              Admin Manager
            </NavLink>
          </nav>

          <div className="mt-3 border-t border-slate-100 pt-3">
            {isAuthenticated ? (
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    {user?.name} ({user?.role})
                  </p>
                  <p className="text-[11px] text-slate-500">{user?.collegeName}</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('login');
                  }}
                  className="flex-1 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('signup');
                  }}
                  className="flex-1 rounded-xl bg-indigo-600 py-2 text-xs font-semibold text-white"
                >
                  Student Sign Up
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
