import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { fetchFeedbackStatsApi, submitFeedbackApi } from '../services/api.js';
import StatCard from '../components/StatCard.jsx';
import EmptyState from '../components/EmptyState.jsx';

const INITIAL_FORM = {
  respondentCategory: '',
  locality: '',
  buildingType: '',
  q1Familiar: '',
  q2HasSystem: '',
  q3MainSource: '',
  q4AwareBenefits: '',
  q5Shortages: '',
  q6ConsiderInstall: '',
  q7BiggestConcern: '',
  q8JoinCampaign: '',
  q9Importance: '',
  suggestions: '',
  consentGiven: false,
};

const SECTION_B_QUESTIONS = [
  {
    key: 'q1Familiar',
    label: '1. Are you familiar with rainwater harvesting?',
    options: ['Yes', 'No', 'Heard about it but do not know much'],
  },
  {
    key: 'q2HasSystem',
    label: '2. Does your building currently have a rainwater harvesting system?',
    options: ['Yes', 'No', 'Not sure'],
  },
  {
    key: 'q3MainSource',
    label: '3. What is your main source of water?',
    options: [
      'Municipal supply',
      'Borewell',
      'Tanker water',
      'Rainwater harvesting',
      'Other',
    ],
  },
  {
    key: 'q4AwareBenefits',
    label: '4. Are you aware of the benefits of rainwater harvesting?',
    options: ['Yes', 'No', 'Somewhat'],
  },
  {
    key: 'q5Shortages',
    label: '5. Have you experienced water shortages in your area?',
    options: ['Frequently', 'Sometimes', 'Never'],
  },
];

const SECTION_C_QUESTIONS = [
  {
    key: 'q6ConsiderInstall',
    label: '6. Would you consider installing a rainwater harvesting system?',
    options: ['Yes', 'No', 'Maybe'],
  },
  {
    key: 'q7BiggestConcern',
    label: '7. What is your biggest concern about installing one?',
    options: [
      'Installation cost',
      'Maintenance',
      'Lack of space',
      'Lack of information',
      'Other',
    ],
  },
  {
    key: 'q8JoinCampaign',
    label: '8. Would you participate in a community water conservation campaign?',
    options: ['Yes', 'No', 'Maybe'],
  },
  {
    key: 'q9Importance',
    label: '9. How important is rainwater harvesting for sustainable water management?',
    options: ['Very important', 'Important', 'Somewhat important', 'Not important'],
  },
];

