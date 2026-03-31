import { authApi } from '@/api/auth.api';
import { useAuthStore } from '@/store/auth-store';
import { toast } from 'sonner';

const Home = () => {
  const { user, clearAuth } = useAuthStore();
  const logout = async () => {
    try {
      await authApi.logout();
      clearAuth();
    } catch (error) {
      toast.error('Failed to logout. Please try again.');
    }
  };
  return (
    <div className="h-screen flex justify-center items-center">
      Home Page
      <div>
        {user ? (
          <div>
            <p>Welcome, {user.firstName}!</p>
            <button onClick={logout}>Logout</button>
          </div>
        ) : (
          <p>You are not logged in.</p>
        )}
      </div>
    </div>
  );
};

export default Home;
