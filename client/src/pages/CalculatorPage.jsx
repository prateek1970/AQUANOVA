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
import { RAINFALL_PERIODS, RUNOFF_PRESETS } from '../data/demoData.js';
import { calculateRainwaterApi } from '../services/api.js';
import {
  calculateHarvestingPotential,
  validateCalculatorInputs,
} from '../utils/rwhCalculations.js';
import StatCard from '../components/StatCard.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function CalculatorPage({
  calculationResult,
  calculationHistory,
  onSaveCalculation,
  onClearHistory,
}) {
  const [inputMode, setInputMode] = useState('dimensions'); // 'dimensions' | 'direct'
  const [roofLength, setRoofLength] = useState('');
  const [roofWidth, setRoofWidth] = useState('');
  const [directRoofArea, setDirectRoofArea] = useState(
    calculationResult ? String(calculationResult.roofArea) : ''
  );
  const [rainfallMm, setRainfallMm] = useState(
    calculationResult ? String(calculationResult.rainfallMm) : ''
  );
  const [rainfallPeriod, setRainfallPeriod] = useState(
    calculationResult?.rainfallPeriod || 'Annual'
  );
  const [selectedMaterial, setSelectedMaterial] = useState('concrete');
  const [runoffCoefficient, setRunoffCoefficient] = useState(
    calculationResult ? String(calculationResult.runoffCoefficient) : '0.8'
  );

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const computedArea =
    inputMode === 'dimensions'
      ? roofLength !== '' &&
        roofWidth !== '' &&
        Number(roofLength) > 0 &&
        Number(roofWidth) > 0
        ? Number((Number(roofLength) * Number(roofWidth)).toFixed(2))
        : ''
      : directRoofArea;

  const activePeriod =
    RAINFALL_PERIODS.find((p) => p.id === rainfallPeriod) || RAINFALL_PERIODS[0];

  const handleMaterialSelect = (preset) => {
    setSelectedMaterial(preset.id);
    setRunoffCoefficient(String(preset.coefficient));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');

    const validationErrors = validateCalculatorInputs({
      inputMode,
      roofLength,
      roofWidth,
      roofArea: computedArea,
      rainfallMm,
      runoffCoefficient,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsLoading(true);

    const materialObj = RUNOFF_PRESETS.find((p) => p.id === selectedMaterial);
    const roofMaterialLabel = materialObj ? materialObj.label : 'Other';

    const payload = {
      roofLength: inputMode === 'dimensions' ? Number(roofLength) : null,
      roofWidth: inputMode === 'dimensions' ? Number(roofWidth) : null,
      roofArea: Number(computedArea),
      rainfallMm: Number(rainfallMm),
      rainfallPeriod,
      roofMaterial: roofMaterialLabel,
      runoffCoefficient: Number(runoffCoefficient),
    };

    try {
      const apiResult = await calculateRainwaterApi(payload);
      onSaveCalculation({
        ...apiResult,
        annualLiters: apiResult.harvestedLiters,
        annualCubicMeters: apiResult.kilolitres,
        roofTypeLabel: apiResult.roofMaterial,
        periodLabel: apiResult.rainfallPeriod,
        source: 'api',
      });
    } catch (err) {
      // If backend validation rejected it, show backend field errors
      if (err.details && Object.keys(err.details).length > 0) {
        setErrors(err.details);
      } else {
        // Fallback to local calculation if backend server is unreachable
        const localResult = calculateHarvestingPotential({
          roofArea: payload.roofArea,
          rainfallMm: payload.rainfallMm,
          runoffCoefficient: payload.runoffCoefficient,
          roofTypeLabel: roofMaterialLabel,
          rainfallPeriod,
        });
        onSaveCalculation({
          ...localResult,
          roofLength: payload.roofLength,
          roofWidth: payload.roofWidth,
          recommendations: [
            'Calculated locally (backend API unreachable). Verify server connection for persistence.',
          ],
          source: 'local',
        });
        setApiError('Backend API was unreachable; computed locally.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setRoofLength('');
    setRoofWidth('');
    setDirectRoofArea('');
    setRainfallMm('');
    setRainfallPeriod('Annual');
    setSelectedMaterial('concrete');
    setRunoffCoefficient('0.8');
    setErrors({});
    setApiError('');
  };

  const visualChartData = calculationResult
    ? [
        {
          label: 'Total Rainfall on Roof',
          liters: Math.round(calculationResult.roofArea * calculationResult.rainfallMm),
        },
        {
          label: 'Harvested Water',
          liters: calculationResult.harvestedLiters ?? calculationResult.annualLiters,
        },
      ]
    : [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-emerald-950">
          Rainwater Harvesting Calculator
        </h1>
        <p className="text-sm text-slate-600">
          Compute rooftop rainwater harvesting potential using roof dimensions or direct area,
          local rainfall, and surface runoff coefficient.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5"
        >
          {/* Mode Toggle: Dimensions vs Direct Area */}
          <div className="space-y-2">
            <span className="block text-sm font-medium text-slate-800">
              Roof Area Input Method
            </span>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100">
              <button
                type="button"
                onClick={() => {
                  setInputMode('dimensions');
                  setErrors({});
                }}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
                  inputMode === 'dimensions'
                    ? 'bg-white text-emerald-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                By Dimensions (L × W)
              </button>
              <button
                type="button"
                onClick={() => {
                  setInputMode('direct');
                  setErrors({});
                }}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
                  inputMode === 'direct'
                    ? 'bg-white text-emerald-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Direct Roof Area (m²)
              </button>
            </div>
          </div>

          {inputMode === 'dimensions' ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="roofLength" className="block text-xs font-medium text-slate-700">
                    Roof Length (m)
                  </label>
                  <input
                    id="roofLength"
                    type="number"
                    min="0"
                    step="any"
                    placeholder="e.g., 10"
                    value={roofLength}
                    onChange={(e) => setRoofLength(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                  />
                  {errors.roofLength && (
                    <p className="mt-1 text-xs text-rose-600">{errors.roofLength}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="roofWidth" className="block text-xs font-medium text-slate-700">
                    Roof Width (m)
                  </label>
                  <input
                    id="roofWidth"
                    type="number"
                    min="0"
                    step="any"
                    placeholder="e.g., 10"
                    value={roofWidth}
                    onChange={(e) => setRoofWidth(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                  />
                  {errors.roofWidth && (
                    <p className="mt-1 text-xs text-rose-600">{errors.roofWidth}</p>
                  )}
                </div>
              </div>

              <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 px-3.5 py-2.5 flex items-center justify-between text-xs">
                <span className="text-emerald-900 font-medium">Calculated Roof Area:</span>
                <span className="font-bold text-emerald-950">
                  {computedArea !== '' ? `${computedArea} m²` : 'Enter length & width'}
                </span>
              </div>
            </div>
          ) : (
            <div>
              <label htmlFor="directRoofArea" className="block text-sm font-medium text-slate-800">
                Roof Area (m²)
              </label>
              <input
                id="directRoofArea"
                type="number"
                min="0"
                step="any"
                placeholder="e.g., 100"
                value={directRoofArea}
                onChange={(e) => setDirectRoofArea(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Total horizontal catchment area of the roof in square metres.
              </p>
              {errors.roofArea && (
                <p className="mt-1 text-xs text-rose-600">{errors.roofArea}</p>
              )}
            </div>
          )}

          {/* Rainfall Period & Amount */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="rainfallPeriod" className="block text-xs font-medium text-slate-700">
                Rainfall Period
              </label>
              <select
                id="rainfallPeriod"
                value={rainfallPeriod}
                onChange={(e) => setRainfallPeriod(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
              >
                {RAINFALL_PERIODS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="rainfallMm" className="block text-xs font-medium text-slate-700">
                Rainfall (mm)
              </label>
              <input
                id="rainfallMm"
                type="number"
                min="0"
                step="any"
                placeholder="e.g., 900"
                value={rainfallMm}
                onChange={(e) => setRainfallMm(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
              />
            </div>
          </div>
          <p className="-mt-3 text-[11px] text-slate-500">{activePeriod.hint}</p>
          {errors.rainfallMm && (
            <p className="-mt-3 text-xs text-rose-600">{errors.rainfallMm}</p>
          )}

          {/* Roof Material */}
          <div className="space-y-2">
            <span className="block text-sm font-medium text-slate-800">Roof Material</span>
            <div className="grid grid-cols-2 gap-2.5">
              {RUNOFF_PRESETS.map((preset) => {
                const active = selectedMaterial === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleMaterialSelect(preset)}
                    className={`text-left p-3 rounded-xl border transition-all ${
                      active
                        ? 'border-emerald-700 bg-emerald-50/70 ring-1 ring-emerald-700'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <span className="block text-xs font-bold text-slate-900">
                      {preset.label}
                    </span>
                    <span className="block text-[11px] text-slate-500 mt-0.5">
                      Suggested: {preset.coefficient.toFixed(2)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Runoff Coefficient */}
          <div>
            <label
              htmlFor="runoffCoefficient"
              className="block text-sm font-medium text-slate-800"
            >
              Runoff Coefficient (0.10 – 1.00)
            </label>
            <input
              id="runoffCoefficient"
              type="number"
              min="0.1"
              max="1"
              step="0.01"
              value={runoffCoefficient}
              onChange={(e) => {
                setSelectedMaterial('other');
                setRunoffCoefficient(e.target.value);
              }}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Note: Suggested coefficients are approximate assumptions; verify for your actual roof condition and slope.
            </p>
            {errors.runoffCoefficient && (
              <p className="mt-1 text-xs text-rose-600">{errors.runoffCoefficient}</p>
            )}
          </div>

          {apiError && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              {apiError}
            </p>
          )}

          {/* Buttons */}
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
                'Calculate'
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

        {/* Results Dashboard */}
        <div className="lg:col-span-7 space-y-5">
          {!calculationResult ? (
            <EmptyState
              title="Ready to Calculate Harvesting Potential"
              description="Enter your roof dimensions (or direct area), rainfall in mm, and runoff coefficient, then click Calculate."
            />
          ) : (
            <div className="space-y-5">
              {/* Primary KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <StatCard
                  title="Estimated Water Potential"
                  value={`${(calculationResult.harvestedLiters ?? calculationResult.annualLiters).toLocaleString()} Litres`}
                  subtitle={`${(calculationResult.kilolitres ?? calculationResult.annualCubicMeters)} Kilolitres (kL) · ${calculationResult.rainfallPeriod || 'Annual'}`}
                  accent="emerald"
                  badge={calculationResult.source === 'api' ? 'API' : undefined}
                />
                <StatCard
                  title="Water Collection Summary"
                  value={`${calculationResult.dailyAverageLiters.toLocaleString()} L/day`}
                  subtitle={`Feasibility: ${calculationResult.feasibility} · ${calculationResult.roofTypeLabel}`}
                  accent="sky"
                />
              </div>

              {/* Calculation Breakdown */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
                <h2 className="text-base font-bold text-slate-900">
                  Calculation Breakdown &amp; Formula
                </h2>
                <div className="text-xs font-mono bg-slate-100 text-slate-800 rounded-lg px-4 py-2.5">
                  Harvested Water (Litres) = Roof Area (m²) × Rainfall (mm) × Runoff Coefficient
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 block">Roof Area</span>
                    <strong className="text-slate-900 text-sm">{calculationResult.roofArea} m²</strong>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 block">Rainfall ({calculationResult.rainfallPeriod || 'Annual'})</span>
                    <strong className="text-slate-900 text-sm">{calculationResult.rainfallMm} mm</strong>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 block">Coefficient</span>
                    <strong className="text-slate-900 text-sm">{calculationResult.runoffCoefficient}</strong>
                  </div>
                  <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                    <span className="text-emerald-800 block">Equivalent Volume</span>
                    <strong className="text-emerald-950 text-sm">
                      {calculationResult.kilolitres ?? calculationResult.annualCubicMeters} kL
                    </strong>
                  </div>
                </div>
                <div className="text-sm text-slate-700 bg-emerald-50/70 border border-emerald-200 rounded-xl p-4">
                  <strong>{calculationResult.roofArea} m²</strong> ×{' '}
                  <strong>{calculationResult.rainfallMm} mm</strong> ×{' '}
                  <strong>{calculationResult.runoffCoefficient}</strong> ={' '}
                  <strong className="text-emerald-900">
                    {(calculationResult.harvestedLiters ?? calculationResult.annualLiters).toLocaleString()} Litres
                  </strong>
                </div>
              </div>

              {/* Visual Result Card */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
                <h2 className="text-base font-bold text-slate-900">
                  Visual Yield Comparison (Litres)
                </h2>
                <p className="text-xs text-slate-600">
                  Compares total incident rainfall on your roof against actual harvestable volume after runoff losses.
                </p>
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={visualChartData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#475569' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
                      <Tooltip
                        formatter={(value) => [`${Number(value).toLocaleString()} L`, 'Volume']}
                        contentStyle={{ borderRadius: '0.75rem', borderColor: '#cbd5e1', fontSize: '12px' }}
                      />
                      <Bar dataKey="liters" fill="#0284c7" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Water Conservation Recommendations */}
              {calculationResult.recommendations && (
                <div className="bg-sky-50/70 rounded-2xl border border-sky-200 p-6 space-y-2.5">
                  <h2 className="text-base font-bold text-sky-950">
                    Water Conservation Recommendations
                  </h2>
                  <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                    {calculationResult.recommendations.map((rec) => (
                      <li key={rec}>{rec}</li>
                    ))}
                  </ul>
                  <div className="pt-2 flex flex-wrap gap-3">
                    <Link
                      to="/storage"
                      className="px-4 py-2 rounded-lg bg-sky-700 text-white text-xs font-semibold hover:bg-sky-800 transition-colors"
                    >
                      Estimate Storage Tank Size
                    </Link>
                    <Link
                      to="/reports"
                      className="px-4 py-2 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
                    >
                      View Full Report
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Calculation History (Retained Locally) */}
          {calculationHistory.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900">
                  Recent Calculation History ({calculationHistory.length})
                </h2>
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="text-xs font-medium text-rose-600 hover:underline"
                >
                  Clear History
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase">
                      <th className="py-2 pr-3">Material</th>
                      <th className="py-2 pr-3">Area</th>
                      <th className="py-2 pr-3">Rainfall</th>
                      <th className="py-2 pr-3">Coeff</th>
                      <th className="py-2">Harvested</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {calculationHistory.slice(0, 5).map((item) => (
                      <tr key={item.id}>
                        <td className="py-2 pr-3 font-medium text-slate-900">
                          {item.roofTypeLabel}
                        </td>
                        <td className="py-2 pr-3 text-slate-700">{item.roofArea} m²</td>
                        <td className="py-2 pr-3 text-slate-700">{item.rainfallMm} mm</td>
                        <td className="py-2 pr-3 text-slate-700">{item.runoffCoefficient}</td>
                        <td className="py-2 font-semibold text-emerald-900">
                          {(item.harvestedLiters ?? item.annualLiters).toLocaleString()} L
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
