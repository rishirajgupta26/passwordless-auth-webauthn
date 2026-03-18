'use client';

export const dynamic = 'force-dynamic';
export const runtime = 'edge';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../lib/authStore';
import { authAPI } from '../../lib/api';
import { formatDate } from '../../lib/webauthn';

export default function DashboardPage() {
  const router = useRouter();
  const { user, logout, token } = useAuthStore();
  const [credentials, setCredentials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      router.push('/login');
      return;
    }

    const fetchData = async () => {
      try {
        const creds = await authAPI.getCredentials();
        setCredentials(creds.credentials || []);
      } catch (err) {
        console.error('Failed to fetch credentials:', err);
        setError('Failed to load credentials');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token, router]);

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const handleDeleteCredential = async (credentialId: string) => {
    if (!confirm('Are you sure you want to delete this passkey?')) {
      return;
    }

    try {
      await authAPI.deleteCredential(credentialId);
      setCredentials(creds => creds.filter((c: any) => c.id !== credentialId));
    } catch (err: any) {
      console.error('Failed to delete credential:', err);
      alert('Failed to delete passkey');
    }
  };

  if (!token) {
    return null; // Will redirect
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome, {user?.displayName || user?.username}!
            </h1>
            <p className="text-gray-600">Manage your passkeys</p>
          </div>
          <button onClick={handleLogout} className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50">
            Logout
          </button>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Your Passkeys</h2>

          <div>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading passkeys...</p>
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <p className="text-red-600">{error}</p>
              </div>
            ) : credentials.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-600">No passkeys found.</p>
                <p className="text-sm text-gray-500 mt-2">
                  Add a new passkey by registering on another device.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {credentials.map((cred) => (
                  <div
                    key={cred.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{cred.deviceName || 'Unnamed Device'}</p>
                      <p className="text-sm text-gray-600">
                        Created: {formatDate(cred.createdAt)}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteCredential(cred.id)}
                      className="px-3 py-1 text-sm text-red-600 hover:text-red-700 border border-red-300 rounded hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}