import axios from 'axios';

// ✅ Added 'export' so other files can access the base client if needed
export const apiClient = axios.create({
  baseURL: 'http://localhost:5002/api/auth',
  withCredentials: true,
});

export const authAPI = {
  // --- LOGIN ---
  loginStart: (username: string) => 
    apiClient.post('/login/start', { username }).then(res => res.data),
    
  loginComplete: (username: string, assertion: any) => 
    apiClient.post('/login/complete', { username, assertion }).then(res => res.data),

  // --- REGISTRATION ---
  registerStart: (data: any) => 
    apiClient.post('/register/start', data).then(res => res.data),
    
  registerComplete: (userId: string, credential: any, deviceName?: string) => 
    apiClient.post('/register/complete', { userId, credential, deviceName }).then(res => res.data),

  // --- USER & SESSION ---
  getCredentials: () => 
    apiClient.get('/credentials').then(res => res.data),
    
  deleteCredential: (credentialId: string) => 
    apiClient.delete(`/credentials/${credentialId}`).then(res => res.data),
    
  logout: () => 
    apiClient.post('/logout').then(res => res.data),
    
  getUser: () => 
    apiClient.get('/user').then(res => res.data),
};