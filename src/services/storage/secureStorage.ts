import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { asyncStorage } from './asyncStorage';

/**
 * Secure token storage.
 * Falls back to AsyncStorage on web where SecureStore is unavailable.
 * Stores JWT access/refresh tokens for the API session.
 */
async function setSecureItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    await asyncStorage.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function getSecureItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return asyncStorage.getItem<string>(key);
  }
  return SecureStore.getItemAsync(key);
}

async function deleteSecureItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    await asyncStorage.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export const secureStorage = {
  setItem: setSecureItem,
  getItem: getSecureItem,
  deleteItem: deleteSecureItem,
} as const;
