import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import FormField from "../components/ui/FormField";
import { validateRegister } from "../utils/validators";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  // État local : tous les champs du formulaire d'inscription
  const [values, setValues] = useState({
    nom: "",
    prenom: "",
    email: "",
    motDePasse: "",
  });
  // Erreurs de validation par champ
  const [errors, setErrors] = useState({});
  // Erreur globale renvoyée par le service
  const [submitError, setSubmitError] = useState("");
  // Indicateur de chargement
  const [loading, setLoading] = useState(false);

  // Met à jour dynamiquement le champ modifié
  const handleChange = (e) =>
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 1) Validation côté client
    const found = validateRegister(values);
    setErrors(found);

    // 2) Focus sur le premier champ en erreur si nécessaire
    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      document.getElementById(`field-${firstInvalid}`)?.focus();
      return;
    }

    // 3) Appel au service d'inscription
    setLoading(true);
    setSubmitError("");
    try {
      await register({
        nom: values.nom,
        prenom: values.prenom,
        email: values.email,
        motDePasse: values.motDePasse,
      });

      // 4) Redirection vers la page de connexion avec un flag de succès
      navigate("/connexion", {
        replace: true,
        state: { registered: true, email: values.email },
      });
    } catch (err) {
      setSubmitError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center bg-slate-50 px-4 pb-16 pt-32">
      <div className="mx-auto w-full max-w-md rounded-3xl border border-slate-100 bg-white p-8 shadow-xl shadow-brand-900/5 sm:p-10">
        <h1 className="text-3xl font-semibold text-brand-950">
          Creer un compte
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Rejoignez la communaute du laboratoire pour suivre nos publications et
          nos evenements.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              label="Nom"
              name="nom"
              autoComplete="family-name"
              value={values.nom}
              onChange={handleChange}
              error={errors.nom}
            />
            <FormField
              label="Prenom"
              name="prenom"
              autoComplete="given-name"
              value={values.prenom}
              onChange={handleChange}
              error={errors.prenom}
            />
          </div>
          <FormField
            label="Adresse e-mail"
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={handleChange}
            error={errors.email}
          />
          <FormField
            label="Mot de passe"
            name="motDePasse"
            type="password"
            autoComplete="new-password"
            value={values.motDePasse}
            onChange={handleChange}
            error={errors.motDePasse}
          />

          {submitError && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl bg-rose-50 p-4 text-sm text-rose-700"
            >
              <i
                className="fa-solid fa-triangle-exclamation mt-0.5"
                aria-hidden="true"
              />
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary btn-lg w-full"
          >
            {loading && (
              <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
            )}
            S'inscrire
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Deja un compte ?{" "}
          <Link
            to="/connexion"
            className="font-semibold text-brand-700 underline-offset-4 hover:underline"
          >
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
