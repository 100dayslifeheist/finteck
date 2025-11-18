import { StyleSheet, Text, View } from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { GwizaButton } from '@/components/ui/Button';
import { useTranslation } from '@/i18n';
import type { OnboardingStackParamList } from '@/navigation/types';
import { useTheme } from '@/theme';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'WhatScreen'>;

export const WhatScreen = ({ navigation }: Props) => {
  const { colors, typography } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.appBackground }]}>
      <View style={styles.card}>
        <Text style={[styles.eyebrow, { color: colors.textMuted }]}>What you get</Text>
        <Text style={[styles.title, typography.title, { color: colors.textPrimary }]}>
          Wallet + Banks + MoMo in one app
        </Text>
        <View style={styles.list}>
          <Text style={[styles.listItem, { color: colors.textPrimary }]}>
            • Link MTN/Airtel, bank accounts, cards, and track them live
          </Text>
          <Text style={[styles.listItem, { color: colors.textPrimary }]}>
            • Send money to Gwiza users or any MoMo/bank instantly
          </Text>
          <Text style={[styles.listItem, { color: colors.textPrimary }]}>
            • Pay merchants via QR, settle bills, and buy airtime in seconds
          </Text>
          <Text style={[styles.listItem, { color: colors.textPrimary }]}>
            • PIN + biometrics + KYC keep every transaction secure
          </Text>
        </View>
        <GwizaButton label="Show me how" onPress={() => navigation.navigate('HowScreen')} />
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
  title: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 34,
  },
  list: {
    gap: 8,
  },
  listItem: {
    fontSize: 16,
    lineHeight: 22,
  },
});
