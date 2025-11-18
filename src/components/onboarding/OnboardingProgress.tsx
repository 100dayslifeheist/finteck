import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

type OnboardingProgressProps = {
  currentStep: number;
  totalSteps: number;
};

export const OnboardingProgress = memo(({ currentStep, totalSteps }: OnboardingProgressProps) => {
  const { colors } = useTheme();
  const segments = Array.from({ length: totalSteps }).map((_, index) => {
    const step = index + 1;
    const isActive = step <= currentStep;

    return (
      <View
        key={step}
        style={[
          styles.bar,
          {
            backgroundColor: isActive ? colors.primary : colors.border,
          },
        ]}
      />
    );
  });

  return <View style={styles.container}>{segments}</View>;
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  bar: {
    flex: 1,
    height: 6,
    borderRadius: 999,
  },
});
