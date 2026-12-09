import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import { getToutesMesTentatives, getTentativeById } from '../../services/tentativeService';
import { formatDate } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';
import CompteRenduModal from '../../components/laboratoire/CompteRenduModal';

export default function MesTentativesPage() {
  const [tentatives, setTentatives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTentative, setSelectedTentative] = useState(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const { user } = useAuth();

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    getToutesMesTentatives()
      .then(setTentatives)
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleOpenReport = async (tentativeItem) => {
    setLoadingReport(true);
    try {
      const fullTentative = await getTentativeById(tentativeItem.id);
      setSelectedTentative(fullTentative);
    } catch {
      setSelectedTentative(tentativeItem);
    } finally {
      setLoadingReport(false);
    }
  };

  return (
    <div className="container-x max-w-4xl pb-24 pt-32">
      <Link to="/laboratoire" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-900">
        <i className="fa-solid fa-arrow-left text-xs" aria-hidden="true" />
        Le laboratoire
      </Link>
      <h1 className="mt-4 text-3xl font-semibold text-brand-950">Mes tentatives</h1>

      <div className="mt-8" aria-live="polite">
        {loading && (
          <div className="space-y-3" aria-busy="true">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        )}
        {!loading && error && <ErrorState message={error.message} onRetry={load} />}
        {!loading && !error && tentatives.length === 0 && (
          <EmptyState icon="fa-flask" title="Aucune tentative" description="Démarrez un TP depuis le laboratoire virtuel." />
        )}
        {!loading && !error && tentatives.length > 0 && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">TP</th>
                  <th className="px-5 py-3 font-semibold">Démarrée le</th>
                  <th className="px-5 py-3 font-semibold">Statut</th>
                  <th className="px-5 py-3 font-semibold">Validation</th>
                  <th className="px-5 py-3 font-semibold">Note</th>
                  <th className="px-5 py-3 font-semibold text-right">Détail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tentatives.map((t) => (
                  <tr key={t.id}>
                    <td className="px-5 py-3 font-medium text-slate-900">{t.tp?.titre}</td>
                    <td className="px-5 py-3 text-slate-500">{formatDate(t.dateDebut)}</td>
                    <td className="px-5 py-3">
                      {t.statutReussi === 'EN_COURS' && (
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">En cours</span>
                      )}
                      {t.statutReussi === 'REUSSI' && (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Réussi</span>
                      )}
                      {t.statutReussi === 'ECHEC' && (
                        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">Échec</span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      {t.dateFin ? (
                        t.estValide ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                            <i className="fa-solid fa-circle-check" aria-hidden="true" />
                            Validée
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                            <i className="fa-regular fa-circle" aria-hidden="true" />
                            Non validée
                          </span>
                        )
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-slate-600">{t.dateFin ? `${t.noteObtenue}/20` : '—'}</td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {t.dateFin && (
                          <button
                            type="button"
                            onClick={() => handleOpenReport(t)}
                            disabled={loadingReport}
                            title="Télécharger le compte-rendu officiel (PDF)"
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors shadow-xs"
                          >
                            <i className="fa-solid fa-file-pdf" aria-hidden="true" />
                            <span>PDF</span>
                          </button>
                        )}
                        <Link to={`/laboratoire/tentative/${t.id}`} className="text-sm font-semibold text-brand-700 hover:text-brand-900">
                          Voir <i className="fa-solid fa-arrow-right ml-1 text-xs" aria-hidden="true" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal de prévisualisation et d'impression du compte-rendu */}
      <CompteRenduModal
        isOpen={Boolean(selectedTentative)}
        onClose={() => setSelectedTentative(null)}
        tentative={selectedTentative}
        user={user}
      />
    </div>
  );
}
