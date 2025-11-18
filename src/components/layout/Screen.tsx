import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

type ScreenProps = PropsWithChildren<{
  centerContent?: boolean;
}>;

export const Screen = ({ children, centerContent = false }: ScreenProps) => {
  const { colors, spacing } = useTheme();
  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.appBackground }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          centerContent && styles.centered,
          {
            paddingHorizontal: spacing.xl,
            paddingVertical: spacing.xl,
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.inner, { gap: spacing.xl }]}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
  },
  centered: {
    justifyContent: 'center',
  },
  inner: {
    gap: 24,
  },
});
