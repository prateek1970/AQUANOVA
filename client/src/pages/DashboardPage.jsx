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
import StatCard from '../components/StatCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { buildMonthlyCollectionSeries } from '../utils/rwhCalculations.js';

export default function DashboardPage({
  calculationResult,
  calculationHistory,
  storageResult,
  onLoadDemo,
}) {
  const monthlyData = buildMonthlyCollectionSeries(calculationResult);
  const isUsingDemoChart = !calculationResult;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-emerald-950">Feasibility Dashboard</h1>
          <p className="text-sm text-slate-600">
            Unified overview of harvesting potential, roof area, rainfall, and household water demand.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!calculationResult && (
            <button
              type="button"
              onClick={onLoadDemo}
              className="px-3.5 py-2 rounded-lg border border-sky-300 bg-sky-50 text-sky-800 text-xs font-semibold hover:bg-sky-100 transition-colors"
            >
              Load Sample Demo Scenario
            </button>
          )}
          <Link
            to="/calculator"
            className="px-4 py-2 rounded-lg bg-emerald-800 text-white text-xs font-semibold hover:bg-emerald-900 transition-colors"
          >
            {calculationResult ? 'New Calculation' : 'Run Calculator'}
          </Link>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Estimated Harvesting Potential"
          value={
            calculationResult
              ? `${calculationResult.annualLiters.toLocaleString()} L/yr`
              : 'Not Calculated'
          }
          subtitle={
            calculationResult
              ? `${calculationResult.dailyAverageLiters.toLocaleString()} L/day avg · ${calculationResult.feasibility} Feasibility`
              : 'Run the calculator to compute yield'
          }
          accent="emerald"
          badge={calculationResult?.isDemo ? 'Demo' : undefined}
        />

        <StatCard
          title="Roof Area Summary"
          value={calculationResult ? `${calculationResult.roofArea} m²` : '—'}
          subtitle={
            calculationResult
              ? `${calculationResult.roofTypeLabel} (C = ${calculationResult.runoffCoefficient})`
              : 'Awaiting roof area input'
          }
          accent="sky"
        />

        <StatCard
          title="Rainfall Summary"
          value={calculationResult ? `${calculationResult.rainfallMm} mm/yr` : '—'}
          subtitle={
            calculationResult
              ? `${calculationResult.annualCubicMeters} m³/yr (${calculationResult.periodLabel})`
              : 'Awaiting local rainfall input'
          }
          accent="emerald"
        />

        <StatCard
          title="Household Water Demand"
          value={
            storageResult
              ? `${storageResult.totalDemandLiters.toLocaleString()} L`
              : 'Not Estimated'
          }
          subtitle={
            storageResult
              ? `${storageResult.people} people · ${storageResult.storageDays} days (${storageResult.dailyHouseholdDemand} L/day)`
              : 'Use Storage Estimator to size tank'
          }
          accent="sky"
        />
      </div>

      {/* Monthly Rainfall Overview */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Monthly Rainfall Overview
            </h2>
            <p className="text-xs text-slate-600">
              {isUsingDemoChart
                ? 'Showing sample seasonal distribution (Demonstration Data). Calculate your rainfall to scale this profile.'
                : `Estimated monthly distribution scaled to your ${calculationResult.rainfallMm} mm/yr input.`}
            </p>
          </div>
          {isUsingDemoChart && (
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              Demo Reference Profile
            </span>
          )}
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#475569' }} />
              <YAxis tick={{ fontSize: 12, fill: '#475569' }} unit=" mm" />
              <Tooltip
                formatter={(value) => [`${value} mm`, 'Rainfall']}
                contentStyle={{
                  borderRadius: '0.75rem',
                  borderColor: '#cbd5e1',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="rainfallMm" fill="#0284c7" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Recent Calculations Table */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Recent Calculations</h2>
            <p className="text-xs text-slate-600">
              History of rooftop feasibility assessments performed in this session.
            </p>
          </div>
          {calculationHistory.length > 0 && (
            <Link
              to="/reports"
              className="text-xs font-semibold text-sky-700 hover:text-sky-900"
            >
              View Full Reports →
            </Link>
          )}
        </div>

        {calculationHistory.length === 0 ? (
          <EmptyState
            title="No Recent Calculations"
            description="Run the Rainwater Calculator or load the sample demo scenario to see your calculation history here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2.5 pr-4 font-semibold">Roof Type</th>
                  <th className="py-2.5 pr-4 font-semibold">Area (m²)</th>
                  <th className="py-2.5 pr-4 font-semibold">Rainfall (mm)</th>
                  <th className="py-2.5 pr-4 font-semibold">Coeff</th>
                  <th className="py-2.5 pr-4 font-semibold">Annual Yield</th>
                  <th className="py-2.5 font-semibold">Feasibility</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {calculationHistory.slice(0, 5).map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      {item.roofTypeLabel}
                      {item.isDemo && (
                        <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                          Demo
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-slate-700">{item.roofArea}</td>
                    <td className="py-3 pr-4 text-slate-700">{item.rainfallMm}</td>
                    <td className="py-3 pr-4 text-slate-700">{item.runoffCoefficient}</td>
                    <td className="py-3 pr-4 font-semibold text-emerald-900">
                      {item.annualLiters.toLocaleString()} L
                    </td>
                    <td className="py-3">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          item.feasibility === 'High'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : item.feasibility === 'Moderate'
                              ? 'bg-sky-50 text-sky-800 border border-sky-200'
                              : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}
                      >
                        {item.feasibility}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
