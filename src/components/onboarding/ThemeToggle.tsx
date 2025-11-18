import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme';

const options: Array<{ labelKey: 'theme.light' | 'theme.dark'; value: 'light' | 'dark' }> = [
  { labelKey: 'theme.light', value: 'light' },
  { labelKey: 'theme.dark', value: 'dark' },
];

type ThemeToggleProps = {
  translate: (key: string) => string;
};

export const ThemeToggle = ({ translate }: ThemeToggleProps) => {
  const { scheme, setScheme, colors } = useTheme();

  return (
    <View style={[styles.container, { borderColor: colors.border }]}>
      {options.map(({ labelKey, value }, index) => {
        const isActive = scheme === value;
        return (
          <Pressable
            key={labelKey}
            onPress={() => setScheme(value)}
            style={[
              styles.item,
              {
                backgroundColor: isActive ? colors.primary : 'transparent',
                borderColor: colors.border,
                borderRightWidth: index === options.length - 1 ? 0 : StyleSheet.hairlineWidth,
              },
            ]}
          >
            <Text
              style={[
                styles.label,
                { color: isActive ? colors.surface : colors.textSecondary },
              ]}
            >
              {translate(labelKey)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 999,
    overflow: 'hidden',
  },
  item: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
});
