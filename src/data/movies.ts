import type { ImageSourcePropType } from 'react-native';

export type Movie = {
  id: string;
  title: string;
  genre?: string;
  duration?: number;
  year?: string;
  rating?: string;
  score?: number;
  image?: ImageSourcePropType;
  status: 'now' | 'soon';
};
