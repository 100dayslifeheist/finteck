import * as SecureStore from 'expo-secure-store';

const PIN_KEY = 'gwiza.pin';
const BIOMETRIC_KEY = 'gwiza.biometric';

export const savePin = async (pin: string) => {
  try {
    await SecureStore.setItemAsync(PIN_KEY, pin);
  } catch (error) {
    console.warn('[pin] Failed to save PIN', error);
  }
};

export const getPin = async () => {
  try {
    return await SecureStore.getItemAsync(PIN_KEY);
  } catch (error) {
    console.warn('[pin] Failed to read PIN', error);
    return null;
  }
};

export const setBiometricEnabled = async (enabled: boolean) => {
  try {
    await SecureStore.setItemAsync(BIOMETRIC_KEY, enabled ? '1' : '0');
  } catch (error) {
    console.warn('[pin] Failed to persist biometric flag', error);
  }
};

export const getBiometricEnabled = async () => {
  try {
    const value = await SecureStore.getItemAsync(BIOMETRIC_KEY);
    return value === '1';
  } catch (error) {
    console.warn('[pin] Failed to fetch biometric flag', error);
    return false;
  }
};
