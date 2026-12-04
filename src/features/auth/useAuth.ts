import { create } from 'zustand';
import type { AuthUser } from '@/types/api';
import * as authApi from '@/services/api/auth.api';
import { endSession } from '@/store/session';

interface AuthState {
  user: AuthUser | null;
  /** idle: haven't asked yet. loading: asking. ready: we know whether a session exists. */
  status: 'idle' | 'loading' | 'ready';
  init: () => Promise<void>;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (input: { username: string; email: string; password: string }) => Promise<AuthUser>;
  logout: () => Promise<void>;
  /** The server rejected our cookie (expired or revoked). */
  expire: () => void;
}

let initInFlight: Promise<void> | null = null;

export const useAuth = create<AuthState>((set, get) => ({
  user: null,
  status: 'idle',

  init: () => {
    if (get().status === 'ready') return Promise.resolve();
    if (initInFlight) return initInFlight;
    set({ status: 'loading' });
    initInFlight = authApi
      .fetchCurrentUser()
      .then((user) => set({ user, status: 'ready' }))
      .catch(() => set({ user: null, status: 'ready' }))
      .finally(() => {
        initInFlight = null;
      });
    return initInFlight;
  },

  login: async (email, password) => {
    const user = await authApi.signIn(email.trim(), password);
    set({ user, status: 'ready' });
    return user;
  },

  // The backend's /signup does not sign anyone in, so we follow it with a real /signin.
  register: async ({ username, email, password }) => {
    await authApi.signUp({ username: username.trim(), email: email.trim(), password });
    return get().login(email, password);
  },

  logout: async () => {
    try {
      await authApi.signOut();
    } finally {
      set({ user: null, status: 'ready' });
      endSession();
    }
  },

  expire: () => {
    if (get().user) {
      set({ user: null });
      endSession();
    }
  },
}));
