import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import FormField from "../components/ui/FormField";
import { validateLogin } from "../utils/validators";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  // State local du formulaire (email + motDePasse)
  const [values, setValues] = useState({ email: "", motDePasse: "" });
  // Erreurs de validation par champ
  const [errors, setErrors] = useState({});
  // Erreur globale renvoyée par le service
  const [submitError, setSubmitError] = useState("");
  // Indicateur de chargement
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 1) Validation côté client
    const found = validateLogin(values);
    setErrors(found);

    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      document.getElementById(`field-${firstInvalid}`)?.focus();
      return;
    }

    // 2) Appel au service de connexion
    setLoading(true);
    setSubmitError("");
    try {
      // login() met a jour le contexte d'authentification global (Header, routes
      // protegees, dashboard admin se mettent a jour immediatement)
      const user = await login({
        email: values.email,
        motDePasse: values.motDePasse,
      });

      const from = location.state?.from;
      const fallback = user.role === "administrateur" ? "/admin" : "/";
      navigate(from ?? fallback, { replace: true });
    } catch (err) {
      setSubmitError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center bg-slate-50 px-4 pb-16 pt-32">
      <div className="mx-auto w-full max-w-md rounded-3xl border border-slate-100 bg-white p-8 shadow-xl shadow-brand-900/5 sm:p-10">
        <h1 className="text-3xl font-semibold text-brand-950">Se connecter</h1>

        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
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
            autoComplete="current-password"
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
            Se connecter
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Pas encore de compte ?{" "}
          <Link
            to="/inscription"
            className="font-semibold text-brand-700 underline-offset-4 hover:underline"
          >
            S'inscrire
          </Link>
        </p>
      </div>
    </div>
  );
}
