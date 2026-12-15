import { Link } from 'react-router-dom';

export default function LandingHeader() {
  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="h-9 w-9 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center">
            C
          </span>
          <span className="text-lg font-bold text-slate-900">Campus Connect</span>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            to="/teacher/login"
            className="hidden sm:inline px-3 py-2 text-sm font-medium text-slate-500 hover:text-teal-700 transition"
          >
            Teacher
          </Link>
          <Link
            to="/admin/login"
            className="hidden sm:inline px-3 py-2 text-sm font-medium text-slate-500 hover:text-amber-700 transition"
          >
            Admin
          </Link>
          <Link
            to="/login"
            className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-indigo-600 transition"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="px-5 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold shadow-sm hover:bg-indigo-700 transition"
          >
            Get Started
          </Link>
        </div>
      </div>
    </header>
  );
}