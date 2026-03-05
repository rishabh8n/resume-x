import { z } from 'zod';

export const registerSchema = z.object({
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50),
  email: z.email('Invalid email address'),
  password: z.string().min(8),
});

export const loginSchema = z.object({
  email: z.email('Invalid email address'),
  password: z.string().min(8),
});

export const forgotPasswordSchema = z.object({
  email: z.email('Invalid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string(),
  newPassword: z.string().min(8),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(8),
  newPassword: z.string().min(8),
});

export const resendVerificationEmailSchema = z.object({
  email: z.email('Invalid email address'),
});

export const googleAuthSchema = z.object({
  token: z.string(),
});
