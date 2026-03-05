import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import z from 'zod';

import { AppError } from '@/lib/app-error';
import { env } from '@/config/env';

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation failed',
      code: 'VALIDATION_ERROR',
      issues: z.treeifyError(err).errors,
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
      code: err.code || 'APP_ERROR',
    });
    return;
  }

  console.log('❌  Unhandled error:', err);

  res.status(500).json({
    error: env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message,
    code: 'INTERNAL_SERVER_ERROR',
  });
};
