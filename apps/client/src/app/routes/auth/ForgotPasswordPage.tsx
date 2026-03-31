import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeftIcon } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { z } from 'zod';

import { cn } from '@/lib/utils';
import { useState } from 'react';
import { Spinner } from '@/components/ui/spinner';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { authApi } from '@/api/auth.api';
import { toast } from 'sonner';

const schema = z.object({ email: z.email('Enter a valid email') });
type FormData = z.infer<typeof schema>;

export function ForgotPasswordPage() {
  const [isPending, setIsPending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setIsPending(true);
    try {
      const response = await authApi.forgotPassword(data.email);
      setIsSuccess(true);
      setIsPending(false);
      toast.success(response.data.message);
    } catch (error: any) {
      const errorResponse = error.response?.data;
      toast.error(errorResponse?.error || 'An error occurred');
      setIsPending(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <div className="w-full max-w-sm text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
            <span className="text-2xl">✉️</span>
          </div>
          <h1 className="text-xl font-bold">Check your email</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            If an account exists for that email, we&apos;ve sent a password reset link. It expires
            in 1 hour.
          </p>
          <Link
            to="/login"
            className="mt-6 inline-flex items-center gap-2 text-sm text-primary hover:underline underline-offset-4"
          >
            <ArrowLeftIcon className="h-4 w-4" /> Back to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <Link
          to="/auth/login"
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeftIcon className="h-4 w-4" /> Back to sign in
        </Link>

        <h1 className="text-2xl font-bold">Forgot your password?</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Enter your email and we&apos;ll send you a reset link.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-foreground">
              Email
            </label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              {...register('email')}
              className={cn(
                'mt-1.5 w-full rounded-md border bg-background px-3 py-2.5 text-sm',
                'placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors',
                errors.email ? 'border-destructive focus:ring-destructive' : 'border-input',
              )}
              placeholder="you@example.com"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isPending}
            className={cn(
              'flex w-full items-center justify-center gap-2 rounded-md px-4 py-2.5',
              'bg-primary text-sm font-semibold text-primary-foreground',
              'hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed',
            )}
          >
            {isPending && <Spinner className="h-4 w-4 animate-spin" />}
            {isPending ? 'Sending…' : 'Send reset link'}
          </Button>
        </form>
      </div>
    </div>
  );
}
