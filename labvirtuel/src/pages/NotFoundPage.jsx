import { Link } from 'react-router-dom';
import EmptyState from '../components/ui/EmptyState';

export default function NotFoundPage() {
  return (
    <div className="container-x pb-24 pt-40">
      <EmptyState
        icon="fa-compass"
        title="Page introuvable"
        description="L'adresse demandée n'existe pas ou a été déplacée."
        action={
          <Link to="/" className="btn btn-primary">
            Retour à l'accueil
          </Link>
        }
      />
    </div>
  );
}
