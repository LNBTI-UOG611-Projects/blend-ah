import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// The access token is kept in the phone's secure storage
// (Keychain on iOS, Keystore-encrypted storage on Android).
const TOKEN_KEY = 'blendah.accessToken';

// SecureStore does not exist on web, so `expo start --web` falls back to
// localStorage. That is only for development - the real app is native.
const webStorage = (): Storage | null =>
  Platform.OS === 'web' ? ((globalThis as any).localStorage ?? null) : null;

export async function saveToken(token: string): Promise<void> {
  const web = webStorage();
  if (web) {
    web.setItem(TOKEN_KEY, token);
    return;
  }
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function loadToken(): Promise<string | null> {
  const web = webStorage();
  if (web) return web.getItem(TOKEN_KEY);
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function clearToken(): Promise<void> {
  const web = webStorage();
  if (web) {
    web.removeItem(TOKEN_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}