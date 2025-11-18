export const lightColors = {
  appBackground: '#CBEBF5',
  surface: '#FFFFFF',
  surfaceMuted: '#F5F7FA',
  border: '#D3E0EA',
  borderStrong: '#8FA3B5',
  textPrimary: '#000000',
  textSecondary: '#4B6273',
  textMuted: '#6B8294',
  primary: '#1A83CC',
  primaryDark: '#00478F',
  primarySoft: '#CBEBF5',
  error: '#E45454',
  success: '#2EAF6E',
};

export type ThemeColors = typeof lightColors;

export const darkColors: ThemeColors = {
  appBackground: '#000000',
  surface: '#1F2630',
  surfaceMuted: '#222F3A',
  border: '#344559',
  borderStrong: '#4B6273',
  textPrimary: '#FFFFFF',
  textSecondary: '#D3E0EA',
  textMuted: '#8FA3B5',
  primary: '#65DFF6',
  primaryDark: '#1A83CC',
  primarySoft: '#344559',
  error: '#FF7A7A',
  success: '#4CE28B',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radii = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  pill: 999,
};

export const shadows = {
  soft: (isDark: boolean) => ({
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.5 : 0.08,
    shadowRadius: 8,
    elevation: 2,
  }),
};

export const typography = {
  title: {
    fontSize: 24,
    fontWeight: '700' as const,
    lineHeight: 32,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '500' as const,
    lineHeight: 22,
  },
  body: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
  },
  helper: {
    fontSize: 12,
    fontWeight: '400' as const,
    lineHeight: 16,
  },
};
