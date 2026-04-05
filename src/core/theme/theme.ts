import { colors } from './colors';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
} as const;

export const typography = {
  label: {
    fontSize: 12,
    fontWeight: '700' as const,
    letterSpacing: 1.8,
    textTransform: 'uppercase' as const,
  },
  title: {
    fontSize: 22,
    fontWeight: '800' as const,
    textTransform: 'uppercase' as const,
  },
  body: {
    fontSize: 15,
    fontWeight: '400' as const,
  },
  bodyStrong: {
    fontSize: 15,
    fontWeight: '700' as const,
  },
};

export const appTheme = {
  colors,
  spacing,
  radius,
  typography,
};
