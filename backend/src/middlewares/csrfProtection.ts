import type { NextFunction, Request, Response } from 'express';
import { getCorsOrigins } from '../config/env';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function extractOrigin(req: Request): string | null {
  const originHeader = req.header('origin');
  if (originHeader) return originHeader;

  const refererHeader = req.header('referer');
  if (!refererHeader) return null;

  try {
    return new URL(refererHeader).origin;
  } catch {
    return 'invalid-referer';
  }
}

export function csrfProtection(req: Request, res: Response, next: NextFunction): void {
  if (!MUTATING_METHODS.has(req.method.toUpperCase())) {
    next();
    return;
  }

  const hasSessionCookies = Boolean(req.cookies?.accessToken || req.cookies?.refreshToken);
  const requestOrigin = extractOrigin(req);

  if (hasSessionCookies && requestOrigin) {
    const allowedOrigins = getCorsOrigins();
    if (!allowedOrigins.includes(requestOrigin)) {
      res.status(403).json({ erro: 'Origem não autorizada (proteção CSRF)' });
      return;
    }
  }

  next();
}
