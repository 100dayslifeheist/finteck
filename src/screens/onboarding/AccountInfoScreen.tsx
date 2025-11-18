import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';

import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { OnboardingPlaceholder } from './OnboardingPlaceholder';

import { GwizaButton } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { env } from '@/config/env';
import { useTranslation } from '@/i18n';
import { supabase } from '@/lib/supabase';
import type { OnboardingStackParamList } from '@/navigation/types';
import { saveProfileLocal } from '@/storage/profile';
import { useTheme } from '@/theme';
import { getPasswordStrength, type PasswordStrength } from '@/utils/passwordStrength';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'AccountInfo'>;

const schema = z.object({
  fullName: z.string().min(2, 'Enter your full name'),
  email: z.string().email('Enter a valid email'),
  password: z
    .string()
    .min(8, 'Use at least 8 characters')
    .refine((value) => /[A-Za-z]/.test(value) && /\d/.test(value), {
      message: 'Use letters and numbers',
    }),
});

type AccountInfoValues = z.infer<typeof schema>;

const strengthOrder: PasswordStrength[] = ['weak', 'medium', 'strong'];

export const AccountInfoScreen = ({ navigation }: Props) => {
  const { t } = useTranslation();
  const { colors, typography } = useTheme();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<AccountInfoValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
    },
  });

  const passwordValue = watch('password');
  const strength = useMemo(() => getPasswordStrength(passwordValue ?? ''), [passwordValue]);

  const strengthIndex = strength === 'empty' ? 0 : strengthOrder.indexOf(strength);
  const strengthLabel = {
    empty: '',
    weak: t('password.strength.weak'),
    medium: t('password.strength.medium'),
    strong: t('password.strength.strong'),
  }[strength];

  const persistProfile = async (values: AccountInfoValues) => {
    await saveProfileLocal({
      fullName: values.fullName,
      email: values.email,
      createdAt: new Date().toISOString(),
    });
  };

  const simulateSuccess = async (values: AccountInfoValues) => {
    await persistProfile(values);
    navigation.navigate('SetPin');
  };

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);

    if (env.simulateOtp) {
      await simulateSuccess(values);
      return;
    }

    setSubmitting(true);
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: { full_name: values.fullName },
      },
    });

    if (error) {
      setSubmitError(error.message);
      setSubmitting(false);
      return;
    }

    const userId = data.user?.id;
    if (userId) {
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({ id: userId, full_name: values.fullName, email: values.email });
      if (profileError) {
        console.warn('[AccountInfo] Failed to upsert profile', profileError.message);
      }
    }

    await persistProfile(values);
    setSubmitting(false);
    navigation.navigate('SetPin');
  });

  return (
    <OnboardingPlaceholder
      title={t('accountInfo.title')}
      description={t('accountInfo.subtitle')}
      currentStep={2}
      totalSteps={6}
    >
      <View style={styles.form}>
        <Controller
          control={control}
          name="fullName"
          render={({ field: { onChange, value } }) => (
            <TextField
              label={t('label.fullName')}
              value={value}
              onChangeText={onChange}
              autoCapitalize="words"
              error={errors.fullName?.message}
            />
          )}
        />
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
              helperText={t('password.requirements')}
              error={errors.password?.message}
            />
          )}
        />
        <View style={styles.strengthContainer}>
          <Text style={[styles.strengthLabel, typography.helper, { color: colors.textSecondary }]}>
            {t('label.passwordStrength')} {strengthLabel ? `• ${strengthLabel}` : ''}
          </Text>
          <View style={styles.strengthBars}>
            {strengthOrder.map((level, index) => {
              const isActive = strength !== 'empty' && index <= strengthIndex;
              const activeColor =
                level === 'strong'
                  ? '#2EAF6E'
                  : level === 'medium'
                  ? '#F4A63C'
                  : colors.error;
              return (
                <View
                  key={level}
                  style={[
                    styles.strengthBar,
                    {
                      backgroundColor: isActive ? activeColor : colors.border,
                    },
                  ]}
                />
              );
            })}
          </View>
        </View>
        {submitError ? (
          <Text style={[styles.errorText, typography.body, { color: colors.error }]}>
            {submitError}
          </Text>
        ) : null}
        <GwizaButton label={t('action.continue')} onPress={onSubmit} loading={submitting} />
        <GwizaButton label={t('action.back')} variant="text" onPress={() => navigation.goBack()} />
      </View>
    </OnboardingPlaceholder>
  );
};

const styles = StyleSheet.create({
  form: {
    gap: 16,
  },
  strengthContainer: {
    gap: 8,
  },
  strengthLabel: {
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  strengthBars: {
    flexDirection: 'row',
    gap: 8,
  },
  strengthBar: {
    flex: 1,
    height: 6,
    borderRadius: 999,
  },
  errorText: {
    textAlign: 'center',
  },
});
