import axios from 'axios';
import { z } from 'zod';

const authClient = axios.create({
  baseURL: 'https://dummyjson.com',
  timeout: 10_000,
  withCredentials: false,
});

const tokensSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});

const profileSchema = z.object({
  firstName: z.string(),
  lastName: z.string(),
  email: z.email(),
});

export type AuthTokens = z.infer<typeof tokensSchema>;
export type AuthProfile = z.infer<typeof profileSchema>;

export function authStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}

export function isAuthNetworkError(error: unknown): boolean {
  return axios.isAxiosError(error) && !error.response;
}

export async function signIn(username: string, password: string): Promise<AuthTokens> {
  const { data } = await authClient.post<unknown>('/auth/login', { username, password });
  return tokensSchema.parse(data);
}

export async function getProfile(accessToken: string): Promise<AuthProfile> {
  const { data } = await authClient.get<unknown>('/auth/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return profileSchema.parse(data);
}

export async function refreshSessionTokens(refreshToken: string): Promise<AuthTokens> {
  const { data } = await authClient.post<unknown>('/auth/refresh', { refreshToken });
  return tokensSchema.parse(data);
}
