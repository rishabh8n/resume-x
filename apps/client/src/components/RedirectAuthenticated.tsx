import { useAuthStore } from '@/store/auth-store';
import React from 'react';
import { Navigate, Outlet } from 'react-router';

function RedirectAuthenticated() {
  const { user } = useAuthStore();

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export default RedirectAuthenticated;
