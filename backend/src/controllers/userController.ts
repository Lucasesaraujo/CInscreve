import type { NextFunction, Request, Response } from 'express';
import {
  listarFavoritosService,
  listarNotificacoesService,
  listarAlertasPrazosService,
  toggleFavoritoService,
  toggleNotificacaoService,
  listarSugeridosService,
} from '../services/userServices';

export async function listarFavoritos(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const favoritos = await listarFavoritosService(req.usuario!.id);
    res.json({ favoritos });
  } catch (error) {
    next(error);
  }
}

export async function listarNotificacoes(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const notificacoes = await listarNotificacoesService(req.usuario!.id);
    res.json({ notificacoes });
  } catch (error) {
    next(error);
  }
}

export async function listarAlertas(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const alertas = await listarAlertasPrazosService(req.usuario!.id);
    res.json({ alertas });
  } catch (error) {
    next(error);
  }
}

export async function toggleFavorito(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { mensagem, favoritos } = await toggleFavoritoService(
      req.usuario!.id,
      String(req.params.id)
    );
    res.json({ mensagem, favoritos });
  } catch (error) {
    next(error);
  }
}

export async function toggleNotificacao(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { mensagem, notificacoes } = await toggleNotificacaoService(
      req.usuario!.id,
      String(req.params.id)
    );
    res.json({ mensagem, notificacoes });
  } catch (error) {
    next(error);
  }
}

export async function listarSugeridos(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const editaisSugeridos = await listarSugeridosService(req.usuario!.id);
    res.status(200).json({ sugeridos: editaisSugeridos });
  } catch (error) {
    next(error);
  }
}
