import { useWindowDimensions } from 'react-native';
import { mobileShellWidth } from '../constants/theme';

export function useContentWidth() {
  const { width } = useWindowDimensions();
  return Math.min(width, mobileShellWidth);
}
