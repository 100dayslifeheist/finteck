import { StyleSheet, Text, View } from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { GwizaButton } from '@/components/ui/Button';
import { Screen } from '@/components/layout/Screen';
import { useTranslation } from '@/i18n';
import type { OnboardingStackParamList } from '@/navigation/types';
import { useTheme } from '@/theme';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'KycPending'>;

export const KycPendingScreen = ({ navigation }: Props) => {
  const { colors, typography } = useTheme();
  const { t } = useTranslation();

  return (
    <Screen centerContent>
      <View style={styles.card}>
        <Text style={[typography.title, { color: colors.textPrimary }]}>{t('kyc.pending.title')}</Text>
        <Text style={[styles.subtitle, typography.body, { color: colors.textSecondary }]}>
          {t('kyc.pending.subtitle')}
        </Text>
        <Text style={[styles.hint, typography.helper, { color: colors.textMuted }]}>
          {t('kyc.pending.hint')}
        </Text>
        <GwizaButton
          label={t('kyc.pending.button')}
          onPress={() => navigation.navigate('Welcome')}
        />
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '100%',
    gap: 16,
  },
  subtitle: {
    lineHeight: 20,
  },
  hint: {
    textAlign: 'center',
  },
});
