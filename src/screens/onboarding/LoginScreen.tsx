import { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { GwizaButton } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useTranslation } from '@/i18n';
import { supabase } from '@/lib/supabase';
import type { OnboardingStackParamList } from '@/navigation/types';
import { useTheme } from '@/theme';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Login'>;

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Enter your password'),
});

type LoginValues = z.infer<typeof loginSchema>;
type LoginMode = 'email' | 'phone';

export const LoginScreen = ({ navigation }: Props) => {
  const { colors, typography } = useTheme();
  const { t } = useTranslation();
  const [mode, setMode] = useState<LoginMode>('email');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    setSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword(values);
    setSubmitting(false);
    if (error) {
      setSubmitError(error.message);
    }
  });

  const renderEmailForm = () => (
    <View style={styles.form}>
      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, value } }) => (
          <TextField
            label={t('label.email')}
            value={value}
            onChangeText={onChange}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            placeholder="you@example.com"
            error={errors.email?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, value } }) => (
          <TextField
            label={t('label.password')}
            value={value}
            onChangeText={onChange}
            secureTextEntry
            autoCapitalize="none"
            placeholder="••••••"
            error={errors.password?.message}
          />
        )}
      />
      {submitError ? (
        <Text style={[styles.errorText, { color: colors.error }]}>{submitError}</Text>
      ) : null}
      <GwizaButton label={t('action.login')} onPress={onSubmit} loading={submitting} />
      <TouchableOpacity onPress={() => Alert.alert('Forgot PIN', 'PIN reset flow coming soon.')}>
        <Text style={[styles.forgotPin, { color: colors.primary }]}>{t('login.forgotPin')}</Text>
      </TouchableOpacity>
    </View>
  );

  const renderPhoneCTA = () => (
    <View style={styles.form}>
      <Text style={[typography.body, { color: colors.textSecondary }]}>
        {t('login.phoneTitle')}
      </Text>
      <GwizaButton
        label={t('action.usePhone')}
        onPress={() => navigation.navigate('SignupPhone', { mode: 'login' })}
      />
      <Text style={[styles.helper, typography.helper, { color: colors.textMuted }]}>
        {t('login.or')} {t('login.forgotPin')}
      </Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.appBackground }]}>
      <View style={styles.toggle}>
        <TouchableOpacity
          style={[
            styles.toggleButton,
            mode === 'email' && { backgroundColor: colors.primary },
          ]}
          onPress={() => setMode('email')}
        >
          <Text
            style={[
              styles.toggleLabel,
              { color: mode === 'email' ? colors.surface : colors.textSecondary },
            ]}
          >
            {t('action.useEmail')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.toggleButton,
            mode === 'phone' && { backgroundColor: colors.primary },
          ]}
          onPress={() => setMode('phone')}
        >
          <Text
            style={[
              styles.toggleLabel,
              { color: mode === 'phone' ? colors.surface : colors.textSecondary },
            ]}
          >
            {t('action.usePhone')}
          </Text>
        </TouchableOpacity>
      </View>
      {mode === 'email' ? renderEmailForm() : renderPhoneCTA()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    gap: 24,
  },
  toggle: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 999,
    overflow: 'hidden',
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  toggleLabel: {
    fontWeight: '600',
  },
  form: {
    gap: 16,
  },
  errorText: {
    textAlign: 'center',
  },
  forgotPin: {
    textAlign: 'center',
    fontWeight: '600',
  },
  helper: {
    textAlign: 'center',
  },
});
