import type { ReactNode } from 'react';
import { Toaster } from '@/components/ui/sonner';

export default function AppProvider({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Toaster />
    </>
  );
}
