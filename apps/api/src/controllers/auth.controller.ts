import bcrypt from 'bcryptjs';
import type { RequestHandler, Response } from 'express';

import { Profile } from '@/models';
import { User, type IUSer } from '@/models';
import { generateSecureToken } from '@/lib/crypto';
import { AppError } from '@/lib/app-error';
import { sendVerificationEmail, sendPasswordResetEmail, sendWelcomeEmail } from '@/lib/emails';
import {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from '@/lib/jwt';
import type { RegisterInput, LoginInput } from 'shared';
import { asyncHandler } from '@/lib/async-handler';
import { env } from '@/config/env';
import { ApiResponse } from '@/lib/api-response';
import { generateState, storeState, verifyAndConsumeState } from '@/lib/oauth-state-store';
import { buildGoogleAuthUrl, exchangeCodeForTokens, fetchGoogleUserInfo } from '@/lib/google-oauth';
import { consumeOAuthCode, createOAuthCode } from '@/lib/oauth-code-store';

// cookie config
function setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
  const isProduction = process.env.NODE_ENV === 'production';
  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 15, // 15 minutes
  });
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
  });
}

function clearAuthCookies(res: Response) {
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');
}

// public user object to exclude sensitive fields
function toPublicUser(user: IUSer) {
  return {
    id: user._id.toHexString(),
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    isEmailVerified: user.isEmailVerified,
    role: user.role,
    plan: user.plan,
    avatarUrl: user.avatarUrl,
  };
}

export const register: RequestHandler = asyncHandler(async (req, res) => {
  const { email, password, firstName, lastName } = req.body as RegisterInput;
  const existingUser = await User.findByEmail(email);
  if (existingUser) {
    throw AppError.conflict('An account with this email already exists');
  }

  const verificationToken = generateSecureToken();
  const verificationExpires = new Date(Date.now() + env.EMAIL_TOKEN_EXPIRES_MS);

  const user = await User.create({
    email,
    firstName,
    lastName,
    passwordHash: password,
    isEmailVerified: false,
    emailVerificationToken: verificationToken,
    emailVerificationExpires: verificationExpires,
  });

  await Profile.create({
    userId: user._id,
    firstName,
    lastName,
    email,
  });

  await sendVerificationEmail(email, verificationToken);

  const accessToken = signAccessToken({
    userId: user._id.toHexString(),
    email: user.email,
    role: user.role,
  });

  const refreshToken = signRefreshToken({
    userId: user._id.toHexString(),
    tokenId: generateSecureToken(),
  });

  user.refreshTokens.push(refreshToken);
  if (user.refreshTokens.length > env.MAX_REFRESH_TOKENS) {
    user.refreshTokens = user.refreshTokens.slice(-env.MAX_REFRESH_TOKENS); // Keep only the most recent tokens
  }

  await user.save();

  setAuthCookies(res, accessToken, refreshToken);

  res.status(201).json(
    ApiResponse(
      {
        user: toPublicUser(user),
        accessToken,
      },
      'Account created. Please check your email to verify your account.',
    ),
  );
});

export const login: RequestHandler = asyncHandler(async (req, res) => {
  const { email, password } = req.body as LoginInput;

  const user = await User.findByEmail(email);

  if (!user || !(await user.comparePassword(password))) {
    throw AppError.badRequest('Invalid email or password');
  }

  const accessToken = signAccessToken({
    userId: user._id.toHexString(),
    email: user.email,
    role: user.role,
  });

  const refreshToken = signRefreshToken({
    userId: user._id.toHexString(),
    tokenId: generateSecureToken(),
  });

  user.refreshTokens.push(refreshToken);
  if (user.refreshTokens.length > env.MAX_REFRESH_TOKENS) {
    user.refreshTokens = user.refreshTokens.slice(-env.MAX_REFRESH_TOKENS); // Keep only the most recent tokens
  }

  await user.save();

  setAuthCookies(res, accessToken, refreshToken);

  res.status(200).json(
    ApiResponse(
      {
        user: toPublicUser(user),
        accessToken,
      },
      'Login successful.',
    ),
  );
});

export const logout: RequestHandler = asyncHandler(async (req, res) => {
  const allDevices = req.query.all === 'true';
  const userId = req.user?.userId;

  if (!userId) {
    throw AppError.unauthorized('Not authenticated');
  }

  if (allDevices) {
    await User.findByIdAndUpdate(userId, { $set: { refreshTokens: [] } });
  } else {
    const refreshToken = req.cookies.refreshToken;
    if (refreshToken) {
      await User.findByIdAndUpdate(userId, { $pull: { refreshTokens: refreshToken } });
    }
  }

  clearAuthCookies(res);
  res.status(200).json({ success: true, message: 'Logged out successfully' });
});

