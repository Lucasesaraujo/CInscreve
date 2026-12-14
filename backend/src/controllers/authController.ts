import type { NextFunction, Request, Response } from 'express';
import type { AxiosError } from 'axios';
import {
  loginService,
  getUserService,
  logoutService,
  renewTokenService,
} from '../services/authServices';
import {
  accessTokenCookieOptions,
  refreshTokenOptions,
  clearCookieOptions,
} from '../utils/cookieConfig';
import type { LoginInput } from '../schemas/authSchemas';

export async function loginUsuario(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body as LoginInput;

  try {
    const { usuario, accessToken, refreshToken } = await loginService(
      email,
      password,
      req.headers['user-agent'],
      req.ip
    );

    res.cookie('accessToken', accessToken, accessTokenCookieOptions);
    res.cookie('refreshToken', refreshToken, refreshTokenOptions);

    res.json({ usuario });
  } catch (error) {
    const err = error as AxiosError<{ message?: string; erro?: string }> & { status?: number };
    let errorMessage = 'Erro desconhecido na autenticação.';
    let status = 500;

    if (err.response) {
      errorMessage =
        err.response.data?.message ||
        err.response.data?.erro ||
        'Credenciais inválidas ou erro na API externa.';
      status = err.response.status || 401;
    } else if (err.request) {
      errorMessage = 'Nenhuma resposta da API de autenticação. Verifique a conexão.';
      status = 503;
    } else if (err.message) {
      errorMessage = err.message;
      status = err.status || 401;
    }

    if (err.status) status = err.status;

    res.status(status).json({ erro: errorMessage });
  }
}

export async function getUsuarioLogado(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.usuario) {
      res.status(401).json({ erro: 'Usuário não autenticado.' });
      return;
    }
    const usuarioData = await getUserService(req.usuario);
    res.json({ usuario: usuarioData });
  } catch (error) {
    next(error);
  }
}

export async function logoutUsuario(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const accessToken = req.cookies?.accessToken as string | undefined;

  if (!accessToken) {
    res.status(400).json({ erro: 'Token não fornecido' });
    return;
  }

  try {
    await logoutService(accessToken);

    res.clearCookie('accessToken', clearCookieOptions);
    res.clearCookie('refreshToken', clearCookieOptions);

    res.json({ mensagem: 'Logout realizado com sucesso' });
  } catch (error) {
    next(error);
  }
}

export async function renovarAccessToken(req: Request, res: Response): Promise<void> {
  const refreshToken = req.cookies?.refreshToken as string | undefined;

  try {
    const { accessToken, refreshToken: newRefreshToken } = await renewTokenService(refreshToken);

    res.cookie('accessToken', accessToken, accessTokenCookieOptions);
    res.cookie('refreshToken', newRefreshToken, refreshTokenOptions);

    res.json({ mensagem: 'Novo access token gerado' });
  } catch (error) {
    const err = error as Error & { status?: number };
    const errorMessage = err.message || 'Erro interno no servidor ao renovar token.';
    const status = err.status || 403;

    res.status(status).json({ erro: errorMessage });
  }
}
