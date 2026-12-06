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

export const movieStatuses = [
  { id: 'now', label: 'Released' },
  { id: 'soon', label: 'Coming soon' },
] as const;
