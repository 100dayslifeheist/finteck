import type { PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { OnboardingProgress } from '@/components/onboarding/OnboardingProgress';
import { OnboardingTopBar } from '@/components/onboarding/OnboardingTopBar';
import { useTheme } from '@/theme';

type OnboardingPlaceholderProps = PropsWithChildren<{
  title: string;
  description?: string;
  currentStep?: number;
  totalSteps?: number;
}>;

export const OnboardingPlaceholder = ({
  title,
  description,
  currentStep,
  totalSteps,
  children,
}: OnboardingPlaceholderProps) => {
  const { colors, typography } = useTheme();

  return (
    <Screen>
      <OnboardingTopBar />
      {currentStep && totalSteps ? (
        <OnboardingProgress currentStep={currentStep} totalSteps={totalSteps} />
      ) : null}
      <View style={styles.body}>
        <Text style={[styles.title, typography.title, { color: colors.textPrimary }]}>{title}</Text>
        {description ? (
          <Text style={[styles.description, typography.body, { color: colors.textSecondary }]}>
            {description}
          </Text>
        ) : null}
        {children}
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  body: {
    gap: 16,
  },
  title: {},
  description: {},
});
