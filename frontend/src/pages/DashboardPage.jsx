import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card, CardHeader, CardBody } from '../components/Card';
import { Alert } from '../components/Alert';
import { useAuthStore } from '../store/authStore';
import { authAPI } from '../lib/api'; // Path check kar lena
import { formatDate } from '../utils/webauthn';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // ✅ Step 1: Safety Check - Agar user nahi hai toh login pe bhejo ya wait karo
  useEffect(() => {
    if (!user) {
      const timer = setTimeout(() => {
        if (!user) navigate('/login');
      }, 2000);
      return () => clearTimeout(timer);
    }
    fetchCredentials();
  }, [user, navigate]);

  const fetchCredentials = async () => {
    try {
      setLoading(true);
      const data = await authAPI.getCredentials();
      setCredentials(data.credentials || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load credentials');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 font-bold">
        <div className="text-center">
          <div className="animate-spin text-4xl mb-4">⏳</div>
          <p>Verifying Rishi's Session...</p>
        </div>
      </div>
    );
  }

  const handleDeleteCredential = async (credentialId) => {
    if (!confirm('Are you sure?')) return;
    try {
      await authAPI.deleteCredential(credentialId);
      setCredentials(credentials.filter((c) => c.id !== credentialId));
      setSuccess('Passkey deleted');
    } catch (err) {
      setError('Failed to delete');
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      setError('Logout failed');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b p-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-black">Secure Dashboard</h1>
          <Button variant="secondary" onClick={handleLogout}>Sign Out</Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6">
        {error && <Alert type="error" message={error} className="mb-4" />}
        {success && <Alert type="success" message={success} className="mb-4" />}

        <Card className="mb-6">
          <CardHeader title="Profile Details" />
          <CardBody>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-400 uppercase font-bold">Username</p>
                <p className="text-lg">{user.username}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase font-bold">Email</p>
                <p className="text-lg">{user.email || 'N/A'}</p>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Your MacBook Passkeys" />
          <CardBody>
            {loading ? <p>Loading keys...</p> : (
              <div className="space-y-3">
                {credentials.map(key => (
                  <div key={key.id} className="p-4 border rounded-xl flex justify-between items-center">
                    <div>
                      <p className="font-bold">{key.deviceName || 'M2 MacBook Air'}</p>
                      <p className="text-xs text-gray-400">{formatDate(key.createdAt)}</p>
                    </div>
                    <Button variant="danger" size="sm" onClick={() => handleDeleteCredential(key.id)}>Remove</Button>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </main>
    </div>
  );
}