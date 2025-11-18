import 'dotenv/config';
import type { ExpoConfig, ConfigContext } from '@expo/config';

type ExtraConfig = {
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  simulateOtp?: boolean;
};

const getExtra = (): ExtraConfig => {
  const supabaseUrl =
    process.env.EXPO_PUBLIC_SUPABASE_URL ?? process.env.REACT_APP_SUPABASE_URL ?? '';
  const supabaseAnonKey =
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? process.env.REACT_APP_SUPABASE_ANON_KEY ?? '';
  const simulateOtp =
    (process.env.EXPO_PUBLIC_SIMULATE_OTP ?? 'true').toLowerCase() === 'true';

  return {
    supabaseUrl,
    supabaseAnonKey,
    simulateOtp,
  };
};

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Gwiza',
  slug: 'gwiza',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  newArchEnabled: true,
  scheme: 'gwiza',
  splash: {
    image: './assets/splash-icon.png',
    resizeMode: 'contain',
    backgroundColor: '#ffffff',
  },
  ios: {
    supportsTablet: true,
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#ffffff',
    },
    edgeToEdgeEnabled: true,
    predictiveBackGestureEnabled: false,
  },
  web: {
    favicon: './assets/favicon.png',
  },
  plugins: ['expo-secure-store'],
  extra: getExtra(),
});
