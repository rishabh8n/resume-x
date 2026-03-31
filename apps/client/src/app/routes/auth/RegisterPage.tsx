import { zodResolver } from '@hookform/resolvers/zod';
import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';

import { cn } from '@/lib/utils';
import { registerSchema } from 'shared';
import type { RegisterInput } from 'shared';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { FcGoogle } from 'react-icons/fc';
import { Spinner } from '@/components/ui/spinner';
import { authApi } from '@/api/auth.api';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/auth-store';

export function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const { setUser } = useAuthStore();
  const navigate = useNavigate();

  const {
    register: field,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const password = watch('password', '');

  // Password strength indicator
  const strength = getPasswordStrength(password);

  const onSubmit = async (data: RegisterInput) => {
    setIsPending(true);
    try {
      const response = await authApi.register(data);
      console.log(response.data.data);
      setUser(response.data.data.user);
      navigate('/dashboard');
      setIsPending(false);
      toast.success('Account created! Please check your email to verify your account.');
    } catch (error: any) {
      const errorResponse = error.response?.data;
      toast.error(errorResponse?.error);
      setIsPending(false);
    }
  };

  const googleLogin = () => {
    window.location.href = `${import.meta.env.VITE_API_BASE_URL}/api/v1/auth/google`;
  };

  return (
    <div className="flex min-h-screen">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-primary p-12 text-white">
        <div className="text-2xl font-bold tracking-tight">ResumeAI</div>
        <div className="space-y-6">
          {PERKS.map((perk) => (
            <div key={perk.title} className="flex items-start gap-3">
              <span className="mt-0.5 text-xl">{perk.icon}</span>
              <div>
                <p className="font-semibold">{perk.title}</p>
                <p className="text-sm text-primary-foreground/70">{perk.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-primary-foreground/50">© {new Date().getFullYear()} ResumeAI.</p>
      </div>

      {/* Right — form */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center lg:hidden">
            <span className="text-2xl font-bold text-primary">ResumeAI</span>
          </div>

          <h1 className="text-2xl font-bold text-foreground">Create your account</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Free forever. No credit card required.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
            {/* Name row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-foreground">
                  First name
                </label>
                <Input
                  id="firstName"
                  type="text"
                  autoComplete="given-name"
                  {...field('firstName')}
                  className={inputCn(!!errors.firstName)}
                  placeholder="Jane"
                />
                {errors.firstName && (
                  <p className="mt-1 text-xs text-destructive">{errors.firstName.message}</p>
                )}
              </div>
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-foreground">
                  Last name
                </label>
                <Input
                  id="lastName"
                  type="text"
                  autoComplete="family-name"
                  {...field('lastName')}
                  className={inputCn(!!errors.lastName)}
                  placeholder="Smith"
                />
                {errors.lastName && (
                  <p className="mt-1 text-xs text-destructive">{errors.lastName.message}</p>
                )}
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground">
                Email
              </label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                {...field('email')}
                className={cn('mt-1.5', inputCn(!!errors.email))}
                placeholder="you@example.com"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-foreground">
                Password
              </label>
              <div className="relative mt-1.5">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  {...field('password')}
                  className={inputCn(!!errors.password)}
                  placeholder="Min. 8 chars, 1 uppercase, 1 number"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? 'Hide' : 'Show'}
                >
                  {showPassword ? (
                    <EyeOffIcon className="h-4 w-4" />
                  ) : (
                    <EyeIcon className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-destructive">{errors.password.message}</p>
              )}
              {/* Strength bar */}
              {password.length > 0 && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1">
                    {[0, 1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className={cn(
                          'h-1 flex-1 rounded-full transition-colors',
                          i < strength.score
                            ? strength.score <= 1
                              ? 'bg-destructive'
                              : strength.score === 2
                                ? 'bg-amber-400'
                                : strength.score === 3
                                  ? 'bg-yellow-400'
                                  : 'bg-green-500'
                            : 'bg-muted',
                        )}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">{strength.label}</p>
                </div>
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
              {isPending ? 'Creating account…' : 'Create account'}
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

            <p className="text-center text-xs text-muted-foreground">
              By creating an account you agree to our{' '}
              <Link to="/terms" className="text-primary hover:underline underline-offset-4">
                Terms
              </Link>{' '}
              and{' '}
              <Link to="/privacy" className="text-primary hover:underline underline-offset-4">
                Privacy Policy
              </Link>
              .
            </p>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link
              to="/auth/login"
              className="text-primary font-medium hover:underline underline-offset-4"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const inputCn = (hasError: boolean) =>
  cn(
    'w-full rounded-md border bg-background px-3 py-2.5 text-sm',
    'placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors',
    hasError ? 'border-destructive focus:ring-destructive' : 'border-input',
  );

function getPasswordStrength(password: string): { score: number; label: string } {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];
  return { score, label: labels[score] ?? 'Strong' };
}

const PERKS = [
  { icon: '⚡', title: 'Build in minutes', desc: 'AI auto-fills your resume from your profile' },
  { icon: '🎯', title: 'ATS-optimized', desc: 'Get past automated screening systems' },
  { icon: '🤖', title: 'AI-powered', desc: 'Smart bullet rewrites and skill suggestions' },
];
