import { create } from 'zustand';
import { authAPI } from '../lib/api'; // Path check kar lena

export const useAuthStore = create((set) => ({
  user: null,
  token: typeof window !== 'undefined' ? localStorage.getItem('token') : null,
  isLoading: true, // Initial loading true rakho

  setAuth: (user, token) => {
    if (typeof window !== 'undefined' && token) {
      localStorage.setItem('token', token);
    }
    set({ user, token, isLoading: false });
  },

  // ✅ ADD THIS: Ye function ProtectedRoute dhoond raha hai
  fetchUser: async () => {
    try {
      set({ isLoading: true });
      const data = await authAPI.getUser(); // Backend se profile mangao
      set({ user: data.user, isLoading: false });
    } catch (err) {
      set({ user: null, token: null, isLoading: false });
      localStorage.removeItem('token');
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null, isLoading: false });
  }
}));