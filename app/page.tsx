'use client';

export const dynamic = 'force-dynamic';
export const runtime = 'edge';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../lib/authStore';

export default function Home() {
  const router = useRouter();
  const { token, fetchUser } = useAuthStore();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // 1. Give the store a millisecond to pull the token from localStorage
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (!isReady) return;

    const checkAuth = async () => {
      if (token) {
        try {
          await fetchUser();
          router.push('/dashboard');
        } catch (error) {
          router.push('/login');
        }
      } else {
        // ✅ Change this to /register if you want to test your new page first!
        router.push('/register'); 
      }
    };

    checkAuth();
  }, [token, router, fetchUser, isReady]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
        <p className="text-gray-500 text-sm animate-pulse">Checking authentication...</p>
      </div>
    </div>
  );
}