import { create } from 'zustand';
import { authAPI } from '../lib/api';

export const useAuthStore = create((set) => ({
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

  // Fetch current user
  fetchUser: async () => {
    try {
      set({ isLoading: true, error: null });
      const data = await authAPI.getUser();
      set({ user: data.user, isLoading: false });
      return data.user;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch user';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  // Logout
  logout: async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      set({ user: null, token: null });
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
      }
    }
  },
}));