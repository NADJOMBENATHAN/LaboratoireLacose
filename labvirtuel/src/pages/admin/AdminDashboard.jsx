import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const modules = [
  {
    icon: 'fa-flask',
    title: 'Laboratoire virtuel',
    text: 'TP, équipements, réactifs, réactions et groupes.',
    to: '/admin/laboratoire',
  },
  {
    icon: 'fa-newspaper',
    title: 'Actualites',
    text: 'Creer, modifier et publier les actualites.',
    to: '/admin/actualites',
  },
  {
    icon: 'fa-file-lines',
    title: 'Publications',
    text: 'Gerer les articles scientifiques et leurs auteurs.',
    to: '/admin/publications',
  },
  {
    icon: 'fa-user-graduate',
    title: 'Chercheurs',
    text: "Gerer les profils de l'equipe enseignante.",
    to: '/admin/utilisateurs?role=ENSEIGNANT',
  },
  {
    icon: 'fa-users-gear',
    title: 'Utilisateurs',
    text: 'Gerer tous les comptes et les roles.',
    to: '/admin/utilisateurs',
  },
];

export default function AdminDashboard() {
  const { user } = useAuth();

  return (
    <div className="container-x pb-24 pt-32">
      <h1 className="text-3xl font-semibold text-brand-950">Espace administrateur</h1>
      <p className="mt-2 text-slate-600">
        Bonjour {user ? `${user.prenom} ${user.nom}` : ''}. Choisissez un module a gerer.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {modules.map((m) => (
          <Link
            key={m.title}
            to={m.to}
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-lg text-brand-700">
              <i className={`fa-solid ${m.icon}`} aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-sans text-lg font-semibold text-slate-900 group-hover:text-brand-700">
              {m.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{m.text}</p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-700">
              Gerer
              <i className="fa-solid fa-arrow-right text-xs transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
