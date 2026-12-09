import { Link } from 'react-router-dom';
import PublicationCard from './PublicationCard';
import SectionTitle from '../ui/SectionTitle';
import Pagination from '../ui/Pagination';
import Reveal from '../ui/Reveal';
import CardSkeleton from '../ui/CardSkeleton';
import EmptyState from '../ui/EmptyState';
import ErrorState from '../ui/ErrorState';
import { usePaginatedResource } from '../../hooks/usePaginatedResource';
import { getPublications } from '../../services/api';

export default function Publications({ pageSize = 4, showAllButton = true, standalone = false }) {
  const { items, page, setPage, totalPages, loading, error, reload } = usePaginatedResource(getPublications, pageSize);

  let content;
  if (loading) {
    content = (
      <div className="grid gap-6 md:grid-cols-2" aria-busy="true">
        {Array.from({ length: pageSize }).map((_, i) => (
          <CardSkeleton key={i} variant="publication" />
        ))}
      </div>
    );
  } else if (error) {
    content = <ErrorState onRetry={reload} />;
  } else if (items.length === 0) {
    content = (
      <EmptyState
        icon="fa-file-lines"
        title="Aucune publication disponible"
        description="Les articles du laboratoire seront listés ici dès leur publication."
      />
    );
  } else {
    content = (
      <div className="grid gap-6 md:grid-cols-2">
        {items.map((publication, i) => (
          <Reveal key={publication.id} delay={i * 80} className="h-full">
            <PublicationCard publication={publication} />
          </Reveal>
        ))}
      </div>
    );
  }

  return (
    <section id="publications" className={`section bg-white ${standalone ? 'pt-32 sm:pt-36' : ''}`}>
      <div className="container-x">
        <SectionTitle
          eyebrow="Production scientifique"
          title="Publications scientifiques"
          description="Les travaux récents de nos équipes, publiés dans des revues à comité de lecture."
        />
        <div className="mt-14" aria-live="polite">
          {content}
        </div>
        {!loading && !error && (
          <Pagination page={page} totalPages={totalPages} onChange={setPage} label="Pagination des publications" />
        )}
        {showAllButton && (
          <div className="mt-10 text-center">
            <Link to="/publications" className="btn btn-primary btn-lg">
              Voir toutes les publications
              <i className="fa-solid fa-arrow-right" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
