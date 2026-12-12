import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-slate-950/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 py-5 text-xs text-slate-300 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <span className="font-semibold text-white">Bunk &amp; Go</span> — Budget-aware group
          trip planning &amp; unified booking for college squads.
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link to="/" className="hover:text-indigo-600">
            Explore
          </Link>
          <Link to="/planner" className="hover:text-indigo-600">
            Trip Room
          </Link>
          <Link to="/booking" className="hover:text-indigo-600">
            Booking Cart
          </Link>
          <Link to="/admin" className="hover:text-indigo-600">
            Admin Manager
          </Link>
        </div>
      </div>
    </footer>
  );
}
