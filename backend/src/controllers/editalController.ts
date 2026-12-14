import type { NextFunction, Request, Response } from 'express';
import logger from '../config/logger';
import {
  listarEditaisService,
  validarEditalService,
  buscarEditalByIdService,
  criarEditalService,
  atualizarEditalService,
  listarDestaquesService,
  removerEditalService,
  denunciarEditalService,
  listarEditaisModeracaoService,
  moderarEditalService,
} from '../services/editalServices';
import type { EditalQueryParams } from '../utils/filtrosEditais';
import { createHttpError } from '../utils/httpError';
import type { ModerarEditalInput } from '../schemas/editalSchemas';

export async function listarEditais(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const resultado = await listarEditaisService(req.query as EditalQueryParams);
    res.json(resultado);
  } catch (error) {
    next(error);
  }
}

export async function buscarEdital(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const edital = await buscarEditalByIdService(
      String(req.params.id),
      req.usuario?.id,
      req.usuario?.role
    );

    if (!edital) {
      next(createHttpError('Edital não encontrado.', 404));
      return;
    }

    res.json(edital);
  } catch (error) {
    next(error);
  }
}

export async function criarEdital(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const novoEdital = await criarEditalService(req.body, req.usuario!.id);
    res.status(201).json(novoEdital);
  } catch (error) {
    next(error);
  }
}

export async function atualizarEdital(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const editalAtualizado = await atualizarEditalService(
      String(req.params.id),
      req.body,
      req.usuario!.id,
      req.usuario!.role
    );
    if (!editalAtualizado) {
      next(createHttpError('Edital não encontrado!', 404));
      return;
    }
    res.json(editalAtualizado);
  } catch (error) {
    next(error);
  }
}

export async function removerEdital(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const editalRemovido = await removerEditalService(
      String(req.params.id),
      req.usuario!.id,
      req.usuario!.role
    );
    if (!editalRemovido) {
      next(createHttpError('Edital não encontrado!', 404));
      return;
    }
    res.json({ mensagem: 'Edital removido com sucesso!' });
  } catch (error) {
    next(error);
  }
}

export async function validarEdital(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const edital = await validarEditalService(String(req.params.id), req.usuario!.id);
    res.json({ mensagem: 'Edital validado com sucesso!', edital });
  } catch (error) {
    next(error);
  }
}

export async function listarNaoValidados(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const resultado = await listarEditaisService({
      ...(req.query as EditalQueryParams),
      validado: 'false',
    });
    res.json(resultado.editais);
  } catch (error) {
    next(error);
  }
}

export async function listarDestaques(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const rawLimit = Number.parseInt(String(req.query.limit ?? ''), 10);
    const limit = Number.isNaN(rawLimit) ? 6 : Math.min(Math.max(rawLimit, 1), 50);
    const editais = await listarDestaquesService(limit);
    res.status(200).json({ editais });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error(`Erro no controller ao listar editais em destaque: ${message}`);
    next(error);
  }
}

export async function denunciarEdital(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const resultado = await denunciarEditalService(String(req.params.id), req.usuario!.id);
    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
}

export async function listarEditaisModeracao(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const editais = await listarEditaisModeracaoService();
    res.status(200).json({ editais });
  } catch (error) {
    next(error);
  }
}

export async function moderarEdital(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { acao } = req.body as ModerarEditalInput;
    const edital = await moderarEditalService(String(req.params.id), acao);
    if (!edital) {
      next(createHttpError('Edital não encontrado!', 404));
      return;
    }
    res.status(200).json({
      mensagem:
        acao === 'aprovar'
          ? 'Edital aprovado e restaurado para listagem.'
          : 'Edital arquivado pela moderação.',
      edital,
    });
  } catch (error) {
    next(error);
  }
}
