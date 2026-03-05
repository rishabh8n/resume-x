import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';

import { env } from '@/config/env';
import { AppError } from '@/lib/app-error';
import type { JwtAccessPayload } from '@/types/jwt';

export const authenticate: RequestHandler = (req, _res, next) => {
  const authHeader = req.headers.authorization;
  const cookies = req.cookies;

  const token =
    cookies?.accessToken ||
    (authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null);

  if (!token) {
    return next(AppError.unauthorized('No token provided'));
  }

  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtAccessPayload;
    req.user = payload;
    next();
  } catch (err) {
    return next(AppError.unauthorized('Invalid or expired token'));
  }
};

export const requireRole =
  (...roles: string[]): RequestHandler =>
  (req, res, next) => {
    if (!req.user) {
      return next(AppError.unauthorized('Authentication required'));
    }

    if (!roles.includes(req.user.role)) {
      return next(AppError.forbidden('Insufficient permissions'));
    }
    next();
  };
