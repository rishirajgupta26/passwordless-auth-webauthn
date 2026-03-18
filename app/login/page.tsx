'use client';

export const dynamic = 'force-dynamic';
export const runtime = 'edge';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authAPI } from '@/lib/api';
import { startAuthentication } from '@simplewebauthn/browser';
import { useAuthStore } from '@/lib/authStore';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { setUser, setToken } = useAuthStore();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const options = await authAPI.loginStart(username);
      const assertion = await startAuthentication(options);
      const result = await authAPI.loginComplete(username, assertion);

      if (result.success) {
        setToken(result.token);
        setUser(result.user);
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Make sure you registered first!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-lg border">
        <h1 className="text-2xl font-bold mb-6 text-center">Sign In with Passkey</h1>
        {error && <div className="bg-red-50 text-red-600 p-3 rounded mb-4 text-sm">{error}</div>}
        <form onSubmit={handleLogin} className="space-y-4">
          <input 
            className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 outline-none" 
            placeholder="Enter Username" 
            value={username}
            onChange={(e) => setUsername(e.target.value)} 
            required 
          />
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-indigo-600 text-white p-2 rounded font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? 'Verifying Fingerprint...' : 'Login 🚀'}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-500">
          Need an account? <a href="/register" className="text-indigo-600 font-bold">Register</a>
        </p>
      </div>
    </div>
  );
}