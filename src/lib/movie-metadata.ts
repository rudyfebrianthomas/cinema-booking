import type { Movie } from '../data/movies';

export function movieMetadata(movie: Movie, includeRating = false) {
  return [
    movie.genre,
    movie.year,
    movie.duration && `${movie.duration} min`,
    includeRating && movie.rating,
  ]
    .filter(Boolean)
    .join(' · ');
}
