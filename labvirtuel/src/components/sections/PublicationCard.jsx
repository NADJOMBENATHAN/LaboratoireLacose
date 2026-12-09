import { formatDate } from '../../utils/format';

export default function PublicationCard({ publication }) {
  return (
    <article className="group flex h-full flex-col rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-xl hover:shadow-brand-900/10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-inset ring-brand-100">
          <i className="fa-solid fa-file-lines" aria-hidden="true" />
          Publication
        </span>
        <time dateTime={publication.datePublication} className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <i className="fa-regular fa-calendar" aria-hidden="true" />
          {formatDate(publication.datePublication)}
        </time>
      </div>

      <h3 className="mt-4 text-xl font-semibold leading-snug text-slate-900 transition-colors group-hover:text-brand-700">
        {publication.titre}
      </h3>

      <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-slate-600">{publication.contenu}</p>

      <div className="mt-auto pt-6">
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700">
          Reference interne
          <i className="fa-solid fa-arrow-right text-xs" aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}
