import { useEffect, useState } from 'react';

/**
 * Charge une ressource paginée via une fonction de service (ex. getNews).
 * `fetcher` doit être une référence stable (fonction importée, pas une fonction inline).
 */
export function usePaginatedResource(fetcher, limit) {
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({
    items: [],
    total: 0,
    totalPages: 1,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));

    fetcher({ page, limit })
      .then((res) => {
        if (cancelled) return;
        setState({
          items: res.items,
          total: res.total,
          totalPages: res.totalPages,
          loading: false,
          error: null,
        });
      })
      .catch((error) => {
        if (!cancelled) setState((s) => ({ ...s, loading: false, error }));
      });

    return () => {
      cancelled = true;
    };
  }, [fetcher, page, limit, reloadKey]);

  return { ...state, page, setPage, reload: () => setReloadKey((k) => k + 1) };
}
