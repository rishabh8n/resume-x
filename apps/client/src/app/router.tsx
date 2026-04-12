import { createBrowserRouter } from 'react-router';
import HomePage from './routes/home';
import ErrorRoute from './routes/error';
import NotFoundRoute from './routes/not-found';
import LoginPage from './routes/auth/LoginPage';
import { RegisterPage } from './routes/auth/RegisterPage';
import { ForgotPasswordPage } from './routes/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './routes/auth/ResetPasswordPage';
import { VerifyEmailPage } from './routes/auth/VerifyEmailPage';
import RedirectAuthenticated from '@/components/RedirectAuthenticated';
import CallbackPage from './routes/auth/CallbackPage';
import ProtectedRoute from '@/components/ProtectedRoute';
import ProfilePage from './routes/dashboard/ProfilePage';
import SkillsPage from './routes/dashboard/SkillsPage';
import ProjectPage from './routes/dashboard/ProjectPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <HomePage />,
    errorElement: <ErrorRoute />,
  },
  {
    path: '/auth/*',
    element: <RedirectAuthenticated />,
    children: [
      {
        path: 'login',
        element: <LoginPage />,
      },
      {
        path: 'register',
        element: <RegisterPage />,
      },
      {
        path: 'forgot-password',
        element: <ForgotPasswordPage />,
      },
      {
        path: 'reset-password',
        element: <ResetPasswordPage />,
      },
      {
        path: 'reset-password/:token',
        element: <ResetPasswordPage />,
      },
      {
        path: 'verify-email',
        element: <VerifyEmailPage />,
      },
      {
        path: 'verify-email/:token',
        element: <VerifyEmailPage />,
      },
      {
        path: 'callback',
        element: <CallbackPage />,
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      // Add protected routes here
      {
        path: '/dashboard',
        element: <div>Dashboard</div>,
      },
      {
        path: '/profile',
        element: <ProfilePage />,
      },
      {
        path: '/skills',
        element: <SkillsPage />,
      },
      {
        path: '/projects',
        element: <ProjectPage />,
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundRoute />,
  },
]);
