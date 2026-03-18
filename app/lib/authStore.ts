import { create } from 'zustand';
import { authAPI } from './api';

interface User {
  id: string;
  username: string;
  email: string;
  displayName: string;
}

interface AuthStore {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  fetchUser: () => Promise<User>;
  logout: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: typeof window !== 'undefined' ? localStorage.getItem('token') : null,
  isLoading: false,
  error: null,

  setUser: (user) => set({ user }),
  setToken: (token) => {
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('token', token);
      } else {
        localStorage.removeItem('token');
      }
    }
    set({ token });
  },

  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),

  fetchUser: async () => {
    try {
      set({ isLoading: true, error: null });
      const data = await authAPI.getUser();
      set({ user: data.user, isLoading: false });
      return data.user;
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch user';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    try {
      set({ isLoading: true });
      await authAPI.logout();
      if (typeof window !== 'undefined') localStorage.removeItem('token');
      set({ user: null, token: null, isLoading: false });
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || 'Logout failed';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));