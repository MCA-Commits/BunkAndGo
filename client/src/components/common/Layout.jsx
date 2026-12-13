import { Outlet } from 'react-router-dom';
import AuthModal from './AuthModal';
import Footer from './Footer';
import Navbar from './Navbar';
import { useTripCart } from './TripCartContext';
import TransportTransitionLoader from './TransportTransitionLoader';

function ToastStack() {
  const { toasts, dismissToast } = useTripCart();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => {
        const toneClass =
          toast.tone === 'success'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
            : toast.tone === 'error'
            ? 'border-rose-200 bg-rose-50 text-rose-900'
            : 'border-slate-200 bg-white text-slate-800';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs font-medium shadow-lg ${toneClass}`}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 opacity-60 hover:opacity-100"
            >
              ×
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default function Layout({ children }) {
  const { transportMode } = useTripCart();
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-slate-950 text-slate-900">
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_8%,rgba(79,70,229,.24),transparent_28%),radial-gradient(circle_at_88%_18%,rgba(249,115,22,.14),transparent_24%),linear-gradient(145deg,#020617_0%,#111c3a_48%,#172554_100%)]" />
        <svg className="absolute inset-0 h-full w-full opacity-[0.08]" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
          <path d="M-80 640 C160 430 260 710 470 520 S760 260 1280 480" fill="none" stroke="#C7D2FE" strokeWidth="2" strokeDasharray="10 12" />
          <path d="M-40 730 C230 540 390 790 610 610 S930 370 1320 560" fill="none" stroke="#FDBA74" strokeWidth="1.5" />
          <path d="M140 820 C260 620 430 700 520 520 S760 260 920 120" fill="none" stroke="#E0E7FF" strokeWidth="1" strokeDasharray="4 14" />
        </svg>
      </div>
      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar />
        <TransportTransitionLoader mode={transportMode} />
        <main className="flex-1">{children ?? <Outlet />}</main>
        <Footer />
        <AuthModal />
        <ToastStack />
      </div>
    </div>
  );
}
