import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { estimateStorageApi } from '../services/api.js';
import {
  calculateStorageDemand,
  validateStorageInputs,
} from '../utils/rwhCalculations.js';
import StatCard from '../components/StatCard.jsx';
import EmptyState from '../components/EmptyState.jsx';

const HOUSEHOLD_TYPES = [
  'Individual house',
  'Apartment',
  'Hostel',
  'School',
  'Other',
];

const CONSERVATION_TIPS = [
  'Install low-flow aerators on taps and dual-flush cisterns to reduce daily per-person demand.',
  'Use harvested rainwater for non-potable tasks such as gardening, floor cleaning, and vehicle washing.',
  'Fix dripping taps and leaking toilet valves promptly—small leaks waste hundreds of litres per month.',
];

const DEFAULT_ENGINEERING_FACTORS = [
  'Rainfall frequency and seasonal distribution',
  'Effective rooftop catchment area',
  'Rainwater collection and filtration efficiency',
  'Available space and tank geometry',
  'Overflow and first-flush diversion arrangements',
  'Day-to-day household demand variation',
  'Local structural and civil engineering requirements',
];

export default function StorageEstimatorPage({
  storageResult,
  calculationResult,
  onSaveStorage,
}) {
  const [householdType, setHouseholdType] = useState(
    storageResult?.householdType || 'Individual house'
  );
  const [people, setPeople] = useState(storageResult ? String(storageResult.people) : '4');
  const [dailyDemandPerPerson, setDailyDemandPerPerson] = useState(
    storageResult ? String(storageResult.dailyDemandPerPerson) : '40'
  );
  const [storageDays, setStorageDays] = useState(
    storageResult ? String(storageResult.storageDays) : '7'
  );
  const [additionalDailyDemandL, setAdditionalDailyDemandL] = useState(
    storageResult?.additionalDailyDemandL ? String(storageResult.additionalDailyDemandL) : ''
  );
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');

    const validationErrors = validateStorageInputs({
      people,
      dailyDemandPerPerson,
      storageDays,
      additionalDailyDemandL,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsLoading(true);

    const payload = {
      householdType,
      people: Number(people),
      dailyDemandPerPersonL: Number(dailyDemandPerPerson),
      storageDays: Number(storageDays),
      additionalDailyDemandL:
        additionalDailyDemandL !== '' ? Number(additionalDailyDemandL) : 0,
    };

    try {
      const apiRes = await estimateStorageApi(payload);
      onSaveStorage({
        ...apiRes,
        dailyDemandPerPerson: apiRes.dailyDemandPerPersonL,
        dailyHouseholdDemand: apiRes.dailyHouseholdDemandL,
        totalDemandLiters: apiRes.totalStorageDemandL,
        recommendedTankCubicMeters: apiRes.totalStorageDemandKl,
        source: 'api',
      });
    } catch (err) {
      if (err.details && Object.keys(err.details).length > 0) {
        setErrors(err.details);
      } else {
        const localRes = calculateStorageDemand({
          people: payload.people,
          dailyDemandPerPerson: payload.dailyDemandPerPersonL,
          storageDays: payload.storageDays,
          additionalDailyDemandL: payload.additionalDailyDemandL,
          householdType: payload.householdType,
        });
        onSaveStorage({
          ...localRes,
          planningIndicator: {
            tier:
              localRes.totalDemandLiters <= 2000
                ? 'Compact Storage (<= 2 kL)'
                : localRes.totalDemandLiters <= 10000
                  ? 'Standard Residential Storage (2–10 kL)'
                  : 'Large / Sump Storage (> 10 kL)',
            summary: 'Calculated locally (backend API unreachable).',
          },
          planningLimitations: DEFAULT_ENGINEERING_FACTORS,
          source: 'local',
        });
        setApiError('Backend API was unreachable; computed locally.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setHouseholdType('Individual house');
    setPeople('');
    setDailyDemandPerPerson('');
    setStorageDays('');
    setAdditionalDailyDemandL('');
    setErrors({});
    setApiError('');
  };

  const harvestLiters = calculationResult
    ? calculationResult.harvestedLiters ?? calculationResult.annualLiters
    : null;
  const harvestKl = calculationResult
    ? calculationResult.kilolitres ?? calculationResult.annualCubicMeters
    : null;

  const comparisonChartData = storageResult
    ? [
        {
          name: 'Daily Demand',
          liters: storageResult.dailyHouseholdDemand,
        },
        {
          name: `${storageResult.storageDays}-Day Storage Demand`,
          liters: storageResult.totalDemandLiters,
        },
        ...(harvestLiters !== null
          ? [
              {
                name: `Harvest Potential (${calculationResult.rainfallPeriod || 'Annual'})`,
                liters: harvestLiters,
              },
            ]
          : []),
      ]
    : [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-emerald-950">
          Household Water Storage Estimator
        </h1>
        <p className="text-sm text-slate-600">
          Estimate daily household water demand and preliminary storage capacity for a selected
          number of days.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4"
        >
          <div>
            <label htmlFor="householdType" className="block text-sm font-medium text-slate-800">
              Household / Building Type
            </label>
            <select
              id="householdType"
              value={householdType}
              onChange={(e) => setHouseholdType(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
            >
              {HOUSEHOLD_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="people" className="block text-sm font-medium text-slate-800">
              Number of Household Members
            </label>
            <input
              id="people"
              type="number"
              min="1"
              step="1"
              placeholder="e.g., 4"
              value={people}
              onChange={(e) => setPeople(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
            />
            {errors.people && <p className="mt-1 text-xs text-rose-600">{errors.people}</p>}
          </div>

          <div>
            <label
              htmlFor="dailyDemand"
              className="block text-sm font-medium text-slate-800"
            >
              Daily Water Requirement per Person (Litres/day)
            </label>
            <input
              id="dailyDemand"
              type="number"
              min="1"
              step="any"
              placeholder="e.g., 40"
              value={dailyDemandPerPerson}
              onChange={(e) => setDailyDemandPerPerson(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Planning assumption entered by you (not a measured consumption value).
            </p>
            {errors.dailyDemandPerPerson && (
              <p className="mt-1 text-xs text-rose-600">{errors.dailyDemandPerPerson}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="storageDays"
              className="block text-sm font-medium text-slate-800"
            >
              Number of Storage Days
            </label>
            <input
              id="storageDays"
              type="number"
              min="1"
              step="1"
              placeholder="e.g., 7"
              value={storageDays}
              onChange={(e) => setStorageDays(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
            />
            {errors.storageDays && (
              <p className="mt-1 text-xs text-rose-600">{errors.storageDays}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="additionalDemand"
              className="block text-sm font-medium text-slate-800"
            >
              Optional Additional Daily Water Requirement (Litres/day)
            </label>
            <input
              id="additionalDemand"
              type="number"
              min="0"
              step="any"
              placeholder="Optional (e.g., 50 for gardening)"
              value={additionalDailyDemandL}
              onChange={(e) => setAdditionalDailyDemandL(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
            />
            {errors.additionalDailyDemandL && (
              <p className="mt-1 text-xs text-rose-600">{errors.additionalDailyDemandL}</p>
            )}
          </div>

          {apiError && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              {apiError}
            </p>
          )}

          <div className="pt-1 flex items-center gap-3">
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-800 text-white text-sm font-semibold hover:bg-emerald-900 disabled:opacity-60 transition-colors"
            >
              {isLoading ? (
                <>
                  <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                  Calculating...
                </>
              ) : (
                'Calculate Storage'
              )}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              Reset
            </button>
          </div>
        </form>

        {/* Result Dashboard */}
        <div className="lg:col-span-7 space-y-5">
          {!storageResult ? (
            <EmptyState
              title="Estimate Your Household Storage Demand"
              description="Enter household members, daily water requirement per person, and storage days to compute preliminary storage demand."
            />
          ) : (
            <div className="space-y-5">
              {/* Primary KPI Cards (Litres & Kilolitres) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <StatCard
                  title="Daily Household Demand"
                  value={`${storageResult.dailyHouseholdDemand.toLocaleString()} L`}
                  subtitle={`${storageResult.dailyHouseholdDemandKl ?? (storageResult.dailyHouseholdDemand / 1000).toFixed(3)} kL/day · ${storageResult.householdType || 'Individual house'}`}
                  accent="emerald"
                  badge={storageResult.source === 'api' ? 'API' : undefined}
                />
                <StatCard
                  title={`Storage Demand (${storageResult.storageDays} Days)`}
                  value={`${storageResult.totalDemandLiters.toLocaleString()} L`}
                  subtitle={`${storageResult.recommendedTankCubicMeters} kL (m³) required`}
                  accent="sky"
                />
                <StatCard
                  title="Harvesting Potential"
                  value={
                    harvestLiters !== null
                      ? `${harvestLiters.toLocaleString()} L`
                      : 'Not Calculated'
                  }
                  subtitle={
                    harvestKl !== null
                      ? `${harvestKl} kL (${calculationResult.rainfallPeriod || 'Annual'})`
                      : 'Run Calculator to compare'
                  }
                  accent="emerald"
                />
              </div>

              {/* Step-by-Step Calculation */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
                <h2 className="text-base font-bold text-slate-900">
                  Step-by-Step Calculation
                </h2>
                <div className="text-xs font-mono bg-slate-100 text-slate-800 rounded-lg px-4 py-2.5">
                  Total Water Demand (Litres) = Number of People × Daily Requirement × Storage Days
                </div>
                <ul className="space-y-2 text-sm text-slate-700 bg-emerald-50/60 border border-emerald-200 rounded-xl p-4">
                  {(storageResult.calculationSteps || []).map((step) => (
                    <li key={step} className="font-medium">
                      {step}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Harvesting Potential Comparison Chart */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Demand vs. Harvesting Potential Comparison (Litres)
                    </h2>
                    <p className="text-xs text-slate-600">
                      Preliminary comparison between household demand and estimated rooftop collection.
                    </p>
                  </div>
                  {harvestLiters === null && (
                    <Link
                      to="/calculator"
                      className="text-xs font-semibold text-sky-700 hover:underline"
                    >
                      Run Rainwater Calculator →
                    </Link>
                  )}
                </div>

                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={comparisonChartData}
                      margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
                      <Tooltip
                        formatter={(value) => [
                          `${Number(value).toLocaleString()} L (${(Number(value) / 1000).toFixed(2)} kL)`,
                          'Volume',
                        ]}
                        contentStyle={{
                          borderRadius: '0.75rem',
                          borderColor: '#cbd5e1',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="liters" fill="#0284c7" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2.5">
                  <strong>Preliminary Comparison Note:</strong> Annual harvesting potential is
                  not equal to water continuously available in a storage tank and does not
                  guarantee year-round household water sufficiency without accounting for
                  rainfall distribution and tank capacity.
                </p>
              </div>

              {/* Preliminary Storage Planning Indicator & Engineering Limitations */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-slate-900">
                    Preliminary Storage Planning Indicator
                  </h2>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-sky-50 text-sky-900 border border-sky-200">
                    {storageResult.planningIndicator?.tier ||
                      `${storageResult.recommendedTankCubicMeters} kL Indicator`}
                  </span>
                </div>
                <p className="text-sm text-slate-600">
                  {storageResult.planningIndicator?.summary}
                </p>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
                  <p className="text-xs font-bold text-slate-800">
                    Important: Not a Certified Engineering Design. Final tank sizing must also
                    consider:
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-600 list-disc pl-4">
                    {(storageResult.planningLimitations || DEFAULT_ENGINEERING_FACTORS).map(
                      (factor) => (
                        <li key={factor}>{factor}</li>
                      )
                    )}
                  </ul>
                </div>
              </div>

              {/* Water Conservation Tips */}
              <div className="bg-emerald-50/70 rounded-2xl border border-emerald-200 p-6 space-y-2.5">
                <h2 className="text-base font-bold text-emerald-950">
                  Water Conservation Tips
                </h2>
                <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                  {CONSERVATION_TIPS.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
