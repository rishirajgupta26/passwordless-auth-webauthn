import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export const ProtectedRoute = ({ children }) => {
  const { user, token, fetchUser, isLoading } = useAuthStore();

  useEffect(() => {
    // Agar token hai par user nahi, toh fetch karo
    if (token && !user) {
      fetchUser();
    }
  }, [token, user, fetchUser]);

  if (token && !user && isLoading) {
    return <div className="p-10 text-center">Loading Session...</div>;
  }

  if (!token) {
    return <Navigate to="/login" />;
  }

  return children;
};