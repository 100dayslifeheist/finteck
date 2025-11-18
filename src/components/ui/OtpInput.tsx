import { useEffect, useMemo, useRef } from 'react';
import type { TextInput } from 'react-native';
import { StyleSheet, Text, TextInput as RNTextInput, View } from 'react-native';

import { useTheme } from '@/theme';

type OtpInputProps = {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  error?: string;
  disabled?: boolean;
  testIDPrefix?: string;
};

export const OtpInput = ({
  value,
  onChange,
  length = 6,
  error,
  disabled = false,
  testIDPrefix,
}: OtpInputProps) => {
  const { colors } = useTheme();
  const refs = useRef<Array<TextInput | null>>([]);

  const digits = useMemo(() => {
    const normalized = value.replace(/\D/g, '').slice(0, length);
    const array = normalized.split('');
    while (array.length < length) {
      array.push('');
    }
    return array;
  }, [value, length]);

  useEffect(() => {
    if (value !== digits.join('')) {
      onChange(digits.join(''));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [digits]);

  const handleChange = (text: string, index: number) => {
    if (disabled) {
      return;
    }

    const sanitized = text.replace(/\D/g, '');
    if (!sanitized) {
      updateValue('', index);
      return;
    }

    const char = sanitized.slice(-1);
    updateValue(char, index);

    if (index < length - 1) {
      refs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key !== 'Backspace' || index === 0) {
      return;
    }

    if (digits[index]) {
      return;
    }

    const prevIndex = index - 1;
    refs.current[prevIndex]?.focus();
    updateValue('', prevIndex);
  };

  const updateValue = (char: string, index: number) => {
    const nextDigits = [...digits];
    nextDigits[index] = char;
    onChange(nextDigits.join(''));
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        {digits.map((digit, index) => (
          <RNTextInput
            ref={(ref) => {
              refs.current[index] = ref;
            }}
            key={index}
            testID={testIDPrefix ? `${testIDPrefix}-${index}` : undefined}
            value={digit}
            keyboardType="number-pad"
            maxLength={1}
            style={[
              styles.cell,
              {
                borderColor: error ? colors.error : colors.border,
                color: colors.textPrimary,
                backgroundColor: colors.surface,
              },
            ]}
            onChangeText={(text) => handleChange(text, index)}
            onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
            textAlign="center"
            editable={!disabled}
            returnKeyType="done"
          />
        ))}
      </View>
      {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    gap: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  cell: {
    width: 44,
    height: 56,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 18,
    fontWeight: '600',
    backgroundColor: '#FFFFFF',
  },
  error: {
    fontSize: 12,
    lineHeight: 16,
  },
});