export const refreshToken: RequestHandler = asyncHandler(async (req, res) => {
  if (!req.cookies.refreshToken) {
    throw AppError.unauthorized('No refresh token provided');
  }

  let payload;
  try {
    payload = verifyRefreshToken(req.cookies.refreshToken);
  } catch (error) {
    throw AppError.unauthorized('Invalid refresh token');
  }

  const user = await User.findById(payload.userId).select('+refreshTokens');
  if (!user || !user.refreshTokens.includes(req.cookies.refreshToken)) {
    throw AppError.unauthorized('Invalid refresh token');
  }

  const newAccessToken = signAccessToken({
    userId: user._id.toHexString(),
    email: user.email,
    role: user.role,
  });

  const newRefreshToken = signRefreshToken({
    userId: user._id.toHexString(),
    tokenId: generateSecureToken(),
  });

  // TODO: handle concurrency issue
  // Replace old refresh token with new one
  user.refreshTokens = user.refreshTokens.filter((token) => token !== req.cookies.refreshToken);
  user.refreshTokens.push(newRefreshToken);
  await user.save();

  setAuthCookies(res, newAccessToken, newRefreshToken);

  res.status(200).json(
    ApiResponse(
      {
        accessToken: newAccessToken,
      },
      'Token refreshed successfully.',
    ),
  );
});

export const forgotPassword: RequestHandler = asyncHandler(async (req, res) => {
  const { email } = req.body as { email: string };

  const user = await User.findOne({ email: email.toLowerCase() }).select(
    '+passwordResetToken +passwordResetExpires',
  );

  if (!user) {
    return res
      .status(200)
      .json(
        ApiResponse(
          null,
          'If an account with that email exists, a password reset email has been sent. Please check your inbox.',
        ),
      ); // Always return success response to prevent email enumeration
  }

  const token = generateSecureToken();
  const expires = new Date(Date.now() + env.RESET_TOKEN_EXPIRES_MS);

  user.passwordResetToken = token;
  user.passwordResetExpires = expires;
  await user.save();

  await sendPasswordResetEmail(user.email, token);

  res
    .status(200)
    .json(
      ApiResponse(
        null,
        'If an account with that email exists, a password reset email has been sent. Please check your inbox.',
      ),
    );
});

export const resetPassword: RequestHandler = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body as { token: string; newPassword: string };

  const user = await User.findOne({
    passwordResetToken: token,
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordResetToken +passwordResetExpires +passwordHash');

  if (!user) {
    throw AppError.badRequest('Invalid or expired password reset token');
  }

  user.passwordHash = newPassword;
  user.passwordResetToken = null;
  user.passwordResetExpires = null;
  await user.save();

  res.status(200).json({ success: true, message: 'Password reset successfully' });
});

export const getMe: RequestHandler = asyncHandler(async (req, res) => {
  const userId = req.user?.userId;

  if (!userId) {
    throw AppError.unauthorized('Not authenticated');
  }

  const user = await User.findById(userId);

  if (!user) {
    throw AppError.notFound('User not found');
  }

  res
    .status(200)
    .json(ApiResponse({ user: toPublicUser(user) }, 'User profile retrieved successfully'));
});

export const verifyEmail: RequestHandler = asyncHandler(async (req, res) => {
  const { token } = req.params as { token: string };

  if (typeof token !== 'string') {
    throw AppError.badRequest('Verification token is required');
  }

  const user = await User.findOne({
    emailVerificationToken: token,
    emailVerificationExpires: { $gt: new Date() },
    isEmailVerified: false,
  }).select('+emailVerificationToken +emailVerificationExpires');

  if (!user) {
    throw AppError.badRequest(
      'Invalid or expired verification token',
      'INVALID_VERIFICATION_TOKEN',
    );
  }

  user.isEmailVerified = true;
  user.emailVerificationToken = null;
  user.emailVerificationExpires = null;
  await user.save();

  // send welcome email
  await sendWelcomeEmail(user.email, user.firstName);

  res.status(200).json(ApiResponse(null, 'Email verified successfully. You can now log in.'));
});

export const resendVerificationEmail: RequestHandler = asyncHandler(async (req, res) => {
  const { email } = req.body as { email: string };

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
    '+emailVerificationToken +emailVerificationExpires',
  );

  if (!user || user.isEmailVerified) {
    return res
      .status(200)
      .json(
        ApiResponse(
          null,
          'If an account with that email exists, a verification email has been sent. Please check your inbox.',
        ),
      ); // Always return success response to prevent email enumeration
  }

  const token = generateSecureToken();
  const expires = new Date(Date.now() + env.EMAIL_TOKEN_EXPIRES_MS);

  user.emailVerificationToken = token;
  user.emailVerificationExpires = expires;
  await user.save();

  await sendVerificationEmail(user.email, token);

  res
    .status(200)
    .json(
      ApiResponse(
        null,
        'If an account with that email exists, a verification email has been sent. Please check your inbox.',
      ),
    );
});

