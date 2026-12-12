import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, Check, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTrials } from '../context/TrialsContext';
import { CLINICAL_TRIALS } from '../data/trials';
import { ScrollReveal3D } from '../components/motion/ScrollReveal3D';
import { TiltCard3D } from '../components/motion/TiltCard3D';

export function DashboardPage() {
  const { user, displayName, profile, updateClinicalProfile } = useAuth();
  const { savedTrials, loadingSaved, toggleSaveTrial, updateTrialNote } = useTrials();

  const [nameInput, setNameInput] = useState(displayName);
  const [conditionFocus, setConditionFocus] = useState(profile?.conditionFocus || '');
  const [ageGroup, setAgeGroup] = useState(profile?.ageGroup || '18–64');
  const [biomarkerNotes, setBiomarkerNotes] = useState(profile?.biomarkerNotes || '');
  const [locationCity, setLocationCity] = useState(profile?.locationCity || '');
  const [travelRadiusMiles, setTravelRadiusMiles] = useState(
    String(profile?.travelRadiusMiles ?? 50)
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  const [editingNotes, setEditingNotes] = useState<Record<string, string>>({});
  const [noteSavedId, setNoteSavedId] = useState<string | null>(null);

  useEffect(() => {
    setNameInput(displayName);
    setConditionFocus(profile?.conditionFocus || '');
    setAgeGroup(profile?.ageGroup || '18–64');
    setBiomarkerNotes(profile?.biomarkerNotes || '');
    setLocationCity(profile?.locationCity || '');
    setTravelRadiusMiles(String(profile?.travelRadiusMiles ?? 50));
  }, [displayName, profile]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setSavedNotice('');
    try {
      await updateClinicalProfile({
        displayName: nameInput,
        conditionFocus,
        ageGroup,
        biomarkerNotes,
        locationCity,
        travelRadiusMiles: Number(travelRadiusMiles) || 50,
      });
      setSavedNotice('Clinical profile updated. Match scores across trials have been refreshed.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveNote = async (nctId: string) => {
    const note = editingNotes[nctId] ?? '';
    await updateTrialNote(nctId, note);
    setNoteSavedId(nctId);
    setTimeout(() => setNoteSavedId(null), 2000);
  };

  const topScore =
    savedTrials.length > 0
      ? Math.max(...savedTrials.map((t) => t.matchScore))
      : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <ScrollReveal3D>
        <div className="flex flex-col gap-2 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Patient Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Signed in as <span className="font-medium text-slate-900">{user?.email}</span>
            </p>
          </div>
          <Link
            to="/search"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:bg-teal-800"
          >
            <span>Find Matching Trials</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* KPI Overview Strip */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Saved Clinical Trials</p>
            <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">
              {savedTrials.length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Highest Saved Match Score</p>
            <p className="mt-1 font-mono-tabular text-2xl font-bold text-teal-800">
              {savedTrials.length > 0 ? `${topScore}%` : '—'}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Primary Condition Focus</p>
            <p className="mt-1 truncate text-lg font-semibold text-slate-900">
              {profile?.conditionFocus || 'Not set yet'}
            </p>
          </div>
        </div>

        {/* Main 2-Column Workspace */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Clinical Profile Form */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-semibold text-slate-900">Clinical Matching Profile</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Keep your preferences private to your account. TrialconnectAI uses these fields to
                compute personalized match scores.
              </p>

              {savedNotice && (
                <div
                  role="status"
                  className="mt-4 rounded-lg border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-xs text-teal-900"
                >
                  {savedNotice}
                </div>
              )}

              <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="prof-name" className="block text-xs font-medium text-slate-700">
                    Display Name
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    maxLength={100}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="prof-condition" className="block text-xs font-medium text-slate-700">
                    Primary Condition or Health Focus
                  </label>
                  <input
                    id="prof-condition"
                    type="text"
                    maxLength={200}
                    value={conditionFocus}
                    onChange={(e) => setConditionFocus(e.target.value)}
                    placeholder="e.g., Type 2 Diabetes, NSCLC, Asthma"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="prof-age" className="block text-xs font-medium text-slate-700">
                      Age Group
                    </label>
                    <select
                      id="prof-age"
                      value={ageGroup}
                      onChange={(e) => setAgeGroup(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                    >
                      <option value="18–39">18–39</option>
                      <option value="18–64">18–64</option>
                      <option value="40–64">40–64</option>
                      <option value="65+">65+</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="prof-radius" className="block text-xs font-medium text-slate-700">
                      Travel Radius (mi)
                    </label>
                    <input
                      id="prof-radius"
                      type="number"
                      min={0}
                      max={25000}
                      value={travelRadiusMiles}
                      onChange={(e) => setTravelRadiusMiles(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="prof-bio" className="block text-xs font-medium text-slate-700">
                    Biomarkers or Key Lab Values
                  </label>
                  <input
                    id="prof-bio"
                    type="text"
                    maxLength={300}
                    value={biomarkerNotes}
                    onChange={(e) => setBiomarkerNotes(e.target.value)}
                    placeholder="e.g., HbA1c 8.4%, EGFR Exon 19, Lp(a) elevated"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="prof-city" className="block text-xs font-medium text-slate-700">
                    City / State
                  </label>
                  <input
                    id="prof-city"
                    type="text"
                    maxLength={120}
                    value={locationCity}
                    onChange={(e) => setLocationCity(e.target.value)}
                    placeholder="e.g., Boston, MA"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="w-full rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:opacity-60"
                >
                  {savingProfile ? 'Saving profile...' : 'Save clinical profile'}
                </button>
              </form>
            </div>
          </div>

          {/* Right: Saved Clinical Trials */}
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Saved Trials</h2>
              <Link
                to="/assistant"
                className="text-xs font-semibold text-sky-700 hover:underline"
              >
                Discuss saved trials with AI Assistant →
              </Link>
            </div>

            {loadingSaved ? (
              <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                Loading your saved clinical trials...
              </div>
            ) : savedTrials.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-10 text-center">
                <Bookmark className="mx-auto h-8 w-8 text-slate-300" />
                <h3 className="mt-3 text-base font-semibold text-slate-900">No saved trials yet</h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Save studies from Search to track eligibility notes and review them with your
                  physician.
                </p>
                <Link
                  to="/search"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
                >
                  <span>Browse clinical trials</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {savedTrials.map((savedItem) => {
                  const fullTrial = CLINICAL_TRIALS.find((t) => t.nctId === savedItem.nctId);
                  const noteValue =
                    editingNotes[savedItem.nctId] ?? savedItem.personalNote ?? '';

                  return (
                    <TiltCard3D
                      key={savedItem.nctId}
                      maxTilt={3}
                      className="rounded-2xl border border-slate-200 bg-white p-5"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono-tabular font-semibold text-slate-800">
                              {savedItem.nctId}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{savedItem.phase}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-teal-700 font-medium">{savedItem.status}</span>
                          </div>
                          <Link
                            to={`/trials/${savedItem.nctId}`}
                            className="mt-1.5 block text-base font-semibold text-slate-900 hover:text-teal-700"
                          >
                            {savedItem.title}
                          </Link>
                          <p className="mt-1 text-xs font-medium text-sky-800">
                            {savedItem.condition}
                          </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span className="font-mono-tabular text-sm font-bold text-teal-800">
                            {savedItem.matchScore}% Match
                          </span>
                          {fullTrial && (
                            <button
                              type="button"
                              onClick={() => void toggleSaveTrial(fullTrial)}
                              aria-label={`Remove ${savedItem.nctId} from saved trials`}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 border-t border-slate-100 pt-3">
                        <label
                          htmlFor={`note-${savedItem.nctId}`}
                          className="block text-xs font-medium text-slate-600"
                        >
                          Questions for your doctor / personal note
                        </label>
                        <div className="mt-1.5 flex gap-2">
                          <input
                            id={`note-${savedItem.nctId}`}
                            type="text"
                            maxLength={500}
                            value={noteValue}
                            onChange={(e) =>
                              setEditingNotes((prev) => ({
                                ...prev,
                                [savedItem.nctId]: e.target.value,
                              }))
                            }
                            placeholder="Add a note about eligibility or clinic location..."
                            className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => void handleSaveNote(savedItem.nctId)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            {noteSavedId === savedItem.nctId ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-teal-700" />
                                <span>Saved</span>
                              </>
                            ) : (
                              <span>Save note</span>
                            )}
                          </button>
                        </div>
                      </div>
                    </TiltCard3D>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </ScrollReveal3D>
    </div>
  );
}
