import type { JwtAccessPayload } from './jwt';

declare global {
  namespace Express {
    interface Request {
      user?: JwtAccessPayload;
    }
  }
}
