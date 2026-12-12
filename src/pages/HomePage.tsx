import { lazy, Suspense, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookmarkCheck,
  MessageSquareText,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { CLINICAL_TRIALS } from '../data/trials';
import { useMotionPreferences } from '../hooks/useMotionPreferences';
import { ScrollReveal3D } from '../components/motion/ScrollReveal3D';
import { TiltCard3D } from '../components/motion/TiltCard3D';
import { TrialCard } from '../components/TrialCard';

const DnaHelixCanvas = lazy(() => import('../components/three/DnaHelixCanvas'));

function DnaFallbackGraphic() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl border border-slate-200 bg-gradient-to-br from-teal-50/70 via-white to-sky-50/70 p-8 text-center">
      <svg
        viewBox="0 0 180 220"
        className="h-52 w-44 text-teal-700"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M40 20 C 140 55, 140 95, 40 130 C 140 165, 140 195, 40 210"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M140 20 C 40 55, 40 95, 140 130 C 40 165, 40 195, 140 210"
          stroke="#0284C7"
          strokeWidth="4"
          strokeLinecap="round"
        />
        {[40, 75, 110, 145, 180].map((y, idx) => (
          <line
            key={idx}
            x1="58"
            y1={y}
            x2="122"
            y2={y}
            stroke="#94A3B8"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        ))}
      </svg>
      <p className="mt-3 text-xs font-medium text-slate-600">
        Molecular &amp; Biomarker Trial Matching
      </p>
    </div>
  );
}

const FEATURES = [
  {
    icon: Search,
    title: 'Plain-Language Trial Search',
    description:
      'Describe a diagnosis, symptom, or biomarker like HbA1c or EGFR in everyday English and find matching studies without parsing dense registry jargon.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Personalized Match Scoring',
    description:
      'TrialconnectAI compares your clinical profile, age group, location, and biomarker notes against study criteria to calculate a transparent compatibility score.',
  },
  {
    icon: MessageSquareText,
    title: 'Live Search-Grounded AI Assistant',
    description:
      'Ask questions about any condition, treatment, or clinical trial term and receive plain-language answers backed by live trusted medical sources.',
  },
  {
    icon: BookmarkCheck,
    title: 'Private Saved Trials & Notes',
    description:
      'Bookmark promising trials to your Dashboard, record questions for your physician, and keep your health matching preferences synced securely.',
  },
];

const HERO_METRICS = [
  { label: 'Active Curated Studies', value: '8', detail: 'Across 6 clinical specialties' },
  { label: 'Grounded AI Sources', value: '6+', detail: 'NIH, WHO, ClinicalTrials.gov' },
  { label: 'Eligibility Scoring', value: '0–100%', detail: 'Profile-aware trial fit' },
  { label: 'Medical Privacy', value: 'Private', detail: 'Owner-isolated account data' },
];

