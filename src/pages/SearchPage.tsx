import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import {
  CLINICAL_TRIALS,
  computePersonalizedMatchScore,
  type ClinicalTrial,
} from '../data/trials';
import { useAuth } from '../context/AuthContext';
import { TrialCard } from '../components/TrialCard';
import { ScrollReveal3D } from '../components/motion/ScrollReveal3D';

const CATEGORIES = [
  'All Specialties',
  'Endocrinology',
  'Oncology',
  'Neurology',
  'Cardiology',
  'Immunology',
  'Respiratory',
] as const;

const PHASES = ['All Phases', 'Phase 1', 'Phase 2', 'Phase 3', 'Phase 4'] as const;
const STATUSES = ['All Statuses', 'Recruiting', 'Enrolling by invitation', 'Active, not recruiting'] as const;

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { profile } = useAuth();

  const [queryText, setQueryText] = useState(() => searchParams.get('q') || '');
  const [category, setCategory] = useState<string>('All Specialties');
  const [phase, setPhase] = useState<string>('All Phases');
  const [status, setStatus] = useState<string>('All Statuses');
  const [remoteOnly, setRemoteOnly] = useState(false);

  const handleQueryChange = (val: string) => {
    setQueryText(val);
    if (val.trim()) {
      setSearchParams({ q: val }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const resetFilters = () => {
    setQueryText('');
    setCategory('All Specialties');
    setPhase('All Phases');
    setStatus('All Statuses');
    setRemoteOnly(false);
    setSearchParams({}, { replace: true });
  };

  const filteredTrials = useMemo(() => {
    const terms = queryText
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    const matched = CLINICAL_TRIALS.filter((trial: ClinicalTrial) => {
      if (category !== 'All Specialties' && trial.category !== category) return false;
      if (phase !== 'All Phases' && trial.phase !== phase) return false;
      if (status !== 'All Statuses' && trial.status !== status) return false;
      if (remoteOnly && !trial.remoteAvailable) return false;

      if (terms.length > 0) {
        const haystack = [
          trial.nctId,
          trial.title,
          trial.shortTitle,
          trial.condition,
          trial.category,
          trial.plainSummary,
          trial.location,
          ...trial.biomarkers,
          ...trial.inclusionCriteria,
        ]
          .join(' ')
          .toLowerCase();

        return terms.every((term) => haystack.includes(term));
      }
      return true;
    });

    return matched.sort(
      (a, b) =>
        computePersonalizedMatchScore(b, profile).score -
        computePersonalizedMatchScore(a, profile).score
    );
  }, [queryText, category, phase, status, remoteOnly, profile]);

  const hasActiveFilters =
    Boolean(queryText.trim()) ||
    category !== 'All Specialties' ||
    phase !== 'All Phases' ||
    status !== 'All Statuses' ||
    remoteOnly;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <ScrollReveal3D>
        <div className="flex flex-col gap-2 border-b border-slate-200 pb-6">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Search Clinical Trials
          </h1>
          <p className="text-base text-slate-600">
            Search in plain language by diagnosis, biomarker (e.g., HbA1c, EGFR, Lp(a)), city, or
            NCT identifier. Results are ranked by your TrialconnectAI match score.
          </p>
        </div>

        {/* Search & Filters Panel */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Search condition, symptom, biomarker, or NCT ID..."
              aria-label="Search clinical trials"
              className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            />
            {queryText && (
              <button
                type="button"
                onClick={() => handleQueryChange('')}
                aria-label="Clear search query"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters:</span>
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by specialty"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-teal-700 focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={phase}
              onChange={(e) => setPhase(e.target.value)}
              aria-label="Filter by trial phase"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-teal-700 focus:outline-none"
            >
              {PHASES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Filter by recruiting status"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-teal-700 focus:outline-none"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
              <input
                type="checkbox"
                checked={remoteOnly}
                onChange={(e) => setRemoteOnly(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
              />
              <span>Remote / Hybrid Available</span>
            </label>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="ml-auto text-xs font-semibold text-teal-700 hover:text-teal-800 hover:underline"
              >
                Reset all filters
              </button>
            )}
          </div>
        </div>

        {/* Results Count */}
        <div className="mt-6 flex items-center justify-between text-sm text-slate-600">
          <p>
            Showing <span className="font-mono-tabular font-semibold text-slate-900">{filteredTrials.length}</span>{' '}
            {filteredTrials.length === 1 ? 'study' : 'studies'}
          </p>
          {profile?.conditionFocus && (
            <p className="text-xs text-slate-500">
              Match scores personalized for <span className="font-medium text-slate-700">{profile.conditionFocus}</span>
            </p>
          )}
        </div>

        {/* Results Grid */}
        {filteredTrials.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <h2 className="text-lg font-semibold text-slate-900">No matching clinical trials found</h2>
            <p className="mt-2 text-sm text-slate-600">
              Try broadening your search terms or clearing one or more filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex items-center justify-center rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
            >
              Show all studies
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredTrials.map((trial) => (
              <TrialCard key={trial.nctId} trial={trial} />
            ))}
          </div>
        )}
      </ScrollReveal3D>
    </div>
  );
}
