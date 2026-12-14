import type { NextFunction, Request, Response } from 'express';
import { rateLimit } from 'express-rate-limit';

const isTestEnv = () => process.env.NODE_ENV === 'test';

const visitanteLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: { erro: 'Limite de requisições atingido. Tente novamente em alguns minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
  skip: isTestEnv,
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { erro: 'Muitas tentativas de autenticação. Tente novamente mais tarde.' },
  standardHeaders: true,
  legacyHeaders: false,
  skip: isTestEnv,
});

export function conditionalRateLimit(req: Request, res: Response, next: NextFunction): void {
  if (!req.usuario) {
    visitanteLimiter(req, res, next);
    return;
  }
  next();
}
