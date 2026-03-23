import { Router } from 'express';

import { authRateLimit } from '@/middleware/rate-limit';
import { validate } from '@/middleware/validate';
import { authenticate } from '@/middleware/authenticate';

import { registerSchema, loginSchema } from 'shared';
import {
  register,
  login,
  logout,
  refreshToken,
  forgotPassword,
  resetPassword,
  getMe,
  verifyEmail,
  resendVerificationEmail,
  changePassword,
  googleAuth,
  googleCallback,
  oauthCodeExchange,
} from '@/controllers/auth.controller';

export const authRouter: Router = Router();

// Public routes
authRouter.post('/register', authRateLimit, validate(registerSchema), register);
authRouter.post('/login', authRateLimit, validate(loginSchema), login);
authRouter.post('/forgot-password', authRateLimit, forgotPassword);
authRouter.post('/refresh', refreshToken);
authRouter.post('/reset-password', authRateLimit, resetPassword);
authRouter.get('/verify-email/:token', authRateLimit, verifyEmail);
authRouter.post('/resend-verification-email', authRateLimit, resendVerificationEmail);
authRouter.post('/google', googleAuth);
authRouter.get('/google/callback', googleCallback);
authRouter.get('/oauth/exchange', authRateLimit, oauthCodeExchange);

// Protected routes
authRouter.post('/logout', authenticate, logout);
authRouter.get('/me', authenticate, getMe);
authRouter.post('/change-password', authenticate, changePassword);
