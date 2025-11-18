import AsyncStorage from '@react-native-async-storage/async-storage';

export type StoredProfile = {
  fullName: string;
  email: string;
  createdAt: string;
  kycStatus?: 'pending' | 'verified' | 'not_started';
};

const PROFILE_KEY = 'gwiza.profile';

export const saveProfileLocal = async (profile: StoredProfile) => {
  try {
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch (error) {
    console.warn('[profile] Failed to save profile locally', error);
  }
};

export const getProfileLocal = async (): Promise<StoredProfile | null> => {
  try {
    const raw = await AsyncStorage.getItem(PROFILE_KEY);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as StoredProfile;
  } catch (error) {
    console.warn('[profile] Failed to load cached profile', error);
    return null;
  }
};

export const updateProfileLocal = async (updater: (current: StoredProfile | null) => StoredProfile) => {
  const current = await getProfileLocal();
  const next = updater(current);
  await saveProfileLocal(next);
};

export const clearProfileLocal = async () => {
  try {
    await AsyncStorage.removeItem(PROFILE_KEY);
  } catch (error) {
    console.warn('[profile] Failed to clear cached profile', error);
  }
};
