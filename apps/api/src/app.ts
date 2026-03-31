import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Application } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';

import { env } from './config/env';
import { notFoundHandler } from './middleware/not-found';
import { errorHandler } from './middleware/error-handler';
import { authRouter } from './routes/auth.routes';
import { userRouter } from './routes/user.routes';
import { projectRouter } from './routes/project.routes';

export function createApp(): Application {
  const app = express();

  // security
  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));

  // parsing
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser());
  app.use(compression());

  // logging
  app.use(morgan('dev'));

  // health check
  app.get('/health', (req, res) => {
    res
      .status(200)
      .json({ success: true, message: 'API is healthy', timestamp: new Date().toISOString() });
  });

  // routes
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/user', userRouter);
  app.use('/api/v1/project', projectRouter);

  // error handling
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
