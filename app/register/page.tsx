'use client';

export const dynamic = 'force-dynamic';
export const runtime = 'edge';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link'; // Added for navigation
import { authAPI } from '@/lib/api';
import { createPasskey, isWebAuthnAvailable } from '@/lib/webauthn';
import { useAuthStore } from '@/lib/authStore';

export default function RegisterPage() {
  const router = useRouter();
  const { setToken, setUser } = useAuthStore();

  const [step, setStep] = useState('info'); 
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({ username: '', email: '', displayName: '' });
  const [registrationResponse, setRegistrationResponse] = useState<any>(null);

  const handleRegisterStart = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (!await isWebAuthnAvailable()) throw new Error('WebAuthn not supported');
      const response = await authAPI.registerStart(formData);
      
      // ✅ response contains { challenge, user: { id: "..." } }
      setRegistrationResponse(response);
      setStep('register');
    } catch (err: any) {
      setError(err.response?.data?.error || err.message);
    } finally { setLoading(false); }
  };

  const handleCreatePasskey = async () => {
    setLoading(true);
    setError(null);
    try {
      // 🚀 TRIGGERS THE SENSOR
      const credential = await createPasskey(registrationResponse);
      
      // ✅ FINISHES REGISTRATION & STORES IN MONGODB
      // Pass the ID explicitly from the nested user object
      const result = await authAPI.registerComplete(
        registrationResponse.userId, 
        credential,
        'MacBook M2'
      );

      if (result.success) {
        setToken(result.token || 'dummy-token');
        setUser(result.user || { username: formData.username, id: '', email: '', displayName: '' });
        setStep('done');
        setTimeout(() => router.push('/dashboard'), 2000);
      }
    } catch (err: any) {
      console.error("Storage Error:", err);
      setError(err.message || "Failed to save passkey to database");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-lg border border-gray-200">
        <h1 className="text-2xl font-bold mb-2 text-center">Create Account</h1>
        
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded mb-4 text-sm border border-red-100">
            {error}
          </div>
        )}

        {step === 'info' && (
          <>
            <form onSubmit={handleRegisterStart} className="space-y-4">
              <input 
                className="w-full p-2 border rounded outline-none focus:ring-2 focus:ring-indigo-500" 
                placeholder="Username" 
                onChange={e => setFormData({...formData, username: e.target.value})} 
                required 
              />
              <input 
                className="w-full p-2 border rounded outline-none focus:ring-2 focus:ring-indigo-500" 
                type="email" 
                placeholder="Email" 
                onChange={e => setFormData({...formData, email: e.target.value})} 
                required 
              />
              <button 
                className="w-full bg-indigo-600 text-white p-2 rounded font-semibold hover:bg-indigo-700 disabled:opacity-50 transition" 
                disabled={loading}
              >
                {loading ? 'Processing...' : 'Continue'}
              </button>
            </form>
            {/* ✅ LOGIN OPTION NOW APPEARS HERE */}
            <div className="mt-6 text-center text-sm text-gray-600">
              Already have an account?{' '}
              <Link href="/login" className="text-indigo-600 font-bold hover:underline">
                Login here
              </Link>
            </div>
          </>
        )}

        {step === 'register' && (
          <div className="text-center space-y-4">
            <p className="text-gray-600 text-sm">
              Your account is ready. Touch the **Touch ID** sensor on your Mac to securely save your passkey.
            </p>
            <button 
              onClick={handleCreatePasskey} 
              className="w-full bg-green-600 text-white p-2 rounded font-semibold hover:bg-green-700 transition" 
              disabled={loading}
            >
              {loading ? 'Saving to Database...' : 'Create Passkey 🚀'}
            </button>
          </div>
        )}

        {step === 'done' && (
          <div className="text-center py-4">
            <div className="text-4xl mb-2">✅</div>
            <p className="text-green-600 font-bold">Passkey Saved! Redirecting...</p>
          </div>
        )}
      </div>
    </div>
  );
}