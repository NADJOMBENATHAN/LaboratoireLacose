import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/** Protège une page : redirige vers /connexion si l'utilisateur n'est pas connecté (ou n'a pas le rôle).
 * `role` peut être une chaîne unique ou un tableau de rôles autorisés.
 * La comparaison ignore la casse pour éviter tout souci de correspondance exacte. */
export default function ProtectedRoute({ role, children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to="/connexion" replace state={{ from: location.pathname }} />;
  if (role) {
    const roleActuel = (user.role ?? '').toLowerCase();
    const rolesAutorises = (Array.isArray(role) ? role : [role]).map((r) => r.toLowerCase());
    if (!rolesAutorises.includes(roleActuel)) return <Navigate to="/" replace />;
  }
  return children;
}
