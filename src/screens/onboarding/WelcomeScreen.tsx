import { Image, StyleSheet, Text, View } from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Screen } from '@/components/layout/Screen';
import { GwizaButton } from '@/components/ui/Button';
import { OnboardingTopBar } from '@/components/onboarding/OnboardingTopBar';
import { useTranslation } from '@/i18n';
import { useTheme } from '@/theme';
import type { OnboardingStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Welcome'>;

export const WelcomeScreen = ({ navigation }: Props) => {
  const { t } = useTranslation();
  const { colors, typography, scheme } = useTheme();

  return (
    <Screen centerContent>
      <View style={styles.topActions}>
        <OnboardingTopBar />
      </View>
      <View style={styles.logoWrapper}>
        <Image
          source={
            scheme === 'dark'
              ? require('../../../assets/icon dark.png')
              : require('../../../assets/splash-icon.png')
          }
          style={styles.logo}
        />
      </View>
      <View style={styles.hero}>
        <Text style={[typography.title, { color: colors.textPrimary }]}>{t('welcome.title')}</Text>
        <Text style={[typography.body, { color: colors.textSecondary }]}>{t('welcome.tagline')}</Text>
      </View>
      <View style={styles.actions}>
        <GwizaButton label={t('action.signup')} onPress={() => navigation.navigate('SignupPhone')} />
        <GwizaButton
          label={t('action.login')}
          variant="secondary"
          onPress={() => navigation.navigate('Login')}
        />
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  logoWrapper: {
    marginBottom: 16,
    alignItems: 'center',
  },
  logo: {
    width: 132,
    height: 132,
    borderRadius: 32,
  },
  topActions: {
    marginBottom: 24,
  },
  hero: {
    gap: 8,
    marginBottom: 32,
  },
  actions: {
    gap: 12,
    marginTop: 16,
  },
});
