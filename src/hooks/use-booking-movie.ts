import { useEffect, useState } from 'react';
import type { Movie } from '../data/movies';
import { getJikanId, getJikanMovie } from '../lib/jikan';

export function useBookingMovie(movieId: string | undefined) {
  const id = getJikanId(movieId);
  const [movie, setMovie] = useState<Movie | null>();
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setMovie(undefined);
    setError(false);
    if (!id) {
      setMovie(null);
      return;
    }
    const controller = new AbortController();
    getJikanMovie(id, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setMovie(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [id, attempt]);

  return { movie, error, retry: () => setAttempt((value) => value + 1) };
}
