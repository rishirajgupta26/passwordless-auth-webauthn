import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../lib/api'; 
import { verifyPasskey } from '../lib/webauthn'; 
import { useAuthStore } from '../store/authStore';

export default function LoginPage() {
  const navigate = useNavigate();
  
  // ✅ FIX: setAuth ko destructure karo (setUser nahi)
  const { setAuth } = useAuthStore();
  
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username.trim()) return setError("Please enter your username");

    setLoading(true);
    setError(null);

    try {
      // 1. Get login options from backend
      const options = await authAPI.loginStart(username);
      
      // 2. Trigger MacBook Touch ID sensor
      const credential = await verifyPasskey(options);
      
      // 3. Complete login with backend
      const result = await authAPI.loginComplete(username, credential);

      if (result.success) {
        // ✅ FIX: setAuth call karo with (user, token)
        setAuth(result.user, result.token);
        
        console.log("Login successful, redirecting to dashboard...");
        navigate('/dashboard');
      }
    } catch (err) {
      console.error("Login Error:", err);
      setError(err.response?.data?.error || err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 font-sans text-gray-900">
      <div className="max-w-md w-full bg-white p-10 rounded-3xl shadow-2xl border border-gray-100">
        <div className="text-center mb-8">
          <div className="inline-block p-4 rounded-full bg-indigo-50 mb-4">
            <span className="text-3xl">👤</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Welcome Back</h1>
          <p className="text-gray-500 mt-2 text-sm">Sign in securely with your Passkey</p>
        </div>
        
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-xs border border-red-100 font-semibold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-2 ml-1 tracking-widest">
              Username
            </label>
            <input 
              className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" 
              placeholder="e.g. rishi_gupta" 
              value={username}
              onChange={e => setUsername(e.target.value)} 
              required 
            />
          </div>

          <button 
            type="submit"
            className="w-full bg-indigo-600 text-white p-4 rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg disabled:opacity-50"
            disabled={loading}
          >
            {loading ? 'Checking Touch ID...' : 'Sign in with Passkey'}
          </button>
          
          <div className="pt-6 border-t border-gray-100 mt-6 text-center">
            <p className="text-sm text-gray-500">
              New here? <Link to="/register" className="text-indigo-600 font-bold hover:underline">Register Now</Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}