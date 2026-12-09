import EmptyState from './EmptyState';

export default function ErrorState({ onRetry, message = 'Impossible de charger le contenu pour le moment.' }) {
  return (
    <EmptyState
      icon="fa-circle-xmark"
      title="Le chargement a échoué"
      description={message}
      action={
        onRetry && (
          <button type="button" onClick={onRetry} className="btn btn-primary btn-sm">
            <i className="fa-solid fa-rotate-right" aria-hidden="true" />
            Réessayer
          </button>
        )
      }
    />
  );
}
