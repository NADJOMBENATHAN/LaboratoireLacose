function getPages(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push('…');
  for (let i = start; i <= end; i += 1) pages.push(i);
  if (end < total - 1) pages.push('…');
  pages.push(total);
  return pages;
}

const base =
  'inline-flex h-10 min-w-10 items-center justify-center rounded-xl border px-3 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500';

export default function Pagination({ page, totalPages, onChange, label = 'Pagination' }) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label={label} className="mt-12 flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        className={`${base} gap-2 border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-brand-50 disabled:pointer-events-none disabled:opacity-40`}
      >
        <i className="fa-solid fa-chevron-left text-xs" aria-hidden="true" />
        <span className="hidden sm:inline">Précédent</span>
        <span className="sr-only sm:hidden">Page précédente</span>
      </button>

      {getPages(page, totalPages).map((p, i) =>
        p === '…' ? (
          <span key={`gap-${i}`} className="px-1 text-slate-400" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-label={`Page ${p}`}
            aria-current={p === page ? 'page' : undefined}
            className={`${base} ${
              p === page
                ? 'border-brand-700 bg-brand-700 text-white shadow-md shadow-brand-700/25'
                : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-brand-50'
            }`}
          >
            {p}
          </button>
        )
      )}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        className={`${base} gap-2 border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-brand-50 disabled:pointer-events-none disabled:opacity-40`}
      >
        <span className="hidden sm:inline">Suivant</span>
        <span className="sr-only sm:hidden">Page suivante</span>
        <i className="fa-solid fa-chevron-right text-xs" aria-hidden="true" />
      </button>
    </nav>
  );
}
