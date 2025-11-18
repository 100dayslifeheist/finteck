import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';

import * as LocalAuthentication from 'expo-local-authentication';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { OnboardingPlaceholder } from './OnboardingPlaceholder';

import { GwizaButton } from '@/components/ui/Button';
import { useTranslation } from '@/i18n';
import type { OnboardingStackParamList } from '@/navigation/types';
import { savePin, setBiometricEnabled } from '@/storage/pin';
import { useTheme } from '@/theme';

const PIN_LENGTH = 4;
type PadButton = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | 'back';

const keypadRows: Array<Array<PadButton | null>> = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  [null, '0', 'back'],
];

type Props = NativeStackScreenProps<OnboardingStackParamList, 'SetPin'>;

export const SetPinScreen = ({ navigation }: Props) => {
  const { colors, typography } = useTheme();
  const { t } = useTranslation();
  const [step, setStep] = useState<'create' | 'confirm'>('create');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricEnabled, setBiometricEnabledState] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const checkBiometrics = async () => {
      try {
        const hardware = await LocalAuthentication.hasHardwareAsync();
        const enrolled = await LocalAuthentication.isEnrolledAsync();
        if (hardware && enrolled) {
          setBiometricAvailable(true);
        }
      } catch (err) {
        console.warn('[SetPinScreen] Unable to check biometrics', err);
      }
    };
    checkBiometrics();
  }, []);

  const activeValue = step === 'create' ? pin : confirmPin;

  const handleDigitPress = (button: PadButton) => {
    setError(null);

    if (button === 'back') {
      if (step === 'create') {
        setPin((prev) => prev.slice(0, -1));
      } else {
        setConfirmPin((prev) => prev.slice(0, -1));
      }
      return;
    }

    if (activeValue.length >= PIN_LENGTH) {
      return;
    }

    if (step === 'create') {
      const next = pin + button;
      setPin(next);
      if (next.length === PIN_LENGTH) {
        setStep('confirm');
      }
    } else {
      const next = confirmPin + button;
      setConfirmPin(next);
      if (next.length === PIN_LENGTH) {
        if (next !== pin) {
          setError(t('pin.error.mismatch'));
          setConfirmPin('');
        } else {
          persistPin(next);
        }
      }
    }
  };

  const persistPin = async (value: string) => {
    setSaving(true);
    await savePin(value);
    await setBiometricEnabled(biometricAvailable ? biometricEnabled : false);
    setSaving(false);
    navigation.navigate('KycIntro');
  };

  const helperText = useMemo(() => (step === 'create' ? t('pin.helper.create') : t('pin.helper.confirm')), [
    step,
    t,
  ]);

  const handleBiometricToggle = (value: boolean) => {
    setBiometricEnabledState(value);
  };

  return (
    <OnboardingPlaceholder
      title={t('pin.title')}
      description={t('pin.subtitle')}
      currentStep={3}
      totalSteps={6}
    >
      <View style={styles.container}>
        <Text style={[styles.helper, typography.body, { color: colors.textSecondary }]}>{helperText}</Text>
        <View style={styles.pinDots}>
          {Array.from({ length: PIN_LENGTH }).map((_, index) => {
            const filled = activeValue.length > index;
            return (
              <View
                key={index}
                style={[
                  styles.pinDot,
                  {
                    borderColor: colors.textPrimary,
                    backgroundColor: filled ? colors.textPrimary : 'transparent',
                  },
                ]}
              />
            );
          })}
        </View>
        {error ? (
          <Text style={[styles.errorText, typography.body, { color: colors.error }]}>{error}</Text>
        ) : null}

        <View style={styles.pad}>
          {keypadRows.map((row, rowIndex) => (
            <View key={`row-${rowIndex}`} style={styles.padRow}>
              {row.map((digit, colIndex) => {
                if (!digit) {
                  return <View key={`placeholder-${rowIndex}-${colIndex}`} style={styles.padPlaceholder} />;
                }
                return (
                  <TouchableOpacity
                    key={digit}
                    style={[
                      styles.padButton,
                      {
                        borderColor: colors.border,
                        backgroundColor: colors.surface,
                      },
                    ]}
                    onPress={() => handleDigitPress(digit)}
                    accessibilityRole="button"
                  >
                    <Text
                      style={[
                        styles.padButtonText,
                        typography.title,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {digit === 'back' ? '⌫' : digit}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>

        {biometricAvailable ? (
          <View style={styles.biometricRow}>
            <View style={{ flex: 1 }}>
              <Text style={[typography.subtitle, { color: colors.textPrimary }]}>{t('pin.biometric.title')}</Text>
              <Text style={[styles.helper, typography.body, { color: colors.textSecondary }]}>
                {t('pin.biometric.description')}
              </Text>
            </View>
            <Switch
              value={biometricEnabled}
              onValueChange={handleBiometricToggle}
              trackColor={{ true: colors.primary, false: colors.border }}
            />
          </View>
        ) : (
          <Text style={[styles.helper, typography.helper, { color: colors.textMuted }]}>
            {t('pin.biometric.unavailable')}
          </Text>
        )}

        <View
          style={[
            styles.securityCard,
            {
              borderColor: colors.border,
              backgroundColor: colors.surfaceMuted,
            },
          ]}
        >
          <Text style={[styles.securityText, typography.helper, { color: colors.textSecondary }]}>
            Your PIN is encrypted and stored securely. Never share it with anyone, including Gwiza staff.
          </Text>
        </View>

        <GwizaButton
          label={t('action.continue')}
          onPress={() => {
            if (step === 'confirm' && confirmPin.length === PIN_LENGTH && confirmPin === pin) {
              persistPin(pin);
            }
          }}
          disabled={step !== 'confirm' || confirmPin.length !== PIN_LENGTH}
          loading={saving}
        />
      </View>
    </OnboardingPlaceholder>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 18,
    alignItems: 'center',
  },
  helper: {
    textAlign: 'center',
    maxWidth: 320,
  },
  iconWrapper: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconEmoji: {
    fontSize: 32,
  },
  pinDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  pinDot: {
    width: 16,
    height: 16,
    borderWidth: 1,
    borderRadius: 999,
  },
  errorText: {
    textAlign: 'center',
  },
  pad: {
    gap: 18,
  },
  padRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  padButton: {
    width: 58,
    height: 58,
    borderWidth: 1,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
  },
  padPlaceholder: {
    width: 58,
    height: 58,
  },
  padButtonText: {
    fontSize: 22,
    fontWeight: '600',
  },
  biometricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderRadius: 16,
    gap: 12,
    width: '100%',
  },
  securityCard: {
    padding: 16,
    borderWidth: 1,
    borderRadius: 16,
    width: '100%',
  },
  securityText: {
    textAlign: 'center',
  },
});
