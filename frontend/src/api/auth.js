import axios from 'axios';

// ✅ VITE FIX: Use the full URL of your backend since you're not using a Next.js proxy
const API_URL = 'http://localhost:5002/api/auth';

const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authAPI = {
  // --- REGISTRATION ---
  registerStart: async (userData) => {
    const response = await apiClient.post('/register/start', userData);
    return response.data;
  },
  registerComplete: async (userId, credential, deviceName) => {
    const response = await apiClient.post('/register/complete', {
      userId,
      credential,
      deviceName,
    });
    return response.data;
  },

  // --- LOGIN (Missing Functions Added Here) ---
  loginStart: async (username) => {
    const response = await apiClient.post('/login/start', { username });
    return response.data;
  },
  loginComplete: async (username, credential) => {
    const response = await apiClient.post('/login/complete', {
      username,
      credential,
    });
    return response.data;
  },

  // ✅ ALIAS: If your component calls "authenticateStart", it will use loginStart
  authenticateStart: async (username) => {
    const response = await apiClient.post('/login/start', { username });
    return response.data;
  },
  authenticateComplete: async (username, credential) => {
    const response = await apiClient.post('/login/complete', {
      username,
      credential,
    });
    return response.data;
  },

  // --- ADDITIONAL METHODS ---
  getCredentials: async () => {
    const response = await apiClient.get('/credentials');
    return response.data;
  },
  deleteCredential: async (credentialId) => {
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

export default apiClient;