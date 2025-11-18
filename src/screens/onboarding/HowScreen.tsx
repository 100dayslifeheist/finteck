import { StyleSheet, Text, View } from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { GwizaButton } from '@/components/ui/Button';
import { useTranslation } from '@/i18n';
import type { OnboardingStackParamList } from '@/navigation/types';
import { useTheme } from '@/theme';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'HowScreen'>;

export const HowScreen = ({ navigation }: Props) => {
  const { colors, typography } = useTheme();
  const { t } = useTranslation();

  return (
    <View style={[styles.container, { backgroundColor: colors.appBackground }]}>
      <View style={styles.card}>
        <Text style={[styles.eyebrow, { color: colors.textMuted }]}>How it works</Text>
        <View style={styles.step}>
          <Text style={[styles.stepNumber, { color: colors.primary }]}>1</Text>
          <Text style={[styles.stepText, typography.body, { color: colors.textPrimary }]}>
            <Text style={{ fontWeight: '700' }}>Sign up in minutes</Text> with your phone number, email, and secure PIN.
          </Text>
        </View>
        <View style={styles.step}>
          <Text style={[styles.stepNumber, { color: colors.primary }]}>2</Text>
          <Text style={[styles.stepText, typography.body, { color: colors.textPrimary }]}>
            <Text style={{ fontWeight: '700' }}>Complete quick KYC</Text> so we can unlock higher limits and advanced
            features.
          </Text>
        </View>
        <View style={styles.step}>
          <Text style={[styles.stepNumber, { color: colors.primary }]}>3</Text>
          <Text style={[styles.stepText, typography.body, { color: colors.textPrimary }]}>
            <Text style={{ fontWeight: '700' }}>Link your accounts, tap to pay merchants, and manage bills</Text> without
            friction.
          </Text>
        </View>
        <GwizaButton label="Let's go" onPress={() => navigation.navigate('Welcome')} />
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
  eyebrow: {
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  step: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  stepNumber: {
    fontSize: 16,
    fontWeight: '700',
  },
  stepText: {
    flex: 1,
    lineHeight: 20,
  },
});
