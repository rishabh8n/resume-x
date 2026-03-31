import { authApi } from '@/api/auth.api';
import { Spinner } from '@/components/ui/spinner';
import { useAuthStore } from '@/store/auth-store';
import { XCircleIcon } from 'lucide-react';
import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  oauth_denied: 'Sign in was cancelled. Please try again.',
  invalid_oauth_response: 'Invalid OAuth response. Please try again.',
  oauth_state_mismatch: 'Security check failed. Please try again.',
  oauth_state_expired: 'Sign in timed out. Please try again.',
  oauth_failed: 'Sign in with Google failed. Please try again.',
};

function CallbackPage() {
  const searchParams = useSearchParams()[0];
  const code = searchParams.get('code');
  const error = searchParams.get('error');
  const navigate = useNavigate();
  const [, setIsPending] = React.useState(true);
  const [isError, setIsError] = React.useState(false);
  const { setUser } = useAuthStore();

  useEffect(() => {
    if (error) {
      setIsError(true);
      setIsPending(false);
      toast.error(
        OAUTH_ERROR_MESSAGES[error] ||
          'An unknown error occurred during sign in. Please try again.',
      );
      return;
    }

    if (!code) {
      setIsError(true);
      setIsPending(false);
      toast.error('No authorization code found. Please try signing in again.');
      return;
    }

    const exchangeCode = async () => {
      try {
        const response = await authApi.oauthExchange(code);
        setIsPending(false);
        toast.success(response.data.message);
        // fetch user data and update auth state
        const userResponse = await authApi.getMe();
        setUser(userResponse.data.data.user);
        navigate('/');
      } catch (error) {
        setIsError(true);
        setIsPending(false);
        toast.error('Failed to exchange authorization code for tokens.');
      }
    };

    exchangeCode();
  }, [error]);

  if (isError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6">
        <XCircleIcon className="h-12 w-12 text-destructive" />
        <h1 className="text-xl font-bold text-foreground">Sign in failed</h1>
        <p className="text-sm text-muted-foreground text-center max-w-xs">
          Something went wrong completing your Google sign in. Please try again.
        </p>
        <button
          onClick={() => void navigate('/auth/login')}
          className="mt-2 rounded-md bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Back to sign in
        </button>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <Spinner className="h-10 w-10 animate-spin text-primary" />
      <p className="text-sm text-muted-foreground">Completing sign in…</p>
    </div>
  );
}

export default CallbackPage;
