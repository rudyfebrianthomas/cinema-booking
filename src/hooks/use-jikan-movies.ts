import { useEffect, useState } from 'react';
import type { Movie } from '../data/movies';
import { getJikanMovies } from '../lib/jikan';

export function useJikanMovies(status: Movie['status'], query: string) {
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(
      async () => {
        try {
          const next = await getJikanMovies(status, query, page, controller.signal);
          if (controller.signal.aborted) return;
          setMovies((previous) => {
            const merged = page === 1 ? next.movies : [...previous, ...next.movies];
            return [...new Map(merged.map((movie) => [movie.id, movie])).values()];
          });
          setHasNextPage(next.hasNextPage);
          setState('ready');
        } catch {
          if (!controller.signal.aborted) setState('error');
        }
      },
      query && page === 1 ? 450 : 0,
    );

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [status, query, page, attempt]);

  return {
    movies,
    hasNextPage,
    state,
    loadMore() {
      setState('loading');
      setPage(page + 1);
    },
    retry() {
      setState('loading');
      setAttempt(attempt + 1);
    },
  };
}
