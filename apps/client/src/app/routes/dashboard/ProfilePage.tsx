import { use, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Loader2Icon,
  SaveIcon,
  EyeIcon,
  EyeOffIcon,
  Trash2Icon,
  AlertTriangleIcon,
} from 'lucide-react';

import { userApi, type Profile, type UserSettings } from '@/api/user.api';
import { cn } from '@/lib/utils';
import { profileSchema, changePasswordSchema, type ProfileInput } from 'shared';
import type z from 'zod';
import { Spinner } from '@/components/ui/spinner';
import { toast } from 'sonner';

function ProfilePage() {
  const [activeTab, setActiveTab] = useState<'profile' | 'account'>('profile');

  return (
    <div className="mx-auto max-w-3xl p-6 lg:p-8">
      <h1 className="text-2xl font-bold text-foreground">Profile & Settings</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Manage your personal information and account preferences.
      </p>

      {/* Tabs */}
      <div className="mt-6 border-b border-border">
        <div className="flex gap-1">
          {(['profile', 'account'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'px-4 py-2.5 text-sm font-medium capitalize transition-colors',
                'border-b-2 -mb-px',
                activeTab === tab
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground',
              )}
            >
              {/* {tab === 'danger' ? 'Danger Zone' : tab} */}
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8">
        {activeTab === 'profile' && <ProfileForm />}
        {activeTab === 'account' && <AccountSection />}
        {/* {activeTab === 'danger' && <DangerZone />} */}
      </div>
    </div>
  );
}

function ProfileForm() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPending, setIsPending] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        const response = await userApi.getProfile();
        if (response.data.data?.profile) {
          setProfile(response.data.data.profile);
        }
      } catch (error) {
        console.error('Failed to fetch profile:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, []);

  useEffect(() => {
    if (profile) reset(profile as unknown as ProfileInput);
  }, [profile, reset]);
  console.log(profile);
  if (isLoading) {
    return (
      <div className="flex items-center gap-2 py-8 text-muted-foreground">
        <Spinner className="h-5 w-5 animate-spin" /> Loading profile…
      </div>
    );
  }

  const save = async (data: ProfileInput) => {
    try {
      setIsPending(true);
      const response = await userApi.updateProfile(data);
      if (response.data.data?.profile) {
        setProfile(response.data.data.profile);
        reset(response.data.data.profile as unknown as ProfileInput);
      }
      toast.success('Profile updated successfully');
    } catch (error) {
      console.error('Failed to update profile:', error);
      toast.error('Failed to update profile. Please try again.');
    } finally {
      setIsPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit((data) => save(data))} className="space-y-8">
      <section>
        <h2 className="text-base font-semibold text-foreground">Personal Information</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          This becomes the default content for new resumes.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="First name" error={errors.firstName?.message}>
            <input {...register('firstName')} className={inputCn(!!errors.firstName)} />
          </Field>
          <Field label="Last name" error={errors.lastName?.message}>
            <input {...register('lastName')} className={inputCn(!!errors.lastName)} />
          </Field>
          <Field label="Professional title" error={errors.title?.message} className="sm:col-span-2">
            <input
              {...register('title')}
              placeholder="e.g. Senior Software Engineer"
              className={inputCn(!!errors.title)}
            />
          </Field>
          <Field label="Location" error={errors.location?.message}>
            <input
              {...register('location')}
              placeholder="City, Country"
              className={inputCn(!!errors.location)}
            />
          </Field>
          <Field label="Phone" error={errors.phone?.message}>
            <input
              {...register('phone')}
              placeholder="+1 555 000 0000"
              className={inputCn(!!errors.phone)}
            />
          </Field>
          <Field label="Contact email" error={errors.email?.message} className="sm:col-span-2">
            <input
              {...register('email')}
              type="email"
              placeholder="contact@example.com"
              className={inputCn(!!errors.email)}
            />
          </Field>
          <Field label="Summary / bio" error={errors.summary?.message} className="sm:col-span-2">
            <textarea
              {...register('summary')}
              rows={4}
              placeholder="A brief professional summary that appears at the top of your resume…"
              className={cn(inputCn(!!errors.summary), 'resize-none')}
            />
          </Field>
        </div>
      </section>

      {/* Links */}
      <section>
        <h2 className="text-base font-semibold text-foreground">Online Presence</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {[
            {
              name: 'linkedin' as const,
              label: 'LinkedIn URL',
              placeholder: 'https://linkedin.com/in/you',
            },
            { name: 'github' as const, label: 'GitHub URL', placeholder: 'https://github.com/you' },
            {
              name: 'website' as const,
              label: 'Website / Portfolio',
              placeholder: 'https://yoursite.com',
            },
          ].map(({ name, label, placeholder }) => (
            <Field key={name} label={label} error={errors[name]?.message}>
              <input
                {...register(name)}
                placeholder={placeholder}
                className={inputCn(!!errors[name])}
              />
            </Field>
          ))}
        </div>
      </section>

      <div className="flex items-center gap-3 border-t border-border pt-6">
        <button
          type="submit"
          disabled={!isDirty || isPending}
          className={cn(
            'flex items-center gap-2 rounded-md bg-primary px-5 py-2.5',
            'text-sm font-semibold text-primary-foreground',
            'hover:bg-primary/90 transition-colors',
            'disabled:opacity-50 disabled:cursor-not-allowed',
          )}
        >
          {isPending ? (
            <Spinner className="h-4 w-4 animate-spin" />
          ) : (
            <SaveIcon className="h-4 w-4" />
          )}
          {isPending ? 'Saving…' : 'Save profile'}
        </button>
        {!isDirty && <span className="text-xs text-muted-foreground">No unsaved changes</span>}
      </div>
    </form>
  );
}

function AccountSection() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [loading, setLoading] = useState(false);

  const change = async (data: z.infer<typeof changePasswordSchema>) => {};

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
    },
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await userApi.getSettings();
        if (response.data.data?.settings) {
          setSettings(response.data.data.settings);
        }
      } catch (error) {
        console.error('Failed to fetch settings:', error);
      }
    };
    fetchSettings();
  }, []);

  console.log(settings);

  return (
    <div className="space-y-8">
      {/* Account info */}
      <section>
        <h2 className="text-base font-semibold text-foreground">Account Information</h2>
        <dl className="mt-4 divide-y divide-border rounded-lg border border-border">
          {[
            { label: 'Email', value: settings?.email },
            { label: 'Plan', value: <span className="capitalize">{settings?.plan}</span> },
            {
              label: 'Sign-in',
              value: !settings?.hasPassword ? `Google OAuth` : 'Email & password',
            },
            {
              label: 'Member since',
              value: settings?.createdAt ? new Date(settings.createdAt).toLocaleDateString() : '—',
            },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between px-4 py-3">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="text-sm font-medium text-foreground">{value ?? '—'}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Change password */}
      {settings?.hasPassword && (
        <section>
          <h2 className="text-base font-semibold text-foreground">Change Password</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            You&apos;ll be signed out of all devices after changing your password.
          </p>
          <form
            onSubmit={handleSubmit((d) => {
              change(d);
              reset();
            })}
            className="mt-5 max-w-sm space-y-4"
            noValidate
          >
            {(['currentPassword', 'newPassword'] as const).map((name) => (
              <Field
                key={name}
                label={
                  {
                    currentPassword: 'Current password',
                    newPassword: 'New password',
                    confirmPassword: 'Confirm new password',
                  }[name]
                }
                error={errors[name]?.message}
              >
                <div className="relative">
                  <input
                    {...register(name)}
                    type={showPassword ? 'text' : 'password'}
                    className={cn(inputCn(!!errors[name]), 'pr-10')}
                    placeholder="••••••••"
                  />
                  {name === 'currentPassword' && (
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? (
                        <EyeOffIcon className="h-4 w-4" />
                      ) : (
                        <EyeIcon className="h-4 w-4" />
                      )}
                    </button>
                  )}
                </div>
              </Field>
            ))}
            <button
              type="submit"
              disabled={isPending}
              className={cn(
                'flex items-center gap-2 rounded-md bg-primary px-5 py-2.5',
                'text-sm font-semibold text-primary-foreground hover:bg-primary/90',
                'transition-colors disabled:opacity-50',
              )}
            >
              {isPending && <Spinner className="h-4 w-4 animate-spin" />}
              Change password
            </button>
          </form>
        </section>
      )}
    </div>
  );
}

// function DangerZone() {
//   return <></>;
// }

function Field({
  label,
  error,
  children,
  className,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium text-foreground">{label}</label>
      <div className="mt-1.5">{children}</div>
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}

const inputCn = (hasError: boolean) =>
  cn(
    'w-full rounded-md border bg-background px-3 py-2.5 text-sm',
    'placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors',
    hasError ? 'border-destructive focus:ring-destructive' : 'border-input',
  );

export default ProfilePage;
