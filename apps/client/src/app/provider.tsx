import type { ReactNode } from 'react';
import { Toaster } from '@/components/ui/sonner';
import AuthProvider from '@/components/AuthProvider';

export default function AppProvider({ children }: { children: ReactNode }) {
  return (
    <>
      <AuthProvider>
        {children}
        <Toaster />
      </AuthProvider>
    </>
  );
}
