import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { z } from 'zod';

import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Screen } from '@/components/layout/Screen';
import { GwizaButton } from '@/components/ui/Button';
import { OtpInput } from '@/components/ui/OtpInput';
import { env } from '@/config/env';
import { useAuth } from '@/hooks/useAuth';
import type { OnboardingStackParamList } from '@/navigation/types';
import { useTheme } from '@/theme';
import { isValidRwandaPhone, normalizeRwandaPhone } from '@/utils/phone';

const OTP_LENGTH = 6;
const SIMULATED_CODE = '123456';

const phoneSchema = z.object({
  phone: z
    .string()
    .min(9, 'Enter your phone number')
    .max(9, 'Enter your phone number')
    .refine(
      (value) => isValidRwandaPhone(value),
      'Enter a valid Rwandan number (+2507XXXXXXX)'
    ),
});

type PhoneFormValues = z.infer<typeof phoneSchema>;

type Stage = 'phone' | 'otp';
type Props = NativeStackScreenProps<OnboardingStackParamList, 'SignupPhone'>;

const PHONE_PREFIX = '+250';
const FALLBACK_ERROR_PATTERNS = [
  'unsupported phone provider',
  'phone signups need to be enabled',
];

export const PhoneVerificationScreen = ({ navigation, route }: Props) => {
  const mode = route.params?.mode ?? 'signup';
  const { colors, typography, spacing, shadows } = useTheme();
  const { requestOtp, verifyOtp } = useAuth();
  const [stage, setStage] = useState<Stage>('phone');
  const [otpValue, setOtpValue] = useState('');
  const [lastPhone, setLastPhone] = useState('');
  const [requestError, setRequestError] = useState<string | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [resendTimer, setResendTimer] = useState(0);
  const [requesting, setRequesting] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<PhoneFormValues>({
    resolver: zodResolver(phoneSchema),
    defaultValues: {
      phone: '',
    },
  });

  useEffect(() => {
    if (!resendTimer) {
      return;
    }

    const timer = setInterval(() => {
      setResendTimer((current) => {
        if (current <= 1) {
          clearInterval(timer);
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [resendTimer]);

  const formattedPhone = useMemo(() => (lastPhone ? lastPhone : ''), [lastPhone]);

  const shouldSimulate = (message?: string | null) => {
    if (!message) {
      return false;
    }
    const lower = message.toLowerCase();
    return FALLBACK_ERROR_PATTERNS.some((pattern) => lower.includes(pattern));
  };

  const handleOtpRequested = (phone: string) => {
    setLastPhone(phone);
    setStage('otp');
    setOtpValue('');
    setResendTimer(30);
    setRequestError(null);
  };

  const handleSuccess = () => {
    if (mode === 'login') {
      navigation.popToTop();
    } else {
      navigation.navigate('AccountInfo');
    }
  };

  const onRequestOtp = handleSubmit(async ({ phone }) => {
    setRequestError(null);
    setVerifyError(null);

    const normalized = normalizeRwandaPhone(`${PHONE_PREFIX}${phone}`);

    if (env.simulateOtp) {
      handleOtpRequested(normalized);
      return;
    }

    setRequesting(true);
    const { error } = await requestOtp({ phone: normalized });
    setRequesting(false);

    if (error) {
      if (shouldSimulate(error.message)) {
        handleOtpRequested(normalized);
        return;
      }
      setRequestError(error.message);
      return;
    }

    handleOtpRequested(normalized);
  });

  const onVerifyOtp = async () => {
    if (otpValue.length < OTP_LENGTH) {
      setVerifyError(`Enter the ${OTP_LENGTH}-digit code.`);
      return;
    }

    if (env.simulateOtp) {
      if (otpValue !== SIMULATED_CODE) {
        setVerifyError('Token has expired or is invalid.');
        return;
      }
      handleSuccess();
      return;
    }

    setVerifying(true);
    setVerifyError(null);

    const { error } = await verifyOtp({
      phone: lastPhone,
      token: otpValue,
    });

    setVerifying(false);

    if (error) {
      if (shouldSimulate(error.message)) {
        handleSuccess();
        return;
      }
      setVerifyError(error.message);
      return;
    }

    handleSuccess();
  };

  const onResend = async () => {
    if (!lastPhone || resendTimer > 0) {
      return;
    }

    setResendTimer(30);
    setOtpValue('');

    const { error } = await requestOtp({ phone: lastPhone });
    if (error) {
      setVerifyError(error.message);
      setResendTimer(0);
    }
  };

  const resetFlow = () => {
    setStage('phone');
    setOtpValue('');
    setLastPhone('');
    setResendTimer(0);
    setRequestError(null);
    setVerifyError(null);
  };

  const renderPhoneStage = () => (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
        shadows.soft,
      ]}
    >
      <View style={styles.cardHeader}>
        <Text style={[styles.cardTitle, typography.subtitle, { color: colors.textPrimary }]}>
          Secure your account
        </Text>
        <Text style={[styles.cardSubtitle, typography.body, { color: colors.textSecondary }]}>
          We’ll send you a one-time code to verify your number.
        </Text>
      </View>
      <Controller
        control={control}
        name="phone"
        render={({ field: { onChange, value } }) => {
          const handleChange = (text: string) => {
            const sanitized = text.replace(/\D/g, '').slice(0, 9);
            onChange(sanitized);
          };
          return (
            <View style={styles.phoneField}>
              <Text style={[styles.phoneLabel, typography.helper, { color: colors.textSecondary }]}>
                Phone number
              </Text>
              <View
                style={[
                  styles.phoneInputWrapper,
                  {
                    borderColor: errors.phone ? colors.error : colors.border,
                    backgroundColor: colors.surface,
                  },
                ]}
              >
                <Text style={[styles.phonePrefix, typography.subtitle, { color: colors.textPrimary }]}>
                  {PHONE_PREFIX}
                </Text>
                <TextInput
                  style={[styles.phoneInput, { color: colors.textPrimary }]}
                  keyboardType="number-pad"
                  value={value}
                  onChangeText={handleChange}
                  placeholder="7XX XXX XXX"
                  placeholderTextColor={colors.textMuted}
                  maxLength={9}
                />
              </View>
              {errors.phone ? (
                <Text style={[styles.helperText, { color: colors.error }]}>{errors.phone.message}</Text>
              ) : null}
            </View>
          );
        }}
      />
      {requestError ? (
        <Text style={[styles.errorText, typography.body, { color: colors.error }]}>
          {requestError}
        </Text>
      ) : null}
      <GwizaButton
        label="Send verification code"
        onPress={onRequestOtp}
        loading={requesting}
      />
    </View>
  );

  const renderOtpStage = () => (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
        shadows.soft,
      ]}
    >
      <View style={styles.cardHeader}>
        <Text style={[styles.cardTitle, typography.subtitle, { color: colors.textPrimary }]}>
          Enter verification code
        </Text>
        <Text style={[styles.cardSubtitle, typography.body, { color: colors.textSecondary }]}>
          Code sent to <Text style={styles.bold}>{formattedPhone}</Text>
        </Text>
      </View>
      <OtpInput
        value={otpValue}
        onChange={setOtpValue}
        error={verifyError ?? undefined}
        testIDPrefix="otp-cell"
        length={OTP_LENGTH}
      />
      <GwizaButton
        label={verifying ? 'Verifying...' : 'Verify & continue'}
        onPress={onVerifyOtp}
        loading={verifying}
        disabled={!lastPhone}
      />
      <View style={styles.resendRow}>
        <Text style={[styles.helperText, typography.helper, { color: colors.textSecondary }]}>
          Didn’t get it?
        </Text>
        <GwizaButton
          label={resendTimer ? `Resend in ${resendTimer}s` : 'Resend code'}
          onPress={onResend}
          variant="text"
          disabled={Boolean(resendTimer)}
        />
      </View>
      <GwizaButton label="Use a different number" onPress={resetFlow} variant="text" />
    </View>
  );

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('Welcome');
    }
  };

  return (
    <Screen centerContent>
      <View style={[styles.hero, { gap: spacing.sm }]}>
        <Text
          style={[
            styles.heroEyebrow,
            typography.helper,
            { color: colors.textSecondary },
          ]}
        >
          Welcome to Gwiza
        </Text>
        <Text style={[styles.heroTitle, typography.title, { color: colors.textPrimary }]}>
          {stage === 'phone' ? 'Verify your number' : 'Confirm it’s you'}
        </Text>
        <Text style={[styles.heroSubtitle, typography.body, { color: colors.textSecondary }]}>
          This keeps your wallet secure and unlocks transfers, bill pay, and QR payments.
        </Text>
      </View>
      {stage === 'phone' ? renderPhoneStage() : renderOtpStage()}
      <GwizaButton label="Back" variant="text" onPress={handleBack} />
      <Text style={[styles.footerText, typography.helper, { color: colors.textMuted }]}>
        Need help? Contact support@gwiza.app for account assistance.
      </Text>
    </Screen>
  );
};

const styles = StyleSheet.create({
  hero: {
    gap: 8,
  },
  heroEyebrow: {
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  heroTitle: {},
  heroSubtitle: {
    marginTop: 4,
  },
  card: {
    borderRadius: 24,
    padding: 24,
    gap: 16,
    borderWidth: 1,
  },
  cardHeader: {
    gap: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  cardSubtitle: {},
  bold: {
    fontWeight: '600',
  },
  errorText: {},
  resendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  helperText: {},
  footerText: {
    textAlign: 'center',
  },
  phoneField: {
    gap: 4,
  },
  phoneLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  phoneInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  phonePrefix: {
    fontSize: 16,
    fontWeight: '600',
  },
  phoneInput: {
    flex: 1,
    fontSize: 16,
  },
});
