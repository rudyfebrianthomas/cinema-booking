import { useEffect, useState } from 'react';
import {
  getFilmCast,
  getFilmDetails,
  getFilmStaff,
  getFilmTrailer,
  type Credit,
  type FilmDetails,
} from '../lib/jikan-details';

type Section<T> = { value?: T; error?: boolean };

export function useFilmDetails(id: string) {
  const [film, setFilm] = useState<FilmDetails | null>();
  const [error, setError] = useState(false);
  const [cast, setCast] = useState<Section<Credit[]>>({});
  const [staff, setStaff] = useState<Section<Credit[]>>({});
  const [trailer, setTrailer] = useState<Section<string | undefined>>({});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const timers: ReturnType<typeof setTimeout>[] = [];
    setFilm(undefined);
    setError(false);
    setCast({});
    setStaff({});
    setTrailer({});
    getFilmDetails(id, controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) setFilm(value);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });

    const load = <T>(
      delay: number,
      request: () => Promise<T>,
      update: (section: Section<T>) => void,
    ) => {
      timers.push(
        setTimeout(() => {
          request()
            .then((value) => {
              if (!controller.signal.aborted) update({ value });
            })
            .catch(() => {
              if (!controller.signal.aborted) update({ error: true });
            });
        }, delay),
      );
    };
    load(450, () => getFilmCast(id, controller.signal), setCast);
    load(900, () => getFilmStaff(id, controller.signal), setStaff);
    load(1350, () => getFilmTrailer(id, controller.signal), setTrailer);
    return () => {
      controller.abort();
      timers.forEach(clearTimeout);
    };
  }, [id, attempt]);

  return { film, error, cast, staff, trailer, retry: () => setAttempt((count) => count + 1) };
}
