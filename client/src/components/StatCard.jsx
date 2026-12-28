export default function StatCard({ title, value, subtitle, accent = 'emerald', badge }) {
  const accentClasses =
    accent === 'sky'
      ? 'border-t-sky-600 text-sky-900'
      : 'border-t-emerald-700 text-emerald-950';

  return (
    <div
      className={`bg-white rounded-xl border border-slate-200 border-t-4 ${accentClasses} p-5 shadow-xs transition-shadow hover:shadow-sm`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {title}
        </p>
        {badge && (
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
            {badge}
          </span>
        )}
      </div>
      <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
      {subtitle && <p className="mt-1 text-xs text-slate-600">{subtitle}</p>}
    </div>
  );
}
