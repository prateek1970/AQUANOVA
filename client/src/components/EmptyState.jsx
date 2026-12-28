export default function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center">
      <div className="mx-auto h-12 w-12 rounded-full bg-sky-50 text-sky-700 flex items-center justify-center">
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.75}
            d="M12 3v12m0 0l-3.5-3.5M12 15l3.5-3.5M4.5 18.75h15"
          />
        </svg>
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center px-4 py-2 rounded-lg bg-emerald-800 text-white text-sm font-medium hover:bg-emerald-900 transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
