import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5002/api/auth';

const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authAPI = {
  // --- REGISTRATION ---
  registerStart: async (userData: { username: string; email: string; displayName: string }) => {
    const response = await apiClient.post('/register/start', userData);
    return response.data;
  },
  registerComplete: async (userId: string, credential: any, deviceName: string) => {
    const response = await apiClient.post('/register/complete', {
      userId,
      credential,
      deviceName,
    });
    return response.data;
  },

  // --- LOGIN ---
  loginStart: async (username: string) => {
    const response = await apiClient.post('/login/start', { username });
    return response.data;
  },
  loginComplete: async (username: string, credential: any) => {
    const response = await apiClient.post('/login/complete', {
      username,
      credential,
    });
    return response.data;
  },

  // --- ADDITIONAL ---
  getCredentials: async () => {
    const response = await apiClient.get('/credentials');
    return response.data;
  },
  deleteCredential: async (credentialId: string) => {
    const response = await apiClient.delete(`/credentials/${credentialId}`);
    return response.data;
  },
  logout: async () => {
    const response = await apiClient.post('/logout');
    return response.data;
  },
  getUser: async () => {
    const response = await apiClient.get('/user');
    return response.data;
  },
};