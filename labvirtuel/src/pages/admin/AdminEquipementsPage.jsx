import { useCallback, useEffect, useState } from 'react';
import FormField from '../../components/ui/FormField';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import {
  getAllEquipements,
  createEquipement,
  updateEquipement,
  deleteEquipement,
} from '../../services/equipementService';

const emptyForm = { nom: '', type: '', modele3D: '' };

export default function AdminEquipementsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    getAllEquipements()
      .then(setItems)
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditingId('new');
    setForm(emptyForm);
    setFormError('');
  };
  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({ nom: item.nom, type: item.type, modele3D: item.modele3D ?? '' });
    setFormError('');
  };
  const closeForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError('');
  };
  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.nom.trim().length < 2 || form.type.trim().length < 2) {
      setFormError('Le nom et le type doivent contenir au moins 2 caractères.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      if (editingId === 'new') {
        await createEquipement(form);
      } else {
        await updateEquipement(editingId, form);
      }
      closeForm();
      load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Supprimer l'équipement "${item.nom}" ?`)) return;
    setDeletingId(item.id);
    try {
      await deleteEquipement(item.id);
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
          <h1 className="text-3xl font-semibold text-brand-950">Équipements</h1>
          <p className="mt-1 text-sm text-slate-600">Le matériel de laboratoire utilisable dans les TP virtuels.</p>
        </div>
        <button type="button" onClick={openCreate} className="btn btn-primary btn-sm">
          <i className="fa-solid fa-plus" aria-hidden="true" />
          Ajouter
        </button>
      </div>

      {editingId && (
        <form onSubmit={handleSubmit} className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-sans text-lg font-semibold text-slate-900">
            {editingId === 'new' ? 'Nouvel équipement' : "Modifier l'équipement"}
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <FormField label="Nom" name="nom" value={form.nom} onChange={handleChange} />
            <FormField label="Type / catégorie" name="type" value={form.type} onChange={handleChange} />
            <FormField
              label="Modèle 3D (optionnel)"
              name="modele3D"
              value={form.modele3D}
              onChange={handleChange}
              placeholder="/models/equipements/exemple.glb"
              className="sm:col-span-2"
            />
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
              Enregistrer
            </button>
            <button type="button" onClick={closeForm} className="btn btn-outline btn-sm">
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
          <EmptyState icon="fa-flask-vial" title="Aucun équipement" description="Ajoutez le premier équipement via le bouton ci-dessus." />
        )}
        {!loading && !error && items.length > 0 && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Nom</th>
                  <th className="px-5 py-3 font-semibold">Type</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-5 py-3 font-medium text-slate-900">{item.nom}</td>
                    <td className="px-5 py-3 text-slate-600">{item.type}</td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="rounded-lg px-2.5 py-1.5 text-brand-700 hover:bg-brand-50"
                          title={`Modifier ${item.nom}`}
                          aria-label={`Modifier ${item.nom}`}
                        >
                          <i className="fa-solid fa-pen" aria-hidden="true" />
                        </button>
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
