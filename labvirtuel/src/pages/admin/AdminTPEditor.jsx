import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import FormField from '../../components/ui/FormField';
import ErrorState from '../../components/ui/ErrorState';
import { getTPById, updateTP, associerEquipementsTP, associerReactifsTP, setEtapesAttenduesTP } from '../../services/tpService';
import { getAllEquipements } from '../../services/equipementService';
import { getAllReactifs } from '../../services/reactifService';
import { ACTIONS_LABO } from '../../data/actionsLabo';

function SectionCard({ title, description, children }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="font-sans text-lg font-semibold text-slate-900">{title}</h2>
      {description && <p className="mt-1 text-sm text-slate-600">{description}</p>}
      <div className="mt-4">{children}</div>
    </div>
  );
}

function SaveButton({ saving, savedFlag, onClick, label = 'Enregistrer' }) {
  return (
    <div className="mt-4 flex items-center gap-3">
      <button type="button" onClick={onClick} disabled={saving} className="btn btn-primary btn-sm">
        {saving && <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />}
        {label}
      </button>
      {savedFlag && (
        <span className="flex items-center gap-1.5 text-sm font-medium text-emerald-600">
          <i className="fa-solid fa-circle-check" aria-hidden="true" />
          Enregistré
        </span>
      )}
    </div>
  );
}

