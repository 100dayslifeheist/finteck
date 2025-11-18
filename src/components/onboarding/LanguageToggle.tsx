import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTranslation } from '@/i18n';
import { useTheme } from '@/theme';
import type { LanguageCode } from '@/i18n';

const languages: LanguageCode[] = ['en', 'ki'];

export const LanguageToggle = () => {
  const { language, setLanguage, t } = useTranslation();
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { borderColor: colors.border }]}>
      {languages.map((code, index) => {
        const isActive = language === code;
        return (
          <Pressable
            key={code}
            onPress={() => setLanguage(code)}
            style={[
              styles.item,
              {
                borderRightWidth: index === languages.length - 1 ? 0 : StyleSheet.hairlineWidth,
                borderColor: colors.border,
              },
              isActive && { backgroundColor: colors.primary, borderColor: colors.primary },
            ]}
          >
            <Text
              style={[
                styles.label,
                { color: isActive ? colors.surface : colors.textSecondary },
              ]}
            >
              {t(`language.${code}`)}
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
    letterSpacing: 0.5,
  },
});
