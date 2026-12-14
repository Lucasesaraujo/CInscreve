import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { getJwtRefreshSecret, getJwtSecret } from '../config/env';
import type { TokenPair } from '../types/domain';

export function gerarTokens(dadosUsuario: { id: string; email: string }): TokenPair {
  const payload = {
    id: dadosUsuario.id,
    email: dadosUsuario.email,
  };

  const accessToken = jwt.sign(payload, getJwtSecret(), {
    expiresIn: '1h',
    jwtid: crypto.randomUUID(),
  });
  const refreshToken = jwt.sign(payload, getJwtRefreshSecret(), {
    expiresIn: '30d',
    jwtid: crypto.randomUUID(),
  });

  return { accessToken, refreshToken };
}
