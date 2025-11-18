import { StyleSheet, View } from 'react-native';

import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';

import { useTranslation } from '@/i18n';

export const OnboardingTopBar = () => {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <LanguageToggle />
      <ThemeToggle translate={t} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 8,
  },
});
