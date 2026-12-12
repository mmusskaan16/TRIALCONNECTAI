import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-base font-bold tracking-tight text-slate-900">TrialconnectAI</p>
            <p className="mt-1 text-sm text-slate-600">
              Plain-language clinical trial discovery, match scoring, and live search-grounded health information.
            </p>
          </div>
          <nav className="flex flex-wrap items-center gap-6 text-sm text-slate-600" aria-label="Footer navigation">
            <Link to="/home" className="hover:text-slate-900 transition-colors whitespace-nowrap">
              Home
            </Link>
            <Link to="/search" className="hover:text-slate-900 transition-colors whitespace-nowrap">
              Search Trials
            </Link>
            <Link to="/dashboard" className="hover:text-slate-900 transition-colors whitespace-nowrap">
              Dashboard
            </Link>
            <Link to="/assistant" className="hover:text-slate-900 transition-colors whitespace-nowrap">
              AI Assistant
            </Link>
            <Link to="/contact" className="hover:text-slate-900 transition-colors whitespace-nowrap">
              Contact
            </Link>
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} TrialconnectAI. All rights reserved.</p>
          <p>Informational only, not medical advice. Always consult a qualified physician.</p>
        </div>
      </div>
    </footer>
  );
}
