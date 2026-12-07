import { decodeHTML } from 'entities';
import { edgeUrl } from '../constants/jikan';

const baseUrl = process.env.EXPO_PUBLIC_JIKAN_BASE_URL?.trim().replace(/\/+$/, '') || edgeUrl;

type ApiImage = { medium?: string | null; jpg?: { image_url?: string | null } };
type Person = { name?: string; imageUrl?: string | null; images?: ApiImage };
type Voice = Person & { language?: string; person?: Person };
type Character = Person & {
  role?: string;
  character?: Person;
  voiceActors?: Voice[];
  voice_actors?: Voice[];
};
type Staff = Person & { person?: Person; role?: string; positions?: string[] };
type Video = { title?: string; videoUrl?: string; trailer?: Trailer };
type Trailer = {
  youtubeId?: string | null;
  youtube_id?: string | null;
  url?: string | null;
  embedUrl?: string | null;
  embed_url?: string | null;
};

export type FilmDetails = {
  id: string;
  title: string;
  bookable: boolean;
  poster?: string;
  synopsis?: string;
  rating?: string;
  score?: number;
  genre?: string;
  duration?: string;
  release?: string;
  studios: string[];
  producers: string[];
  source?: string;
  trailerId?: string;
};

export type Credit = { name: string; description?: string; image?: string };

type FilmPayload = Person & {
  malId?: number;
  mal_id?: number;
  title?: string;
  titleEnglish?: string | null;
  title_english?: string | null;
  synopsis?: string | null;
  type?: string | null;
  status?: string | null;
  rating?: string | null;
  score?: number | null;
  genres?: { name: string }[];
  studios?: { name: string }[];
  producers?: { name: string }[];
  duration?: string | null;
  aired?: { string?: string | null; from?: string | null };
  source?: string | null;
  trailer?: Trailer | null;
};

function imageOf(person?: Person) {
  const image = person?.imageUrl ?? person?.images?.medium ?? person?.images?.jpg?.image_url;
  return image?.startsWith('https://') ? image : undefined;
}

function youtubeId(value?: string | null) {
  if (!value) return undefined;
  if (/^[\w-]{11}$/.test(value)) return value;
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    if (
      ![
        'youtube.com',
        'www.youtube.com',
        'youtube-nocookie.com',
        'www.youtube-nocookie.com',
        'youtu.be',
      ].includes(host)
    )
      return undefined;
    const id =
      host === 'youtu.be'
        ? url.pathname.slice(1)
        : (url.searchParams.get('v') ?? url.pathname.match(/^\/embed\/([\w-]{11})/)?.[1]);
    return id && /^[\w-]{11}$/.test(id) ? id : undefined;
  } catch {
    return undefined;
  }
}

function trailerId(trailer?: Trailer | null) {
  return youtubeId(
    trailer?.youtubeId ?? trailer?.youtube_id ?? trailer?.embedUrl ?? trailer?.embed_url ?? trailer?.url,
  );
}

async function get<T>(path: string, signal: AbortSignal): Promise<T | null> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal.addEventListener('abort', abort);
  const timer = setTimeout(abort, 15000);
  try {
    if (signal.aborted) abort();
    const response = await fetch(`${baseUrl}${path}`, { signal: controller.signal });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`Movie service returned ${response.status}`);
    const result: { data: T } = await response.json();
    return result.data;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', abort);
  }
}

export async function getFilmDetails(id: string, signal: AbortSignal): Promise<FilmDetails | null> {
  const film = await get<FilmPayload>(`/anime/${id}`, signal);
  if (!film || film.type?.toLowerCase() !== 'movie' || film.rating?.toLowerCase().startsWith('rx'))
    return null;
  return {
    id: `jikan-${film.malId ?? film.mal_id ?? id}`,
    title: film.titleEnglish || film.title_english || film.title || 'Untitled',
    bookable: film.status === 'Finished Airing' || film.status === 'Currently Airing',
    poster: imageOf(film),
    synopsis: film.synopsis ? decodeHTML(film.synopsis) : undefined,
    rating: film.rating?.split(' - ')[0],
    score: film.score && film.score > 0 ? film.score : undefined,
    genre: film.genres?.map((genre) => genre.name).join(' / '),
    duration: film.duration ?? undefined,
    release: film.aired?.string || film.aired?.from?.slice(0, 10) || undefined,
    studios: film.studios?.map((studio) => studio.name) ?? [],
    producers: film.producers?.map((producer) => producer.name) ?? [],
    source: film.source ?? undefined,
    trailerId: trailerId(film.trailer),
  };
}

export async function getFilmCast(id: string, signal: AbortSignal): Promise<Credit[]> {
  const characters = await get<Character[]>(`/anime/${id}/characters`, signal);
  if (!Array.isArray(characters)) throw new Error('Cast unavailable');
  return characters.flatMap((item) => {
    const character = item.character ?? item;
    const voices = item.voiceActors ?? item.voice_actors ?? [];
    const actor = voices.find((voice) => voice.language === 'Japanese') ?? voices[0];
    if (!character.name) return [];
    return [
      {
        name: character.name,
        description: actor?.person?.name ?? actor?.name ?? item.role,
        image: imageOf(character),
      },
    ];
  });
}

export async function getFilmStaff(id: string, signal: AbortSignal): Promise<Credit[]> {
  const staff = await get<Staff[]>(`/anime/${id}/staff`, signal);
  if (!Array.isArray(staff)) throw new Error('Production team unavailable');
  return staff.flatMap((item) => {
    const person = item.person ?? item;
    if (!person.name) return [];
    return [
      {
        name: person.name,
        description: item.positions?.join(', ') || item.role,
        image: imageOf(person),
      },
    ];
  });
}

export async function getFilmTrailer(id: string, signal: AbortSignal) {
  const result = await get<{ promos?: Video[] }>(`/anime/${id}/videos`, signal);
  return result?.promos
    ?.map((video) => trailerId(video.trailer) ?? youtubeId(video.videoUrl))
    .find(Boolean);
}
