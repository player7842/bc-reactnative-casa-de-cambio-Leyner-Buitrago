import * as SecureStore from 'expo-secure-store';
import type { AuthTokens } from '../services/authService';

const ACCESS_KEY = 'casa-de-cambio.auth.access-token';
const REFRESH_KEY = 'casa-de-cambio.auth.refresh-token';

export type StoredTokens = { accessToken: string | null; refreshToken: string };

export async function readTokens(): Promise<StoredTokens | null> {
  const [accessToken, refreshToken] = await Promise.all([
    SecureStore.getItemAsync(ACCESS_KEY),
    SecureStore.getItemAsync(REFRESH_KEY),
  ]);
  return refreshToken ? { accessToken, refreshToken } : null;
}

export async function saveTokens(tokens: AuthTokens): Promise<void> {
  await SecureStore.setItemAsync(REFRESH_KEY, tokens.refreshToken);
  await SecureStore.setItemAsync(ACCESS_KEY, tokens.accessToken);
}

export async function clearTokens(): Promise<void> {
  await SecureStore.deleteItemAsync(REFRESH_KEY);
  await SecureStore.deleteItemAsync(ACCESS_KEY);
}
