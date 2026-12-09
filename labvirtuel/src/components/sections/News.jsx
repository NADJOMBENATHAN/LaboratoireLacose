import NewsCard from './NewsCard';
import SectionTitle from '../ui/SectionTitle';
import Pagination from '../ui/Pagination';
import Reveal from '../ui/Reveal';
import CardSkeleton from '../ui/CardSkeleton';
import EmptyState from '../ui/EmptyState';
import ErrorState from '../ui/ErrorState';
import { usePaginatedResource } from '../../hooks/usePaginatedResource';
import { getNews } from '../../services/api';

export default function News({ pageSize = 3 }) {
  const { items, page, setPage, totalPages, loading, error, reload } = usePaginatedResource(getNews, pageSize);

  let content;
  if (loading) {
    content = (
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
        {Array.from({ length: pageSize }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    );
  } else if (error) {
    content = <ErrorState onRetry={reload} />;
  } else if (items.length === 0) {
    content = (
      <EmptyState
        icon="fa-newspaper"
        title="Aucune actualité pour le moment"
        description="Les prochaines annonces du laboratoire apparaîtront ici. Revenez bientôt !"
      />
    );
  } else {
    content = (
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item, i) => (
          <Reveal key={item.id} delay={i * 90} className="h-full">
            <NewsCard item={item} />
          </Reveal>
        ))}
      </div>
    );
  }

  return (
    <section id="actualites" className="section bg-slate-50">
      <div className="container-x">
        <SectionTitle
          eyebrow="Vie du laboratoire"
          title="Actualités du laboratoire"
          description="Financements, événements, partenariats et distinctions : suivez ce qui se passe au LARSI."
        />
        <div className="mt-14" aria-live="polite">
          {content}
        </div>
        {!loading && !error && (
          <Pagination page={page} totalPages={totalPages} onChange={setPage} label="Pagination des actualités" />
        )}
      </div>
    </section>
  );
}
