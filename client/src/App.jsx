import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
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
import BookingPage from './modules/booking';
import ExplorerPage from './modules/explorer';
import { PlannerPage } from './modules/planner';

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
        <Route path="/planner" element={<PlannerPage />} />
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
