import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <span className="font-semibold text-slate-800">Bunk &amp; Go</span> — Budget-aware group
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
