import type { ImageSourcePropType } from 'react-native';

export type Movie = {
  id: string;
  title: string;
  genre?: string;
  duration?: number;
  year?: string;
  rating?: string;
  image?: ImageSourcePropType;
  status: 'now' | 'soon';
};

export const featuredMovie = {
  id: 'the-quiet-dune',
  title: 'The Quiet Dune',
  genre: 'Sci-fi / Adventure',
  duration: 148,
  rating: '13+',
  image: require('../../assets/movies/dune.jpg'),
  description:
    'A cartographer follows a lost signal across a desert that shifts with every passing storm.',
  status: 'now',
} satisfies Movie & { description: string };

export const movies: readonly Movie[] = [
  featuredMovie,
  {
    id: 'after-midnight',
    title: 'After Midnight',
    genre: 'Thriller',
    duration: 106,
    rating: '17+',
    image: require('../../assets/movies/neon.jpg'),
    status: 'now',
  },
  {
    id: 'blue-below',
    title: 'Blue Below',
    genre: 'Documentary',
    duration: 92,
    rating: 'SU',
    image: require('../../assets/movies/ocean.jpg'),
    status: 'now',
  },
  {
    id: 'the-last-pines',
    title: 'The Last Pines',
    genre: 'Drama',
    duration: 117,
    rating: '13+',
    image: require('../../assets/movies/forest.jpg'),
    status: 'now',
  },
  {
    id: 'other-side-of-orbit',
    title: 'The Other Side of Orbit',
    genre: 'Sci-fi',
    duration: 124,
    rating: '13+',
    image: require('../../assets/movies/orbit.jpg'),
    status: 'soon',
  },
  {
    id: 'first-light',
    title: 'First Light',
    genre: 'Adventure',
    duration: 101,
    rating: '13+',
    image: require('../../assets/movies/sunrise.jpg'),
    status: 'soon',
  },
];

export const movieStatuses = [
  { id: 'now', label: 'Released' },
  { id: 'soon', label: 'Coming soon' },
] as const;
