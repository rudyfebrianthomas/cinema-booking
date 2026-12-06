import { animeGenres, edgeUrl } from '../constants/jikan';
import type { Movie } from '../data/movies';

const baseUrl = process.env.EXPO_PUBLIC_JIKAN_BASE_URL?.trim().replace(/\/+$/, '') || edgeUrl;
const sourceName = baseUrl.endsWith('/v4') ? 'Jikan' : 'Jikan-Edge';
const bookingPrefix = 'jikan-';

type Anime = {
  malId?: number;
  mal_id?: number;
  title: string;
  titleEnglish?: string | null;
  title_english?: string | null;
  type: string | null;
  score?: number | null;
  status?: string | null;
  rating?: string | null;
  duration?: string | null;
  startDate?: string | null;
  aired?: { from?: string | null };
  genres?: { name: string }[];
  imageUrl?: string | null;
  images?: { medium?: string | null; jpg?: { image_url?: string | null } };
};

type PageResponse = {
  data: Anime[];
};

export const catalogueSource = `${sourceName} / MyAnimeList`;
let featuredMovies: Movie[] | undefined;

export function getJikanId(movieId: string | undefined) {
  return typeof movieId === 'string' ? /^jikan-([1-9]\d*)$/.exec(movieId)?.[1] : undefined;
}

export async function getJikanMovies(query: string, signal: AbortSignal) {
  if (!query && featuredMovies) return featuredMovies;
  const params = new URLSearchParams({
    type: 'movie',
    status: 'complete',
    order_by: 'start_date',
    sort: 'desc',
  });
  params.set(baseUrl.endsWith('/v4') ? 'min_score' : 'score', '7');
  const genre = animeGenres.get(query.toLowerCase());
  if (genre) params.set('genres', genre);
  else if (query) params.set('q', query);

  const payload = await request<PageResponse>(`/anime?${params}`, signal);
  if (!Array.isArray(payload?.data)) throw new Error('Invalid anime catalogue response');

  const candidates = payload.data.flatMap((anime) => {
    const movie = toMovie(anime, 'now');
    return movie && movie.score !== undefined && movie.score >= 7 ? [movie] : [];
  });
  for (let index = candidates.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [candidates[index], candidates[other]] = [candidates[other], candidates[index]];
  }
  const movies = candidates.slice(0, 20);
  if (!query && !signal.aborted) featuredMovies = movies;
  return movies;
}

export async function getJikanMovie(id: string, signal: AbortSignal) {
  const payload = await request<{ data: Anime }>(`/anime/${id}`, signal);
  if (!payload) return null;
  const { data } = payload;
  if (!data) throw new Error('Invalid anime details response');
  return data.status === 'Finished Airing' || data.status === 'Currently Airing'
    ? toMovie(data, 'now')
    : null;
}

async function request<T>(path: string, signal: AbortSignal): Promise<T | null> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal.addEventListener('abort', abort);
  const timeout = setTimeout(abort, 12000);
  try {
    if (signal.aborted) abort();
    const response = await fetch(`${baseUrl}${path}`, { signal: controller.signal });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`Anime catalogue returned HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', abort);
  }
}

function toMovie(anime: Anime, status: Movie['status']): Movie | null {
  const id = anime.malId ?? anime.mal_id;
  const rating = anime.rating?.split(' - ')[0];
  if (!id || anime.type?.toLowerCase() !== 'movie' || rating?.toLowerCase() === 'rx') return null;

  const hours = Number(anime.duration?.match(/(\d+)\s*hr/)?.[1] ?? 0);
  const minutes = Number(anime.duration?.match(/(\d+)\s*min/)?.[1] ?? 0);
  const year = (anime.startDate ?? anime.aired?.from)?.match(/^\d{4}/)?.[0];
  const poster = anime.images?.medium ?? anime.images?.jpg?.image_url ?? anime.imageUrl;

  return {
    id: `${bookingPrefix}${id}`,
    title: anime.titleEnglish || anime.title_english || anime.title,
    genre: anime.genres?.map((genre) => genre.name).join(' / '),
    duration: hours * 60 + minutes || undefined,
    year,
    rating,
    score: anime.score ?? undefined,
    image: poster?.startsWith('https://') ? { uri: poster } : undefined,
    status,
  };
}
