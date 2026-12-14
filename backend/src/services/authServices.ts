import axios from 'axios';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import User, { type IUser } from '../models/user';
import Token from '../models/token';
import { gerarTokens } from '../utils/gerarToken';
import logger from '../config/logger';
import { getJwtRefreshSecret } from '../config/env';
import { createHttpError } from '../utils/httpError';
import { createTokenFamily, hashToken } from '../utils/tokenCrypto';
import type { AuthenticatedUser, TokenPair, UserRole } from '../types/domain';

interface ExternalAuthResponse {
  user: {
    name?: string;
    email: string;
  };
  ngo: {
    id: number;
    name: string;
    description?: string;
    pix?: string;
    is_formalized?: boolean;
    start_year?: number;
    contact_phone?: string;
    instagram_link?: string;
    x_link?: string;
    facebook_link?: string;
    pix_qr_code_link?: string;
    site?: string;
    gallery_images_url?: string[];
    cover_photo_url?: string | null;
    logo_photo_url?: string | null;
    skills?: string[];
    causes?: Array<{ id?: number; name?: string; description?: string | null }>;
    sustainable_development_goals?: string[];
  };
}

const DEV_ACCOUNTS: Record<string, { password: string; role: UserRole; data: ExternalAuthResponse }> = {
  'ong1@gmail.com': {
    password: '123456',
    role: 'user',
    data: {
      user: { name: 'ONG Demo', email: 'ong1@gmail.com' },
      ngo: {
        id: 1,
        name: 'Instituto CInscreve Demo',
        description: 'Organização de demonstração local.',
        contact_phone: '(81) 99999-0000',
        causes: [{ id: 1, name: 'Educação', description: null }],
      },
    },
  },
  'admin@cinscreve.org': {
    password: 'admin123',
    role: 'admin',
    data: {
      user: { name: 'Administrador CInscreve', email: 'admin@cinscreve.org' },
      ngo: {
        id: 99,
        name: 'Moderação CInscreve',
        description: 'Equipe de moderação da plataforma.',
        contact_phone: '(81) 98888-0000',
        causes: [{ id: 2, name: 'Causa Social', description: null }],
      },
    },
  },
};

async function autenticarComProvedor(
  email: string,
  password: string
): Promise<{ external: ExternalAuthResponse; defaultRole?: UserRole }> {
  const isDevAuthEnabled = process.env.ENABLE_DEV_AUTH === 'true' && process.env.NODE_ENV !== 'production';
  if (isDevAuthEnabled) {
    const devAccount = DEV_ACCOUNTS[email.toLowerCase()];
    if (devAccount && devAccount.password === password) {
      return { external: devAccount.data, defaultRole: devAccount.role };
    }
  }

  const authUrl = process.env.EXTERNAL_AUTH_API_URL;
  if (!authUrl) {
    throw createHttpError('Serviço de autenticação externo não configurado.', 503);
  }

  const resposta = await axios.post<ExternalAuthResponse>(
    authUrl,
    { email, password },
    { headers: { 'Content-Type': 'application/json' }, timeout: 5000 }
  );

  return { external: resposta.data };
}

export async function loginService(
  email: string,
  password: string,
  userAgent = 'desconhecido',
  ip = '0.0.0.0'
): Promise<{ usuario: IUser; accessToken: string; refreshToken: string }> {
  try {
    const { external: dadosUsuarioExterno, defaultRole } = await autenticarComProvedor(email, password);

    const setPayload: Record<string, unknown> = {
      user: {
        name: dadosUsuarioExterno.user.name,
        email: dadosUsuarioExterno.user.email,
      },
      ngo: {
        id: dadosUsuarioExterno.ngo.id,
        name: dadosUsuarioExterno.ngo.name,
        description: dadosUsuarioExterno.ngo.description,
        pix: dadosUsuarioExterno.ngo.pix,
        is_formalized: dadosUsuarioExterno.ngo.is_formalized,
        start_year: dadosUsuarioExterno.ngo.start_year,
        contact_phone: dadosUsuarioExterno.ngo.contact_phone,
        instagram_link: dadosUsuarioExterno.ngo.instagram_link,
        x_link: dadosUsuarioExterno.ngo.x_link,
        facebook_link: dadosUsuarioExterno.ngo.facebook_link,
        pix_qr_code_link: dadosUsuarioExterno.ngo.pix_qr_code_link,
        site: dadosUsuarioExterno.ngo.site,
        gallery_images_url: dadosUsuarioExterno.ngo.gallery_images_url,
        cover_photo_url: dadosUsuarioExterno.ngo.cover_photo_url,
        logo_photo_url: dadosUsuarioExterno.ngo.logo_photo_url,
        skills: dadosUsuarioExterno.ngo.skills,
        causes: dadosUsuarioExterno.ngo.causes,
        sustainable_development_goals: dadosUsuarioExterno.ngo.sustainable_development_goals,
      },
    };

    if (defaultRole) {
      setPayload.role = defaultRole;
    }

    const usuarioLocal = await User.findOneAndUpdate(
      { email: dadosUsuarioExterno.user.email },
      { $set: setPayload },
      { upsert: true, new: true }
    );

    if (!usuarioLocal) {
      throw createHttpError('Falha ao persistir usuário autenticado.', 500);
    }

    const { accessToken, refreshToken } = gerarTokens({
      id: usuarioLocal._id.toString(),
      email: usuarioLocal.email,
    });

    await Token.deleteMany({
      userId: usuarioLocal._id,
      dispositivo: userAgent,
      ip,
    });

    const expiracao = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30);
    await Token.create({
      userId: usuarioLocal._id,
      accessTokenHash: hashToken(accessToken),
      refreshTokenHash: hashToken(refreshToken),
      tokenFamily: createTokenFamily(),
      revoked: false,
      dispositivo: userAgent,
      ip,
      expiraEm: expiracao,
    });

    logger.info(`Login bem-sucedido para o email: ${email}`);
    return { usuario: usuarioLocal, accessToken, refreshToken };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error(`Erro no serviço de login para ${email}: ${message}`);
    throw error;
  }
}

