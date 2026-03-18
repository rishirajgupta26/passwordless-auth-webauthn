import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../lib/api';
import { createPasskey } from '../lib/webauthn';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState('info'); 
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({ username: '', email: '' });
  const [regData, setRegData] = useState(null);

  const handleStart = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await authAPI.registerStart(formData);
      setRegData(data);
      setStep('verify');
    } catch (err) {
      setError(err.response?.data?.error || "Connection Error");
    } finally { setLoading(false); }
  };

  const handleSensor = async () => {
    setLoading(true);
    try {
      const options = regData.options || regData;
      const credential = await createPasskey(options);

      // ✅ FIX: Ensure we get the raw ID, not the Base64 object if it's nested
      const userId = regData.userId || (regData.user && regData.user.id);
      
      const result = await authAPI.registerComplete(userId, credential);
      
      if (result.success) {
        setStep('done');
        setTimeout(() => navigate('/login'), 2000);
      }
    } catch (err) {
      setError(err.message || "Touch ID Failed");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
        <h1 className="text-2xl font-black text-center mb-6">Create Account</h1>
        {error && <div className="p-3 bg-red-50 text-red-600 rounded-lg text-xs mb-4">{error}</div>}

        {step === 'info' && (
          <form onSubmit={handleStart} className="space-y-4">
            <input className="w-full p-3 border rounded-xl" placeholder="Username" onChange={e => setFormData({...formData, username: e.target.value})} required />
            <input className="w-full p-3 border rounded-xl" placeholder="Email" type="email" onChange={e => setFormData({...formData, email: e.target.value})} required />
            <button className="w-full bg-blue-600 text-white p-3 rounded-xl font-bold">Continue</button>
          </form>
        )}

        {step === 'verify' && (
          <div className="text-center space-y-4">
            <p className="text-sm text-gray-500">Ready to save your Passkey.</p>
            <button onClick={handleSensor} className="w-full bg-black text-white p-3 rounded-xl font-bold" disabled={loading}>
              {loading ? 'Verifying...' : 'Use Touch ID 🚀'}
            </button>
          </div>
        )}

        {step === 'done' && <div className="text-center font-bold text-green-600">✅ Success! Redirecting...</div>}
      </div>
    </div>
  );
}