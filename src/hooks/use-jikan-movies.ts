import { useEffect, useState } from 'react';
import type { Movie } from '../data/movies';
import { getJikanMovies } from '../lib/jikan';

export function useJikanMovies(query: string) {
  const [attempt, setAttempt] = useState(0);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(
      async () => {
        try {
          const next = await getJikanMovies(query, controller.signal);
          if (controller.signal.aborted) return;
          setMovies(next);
          setState('ready');
        } catch {
          if (!controller.signal.aborted) setState('error');
        }
      },
      query ? 450 : 0,
    );

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, attempt]);

  return {
    movies,
    state,
    retry() {
      setState('loading');
      setAttempt(attempt + 1);
    },
  };
}
