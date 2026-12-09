import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import { getMesGroupesGeres } from '../../services/groupeService';

export default function EnseignantDashboard() {
  const [groupes, setGroupes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    getMesGroupesGeres({ limit: 100 })
      .then((res) => setGroupes(res.groupes))
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="container-x pb-24 pt-32">
      <h1 className="text-3xl font-semibold text-brand-950">Espace enseignant</h1>
      <p className="mt-2 text-slate-600">Suivez les groupes dont vous êtes responsable et leurs résultats sur les TP virtuels.</p>

      <div className="mt-8" aria-live="polite">
        {loading && (
          <div className="grid gap-4 sm:grid-cols-2" aria-busy="true">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        )}
        {!loading && error && <ErrorState message={error.message} onRetry={load} />}
        {!loading && !error && groupes.length === 0 && (
          <EmptyState icon="fa-people-group" title="Aucun groupe" description="Un administrateur doit vous assigner un groupe pour que vous puissiez suivre des étudiants." />
        )}
        {!loading && !error && groupes.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2">
            {groupes.map((g) => (
              <Link
                key={g.id}
                to={`/enseignant/groupes/${g.id}`}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg"
              >
                <h2 className="font-sans text-lg font-semibold text-slate-900 group-hover:text-brand-700">{g.nom}</h2>
                <p className="mt-1 text-sm text-slate-600">
                  {g.niveauFormation} · {g.semestre}
                </p>
                <p className="mt-3 text-sm text-slate-500">
                  <i className="fa-solid fa-user-graduate mr-1.5" aria-hidden="true" />
                  {g._count?.etudiants ?? 0} étudiant(s)
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
