import { Platform } from 'react-native';

const iosFonts = {
  display: 'System',
  displayMedium: 'System',
  body: 'System',
  bodyLight: 'System',
} as const;

const androidFonts = {
  display: 'sans-serif-medium',
  displayMedium: 'sans-serif-medium',
  body: 'sans-serif',
  bodyLight: 'sans-serif-light',
} as const;

export const Fonts = Platform.OS === 'android' ? androidFonts : iosFonts;
