import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import { getToutesLesTP } from '../../services/tpService';
import { getToutesMesTentatives, demarrerTentative } from '../../services/tentativeService';

export default function TPCataloguePage() {
  const navigate = useNavigate();
  const [tps, setTps] = useState([]);
  const [tentativesParTP, setTentativesParTP] = useState({}); // tpId -> { enCours, nonValidee, validee }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [demarrageId, setDemarrageId] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    Promise.all([getToutesLesTP(), getToutesMesTentatives()])
      .then(([tousLesTps, tentatives]) => {
        setTps(tousLesTps);
        const map = {};
        for (const t of tentatives) {
          const entry = map[t.tpId] ?? {};
          if (!t.dateFin) {
            entry.enCours = t;
          } else if (t.estValide) {
            entry.validee = t;
          } else if (!entry.nonValidee || new Date(t.dateFin) > new Date(entry.nonValidee.dateFin)) {
            entry.nonValidee = t;
          }
          map[t.tpId] = entry;
        }
        setTentativesParTP(map);
      })
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleDemarrer = async (tp) => {
    setDemarrageId(tp.id);
    try {
      const tentative = await demarrerTentative(tp.id);
      navigate(`/laboratoire/tentative/${tentative.id}`);
    } catch (err) {
      window.alert(err.message);
    } finally {
      setDemarrageId(null);
    }
  };

  return (
    <div className="container-x pb-24 pt-32">
      <h1 className="text-3xl font-semibold text-brand-950">Laboratoire virtuel</h1>
      <p className="mt-2 max-w-2xl text-slate-600">
        Choisissez un TP, sélectionnez le matériel et les réactifs nécessaires, reconstituez le protocole expérimental,
        puis soumettez votre compte-rendu : la note est calculée automatiquement. Vous pouvez ensuite la valider ou
        refaire une nouvelle tentative.
      </p>

      <div className="mt-4">
        <Link to="/laboratoire/mes-tentatives" className="text-sm font-semibold text-brand-700 hover:text-brand-900">
          <i className="fa-solid fa-clock-rotate-left mr-1.5" aria-hidden="true" />
          Voir mes tentatives précédentes
        </Link>
      </div>

      <div className="mt-8" aria-live="polite">
        {loading && (
          <div className="grid gap-4 sm:grid-cols-2" aria-busy="true">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-40 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        )}
        {!loading && error && <ErrorState message={error.message} onRetry={load} />}
        {!loading && !error && tps.length === 0 && (
          <EmptyState icon="fa-flask" title="Aucun TP disponible" description="Revenez plus tard : votre enseignant n'a pas encore publié de TP." />
        )}
        {!loading && !error && tps.length > 0 && (
          <>
            <p className="mb-4 text-sm text-slate-500">
              {tps.length} TP disponible{tps.length > 1 ? 's' : ''}
            </p>
            <div className="grid gap-5 sm:grid-cols-2">
              {tps.map((tp) => {
                const info = tentativesParTP[tp.id];
                return (
                  <div key={tp.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="font-sans text-lg font-semibold text-slate-900">{tp.titre}</h2>
                    <p className="mt-2 flex-1 text-sm text-slate-600">{tp.description}</p>

                    {info?.validee && (
                      <div className="mt-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            info.validee.statutReussi === 'REUSSI' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          <i className="fa-solid fa-circle-check mr-1" aria-hidden="true" />
                          Note validée : {info.validee.noteObtenue}/20
                        </span>
                      </div>
                    )}
                    {!info?.enCours && info?.nonValidee && (
                      <div className="mt-3">
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                          <i className="fa-solid fa-hourglass-half mr-1" aria-hidden="true" />
                          Résultat en attente de validation : {info.nonValidee.noteObtenue}/20
                        </span>
                      </div>
                    )}

                    <div className="mt-4 space-y-2">
                      {info?.enCours ? (
                        <Link to={`/laboratoire/tentative/${info.enCours.id}`} className="btn btn-primary btn-sm w-full justify-center">
                          <i className="fa-solid fa-play" aria-hidden="true" />
                          Continuer la tentative en cours
                        </Link>
                      ) : info?.nonValidee ? (
                        <>
                          <Link to={`/laboratoire/tentative/${info.nonValidee.id}`} className="btn btn-primary btn-sm w-full justify-center">
                            <i className="fa-solid fa-eye" aria-hidden="true" />
                            Voir le résultat et valider
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDemarrer(tp)}
                            disabled={demarrageId === tp.id}
                            className="btn btn-outline btn-sm w-full justify-center"
                          >
                            {demarrageId === tp.id ? (
                              <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
                            ) : (
                              <i className="fa-solid fa-rotate-right" aria-hidden="true" />
                            )}
                            Refaire une tentative
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleDemarrer(tp)}
                          disabled={demarrageId === tp.id}
                          className="btn btn-outline btn-sm w-full justify-center"
                        >
                          {demarrageId === tp.id ? (
                            <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
                          ) : (
                            <i className="fa-solid fa-flask" aria-hidden="true" />
                          )}
                          {info?.validee ? 'Recommencer le TP' : 'Démarrer le TP'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
