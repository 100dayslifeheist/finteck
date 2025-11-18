import type { PropsWithChildren } from 'react';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { translate, type LanguageCode } from './translations';

type LanguageContextValue = {
  language: LanguageCode;
  setLanguage: (code: LanguageCode) => void;
  toggleLanguage: () => void;
  t: (key: string) => string;
};

const STORAGE_KEY = 'gwiza.language';
const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export const LanguageProvider = ({ children }: PropsWithChildren) => {
  const [language, setLanguageState] = useState<LanguageCode>('en');

  useEffect(() => {
    const hydrate = async () => {
      try {
        const stored = (await AsyncStorage.getItem(STORAGE_KEY)) as LanguageCode | null;
        if (stored) {
          setLanguageState(stored);
        }
      } catch (error) {
        console.warn('[LanguageProvider] Failed to load preferred language', error);
      }
    };

    hydrate();
  }, []);

  const persistLanguage = async (code: LanguageCode) => {
    setLanguageState(code);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, code);
    } catch (error) {
      console.warn('[LanguageProvider] Failed to persist language preference', error);
    }
  };

  const toggleLanguage = () => {
    persistLanguage(language === 'en' ? 'ki' : 'en');
  };

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage: persistLanguage,
      toggleLanguage,
      t: (key: string) => translate(key, language),
    }),
    [language]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useTranslation = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useTranslation must be used within LanguageProvider');
  }
  return ctx;
};
