import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { DEMO_MONTHLY_PROFILE } from '../data/demoData.js';
import {
  createRainfallApi,
  fetchRainfallApi,
  updateRainfallApi,
} from '../services/api.js';
import StatCard from '../components/StatCard.jsx';
import EmptyState from '../components/EmptyState.jsx';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const SEASON_COLORS = ['#0284c7', '#166534', '#0ea5e9'];

const EMPTY_MONTHS = MONTHS.reduce((acc, m) => ({ ...acc, [m]: '' }), {});

function buildDemoMonthlyMap() {
  return DEMO_MONTHLY_PROFILE.reduce(
    (acc, item) => ({ ...acc, [item.month]: String(item.demoMm) }),
    {}
  );
}

function analyzeRecordLocally(monthlyObj) {
  let totalAnnualMm = 0;
  let highestMonth = { month: 'Jan', mm: -1 };
  let lowestMonth = { month: 'Jan', mm: Infinity };

  for (const m of MONTHS) {
    const val = Number(monthlyObj[m]);
    totalAnnualMm += val;
    if (val > highestMonth.mm) highestMonth = { month: m, mm: val };
    if (val < lowestMonth.mm) lowestMonth = { month: m, mm: val };
  }

  return {
    totalAnnualMm: Number(totalAnnualMm.toFixed(2)),
    averageMonthlyMm: Number((totalAnnualMm / 12).toFixed(2)),
    highestMonth,
    lowestMonth,
  };
}

