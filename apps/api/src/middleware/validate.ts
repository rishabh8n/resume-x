import type { RequestHandler } from 'express';
import type { ZodSchema } from 'zod';

export const validate =
  (schema: ZodSchema): RequestHandler =>
  (req, res, next) => {
    req.body = schema.parse(req.body);
    next();
  };

// validate query params
export const validateQuery =
  (schema: ZodSchema): RequestHandler =>
  (req, res, next) => {
    req.query = schema.parse(req.query) as typeof req.query;
    next();
  };
