import PlannerPage from './modules/planner/PlannerPage';
import { useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import {
  AuthCard,
  AuthProvider,
  Layout,
  ProtectedRoute,
  TripCartProvider,
  useAuth,
  useTripCart,
} from './components/common';
import AdminDashboardPage from './modules/admin';
import ExplorerPage from './modules/explorer';
import BookingPage from './modules/booking';

function AuthRoutePage({ initialMode }) {
  const [mode, setMode] = useState(initialMode);
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin' : '/'} replace />;
  }

  return (
    <section className="mx-auto flex max-w-7xl justify-center px-4 py-12 sm:px-6 lg:px-8">
      <AuthCard
        mode={mode}
        onModeChange={setMode}
        showCloseButton={false}
        onSuccess={(loggedInUser) => {
          navigate(loggedInUser?.role === 'ADMIN' ? '/admin' : '/', { replace: true });
        }}
      />
    </section>
  );
}

function TripRoomIntegrationView() {
  const { tripPlaces, removeFromTrip } = useTripCart();
  const { isAuthenticated, user, openAuthModal } = useAuth();
  const estimatedPerHead = tripPlaces.reduce((sum, item) => sum + Number(item.costPerPerson || 0), 0);

  return (
    <section className="mx-auto max-w-5xl px-4 pb-12 sm:px-6 lg:px-8">
      <header
        className="relative mt-5 overflow-hidden rounded-[2rem] bg-cover bg-center shadow-2xl"
        style={{
          backgroundImage:
            'linear-gradient(100deg, rgba(15,23,42,.96), rgba(49,46,129,.76), rgba(249,115,22,.18)), url("https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1600&q=80")',
        }}
      >
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.05)_1px,transparent_1px)] bg-[size:32px_32px]" />
        <div className="relative flex flex-col gap-5 px-6 py-10 sm:px-10 sm:py-14 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-orange-200 backdrop-blur-md">
              Trip Room Integration
            </span>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-5xl">Your Saved Trip Spots</h1>
            <p className="mt-3 max-w-xl text-sm text-slate-200 sm:text-base">
              Map the squad route, vote on the best stops, and keep every shared expense in view.
            </p>
          </div>
          <div className="min-w-44 rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-left backdrop-blur-md md:text-right">
            <span className="block text-[11px] font-semibold text-indigo-100">Estimated Per-Head</span>
            <span className="text-2xl font-extrabold text-white">₹{estimatedPerHead}</span>
          </div>
        </div>
      </header>

      <div className="mt-5 space-y-5">

      {!isAuthenticated && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-md sm:flex-row sm:items-center">
          <p className="text-xs font-medium text-indigo-100">
            Sign in with your college email to sync this Trip Room with your squad.
          </p>
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="shrink-0 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Student Sign In
          </button>
        </div>
      )}
      </div>

      {isAuthenticated && (
        <p className="text-xs text-slate-300">
          Planning as <span className="font-semibold text-white">{user?.name}</span> ({user?.collegeName})
        </p>
      )}

      {tripPlaces.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-600/70 bg-slate-900/50 px-6 py-12 text-center backdrop-blur-md">
          <p className="text-sm font-semibold text-white">No places added to your trip yet</p>
          <p className="mt-1 text-xs text-slate-400">
            Browse destinations in Explorer and click &ldquo;Add to Trip&rdquo;.
          </p>
          <Link
            to="/"
            className="mt-4 inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Back to Explorer
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {tripPlaces.map((place) => (
            <div
              key={place.id}
              className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/95 p-4 shadow-xl backdrop-blur-md"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">{place.name}</p>
                <p className="text-xs text-slate-500">
                  {place.city} · {place.category} ·{' '}
                  {place.costPerPerson === 0 ? 'Free' : `₹${place.costPerPerson}/person`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeFromTrip(place.id)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function AppRoutes() {
  const { addToTrip, addToBookingCart, bookingCart } = useTripCart();

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route
          path="/"
          element={
            <ExplorerPage
              onAddToTrip={addToTrip}
              onBook={addToBookingCart}
            />
          }
        />
        <Route path="/planner" element={<><PlannerPage /><TripRoomIntegrationView /></>} />
        <Route path="/booking" element={<BookingPage initialItems={bookingCart} />} />
        <Route path="/login" element={<AuthRoutePage initialMode="login" />} />
        <Route path="/signup" element={<AuthRoutePage initialMode="signup" />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <TripCartProvider>
          <AppRoutes />
        </TripCartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
