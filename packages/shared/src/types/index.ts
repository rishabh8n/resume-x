import type { z } from 'zod';

import type {
  registerSchema,
  resetPasswordSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  googleAuthSchema,
  loginSchema,
  resendVerificationEmailSchema,
} from '../schemas';

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

// Domain types
export interface AuthUser {
  id: string;
  email: string;
  role: string;
  plan: string;
  firstName: string;
  lastName: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  code?: number;
}
