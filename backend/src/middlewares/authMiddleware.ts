import type { NextFunction, Request, Response } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import Token from '../models/token';
import type { IUser } from '../models/user';
import logger from '../config/logger';
import { getJwtSecret } from '../config/env';
import { hashToken } from '../utils/tokenCrypto';
import type { AuthenticatedUser } from '../types/domain';

async function verificarSessaoPorCookie(accessToken: string): Promise<AuthenticatedUser | null> {
  const decoded = jwt.verify(accessToken, getJwtSecret()) as JwtPayload & { id?: string };

  const token = await Token.findOne({
    accessTokenHash: hashToken(accessToken),
    revoked: false,
  }).populate<{ userId: IUser | null }>('userId');

  if (!token || token.expiraEm < new Date() || !token.userId) {
    return null;
  }

  if (token.userId._id.toString() !== decoded.id) {
    return null;
  }

  return {
    id: token.userId._id.toString(),
    email: token.userId.email,
    nome: token.userId.user?.name,
    role: token.userId.role || 'user',
  };
}

export async function autenticarToken(req: Request, res: Response, next: NextFunction): Promise<void> {
  const accessToken = req.cookies?.accessToken as string | undefined;

  if (!accessToken) {
    logger.warn('Tentativa de acesso sem Access Token fornecido.', { requestId: req.requestId });
    res.status(401).json({ erro: 'Token não fornecido' });
    return;
  }

  try {
    const usuario = await verificarSessaoPorCookie(accessToken);

    if (!usuario) {
      logger.warn('Tentativa de acesso com Access Token inválido, expirado ou revogado.', {
        requestId: req.requestId,
      });
      res.status(403).json({ erro: 'Token inválido, expirado ou revogado' });
      return;
    }

    req.usuario = usuario;
    next();
  } catch (error) {
    const err = error as Error & { status?: number };
    logger.error(`Erro ao autenticar token: ${err.message}`, { requestId: req.requestId, stack: err.stack });
    const statusCode =
      err.status ||
      (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError' ? 403 : 500);

    res.status(statusCode).json({ erro: 'Falha na autenticação do token.' });
  }
}

export async function autenticarTokenOpcional(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const accessToken = req.cookies?.accessToken as string | undefined;
  if (!accessToken) {
    next();
    return;
  }

  try {
    const usuario = await verificarSessaoPorCookie(accessToken);
    if (usuario) {
      req.usuario = usuario;
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.debug(`Token opcional ignorado: ${message}`, { requestId: req.requestId });
  }

  next();
}

export function autorizarAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.usuario || req.usuario.role !== 'admin') {
    res.status(403).json({ erro: 'Acesso restrito a administradores.' });
    return;
  }
  next();
}
