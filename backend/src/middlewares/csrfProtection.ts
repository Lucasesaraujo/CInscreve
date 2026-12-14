import type { NextFunction, Request, Response } from 'express';
import { getCorsOrigins } from '../config/env';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function csrfProtection(req: Request, res: Response, next: NextFunction): void {
  if (!MUTATING_METHODS.has(req.method.toUpperCase())) {
    next();
    return;
  }

  const hasSessionCookies = Boolean(req.cookies?.accessToken || req.cookies?.refreshToken);
  const originHeader = req.header('origin');

  if (hasSessionCookies && originHeader) {
    const allowedOrigins = getCorsOrigins();
    if (!allowedOrigins.includes(originHeader)) {
      res.status(403).json({ erro: 'Origem não autorizada (proteção CSRF)' });
      return;
    }
  }

  next();
}
