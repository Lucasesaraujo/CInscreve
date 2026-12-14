import { AuthenticatedUser } from './domain';

declare global {
  namespace Express {
    interface Request {
      usuario?: AuthenticatedUser;
      requestId?: string;
    }
  }
}

export {};
