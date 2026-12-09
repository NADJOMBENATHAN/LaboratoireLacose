import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const modules = [
  { icon: 'fa-flask', title: 'Travaux pratiques', text: 'Créer les TP et leur procédure de référence.', to: '/admin/tp' },
  { icon: 'fa-flask-vial', title: 'Équipements', text: 'Le matériel disponible en laboratoire.', to: '/admin/equipements' },
  { icon: 'fa-vial', title: 'Réactifs', text: 'Les produits chimiques disponibles.', to: '/admin/reactifs' },
  { icon: 'fa-atom', title: 'Réactions', text: 'Les réactions de référence.', to: '/admin/reactions' },
  { icon: 'fa-people-group', title: 'Groupes', text: 'Groupes pédagogiques et enseignants responsables.', to: '/admin/groupes' },
];

export default function AdminLaboratoirePage() {
  const { isAdmin } = useAuth();
  return (
    <div className="container-x pb-24 pt-32">
      <Link to={isAdmin ? '/admin' : '/enseignant'} className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-900">
        <i className="fa-solid fa-arrow-left text-xs" aria-hidden="true" />
        {isAdmin ? 'Espace administrateur' : 'Espace enseignant'}
      </Link>
      <h1 className="mt-4 text-3xl font-semibold text-brand-950">Laboratoire virtuel</h1>
      <p className="mt-2 text-slate-600">Gérez le contenu pédagogique utilisé par les étudiants pour réaliser leurs TP.</p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((m) => (
          <Link
            key={m.title}
            to={m.to}
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-lg text-brand-700">
              <i className={`fa-solid ${m.icon}`} aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-sans text-lg font-semibold text-slate-900 group-hover:text-brand-700">{m.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{m.text}</p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-700">
              Gérer
              <i className="fa-solid fa-arrow-right text-xs transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
