import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ErrorState from '../components/ui/ErrorState';
import { getNewsById } from '../services/api';
import { formatDate } from '../utils/format';

export default function NewsDetailPage() {
  const { id } = useParams();
  const [state, setState] = useState({ item: null, loading: true, error: null });

  useEffect(() => {
    let cancelled = false;
    setState({ item: null, loading: true, error: null });
    getNewsById(id)
      .then((item) => !cancelled && setState({ item, loading: false, error: null }))
      .catch((error) => !cancelled && setState({ item: null, loading: false, error }));
    return () => {
      cancelled = true;
    };
  }, [id]);

  const { item, loading, error } = state;

  return (
    <div className="container-x max-w-4xl pb-24 pt-32">
      <Link
        to={{ pathname: '/', hash: '#actualites' }}
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-900"
      >
        <i className="fa-solid fa-arrow-left text-xs" aria-hidden="true" />
        Toutes les actualites
      </Link>

      {loading && <div className="mt-8 h-72 animate-pulse rounded-3xl bg-slate-100" aria-busy="true" />}
      {error && (
        <div className="mt-8">
          <ErrorState message={error.message} />
        </div>
      )}

      {item && (
        <article className="mt-8 rounded-3xl border border-slate-100 bg-white p-8 shadow-sm sm:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-700 ring-1 ring-inset ring-accent-100">
            <i className="fa-solid fa-newspaper" aria-hidden="true" />
            Actualite
          </span>
          <h1 className="mt-4 text-3xl font-semibold leading-tight text-brand-950 sm:text-4xl">{item.titre}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
            <time dateTime={item.datePublication} className="flex items-center gap-2">
              <i className="fa-regular fa-calendar" aria-hidden="true" />
              {formatDate(item.datePublication)}
            </time>
          </div>
          <p className="mt-8 text-lg leading-relaxed text-slate-700">{item.contenu}</p>
        </article>
      )}
    </div>
  );
}
