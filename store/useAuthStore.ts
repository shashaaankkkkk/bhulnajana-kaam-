import { create } from 'zustand';
import { setTokenAsync, getTokenAsync, deleteTokenAsync } from '../utils/storage';
import { apiClient } from '../api/client';

export interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: true,
  setUser: (user) => set({ user }),
  setToken: async (token) => {
    if (token) {
      await setTokenAsync('auth_token', token);
    } else {
      await deleteTokenAsync('auth_token');
    }
    set({ token });
  },
  logout: async () => {
    await deleteTokenAsync('auth_token');
    set({ user: null, token: null });
  },
  checkAuth: async () => {
    try {
      set({ isLoading: true });
      const token = await getTokenAsync('auth_token');
      if (token) {
        // We might want to fetch the profile to verify the token is valid, but we'll set token first.
        set({ token });
        try {
          const res = await apiClient.get('/profile');
          set({ user: res.data });
        } catch (error) {
          // Token invalid or expired
          await deleteTokenAsync('auth_token');
          set({ token: null, user: null });
        }
      }
    } catch (e) {
      console.error('Error checking auth', e);
    } finally {
      set({ isLoading: false });
    }
  }
}));
