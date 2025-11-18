import type { TextInputProps } from 'react-native';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { useTheme } from '@/theme';

type TextFieldProps = {
  label: string;
  error?: string;
  helperText?: string;
} & TextInputProps;

export const TextField = ({ label, error, helperText, style, ...inputProps }: TextFieldProps) => {
  const { colors } = useTheme();
  const hasError = Boolean(error);

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          {
            borderColor: hasError ? colors.error : colors.border,
            color: colors.textPrimary,
            backgroundColor: colors.surface,
          },
          style,
        ]}
        placeholderTextColor={colors.textMuted}
        {...inputProps}
      />
      {hasError ? (
        <Text style={[styles.helper, { color: colors.error }]}>{error}</Text>
      ) : helperText ? (
        <Text style={[styles.helper, { color: colors.textMuted }]}>{helperText}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    gap: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  helper: {
    fontSize: 12,
    lineHeight: 16,
  },
});
