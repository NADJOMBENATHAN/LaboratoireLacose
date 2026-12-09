import { Link } from 'react-router-dom';
import { formatDate } from '../../utils/format';

export default function NewsCard({ item }) {
  return (
    <article className="group flex h-full flex-col rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-brand-200 hover:shadow-xl hover:shadow-brand-900/10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-700 ring-1 ring-inset ring-accent-100">
          <i className="fa-solid fa-newspaper" aria-hidden="true" />
          Actualite
        </span>
        <time dateTime={item.datePublication} className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <i className="fa-regular fa-calendar" aria-hidden="true" />
          {formatDate(item.datePublication)}
        </time>
      </div>

      <h3 className="mt-4 text-xl font-semibold leading-snug text-slate-900 transition-colors group-hover:text-brand-700">
        {item.titre}
      </h3>
      <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-slate-600">{item.contenu}</p>
      <Link
        to={`/actualites/${item.id}`}
        className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold text-brand-700 transition-colors hover:text-brand-900"
      >
        Lire la suite
        <i className="fa-solid fa-arrow-right text-xs transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </Link>
    </article>
  );
}
