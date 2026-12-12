import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, MapPin } from 'lucide-react';
import { computePersonalizedMatchScore, type ClinicalTrial } from '../data/trials';
import { useAuth } from '../context/AuthContext';
import { useTrials } from '../context/TrialsContext';
import { TiltCard3D } from './motion/TiltCard3D';

interface TrialCardProps {
  trial: ClinicalTrial;
}

export function TrialCard({ trial }: TrialCardProps) {
  const { profile } = useAuth();
  const { isSaved, toggleSaveTrial } = useTrials();
  const saved = isSaved(trial.nctId);
  const { score } = computePersonalizedMatchScore(trial, profile);

  const statusColor =
    trial.status === 'Recruiting'
      ? 'text-teal-700'
      : trial.status === 'Enrolling by invitation'
        ? 'text-sky-700'
        : 'text-slate-600';

  return (
    <TiltCard3D className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
      <div>
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-mono-tabular font-medium text-slate-700">{trial.nctId}</span>
            <span aria-hidden="true">·</span>
            <span>{trial.phase}</span>
            <span aria-hidden="true">·</span>
            <span className={`font-medium ${statusColor}`}>{trial.status}</span>
          </div>

          <span className="font-mono-tabular text-sm font-semibold text-teal-800 whitespace-nowrap shrink-0">
            {score}% Match
          </span>
        </div>

        <h3 className="mt-3 text-lg font-semibold leading-snug text-slate-900">
          <Link
            to={`/trials/${trial.nctId}`}
            className="hover:text-teal-700 transition-colors focus-visible:outline-none focus-visible:underline"
          >
            {trial.shortTitle}
          </Link>
        </h3>

        <p className="mt-1.5 text-sm font-medium text-sky-800">{trial.condition}</p>

        <p className="mt-3 text-sm leading-relaxed text-slate-600 line-clamp-3">
          {trial.plainSummary}
        </p>

        <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="truncate">{trial.location}</span>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={() => void toggleSaveTrial(trial)}
          aria-pressed={saved}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
            saved
              ? 'border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-teal-700 text-teal-700' : ''}`} />
          <span>{saved ? 'Saved' : 'Save trial'}</span>
        </button>

        <Link
          to={`/trials/${trial.nctId}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0"
        >
          <span>View details</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </TiltCard3D>
  );
}
