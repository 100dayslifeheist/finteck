import type { PropsWithChildren } from 'react';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Appearance } from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { darkColors, lightColors, radii, shadows, spacing, type ThemeColors, typography } from './tokens';

type ThemeScheme = 'light' | 'dark';

type ThemeContextValue = {
  scheme: ThemeScheme;
  colors: ThemeColors;
  spacing: typeof spacing;
  radii: typeof radii;
  typography: typeof typography;
  shadows: {
    soft: ReturnType<typeof shadows.soft>;
  };
  toggleScheme: () => void;
  setScheme: (scheme: ThemeScheme) => void;
};

const STORAGE_KEY = 'gwiza.theme';

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider = ({ children }: PropsWithChildren) => {
  const [scheme, setSchemeState] = useState<ThemeScheme>('light');

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const persisted = (await AsyncStorage.getItem(STORAGE_KEY)) as ThemeScheme | null;
        if (persisted) {
          setSchemeState(persisted);
        } else {
          const deviceScheme = Appearance.getColorScheme();
          if (deviceScheme === 'dark') {
            setSchemeState('dark');
          }
        }
      } catch (error) {
        console.warn('[ThemeProvider] Failed to load theme preference', error);
      }
    };

    loadTheme();
  }, []);

  const persistScheme = async (nextScheme: ThemeScheme) => {
    setSchemeState(nextScheme);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, nextScheme);
    } catch (error) {
      console.warn('[ThemeProvider] Failed to persist theme preference', error);
    }
  };

  const toggleScheme = () => {
    persistScheme(scheme === 'light' ? 'dark' : 'light');
  };

  const value = useMemo<ThemeContextValue>(() => {
    const palette = scheme === 'light' ? lightColors : darkColors;
    return {
      scheme,
      colors: palette,
      spacing,
      radii,
      typography,
      shadows: {
        soft: shadows.soft(scheme === 'dark'),
      },
      toggleScheme,
      setScheme: persistScheme,
    };
  }, [scheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx;
};
