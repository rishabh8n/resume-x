import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import { CheckCircle2Icon, XCircleIcon } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { authApi } from '@/api/auth.api';
import { toast } from 'sonner';

export function VerifyEmailPage() {
  const { token } = useParams<{ token: string }>();
  const [isPending, setIsPending] = useState(true);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isError, setIsError] = useState(false);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    // if (token) verify(token);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const verify = async (token: string) => {
      try {
        const response = await authApi.verifyEmail(token);
        setIsSuccess(true);
        setIsError(false);
        setIsPending(false);
        toast.success(response.data.message);
      } catch (error: any) {
        setError(error);
        setIsError(true);
        setIsSuccess(false);
        setIsPending(false);
        toast.error(error.response?.data?.error || 'Verification failed');
      }
    };

    if (token) {
      verify(token);
    } else {
      setIsPending(false);
      setIsError(true);
    }
  }, [token]);

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <div className="text-center">
          <p className="text-destructive font-medium">Invalid verification link.</p>
          <Link
            to="/auth/login"
            className="mt-4 block text-sm text-primary hover:underline underline-offset-4"
          >
            Request a new link after signing in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm text-center">
        {isPending && (
          <>
            <Spinner className="mx-auto h-10 w-10 animate-spin text-primary" />
            <p className="mt-4 text-sm text-muted-foreground">Verifying your email…</p>
          </>
        )}

        {isSuccess && (
          <>
            <CheckCircle2Icon className="mx-auto h-12 w-12 text-green-500" />
            <h1 className="mt-4 text-xl font-bold">Email verified!</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Your account is now verified. You can sign in and start using the platform.
            </p>
            <Link
              to="/auth/login"
              className="mt-6 inline-flex items-center justify-center rounded-md bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Go to sign in
            </Link>
          </>
        )}

        {isError && (
          <>
            <XCircleIcon className="mx-auto h-12 w-12 text-destructive" />
            <h1 className="mt-4 text-xl font-bold">Verification failed</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {(error as { response?: { data?: { error?: string } } })?.response?.data?.error ??
                'This link may have expired or already been used.'}
            </p>
            <Link
              to="/auth/login"
              className="mt-6 inline-block text-sm text-primary hover:underline underline-offset-4"
            >
              Request a new link after signing in
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