export async function getUserService(userPayload: AuthenticatedUser): Promise<IUser> {
  try {
    logger.info(`Buscando dados completos do usuário logado: ID ${userPayload.id}`);

    const usuario = await User.findOne({ email: userPayload.email });
    if (!usuario) {
      throw createHttpError('Usuário não encontrado no banco de dados', 404);
    }

    return usuario;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    logger.error(`Erro ao buscar usuário: ${message}`);
    throw err;
  }
}

export async function logoutService(accessToken: string): Promise<boolean> {
  try {
    const resultado = await Token.deleteOne({ accessTokenHash: hashToken(accessToken) });
    if (resultado.deletedCount === 0) {
      logger.warn('Tentativa de logout de token não encontrado ou já removido.');
      throw createHttpError('Token não encontrado ou já removido', 404);
    }
    logger.info('Logout realizado com sucesso.');
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error(`Erro no serviço de logout: ${message}`);
    throw error;
  }
}

export async function renewTokenService(refreshToken?: string): Promise<TokenPair> {
  if (!refreshToken) {
    throw createHttpError('Refresh Token ausente', 401);
  }

  const refreshHash = hashToken(refreshToken);
  const tokenDB = await Token.findOneAndUpdate(
    { refreshTokenHash: refreshHash, revoked: false },
    { $set: { revoked: true } },
    { new: false }
  );

  if (!tokenDB) {
    const existing = await Token.findOne({ refreshTokenHash: refreshHash });
    if (existing?.revoked) {
      await Token.deleteMany({ tokenFamily: existing.tokenFamily });
      logger.warn(`Reuso de Refresh Token detectado na família ${existing.tokenFamily}. Sessão revogada.`);
      throw createHttpError('Reuso de Refresh Token detectado. Sessão revogada.', 403);
    }
    throw createHttpError('Refresh Token inválido ou expirado no banco de dados', 403);
  }

  if (tokenDB.expiraEm < new Date()) {
    throw createHttpError('Refresh Token inválido ou expirado no banco de dados', 403);
  }

  let decoded: JwtPayload & { id?: string; email?: string };
  try {
    decoded = jwt.verify(refreshToken, getJwtRefreshSecret()) as JwtPayload & {
      id?: string;
      email?: string;
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    logger.warn(`Refresh Token inválido ou expirado ao verificar JWT: ${message}`);
    throw createHttpError('Refresh Token inválido', 403);
  }

  const usuario = await User.findById(decoded.id);
  if (!usuario) {
    logger.warn(`Usuário com ID ${decoded.id} não encontrado para renovação de token.`);
    throw createHttpError('Usuário associado ao Refresh Token não encontrado', 403);
  }

  const newPair = gerarTokens({
    id: usuario._id.toString(),
    email: usuario.email,
  });

  await Token.create({
    userId: usuario._id,
    accessTokenHash: hashToken(newPair.accessToken),
    refreshTokenHash: hashToken(newPair.refreshToken),
    tokenFamily: tokenDB.tokenFamily,
    revoked: false,
    dispositivo: tokenDB.dispositivo,
    ip: tokenDB.ip,
    expiraEm: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
  });

  logger.info(`Access e Refresh Tokens rotacionados para o usuário ID: ${usuario._id.toString()}`);
  return newPair;
}
