import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import FormField from "../../components/ui/FormField";
import ErrorState from "../../components/ui/ErrorState";
import EmptyState from "../../components/ui/EmptyState";
import { formatDate } from "../../utils/format";
import {
  getAllUsers,
  deleteUser,
  signUpEnseignantOuAdmin,
} from "../../services/userService";
import { useAuth } from "../../context/AuthContext";
const roles = [
  { value: "", label: "Tous" },
  { value: "ETUDIANT", label: "Etudiants" },
  { value: "ENSEIGNANT", label: "Enseignants" },
  { value: "ADMINISTRATEUR", label: "Administrateurs" },
];
const emptyForm = {
  nom: "",
  prenom: "",
  email: "",
  motDePasse: "",
  role: "ENSEIGNANT",
};
export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const role = searchParams.get("role") ?? "";
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    getAllUsers({ page: 1, limit: 100, role: role || undefined })
      .then((res) => setUsers(res.users))
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, [role]);
  useEffect(() => {
    load();
  }, [load]);
  const handleDelete = async (id, label) => {
    if (!window.confirm(`Supprimer le compte de ${label} ?`)) return;
    setDeletingId(id);
    try {
      await deleteUser(id);
      load();
    } catch (err) {
      window.alert(err.message);
    } finally {
      setDeletingId(null);
    }
  };
  const handleFormChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };
  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      await signUpEnseignantOuAdmin(form);
      setShowForm(false);
      setForm(emptyForm);
      load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="container-x pb-24 pt-32">
      {" "}
      {/* En-tête */}{" "}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-3xl font-semibold text-brand-950">
            {" "}
            Utilisateurs{" "}
          </h1>{" "}
          <p className="mt-1 text-sm text-slate-600">
            {" "}
            Gerez les comptes etudiants, enseignants et administrateurs.{" "}
          </p>{" "}
        </div>{" "}
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="btn btn-primary btn-sm"
        >
          {" "}
          <i className="fa-solid fa-user-plus" aria-hidden="true" /> Nouveau
          compte enseignant / admin{" "}
        </button>{" "}
      </div>{" "}
      {/* Formulaire de création */}{" "}
      {showForm && (
        <form
          onSubmit={handleCreate}
          className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          {" "}
          <h2 className="font-sans text-lg font-semibold text-slate-900">
            {" "}
            Creer un compte enseignant ou administrateur{" "}
          </h2>{" "}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {" "}
            <FormField
              label="Nom"
              name="nom"
              value={form.nom}
              onChange={handleFormChange}
            />{" "}
            <FormField
              label="Prenom"
              name="prenom"
              value={form.prenom}
              onChange={handleFormChange}
            />{" "}
            <FormField
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleFormChange}
            />{" "}
            <FormField
              label="Mot de passe"
              name="motDePasse"
              type="password"
              value={form.motDePasse}
              onChange={handleFormChange}
            />{" "}
            <div>
              {" "}
              <label
                htmlFor="field-role"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                {" "}
                Role{" "}
              </label>{" "}
              <select
                id="field-role"
                name="role"
                value={form.role}
                onChange={handleFormChange}
                className="input"
              >
                {" "}
                <option value="ENSEIGNANT">Enseignant</option>{" "}
                <option value="ADMINISTRATEUR">Administrateur</option>{" "}
              </select>{" "}
            </div>{" "}
          </div>{" "}
          {/* Erreur du formulaire */}{" "}
          {formError && (
            <p
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
            >
              {" "}
              <i
                className="fa-solid fa-triangle-exclamation mt-0.5"
                aria-hidden="true"
              />{" "}
              {formError}{" "}
            </p>
          )}{" "}
          {/* Boutons */}{" "}
          <div className="mt-5 flex gap-3">
            {" "}
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary btn-sm"
            >
              {" "}
              {saving && (
                <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
              )}{" "}
              Creer le compte{" "}
            </button>{" "}
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="btn btn-outline btn-sm"
            >
              {" "}
              Annuler{" "}
            </button>{" "}
          </div>{" "}
        </form>
      )}{" "}
      {/* Filtres par rôle */}{" "}
      <div className="mt-8 flex flex-wrap gap-2">
        {" "}
        {roles.map((r) => (
          <button
            key={r.value}
            type="button"
            onClick={() => setSearchParams(r.value ? { role: r.value } : {})}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${role === r.value ? "bg-brand-700 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
          >
            {" "}
            {r.label}{" "}
          </button>
        ))}{" "}
      </div>{" "}
      {/* Contenu */}{" "}
      <div className="mt-6" aria-live="polite">
        {" "}
        {/* Chargement */}{" "}
        {loading && (
          <div className="space-y-3" aria-busy="true">
            {" "}
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-14 animate-pulse rounded-xl bg-slate-100"
              />
            ))}{" "}
          </div>
        )}{" "}
        {/* Erreur */}{" "}
        {!loading && error && (
          <ErrorState message={error.message} onRetry={load} />
        )}{" "}
        {/* Aucun utilisateur */}{" "}
        {!loading && !error && users.length === 0 && (
          <EmptyState
            icon="fa-users"
            title="Aucun utilisateur"
            description="Aucun compte ne correspond a ce filtre."
          />
        )}{" "}
        {/* Tableau des utilisateurs */}{" "}
        {!loading && !error && users.length > 0 && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {" "}
            <table className="w-full text-left text-sm">
              {" "}
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                {" "}
                <tr>
                  {" "}
                  <th className="px-5 py-3 font-semibold"> Nom </th>{" "}
                  <th className="px-5 py-3 font-semibold"> Email </th>{" "}
                  <th className="px-5 py-3 font-semibold"> Role </th>{" "}
                  <th className="px-5 py-3 font-semibold"> Inscrit le </th>{" "}
                  <th className="px-5 py-3 text-right font-semibold">
                    {" "}
                    Actions{" "}
                  </th>{" "}
                </tr>{" "}
              </thead>{" "}
              <tbody className="divide-y divide-slate-100">
                {" "}
                {users.map((u) => {
                  const isCurrentUser = u.id === currentUser?.id;
                  const isDeleting = deletingId === u.id;
                  return (
                    <tr key={u.id}>
                      {" "}
                      {/* Nom */}{" "}
                      <td className="px-5 py-3 font-medium text-slate-900">
                        {" "}
                        {u.prenom} {u.nom}{" "}
                      </td>{" "}
                      {/* Email */}{" "}
                      <td className="px-5 py-3 text-slate-600"> {u.email} </td>{" "}
                      {/* Rôle */}{" "}
                      <td className="px-5 py-3">
                        {" "}
                        <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
                          {" "}
                          {u.role}{" "}
                        </span>{" "}
                      </td>{" "}
                      {/* Date */}{" "}
                      <td className="px-5 py-3 text-slate-500">
                        {" "}
                        {u.dateCreation ? formatDate(u.dateCreation) : "—"}{" "}
                      </td>{" "}
                      {/* Actions */}{" "}
                      <td className="px-5 py-3 text-right">
                        {" "}
                        <button
                          type="button"
                          onClick={() =>
                            handleDelete(u.id, `${u.prenom} ${u.nom}`)
                          }
                          disabled={isDeleting || isCurrentUser}
                          title={
                            isCurrentUser
                              ? "Vous ne pouvez pas supprimer votre propre compte"
                              : `Supprimer ${u.prenom} ${u.nom}`
                          }
                          aria-label={
                            isCurrentUser
                              ? "Vous ne pouvez pas supprimer votre propre compte"
                              : `Supprimer ${u.prenom} ${u.nom}`
                          }
                          className="rounded-lg px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {" "}
                          {isDeleting ? (
                            <i
                              className="fa-solid fa-spinner fa-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <i
                              className="fa-solid fa-trash"
                              aria-hidden="true"
                            />
                          )}{" "}
                        </button>{" "}
                      </td>{" "}
                    </tr>
                  );
                })}{" "}
              </tbody>{" "}
            </table>{" "}
          </div>
        )}{" "}
      </div>{" "}
    </div>
  );
}
