import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:5002/api/auth',
  withCredentials: true,
});

// ✅ Token Interceptor (Sahi hai!)
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  registerStart: (data) => 
    apiClient.post('/register/start', data).then(res => res.data),
    
  registerComplete: (userId, credential) => 
    apiClient.post('/register/complete', { userId, credential }).then(res => res.data),

  loginStart: (username) => 
    apiClient.post('/login/start', { username }).then(res => res.data),
    
  loginComplete: (username, credential) => 
    apiClient.post('/login/complete', { username, credential }).then(res => res.data),

  // ✅ ADD THIS: Refresh hone par user profile wapas lane ke liye
  getUser: () => 
    apiClient.get('/user').then(res => res.data),

  getCredentials: () => 
    apiClient.get('/credentials').then(res => res.data),
    
  deleteCredential: (id) => 
    apiClient.delete(`/credentials/${id}`).then(res => res.data),
};