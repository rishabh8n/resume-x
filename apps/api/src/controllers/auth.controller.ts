import { asyncHandler } from '@/lib/async-handler';
import type { RequestHandler } from 'express';

export const register: RequestHandler = asyncHandler(async (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented' });
});

export const login: RequestHandler = asyncHandler(async (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented' });
});

export const logout: RequestHandler = asyncHandler(async (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented' });
});

export const refreshToken: RequestHandler = asyncHandler(async (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented' });
});

export const forgotPassword: RequestHandler = asyncHandler(async (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented' });
});

export const resetPassword: RequestHandler = asyncHandler(async (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented' });
});

export const getMe: RequestHandler = asyncHandler(async (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented' });
});

export const verifyEmail: RequestHandler = asyncHandler(async (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented' });
});

export const resendVerificationEmail: RequestHandler = asyncHandler(async (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented' });
});

export const changePassword: RequestHandler = asyncHandler(async (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented' });
});

export const googleAuth: RequestHandler = asyncHandler(async (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented' });
});
