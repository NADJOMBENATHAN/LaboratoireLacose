import { useCallback, useEffect, useState } from 'react';
import FormField from '../../components/ui/FormField';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import { formatDate } from '../../utils/format';
import {
  getPublications,
  createPublication,
  updatePublication,
  deletePublication,
} from '../../services/publicationService';

const emptyForm = { titre: '', contenu: '' };
const PAGE_SIZE = 8;

/**
 * Page d'administration generique pour le modele Publication, filtree par `type`
 * ("publication" ou "actualite"). Permet de lister, creer, modifier et supprimer.
 */
export default function AdminContentPage({ type, title, icon }) {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [editingId, setEditingId] = useState(null); // null = pas de formulaire ouvert, 'new' = creation
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    getPublications({ page, limit: PAGE_SIZE, type })
      .then((res) => {
        setItems(res.publications);
        setTotalPages(res.pagination.totalPages);
      })
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, [page, type]);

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
    setForm({ titre: item.titre, contenu: item.contenu });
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
    if (form.titre.trim().length < 3) {
      setFormError('Le titre doit contenir au moins 3 caracteres.');
      return;
    }
    if (form.contenu.trim().length < 1) {
      setFormError('Le contenu ne peut pas etre vide.');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      if (editingId === 'new') {
        await createPublication({ titre: form.titre, contenu: form.contenu, type });
        setPage(1);
      } else {
        await updatePublication(editingId, { titre: form.titre, contenu: form.contenu });
      }
      closeForm();
      load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer definitivement cet element ?')) return;
    setDeletingId(id);
    try {
      await deletePublication(id);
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
          <h1 className="text-3xl font-semibold text-brand-950">{title}</h1>
          <p className="mt-1 text-sm text-slate-600">Creez, modifiez ou supprimez le contenu publie sur le site.</p>
        </div>
        <button type="button" onClick={openCreate} className="btn btn-primary btn-sm">
          <i className="fa-solid fa-plus" aria-hidden="true" />
          Ajouter
        </button>
      </div>

      {editingId && (
        <form
          onSubmit={handleSubmit}
          className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="font-sans text-lg font-semibold text-slate-900">
            {editingId === 'new' ? 'Nouvel element' : "Modifier l'element"}
          </h2>
          <div className="mt-4 space-y-4">
            <FormField label="Titre" name="titre" value={form.titre} onChange={handleChange} />
            <FormField
              label="Contenu"
              name="contenu"
              as="textarea"
              rows={5}
              value={form.contenu}
              onChange={handleChange}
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
              <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        )}

        {!loading && error && <ErrorState message={error.message} onRetry={load} />}

        {!loading && !error && items.length === 0 && (
          <EmptyState icon={icon} title="Aucun element" description="Ajoutez le premier element via le bouton ci-dessus." />
        )}

        {!loading && !error && items.length > 0 && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Titre</th>
                  <th className="px-5 py-3 font-semibold">Auteur</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="max-w-xs truncate px-5 py-3 font-medium text-slate-900">{item.titre}</td>
                    <td className="px-5 py-3 text-slate-600">
                      {item.utilisateur ? `${item.utilisateur.prenom} ${item.utilisateur.nom}` : '—'}
                    </td>
                    <td className="px-5 py-3 text-slate-500">{formatDate(item.datePublication)}</td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="rounded-lg px-2.5 py-1.5 text-brand-700 hover:bg-brand-50"
                          title={`Modifier ${item.titre}`}
                          aria-label={`Modifier ${item.titre}`}
                        >
                          <i className="fa-solid fa-pen" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          disabled={deletingId === item.id}
                          className="rounded-lg px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                          title={`Supprimer ${item.titre}`}
                          aria-label={`Supprimer ${item.titre}`}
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

        {!loading && !error && <Pagination page={page} totalPages={totalPages} onChange={setPage} label={`Pagination ${title}`} />}
      </div>
    </div>
  );
}