export default function CommunityFeedbackPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const loadStats = async () => {
    try {
      const res = await fetchFeedbackStatsApi();
      setStats(res.stats);
    } catch {
      setStats(null);
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const validateForm = () => {
    const errs = {};
    if (!form.respondentCategory) errs.respondentCategory = 'Please select a respondent category.';
    if (!form.buildingType) errs.buildingType = 'Please select a building type.';
    for (const q of [...SECTION_B_QUESTIONS, ...SECTION_C_QUESTIONS]) {
      if (!form[q.key]) errs[q.key] = 'Please select an option.';
    }
    if (!form.consentGiven) {
      errs.consentGiven = 'Please confirm consent before submitting.';
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitSuccess('');
    setSubmitError('');

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const payload = {
      respondentCategory: form.respondentCategory,
      locality: form.locality.trim(),
      buildingType: form.buildingType,
      answers: {
        q1Familiar: form.q1Familiar,
        q2HasSystem: form.q2HasSystem,
        q3MainSource: form.q3MainSource,
        q4AwareBenefits: form.q4AwareBenefits,
        q5Shortages: form.q5Shortages,
        q6ConsiderInstall: form.q6ConsiderInstall,
        q7BiggestConcern: form.q7BiggestConcern,
        q8JoinCampaign: form.q8JoinCampaign,
        q9Importance: form.q9Importance,
      },
      suggestions: form.suggestions.trim(),
      consentGiven: form.consentGiven,
    };

    try {
      const res = await submitFeedbackApi(payload);
      setSubmitSuccess(res.message);
      setForm(INITIAL_FORM);
      await loadStats();
    } catch (err) {
      if (err.details && Object.keys(err.details).length > 0) {
        setErrors(err.details);
      }
      setSubmitError(err.message || 'Unable to submit survey right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setSubmitSuccess('');
    setSubmitError('');
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-emerald-950">Community Feedback</h1>
        <p className="text-sm text-slate-600 max-w-3xl">
          Help us understand local water challenges, rainwater harvesting awareness, and
          adoption barriers in your community. Your anonymous responses directly guide
          educational outreach under the JALRAKSHA VTU Community Project.
        </p>
      </div>

      {/* Privacy Notice */}
      <div className="rounded-2xl bg-sky-50/70 border border-sky-200 p-4 sm:p-5 text-xs sm:text-sm text-sky-950 space-y-1">
        <p className="font-bold">Privacy &amp; Responsible Data Collection</p>
        <p>
          We do not collect names, phone numbers, email addresses, or precise home addresses.
          Only aggregate survey statistics are displayed publicly; individual responses are
          not exposed.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Survey Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6"
        >
          {/* Section A */}
          <div className="space-y-4">
            <h2 className="text-base font-bold text-emerald-900 border-b border-slate-200 pb-2">
              Section A – Basic Information
            </h2>

            <div>
              <label htmlFor="resp-cat" className="block text-sm font-medium text-slate-800">
                Respondent Category <span className="text-rose-600">*</span>
              </label>
              <select
                id="resp-cat"
                value={form.respondentCategory}
                onChange={(e) => updateField('respondentCategory', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm bg-white focus:border-emerald-700 focus:outline-none"
              >
                <option value="">Select category...</option>
                <option value="Student">Student</option>
                <option value="Household">Household</option>
                <option value="Working Professional">Working Professional</option>
                <option value="Other">Other</option>
              </select>
              {errors.respondentCategory && (
                <p className="mt-1 text-xs text-rose-600">{errors.respondentCategory}</p>
              )}
            </div>

            <div>
              <label htmlFor="resp-loc" className="block text-sm font-medium text-slate-800">
                Area or Locality (Optional)
              </label>
              <input
                id="resp-loc"
                type="text"
                placeholder="e.g., Jayanagar / Ward 12"
                value={form.locality}
                onChange={(e) => updateField('locality', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="bldg-type" className="block text-sm font-medium text-slate-800">
                Building Type <span className="text-rose-600">*</span>
              </label>
              <select
                id="bldg-type"
                value={form.buildingType}
                onChange={(e) => updateField('buildingType', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm bg-white focus:border-emerald-700 focus:outline-none"
              >
                <option value="">Select building type...</option>
                <option value="Individual House">Individual House</option>
                <option value="Apartment">Apartment</option>
                <option value="College">College</option>
                <option value="Office">Office</option>
                <option value="Other">Other</option>
              </select>
              {errors.buildingType && (
                <p className="mt-1 text-xs text-rose-600">{errors.buildingType}</p>
              )}
            </div>
          </div>

          {/* Section B */}
          <div className="space-y-4">
            <h2 className="text-base font-bold text-emerald-900 border-b border-slate-200 pb-2">
              Section B – Water Usage and Awareness
            </h2>

            {SECTION_B_QUESTIONS.map((q) => (
              <div key={q.key}>
                <label htmlFor={q.key} className="block text-sm font-medium text-slate-800">
                  {q.label} <span className="text-rose-600">*</span>
                </label>
                <select
                  id={q.key}
                  value={form[q.key]}
                  onChange={(e) => updateField(q.key, e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm bg-white focus:border-emerald-700 focus:outline-none"
                >
                  <option value="">Choose an answer...</option>
                  {q.options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                {errors[q.key] && (
                  <p className="mt-1 text-xs text-rose-600">{errors[q.key]}</p>
                )}
              </div>
            ))}
          </div>

          {/* Section C */}
          <div className="space-y-4">
            <h2 className="text-base font-bold text-emerald-900 border-b border-slate-200 pb-2">
              Section C – Adoption and Interest
            </h2>

            {SECTION_C_QUESTIONS.map((q) => (
              <div key={q.key}>
                <label htmlFor={q.key} className="block text-sm font-medium text-slate-800">
                  {q.label} <span className="text-rose-600">*</span>
                </label>
                <select
                  id={q.key}
                  value={form[q.key]}
                  onChange={(e) => updateField(q.key, e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm bg-white focus:border-emerald-700 focus:outline-none"
                >
                  <option value="">Choose an answer...</option>
                  {q.options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                {errors[q.key] && (
                  <p className="mt-1 text-xs text-rose-600">{errors[q.key]}</p>
                )}
              </div>
            ))}

            <div>
              <label htmlFor="suggestions" className="block text-sm font-medium text-slate-800">
                10. Additional Suggestions or Feedback (Optional)
              </label>
              <textarea
                id="suggestions"
                rows={3}
                placeholder="Share any ideas or questions about rainwater harvesting..."
                value={form.suggestions}
                onChange={(e) => updateField('suggestions', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
              />
            </div>
          </div>

          {/* Consent Checkbox */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1">
            <label className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.consentGiven}
                onChange={(e) => updateField('consentGiven', e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-800 focus:ring-emerald-700"
              />
              <span>
                I consent to my anonymous survey responses being used in aggregate for
                JALRAKSHA community water awareness analysis.
              </span>
            </label>
            {errors.consentGiven && (
              <p className="text-xs text-rose-600">{errors.consentGiven}</p>
            )}
          </div>

          {submitSuccess && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm font-medium text-emerald-900">
              {submitSuccess}
            </div>
          )}
          {submitError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm font-medium text-rose-800">
              {submitError}
            </div>
          )}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-4 py-2.5 rounded-lg bg-emerald-800 text-white text-sm font-semibold hover:bg-emerald-900 disabled:opacity-60 transition-colors"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Survey'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              Reset Form
            </button>
          </div>
        </form>

        {/* Community Statistics Dashboard */}
        <div className="lg:col-span-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-emerald-950">
                Community Survey Statistics
              </h2>
              <p className="text-xs text-slate-600">
                Calculated exclusively from actual submitted survey responses.
              </p>
            </div>
          </div>

          {statsLoading ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              Loading survey statistics...
            </div>
          ) : !stats || stats.totalResponses === 0 ? (
            <EmptyState
              title="No Survey Responses Recorded Yet"
              description="Submit the first anonymous survey on the left to see live aggregate community awareness, adoption interest, and water source charts."
            />
          ) : (
            <div className="space-y-5">
              {/* Aggregate KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <StatCard
                  title="Total Survey Responses"
                  value={`${stats.totalResponses}`}
                  subtitle="Actual submitted responses"
                  accent="emerald"
                />
                <StatCard
                  title="Familiar with RWH"
                  value={`${stats.awarePct}% (${stats.awareCount}/${stats.totalResponses})`}
                  subtitle="Answered 'Yes' to familiarity"
                  accent="sky"
                />
                <StatCard
                  title="Interested in Installing"
                  value={`${stats.interestedPct}% (${stats.interestedCount}/${stats.totalResponses})`}
                  subtitle="Answered 'Yes' to installation"
                  accent="emerald"
                />
                <StatCard
                  title="Reporting Water Shortages"
                  value={`${stats.shortagePct}% (${stats.shortageCount}/${stats.totalResponses})`}
                  subtitle="Frequently or Sometimes"
                  accent="sky"
                />
                <StatCard
                  title="Willing to Join Campaigns"
                  value={`${stats.campaignWillingPct}% (${stats.campaignWillingCount}/${stats.totalResponses})`}
                  subtitle="Community awareness interest"
                  accent="emerald"
                />
                <StatCard
                  title="Most Common Concern"
                  value={stats.mostCommonConcern || '—'}
                  subtitle="Top reported barrier"
                  accent="sky"
                />
              </div>

              {/* 4 Aggregate Charts */}
              {[
                {
                  title: 'Awareness Distribution (Q1)',
                  data: stats.awarenessDistribution,
                  color: '#0284c7',
                },
                {
                  title: 'Adoption Interest (Q6)',
                  data: stats.adoptionDistribution,
                  color: '#166534',
                },
                {
                  title: 'Main Water Source (Q3)',
                  data: stats.waterSourceDistribution,
                  color: '#0ea5e9',
                },
                {
                  title: 'Installation Concerns (Q7)',
                  data: stats.concernDistribution,
                  color: '#15803d',
                },
              ].map((chart) => (
                <section
                  key={chart.title}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2"
                >
                  <h3 className="text-sm font-bold text-slate-900">{chart.title}</h3>
                  <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={chart.data}
                        margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#475569' }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                        <Tooltip
                          formatter={(v) => [`${v} responses`, 'Count']}
                          contentStyle={{
                            borderRadius: '0.75rem',
                            borderColor: '#cbd5e1',
                            fontSize: '12px',
                          }}
                        />
                        <Bar dataKey="count" fill={chart.color} radius={[5, 5, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </section>
              ))}

              <p className="text-xs text-slate-500">
                Note: Survey results reflect only submitted responses ({stats.totalResponses} total)
                and do not represent the entire community.
              </p>
            </div>
          )}

          {/* Restricted Admin Management Notice */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900">
              Feedback Management &amp; CSV Export (Admin Restricted)
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Individual survey suggestions and raw CSV exports (
              <code className="text-[11px]">JALRAKSHA_Community_Survey_Responses.csv</code>
              ) are intentionally not exposed publicly to protect respondent privacy. Role-based
              administrator access is planned as a future enhancement.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
