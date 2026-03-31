import { zodResolver } from '@hookform/resolvers/zod';
import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';

import { loginSchema } from 'shared';
import type { LoginInput } from 'shared';
import { cn } from '@/lib/utils';
import { authApi } from '@/api/auth.api';
import { useForm } from 'react-hook-form';
import { Spinner } from '@/components/ui/spinner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/auth-store';

function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const { setUser } = useAuthStore();
  const [isPending, setIsPending] = useState(false);
  // const location = useLocation();
  const searchParams = useSearchParams()[0];
  const from = searchParams.get('from') || undefined;

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginInput) => {
    setIsPending(true);
    try {
      const response = await authApi.login(data);
      setUser(response.data.data.user);
      setIsPending(false);
    } catch (error: any) {
      const errorResponse = error.response?.data;
      toast.error(errorResponse?.error);
      setIsPending(false);
    }
  };

  const googleLogin = async () => {
    window.location.href = `${import.meta.env.VITE_API_BASE_URL}/api/v1/auth/google`;
  };

  return (
    <div className="flex min-h-screen">
      {/* Left — branding panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-primary p-12 text-white">
        <div className="text-2xl font-bold tracking-tight">ResumeAI</div>
        <div>
          <blockquote className="text-xl font-medium leading-relaxed">
            Build a professional resume in minutes with ResumeAI. It&apos;s like having a personal
            career coach who crafts the perfect resume for you, tailored to your unique skills and
            experience.
          </blockquote>
        </div>
        <p className="text-xs text-primary-foreground/50">
          © {new Date().getFullYear()} ResumeAI. All rights reserved.
        </p>
      </div>

      {/* Right — form */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          {/* Logo on mobile */}
          <div className="mb-8 text-center lg:hidden">
            <span className="text-2xl font-bold text-primary">ResumeAI</span>
          </div>

          <h1 className="text-2xl font-bold text-foreground">Welcome back</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Sign in to continue to your dashboard
          </p>

          {from && from !== '/login' && (
            <div className="mt-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              Please sign in to access that page.
            </div>
          )}

          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground">
                Email
              </label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                {...form.register('email')}
                className={cn(
                  'mt-1.5 w-full rounded-md border bg-background px-3 py-2.5 text-sm',
                  'placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring',
                  'transition-colors',
                  form.formState.errors.email
                    ? 'border-destructive focus:ring-destructive'
                    : 'border-input',
                )}
                placeholder="you@example.com"
              />
              {form.formState.errors.email && (
                <p className="mt-1 text-xs text-destructive">
                  {form.formState.errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-sm font-medium text-foreground">
                  Password
                </label>
                <Link
                  to="/auth/forgot-password"
                  className="text-xs text-primary hover:underline underline-offset-4"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative mt-1.5">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  {...form.register('password')}
                  className={cn(
                    'w-full rounded-md border bg-background px-3 py-2.5 pr-10 text-sm',
                    'placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring',
                    'transition-colors',
                    form.formState.errors.password
                      ? 'border-destructive focus:ring-destructive'
                      : 'border-input',
                  )}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOffIcon className="h-4 w-4" />
                  ) : (
                    <EyeIcon className="h-4 w-4" />
                  )}
                </button>
              </div>
              {form.formState.errors.password && (
                <p className="mt-1 text-xs text-destructive">
                  {form.formState.errors.password.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isPending}
              className={cn(
                'flex w-full items-center justify-center gap-2 rounded-md px-4 py-2.5',
                'bg-primary text-sm font-semibold text-primary-foreground',
                'hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
                'transition-colors disabled:opacity-60 disabled:cursor-not-allowed',
              )}
            >
              {isPending && <Spinner className="h-4 w-4 animate-spin" />}
              {isPending ? 'Signing in…' : 'Sign in'}
            </Button>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-background px-2 text-muted-foreground">or continue with</span>
              </div>
            </div>

            {/* Google OAuth */}
            <Button
              type="button"
              variant={'outline'}
              onClick={googleLogin}
              disabled={isPending}
              className={cn(
                'flex w-full items-center justify-center gap-2',
                'bg-background px-4 py-2.5 text-sm font-medium text-foreground',
                'hover:bg-accent transition-colors',
              )}
            >
              <FcGoogle />
              Sign in with Google
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{' '}
            <Link
              to="/auth/register"
              className="text-primary font-medium hover:underline underline-offset-4"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
