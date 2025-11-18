import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { useTheme } from '@/theme';

type ButtonVariant = 'primary' | 'secondary' | 'text';

type ButtonProps = {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: ButtonVariant;
};

export const GwizaButton = ({
  label,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
}: ButtonProps) => {
  const { colors, radii, spacing, typography } = useTheme();
  const variantStyles: Record<
    ButtonVariant,
    { backgroundColor: string; textColor: string; borderColor?: string }
  > = {
    primary: {
      backgroundColor: colors.primary,
      textColor: colors.surface,
    },
    secondary: {
      backgroundColor: colors.surface,
      textColor: colors.primaryDark,
      borderColor: colors.border,
    },
    text: {
      backgroundColor: 'transparent',
      textColor: colors.primary,
    },
  };

  const palette = variantStyles[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: palette.backgroundColor,
          borderColor: palette.borderColor ?? palette.backgroundColor,
          opacity: pressed && !isDisabled ? 0.85 : 1,
        },
        variant === 'text' && styles.textVariant,
        isDisabled && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.textColor} />
      ) : (
        <Text style={[styles.label, { color: palette.textColor }]} numberOfLines={1}>
          {label}
        </Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 20,
  },
  textVariant: {
    borderWidth: 0,
  },
  disabled: {
    opacity: 0.65,
  },
});
