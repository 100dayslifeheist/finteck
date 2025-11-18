import Constants from 'expo-constants';

type Extra = {
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  simulateOtp?: boolean;
};

const resolveExtra = (): Extra => {
  const expoExtra = Constants.expoConfig?.extra as Extra | undefined;
  const legacyExtra = Constants.manifest?.extra as Extra | undefined;

  return expoExtra ?? legacyExtra ?? {};
};

const extra = resolveExtra();

const ensure = (value: string | undefined, key: string) => {
  if (!value) {
    console.warn(`[env] Missing ${key}. Update your .env file with ${key}.`);
    return '';
  }
  return value;
};

export const env = {
  supabaseUrl: ensure(extra.supabaseUrl, 'EXPO_PUBLIC_SUPABASE_URL'),
  supabaseAnonKey: ensure(extra.supabaseAnonKey, 'EXPO_PUBLIC_SUPABASE_ANON_KEY'),
  simulateOtp: typeof extra.simulateOtp === 'boolean' ? extra.simulateOtp : true,
};

export const isSupabaseConfigured =
  Boolean(extra.supabaseUrl) && Boolean(extra.supabaseAnonKey);
