import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { CameraType, CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import * as FileSystem from 'expo-file-system';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { GwizaButton } from '@/components/ui/Button';
import { Screen } from '@/components/layout/Screen';
import { useTranslation } from '@/i18n';
import { env } from '@/config/env';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { useKyc } from '@/contexts/KycContext';
import type { OnboardingStackParamList } from '@/navigation/types';
import { updateProfileLocal } from '@/storage/profile';
import { useTheme } from '@/theme';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'KycSelfie'>;

export const KycSelfieScreen = ({ navigation }: Props) => {
  const { colors, typography } = useTheme();
  const { t } = useTranslation();
  const { session } = useAuth();
  const { idDocumentUri, selfieUri, setSelfieUri, markPending } = useKyc();
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [micPermission, requestMicPermission] = useMicrophonePermissions();
  const cameraRef = useRef<CameraView>(null);
  const [recordingUri, setRecordingUri] = useState<string | null>(selfieUri ?? null);
  const [isRecording, setIsRecording] = useState(false);
  const [remaining, setRemaining] = useState(6);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    requestCameraPermission();
    requestMicPermission();
  }, [requestCameraPermission, requestMicPermission]);

  const stopRecording = () => {
    if (cameraRef.current && isRecording) {
      cameraRef.current.stopRecording();
    }
  };

  const startRecording = async () => {
    if (!cameraRef.current || isRecording) {
      return;
    }
    if (!cameraPermission?.granted || !micPermission?.granted) {
      setError(t('kyc.permission.denied'));
      return;
    }
    setError(null);
    setIsRecording(true);
    setRemaining(6);
    try {
      const timer = setInterval(() => {
        setRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            stopRecording();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      const video = await cameraRef.current.recordAsync({ maxDuration: 6 });
      clearInterval(timer);
      setRecordingUri(video?.uri ?? null);
      setSelfieUri(video?.uri ?? undefined);
    } catch (recordError) {
      console.warn(recordError);
      setError('Failed to record video. Please try again.');
    } finally {
      setIsRecording(false);
      setRemaining(6);
    }
  };

  const uploadAsset = async (uri: string, key: string) => {
    if (env.simulateOtp) {
      return uri;
    }
    const response = await fetch(uri);
    const blob = await response.blob();
    const { data, error: uploadError } = await supabase.storage.from('kyc').upload(key, blob, {
      upsert: true,
      contentType: blob.type ?? 'application/octet-stream',
    });
    if (uploadError) {
      throw uploadError;
    }
    return data.path;
  };

  const finalize = async () => {
    if (!idDocumentUri || !recordingUri) {
      setError('Capture both your ID and selfie video.');
      return;
    }
    try {
      setSubmitting(true);
      let idPath = idDocumentUri;
      let selfiePath = recordingUri;
      const userId = session?.user?.id ?? 'local';
      if (!env.simulateOtp) {
        const timestamp = Date.now();
        idPath = await uploadAsset(idDocumentUri, `kyc/${userId}-id-${timestamp}.jpg`);
        selfiePath = await uploadAsset(recordingUri, `kyc/${userId}-selfie-${timestamp}.mp4`);
        await supabase.from('profiles').update({ kyc_status: 'pending' }).eq('id', userId);
      }

      await updateProfileLocal((current) => ({
        fullName: current?.fullName ?? '',
        email: current?.email ?? '',
        createdAt: current?.createdAt ?? new Date().toISOString(),
        kycStatus: 'pending',
      }));

      markPending();
      navigation.navigate('KycPending');
    } catch (err) {
      console.warn(err);
      setError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!cameraPermission || !micPermission) {
    return null;
  }

  if (!cameraPermission.granted || !micPermission.granted) {
    return (
      <Screen centerContent>
        <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
          {t('kyc.permission.denied')}
        </Text>
        <GwizaButton label="Grant access" onPress={() => {
          requestCameraPermission();
          requestMicPermission();
        }} />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={[typography.title, { color: colors.textPrimary }]}>{t('kyc.selfie.title')}</Text>
        <Text style={[styles.subtitle, typography.body, { color: colors.textSecondary }]}>
          {t('kyc.selfie.subtitle')}
        </Text>
      </View>
      <View style={styles.cameraWrapper}>
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing={'front' as CameraType}
          enableTorch={false}
          mode="video"
        />
        <View style={styles.guide}>
          <Text style={[styles.guideText, { color: colors.textPrimary }]}>
            • Keep the phone at eye level{'\n'}• Center your face and blink slowly{'\n'}• Hold still until the timer ends
          </Text>
        </View>
        {isRecording ? (
          <View style={styles.timerBubble}>
            <Text style={[styles.timerText, { color: colors.surface }]}>{remaining}s</Text>
          </View>
        ) : null}
      </View>
      {error ? <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text> : null}
      <View style={styles.actions}>
        {isRecording ? (
          <GwizaButton label={t('kyc.selfie.stop')} onPress={stopRecording} variant="secondary" />
        ) : (
          <GwizaButton label={t('kyc.selfie.record')} onPress={startRecording} />
        )}
        <TouchableOpacity
          onPress={async () => {
            if (recordingUri) {
              await FileSystem.deleteAsync(recordingUri, { idempotent: true });
              setRecordingUri(null);
              setSelfieUri(undefined);
            }
          }}
          disabled={!recordingUri || isRecording}
        >
          <Text style={[styles.link, { color: recordingUri ? colors.primary : colors.textMuted }]}>
            {t('kyc.capture.retake')}
          </Text>
        </TouchableOpacity>
        <GwizaButton
          label={t('kyc.selfie.use')}
          onPress={finalize}
          disabled={!recordingUri || submitting}
          loading={submitting}
        />
      </View>
      {submitting ? <ActivityIndicator color={colors.primary} /> : null}
    </Screen>
  );
};

const styles = StyleSheet.create({
  header: {
    gap: 8,
  },
  subtitle: {
    lineHeight: 20,
  },
  cameraWrapper: {
    marginTop: 24,
    borderRadius: 24,
    overflow: 'hidden',
    height: 360,
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  guide: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.35)',
    padding: 12,
    borderRadius: 12,
  },
  guideText: {
    fontSize: 12,
    lineHeight: 16,
  },
  timerBubble: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: '#E45454',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  timerText: {
    fontWeight: '600',
  },
  actions: {
    marginTop: 16,
    gap: 12,
  },
  link: {
    textAlign: 'center',
    fontWeight: '600',
  },
  errorText: {
    textAlign: 'center',
    marginTop: 12,
  },
});