export default function AdminTPEditor() {
  const { id } = useParams();

  const [tp, setTp] = useState(null);
  const [equipements, setEquipements] = useState([]);
  const [reactifs, setReactifs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [infos, setInfos] = useState({ titre: '', description: '' });
  const [equipementsChoisis, setEquipementsChoisis] = useState([]);
  const [reactifsChoisis, setReactifsChoisis] = useState([]);
  const [etapes, setEtapes] = useState([]);
  const [nouvelleEtape, setNouvelleEtape] = useState('');

  const [savingKey, setSavingKey] = useState(null); // 'infos' | 'equipements' | 'reactifs' | 'etapes'
  const [savedKey, setSavedKey] = useState(null);
  const [actionError, setActionError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    Promise.all([getTPById(id), getAllEquipements(), getAllReactifs({ limit: 100 })])
      .then(([tpData, equipementsData, reactifsRes]) => {
        setTp(tpData);
        setEquipements(equipementsData);
        setReactifs(reactifsRes.reactifs);
        setInfos({ titre: tpData.titre, description: tpData.description });
        setEquipementsChoisis(tpData.equipements?.map((e) => e.id) ?? []);
        setReactifsChoisis(tpData.reactifs?.map((r) => r.id) ?? []);
        setEtapes((tpData.etapesAttendues ?? []).map((e) => e.typeAction));
      })
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const flashSaved = (key) => {
    setSavedKey(key);
    setTimeout(() => setSavedKey((k) => (k === key ? null : k)), 2000);
  };

  const runSave = async (key, fn) => {
    setSavingKey(key);
    setActionError('');
    try {
      await fn();
      flashSaved(key);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveInfos = () => runSave('infos', () => updateTP(id, infos));
  const handleSaveEquipements = () => runSave('equipements', () => associerEquipementsTP(id, equipementsChoisis));
  const handleSaveReactifs = () => runSave('reactifs', () => associerReactifsTP(id, reactifsChoisis));
  const handleSaveEtapes = () =>
    runSave('etapes', () =>
      setEtapesAttenduesTP(
        id,
        etapes.map((typeAction, index) => ({ ordre: index + 1, typeAction }))
      )
    );

  const toggle = (list, setList, value) =>
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  const actionsRestantes = useMemo(() => ACTIONS_LABO.filter((a) => !etapes.includes(a)), [etapes]);

  const addEtape = () => {
    if (!nouvelleEtape) return;
    setEtapes((prev) => [...prev, nouvelleEtape]);
    setNouvelleEtape('');
  };
  const removeEtape = (index) => setEtapes((prev) => prev.filter((_, i) => i !== index));
  const moveEtape = (index, direction) => {
    setEtapes((prev) => {
      const next = [...prev];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  if (loading) {
    return (
      <div className="container-x pb-24 pt-32">
        <div className="space-y-4" aria-busy="true">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-x pb-24 pt-32">
        <ErrorState message={error.message} onRetry={load} />
      </div>
    );
  }

  return (
    <div className="container-x max-w-4xl pb-24 pt-32">
      <Link to="/admin/tp" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-900">
        <i className="fa-solid fa-arrow-left text-xs" aria-hidden="true" />
        Tous les TP
      </Link>
      <h1 className="mt-4 text-3xl font-semibold text-brand-950">{tp.titre}</h1>

      {actionError && (
        <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
          <i className="fa-solid fa-triangle-exclamation mt-0.5" aria-hidden="true" />
          {actionError}
        </p>
      )}

      <div className="mt-8 space-y-6">
        <SectionCard title="Informations générales">
          <div className="space-y-4">
            <FormField label="Titre" name="titre" value={infos.titre} onChange={(e) => setInfos((f) => ({ ...f, titre: e.target.value }))} />
            <FormField
              label="Description"
              name="description"
              as="textarea"
              rows={4}
              value={infos.description}
              onChange={(e) => setInfos((f) => ({ ...f, description: e.target.value }))}
            />
          </div>
          <SaveButton saving={savingKey === 'infos'} savedFlag={savedKey === 'infos'} onClick={handleSaveInfos} />
        </SectionCard>

        <SectionCard title="Matériel requis" description="Équipements que l'étudiant doit sélectionner pour ce TP.">
          <div className="grid max-h-56 grid-cols-1 gap-2 overflow-y-auto rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
            {equipements.map((eq) => (
              <label key={eq.id} className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={equipementsChoisis.includes(eq.id)}
                  onChange={() => toggle(equipementsChoisis, setEquipementsChoisis, eq.id)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-500"
                />
                {eq.nom}
              </label>
            ))}
            {equipements.length === 0 && (
              <p className="col-span-full text-sm text-slate-500">
                Aucun équipement disponible.{' '}
                <Link to="/admin/equipements" className="font-semibold text-brand-700 hover:underline">
                  En créer
                </Link>
              </p>
            )}
          </div>
          <SaveButton saving={savingKey === 'equipements'} savedFlag={savedKey === 'equipements'} onClick={handleSaveEquipements} />
        </SectionCard>

        <SectionCard title="Réactifs requis" description="Réactifs que l'étudiant doit sélectionner pour ce TP.">
          <div className="grid max-h-56 grid-cols-1 gap-2 overflow-y-auto rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
            {reactifs.map((r) => (
              <label key={r.id} className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={reactifsChoisis.includes(r.id)}
                  onChange={() => toggle(reactifsChoisis, setReactifsChoisis, r.id)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-500"
                />
                {r.nom}
              </label>
            ))}
            {reactifs.length === 0 && (
              <p className="col-span-full text-sm text-slate-500">
                Aucun réactif disponible.{' '}
                <Link to="/admin/reactifs" className="font-semibold text-brand-700 hover:underline">
                  En créer
                </Link>
              </p>
            )}
          </div>
          <SaveButton saving={savingKey === 'reactifs'} savedFlag={savedKey === 'reactifs'} onClick={handleSaveReactifs} />
        </SectionCard>

        <SectionCard
          title="Procédure de référence"
          description="La séquence d'actions attendue, dans l'ordre. Elle sert de corrigé automatique : l'étudiant ne la voit jamais, seule sa cohérence avec ses propres actions est comparée."
        >
          <ol className="space-y-2">
            {etapes.map((etape, index) => (
              <li key={`${etape}-${index}`} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-700 text-xs font-bold text-white">
                  {index + 1}
                </span>
                <span className="flex-1 text-sm text-slate-800">{etape}</span>
                <button type="button" onClick={() => moveEtape(index, -1)} disabled={index === 0} className="text-slate-400 hover:text-brand-700 disabled:opacity-30">
                  <i className="fa-solid fa-arrow-up" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => moveEtape(index, 1)}
                  disabled={index === etapes.length - 1}
                  className="text-slate-400 hover:text-brand-700 disabled:opacity-30"
                >
                  <i className="fa-solid fa-arrow-down" aria-hidden="true" />
                </button>
                <button type="button" onClick={() => removeEtape(index)} className="text-rose-500 hover:text-rose-700">
                  <i className="fa-solid fa-xmark" aria-hidden="true" />
                </button>
              </li>
            ))}
            {etapes.length === 0 && <p className="text-sm text-slate-500">Aucune étape définie pour l'instant.</p>}
          </ol>

          <div className="mt-4 flex flex-wrap gap-2">
            <select
              value={nouvelleEtape}
              onChange={(e) => setNouvelleEtape(e.target.value)}
              className="input flex-1"
            >
              <option value="">Choisir une action à ajouter…</option>
              {actionsRestantes.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
            <button type="button" onClick={addEtape} disabled={!nouvelleEtape} className="btn btn-outline btn-sm">
              <i className="fa-solid fa-plus" aria-hidden="true" />
              Ajouter l'étape
            </button>
          </div>

          <SaveButton saving={savingKey === 'etapes'} savedFlag={savedKey === 'etapes'} onClick={handleSaveEtapes} label="Enregistrer la procédure" />
        </SectionCard>
      </div>
    </div>
  );
}