export function HomePage() {
  const navigate = useNavigate();
  const { prefersReducedMotion, isMobile } = useMotionPreferences();
  const [heroQuery, setHeroQuery] = useState('');

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = heroQuery.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  const featuredTrials = CLINICAL_TRIALS.slice(0, 3);

  return (
    <div className="bg-slate-50">
      {/* Modern Hero Section with Interactive 3D DNA Double Helix */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy & Search CTA */}
            <div className="lg:col-span-6">
              <p className="text-sm font-semibold text-teal-700">
                TrialconnectAI Clinical Discovery
              </p>

              <h1
                style={{ fontSize: 'clamp(2.15rem, 3.8vw, 3.35rem)', textWrap: 'balance' }}
                className="mt-3 font-bold leading-[1.12] tracking-tight text-slate-900"
              >
                Find clinical trials tailored to your health in plain language.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                TrialconnectAI turns complex eligibility criteria into clear answers, personalized
                match scores, and live search-grounded guidance you can review with your doctor.
              </p>

              {/* Inline Hero Search */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="Try Type 2 diabetes, EGFR lung cancer, HbA1c..."
                    aria-label="Search clinical trials by condition or biomarker"
                    className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                >
                  <span>Search Trials</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <div className="mt-6 flex flex-wrap items-center gap-6 text-sm">
                <Link
                  to="/assistant"
                  className="inline-flex items-center gap-2 font-semibold text-sky-700 hover:text-sky-800 transition-colors"
                >
                  <MessageSquareText className="h-4 w-4" />
                  <span>Ask the Live AI Assistant</span>
                </Link>
                <Link
                  to="/dashboard"
                  className="font-medium text-slate-600 hover:text-slate-900 transition-colors"
                >
                  Update my clinical profile →
                </Link>
              </div>
            </div>

            {/* Right Interactive 3D DNA Double Helix Viewport */}
            <div className="lg:col-span-6">
              <div className="relative h-[360px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-sky-50/60 sm:h-[420px] lg:h-[460px]">
                {prefersReducedMotion ? (
                  <DnaFallbackGraphic />
                ) : (
                  <Suspense fallback={<DnaFallbackGraphic />}>
                    <DnaHelixCanvas reducedMotion={prefersReducedMotion} isMobile={isMobile} />
                  </Suspense>
                )}

                <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-slate-500">
                  <span>Interactive 3D DNA Helix</span>
                  <span className="hidden sm:inline">Move cursor for parallax depth</span>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column Clinical Overview Strip */}
          <div className="mt-12 grid grid-cols-2 gap-4 border-t border-slate-100 pt-8 lg:grid-cols-4 lg:gap-8">
            {HERO_METRICS.map((metric) => (
              <div key={metric.label} className="space-y-1">
                <p className="text-xs font-medium text-slate-500">{metric.label}</p>
                <p className="font-mono-tabular text-2xl font-semibold text-slate-900">
                  {metric.value}
                </p>
                <p className="text-xs text-slate-500">{metric.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How TrialconnectAI Works */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <ScrollReveal3D>
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              How TrialconnectAI simplifies clinical research
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Built to help patients, caregivers, and coordinators move from confusing medical
              registries to clear, actionable conversations.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <TiltCard3D
                  key={feature.title}
                  className="rounded-xl border border-slate-200 bg-white p-6"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="mt-4 font-mono-tabular text-xs font-medium text-slate-400">
                    0{index + 1}
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-slate-900">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {feature.description}
                  </p>
                </TiltCard3D>
              );
            })}
          </div>
        </ScrollReveal3D>
      </section>

      {/* Featured Recruiting Trials */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <ScrollReveal3D>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Featured recruiting trials
                </h2>
                <p className="mt-2 text-base text-slate-600">
                  Explore active studies with plain-language summaries and match estimates.
                </p>
              </div>
              <Link
                to="/search"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0"
              >
                <span>Browse all {CLINICAL_TRIALS.length} studies</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredTrials.map((trial) => (
                <TrialCard key={trial.nctId} trial={trial} />
              ))}
            </div>
          </ScrollReveal3D>
        </div>
      </section>

      {/* Trusted Sources & Patient Privacy */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <ScrollReveal3D>
          <div className="grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-8 lg:grid-cols-12 lg:items-center lg:p-10">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700">
                <ShieldCheck className="h-4 w-4" />
                <span>Trusted Medical Sources &amp; Account Privacy</span>
              </div>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
                Grounded in public medical authorities, private to your account.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                TrialconnectAI’s live AI assistant uses real-time Google Search grounding and
                prioritizes ClinicalTrials.gov, NIH, WHO, MedlinePlus, Mayo Clinic, and PubMed. Your
                clinical profile, saved trials, and chat history stay strictly private to your
                authenticated account.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
              <Link
                to="/assistant"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-teal-800"
              >
                <span>Open AI Assistant</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 whitespace-nowrap transition-colors hover:bg-slate-50"
              >
                Contact Team
              </Link>
            </div>
          </div>
        </ScrollReveal3D>
      </section>
    </div>
  );
}
