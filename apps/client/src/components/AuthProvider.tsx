import { authApi } from '@/api/auth.api';
import { useAuthStore } from '@/store/auth-store';
import React, { useEffect, useState } from 'react';
import { Spinner } from './ui/spinner';

function AuthProvider({ children }: { children: React.ReactNode }) {
  const { user, setUser } = useAuthStore();
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    // Simulate fetching user data on component mount
    const fetchUser = async () => {
      try {
        const response = await authApi.getMe();
        setUser(response.data.data.user);
        setIsLoading(false);
      } catch (error) {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [setUser]);

  if (isLoading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center">
        <Spinner className="mx-auto h-10 w-10 animate-spin text-primary" />
        <p className="mt-4 text-sm text-muted-foreground">Loading</p>
      </div>
    );
  }

  return <>{children}</>;
}

export default AuthProvider;
