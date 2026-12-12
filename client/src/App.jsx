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
    <section className="mx-auto max-w-4xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
            Trip Room Integration
          </span>
          <h1 className="mt-1.5 text-xl font-bold text-slate-900">Your Saved Trip Spots</h1>
          <p className="text-xs text-slate-500">
            Places added from Explorer appear here ready for group itinerary voting &amp; bill splitting.
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 px-4 py-2 text-right">
          <span className="block text-[11px] font-semibold text-slate-500">Estimated Per-Head</span>
          <span className="text-lg font-extrabold text-indigo-700">₹{estimatedPerHead}</span>
        </div>
      </header>

      {!isAuthenticated && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 sm:flex-row sm:items-center">
          <p className="text-xs font-medium text-indigo-900">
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

      {isAuthenticated && (
        <p className="text-xs text-slate-500">
          Planning as <span className="font-semibold text-slate-800">{user?.name}</span> ({user?.collegeName})
        </p>
      )}

      {tripPlaces.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <p className="text-sm font-semibold text-slate-800">No places added to your trip yet</p>
          <p className="mt-1 text-xs text-slate-500">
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
              className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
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

function BookingCartIntegrationView() {
  const { bookingCart, updateCartQuantity, clearBookingCart, pushToast } = useTripCart();
  const { isAuthenticated, user, openAuthModal } = useAuth();
  const totalAmount = bookingCart.reduce(
    (sum, item) => sum + Number(item.costPerPerson || 0) * (item.quantity || 1),
    0
  );

  function handleConfirmReservation() {
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }
    clearBookingCart();
    pushToast(`Booking pass queued for ${user?.name} (${user?.collegeName})!`, 'success');
  }

  return (
    <section className="mx-auto max-w-4xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
            Unified Booking Integration
          </span>
          <h1 className="mt-1.5 text-xl font-bold text-slate-900">Your Booking Cart</h1>
          <p className="text-xs text-slate-500">
            Stays, rentals, and passes added from Explorer ready for unified checkout.
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 px-4 py-2 text-right">
          <span className="block text-[11px] font-semibold text-slate-500">Total Amount</span>
          <span className="text-lg font-extrabold text-emerald-700">₹{totalAmount}</span>
        </div>
      </header>

      {bookingCart.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <p className="text-sm font-semibold text-slate-800">Your booking cart is empty</p>
          <p className="mt-1 text-xs text-slate-500">
            Click &ldquo;Book Now&rdquo; on any place in Explorer to add it here.
          </p>
          <Link
            to="/"
            className="mt-4 inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Explore Places
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {bookingCart.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-500">
                  {item.city} · ₹{item.costPerPerson}/person
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateCartQuantity(item.id, (item.quantity || 1) - 1)}
                  className="h-7 w-7 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  −
                </button>
                <span className="w-6 text-center text-xs font-semibold">{item.quantity || 1}</span>
                <button
                  type="button"
                  onClick={() => updateCartQuantity(item.id, (item.quantity || 1) + 1)}
                  className="h-7 w-7 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  +
                </button>
              </div>
            </div>
          ))}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleConfirmReservation}
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              {isAuthenticated ? 'Confirm Student Reservation' : 'Sign In to Checkout'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function AppRoutes() {
  const { addToTrip, addToBookingCart } = useTripCart();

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
        <Route path="/planner" element={<TripRoomIntegrationView />} />
        <Route path="/booking" element={<BookingCartIntegrationView />} />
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
