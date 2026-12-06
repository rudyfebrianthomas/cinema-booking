import { Platform } from 'react-native';

export const colors = {
  background: '#101113',
  surface: '#18191D',
  raised: '#202126',
  border: '#303137',
  text: '#F5F1E9',
  muted: '#B2ADB3',
  accent: '#FFC570',
  ink: '#211507',
};

export const layout = { gutter: 20, maxWidth: 1200 };
export const displayFont = Platform.select({ web: 'Georgia, serif', default: 'serif' });
