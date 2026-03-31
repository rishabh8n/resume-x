import { zodResolver } from '@hookform/resolvers/zod';
import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useParams, Link, useNavigate } from 'react-router';
import { z } from 'zod';

import { cn } from '@/lib/utils';
import { Spinner } from '@/components/ui/spinner';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { authApi } from '@/api/auth.api';
import { toast } from 'sonner';

const schema = z
  .object({
    newPassword: z.string().min(8).regex(/[A-Z]/).regex(/[0-9]/),
    confirmPassword: z.string().min(1),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type FormData = z.infer<typeof schema>;

export function ResetPasswordPage() {
  const { token } = useParams<{ token: string }>();
  const [show, setShow] = useState(false);
  const navigate = useNavigate();
  const [isPending, setIsPending] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    if (!token) return;
    setIsPending(true);
    try {
      const response = await authApi.resetPassword(token, data.newPassword);
      setIsPending(false);
      toast.success(response.data.message);
      reset();
      navigate('/auth/login');
    } catch (error: any) {
      const errorResponse = error.response?.data;
      toast.error(errorResponse?.error || 'An error occurred');
      setIsPending(false);
    }
  };

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <div className="text-center">
          <p className="text-destructive font-medium">Invalid reset link.</p>
          <Link
            to="/auth/forgot-password"
            className="mt-4 block text-sm text-primary hover:underline underline-offset-4"
          >
            Request a new one
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold">Set a new password</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose a strong password for your account.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
          {(['newPassword', 'confirmPassword'] as const).map((name) => (
            <div key={name}>
              <label
                htmlFor={name}
                className="block text-sm font-medium text-foreground capitalize"
              >
                {name === 'newPassword' ? 'New password' : 'Confirm password'}
              </label>
              <div className="relative mt-1.5">
                <Input
                  id={name}
                  type={show ? 'text' : 'password'}
                  autoComplete={name === 'newPassword' ? 'new-password' : 'new-password'}
                  {...register(name)}
                  className={cn(
                    'w-full rounded-md border bg-background px-3 py-2.5 pr-10 text-sm',
                    'placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors',
                    errors[name] ? 'border-destructive focus:ring-destructive' : 'border-input',
                  )}
                  placeholder="••••••••"
                />
                {name === 'newPassword' && (
                  <button
                    type="button"
                    onClick={() => setShow((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={show ? 'Hide' : 'Show'}
                  >
                    {show ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                  </button>
                )}
              </div>
              {errors[name] && (
                <p className="mt-1 text-xs text-destructive">{errors[name]?.message}</p>
              )}
            </div>
          ))}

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
            {isPending ? 'Resetting…' : 'Reset password'}
          </Button>
        </form>
      </div>
    </div>
  );
}
