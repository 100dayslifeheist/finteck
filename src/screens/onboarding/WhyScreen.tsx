import { StyleSheet, Text, View } from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';

import { GwizaButton } from '@/components/ui/Button';
import { useTranslation } from '@/i18n';
import type { OnboardingStackParamList } from '@/navigation/types';
import { useTheme } from '@/theme';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'WhyScreen'>;

export const WhyScreen = ({ navigation }: Props) => {
  const { colors, typography, scheme } = useTheme();
  const { t } = useTranslation();

  return (
    <LinearGradient
      colors={scheme === 'dark' ? ['#000000', '#000000'] : ['#CBEBF5', '#FFFFFF']}
      style={styles.container}
    >
      <View style={styles.content}>
        <Text style={[styles.eyebrow, { color: colors.textMuted }]}>Why Gwiza?</Text>
        <Text style={[styles.title, typography.title, { color: colors.textPrimary }]}>
          Organize every RWF in one trusted place
        </Text>
        <Text style={[styles.body, typography.body, { color: colors.textSecondary }]}>
          <Text style={{ fontWeight: '700' }}>Gwiza unifies</Text> your bank accounts, mobile money wallets, QR
          payments, and bills so you can stop juggling apps and focus on what matters.
        </Text>
        <View style={styles.featureCard}>
          <Text style={[styles.cardTitle, typography.subtitle, { color: colors.textPrimary }]}>
            One dashboard, zero stress
          </Text>
          <Text style={[styles.cardBody, typography.body, { color: colors.textSecondary }]}>
            <Text style={{ fontWeight: '700' }}>Track balances, send money, pay merchants, and buy airtime</Text> without
            hopping between MoMo, bank apps, or USSD codes.
          </Text>
        </View>
        <GwizaButton label="Next" onPress={() => navigation.navigate('WhatScreen')} />
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  content: {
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
  body: {
    fontSize: 16,
    lineHeight: 22,
  },
  featureCard: {
    padding: 16,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.8)',
  },
  cardTitle: {
    marginBottom: 8,
  },
  cardBody: {
    lineHeight: 20,
  },
});
