import { create } from 'zustand';
import { authStatus, getProfile, isAuthNetworkError, signIn } from '../services/authService';
import type { AuthProfile } from '../services/authService';
import { clearTokens, readTokens, saveTokens } from '../storage/authTokens';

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
    if (isBusy || (status !== 'restoring' && status !== 'restoreError')) return;
    set({ status: 'restoring', isBusy: true, error: null });

    try {
      const tokens = await readTokens();
      if (!tokens) {
        set({ status: 'signedOut', user: null });
        return;
      }

      try {
        const user = await getProfile(tokens.accessToken);
        set({ status: 'signedIn', user });
      } catch (error) {
        const statusCode = authStatus(error);
        if (statusCode !== 401 && statusCode !== 403) throw error;
        await clearTokens();
        set({ status: 'signedOut', user: null, error: 'La sesión venció. Vuelve a iniciar sesión.' });
      }
    } catch (error) {
      set({
        status: 'restoreError',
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
