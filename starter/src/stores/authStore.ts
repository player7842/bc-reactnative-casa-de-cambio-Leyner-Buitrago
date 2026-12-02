import { create } from 'zustand';
import { authStatus, getProfile, isAuthNetworkError, refreshSessionTokens, signIn } from '../services/authService';
import type { AuthProfile } from '../services/authService';
import { clearTokens, readTokens, saveTokens } from '../storage/authTokens';
import type { StoredTokens } from '../storage/authTokens';

type AuthStatus = 'restoring' | 'signedOut' | 'signedIn' | 'restoreError';

interface AuthStore {
  status: AuthStatus;
  user: AuthProfile | null;
  isBusy: boolean;
  error: string | null;
  login: (username: string, password: string) => Promise<void>;
  restoreSession: () => Promise<void>;
  logout: () => Promise<void>;
}

const connectionError = 'No pudimos conectar con el servicio de acceso. Revisa tu conexión e inténtalo de nuevo.';

function rejectedAccess(error: unknown): boolean {
  const status = authStatus(error);
  return status === 401 || status === 403;
}

async function restoreProfile(tokens: StoredTokens): Promise<AuthProfile | null> {
  if (tokens.accessToken) {
    try {
      return await getProfile(tokens.accessToken);
    } catch (error) {
      if (!rejectedAccess(error)) throw error;
    }
  }

  let renewed;
  try {
    renewed = await refreshSessionTokens(tokens.refreshToken);
  } catch (error) {
    if (authStatus(error) === 400 || rejectedAccess(error)) return null;
    throw error;
  }

  // Conserva el par renovado aunque la consulta del perfil se interrumpa después.
  await saveTokens(renewed);
  try {
    return await getProfile(renewed.accessToken);
  } catch (error) {
    if (rejectedAccess(error)) return null;
    throw error;
  }
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  status: 'restoring',
  user: null,
  isBusy: false,
  error: null,

  async login(username, password) {
    if (get().isBusy || get().status !== 'signedOut') return;
    set({ isBusy: true, error: null });

    try {
      const tokens = await signIn(username, password);
      const user = await getProfile(tokens.accessToken);
      try {
        await saveTokens(tokens);
      } catch {
        // Descarta una escritura parcial antes de ofrecer otro intento de login.
        await clearTokens().catch(() => {});
        throw new Error('SecureStore');
      }
      set({ status: 'signedIn', user });
    } catch (error) {
      const status = authStatus(error);
      if (status === 400 || status === 401 || status === 403) {
        set({ error: 'El usuario o la contraseña son incorrectos.' });
      } else {
        set({ error: isAuthNetworkError(error) ? connectionError : 'No se pudo iniciar la sesión. Inténtalo de nuevo.' });
      }
    } finally {
      set({ isBusy: false });
    }
  },

  async restoreSession() {
    const { isBusy, status } = get();
    if (isBusy || status === 'signedOut') return;
    const checkingActiveSession = status === 'signedIn';
    set({ status: checkingActiveSession ? 'signedIn' : 'restoring', isBusy: true, error: null });

    try {
      const tokens = await readTokens();
      if (!tokens) {
        set({ status: 'signedOut', user: null });
        return;
      }

      const user = await restoreProfile(tokens);
      if (user) {
        set({ status: 'signedIn', user });
      } else {
        set({ status: 'restoring', user: null });
        await clearTokens();
        set({ status: 'signedOut', user: null, error: 'La sesión venció. Vuelve a iniciar sesión.' });
      }
    } catch (error) {
      set({
        status: get().status === 'signedIn' ? 'signedIn' : 'restoreError',
        error: isAuthNetworkError(error) ? connectionError : 'No se pudo restaurar la sesión. Inténtalo de nuevo.',
      });
    } finally {
      set({ isBusy: false });
    }
  },

  async logout() {
    if (get().isBusy || get().status !== 'signedIn') return;
    set({ isBusy: true, error: null });
    try {
      await clearTokens();
      set({ status: 'signedOut', user: null });
    } catch {
      set({ error: 'No se pudo cerrar la sesión. Vuelve a intentarlo.' });
    } finally {
      set({ isBusy: false });
    }
  },
}));
