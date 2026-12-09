import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import FormField from '../../components/ui/FormField';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import { getAllTP, createTP, deleteTP } from '../../services/tpService';

const emptyForm = { titre: '', description: '' };

export default function AdminTPPage() {
  const [items, setItems] = useState([]);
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
    getAllTP({ limit: 100 })
      .then((res) => setItems(res.tps))
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      await createTP(form);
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
    if (!window.confirm(`Supprimer le TP "${item.titre}" ? Cette action est irréversible.`)) return;
    setDeletingId(item.id);
    try {
      await deleteTP(item.id);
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
          <h1 className="text-3xl font-semibold text-brand-950">Travaux pratiques</h1>
          <p className="mt-1 text-sm text-slate-600">
            Créez un TP puis ouvrez-le pour définir son matériel, ses réactifs et sa procédure de référence.
          </p>
        </div>
        <button type="button" onClick={() => setShowForm((s) => !s)} className="btn btn-primary btn-sm">
          <i className="fa-solid fa-plus" aria-hidden="true" />
          Nouveau TP
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-sans text-lg font-semibold text-slate-900">Nouveau TP</h2>
          <div className="mt-4 space-y-4">
            <FormField label="Titre" name="titre" value={form.titre} onChange={handleChange} placeholder="TP N°1 - Dosage acido-basique" />
            <FormField
              label="Description"
              name="description"
              as="textarea"
              rows={4}
              value={form.description}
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
              Créer le TP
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
              <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        )}
        {!loading && error && <ErrorState message={error.message} onRetry={load} />}
        {!loading && !error && items.length === 0 && (
          <EmptyState icon="fa-flask" title="Aucun TP" description="Créez le premier TP via le bouton ci-dessus." />
        )}
        {!loading && !error && items.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            {items.map((tp) => (
              <div key={tp.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="font-sans text-lg font-semibold text-slate-900">{tp.titre}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-slate-600">{tp.description}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1">{tp.equipements?.length ?? 0} équipement(s)</span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1">{tp.reactifs?.length ?? 0} réactif(s)</span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1">{tp.etapesAttendues?.length ?? 0} étape(s)</span>
                </div>
                <div className="mt-4 flex gap-3">
                  <Link to={`/admin/tp/${tp.id}`} className="btn btn-outline btn-sm">
                    <i className="fa-solid fa-sliders" aria-hidden="true" />
                    Configurer
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(tp)}
                    disabled={deletingId === tp.id}
                    title={`Supprimer ${tp.titre}`}
                    aria-label={`Supprimer ${tp.titre}`}
                    className="rounded-lg px-2.5 py-1.5 text-sm text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                  >
                    {deletingId === tp.id ? (
                      <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
                    ) : (
                      <i className="fa-solid fa-trash" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
