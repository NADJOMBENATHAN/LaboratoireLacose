import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import FormField from '../../components/ui/FormField';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import { getAllGroupes, createGroupe, deleteGroupe } from '../../services/groupeService';
import { getAllUsers } from '../../services/userService';

const emptyForm = { nom: '', niveauFormation: '', semestre: '', enseignantId: '' };

export default function AdminGroupesPage() {
  const [items, setItems] = useState([]);
  const [enseignants, setEnseignants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    Promise.all([getAllGroupes({ limit: 100 }), getAllUsers({ limit: 100, role: 'ENSEIGNANT' })])
      .then(([groupesRes, usersRes]) => {
        setItems(groupesRes.groupes);
        setEnseignants(usersRes.users);
      })
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const openCreate = () => {
    setShowForm(true);
    setForm({ ...emptyForm, enseignantId: enseignants[0]?.id ?? '' });
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.enseignantId) {
      setFormError('Aucun enseignant disponible : créez un compte enseignant au préalable.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      await createGroupe(form);
      setShowForm(false);
      setForm(emptyForm);
      load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Supprimer le groupe "${item.nom}" ?`)) return;
    setDeletingId(item.id);
    try {
      await deleteGroupe(item.id);
      load();
    } catch (err) {
      window.alert(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="container-x pb-24 pt-32">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-brand-950">Groupes pédagogiques</h1>
          <p className="mt-1 text-sm text-slate-600">Chaque groupe est rattaché à un enseignant responsable et regroupe des étudiants.</p>
        </div>
        <button type="button" onClick={openCreate} className="btn btn-primary btn-sm">
          <i className="fa-solid fa-plus" aria-hidden="true" />
          Nouveau groupe
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-sans text-lg font-semibold text-slate-900">Nouveau groupe</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <FormField label="Nom du groupe" name="nom" value={form.nom} onChange={handleChange} placeholder="Groupe A" />
            <FormField label="Niveau de formation" name="niveauFormation" value={form.niveauFormation} onChange={handleChange} placeholder="Licence 2" />
            <FormField label="Semestre" name="semestre" value={form.semestre} onChange={handleChange} placeholder="S3" />
            <FormField as="select" label="Enseignant responsable" name="enseignantId" value={form.enseignantId} onChange={handleChange}>
              <option value="" disabled>
                Sélectionner un enseignant
              </option>
              {enseignants.map((ens) => (
                <option key={ens.id} value={ens.id}>
                  {ens.prenom} {ens.nom}
                </option>
              ))}
            </FormField>
          </div>
          {formError && (
            <p role="alert" className="mt-3 flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
              <i className="fa-solid fa-triangle-exclamation mt-0.5" aria-hidden="true" />
              {formError}
            </p>
          )}
          <div className="mt-5 flex gap-3">
            <button type="submit" disabled={saving} className="btn btn-primary btn-sm">
              {saving && <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />}
              Créer le groupe
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline btn-sm">
              Annuler
            </button>
          </div>
        </form>
      )}

      <div className="mt-8" aria-live="polite">
        {loading && (
          <div className="space-y-3" aria-busy="true">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        )}
        {!loading && error && <ErrorState message={error.message} onRetry={load} />}
        {!loading && !error && items.length === 0 && (
          <EmptyState icon="fa-people-group" title="Aucun groupe" description="Créez le premier groupe via le bouton ci-dessus." />
        )}
        {!loading && !error && items.length > 0 && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Groupe</th>
                  <th className="px-5 py-3 font-semibold">Niveau / Semestre</th>
                  <th className="px-5 py-3 font-semibold">Enseignant</th>
                  <th className="px-5 py-3 font-semibold">Effectif</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-5 py-3 font-medium text-slate-900">{item.nom}</td>
                    <td className="px-5 py-3 text-slate-600">
                      {item.niveauFormation} · {item.semestre}
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {item.enseignant ? `${item.enseignant.prenom} ${item.enseignant.nom}` : '—'}
                    </td>
                    <td className="px-5 py-3 text-slate-600">{item._count?.etudiants ?? 0}</td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        <Link
                          to={`/enseignant/groupes/${item.id}`}
                          className="rounded-lg px-2.5 py-1.5 text-brand-700 hover:bg-brand-50"
                          title={`Voir le groupe ${item.nom}`}
                          aria-label={`Voir le groupe ${item.nom}`}
                        >
                          <i className="fa-solid fa-eye" aria-hidden="true" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          disabled={deletingId === item.id}
                          className="rounded-lg px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                          title={`Supprimer ${item.nom}`}
                          aria-label={`Supprimer ${item.nom}`}
                        >
                          {deletingId === item.id ? (
                            <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
                          ) : (
                            <i className="fa-solid fa-trash" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
