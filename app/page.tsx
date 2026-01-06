'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/hooks/useAuth';
import { LoginForm } from './components/auth/LoginForm';
import { RegisterForm } from './components/auth/RegisterForm';

export default function Home() {
  const [isLogin, setIsLogin] = useState(true);
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, loading, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center" style={{ backgroundColor: 'var(--main-bg)' }}>
      <div className="w-full max-w-md space-y-6 rounded-lg p-8" style={{ backgroundColor: 'var(--sidebar-bg)', border: '1px solid var(--border)' }}>
        <div className="text-center">
          <h1 className="text-2xl font-semibold" style={{ color: 'var(--foreground)' }}>MCP-UI Playground</h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--muted-foreground)' }}>
            Chat with ChatGPT, Claude, and DeepSeek
          </p>
        </div>

        <div className="flex rounded-md p-1" style={{ backgroundColor: 'var(--muted)' }}>
          <button
            onClick={() => setIsLogin(true)}
            className={`flex-1 rounded-sm px-4 py-2 text-sm font-medium transition-colors ${isLogin ? 'shadow-sm' : ''
              }`}
            style={{
              backgroundColor: isLogin ? 'var(--sidebar-bg)' : 'transparent',
              color: isLogin ? 'var(--foreground)' : 'var(--muted-foreground)',
            }}
          >
            Login
          </button>
          <button
            onClick={() => setIsLogin(false)}
            className={`flex-1 rounded-sm px-4 py-2 text-sm font-medium transition-colors ${!isLogin ? 'shadow-sm' : ''
              }`}
            style={{
              backgroundColor: !isLogin ? 'var(--sidebar-bg)' : 'transparent',
              color: !isLogin ? 'var(--foreground)' : 'var(--muted-foreground)',
            }}
          >
            Register
          </button>
        </div>

        {isLogin ? <LoginForm /> : <RegisterForm />}
      </div>
    </div>
  );
}
