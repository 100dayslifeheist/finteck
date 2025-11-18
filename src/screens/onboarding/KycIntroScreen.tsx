import { StyleSheet, Text, View } from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { GwizaButton } from '@/components/ui/Button';
import { useTranslation } from '@/i18n';
import { useKyc } from '@/contexts/KycContext';
import type { OnboardingStackParamList } from '@/navigation/types';
import { useTheme } from '@/theme';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'KycIntro'>;

export const KycIntroScreen = ({ navigation }: Props) => {
  const { colors, typography } = useTheme();
  const { t } = useTranslation();
  const { reset } = useKyc();

  return (
    <View style={[styles.container, { backgroundColor: colors.appBackground }]}>
      <View style={styles.card}>
        <Text style={[typography.helper, { color: colors.textMuted }]}>{t('kyc.intro.steps')}</Text>
        <Text style={[typography.title, { color: colors.textPrimary }]}>{t('kyc.intro.title')}</Text>
        <Text style={[styles.subtitle, typography.body, { color: colors.textSecondary }]}>
          {t('kyc.intro.subtitle')}
        </Text>
        <View style={styles.steps}>
          <Text style={[styles.stepItem, { color: colors.textPrimary }]}>1. {t('kyc.capture.title')}</Text>
          <Text style={[styles.stepItem, { color: colors.textPrimary }]}>2. {t('kyc.selfie.title')}</Text>
          <Text style={[styles.stepItem, { color: colors.textPrimary }]}>3. {t('kyc.pending.title')}</Text>
        </View>
        <GwizaButton
          label={t('kyc.intro.button')}
          onPress={() => {
            reset();
            navigation.navigate('KycCaptureId');
          }}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  card: {
    gap: 16,
  },
  subtitle: {
    marginBottom: 12,
  },
  steps: {
    gap: 8,
  },
  stepItem: {
    fontSize: 16,
    fontWeight: '500',
  },
});