export default function AnalyticsPage({ calculationResult, rainfallRecord, onSaveRainfallRecord }) {
  const [savedRecords, setSavedRecords] = useState([]);
  const [activeRecord, setActiveRecord] = useState(rainfallRecord || null);
  const [editingId, setEditingId] = useState(null);

  // Form state
  const [locationName, setLocationName] = useState('');
  const [year, setYear] = useState('2025');
  const [sourceType, setSourceType] = useState('user-entered');
  const [monthlyInputs, setMonthlyInputs] = useState(EMPTY_MONTHS);
  const [formErrors, setFormErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Roof parameters synced with Rainwater Calculator (or editable defaults)
  const [roofArea, setRoofArea] = useState(
    calculationResult ? String(calculationResult.roofArea) : '100'
  );
  const [runoffCoeff, setRunoffCoeff] = useState(
    calculationResult ? String(calculationResult.runoffCoefficient) : '0.8'
  );

  useEffect(() => {
    if (calculationResult) {
      setRoofArea(String(calculationResult.roofArea));
      setRunoffCoeff(String(calculationResult.runoffCoefficient));
    }
  }, [calculationResult]);

  useEffect(() => {
    let active = true;
    fetchRainfallApi()
      .then((res) => {
        if (!active) return;
        if (res.records && res.records.length > 0) {
          setSavedRecords(res.records);
          setActiveRecord(res.records[0]);
          onSaveRainfallRecord?.(res.records[0]);
        }
      })
      .catch(() => {
        // Stay in clean empty state if backend has no records yet
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLoadSampleDemo = () => {
    const demoMap = buildDemoMonthlyMap();
    const numericMap = {};
    for (const m of MONTHS) numericMap[m] = Number(demoMap[m]);
    const stats = analyzeRecordLocally(numericMap);

    const demoRecord = {
      id: 'demo-local',
      locationName: 'Sample Reference Station',
      year: 2025,
      sourceType: 'sample-demo',
      monthlyRainfall: numericMap,
      ...stats,
    };

    setLocationName('Sample Reference Station');
    setYear('2025');
    setSourceType('sample-demo');
    setMonthlyInputs(demoMap);
    setEditingId(null);
    setFormErrors({});
    setActiveRecord(demoRecord);
    onSaveRainfallRecord?.(demoRecord);
    setStatusMessage('Loaded clearly labelled Sample / Demo Data (not actual recorded rainfall).');
  };

  const handleClear = () => {
    setLocationName('');
    setYear('2025');
    setSourceType('user-entered');
    setMonthlyInputs(EMPTY_MONTHS);
    setEditingId(null);
    setFormErrors({});
    setActiveRecord(null);
    onSaveRainfallRecord?.(null);
    setStatusMessage('');
  };

  const validateForm = () => {
    const errs = {};
    const y = Number(year);
    if (!year || !Number.isInteger(y) || y < 1900 || y > 2100) {
      errs.year = 'Enter a valid year (1900–2100).';
    }
    const monthErrs = {};
    for (const m of MONTHS) {
      const raw = monthlyInputs[m];
      if (raw === '' || raw === null || raw === undefined) {
        monthErrs[m] = 'Required (0+)';
      } else {
        const num = Number(raw);
        if (!Number.isFinite(num) || num < 0) {
          monthErrs[m] = 'No negative/invalid';
        }
      }
    }
    if (Object.keys(monthErrs).length > 0) {
      errs.months = monthErrs;
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateForm();
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    setFormErrors({});
    setIsLoading(true);
    setStatusMessage('');

    const numericMonthly = {};
    for (const m of MONTHS) numericMonthly[m] = Number(monthlyInputs[m]);

    const payload = {
      locationName: locationName.trim() || 'Unspecified Location',
      year: Number(year),
      sourceType: sourceType === 'sample-demo' ? 'user-entered' : sourceType,
      monthlyRainfall: numericMonthly,
    };

    try {
      const res = editingId
        ? await updateRainfallApi(editingId, payload)
        : await createRainfallApi(payload);

      setActiveRecord(res.record);
      onSaveRainfallRecord?.(res.record);
      setEditingId(res.record.id);
      setSavedRecords((prev) => {
        const exists = prev.some((r) => r.id === res.record.id);
        return exists
          ? prev.map((r) => (r.id === res.record.id ? res.record : r))
          : [res.record, ...prev];
      });
      setStatusMessage(res.message);
    } catch (err) {
      if (err.details && Object.keys(err.details).length > 0) {
        setFormErrors(err.details);
      } else {
        // Graceful local fallback if backend unreachable
        const stats = analyzeRecordLocally(numericMonthly);
        const localRec = {
          id: `local-${Date.now()}`,
          ...payload,
          ...stats,
        };
        setActiveRecord(localRec);
        onSaveRainfallRecord?.(localRec);
        setStatusMessage('Backend unreachable; analytics computed locally for this session.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectSaved = (rec) => {
    setActiveRecord(rec);
    onSaveRainfallRecord?.(rec);
    setEditingId(rec.id !== 'demo-local' ? rec.id : null);
    setLocationName(rec.locationName);
    setYear(String(rec.year));
    setSourceType(rec.sourceType);
    const strMap = {};
    for (const m of MONTHS) strMap[m] = String(rec.monthlyRainfall[m]);
    setMonthlyInputs(strMap);
    setFormErrors({});
  };

  const safeArea = Number(roofArea) > 0 ? Number(roofArea) : 0;
  const safeCoeff =
    Number(runoffCoeff) >= 0.1 && Number(runoffCoeff) <= 1 ? Number(runoffCoeff) : 0.8;

  const chartSeries = activeRecord
    ? MONTHS.map((m) => {
        const mm = Number(activeRecord.monthlyRainfall[m] ?? 0);
        const harvestedLiters = Math.round(safeArea * mm * safeCoeff);
        return {
          month: m,
          rainfallMm: mm,
          harvestedLiters,
        };
      })
    : [];

  const totalHarvestedLiters = chartSeries.reduce((sum, d) => sum + d.harvestedLiters, 0);
  const totalHarvestedKl = Number((totalHarvestedLiters / 1000).toFixed(2));

  const seasonalDistribution = activeRecord
    ? [
        {
          name: 'Pre-Monsoon (Jan–May)',
          mm: ['Jan', 'Feb', 'Mar', 'Apr', 'May'].reduce(
            (s, m) => s + Number(activeRecord.monthlyRainfall[m] || 0),
            0
          ),
        },
        {
          name: 'Monsoon (Jun–Sep)',
          mm: ['Jun', 'Jul', 'Aug', 'Sep'].reduce(
            (s, m) => s + Number(activeRecord.monthlyRainfall[m] || 0),
            0
          ),
        },
        {
          name: 'Post-Monsoon (Oct–Dec)',
          mm: ['Oct', 'Nov', 'Dec'].reduce(
            (s, m) => s + Number(activeRecord.monthlyRainfall[m] || 0),
            0
          ),
        },
      ]
    : [];

  const sourceBadgeText =
    activeRecord?.sourceType === 'sample-demo'
      ? 'Sample / Demo Data (Reference Only)'
      : activeRecord?.sourceType === 'imported'
        ? 'Imported Data'
        : 'User-Entered Data';

  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-emerald-950">Rainfall Analytics</h1>
          <p className="text-sm text-slate-600">
            Analyze 12-month rainfall patterns and estimate monthly rooftop rainwater harvesting
            potential.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSampleDemo}
            className="px-3.5 py-2 rounded-lg border border-sky-300 bg-sky-50 text-sky-800 text-xs font-semibold hover:bg-sky-100 transition-colors"
          >
            Load Sample Demo Data
          </button>
          {activeRecord && (
            <button
              type="button"
              onClick={handleClear}
              className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
            >
              Clear Data
            </button>
          )}
        </div>
      </div>

      {/* Empty State or Analytics Dashboard */}
      {!activeRecord ? (
        <EmptyState
          title="No Rainfall Data Loaded Yet"
          description="Enter 12 monthly rainfall values (Jan–Dec) in the form below, or load clearly labelled Sample Demo Data to preview the analytics charts."
          actionLabel="Load Sample Demo Data"
          onAction={handleLoadSampleDemo}
        />
      ) : (
        <div className="space-y-6">
          {/* Active Dataset Banner */}
          <div className="bg-white rounded-2xl border border-slate-200 px-5 py-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <div className="text-sm">
              <span className="font-bold text-slate-900">
                {activeRecord.locationName} ({activeRecord.year})
              </span>
              <span className="text-slate-500 ml-2 text-xs">
                · Formula: Roof Area ({safeArea} m²) × Rainfall (mm) × Coeff ({safeCoeff})
              </span>
            </div>
            <span
              className={`text-xs font-semibold px-3 py-1 rounded-full border ${
                activeRecord.sourceType === 'sample-demo'
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200'
              }`}
            >
              {sourceBadgeText}
            </span>
          </div>

          {/* Summary Statistic Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard
              title="Total Annual Rainfall"
              value={`${activeRecord.totalAnnualMm.toLocaleString()} mm`}
              subtitle={`Year ${activeRecord.year}`}
              accent="sky"
            />
            <StatCard
              title="Average Monthly Rainfall"
              value={`${activeRecord.averageMonthlyMm} mm`}
              subtitle="Across 12 months"
              accent="emerald"
            />
            <StatCard
              title="Highest Rainfall Month"
              value={`${activeRecord.highestMonth.month} (${activeRecord.highestMonth.mm} mm)`}
              subtitle="Peak monthly rainfall"
              accent="sky"
            />
            <StatCard
              title="Lowest Rainfall Month"
              value={`${activeRecord.lowestMonth.month} (${activeRecord.lowestMonth.mm} mm)`}
              subtitle="Minimum monthly rainfall"
              accent="emerald"
            />
            <StatCard
              title="Total Potential Harvest"
              value={`${totalHarvestedLiters.toLocaleString()} L`}
              subtitle={`${totalHarvestedKl} kL (${safeArea} m² × ${safeCoeff})`}
              accent="sky"
            />
          </div>

          {/* Roof Sync Controls */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-slate-600">
              <strong className="text-slate-900">Roof Parameters for Harvesting Estimates:</strong>{' '}
              {calculationResult
                ? 'Synced from your Rainwater Calculator.'
                : 'Using default planning assumptions (editable below).'}
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="flex items-center gap-1.5">
                <span className="text-slate-600 font-medium">Roof Area (m²):</span>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={roofArea}
                  onChange={(e) => setRoofArea(e.target.value)}
                  className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
              </label>
              <label className="flex items-center gap-1.5">
                <span className="text-slate-600 font-medium">Runoff Coeff:</span>
                <input
                  type="number"
                  min="0.1"
                  max="1"
                  step="0.01"
                  value={runoffCoeff}
                  onChange={(e) => setRunoffCoeff(e.target.value)}
                  className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
              </label>
            </div>
          </div>

          {/* Chart 1: Monthly Rainfall Bar Chart */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                1. Monthly Rainfall Distribution (mm)
              </h2>
              <p className="text-xs text-slate-600">
                Comparison of rainfall across all 12 months in millimetres.
              </p>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartSeries} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#475569' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#475569' }} unit=" mm" />
                  <Tooltip
                    formatter={(value) => [`${value} mm`, 'Monthly Rainfall']}
                    contentStyle={{ borderRadius: '0.75rem', borderColor: '#cbd5e1', fontSize: '12px' }}
                  />
                  <Legend />
                  <Bar
                    dataKey="rainfallMm"
                    name="Rainfall (mm)"
                    fill="#0284c7"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 2: Monthly Harvesting Potential Line Chart */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  2. Monthly Harvesting Potential (Litres)
                </h2>
                <p className="text-xs text-slate-600">
                  Estimated collection for {safeArea} m² roof at {safeCoeff} coefficient.
                </p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartSeries} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#475569' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
                    <Tooltip
                      formatter={(value) => [`${Number(value).toLocaleString()} L`, 'Potential Harvest']}
                      contentStyle={{ borderRadius: '0.75rem', borderColor: '#cbd5e1', fontSize: '12px' }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="harvestedLiters"
                      name="Harvested Water (L)"
                      stroke="#166534"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: '#166534' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Chart 3: Seasonal Rainfall Distribution */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  3. Seasonal Rainfall Distribution
                </h2>
                <p className="text-xs text-slate-600">
                  Share of annual rainfall across Pre-Monsoon, Monsoon, and Post-Monsoon periods.
                </p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={seasonalDistribution}
                      dataKey="mm"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={82}
                      paddingAngle={3}
                    >
                      {seasonalDistribution.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={SEASON_COLORS[idx % SEASON_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => [`${value} mm`, 'Seasonal Total']}
                      contentStyle={{ borderRadius: '0.75rem', borderColor: '#cbd5e1', fontSize: '12px' }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* Rainfall Data Entry & Update Section */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-emerald-950">
              {editingId ? 'Update Monthly Rainfall Record' : 'Enter Monthly Rainfall Data (Jan–Dec)'}
            </h2>
            <p className="text-xs text-slate-600">
              Enter your own local measurements or imported figures in millimetres (mm). Zero is allowed for dry months.
            </p>
          </div>

          {savedRecords.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium">Saved Records:</span>
              {savedRecords.map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => handleSelectSaved(rec)}
                  className={`px-2.5 py-1 rounded-lg border font-medium ${
                    activeRecord?.id === rec.id
                      ? 'bg-emerald-800 text-white border-emerald-800'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {rec.locationName} ({rec.year})
                </button>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="rain-loc" className="block text-xs font-medium text-slate-700">
                Location Name (Optional)
              </label>
              <input
                id="rain-loc"
                type="text"
                placeholder="e.g., Bengaluru Ward 12"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="rain-year" className="block text-xs font-medium text-slate-700">
                Year
              </label>
              <input
                id="rain-year"
                type="number"
                min="1900"
                max="2100"
                step="1"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
              />
              {formErrors.year && (
                <p className="mt-1 text-xs text-rose-600">{formErrors.year}</p>
              )}
            </div>

            <div>
              <label htmlFor="rain-source" className="block text-xs font-medium text-slate-700">
                Data Source Label
              </label>
              <select
                id="rain-source"
                value={sourceType === 'sample-demo' ? 'user-entered' : sourceType}
                onChange={(e) => setSourceType(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-emerald-700 focus:outline-none"
              >
                <option value="user-entered">User-Entered Data</option>
                <option value="imported">Imported Data</option>
              </select>
            </div>
          </div>

          {/* 12 Monthly Inputs */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {MONTHS.map((m) => (
              <div key={m}>
                <label htmlFor={`month-${m}`} className="block text-xs font-semibold text-slate-700">
                  {m} (mm)
                </label>
                <input
                  id={`month-${m}`}
                  type="number"
                  min="0"
                  step="any"
                  placeholder="0"
                  value={monthlyInputs[m]}
                  onChange={(e) =>
                    setMonthlyInputs((prev) => ({ ...prev, [m]: e.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
                />
                {formErrors.months?.[m] && (
                  <p className="mt-0.5 text-[11px] text-rose-600">{formErrors.months[m]}</p>
                )}
              </div>
            ))}
          </div>

          {statusMessage && (
            <p className="text-xs font-medium text-sky-900 bg-sky-50 border border-sky-200 rounded-lg px-3.5 py-2.5">
              {statusMessage}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2.5 rounded-lg bg-emerald-800 text-white text-sm font-semibold hover:bg-emerald-900 disabled:opacity-60 transition-colors"
            >
              {isLoading
                ? 'Saving...'
                : editingId
                  ? 'Update Rainfall Analytics'
                  : 'Save & Analyze Rainfall'}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              Reset Form
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
