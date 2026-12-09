import { useCallback, useEffect, useState } from 'react';
import FormField from '../../components/ui/FormField';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import { getAllReactions, createReaction, updateReaction, deleteReaction, associerReactifsReaction } from '../../services/reactionService';
import { getAllReactifs } from '../../services/reactifService';

const emptyForm = { equation: '', typeReaction: '', effetVisuel: '' };

export default function AdminReactionsPage() {
  const [items, setItems] = useState([]);
  const [reactifsDisponibles, setReactifsDisponibles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [selectedReactifs, setSelectedReactifs] = useState([]);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    Promise.all([getAllReactions({ limit: 100 }), getAllReactifs({ limit: 100 })])
      .then(([reactionsRes, reactifsRes]) => {
        setItems(reactionsRes.reactions);
        setReactifsDisponibles(reactifsRes.reactifs);
      })
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditingId('new');
    setForm(emptyForm);
    setSelectedReactifs([]);
    setFormError('');
  };
  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({ equation: item.equation, typeReaction: item.typeReaction, effetVisuel: item.effetVisuel });
    setSelectedReactifs(item.reactifs?.map((r) => r.id) ?? []);
    setFormError('');
  };
  const closeForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setSelectedReactifs([]);
    setFormError('');
  };
  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const toggleReactif = (id) =>
    setSelectedReactifs((prev) => (prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      let reaction;
      if (editingId === 'new') {
        reaction = await createReaction(form);
      } else {
        reaction = await updateReaction(editingId, form);
      }
      if (selectedReactifs.length > 0) {
        await associerReactifsReaction(reaction.id, selectedReactifs);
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
    if (!window.confirm(`Supprimer la réaction "${item.equation}" ?`)) return;
    setDeletingId(item.id);
    try {
      await deleteReaction(item.id);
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
          <h1 className="text-3xl font-semibold text-brand-950">Réactions</h1>
          <p className="mt-1 text-sm text-slate-600">Les réactions de référence pouvant être associées aux TP.</p>
        </div>
        <button type="button" onClick={openCreate} className="btn btn-primary btn-sm">
          <i className="fa-solid fa-plus" aria-hidden="true" />
          Ajouter
        </button>
      </div>

      {editingId && (
        <form onSubmit={handleSubmit} className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-sans text-lg font-semibold text-slate-900">
            {editingId === 'new' ? 'Nouvelle réaction' : 'Modifier la réaction'}
          </h2>
          <div className="mt-4 grid gap-4">
            <FormField label="Équation" name="equation" value={form.equation} onChange={handleChange} placeholder="HCl + NaOH → NaCl + H2O" />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Type de réaction" name="typeReaction" value={form.typeReaction} onChange={handleChange} placeholder="Acido-basique" />
              <FormField label="Effet visuel" name="effetVisuel" value={form.effetVisuel} onChange={handleChange} placeholder="Changement de couleur (virage)" />
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Réactifs participants</p>
              <div className="grid max-h-48 grid-cols-2 gap-2 overflow-y-auto rounded-xl border border-slate-200 p-3 sm:grid-cols-3">
                {reactifsDisponibles.map((r) => (
                  <label key={r.id} className="flex items-center gap-2 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={selectedReactifs.includes(r.id)}
                      onChange={() => toggleReactif(r.id)}
                      className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-500"
                    />
                    {r.nom}
                  </label>
                ))}
                {reactifsDisponibles.length === 0 && <p className="col-span-full text-sm text-slate-500">Aucun réactif disponible.</p>}
              </div>
            </div>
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
          <EmptyState icon="fa-atom" title="Aucune réaction" description="Ajoutez la première réaction via le bouton ci-dessus." />
        )}
        {!loading && !error && items.length > 0 && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Équation</th>
                  <th className="px-5 py-3 font-semibold">Type</th>
                  <th className="px-5 py-3 font-semibold">Réactifs</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-5 py-3 font-medium text-slate-900">{item.equation}</td>
                    <td className="px-5 py-3 text-slate-600">{item.typeReaction}</td>
                    <td className="px-5 py-3 text-slate-600">{item.reactifs?.map((r) => r.nom).join(', ') || '—'}</td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="rounded-lg px-2.5 py-1.5 text-brand-700 hover:bg-brand-50"
                          title={`Modifier ${item.equation}`}
                          aria-label={`Modifier ${item.equation}`}
                        >
                          <i className="fa-solid fa-pen" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          disabled={deletingId === item.id}
                          className="rounded-lg px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                          title={`Supprimer ${item.equation}`}
                          aria-label={`Supprimer ${item.equation}`}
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
