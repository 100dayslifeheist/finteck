import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme';

export const DashboardPlaceholder = () => {
  const { colors, spacing, typography } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.appBackground, padding: spacing.xl }]}>
      <Text style={[styles.title, typography.title, { marginBottom: spacing.sm, color: colors.textPrimary }]}>
        You’re in 🎉
      </Text>
      <Text style={[styles.body, typography.body, { color: colors.textSecondary }]}>
        Authenticated shell placeholder — continue with F02+ to build the full experience.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {},
  body: {},
});
