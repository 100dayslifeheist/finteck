import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { CameraView, useCameraPermissions } from 'expo-camera';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { GwizaButton } from '@/components/ui/Button';
import { Screen } from '@/components/layout/Screen';
import { useTranslation } from '@/i18n';
import { useKyc } from '@/contexts/KycContext';
import type { OnboardingStackParamList } from '@/navigation/types';
import { useTheme } from '@/theme';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'KycCaptureId'>;

export const KycCaptureScreen = ({ navigation }: Props) => {
  const { colors, typography } = useTheme();
  const { t } = useTranslation();
  const { setIdDocumentUri } = useKyc();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    requestPermission();
  }, [requestPermission]);

  const capture = async () => {
    if (!cameraRef.current) {
      return;
    }
    try {
      setLoading(true);
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
      setPreviewUri(photo.uri);
    } finally {
      setLoading(false);
    }
  };

  const usePhoto = () => {
    if (!previewUri) return;
    setIdDocumentUri(previewUri);
    navigation.navigate('KycSelfie');
  };

  if (!permission) {
    return null;
  }

  if (!permission.granted) {
    return (
      <Screen centerContent>
        <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
          {t('kyc.permission.denied')}
        </Text>
        <GwizaButton label="Grant access" onPress={requestPermission} />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={[typography.title, { color: colors.textPrimary }]}>{t('kyc.capture.title')}</Text>
        <Text style={[styles.subtitle, typography.body, { color: colors.textSecondary }]}>
          {t('kyc.capture.subtitle')}
        </Text>
      </View>
      {previewUri ? (
        <View style={styles.previewContainer}>
          <Image source={{ uri: previewUri }} style={styles.preview} />
        </View>
      ) : (
        <View style={styles.cameraWrapper}>
          <CameraView ref={cameraRef} style={styles.camera} facing="back" enableTorch={false} />
          <View style={styles.frameOverlay} pointerEvents="none" />
        </View>
      )}
      {loading ? <ActivityIndicator color={colors.primary} /> : null}
      <View style={styles.actions}>
        {previewUri ? (
          <>
            <TouchableOpacity onPress={() => setPreviewUri(null)}>
              <Text style={[styles.link, { color: colors.primary }]}>{t('kyc.capture.retake')}</Text>
            </TouchableOpacity>
            <GwizaButton label={t('kyc.capture.continue')} onPress={usePhoto} />
          </>
        ) : (
          <GwizaButton label={t('kyc.capture.button')} onPress={capture} />
        )}
      </View>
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
    height: 320,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  frameOverlay: {
    position: 'absolute',
    left: 24,
    right: 24,
    top: 40,
    bottom: 40,
    borderWidth: 2,
    borderColor: '#65DFF6',
    borderRadius: 20,
  },
  previewContainer: {
    marginTop: 24,
    height: 320,
    borderRadius: 24,
    overflow: 'hidden',
  },
  preview: {
    width: '100%',
    height: '100%',
  },
  actions: {
    marginTop: 24,
    gap: 12,
  },
  link: {
    textAlign: 'center',
    fontWeight: '600',
  },
});
