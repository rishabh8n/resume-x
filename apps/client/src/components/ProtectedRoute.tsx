import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuthStore } from '@/store/auth-store';
import AppLayout from './AppLayout';

interface ProtectedRouteProps {
  // You can add additional props if needed
  userRole?: string; // Example of a prop to check user roles
  withLayout?: boolean; // Example of a prop to wrap the protected content with a layout
}

function ProtectedRoute({ userRole, withLayout = true }: ProtectedRouteProps) {
  const { user } = useAuthStore();
  const location = useLocation();

  if (!user) {
    return <Navigate to={`/auth/login?from=${encodeURIComponent(location.pathname)}`} replace />;
  }

  if (userRole && user.role !== userRole) {
    return <Navigate to="/dashboard" replace />;
  }

  return withLayout ? (
    <AppLayout>
      <Outlet />
    </AppLayout>
  ) : (
    <Outlet />
  );
}

export default ProtectedRoute;
