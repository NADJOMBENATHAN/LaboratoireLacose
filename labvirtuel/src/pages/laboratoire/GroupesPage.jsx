import { useCallback, useEffect, useState } from 'react';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import { getGroupesDisponibles, rejoindreGroupe, quitterGroupe, getEtudiantsDuGroupe } from '../../services/groupeService';

function MembresGroupe({ groupeId }) {
  const [membres, setMembres] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let annule = false;
    setLoading(true);
    setError(null);
    getEtudiantsDuGroupe(groupeId, { limit: 100 })
      .then((res) => !annule && setMembres(res.etudiants))
      .catch((err) => !annule && setError(err))
      .finally(() => !annule && setLoading(false));
    return () => {
      annule = true;
    };
  }, [groupeId]);

  if (loading) return <div className="h-16 animate-pulse rounded-lg bg-slate-100" aria-busy="true" />;
  if (error) return <ErrorState message={error.message} />;
  if (!membres || membres.length === 0) return <p className="text-sm text-slate-500">Aucun autre membre pour l'instant.</p>;

  return (
    <ul className="space-y-1.5">
      {membres.map((m) => (
        <li key={m.id} className="flex items-center gap-2 text-sm text-slate-700">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">
            {m.prenom?.[0]}
            {m.nom?.[0]}
          </span>
          {m.prenom} {m.nom}
        </li>
      ))}
    </ul>
  );
}

export default function GroupesPage() {
  const [groupes, setGroupes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState('');
  const [groupeOuvert, setGroupeOuvert] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    getGroupesDisponibles()
      .then(setGroupes)
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleJoin = async (groupe) => {
    setBusyId(groupe.id);
    setActionError('');
    try {
      await rejoindreGroupe(groupe.id);
      load();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleLeave = async (groupe) => {
    if (!window.confirm(`Quitter le groupe "${groupe.nom}" ?`)) return;
    setBusyId(groupe.id);
    setActionError('');
    try {
      await quitterGroupe(groupe.id);
      load();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="container-x max-w-4xl pb-24 pt-32">
      <h1 className="text-3xl font-semibold text-brand-950">Groupes</h1>
      <p className="mt-2 text-slate-600">
        Rejoignez le groupe pédagogique auquel vous appartenez pour que votre enseignant puisse suivre vos résultats.
      </p>

      {actionError && (
        <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
          <i className="fa-solid fa-triangle-exclamation mt-0.5" aria-hidden="true" />
          {actionError}
        </p>
      )}

      <div className="mt-8" aria-live="polite">
        {loading && (
          <div className="grid gap-4 sm:grid-cols-2" aria-busy="true">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        )}
        {!loading && error && <ErrorState message={error.message} onRetry={load} />}
        {!loading && !error && groupes.length === 0 && (
          <EmptyState icon="fa-people-group" title="Aucun groupe" description="Aucun groupe pédagogique n'a encore été créé." />
        )}
        {!loading && !error && groupes.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            {groupes.map((g) => (
              <div key={g.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-sans text-lg font-semibold text-slate-900">{g.nom}</h2>
                    {g.estMembre && (
                      <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                        Membre
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    {g.niveauFormation} · {g.semestre}
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    <i className="fa-solid fa-chalkboard-user mr-1.5" aria-hidden="true" />
                    {g.enseignant ? `${g.enseignant.prenom} ${g.enseignant.nom}` : 'Enseignant non assigné'}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    <i className="fa-solid fa-user-graduate mr-1.5" aria-hidden="true" />
                    {g._count?.etudiants ?? 0} étudiant(s)
                  </p>
                </div>

                <div className="mt-4">
                  {g.estMembre ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setGroupeOuvert((prev) => (prev === g.id ? null : g.id))}
                        className="btn btn-outline btn-sm w-full justify-center"
                      >
                        <i className={`fa-solid fa-chevron-${groupeOuvert === g.id ? 'up' : 'down'}`} aria-hidden="true" />
                        {groupeOuvert === g.id ? 'Masquer les membres' : 'Voir les membres'}
                      </button>
                      {groupeOuvert === g.id && (
                        <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                          <MembresGroupe groupeId={g.id} />
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => handleLeave(g)}
                        disabled={busyId === g.id}
                        className="mt-2 btn btn-outline btn-sm w-full justify-center text-rose-600"
                      >
                        {busyId === g.id ? <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" /> : <i className="fa-solid fa-right-from-bracket" aria-hidden="true" />}
                        Quitter le groupe
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleJoin(g)}
                      disabled={busyId === g.id}
                      className="btn btn-primary btn-sm w-full justify-center"
                    >
                      {busyId === g.id ? <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" /> : <i className="fa-solid fa-right-to-bracket" aria-hidden="true" />}
                      Rejoindre le groupe
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
