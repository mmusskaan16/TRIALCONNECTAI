import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  MapPin,
  MessageSquareText,
  XCircle,
} from 'lucide-react';
import { CLINICAL_TRIALS, computePersonalizedMatchScore } from '../data/trials';
import { useAuth } from '../context/AuthContext';
import { useTrials } from '../context/TrialsContext';
import { ScrollReveal3D } from '../components/motion/ScrollReveal3D';

export function TrialDetailPage() {
  const { nctId } = useParams<{ nctId: string }>();
  const { profile } = useAuth();
  const { isSaved, toggleSaveTrial } = useTrials();

  const trial = CLINICAL_TRIALS.find((t) => t.nctId === nctId);

  if (!trial) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900">Clinical trial not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The requested trial identifier could not be found in the TrialconnectAI catalog.
        </p>
        <Link
          to="/search"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to trial search</span>
        </Link>
      </div>
    );
  }

  const saved = isSaved(trial.nctId);
  const { score, reasons } = computePersonalizedMatchScore(trial, profile);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <ScrollReveal3D>
        <Link
          to="/search"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to search results</span>
        </Link>

        {/* Header Card */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono-tabular font-semibold text-slate-800">{trial.nctId}</span>
              <span aria-hidden="true">·</span>
              <span>{trial.category}</span>
              <span aria-hidden="true">·</span>
              <span>{trial.phase}</span>
              <span aria-hidden="true">·</span>
              <span>{trial.studyType}</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-teal-700">{trial.status}</span>
            </div>

            <span className="font-mono-tabular text-base font-bold text-teal-800">
              {score}% Estimated Match
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-bold leading-snug text-slate-900 sm:text-3xl">
            {trial.title}
          </h1>

          <p className="mt-2 text-base font-medium text-sky-800">{trial.condition}</p>

          <div className="mt-4 flex items-center gap-2 text-sm text-slate-600">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{trial.location}</span>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-6">
            <button
              type="button"
              onClick={() => void toggleSaveTrial(trial)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                saved
                  ? 'border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${saved ? 'fill-teal-700 text-teal-700' : ''}`} />
              <span>{saved ? 'Saved to Dashboard' : 'Save Trial'}</span>
            </button>

            <Link
              to={`/assistant?trial=${encodeURIComponent(trial.nctId)}`}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
            >
              <MessageSquareText className="h-4 w-4" />
              <span>Ask AI Assistant about this trial</span>
            </Link>
          </div>
        </div>

        {/* Key Facts & Match Breakdown */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-semibold text-slate-900">Plain-Language Summary</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                {trial.plainSummary}
              </p>

              <h3 className="mt-6 text-sm font-semibold text-slate-900">Primary Outcome Measure</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {trial.primaryOutcome}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-semibold text-slate-900">Eligibility Criteria</h2>

              <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <h3 className="text-sm font-semibold text-teal-800">Key Inclusion Criteria</h3>
                  <ul className="mt-3 space-y-2.5">
                    {trial.inclusionCriteria.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-slate-600">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-rose-800">Key Exclusion Criteria</h3>
                  <ul className="mt-3 space-y-2.5">
                    {trial.exclusionCriteria.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-slate-600">
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Right Rail: Metadata & Match Rationale */}
          <div className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-base font-semibold text-slate-900">Why this matched ({score}%)</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                {reasons.map((reason) => (
                  <li key={reason} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/dashboard"
                className="mt-4 inline-block text-xs font-semibold text-teal-700 hover:underline"
              >
                Refine your clinical profile →
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-base font-semibold text-slate-900">Study Details</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
                  <dt className="text-slate-500">Sponsor</dt>
                  <dd className="text-right font-medium text-slate-900">{trial.sponsor}</dd>
                </div>
                <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
                  <dt className="text-slate-500">Target Enrollment</dt>
                  <dd className="font-mono-tabular font-medium text-slate-900">
                    {trial.enrollment.toLocaleString()}
                  </dd>
                </div>
                <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
                  <dt className="text-slate-500">Eligible Ages</dt>
                  <dd className="text-right font-medium text-slate-900">{trial.ageRange}</dd>
                </div>
                <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
                  <dt className="text-slate-500">Est. Completion</dt>
                  <dd className="text-right font-medium text-slate-900">
                    {trial.estimatedCompletion}
                  </dd>
                </div>
                <div className="pt-1">
                  <dt className="text-slate-500">Key Biomarkers</dt>
                  <dd className="mt-1.5 text-xs leading-relaxed text-slate-700">
                    {trial.biomarkers.join(' · ')}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </ScrollReveal3D>
    </div>
  );
}
