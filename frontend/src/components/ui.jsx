// Subject ke hisaab se rang (naam se rang tay hota hai, hamesha ek jaisa)
const PALETTE = [
  { badge: 'bg-indigo-50 text-indigo-700', border: 'border-l-indigo-500', dot: 'bg-indigo-500' },
  { badge: 'bg-emerald-50 text-emerald-700', border: 'border-l-emerald-500', dot: 'bg-emerald-500' },
  { badge: 'bg-amber-50 text-amber-700', border: 'border-l-amber-500', dot: 'bg-amber-500' },
  { badge: 'bg-rose-50 text-rose-700', border: 'border-l-rose-500', dot: 'bg-rose-500' },
  { badge: 'bg-sky-50 text-sky-700', border: 'border-l-sky-500', dot: 'bg-sky-500' },
  { badge: 'bg-violet-50 text-violet-700', border: 'border-l-violet-500', dot: 'bg-violet-500' },
  { badge: 'bg-teal-50 text-teal-700', border: 'border-l-teal-500', dot: 'bg-teal-500' },
];

export function subjectColor(subject) {
  let hash = 0;
  for (const ch of String(subject || '')) {
    hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  }
  return PALETTE[hash % PALETTE.length];
}

export function PageHeader({ title, subtitle, action, Art, stats }) {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 text-white">
      <div className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-white/5" />

      <div className="relative max-w-6xl mx-auto px-6 py-10 grid lg:grid-cols-5 gap-8 items-center">
        <div className={Art ? 'lg:col-span-3' : 'lg:col-span-5'}>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-2 text-indigo-100 max-w-xl">{subtitle}</p>}

          {stats && stats.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-3">
              {stats.map((s) => (
                <div key={s.label} className="rounded-xl bg-white/15 px-4 py-2">
                  <p className="text-xl font-bold leading-none">{s.value}</p>
                  <p className="mt-1 text-xs text-indigo-100">{s.label}</p>
                </div>
              ))}
            </div>
          )}

          {action && <div className="mt-6">{action}</div>}
        </div>

        {Art && (
          <div className="hidden lg:block lg:col-span-2">
            <div className="max-w-xs ml-auto rounded-2xl bg-white p-3 shadow-2xl">
              <Art />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center">
      <div className="mx-auto h-12 w-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
          <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V7a2 2 0 00-2-2H6a2 2 0 00-2 2v6m16 0v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4m16 0h-5l-1 2h-4l-1-2H4" />
        </svg>
      </div>
      <h3 className="mt-4 text-lg font-semibold text-slate-900">{title}</h3>
      {text && <p className="mt-1 text-sm text-slate-600">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function CardSkeleton({ count = 3 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white border border-slate-200 rounded-xl p-6 animate-pulse">
          <div className="h-4 w-2/3 bg-slate-200 rounded" />
          <div className="mt-3 h-3 w-full bg-slate-100 rounded" />
          <div className="mt-2 h-3 w-5/6 bg-slate-100 rounded" />
          <div className="mt-5 h-6 w-24 bg-slate-100 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function ErrorBox({ message, onRetry }) {
  return (
    <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-5 text-sm flex items-center justify-between gap-4">
      <span>{message || 'Something went wrong. Please try again.'}</span>
      {onRetry && (
        <button onClick={onRetry} className="font-semibold underline hover:text-red-800">
          Retry
        </button>
      )}
    </div>
  );
}