export const changePassword: RequestHandler = asyncHandler(async (req, res) => {
  const { oldPassword, currentPassword } = req.body as {
    oldPassword: string;
    currentPassword: string;
  };

  const userId = req.user?.userId;

  if (!userId) {
    throw AppError.unauthorized('Not authenticated');
  }

  const user = await User.findById(userId).select('+passwordHash');

  if (!user) {
    throw AppError.notFound('User not found');
  }
  if (!(await user.comparePassword(oldPassword))) {
    throw AppError.unauthorized('Old password is incorrect');
  }

  user.passwordHash = currentPassword;
  await user.save();

  res.status(200).json({ success: true, message: 'Password changed successfully' });
});

export const googleAuth: RequestHandler = asyncHandler(async (req, res, next) => {
  if (!env.GOOGLE_CLIENT_ID) {
    next(AppError.internal('Google OAuth is not configured'));
    return;
  }

  // Generate state and store in Redis
  const state = generateState();
  await storeState(state);

  res.cookie('oauth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 5 * 60 * 1000, // 5 minutes
    path: '/api/v1/auth/google/callback',
  });

  const authUrl = buildGoogleAuthUrl(state);
  res.redirect(302, authUrl);
});

export const googleCallback: RequestHandler = asyncHandler(async (req, res, next) => {
  const { code, state, error: googleError } = req.query as Record<string, string | undefined>;
  if (googleError) {
    res.redirect(`${env.APP_URL}/auth/callback?error=oauth_denied`);
    return;
  }

  if (!code || !state) {
    res.redirect(`${env.APP_URL}/auth/callback?error=invalid_oauth_response`);
    return;
  }

  const cookieState = req.cookies['oauth_state'];
  res.clearCookie('oauth_state', { path: '/api/v1/auth/google/callback' });

  if (!cookieState || cookieState !== state) {
    res.redirect(`${env.APP_URL}/auth/callback?error=oauth_state_mismatch`);
    return;
  }

  const stateValid = await verifyAndConsumeState(state);
  if (!stateValid) {
    res.redirect(`${env.APP_URL}/auth/callback?error=oauth_state_expired`);
    return;
  }

  const googleTokens = await exchangeCodeForTokens(code);

  const googleProfile = await fetchGoogleUserInfo(googleTokens.access_token);

  // add user to db
  let user = await User.findOne({ email: googleProfile.email });

  if (!user) {
    user = await User.create({
      email: googleProfile.email,
      firstName: googleProfile.firstName,
      lastName: googleProfile.lastName,
      isEmailVerified: true,
      avatarUrl: googleProfile.avatarUrl,
      oauthProvider: 'google',
      oauthId: googleProfile.id,
    });
  }

  const accessToken = signAccessToken({
    userId: user._id.toHexString(),
    email: user.email,
    role: user.role,
  });

  const refreshToken = signRefreshToken({
    userId: user._id.toHexString(),
    tokenId: generateSecureToken(),
  });

  const oauthCode = await createOAuthCode({
    userId: user._id.toHexString(),
    accessToken,
    refreshToken,
  });

  res.redirect(`${env.APP_URL}/auth/callback?code=${oauthCode}`); // TODO: pass real code
});

export const oauthCodeExchange: RequestHandler = asyncHandler(async (req, res) => {
  const { code } = req.query as { code: string };

  if (!code) {
    throw AppError.badRequest('Authorization code is required');
  }

  const payload = await consumeOAuthCode(code);
  if (!payload) {
    throw AppError.badRequest('Invalid or expired authorization code');
  }
  const user = await User.findById(payload.userId).select('+refreshTokens');
  if (!user) {
    throw AppError.notFound('User not found');
  }

  user.refreshTokens.push(payload.refreshToken);
  if (user.refreshTokens.length > env.MAX_REFRESH_TOKENS) {
    user.refreshTokens = user.refreshTokens.slice(-env.MAX_REFRESH_TOKENS); // Keep only the most recent tokens
  }

  await user.save();

  setAuthCookies(res, payload.accessToken, payload.refreshToken);

  res.status(200).json(
    ApiResponse(
      {
        accessToken: payload.accessToken,
      },
      'OAuth code exchanged successfully.',
    ),
  );
});
