import type { ErrorRequestHandler } from 'express';
import { success, ZodError } from 'zod';
import z from 'zod';

import { AppError } from '@/lib/app-error';
import { env } from '@/config/env';

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: 'Validation failed',
      code: 'VALIDATION_ERROR',
      issues: z.treeifyError(err).errors,
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: err.message,
      code: err.code || 'APP_ERROR',
    });
    return;
  }

  console.log('❌  Unhandled error:', err);

  res.status(500).json({
    success: false,
    error: env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message,
    code: 'INTERNAL_SERVER_ERROR',
  });
};
